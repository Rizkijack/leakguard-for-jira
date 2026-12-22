# LeakGuard for Jira — Privacy Policy

Last updated: 22 December 2026

LeakGuard is a Forge app for Jira built by Rizki Jack for the Atlassian Codegeist 2026 hackathon.

## What the app accesses
When a user opens the LeakGuard panel on a Jira issue, the app reads that issue's summary and description through the Jira REST API, using the `read:jira-work` scope, in order to scan the text for leaked secrets and personal data.

## What the app stores
Nothing. LeakGuard does not store issue content, scan results, or personal data. Scanning runs inside Atlassian Forge, findings are shown masked in the panel, and no data is sent to any third-party service. The app does not use LLM or AI APIs.

## Data sharing
No data is shared with third parties. There is no analytics, advertising, or tracking in the app.

## Contact
Questions about this policy: rizkijack@rizkijack.pp.ua
