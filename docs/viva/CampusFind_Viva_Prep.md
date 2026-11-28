# CampusFind viva preparation

Use this guide to explain the implementation in your own words. The answers describe the source as it exists on 2026-11-28; they are a study aid, not a substitute for reading the code or running the pending API tests.

## Project overview

CampusFind is a campus lost-and-found portal. Students can publish lost or found listings, browse and filter them, and submit claims containing identifying details. The listing owner reviews received claims. An admin role can view aggregate statistics and a limited user directory.

The deployed browser app is served by the Express application. Frontend code in `public/` calls JSON routes under `/api`; Express uses Mongoose to store users, items, and claims in the dedicated CampusFind MongoDB Atlas database.

## Architecture and data

- `server.js` configures middleware, serves the static frontend, mounts routes, connects to MongoDB, and starts the HTTP listener only after the database connection succeeds.
- `src/routes/` defines authentication, item, claim, and admin endpoints.
- `src/controllers/` implements request validation and database operations.
- `src/middleware/auth.js` verifies a JWT and loads the user. `admin.js` checks the user's `admin` role.
- `src/models/User.js`, `Item.js`, and `Claim.js` define the MongoDB document schemas.
- Each item references its owner. Each claim references an item and a claimant. A unique compound index on item plus claimant prevents duplicate claims for the same listing.

## Main user workflows

1. A user registers with a name, email, and password. The server normalizes the email, validates fields, hashes the password with bcryptjs, and returns a JWT.
2. The browser stores the JWT in `localStorage` and sends it in the `Authorization: Bearer ...` header for protected requests.
3. A signed-in student creates a lost/found listing. Public users can browse, search, filter, and open item details.
4. A different signed-in user submits a claim message. The server rejects self-claims, closed items, too-short messages, and duplicate claims.
5. The listing owner or an admin reviews a pending claim. Approval marks the item claimed and rejects other pending claims. A reviewed claim cannot be reviewed again.

## Answers to common viva questions

### Why did you choose Express?

Express provides a small Node.js HTTP framework for defining REST routes and middleware. CampusFind uses it for JSON parsing, security headers, rate limiting, static frontend hosting, route mounting, and error handling.

### What is MongoDB?

MongoDB is a document database. CampusFind stores user, item, and claim records as documents in separate collections, with ObjectId references connecting ownership and claim relationships.

### What is Mongoose?

Mongoose is the Node.js object-data modeling library used here to define schema types, required fields, enums, limits, timestamps, references, and indexes, and to query MongoDB.

### What is a REST API?

A REST-style API exposes resources through HTTP methods and URLs. For example, CampusFind uses `GET /api/items` to list matching items, `POST /api/items` to create a listing, and `PATCH /api/items/:id` to update one.

### What is middleware?

Middleware runs during request processing before the final route handler. CampusFind's JWT middleware verifies the bearer token and loads the user; the admin middleware rejects users without the admin role. Helmet, CORS, and rate-limit middleware are also configured centrally.

### How does authentication work?

Registration hashes the password with bcryptjs before saving it. Login compares the submitted password with the hash and issues a signed JWT. Protected requests include the token in the Authorization header, and middleware verifies it using the configured JWT secret.

### What is a JWT?

A JSON Web Token is a signed token that carries claims such as the user's identifier. The server verifies the signature and expiration before treating the request as authenticated. CampusFind's default token lifetime is seven days unless `JWT_EXPIRES_IN` is configured differently.

### How does the frontend communicate with the backend?

`public/app.js` uses the browser `fetch` API to send JSON requests to same-origin paths under `/api`. Its API helper adds the JSON content type and, when signed in, a bearer token.

### How does CampusFind connect to Atlas?

`server.js` loads environment configuration with dotenv and calls `mongoose.connect()` using the configured URI. The HTTP listener starts only after this promise resolves. A connection failure is logged without printing the URI and exits the process.

### How is the application deployed?

The private GitHub `main` branch is connected to a free Render web service. `render.yaml` specifies the Node runtime, Free plan, commit-triggered deploys, `npm ci`, `npm start`, and `/api/health`. Secrets are configured in Render's environment settings and are not in the repository. Atlas uses a free M0 cluster.

### How does search work?

The Item model has a text index on title, description, and location. `GET /api/items` can combine a text query with type, category, status, and a case-insensitive escaped location substring. Results are sorted newest first. The browser exposes text, type, category, and campus-location controls; the status filter is also available at the API layer.

### How does a claim work?

The server checks that the item exists and is open, that the claimant is not its owner, and that the message is between 10 and 1000 characters. A compound unique index prevents duplicate item/claimant claims. The owner can approve or reject a pending claim.

### How are unauthorized requests handled?

Protected routes require a valid bearer token. Item edits and deletions require the listing owner or an admin. Claim review requires the item owner or an admin. Admin endpoints additionally use role middleware. The code and Postman collection include unauthorized cases, but the manual live API cases have not yet been executed.

## Additional feature

The listing board supports keyword, lost/found type, category, and campus-location filters together. The API also accepts a status filter and uses case-insensitive location matching. A live browser check showed two listings for a Library location query; the Postman assertions still need to be executed.

## Security and limitations

- Passwords are hashed; the password field is excluded from normal user queries.
- JWTs are stored in browser `localStorage`. A successful script injection could expose a token, so keeping output encoding, CSP, and dependency hygiene matters.
- Public registration always creates a student; admin roles are not self-selected.
- CORS currently permits broad origins. Restrict it if the API later needs a known-origin policy.
- Image upload/storage, password reset, email notification, and real-time messaging are not implemented. Listings accept optional external HTTPS image URLs.
- The deployed service uses the free tier. Free services can have platform constraints; describe observed behaviour rather than promising production-grade uptime.
- The database currently contains ten clearly labelled fictional demo items, one pre-existing item, two users, and no claims. The app has no database-backed admin account at the time of this audit.

## Important files

| File | Purpose |
|---|---|
| `server.js` | Express configuration, middleware, routes, error handling, Atlas connection, startup |
| `public/index.html` | Homepage structure and frontend entry point |
| `public/styles.css` | Responsive design and component styling |
| `public/app.js` | Browser API helper, authentication state, forms, listing and claim UI |
| `src/routes/` | HTTP endpoint definitions and middleware assignment |
| `src/controllers/` | Validation and business operations |
| `src/models/` | User, Item, Claim schemas and indexes |
| `render.yaml` | Render service plan, build/start commands, health check, and environment keys |
| `postman/CampusFind.postman_collection.json` | 26-request manual API test collection; not yet executed |

## Questions to practice

1. Why are passwords hashed instead of encrypted reversibly?
2. What happens if Atlas is unavailable when Render starts the server?
3. Why does the Claim model have a compound unique index?
4. How does the server stop one student editing another student's listing?
5. What changes when a claim is approved?
6. Which search filters are exposed in the browser, and which are only in the API?
7. Why are uploaded images not stored on the Render local filesystem?
8. What are the risks of storing JWTs in `localStorage`?
9. How would you restrict CORS to the deployed site?
10. Which Postman requests still need to be run and why are their results not reported yet?
11. How would you add pagination for a growing item collection?
12. What would you improve next: password recovery, notifications, image storage, concurrency-safe claim review, or admin provisioning?
