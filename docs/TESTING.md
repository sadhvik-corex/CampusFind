# Testing and verification

## Current mission status (2026-11-28)

| Stage | Status | Evidence |
|---|---|---|
| GitHub | COMPLETE | Private repository `sadhvik-corex/CampusFind`; existing `main` history preserved and the deployment documentation commit pushed without force. |
| MongoDB Atlas | COMPLETE | Dedicated `CampusFind` project and free M0 cluster in Mumbai. The `campusfind_app` user has `readWrite` on the `campusfind` database. Render Singapore CIDRs are configured on this project only. |
| Render | LIVE | Free web service `campusfind-lost-and-found`, connected to the private repository's `main` branch. The latest pushed commit is live. |
| Local application and Atlas | VERIFIED | Started the app with the local `.env`; `/api/health` returned success. The server listens only after the Atlas connection succeeds. |
| Public application | VERIFIED | The deployed site returned HTTP 200, and `/api/health` returned the application success response. |
| Demo sample data | VERIFIED | Atlas contains 10 clearly labelled fictional demo listings plus one pre-existing listing. Existing production data was left unchanged. |
| Additional feature | IMPLEMENTED, LIVE UI TEST PENDING | The item API supports composable full-text search plus type, category, case-insensitive location substring, and status filters. The browser exposes keyword, type, category, and campus-location filters. |
| Secrets | CONFIGURED | Required environment variable keys are configured in Render. Values are kept out of source control and documentation; `.env` is not tracked. |
| Postman execution | NOT RUN | Postman is installed, but its desktop window did not remain targetable through the available Windows UI bridge. No API tests were claimed as passed. Follow [the manual guide](MANUAL_TESTING.md) when Postman UI is available. |
| Screenshots | NOT CAPTURED | Genuine saved screenshots are still required. See [the evidence checklist](SCREENSHOT_CHECKLIST.md). |

See [the deployment guide](DEPLOYMENT.md) for the live URL, Render configuration, Atlas network policy, and redeploy steps.

## Postman collection

Import `postman/CampusFind.postman_collection.json` and follow [the manual guide](MANUAL_TESTING.md). The collection is named **CampusFind API Testing**, has five folders and 26 requests, and checks authentication, item CRUD/search, claim submit/history/review, validation, and authorization. It generates unique owner and claimant emails and captures JWTs, item IDs, and claim IDs. Collection variables persist between runs in Postman; if reusing them, the accounts created by the first run remain available for login.

The API-backed manual run requires a configured MongoDB connection and a running app. Run `npm start`, then send requests in the guide's order. Review each assertion result; do not infer a pass from a response alone. The collection uses a fresh owner/claimant pair and a fresh item on its first run; persisted Postman collection variables let later runs log back into those test accounts.

## Workspace verification record

Recorded 2026-11-28:

| Check | Result | Details |
|---|---|---|
| Contract tests | PASS | `npm.cmd test`: 4 passed, 0 failed. These are source/configuration checks, not API end-to-end tests. |
| Local startup | PASS | The app started using the existing ignored `.env` and returned success from `/api/health`; startup waits for the Atlas connection. |
| Atlas | PASS | The dedicated project and M0 cluster connect. Database counts: 11 items (10 demo), 2 users, and 0 claims. |
| Public site and health | PASS | Live homepage returned HTTP 200; `/api/health` returned `success: true`. |
| Render deploy | PASS | Free Singapore web service, commit-triggered deploy from `main`, latest deploy live. |
| Postman requests | NOT EXECUTED | Postman launch reported that no targetable window was exposed; a later accessibility capture failed and the window disappeared. No actual API case results exist yet. |
| Screenshots | NOT CAPTURED | No screenshots have been saved under `evidence/`. |
| Assignment/report PDFs | NOT AVAILABLE | The assignment instruction PDF and official report-template PDF were not present in the supplied attachment directory or project at audit time. |

Do not report the Postman cases as passed until each request is sent and its actual response recorded through the Postman UI. The source-level results above do not substitute for manual API testing.
