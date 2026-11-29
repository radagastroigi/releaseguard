# ReleaseGuard

**A ship-readiness gate and Rovo AI agent for Jira**  
Built for Atlassian Codegeist 2026.

ReleaseGuard checks Jira and Confluence context to produce a deterministic ship-readiness score from 0 to 100. It also provides a Rovo agent that can run the audit and post a checklist to a Jira issue.


## Install & Try ReleaseGuard (Judges Start Here)

Devpost caps the "Try it out" URL field at 255 characters and the Atlassian Forge production installation link exceeds that limit, so the full install link is provided here:

- **Production Installation Link (Jira):** [Install ReleaseGuard on Jira](https://developer.atlassian.com/console/install/880f4e4c-be98-437d-98e5-ea52aa4878b6?signature=AYABeCEXHXfdSD3DX3M312EvlN4AAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBa0zIKcpcwUGpWN4VN1fXsgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDCmrmRBvDOBxqJAJTAIBEIA71qho98bt9oRrKDtG%2FAzDzK2pL0K%2F51tu3D3UCey6bPA9kp1WS%2BsX9SmuvkIGv9leccsv9MkI3Jyvac0AB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgFWV2eLh5SUQLUhcovxtlrcAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMKzt9P1%2BWcspuzUauAgEQgDvRKLaxf9a3z%2F%2BqJ%2BS2YTRCNTuOTdk6zMDu%2B3v%2BTZH6lwXFxpUu5xVcZ7mAYfRzC066eSbLMvWt4T4ELQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAdYivem%2BczY7B%2BHQnhHFKdsAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAw60VKU%2FDsz7YQHlzcCARCAO4nv7l7Lk5jgyX4mNdxaNOk9qRon5MxVCAuwk%2F0pSD8zwWDeyZh%2BvRlWqB%2B9WF%2BqnEyrBYc7G1wFhy6BAgAAAAAMAAAQAAAAAAAAAAAAAAAAAE27ACQREoDa3VJ863Sa47L%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADLliD7GrzVjOCFawtd0CDT2DDU%2FCBiVRQ3BuvFCRNDwOR47%2FlhcsERq0WXqTk0SjGQ2awS8Fyz4kb0%2BULlxu%2FqZP58%3D&product=jira)
- **Demo Video (< 5 min):** https://youtu.be/ZfU-tF_pU-M
- **Source Code:** https://github.com/radagastroigi/releaseguard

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


