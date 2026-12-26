# Deployment Guide: Vercel + Neon + Cloudinary

The website is **two Vercel projects from the same GitHub repo (DemTech)**, plus a Neon database and a Cloudinary account for images.

| Part | Vercel Root Directory | Needs |
|---|---|---|
| Website (React) | `frontend` | `VITE_API_URL` |
| API (Express, serverless) | `backend` | Neon strings, secrets, CLOUDINARY_URL |

Never paste passwords, connection strings or API keys into a chat. Type them only into Vercel's environment variable screen. If one is ever shared by mistake, reset it.

## 1. Neon: get the two connection strings
1. Sign in at https://console.neon.tech and open your project.
2. On the project **Dashboard**, click **Connect**.
3. Pick the branch (**production**), the database (usually `neondb`) and the role.
4. Turn **Connection pooling ON**. Copy the string. This is `DATABASE_URL`. Add `&pgbouncer=true&connect_timeout=15` to the end. The host contains `-pooler`.
5. Turn **Connection pooling OFF**. Copy the string. This is `DIRECT_URL`. The host has no `-pooler`.
6. Use "Show password" if the password is hidden in the string.

The two strings look like this (yours will have your own values):
```
DATABASE_URL=postgresql://USER:PASSWORD@ep-xxxx-pooler.REGION.aws.neon.tech/neondb?sslmode=require&pgbouncer=true&connect_timeout=15
DIRECT_URL=postgresql://USER:PASSWORD@ep-xxxx.REGION.aws.neon.tech/neondb?sslmode=require
```

## 2. Cloudinary: images
1. Create a free account at https://cloudinary.com.
2. Dashboard > **API Keys** (or "Programmable Media" dashboard) > copy the **API environment variable**. It starts with `cloudinary://`. This is `CLOUDINARY_URL`.
Without it, image uploads in the admin show a message and you can still paste image links.

## 3. Create the API project (backend)
1. Vercel > **Add New > Project** > import the `DemTech` repo.
2. **Root Directory:** `backend`. **Framework Preset:** Other.
3. Add these **Environment Variables** (Production):

| Name | Value |
|---|---|
| `DATABASE_URL` | pooled Neon string (step 1) |
| `DIRECT_URL` | direct Neon string (step 1) |
| `JWT_SECRET` | a long random string, 32+ characters |
| `ADMIN_EMAIL` | the email you will sign in with |
| `ADMIN_PASSWORD` | a strong password, 10+ characters |
| `RUN_SEED` | `1` (first deploy only) |
| `CLIENT_URL` | your website address(es), comma separated, for example `https://dementa.space,https://www.dementa.space,https://YOUR-SITE.vercel.app` |
| `CLOUDINARY_URL` | from step 2 |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `SMTP_FROM` / `NOTIFY_EMAIL` | optional, for contact emails (Gmail needs an App Password) |

Generate a secret on any computer with Node: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.

4. Click **Deploy**. The build applies the database tables, then (because `RUN_SEED=1`) loads your starter content and creates the admin account.
5. When it succeeds, **delete `RUN_SEED`** (and redeploy later). Seeding again would recreate any starter item you deleted.
6. Test: open `https://YOUR-API.vercel.app/api/health` (should show `ok`) and `/api/services` (should list 8 services).

## 4. Point the website at the API
1. Open the website project (root directory `frontend`) > **Settings > Environment Variables**.
2. Add `VITE_API_URL` = `https://YOUR-API.vercel.app/api`.
3. **Redeploy** the website (Deployments > ... > Redeploy). The value is baked in at build time, so it must be redeployed after changing.
4. Open the site: the Products, Services, Portfolio and Team pages should now load. Sign in at `/admin`.

## 5. Your domain
- Add `dementa.space` (and `www`) to the **website** project (Settings > Domains).
- Optional: add `api.dementa.space` to the API project, then set `VITE_API_URL=https://api.dementa.space/api`, and update `CLIENT_URL` on the API.

## Troubleshooting
| Symptom | Likely cause |
|---|---|
| "We could not load this content" | `VITE_API_URL` missing or wrong, or the site was not redeployed after adding it |
| Browser console shows a CORS error | `CLIENT_URL` on the API does not list the exact website address |
| API build fails: "Missing environment variables" | Add the names it lists, then redeploy |
| API build fails during migration | `DIRECT_URL` must be the non-pooled string |
| Sign-in says incorrect | `RUN_SEED=1` was not set on the first successful build, or the email differs from `ADMIN_EMAIL` |
| First load is slow | Neon wakes its database after idle time (a second or two on the free plan) |
| Upload says "not set up yet" | Add `CLOUDINARY_URL` to the API and redeploy |
| No contact emails | `SMTP_*` / `NOTIFY_EMAIL` missing; messages are still saved in the admin |
