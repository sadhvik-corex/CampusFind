# CampusFind API reference — Campus Lost & Found Portal

Local base URL: `http://localhost:5000`. All endpoints are under `/api`. JSON responses use a `success` boolean; errors include a human-readable `message`.

Protected endpoints require `Authorization: Bearer <JWT>`. Registration creates a student account. Admin endpoints additionally require the account's `role` to be `admin`.

## Authentication

### `POST /auth/register`

Body: `{ "name": "A Student", "email": "student@example.edu", "password": "at-least-8-chars" }`

Returns `201` with `{ success, token, user }`; invalid/missing fields return `400`; duplicate email returns `409`.

### `POST /auth/login`

Body: `{ "email": "student@example.edu", "password": "…" }`

Returns a JWT and user on success; invalid credentials return `401`.

### `GET /auth/me`

Authenticated. Returns the current profile.

## Items

### `GET /items`

Optional query parameters: `q` (up to 100 characters), `type=lost|found`, `category`, `location` (case-insensitive substring), and `status=open|claimed|returned|closed`. Returns up to 100 newest matching listings.

### `POST /items`

Authenticated. Required body fields: `type`, `title`, `description`, `category`, `location`, and `date`. Optional: `imageUrl` (HTTPS URL). Supported categories are Electronics, ID Cards, Wallets, Keys, Bags, Books, Clothing, Accessories and Other. Dates cannot be in the future. Returns `201` with the new item.

### `GET /items/mine`

Authenticated. Returns listings created by the current user.

### `GET /items/:id`

Returns listing details and the owner's public name. Malformed IDs return `400`; unknown IDs return `404`.

### `PATCH /items/:id`

Authenticated; listing owner or admin only. Allows changes to `type`, `title`, `description`, `category`, `location`, `date`, `imageUrl`, and `status`; model validation applies.

### `DELETE /items/:id`

Authenticated; listing owner or admin only. Removes the listing and its associated claims.

## Claims

### `POST /claims/:itemId`

Authenticated. Body: `{ "message": "At least ten characters describing identifying details" }`. Owners cannot claim their own listing; closed listings cannot be claimed; duplicate claims return `409`.

### `GET /claims/mine`

Authenticated. Returns claims submitted by the current user.

### `GET /claims/received`

Authenticated. Returns claims on listings owned by the current user.

### `PATCH /claims/:id/review`

Authenticated; item owner or admin only. Body: `{ "status": "approved" }` or `{ "status": "rejected" }`. A claim can only be reviewed once. Approval marks the item claimed and rejects other pending claims for it.

## Administration

- `GET /admin/dashboard` — counts users, items, open items and claims. Admin only.
- `GET /admin/users` — up to 200 newest users, without password hashes. Admin only.

## Operational endpoints

- `GET /health` — API process health check. Database connection must also succeed before the production server begins listening.

## Postman

Import the **CampusFind API Testing** collection from `postman/CampusFind.postman_collection.json`. Its five ordered folders cover health, registration/login, profile, item create/list/search/update/detail/delete, self-claim and duplicate-claim rejection, claim history/review, validation, unauthenticated access, and admin authorization. It generates two test student emails and captures their tokens plus item/claim IDs.
