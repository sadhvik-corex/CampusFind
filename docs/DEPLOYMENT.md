# CampusFind deployment

## Live service

- **URL:** https://campusfind-lost-and-found-1vyh.onrender.com
- **Health check:** https://campusfind-lost-and-found-1vyh.onrender.com/api/health
- **GitHub source:** `sadhvik-corex/CampusFind`, branch `main` (private)
- **Render service:** `campusfind-lost-and-found` on the Free plan, Singapore region
- **Atlas database:** dedicated `CampusFind` project and M0 cluster in `AP_SOUTH_1` (Mumbai)

Deployment was verified live on 2026-11-28. The service returned HTTP 200 with the application's success response from `/api/health`. The server opens its listener only after Mongoose connects, so this also verifies the deployed service could connect to Atlas.

## Render configuration

The repository's `render.yaml` is the service configuration:

- Node runtime
- Free compute plan
- Automatic deploys on commits to `main`
- Build command: `npm ci`
- Start command: `npm start`
- Health path: `/api/health`
- Environment keys: `NODE_ENV=production`, `JWT_EXPIRES_IN=7d`, `MONGODB_URI`, and `JWT_SECRET`

Set the values for `MONGODB_URI` and `JWT_SECRET` in the Render service's environment settings. Do not put their values in this file, source control, build commands, or logs. Keep `.env` local and untracked.

## Atlas network access

The `CampusFind` Atlas project allows the Render Singapore shared outbound CIDRs `74.220.52.0/24` and `74.220.60.0/24`, plus the developer host's existing `/32` entry. These ranges are shared by Render services in Singapore. Atlas database authentication remains required; the application database user is scoped to `readWrite` on the `campusfind` database.

## Redeploy and verify

Push a CampusFind change to `main` to start a Render deployment, or trigger a manual deploy from the Render service dashboard. Confirm the deployment reaches **Live**, then request `/api/health`. Do not print environment values while inspecting service settings or logs.
