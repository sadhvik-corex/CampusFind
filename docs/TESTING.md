# Testing and verification

## Postman collection

Import `postman/CampusFind.postman_collection.json` and run the requests in order. The collection contains automated Postman checks across authentication, item CRUD, claim submit/history/review, validation, and authorization. It generates unique owner and claimant emails and captures JWTs, item IDs, and claim IDs. Collection variables persist between runs in Postman; if reusing them, the accounts created by the first run remain available for login.

The API-backed collection run requires a configured MongoDB connection and a running app. Run `npm start`, then use Postman's Collection Runner. Review each assertion result; do not infer a pass from a response alone. The collection uses a fresh owner/claimant pair and a fresh item on its first run; persisted Postman collection variables let later runs log back into those test accounts.

## Workspace verification record

Recorded 2026-11-27:

| Check | Result | Details |
|---|---|---|
| Installed dependency tree | PASS | `npm.cmd ls --depth=0` found all declared runtime and development dependencies. |
| Contract tests | PASS | `npm test` ran 4 Node tests for branding, API route integration, Postman coverage, and secret/image URL rules; all passed. |
| JavaScript syntax | PASS | `node --check` completed for application and contract test JavaScript files. |
| JSON syntax | PASS | Project JSON files parsed; CampusFind Postman collection contains 25 ordered requests with test scripts. |
| Start command | BLOCKED by configuration | `npm.cmd start` exited with the expected missing `MONGODB_URI` / `JWT_SECRET` message. No `.env` exists and `.env.example` contains placeholders only. |
| MongoDB connection | NOT RUN | No database URI or credentials are configured. |
| HTTP/API/Postman flows | NOT RUN | The app cannot listen until MongoDB connects; Newman and the Postman CLI are not installed. Registration, login, item CRUD, claims and authorization still need a run against a configured database. |
| Render YAML parser check | NOT RUN | No YAML parsing library is installed in this workspace. The Blueprint was updated by inspection. |
| GitHub / Render live deployment | NOT RUN | No Git remote, GitHub/Render CLI, CLI authentication, or deployment URL is configured. |

Do not report the blocked or unrun checks as passed. The frontend/API integration has contract-level static validation only; no HTTP or database-backed flow has been exercised in this workspace.

## Complete the blocked checks

1. Copy `.env.example` to `.env` inside the project directory.
2. Set `MONGODB_URI` to a reachable MongoDB URI and `JWT_SECRET` to a private random value of at least 32 characters. Never paste either value into chat or commit `.env`.
3. Run `npm start`, open the site and check `/api/health`.
4. Run the Postman collection in order. Record the actual status for each request, including claim/review flows that need two student accounts.
5. Re-run these checks against the Render URL after deployment.
