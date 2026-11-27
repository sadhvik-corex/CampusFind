# Testing and verification

## Postman collection

Import `postman/REUNITE.postman_collection.json` and run the requests in order. The collection contains 15 requests, each with a Postman test script. Register uses a demo student account, Login refreshes the collection token, and Create item stores `itemId`. Reusing the same demo account is expected; registration permits the duplicate-account `409` case so the subsequent Login can proceed.

The API-backed collection run requires a configured MongoDB connection and a running app. Run `npm start`, then use Postman's Collection Runner. Review each assertion result; do not infer a pass from a response alone.

## Workspace verification record

Recorded 2026-11-27:

| Check | Result | Details |
|---|---|---|
| Installed dependency tree | PASS | `npm.cmd ls --depth=0` found all declared runtime and development dependencies. |
| JavaScript syntax | PASS | `node --check` completed for application JavaScript files. |
| JSON syntax | PASS | Project JSON files parsed; Postman collection parsed with 15 requests and a test script on each request. |
| Start command | BLOCKED by configuration | `npm.cmd start` exited with the expected missing `MONGODB_URI` / `JWT_SECRET` message. No `.env` exists and `.env.example` contains placeholders only. |
| MongoDB connection | NOT RUN | No database URI or credentials are configured. |
| HTTP/API/Postman flows | NOT RUN | The app cannot listen until MongoDB connects; Newman is not installed. Registration, login, item CRUD, claims and authorization still need a run against a configured database. |
| Render YAML parser check | NOT RUN | No YAML parsing library is installed in this workspace. The Blueprint was updated by inspection. |
| GitHub / Render live deployment | NOT RUN | This folder had no Git repository or remote, and no deployment URL or service credentials are configured. |

Do not report the blocked or unrun checks as passed. The frontend/API code has only had static validation in this workspace so far.

## Complete the blocked checks

1. Copy `.env.example` to `.env` inside the project directory.
2. Set `MONGODB_URI` to a reachable MongoDB URI and `JWT_SECRET` to a private random value of at least 32 characters. Never paste either value into chat or commit `.env`.
3. Run `npm start`, open the site and check `/api/health`.
4. Run the Postman collection in order. Record the actual status for each request, including claim/review flows that need two student accounts.
5. Re-run these checks against the Render URL after deployment.
