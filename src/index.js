import Resolver from '@forge/resolver';
import api, { route } from '@forge/api';
import { scan, safeSummary } from './scanner';

const resolver = new Resolver();

// Jira description is Atlassian Document Format (ADF); flatten to plain text.
function adfToText(node) {
  if (!node) return '';
  if (typeof node === 'string') return node;
  let out = '';
  if (node.type === 'text' && node.text) out += node.text;
  if (node.type === 'hardBreak') out += '\n';
  for (const child of node.content || []) out += adfToText(child);
  if (['paragraph', 'heading', 'listItem', 'codeBlock'].includes(node.type)) out += '\n';
  return out;
}

resolver.define('scanIssue', async ({ payload, context }) => {
  const issueKey = payload?.issueKey || context?.extension?.issue?.key;
  if (!issueKey) throw new Error('issueKey missing from panel context');

  const res = await api.asUser().requestJira(
    route`/rest/api/3/issue/${issueKey}`,
    { headers: { Accept: 'application/json' } }
  );
  if (!res.ok) throw new Error(`Jira API ${res.status} for ${issueKey}`);
  const issue = await res.json();

  const summary = issue.fields?.summary || '';
  const description = adfToText(issue.fields?.description);
  const result = scan(`${summary}\n${description}`);

  // Only masked findings leave the resolver — never the raw issue text.
  return { issueKey, ...result, summary: safeSummary(result) };
});

export const handler = resolver.getDefinitions();
