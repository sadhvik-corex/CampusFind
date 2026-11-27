# REUNITE — Campus Lost & Found

REUNITE is a campus community application for reporting lost and found belongings, searching listings, and submitting claims to item owners.

## Features

- Responsive listing board with search, type and category filters
- Student registration and login using bcrypt password hashing and JWT sessions
- Create, edit, view and delete item listings
- Submit claims, view claim history, and approve or reject claims as the listing owner
- Admin dashboard statistics and user directory
- Request validation, authorization, rate limiting, security headers and consistent JSON errors
- Optional image URLs for listings; direct image uploads are not enabled
- Importable Postman collection with 15 API requests and automatic token/item ID variables

## Technology

HTML, CSS and vanilla JavaScript; Node.js 18+, Express 4, MongoDB with Mongoose, bcryptjs, JSON Web Tokens, Helmet, CORS and express-rate-limit.

## Local setup

Prerequisites: Node.js 18 or newer, npm, and a reachable MongoDB database (local or MongoDB Atlas).

1. Open this project directory in VS Code.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env` and set `MONGODB_URI` to your database connection string.
4. Replace `JWT_SECRET` with a private random value of at least 32 characters. Keep `.env` out of Git.
5. Start the app with `npm start` (or `npm run dev` if nodemon is installed).
6. Open `http://localhost:5000`; health check: `http://localhost:5000/api/health`.

The server exits with a clear message when required configuration is missing or MongoDB cannot connect. The example MongoDB URI is only a placeholder.

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | Yes | MongoDB connection URI |
| `JWT_SECRET` | Yes | Private signing secret, minimum 32 characters |
| `JWT_EXPIRES_IN` | No | JWT lifetime; defaults to `7d` |
| `PORT` | No | HTTP port; defaults to `5000` |
| `NODE_ENV` | No | Set to `production` in deployment |

## API

Protected requests use `Authorization: Bearer <token>`. Full request and response notes are in [docs/API.md](docs/API.md).

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/auth/register` | Register a student account |
| POST | `/api/auth/login` | Sign in and receive a JWT |
| GET | `/api/auth/me` | Get the authenticated user |
| GET/POST | `/api/items` | Search listings / create a listing |
| GET | `/api/items/mine` | List the authenticated user's items |
| GET/PATCH/DELETE | `/api/items/:id` | Read or manage an item |
| POST | `/api/claims/:itemId` | Submit a claim |
| GET | `/api/claims/mine` | List submitted claims |
| GET | `/api/claims/received` | List claims on the user's items |
| PATCH | `/api/claims/:id/review` | Approve or reject a claim |
| GET | `/api/admin/dashboard` | Admin-only statistics |
| GET | `/api/admin/users` | Admin-only user list |

## Project structure

```text
server.js                  Express app, middleware and MongoDB startup
src/config/                Database configuration note
src/controllers/           Auth, item, claim and admin handlers
src/middleware/            JWT authentication and admin authorization
src/models/                Mongoose User, Item and Claim schemas
src/routes/                API route definitions
public/                    Single-page frontend
postman/                   Postman API collection
docs/                      API reference and testing checklist
render.yaml                Render Blueprint service configuration
```

## Admin account

Public registration always creates a student. To enable admin routes in a development/evaluation database, promote a trusted account's `role` to `admin` through MongoDB tools. Do not add public role selection or commit admin credentials.

## Postman

Import [postman/REUNITE.postman_collection.json](postman/REUNITE.postman_collection.json). The collection uses `baseUrl`, `token`, and `itemId` variables. Run in order; use the same demo account between Register and Login. The collection includes authentication, item CRUD reads, validation, claims history and authorization checks. See [docs/TESTING.md](docs/TESTING.md) for the local verification record.

## Deployment to Render

The included `render.yaml` uses `npm install`, `npm start`, and `/api/health`. Connect the repository to Render and set `MONGODB_URI`, `JWT_SECRET`, and `NODE_ENV=production` in the Render service environment. Use MongoDB Atlas or another reachable managed MongoDB service. Local disk uploads are intentionally not used; listing image URLs must point to externally hosted images. A live deployment URL is not configured in this source tree.

## Submission material

### Short project report

REUNITE addresses the difficulty of returning belongings in a campus community. Students can publish lost or found item details, search the shared listing board, and submit identifying information as a claim. Item owners review claims. Express exposes the API, MongoDB stores users/listings/claims, and JWT middleware protects user actions. The frontend is a responsive HTML/CSS/JavaScript single page. Admin routes provide user and platform statistics. The current scope does not include direct file uploads, email notifications, password reset, or real-time messaging.

### Presentation outline

1. Problem and target users
2. REUNITE workflow and core screens
3. Architecture: browser → Express API → MongoDB
4. Data model and authentication/authorization
5. Live demo: register, post, search, claim and review
6. API verification and security measures
7. Limitations and future work

### Demo flow

1. Register or log in as the item owner.
2. Post a found item and show it in the public listing board.
3. Register/log in as another student, open the item, and submit a claim.
4. Return to the owner account and review the claim through the API/Postman.
5. Show rejected unauthenticated/admin requests and the responsive layout.

### Viva questions to prepare

- Why are passwords hashed with bcrypt instead of stored directly?
- How does JWT authentication work in this application?
- How do ownership checks prevent users from editing another user's listing?
- Why are claims stored separately from items?
- How does the compound unique index prevent duplicate claims?
- What would be needed to support uploads, notifications, and password recovery?

## Current verification/deployment status

The source project does not include a configured `.env`, MongoDB credentials, Git remote, or deployment URL. No database-backed flows or live deployment should be reported as passed until they are run against the configured service. See [docs/TESTING.md](docs/TESTING.md) for checks actually executed in this workspace.
