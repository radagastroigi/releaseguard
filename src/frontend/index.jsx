import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Text,
  Strong,
  Stack,
  Inline,
  Lozenge,
  Button,
  SectionMessage,
  Heading,
} from '@forge/react';
import { invoke } from '@forge/bridge';

const App = () => {
  const [audit, setAudit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    invoke('getAudit')
      .then((res) => setAudit(res))
      .catch((err) => setNotice({ appearance: 'error', text: err.message || 'Failed to load audit' }))
      .finally(() => setLoading(false));
  }, []);

  async function handleRunAudit() {
    setBusy(true);
    setNotice(null);
    try {
      const res = await invoke('runAuditNow');
      setAudit(res);
      setNotice({ appearance: 'success', text: `Live audit complete (#${res.historyCount}).` });
    } catch (err) {
      setNotice({ appearance: 'error', text: err.message || 'Audit failed' });
    } finally {
      setBusy(false);
    }
  }

  async function handlePostGate() {
    setBusy(true);
    setNotice(null);
    try {
      const res = await invoke('postGateNow');
      setNotice({ appearance: 'success', text: `Posted ${res.verdict} (${res.score}/100) checklist comment.` });
    } catch (err) {
      setNotice({ appearance: 'error', text: err.message || 'Could not post comment' });
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <Text>Scanning Jira blockers &amp; Confluence runbooks...</Text>;
  if (!audit) return <Text>No audit data available.</Text>;

  const isReady = audit.verdict === 'SHIP READY';

  return (
    <Stack space="space.150">
      <Inline spread="space-between" alignBlock="center">
        <Heading as="h3">ReleaseGuard Readiness: {audit.score}/100</Heading>
        <Lozenge appearance={isReady ? 'success' : 'removed'}>{audit.verdict}</Lozenge>
      </Inline>

      {notice && (
        <SectionMessage appearance={notice.appearance}>
          <Text>{notice.text}</Text>
        </SectionMessage>
      )}

      <Stack space="space.075">
        {(audit.checks || []).map((c, idx) => (
          <Inline key={idx} spread="space-between" alignBlock="center">
            <Text>
              <Strong>{c.label}:</Strong> {c.detail}
            </Text>
            <Lozenge appearance={c.passed ? 'success' : 'moved'}>
              {c.points}/{c.max}
            </Lozenge>
          </Inline>
        ))}
      </Stack>

      {audit.confluencePages?.length > 0 && (
        <Stack space="space.050">
          <Text><Strong>Matched Confluence Runbooks / Specs:</Strong></Text>
          {audit.confluencePages.map((p) => (
            <Text key={p.id}>• {p.title}</Text>
          ))}
        </Stack>
      )}

      <Inline space="space.100">
        <Button appearance="primary" isDisabled={busy} onClick={handleRunAudit}>
          {busy ? 'Auditing...' : 'Run Live Audit'}
        </Button>
        <Button appearance="default" isDisabled={busy} onClick={handlePostGate}>
          Post Gate Checklist
        </Button>
      </Inline>

      <Text>Audit runs saved: {audit.historyCount} · Last checked: {audit.auditedAt?.slice(0, 19).replace('T', ' ')}</Text>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
