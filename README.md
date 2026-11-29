# ReleaseGuard

**A ship-readiness gate and Rovo AI agent for Jira**  
Built for Atlassian Codegeist 2026.

ReleaseGuard checks Jira and Confluence context to produce a deterministic ship-readiness score from 0 to 100. It also provides a Rovo agent that can run the audit and post a checklist to a Jira issue.

## Features

- **Release audit:** Checks Jira acceptance context, assignee, open subtasks, linked blockers, rollback information, and relevant Confluence runbooks.
- **Jira issue panel:** Shows the readiness score, gate results, and evidence. Lets users post an audit checklist comment.
- **Rovo agent:** Provides actions to run an audit and post its checklist.
- **Audit history:** Stores audit snapshots using Forge Key-Value Storage.

## Architecture

- **Platform:** Atlassian Forge
- **Runtime:** Node.js (as configured in `manifest.yml`)
- **Interface:** Forge UI Kit and React
- **APIs:** Jira and Confluence REST APIs
- **Storage:** `@forge/kvs`

## Project structure

- `src/auditor.js` — audit logic
- `src/frontend/index.jsx` — Jira issue panel
- `manifest.yml` — Forge app modules and Rovo agent configuration

## Setup

Install the project dependencies:

```bash
npm install
forge deploy --approve MAJOR_VERSION_RULE
forge install