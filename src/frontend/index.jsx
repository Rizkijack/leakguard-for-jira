import React, { useCallback, useEffect, useState } from 'react';
import ForgeReconciler, { Button, Heading, Stack, Text, useProductContext } from '@forge/react';
import { invoke } from '@forge/bridge';

const App = () => {
  const context = useProductContext();
  const issueKey = context?.extension?.issue?.key;
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const run = useCallback(async () => {
    if (!issueKey) return;
    setLoading(true);
    setError(null);
    try {
      setData(await invoke('scanIssue', { issueKey }));
    } catch (e) {
      setError(String(e?.message || e));
    } finally {
      setLoading(false);
    }
  }, [issueKey]);

  useEffect(() => { run(); }, [run]);

  if (!context) return <Text>Loading LeakGuard…</Text>;
  if (!issueKey) return <Text>LeakGuard: open this panel from a Jira issue.</Text>;
  if (loading && !data) return <Text>Scanning {issueKey} for leaked secrets…</Text>;
  if (error) {
    return (
      <Stack space="space.100">
        <Text>Scan failed: {error}</Text>
        <Button appearance="primary" onClick={run}>Retry scan</Button>
      </Stack>
    );
  }
  if (!data) return <Text>No result yet.</Text>;

  return (
    <Stack space="space.150">
      <Heading size="medium">
        Risk score: {data.score}/100 ({data.level})
      </Heading>
      {data.findings.length === 0 ? (
        <Text>No leaks detected in this issue title and description. Nice and clean.</Text>
      ) : (
        data.findings.map((f, i) => (
          <Stack key={i} space="space.050">
            <Text>{f.label}: {f.masked}</Text>
            <Text>{f.fix}</Text>
          </Stack>
        ))
      )}
      <Heading size="small">Safe summary (masked, paste into a comment)</Heading>
      <Text>{data.summary}</Text>
      <Button appearance="primary" onClick={run} isDisabled={loading}>
        {loading ? 'Scanning…' : 'Rescan issue'}
      </Button>
      <Text>Scanning runs inside Forge. Issue text never leaves Atlassian; no LLM, no third-party calls.</Text>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
