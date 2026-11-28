# CampusFind assignment audit

Audit date: 2026-11-28. This checklist distinguishes source inspection and live checks from manual tests that have not been performed.

## Assignment requirements

| Requirement | Status | Evidence and remaining work |
|---|---|---|
| Functional full-stack application | Partial: implemented; limited live verification | Express, MongoDB/Mongoose, and browser application are present. Local and live health checks pass. Full user flows still need manual tests. |
| Responsive homepage | Implemented in source; visual breakpoints not fully verified | Responsive CSS breakpoints and a mobile menu are present. Save desktop and mobile screenshots and inspect them visually. |
| User authentication | Implemented; manual test pending | Registration, login, bcrypt password hashing, JWT issue/verification, and `/auth/me` exist. Not yet tested through Postman. |
| Lost/found reporting | Implemented; manual test pending | Authenticated item creation and form validation exist. |
| Search and filters | Implemented; location smoke check passed | UI supports keyword, lost/found type, category, and campus location. The live location control returned two matching demo listings. API also supports full-text query, type, category, case-insensitive location substring, and status filters. |
| Item detail and updates | Implemented; manual test pending | Public detail route; owner/admin edit and delete routes; UI details and owner actions are present. |
| Claims management | Implemented; manual test pending | Authenticated claim submission, duplicate protection, claimant history, received claims, owner/admin review, and item status update are present. |
| User dashboard | Implemented; manual test pending | Account modal displays owned listings and submitted/received claims. |
| Admin dashboard | Implemented; live role not verified | Admin middleware and statistics/user-list routes exist; the database currently has no admin users. Do not promote an account without the owner's instruction. |
| Database operations | Live connection verified | Dedicated Atlas project, M0 cluster, and `campusfind_app` user with `readWrite` limited to `campusfind`. Local startup and live health indicate DB connection. Current counts: 11 items, 2 users, 0 claims. |
| Authentication and authorization | Implemented; manual test pending | JWT middleware; admin middleware; item owner checks; claim owner/admin checks. API negative cases have not been run. |
| Error handling | Implemented; manual test pending | JSON parse, Mongoose validation/cast, duplicate key, and generic server errors are mapped in Express. |
| Postman testing, at least 8 cases | Not complete | A 26-request collection and manual guide exist. Zero Postman requests were executed because the installed desktop app failed to expose a stable targetable window. |
| Successful API requests | Partial | Live health and public item-list API were checked; authenticated CRUD/claim flows were not manually tested. |
| Invalid-input tests | Not executed | Collection includes missing fields, invalid login, invalid item ID/filter. |
| Item retrieval/update tests | Not executed | Routes and collection requests exist. |
| Claim submission tests | Not executed | Routes and collection requests exist. |
| Unauthorized-access tests | Not executed | Auth/admin middleware and collection cases exist. |
| Additional/custom feature | Implemented; live browser smoke check passed | Campus location can be combined with keyword, type, and category filters. A live UI location query returned two matching demo listings. Full Postman coverage is still pending. No instructor approval is claimed. |
| At least 10 sample records | Complete | Ten fictional records titled `CAMPUSFIND DEMO ...` were added. One pre-existing record was preserved. No real student data was used in demo records. |
| GitHub repository | Complete | Private `sadhvik-corex/CampusFind`, `main`, history preserved, no force-push. |
| Deployment | Complete | Free Render Singapore web service; automatic deploy on `main`; deployed health check succeeds. |
| Project report | Blocked on source template for exact compliance | Assignment instructions PDF and official Sai University report-template PDF were not available in attachments or project. Student roll number, section/group, and faculty details are also not supplied. |
| API testing evidence/screenshots | Not complete | No genuine saved screenshots or Postman results exist. |
| Viva preparation | Draft created separately | Answers should be reviewed by the student and practiced, not memorized as a substitute for understanding. |

## Application audit notes

- **Frontend:** `public/index.html`, `public/styles.css`, and `public/app.js` implement the public listing board, responsive nav, auth modal, listing form/details, search controls, user activity panel, claim review controls, and admin overview. The admin overview is conditional on the authenticated role.
- **Backend:** `server.js` configures Helmet, CORS, body parsers, API rate limits, static files, routes, and JSON error handling. It waits for `mongoose.connect()` before listening.
- **Models:** User stores name/email/password hash/role; Item stores type, text, category, location, date, status, optional image URL, and owner reference; Claim links item and claimant and has a unique item/claimant index.
- **Security observations:** Password is excluded from normal User queries; bcrypt hashes with cost 12; JWT required for account actions; item ownership and admin checks are present. The browser stores the JWT in `localStorage`, so script-injection protection remains important. CORS is configured broadly and should be restricted if the API later serves known origins only.
- **Known scope limits:** No direct image upload, email notification, password reset, or real-time messaging. Images can be external HTTPS URLs only. Admin account creation is not exposed through public registration.
- **Automated checks:** `npm.cmd test` passed 4 source-level contract tests. These are not substitutes for the unrun Postman workflow.

## Source-grounded architecture

```mermaid
flowchart LR
  Browser[Browser HTML CSS JavaScript] -->|JSON /api requests| Express[Express server]
  Express --> Auth[JWT auth and role middleware]
  Express --> Routes[Auth, item, claim, admin routes]
  Routes --> Controllers[Controllers and validation]
  Controllers --> Models[Mongoose User, Item, Claim models]
  Models --> Atlas[(CampusFind MongoDB Atlas M0)]
```

## Source-grounded data relationships

```mermaid
erDiagram
  USER ||--o{ ITEM : owns
  USER ||--o{ CLAIM : submits
  ITEM ||--o{ CLAIM : receives
  USER {
    ObjectId _id
    string name
    string email
    string password_hash
    enum role
  }
  ITEM {
    ObjectId _id
    string type
    string title
    string description
    string category
    string location
    date date
    string status
    ObjectId owner
  }
  CLAIM {
    ObjectId _id
    ObjectId item
    ObjectId claimant
    string message
    string status
  }
```

The Claim schema has a unique compound index on `(item, claimant)`; the database field is `password`, stored as a bcrypt hash and hidden by default in model queries.
