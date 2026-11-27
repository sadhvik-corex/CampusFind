# CampusFind API Testing — manual guide

This guide is for a manual Postman run. The collection has five ordered folders and 26 requests. Do not run it against production data unless you intentionally set the collection base URL to production and accept the test records it creates and deletes.

## Before testing

1. Configure `.env` from `.env.example` with a reachable development MongoDB URI and private JWT secret, then run `npm start`.
2. In Postman, import `postman/CampusFind.postman_collection.json`.
3. Open the **CampusFind API Testing** collection, select **Variables**, and set `baseUrl` to `http://localhost:5000`. For a deployed app, use the site origin only, with no trailing `/api`.
4. Leave `ownerEmail` and `claimantEmail` blank on the first run. The collection pre-request script creates unique example.com addresses. The supplied test passwords are demo values, not account credentials for any real service.
5. Save the collection. Select each folder and click **Send** on each request in the listed order. Inspect the **Test Results** tab after every response.

`ownerToken`, `claimantToken`, `itemId`, and `claimId` are captured automatically by test scripts. Do not copy or share token values. The collection creates a listing and removes it in the final cleanup folder. It rejects one sample claim during the test; that record is removed with the listing.

## Request order and expected results

| Order | Folder / request | Expected result |
|---:|---|---|
| 1 | Setup and public browsing → Health check | `200`, `success: true` |
| 2 | Get all items | `200`, `items` is an array |
| 3 | Register item owner | `201` on first run; `409` is accepted when reusing that account |
| 4 | Login item owner | `200`; owner token saved |
| 5 | Current user | `200`; profile includes email |
| 6 | Listing workflow → Create item | `201`; `itemId` saved |
| 7 | Get my items | `200`; created item appears |
| 8 | Search and filter listings | `200`; created item matches keyword, type, category, location, and status filters |
| 9 | Update item | `200`; updated title returned |
| 10 | Get single item | `200`; ID matches `itemId` |
| 11 | Invalid item ID | `400` or `404`; must not be a server error |
| 12 | Owner cannot claim own item | `400` |
| 13 | Claims workflow → Register claimant | `201` first run; `409` is accepted when reusing the account |
| 14 | Login claimant | `200`; claimant token saved |
| 15 | Submit claim | `201`; claim ID saved and status is `pending` |
| 16 | Duplicate claim rejected | `409` |
| 17 | Claims history | `200`; submitted claim appears |
| 18 | Claims received | `200`; owner can see the claim |
| 19 | Owner rejects claim | `200`; returned status is `rejected` |
| 20 | Reviewed claim cannot be reviewed again | `409` |
| 21 | Cleanup → Delete item | `200`; item and related claims are deleted |
| 22 | Validation and authorization → Invalid login | `401` |
| 23 | Missing registration fields | `400` |
| 24 | Missing token is unauthorized | `401` |
| 25 | Invalid item filter is rejected | `400` |
| 26 | Student cannot access admin dashboard | `403` |

If an assertion fails, open that request's **Body**, **Headers**, and **Test Results** tabs, note the HTTP status and response message, and capture a screenshot. Do not include bearer tokens or database connection details in screenshots.

## Screenshots to save

Save screenshots under `evidence/` using the filenames and framing in [SCREENSHOT_CHECKLIST.md](SCREENSHOT_CHECKLIST.md). For Postman, capture the collection folder list and the final **Test Results** summary only after you personally run it.
