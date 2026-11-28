# CampusFind

**Campus Lost & Found Portal**

CampusFind helps campus communities report lost and found belongings, search listings, and return items through owner-reviewed claims.

## Features

- Responsive listing board with keyword, lost/found, category, and campus-location filters
- Combined API search across title, description, type, category, campus location, and status; results are ordered newest first
- Student registration and login with bcrypt password hashing and JWT authentication
- Create, edit, view, and delete item listings
- Submit claims, view personal claim history, and review claims on your listings
- Admin overview with platform statistics and user directory
- Request validation, ownership authorization, rate limits, security headers, and JSON errors
- Optional externally hosted image URLs; direct file upload is not enabled
- Postman API integration collection with automated assertions

## Technology stack

HTML, CSS, and vanilla JavaScript; Node.js 18+, Express 4, MongoDB/Mongoose, bcryptjs, JSON Web Tokens, Helmet, CORS, and express-rate-limit.

## Installation

Prerequisites: Node.js 18 or newer, npm, and a reachable MongoDB database (local or MongoDB Atlas).

1. Open this project directory in VS Code.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and set `MONGODB_URI` to the database connection string.
4. Replace `JWT_SECRET` with a private random value of at least 32 characters. Keep `.env` private and untracked.
5. Run `npm start` (or `npm run dev` during development).
6. Open `http://localhost:5000`; health endpoint: `http://localhost:5000/api/health`.

The example database URI is a placeholder. The server does not listen until it connects to MongoDB.

### MongoDB Atlas setup

The live app uses a dedicated `CampusFind` Atlas project and free M0 cluster in Mumbai. The `campusfind_app` database user is limited to `readWrite` on the `campusfind` database. Local startup and the deployed app both connected successfully. See [the deployment guide](docs/DEPLOYMENT.md) for safe network and environment setup details. Never commit or share the URI or database password.

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `MONGODB_URI` | Yes | MongoDB connection URI |
| `JWT_SECRET` | Yes | JWT signing secret, at least 32 characters |
| `JWT_EXPIRES_IN` | No | Token lifetime, defaults to `7d` |
| `PORT` | No | HTTP port, defaults to `5000` |
| `NODE_ENV` | No | Set to `production` on Render |

## Architecture

```text
Browser (HTML/CSS/JavaScript)
        │ same-origin JSON requests (/api)
        ▼
Express server ── JWT authentication / ownership / admin checks
        │ Mongoose
        ▼
MongoDB (users, items, claims)
```

`server.js` configures middleware, serves `public/`, mounts API routes, and connects to MongoDB. Routes delegate to controllers; Mongoose models define User, Item, and Claim data. JWT middleware protects user actions, while role/ownership checks restrict administrative and listing operations.

## API overview

Protected requests require `Authorization: Bearer <token>`. See [docs/API.md](docs/API.md) for request bodies and responses.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/auth/register` | Register a student |
| POST | `/api/auth/login` | Authenticate and receive a JWT |
| GET | `/api/auth/me` | Current user |
| GET/POST | `/api/items` | Search listings / create listing |
| GET | `/api/items/mine` | Current user's listings |
| GET/PATCH/DELETE | `/api/items/:id` | Get or manage a listing |
| POST | `/api/claims/:itemId` | Submit a claim |
| GET | `/api/claims/mine` | Submitted claims |
| GET | `/api/claims/received` | Claims on owned listings |
| PATCH | `/api/claims/:id/review` | Approve or reject a claim |
| GET | `/api/admin/dashboard` | Admin statistics |
| GET | `/api/admin/users` | Admin user list |

## Postman

Import the **CampusFind API Testing** collection from [postman/CampusFind.postman_collection.json](postman/CampusFind.postman_collection.json). It has five beginner-friendly folders and 26 requests, including combined search/filter verification. The collection creates two fictional test students, captures their tokens locally, creates a listing, exercises claims/review, and checks validation and authorization. Follow [docs/MANUAL_TESTING.md](docs/MANUAL_TESTING.md) to run requests manually. Set `baseUrl` to the site origin to test a deployment. The collection is present but no Postman requests have been executed yet; the installed desktop app did not expose a stable UI window during this verification.

## Screenshots and evidence

See [docs/SCREENSHOT_CHECKLIST.md](docs/SCREENSHOT_CHECKLIST.md) for exact filenames and framing. The [evidence folder](evidence/README.md) contains genuine local verification notes; screenshots are pending manual capture after the app, Postman, and external services are available.

## Admin setup

Public registration always creates a student account. For a controlled development/demo database, promote a trusted account's `role` to `admin` through MongoDB tools. Do not add public role selection or commit credentials.

## Render deployment

The Render Blueprint is in `render.yaml`; the service `campusfind-lost-and-found` runs on the Free plan in Singapore, deploys commits to `main` automatically, uses `npm ci` and `npm start`, and checks `/api/health`. The live URL is https://campusfind-lost-and-found-1vyh.onrender.com. Set `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, and `NODE_ENV=production` in Render's environment settings. Use managed MongoDB. Listing images must be hosted externally because local disk upload/storage is not implemented.

The private GitHub repository is [sadhvik-corex/CampusFind](https://github.com/sadhvik-corex/CampusFind). Git history is preserved on `main`; the deployment workflow is documented in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Submission report

CampusFind addresses the difficulty of returning belongings in a campus community. Students post lost/found details and search one shared board. A student can submit identifying information as a claim; the listing owner reviews it. The browser communicates with an Express JSON API, MongoDB stores users/listings/claims, and JWT middleware protects account operations. Admin endpoints provide platform statistics and a user directory. Direct photo uploads, email notifications, password recovery, and real-time messaging are outside the current scope.

## Presentation outline

1. Campus lost-property problem and target users
2. CampusFind workflow and interface
3. Architecture: browser → Express API → MongoDB
4. Data model, JWT authentication, and authorization
5. Demo: register, post, search, claim, and review
6. API tests and security controls
7. Limitations and future work

## Demo sequence

1. Register/sign in as an item owner and post a found item.
2. Search and open the listing.
3. Use a second student account to submit a claim.
4. Return to the owner account and approve or reject it in My activity.
5. Show the admin overview using a pre-promoted demo account.

## Viva questions

- Why are passwords hashed with bcrypt?
- How does JWT authentication work in CampusFind?
- How do ownership checks prevent cross-user listing edits?
- Why are claims modeled separately from items?
- How does the unique item/claimant index prevent duplicate claims?
- What changes would be needed for uploads, notifications, and password reset?

## Contributors

Contributor names are not listed because no names were supplied for publication. Add the project team's approved names before submission.

## Verification and release status

The local `.env` is ignored by Git. The private repository, dedicated free Atlas project/cluster, and free Render service are configured. The live website and `/api/health` endpoint return success, and server startup waits for Atlas connection. Four source-level contract tests pass, but user/API workflows have not yet been manually exercised through Postman. See [docs/TESTING.md](docs/TESTING.md) and [the assignment audit](docs/ASSIGNMENT_AUDIT.md) for exact verification status.
