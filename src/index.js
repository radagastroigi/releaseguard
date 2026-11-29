import Resolver from '@forge/resolver';
import { kvs } from '@forge/kvs';
import { runReleaseAudit, postGateComment } from './auditor';

const resolver = new Resolver();

resolver.define('getAudit', async (req) => {
  const issueKey = req.context?.extension?.issue?.key;
  if (!issueKey) throw new Error('No Jira issue key in context');
  const cached = await kvs.get(`audit:${issueKey}`);
  if (cached) return cached;
  return runReleaseAudit(issueKey);
});

resolver.define('runAuditNow', async (req) => {
  const issueKey = req.context?.extension?.issue?.key;
  if (!issueKey) throw new Error('No Jira issue key in context');
  return runReleaseAudit(issueKey);
});

resolver.define('postGateNow', async (req) => {
  const issueKey = req.context?.extension?.issue?.key;
  if (!issueKey) throw new Error('No Jira issue key in context');
  return postGateComment(issueKey);
});

export const handler = resolver.getDefinitions();

export async function auditRelease(payload) {
  const issueKey = payload?.issueKey;
  if (!issueKey) return { error: 'issueKey is required' };
  return runReleaseAudit(issueKey.trim().toUpperCase());
}

export async function postReleaseGate(payload) {
  const issueKey = payload?.issueKey;
  if (!issueKey) return { error: 'issueKey is required' };
  return postGateComment(issueKey.trim().toUpperCase());
}
