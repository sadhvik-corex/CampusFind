# CampusFind screenshot checklist

No screenshots have been captured by the workspace. Use this checklist to capture genuine evidence after running the application and manual Postman checks. Save files in `evidence/` and avoid showing passwords, bearer tokens, database URIs, private email addresses, or dashboard secrets.

## Essential application screenshots

| Filename | What to show | Capture guidance |
|---|---|---|
| `01-homepage-desktop.png` | CampusFind wordmark, tagline, hero, search, and page colors | Desktop browser at the top of the home page |
| `02-navbar-mobile-closed.png` | Mobile header with CampusFind, actions, and hamburger aligned | Responsive mode around 390 px wide |
| `03-navbar-mobile-open.png` | Open dropdown with Lost Items, Found Items, How it works, and About readable | Click the hamburger; include the expanded-state menu |
| `04-listings.png` | Listing cards and lost/found/category filters | Use a test database containing sample items |
| `05-register.png` | Registration form and CampusFind branding | Capture before typing credentials |
| `06-login.png` | Login form and branded heading | Capture before typing credentials |
| `07-create-listing.png` | New item form and validation fields | Use a blank form; do not show private data |
| `08-item-details.png` | Listing details and claim action | Use a test listing only |
| `09-my-activity.png` | My items, claim history, and received claims | Use test accounts; redact student email addresses |
| `10-claim-review.png` | Pending claim and approve/reject controls | Use separate test owner and claimant accounts |
| `11-admin-overview.png` | Admin statistics and user list | Use a demo admin account; hide personal data |

## Essential submission verification screenshots

| Filename | What to show | Capture guidance |
|---|---|---|
| `12-postman-collection.png` | **CampusFind API Testing** collection and its five ordered folders | Capture the imported collection in Postman |
| `13-postman-results.png` | Test Results from the manual run | Capture only after running all 26 requests; hide Authorization headers and secrets |
| `14-github-commit.png` | CampusFind repository and latest commit | Capture after push; keep private repository visibility visible only if appropriate |
| `15-render-service.png` | Render service health/deployment state | Capture after a real deployment; hide environment values |
| `16-live-site.png` | Live CampusFind homepage | Capture only after testing the actual deployed URL |
| `17-atlas-data.png` | Atlas cluster/database and sample collections | Capture only if using Atlas; hide connection strings, IP allowlists, and user credentials |

## Optional responsive evidence

- `18-tablet-layout.png` — tablet width showing the menu button and usable action row.
- `19-filtered-items.png` — filtered Lost or Found results with the selected filter visible.
- `20-postman-claim-flow.png` — submit, received, and rejected claim requests; redact tokens and emails.
