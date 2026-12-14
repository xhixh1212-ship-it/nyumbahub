# NyumbaHub — Kenya's Complete Rental Management Platform

A production-ready, multi-tenant SaaS rental management system built for the Kenyan market.

---

## Architecture

```
nyumbahub/
├── backend/                    # Node.js / Express API
│   └── src/
│       ├── config/             # DB (PostgreSQL), Redis
│       ├── controllers/        # auth, properties, payments, invoices,
│       │                       # maintenance, conditions, misc (deposits,
│       │                       # disputes, vacancies, KRA, passport, utilities)
│       ├── middleware/         # JWT auth, file upload
│       ├── routes/             # All API routes
│       ├── services/           # M-Pesa, Stripe, SMS, Email, KRA eTIMS,
│       │                       # PDF, QuickBooks/Xero, Notifications
│       ├── jobs/               # Cron: monthly invoices, reminders, overdue
│       └── utils/              # Winston logger
├── frontend/                   # React 18 + Redux Toolkit
│   └── src/
│       ├── components/         # Layouts (Landlord, Agency, Tenant, Caretaker)
│       │                       # Common (Sidebar, Topbar, Modal, Table, Badge, KpiCard)
│       ├── pages/              # All portal pages
│       │   ├── landlord/       # Dashboard, Units, Payments, Invoices, KRA,
│       │   │                   # Maintenance, Conditions, Deposits, Vacancies,
│       │   │                   # Contractors, Utilities, Integrations, Reminders
│       │   ├── agency/         # Dashboard, Landlords, Units, Tenants,
│       │   │                   # Collections, Reports, Maintenance, Disputes
│       │   ├── tenant/         # Overview, PayRent, History, Lease, Maintenance,
│       │   │                   # Deposit, Utilities, Passport, Dispute
│       │   ├── caretaker/      # Dashboard, UploadReport, Maintenance, Viewings
│       │   └── hunter/         # HouseHunter (public vacancy search)
│       ├── hooks/              # useApi (useGet, usePost, usePut)
│       ├── store/              # Redux: authSlice
│       └── utils/              # Axios API client (auto token refresh)
├── database/
│   ├── migrations/001_schema.sql   # Full PostgreSQL schema (32 tables)
│   └── seeds/002_seed.sql          # Sample data (landlords, tenants, leases...)
├── nginx/nginx.conf            # Reverse proxy config
├── docker-compose.yml          # PostgreSQL, Redis, API, Frontend, Nginx
├── .env.example                # All environment variables documented
└── scripts/
    ├── setup.sh                # One-command setup
    └── reset_db.sh             # Dev database reset
```

---

## Quick Start

```bash
# 1. Clone / unzip the project
cd nyumbahub

# 2. Run the setup script (handles everything)
bash scripts/setup.sh

# 3. Open in browser
open http://localhost:3000
```

---

## Demo Login Credentials

All demo accounts use the password: `Password123!`

| Role         | Email                              | Portal          |
|--------------|------------------------------------|-----------------|
| Admin        | admin@nyumbahub.co.ke              | /landlord       |
| Agency Admin | sarah@savannarealty.co.ke          | /agency         |
| Landlord     | james@mwangiproperties.co.ke       | /landlord       |
| Caretaker    | david.caretaker@nyumbahub.co.ke    | /caretaker      |
| Tenant       | grace.njeri@gmail.com              | /tenant         |

---

## Database (PostgreSQL)

**32 tables** covering every aspect of rental management:

| Table | Purpose |
|---|---|
| `organizations` | Rental agencies (multi-tenant root) |
| `users` | All roles: superadmin, agency_admin, landlord, caretaker, tenant |
| `landlord_agency` | Links landlords to agencies with commission % |
| `properties` | Buildings/estates per landlord |
| `units` | Individual rental units with payment methods |
| `property_caretakers` | Caretaker → property assignments |
| `leases` | Lease agreements with e-signature fields |
| `invoices` | Rent, utilities, deposits, penalties — with eTIMS numbers |
| `payments` | All transactions: M-Pesa, bank, Airtel, card, PesaLink |
| `utility_readings` | Water/electricity/garbage meter readings per unit |
| `maintenance_requests` | Tenant-reported issues with priority/status tracking |
| `maintenance_updates` | Full audit trail of status changes |
| `contractors` | Vetted contractor marketplace with ratings |
| `contractor_ratings` | Per-job contractor reviews |
| `condition_reports` | GPS-stamped move-in/out photo evidence |
| `deposits` | Escrow tracking with itemised deductions |
| `disputes` | Formal landlord-tenant dispute resolution |
| `dispute_messages` | Per-dispute message thread |
| `vacancies` | Public marketplace listings |
| `applications` | House hunter applications |
| `viewings` | Scheduled property viewings |
| `rental_passports` | Tenant credit scores (auto-calculated) |
| `reminder_configs` | Per-landlord SMS/WhatsApp reminder schedules |
| `reminder_logs` | All reminders sent |
| `notifications` | In-app notification store |
| `kra_records` | Monthly KRA/eTIMS filing records |
| `integrations` | QuickBooks, Xero, Wave OAuth tokens |
| `audit_logs` | Full system audit trail |

---

## API Endpoints

```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/refresh
POST   /api/auth/logout
GET    /api/auth/me

GET    /api/properties
POST   /api/properties
PUT    /api/properties/:id

GET    /api/units
POST   /api/units
PUT    /api/units/:id

GET    /api/leases
POST   /api/leases
POST   /api/leases/:id/sign

POST   /api/payments/initiate         # M-Pesa STK, bank, Airtel, card
POST   /api/payments/mpesa/callback   # Daraja webhook
GET    /api/payments

GET    /api/invoices
POST   /api/invoices
POST   /api/invoices/generate-monthly

GET    /api/maintenance
POST   /api/maintenance
PUT    /api/maintenance/:id
GET    /api/contractors

POST   /api/condition-reports
POST   /api/condition-reports/:id/sign

GET    /api/deposits/:lease_id
POST   /api/deposits/deduction
POST   /api/deposits/:id/approve
POST   /api/deposits/:id/release

GET    /api/disputes
POST   /api/disputes
PUT    /api/disputes/:id/resolve

GET    /api/vacancies               # Public
POST   /api/vacancies
POST   /api/vacancies/apply         # Public

GET    /api/passport
GET    /api/passport/:tenant_id

GET    /api/utilities
POST   /api/utilities

GET    /api/kra
POST   /api/kra/file

GET    /api/analytics/dashboard
GET    /api/analytics/agency

GET    /api/notifications
POST   /api/notifications/read-all

POST   /api/upload
```

---

## Payment Methods

Landlords configure which methods tenants can use — per property or globally:

| Method | Provider | Notes |
|---|---|---|
| M-Pesa | Safaricom Daraja API | STK push, real-time confirmation |
| Bank transfer | Manual confirmation | Landlord confirms receipt |
| Airtel Money | Airtel API | Mobile money |
| Visa/Mastercard | Stripe | Cards, diaspora payments |
| PesaLink | PesaLink API | Instant bank-to-bank |
| Split payment | Any combination | Tenant splits across methods |

---

## Integrations

| Integration | Purpose |
|---|---|
| **M-Pesa Daraja** | STK push, C2B, payment callbacks |
| **KRA eTIMS** | Auto-submit electronic invoices, 15% WHT |
| **Africa's Talking** | Bulk SMS reminders |
| **SendGrid** | Transactional email |
| **QuickBooks** | Bi-directional accounting sync |
| **Xero** | Accounting sync |
| **Wave** | Free accounting sync |
| **Stripe** | Card payments |
| **Airtel Money** | Mobile money |
| **PesaLink** | Bank transfers |

---

## Automated Cron Jobs

| Schedule | Job |
|---|---|
| 1st of month, 6 AM | Generate monthly rent invoices for all active leases |
| Daily 8 AM | Send Day-1-before-due SMS reminders |
| Daily 9 AM | Detect overdue invoices, send Day-5 and Day-10 notices, apply late fees |
| Daily 7 AM | Lease expiry alerts (30, 14, 7, 3, 1 days before) |

---

## Subscription Plans

| Plan | Price | Units | Key features |
|---|---|---|---|
| Free Trial | KES 0 | 5, 14 days | M-Pesa, basic invoicing, maintenance |
| Landlord Pro | KES 1,499/mo | 20 | All payments, KRA/eTIMS, deposits, utilities |
| Portfolio | KES 3,999/mo | 100 | + QuickBooks/Xero, contractors, AI rent pricing |
| Agency | KES 9,999/mo | Unlimited | + Multi-landlord, white-label, disputes, API access |

---

## Environment Variables

Copy `.env.example` to `.env` and fill in:

- **Database**: `DATABASE_URL`
- **M-Pesa**: `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`, `MPESA_PASSKEY`, `MPESA_SHORTCODE`
- **KRA eTIMS**: `ETIMS_API_URL`, `ETIMS_API_KEY`, `ETIMS_PIN`
- **SMS**: `AT_API_KEY`, `AT_USERNAME`
- **Email**: `SENDGRID_API_KEY`
- **QuickBooks**: `QB_CLIENT_ID`, `QB_CLIENT_SECRET`
- **Stripe**: `STRIPE_SECRET_KEY`
- **JWT**: `JWT_SECRET` (generate: `openssl rand -base64 64`)

---

## Production Deployment

```bash
# Replace self-signed certs with real ones (Let's Encrypt recommended)
sudo certbot certonly --nginx -d nyumbahub.co.ke
cp /etc/letsencrypt/live/nyumbahub.co.ke/fullchain.pem nginx/ssl/
cp /etc/letsencrypt/live/nyumbahub.co.ke/privkey.pem nginx/ssl/

# Set NODE_ENV=production in .env
# Set strong DB_PASSWORD and JWT_SECRET
# Configure real M-Pesa production credentials (MPESA_ENV=production)

docker compose up -d --build
```

---

## Tech Stack

- **Backend**: Node.js 20, Express 4, PostgreSQL 16, Redis 7
- **Frontend**: React 18, Redux Toolkit, React Router 6, React Query, Recharts
- **Infrastructure**: Docker Compose, Nginx
- **Payments**: M-Pesa Daraja, Stripe, Airtel Money, PesaLink
- **Communications**: Africa's Talking (SMS), SendGrid (email)
- **Tax**: KRA eTIMS API
- **Accounting**: QuickBooks, Xero, Wave

---

*Built for Kenya. © NyumbaHub 2025.*
