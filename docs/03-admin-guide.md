# DeMenta Admin Guide

Sign in at `/admin` (for example https://dementa.space/admin) with the email and password set as `ADMIN_EMAIL` and `ADMIN_PASSWORD` when the database was seeded. Change the password under **Account** after the first sign-in.

## What you can manage
| Screen | What it controls |
|---|---|
| Dashboard | Counts and quick links |
| Messages | Contact-form messages. Opening one marks it read. Reply by email, archive or delete |
| Services | The service cards and the Services page |
| Products | Product pages: description, features, screenshots, status, link |
| Portfolio | Projects shown on the Portfolio page. Tick **Featured** to show one large |
| Team | Team profiles with photo and links |
| Site settings | Phone, WhatsApp, email, location, hours, social links, footer tagline |
| Account | Change your password |

## Good to know
- Changes can take up to 30 seconds to show for visitors.
- **Placeholder** ticked on a portfolio project or team member shows a "coming soon" card or generic avatar. Untick it when the content is real.
- Images: JPG, PNG or WebP, up to 3 MB. Uploaded files are stored on the server (moved to Cloudinary in Step 7 so they survive redeploys).
- Order: smaller numbers appear first.
- Deleting cannot be undone.
- The first visit after the server has been idle can take up to a minute on free hosting. Visitors see a "server is waking up" message.
