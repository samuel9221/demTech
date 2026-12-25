# DeMenta API Reference (v1)

Base URL (local): `http://localhost:5000/api`. All responses are JSON:
`{ "success": true, "data": ... }` or `{ "success": false, "error": "message", "fields": { "field": "message" } }`.

## Public

| Method | Path | Notes |
|---|---|---|
| GET | `/health` | Uptime check |
| GET | `/services`, `/services/:slug` | Ordered by `order` |
| GET | `/products`, `/products/:slug` | `status` is `live`, `beta` or `soon` |
| GET | `/portfolio`, `/portfolio/:slug` | Featured first |
| GET | `/team` | Ordered by `order` |
| GET | `/settings` | Contact details, social links and tagline. `null` until saved in the admin |
| POST | `/contact` | Rate limit: 5 per hour per IP |

### POST /contact
```json
{ "name": "Grace Nakato", "email": "grace@example.com", "phone": "+256 700 000 000",
  "subject": "GoodSchool demo", "message": "We would like a demo for our school.",
  "type": "demo_request", "productSlug": "goodschool", "website": "" }
```
- `type`: `general` (default), `demo_request`, `support`.
- `website` is a hidden honeypot field. The form must send it empty. Filled values are dropped silently.
- The message is saved first; the email to the site owner is sent afterwards and never fails the request.

## Auth (single admin account)

| Method | Path | Notes |
|---|---|---|
| POST | `/auth/login` | `{ email, password }` returns `{ token, user }`. 10 attempts per 15 minutes |
| GET | `/auth/me` | Needs token |
| POST | `/auth/change-password` | `{ currentPassword, newPassword }` (10+ characters) |

Send the token as `Authorization: Bearer <token>`. Tokens last 8 hours.

## Admin (token required)

| Method | Path |
|---|---|
| GET, POST | `/admin/services`, `/admin/products`, `/admin/portfolio`, `/admin/team` |
| PUT, DELETE | `/admin/<resource>/:id` |
| GET | `/admin/stats` | Counts for the dashboard (new messages, services, products, projects, team) |
| PUT | `/admin/settings` | Save contact details, social links and tagline |
| GET | `/admin/contact` (optional `?status=new|read|archived`) |
| PATCH | `/admin/contact/:id` with `{ "status": "read" }` |
| DELETE | `/admin/contact/:id` |
| POST | `/admin/upload` multipart field `image` (JPG, PNG, WebP, max 3 MB) returns `{ url }` (an absolute link built from `PUBLIC_API_URL`) |

`slug` is generated from the title or name when left out. Duplicate slugs return 409.

## Content shapes
- **Products:** `features` is a list of `{ title, text }`; `screens` is a list of `{ src, alt, caption }`; `description` uses a blank line between paragraphs.
- **Portfolio:** `category` drives the filter buttons; `placeholder: true` shows a "coming soon" card with no details page; `thumbUrl` is an optional card crop.
- **Team:** `placeholder: true` shows a generic avatar; `socialLinks` is an object such as `{ "LinkedIn": "https://..." }`.
- Public GET responses are cached for 30 seconds, so admin edits can take up to 30 seconds to show.

## Known limits (planned for Step 7)
- Uploads are saved to the server disk. Render's free tier wipes the disk on redeploy, so production images move to Cloudinary in Step 7.
