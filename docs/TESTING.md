# Testing and verification

## Postman collection

Import `postman/CampusFind.postman_collection.json` and follow [the manual guide](MANUAL_TESTING.md). The collection is named **CampusFind API Testing**, has five folders and 26 requests, and checks authentication, item CRUD/search, claim submit/history/review, validation, and authorization. It generates unique owner and claimant emails and captures JWTs, item IDs, and claim IDs. Collection variables persist between runs in Postman; if reusing them, the accounts created by the first run remain available for login.

The API-backed manual run requires a configured MongoDB connection and a running app. Run `npm start`, then send requests in the guide's order. Review each assertion result; do not infer a pass from a response alone. The collection uses a fresh owner/claimant pair and a fresh item on its first run; persisted Postman collection variables let later runs log back into those test accounts.

## Workspace verification record

Recorded 2026-11-27:

| Check | Result | Details |
|---|---|---|
| Installed dependency tree | PASS | `npm.cmd ls --depth=0` found all declared runtime and development dependencies. |
| Contract tests | PASS | `npm test` ran 4 Node tests for branding, API route integration, Postman coverage, and secret/image URL rules; all passed. |
| JavaScript syntax | PASS | `node --check` completed for application and contract test JavaScript files. |
| JSON syntax | PASS | Project JSON files parsed; CampusFind Postman collection contains 26 described requests with test scripts. |
| Start command | BLOCKED by configuration | `npm.cmd start` exited with the expected missing `MONGODB_URI` / `JWT_SECRET` message. No `.env` exists and `.env.example` contains placeholders only. |
| MongoDB connection | NOT RUN | No database URI or credentials are configured. |
| HTTP/API/Postman flows | NOT RUN | Per the owner's instruction, the collection was not executed. The app also cannot listen until MongoDB connects. Registration, login, item CRUD, claims and authorization still need manual testing against a configured database. |
| Render YAML parser check | NOT RUN | No YAML parsing library is installed in this workspace. The Blueprint was updated by inspection. |
| CLI and external services | BLOCKED by availability | Git 2.51.0 is installed. `gh`, `atlas`, `mongosh`, `mongod`, `render`, `newman`, `postman`, and browser screenshot executables were not found. No Git remote or `.env` is configured, so CLI authentication and external service state could not be checked. |
| Screenshots | NOT CAPTURED | No browser screenshot executable is installed. Manual capture instructions are in [the screenshot checklist](SCREENSHOT_CHECKLIST.md). |

Do not report the blocked or unrun checks as passed. The frontend/API integration has contract-level static validation only; no HTTP or database-backed flow has been exercised in this workspace.

## Complete the blocked checks

1. Copy `.env.example` to `.env` inside the project directory.
2. Set `MONGODB_URI` to a reachable MongoDB URI and `JWT_SECRET` to a private random value of at least 32 characters. Never paste either value into chat or commit `.env`.
3. Run `npm start`, open the site and check `/api/health`.
4. Manually send the Postman requests in the order in [docs/MANUAL_TESTING.md](MANUAL_TESTING.md). Record actual statuses for the two-account claim/review flow.
5. Re-run these checks against the Render URL after deployment.
