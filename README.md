# LeakGuard for Jira

Catch leaked secrets in Jira issues before they spread — scanned inside Forge, nothing leaves your site.

LeakGuard adds a panel to every Jira issue that scans the issue summary and description for private keys, AWS access keys, GitHub tokens, JWTs, raw passwords and API keys, internal/staging URLs, and personal data such as emails and phone numbers. It shows a 0–100 risk score, masked findings with a concrete fix for each, and a safe summary you can paste into a comment without re-leaking anything.

Built on Atlassian Forge (UI Kit issue panel + resolver) for Codegeist 2026. Detection is deterministic rules running entirely inside Forge: no external service, no LLM calls, no stored data. See [PRIVACY.md](PRIVACY.md).

## Develop

```bash
npm install
forge deploy
forge install --site <your-site>.atlassian.net --product jira --environment development
```

## License

MIT
