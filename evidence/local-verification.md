# CampusFind verification record

Verification date: 2026-11-28

## Application and database

- Local startup with the existing ignored `.env` succeeded. `GET /api/health` returned the application's success response. The server calls `mongoose.connect()` before opening its HTTP listener.
- The dedicated CampusFind MongoDB Atlas connection succeeded.
- The Atlas database contains 11 item records: 10 newly created, clearly labelled fictional `CAMPUSFIND DEMO` records and one pre-existing record that was left unchanged. There are 2 users and 0 claims. No document contents or credentials were included in the count check.
- The demonstration account is fictional and has the student role. Its password was generated randomly, stored only as a bcrypt hash, and was not displayed or recorded.

## Automated source checks

- `npm.cmd test`: 4 contract tests passed, 0 failed. These inspect source/configuration and collection structure; they are not end-to-end API tests.

## GitHub and Render

- Private repository: `sadhvik-corex/CampusFind`, branch `main`; history was preserved and pushes were non-forced.
- Render service: `campusfind-lost-and-found`, Free plan, Singapore; automatic deployment from `main` is enabled.
- The latest checked deployment is live. The public website returned HTTP 200 and `/api/health` returned `success: true`.
- The live browser's campus-location filter returned exactly two matching fictional demo listings for a Library location query; no private record details were recorded.
- The deployed health response also confirms database connectivity because the app does not listen before Atlas connects.
- `.env` is ignored and is not tracked. Secret values were not printed or committed.

## Manual testing and visual evidence

- The Postman collection contains 26 requests in five folders, but no Postman requests have been executed. Postman was installed from its publisher package, but the Windows app did not expose a stable targetable window: launch reported `launched app did not expose a targetable window`, and accessibility capture then returned `Accessibility state unavailable` before the window disappeared.
- No Postman result screenshots or saved browser screenshots are present. Do not report API test cases as passed until each is run and recorded through Postman.
- The assignment instruction PDF and official Sai University report-template PDF were not present in the supplied attachment directory or project when checked. Exact template compliance cannot be verified until those source PDFs are available.

## Uncommitted project changes

At this verification, only `package.json` and `package-lock.json` retain pre-existing uncommitted changes. They remove the unused `cloudinary` and `multer` dependencies. They were reviewed but not included in deployment-documentation commits.
