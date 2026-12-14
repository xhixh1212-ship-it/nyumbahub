# Deploying NyumbaHub to Render

## 1. Push to GitHub
Put this folder at the root of a new GitHub repo (render.yaml must be at the repo root).

## 2. Create the stack
Render dashboard → **New → Blueprint** → pick the repo. It creates:
- `nyumbahub-db` (PostgreSQL)
- `nyumbahub-api` (Node web service; applies the database schema automatically on first start, then skips it on later starts)
- `nyumbahub-web` (static React site with the single-page-app rewrite)

## 3. Set the two values Render can't guess
After the first deploy, note the two URLs Render assigns, then:

| Service | Variable | Value |
|---|---|---|
| nyumbahub-web | `REACT_APP_API_URL` | `https://<your-api>.onrender.com/api` |
| nyumbahub-api | `ALLOWED_ORIGINS` | `https://<your-web>.onrender.com` (exact origin, no trailing slash) |

Then **Manual Deploy → Clear build cache & deploy** the web service (React bakes the API URL in at build time).

## 4. Create your first account
The database starts empty (`SEED_DEMO=false`). Open the site → Register → choose Landlord or Agency.
- To try the demo data instead (9 users sharing the **public** password `Password123!`), set `SEED_DEMO=true` on a **throwaway** database only, before the first start. Never on a database holding real data.
- A `superadmin` can only be created directly in the database; self-registration is limited to landlord, tenant, agency_admin and caretaker.

## 5. Optional integrations
M-Pesa, SMS (Africa's Talking), SendGrid, Stripe and KRA eTIMS: add their keys in the API service's environment. Without keys those features log and do nothing. M-Pesa also needs a public callback URL: `https://<your-api>.onrender.com/api/payments/mpesa/callback`.

## Know before you go live
- **Free plans**: the free Postgres expires after 30 days and the free web service sleeps when idle. Use paid plans for real tenants.
- **Uploaded photos are not durable.** Render's disk is wiped on every deploy. Condition-report and maintenance photos need a Render persistent disk (paid) or S3/Cloudinary storage before you rely on them as deposit evidence.
- **Subscriptions and billing are not implemented.** Plan names, the "9 days remaining" trial banner and the upgrade button are display-only; nothing enforces unit limits or charges for plans.
- **Payments**: M-Pesa is wired for the Daraja sandbox; production needs your Safaricom credentials and go-live approval. Card and Airtel flows are untested against live providers. KRA eTIMS submission is a stub until you hold real credentials.
- There are no automated tests. Do a manual run-through of each role before onboarding real users.
