import api, { route } from '@forge/api';
import { kvs } from '@forge/kvs';

function extractPlainText(adf) {
  if (!adf) return '';
  if (typeof adf === 'string') return adf;
  let out = '';
  if (adf.text) out += adf.text + ' ';
  if (Array.isArray(adf.content)) {
    for (const child of adf.content) out += extractPlainText(child);
  }
  return out.trim();
}

export async function runReleaseAudit(issueKey) {
  const issueRes = await api.asUser().requestJira(
    route`/rest/api/3/issue/${issueKey}?fields=summary,description,status,priority,assignee,subtasks,issuelinks,labels`
  );
  if (!issueRes.ok) {
    throw new Error(`Failed to fetch Jira issue ${issueKey} (${issueRes.status})`);
  }
  const issue = await issueRes.json();
  const fields = issue.fields || {};

  const summary = fields.summary || '';
  const descText = extractPlainText(fields.description);
  const fullText = `${summary} ${descText}`.toLowerCase();

  const subtasks = Array.isArray(fields.subtasks) ? fields.subtasks : [];
  const openSubtasks = subtasks.filter((s) => s.fields?.status?.statusCategory?.key !== 'done');

  const links = Array.isArray(fields.issuelinks) ? fields.issuelinks : [];
  const openBlockers = links.filter((l) => {
    const inward = l.inwardIssue;
    const isBlockedBy = (l.type?.inward || '').toLowerCase().includes('block');
    return inward && isBlockedBy && inward.fields?.status?.statusCategory?.key !== 'done';
  });

  // 1) Check Confluence pages directly linked on the Jira issue
  let confluencePages = [];
  try {
    const remoteRes = await api.asUser().requestJira(route`/rest/api/3/issue/${issueKey}/remotelink`);
    if (remoteRes.ok) {
      const remotes = await remoteRes.json();
      for (const r of remotes || []) {
        const title = r.object?.title;
        const url = r.object?.url || '';
        if (title && (url.includes('/wiki') || (r.application?.type || '').includes('confluence'))) {
          confluencePages.push({ id: String(r.id), title, url });
        }
      }
    }
  } catch {}

  // 2) Also search Confluence by summary keywords if none linked directly
  if (confluencePages.length === 0) {
    const keywords = summary
      .replace(/[^a-zA-Z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 4)
      .slice(0, 3);
    if (keywords.length > 0) {
      const cql = `type=page AND (${keywords.map((k) => `text ~ "${k}"`).join(' OR ')})`;
      try {
        const confRes = await api.asUser().requestConfluence(
          route`/wiki/rest/api/content/search?cql=${cql}&limit=3`
        );
        if (confRes.ok) {
          const confData = await confRes.json();
          confluencePages = (confData.results || []).map((p) => ({
            id: p.id,
            title: p.title,
            url: p._links?.webui ? `/wiki${p._links.webui}` : '',
          }));
        }
      } catch {}
    }
  }

  const hasDesc = descText.length >= 25;
  const hasAssignee = Boolean(fields.assignee);
  const subtasksClear = openSubtasks.length === 0;
  const blockersClear = openBlockers.length === 0;
  const hasRollback = /(rollback|revert|fallback|mitigation|feature flag)/i.test(fullText);
  const hasRunbook = confluencePages.length > 0;

  const checks = [
    { label: 'Acceptance / Context (>= 25 chars)', passed: hasDesc, points: hasDesc ? 20 : 0, max: 20, detail: hasDesc ? 'Context documented' : 'Description too short or empty' },
    { label: 'Owner Assigned', passed: hasAssignee, points: hasAssignee ? 15 : 0, max: 15, detail: hasAssignee ? fields.assignee.displayName : 'No assignee set' },
    { label: 'Subtasks Completed', passed: subtasksClear, points: subtasksClear ? 20 : 0, max: 20, detail: subtasksClear ? `${subtasks.length} subtasks clear` : `${openSubtasks.length} open subtask(s)` },
    { label: 'Zero Open Blockers', passed: blockersClear, points: blockersClear ? 20 : 0, max: 20, detail: blockersClear ? 'No active blockers' : `${openBlockers.length} open blocker(s)` },
    { label: 'Rollback / Mitigation Plan', passed: hasRollback, points: hasRollback ? 10 : 0, max: 10, detail: hasRollback ? 'Rollback keywords detected' : 'Add rollback or fallback notes' },
    { label: 'Confluence Runbook / Spec Match', passed: hasRunbook, points: hasRunbook ? 15 : 0, max: 15, detail: hasRunbook ? `${confluencePages.length} matching page(s)` : 'No matching Confluence page found' },
  ];

  const score = checks.reduce((sum, c) => sum + c.points, 0);
  const verdict = score >= 80 && blockersClear && subtasksClear ? 'SHIP READY' : 'HOLD';

  const prev = (await kvs.get(`audit:${issueKey}`)) || { historyCount: 0 };
  const result = {
    issueKey,
    summary,
    score,
    verdict,
    checks,
    confluencePages,
    historyCount: (prev.historyCount || 0) + 1,
    auditedAt: new Date().toISOString(),
  };

  await kvs.set(`audit:${issueKey}`, result);
  return result;
}

export async function postGateComment(issueKey) {
  const audit = await runReleaseAudit(issueKey);
  const lines = audit.checks.map(
    (c) => `${c.passed ? '[PASS]' : '[FAIL]'} ${c.label} (${c.points}/${c.max}) — ${c.detail}`
  );
  const bodyText = `ReleaseGuard Audit (${audit.verdict} · ${audit.score}/100)\n\n${lines.join('\n')}`;

  const res = await api.asUser().requestJira(
    route`/rest/api/3/issue/${issueKey}/comment`,
    {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        body: {
          type: 'doc',
          version: 1,
          content: [{ type: 'paragraph', content: [{ type: 'text', text: bodyText }] }],
        },
      }),
    }
  );

  if (!res.ok) {
    throw new Error(`Failed to post comment on ${issueKey} (${res.status})`);
  }
  return { posted: true, issueKey, score: audit.score, verdict: audit.verdict };
}
