-- ═══════════════════════════════════════════════════════════════════
-- NyumbaHub — Complete PostgreSQL Schema
-- ═══════════════════════════════════════════════════════════════════

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─── ENUMS ──────────────────────────────────────────────────────────
CREATE TYPE user_role AS ENUM ('superadmin','agency_admin','landlord','caretaker','tenant','hunter');
CREATE TYPE plan_tier AS ENUM ('free_trial','pro','portfolio','agency');
CREATE TYPE property_type AS ENUM ('apartment','house','bedsitter','studio','commercial');
CREATE TYPE unit_status AS ENUM ('occupied','vacant','maintenance','reserved');
CREATE TYPE lease_status AS ENUM ('active','expired','terminated','pending_renewal');
CREATE TYPE payment_method AS ENUM ('mpesa','bank_transfer','airtel_money','card','pesalink','split');
CREATE TYPE payment_status AS ENUM ('pending','processing','completed','failed','refunded');
CREATE TYPE invoice_type AS ENUM ('rent','deposit','utilities','maintenance','penalty','other');
CREATE TYPE invoice_status AS ENUM ('draft','sent','paid','overdue','cancelled','partially_paid');
CREATE TYPE maintenance_priority AS ENUM ('urgent','high','medium','low');
CREATE TYPE maintenance_status AS ENUM ('open','assigned','in_progress','fixed','closed','cancelled');
CREATE TYPE condition_report_type AS ENUM ('move_in','move_out','periodic');
CREATE TYPE dispute_status AS ENUM ('open','under_review','resolved_landlord','resolved_tenant','escalated','closed');
CREATE TYPE notification_type AS ENUM ('rent_due','rent_overdue','payment_received','lease_expiry','maintenance_update','dispute','general');
CREATE TYPE integration_status AS ENUM ('active','inactive','error','pending');
CREATE TYPE viewing_status AS ENUM ('scheduled','confirmed','completed','cancelled','no_show');

-- ─── ORGANIZATIONS (Agencies) ────────────────────────────────────────
CREATE TABLE organizations (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          VARCHAR(200) NOT NULL,
  slug          VARCHAR(100) UNIQUE NOT NULL,
  logo_url      TEXT,
  primary_color VARCHAR(7) DEFAULT '#0F4C35',
  plan          plan_tier NOT NULL DEFAULT 'free_trial',
  trial_ends_at TIMESTAMPTZ,
  kra_pin       VARCHAR(20),
  phone         VARCHAR(20),
  email         VARCHAR(200),
  address       TEXT,
  city          VARCHAR(100),
  county        VARCHAR(100),
  is_active     BOOLEAN DEFAULT TRUE,
  settings      JSONB DEFAULT '{}',
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ─── USERS ───────────────────────────────────────────────────────────
CREATE TABLE users (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id   UUID REFERENCES organizations(id) ON DELETE SET NULL,
  role              user_role NOT NULL,
  first_name        VARCHAR(100) NOT NULL,
  last_name         VARCHAR(100) NOT NULL,
  email             VARCHAR(200) UNIQUE NOT NULL,
  phone             VARCHAR(20) UNIQUE,
  national_id       VARCHAR(20),
  password_hash     TEXT NOT NULL,
  avatar_url        TEXT,
  kra_pin           VARCHAR(20),
  date_of_birth     DATE,
  is_active         BOOLEAN DEFAULT TRUE,
  is_verified       BOOLEAN DEFAULT FALSE,
  email_verified_at TIMESTAMPTZ,
  phone_verified_at TIMESTAMPTZ,
  last_login_at     TIMESTAMPTZ,
  refresh_token     TEXT,
  reset_token       TEXT,
  reset_token_exp   TIMESTAMPTZ,
  invite_token      TEXT,
  invite_exp        TIMESTAMPTZ,
  metadata          JSONB DEFAULT '{}',
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

-- ─── LANDLORD → ORGANIZATION mapping ────────────────────────────────
CREATE TABLE landlord_agency (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  landlord_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  commission_pct  NUMERIC(5,2) DEFAULT 10.00,
  is_active       BOOLEAN DEFAULT TRUE,
  joined_at       TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(landlord_id, organization_id)
);

-- ─── PROPERTIES ──────────────────────────────────────────────────────
CREATE TABLE properties (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  landlord_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
  name            VARCHAR(200) NOT NULL,
  type            property_type NOT NULL DEFAULT 'apartment',
  address         TEXT NOT NULL,
  city            VARCHAR(100) NOT NULL,
  county          VARCHAR(100) NOT NULL,
  latitude        NUMERIC(10,7),
  longitude       NUMERIC(10,7),
  total_units     INTEGER DEFAULT 0,
  description     TEXT,
  amenities       TEXT[] DEFAULT '{}',
  images          TEXT[] DEFAULT '{}',
  is_active       BOOLEAN DEFAULT TRUE,
  metadata        JSONB DEFAULT '{}',
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── UNITS ───────────────────────────────────────────────────────────
CREATE TABLE units (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  property_id     UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  unit_number     VARCHAR(20) NOT NULL,
  floor           INTEGER DEFAULT 1,
  bedrooms        INTEGER DEFAULT 1,
  bathrooms       INTEGER DEFAULT 1,
  size_sqm        NUMERIC(8,2),
  monthly_rent    NUMERIC(12,2) NOT NULL,
  deposit_months  INTEGER DEFAULT 2,
  status          unit_status NOT NULL DEFAULT 'vacant',
  amenities       TEXT[] DEFAULT '{}',
  images          TEXT[] DEFAULT '{}',
  description     TEXT,
  allowed_payment_methods payment_method[] DEFAULT '{mpesa,bank_transfer}',
  metadata        JSONB DEFAULT '{}',
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(property_id, unit_number)
);

-- ─── CARETAKERS ──────────────────────────────────────────────────────
CREATE TABLE property_caretakers (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  is_primary  BOOLEAN DEFAULT FALSE,
  assigned_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(property_id, user_id)
);

-- ─── LEASES ──────────────────────────────────────────────────────────
CREATE TABLE leases (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  unit_id             UUID NOT NULL REFERENCES units(id) ON DELETE RESTRICT,
  tenant_id           UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  landlord_id         UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  start_date          DATE NOT NULL,
  end_date            DATE NOT NULL,
  monthly_rent        NUMERIC(12,2) NOT NULL,
  deposit_amount      NUMERIC(12,2) NOT NULL,
  deposit_paid        BOOLEAN DEFAULT FALSE,
  deposit_paid_at     TIMESTAMPTZ,
  deposit_returned    BOOLEAN DEFAULT FALSE,
  deposit_returned_at TIMESTAMPTZ,
  deposit_deductions  JSONB DEFAULT '[]',
  status              lease_status DEFAULT 'active',
  allowed_methods     payment_method[] DEFAULT '{mpesa,bank_transfer}',
  rent_due_day        INTEGER DEFAULT 1,
  late_fee_pct        NUMERIC(5,2) DEFAULT 0,
  terms_text          TEXT,
  landlord_signed_at  TIMESTAMPTZ,
  tenant_signed_at    TIMESTAMPTZ,
  document_url        TEXT,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

-- ─── INVOICES ────────────────────────────────────────────────────────
CREATE TABLE invoices (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invoice_number  VARCHAR(30) UNIQUE NOT NULL,
  etims_number    VARCHAR(50),
  lease_id        UUID REFERENCES leases(id) ON DELETE SET NULL,
  unit_id         UUID REFERENCES units(id) ON DELETE SET NULL,
  tenant_id       UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  landlord_id     UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  type            invoice_type NOT NULL DEFAULT 'rent',
  status          invoice_status NOT NULL DEFAULT 'draft',
  amount          NUMERIC(12,2) NOT NULL,
  tax_amount      NUMERIC(12,2) DEFAULT 0,
  total_amount    NUMERIC(12,2) NOT NULL,
  currency        VARCHAR(3) DEFAULT 'KES',
  due_date        DATE NOT NULL,
  paid_at         TIMESTAMPTZ,
  description     TEXT,
  line_items      JSONB DEFAULT '[]',
  notes           TEXT,
  pdf_url         TEXT,
  etims_submitted BOOLEAN DEFAULT FALSE,
  etims_submitted_at TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── PAYMENTS ────────────────────────────────────────────────────────
CREATE TABLE payments (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invoice_id          UUID REFERENCES invoices(id) ON DELETE SET NULL,
  lease_id            UUID REFERENCES leases(id) ON DELETE SET NULL,
  tenant_id           UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  landlord_id         UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  amount              NUMERIC(12,2) NOT NULL,
  currency            VARCHAR(3) DEFAULT 'KES',
  method              payment_method NOT NULL,
  status              payment_status NOT NULL DEFAULT 'pending',
  reference           VARCHAR(100),
  provider_reference  VARCHAR(200),
  provider_response   JSONB DEFAULT '{}',
  receipt_url         TEXT,
  -- M-Pesa specific
  mpesa_code          VARCHAR(20),
  mpesa_phone         VARCHAR(20),
  -- Bank specific
  bank_name           VARCHAR(100),
  bank_reference      VARCHAR(100),
  -- Metadata
  description         TEXT,
  completed_at        TIMESTAMPTZ,
  failed_reason       TEXT,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

-- ─── UTILITY READINGS ────────────────────────────────────────────────
CREATE TABLE utility_readings (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  unit_id         UUID NOT NULL REFERENCES units(id) ON DELETE CASCADE,
  lease_id        UUID REFERENCES leases(id) ON DELETE SET NULL,
  reading_date    DATE NOT NULL,
  period_month    INTEGER NOT NULL,
  period_year     INTEGER NOT NULL,
  water_prev      NUMERIC(10,2) DEFAULT 0,
  water_curr      NUMERIC(10,2) DEFAULT 0,
  water_units     NUMERIC(10,2) GENERATED ALWAYS AS (water_curr - water_prev) STORED,
  water_rate      NUMERIC(8,2) DEFAULT 30,
  water_amount    NUMERIC(10,2),
  electricity_amount NUMERIC(10,2) DEFAULT 0,
  garbage_amount  NUMERIC(10,2) DEFAULT 500,
  other_amount    NUMERIC(10,2) DEFAULT 0,
  total_amount    NUMERIC(10,2),
  invoiced        BOOLEAN DEFAULT FALSE,
  invoice_id      UUID REFERENCES invoices(id),
  notes           TEXT,
  recorded_by     UUID REFERENCES users(id),
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── MAINTENANCE ─────────────────────────────────────────────────────
CREATE TABLE maintenance_requests (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  unit_id         UUID NOT NULL REFERENCES units(id) ON DELETE CASCADE,
  property_id     UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  reported_by     UUID NOT NULL REFERENCES users(id),
  assigned_to     UUID REFERENCES users(id),  -- caretaker or contractor
  title           VARCHAR(200) NOT NULL,
  description     TEXT NOT NULL,
  category        VARCHAR(50) DEFAULT 'general',
  priority        maintenance_priority NOT NULL DEFAULT 'medium',
  status          maintenance_status NOT NULL DEFAULT 'open',
  images          TEXT[] DEFAULT '{}',
  resolution_notes TEXT,
  estimated_cost  NUMERIC(10,2),
  actual_cost     NUMERIC(10,2),
  invoice_id      UUID REFERENCES invoices(id),
  resolved_at     TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── MAINTENANCE UPDATES (audit trail) ──────────────────────────────
CREATE TABLE maintenance_updates (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  request_id      UUID NOT NULL REFERENCES maintenance_requests(id) ON DELETE CASCADE,
  updated_by      UUID NOT NULL REFERENCES users(id),
  old_status      maintenance_status,
  new_status      maintenance_status,
  note            TEXT,
  images          TEXT[] DEFAULT '{}',
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── CONTRACTORS ─────────────────────────────────────────────────────
CREATE TABLE contractors (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID REFERENCES organizations(id),
  name            VARCHAR(200) NOT NULL,
  phone           VARCHAR(20) NOT NULL,
  email           VARCHAR(200),
  trade           VARCHAR(100) NOT NULL,
  city            VARCHAR(100) NOT NULL,
  county          VARCHAR(100),
  bio             TEXT,
  rate_per_visit  NUMERIC(10,2),
  rate_note       VARCHAR(100),
  avatar_url      TEXT,
  is_verified     BOOLEAN DEFAULT FALSE,
  is_active       BOOLEAN DEFAULT TRUE,
  total_jobs      INTEGER DEFAULT 0,
  avg_rating      NUMERIC(3,2) DEFAULT 0,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── CONTRACTOR RATINGS ──────────────────────────────────────────────
CREATE TABLE contractor_ratings (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  contractor_id   UUID NOT NULL REFERENCES contractors(id) ON DELETE CASCADE,
  request_id      UUID NOT NULL REFERENCES maintenance_requests(id),
  rated_by        UUID NOT NULL REFERENCES users(id),
  rating          INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  review          TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(request_id, rated_by)
);

-- ─── CONDITION REPORTS ───────────────────────────────────────────────
CREATE TABLE condition_reports (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  unit_id         UUID NOT NULL REFERENCES units(id) ON DELETE CASCADE,
  lease_id        UUID REFERENCES leases(id) ON DELETE SET NULL,
  uploaded_by     UUID NOT NULL REFERENCES users(id),
  type            condition_report_type NOT NULL,
  report_date     DATE NOT NULL DEFAULT CURRENT_DATE,
  photos          JSONB DEFAULT '[]',  -- [{room, url, caption, gps_lat, gps_lng, taken_at}]
  notes           TEXT,
  overall_condition VARCHAR(50) DEFAULT 'good',
  caretaker_signed_at  TIMESTAMPTZ,
  landlord_signed_at   TIMESTAMPTZ,
  tenant_signed_at     TIMESTAMPTZ,
  gps_latitude    NUMERIC(10,7),
  gps_longitude   NUMERIC(10,7),
  device_info     JSONB DEFAULT '{}',
  pdf_url         TEXT,
  is_locked       BOOLEAN DEFAULT FALSE,  -- locked once all parties sign
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── DEPOSITS ────────────────────────────────────────────────────────
CREATE TABLE deposits (
  id                   UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lease_id             UUID NOT NULL REFERENCES leases(id) ON DELETE CASCADE,
  tenant_id            UUID NOT NULL REFERENCES users(id),
  landlord_id          UUID NOT NULL REFERENCES users(id),
  amount               NUMERIC(12,2) NOT NULL,
  payment_id           UUID REFERENCES payments(id),
  move_in_report_id    UUID REFERENCES condition_reports(id),
  move_out_report_id   UUID REFERENCES condition_reports(id),
  deductions           JSONB DEFAULT '[]',  -- [{item, amount, photo_evidence, approved}]
  deduction_total      NUMERIC(12,2) DEFAULT 0,
  refund_amount        NUMERIC(12,2),
  status               VARCHAR(30) DEFAULT 'held',
  refund_payment_id    UUID REFERENCES payments(id),
  released_at          TIMESTAMPTZ,
  tenant_approved_at   TIMESTAMPTZ,
  created_at           TIMESTAMPTZ DEFAULT NOW(),
  updated_at           TIMESTAMPTZ DEFAULT NOW()
);

-- ─── DISPUTES ────────────────────────────────────────────────────────
CREATE TABLE disputes (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lease_id        UUID REFERENCES leases(id),
  unit_id         UUID REFERENCES units(id),
  raised_by       UUID NOT NULL REFERENCES users(id),
  against_user    UUID NOT NULL REFERENCES users(id),
  organization_id UUID REFERENCES organizations(id),
  dispute_type    VARCHAR(100) NOT NULL,
  title           VARCHAR(300) NOT NULL,
  description     TEXT NOT NULL,
  evidence        TEXT[] DEFAULT '{}',
  status          dispute_status NOT NULL DEFAULT 'open',
  resolution_notes TEXT,
  resolved_by     UUID REFERENCES users(id),
  resolved_at     TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── DISPUTE MESSAGES ────────────────────────────────────────────────
CREATE TABLE dispute_messages (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  dispute_id  UUID NOT NULL REFERENCES disputes(id) ON DELETE CASCADE,
  sender_id   UUID NOT NULL REFERENCES users(id),
  message     TEXT NOT NULL,
  attachments TEXT[] DEFAULT '{}',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─── VACANCIES (public listings) ─────────────────────────────────────
CREATE TABLE vacancies (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  unit_id         UUID NOT NULL REFERENCES units(id) ON DELETE CASCADE,
  property_id     UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  landlord_id     UUID NOT NULL REFERENCES users(id),
  organization_id UUID REFERENCES organizations(id),
  title           VARCHAR(200) NOT NULL,
  description     TEXT,
  monthly_rent    NUMERIC(12,2) NOT NULL,
  deposit_months  INTEGER DEFAULT 2,
  available_from  DATE,
  images          TEXT[] DEFAULT '{}',
  amenities       TEXT[] DEFAULT '{}',
  is_published    BOOLEAN DEFAULT TRUE,
  views_count     INTEGER DEFAULT 0,
  applications_count INTEGER DEFAULT 0,
  expires_at      TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── APPLICATIONS (house hunter → vacancy) ───────────────────────────
CREATE TABLE applications (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vacancy_id      UUID NOT NULL REFERENCES vacancies(id) ON DELETE CASCADE,
  unit_id         UUID NOT NULL REFERENCES units(id),
  landlord_id     UUID NOT NULL REFERENCES users(id),
  applicant_id    UUID REFERENCES users(id),  -- null if not registered
  -- Guest applicant info
  applicant_name  VARCHAR(200),
  applicant_email VARCHAR(200),
  applicant_phone VARCHAR(20),
  national_id     VARCHAR(20),
  employer        VARCHAR(200),
  monthly_income  NUMERIC(12,2),
  passport_id     UUID,  -- rental passport ref
  move_in_date    DATE,
  message         TEXT,
  documents       TEXT[] DEFAULT '{}',
  status          VARCHAR(30) DEFAULT 'pending',
  landlord_notes  TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── VIEWINGS ────────────────────────────────────────────────────────
CREATE TABLE viewings (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vacancy_id      UUID NOT NULL REFERENCES vacancies(id) ON DELETE CASCADE,
  application_id  UUID REFERENCES applications(id),
  caretaker_id    UUID REFERENCES users(id),
  applicant_name  VARCHAR(200) NOT NULL,
  applicant_phone VARCHAR(20) NOT NULL,
  scheduled_at    TIMESTAMPTZ NOT NULL,
  status          viewing_status DEFAULT 'scheduled',
  notes           TEXT,
  outcome         TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── RENTAL PASSPORTS ────────────────────────────────────────────────
CREATE TABLE rental_passports (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id           UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  passport_number     VARCHAR(30) UNIQUE NOT NULL,
  score               INTEGER DEFAULT 0 CHECK (score BETWEEN 0 AND 100),
  payment_punctuality NUMERIC(5,2) DEFAULT 0,
  tenancies_completed INTEGER DEFAULT 0,
  clean_exits         INTEGER DEFAULT 0,
  open_disputes       INTEGER DEFAULT 0,
  total_rent_paid     NUMERIC(14,2) DEFAULT 0,
  is_public           BOOLEAN DEFAULT TRUE,
  last_calculated_at  TIMESTAMPTZ DEFAULT NOW(),
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

-- ─── RENT REMINDERS (config per lease) ──────────────────────────────
CREATE TABLE reminder_configs (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  landlord_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  property_id     UUID REFERENCES properties(id),
  day_before_due  BOOLEAN DEFAULT TRUE,
  day_of_due      BOOLEAN DEFAULT TRUE,
  day_5_overdue   BOOLEAN DEFAULT TRUE,
  day_10_overdue  BOOLEAN DEFAULT TRUE,
  channels        TEXT[] DEFAULT '{sms}',
  custom_message  TEXT,
  is_active       BOOLEAN DEFAULT TRUE,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ─── REMINDER LOG ────────────────────────────────────────────────────
CREATE TABLE reminder_logs (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lease_id    UUID REFERENCES leases(id),
  tenant_id   UUID NOT NULL REFERENCES users(id),
  channel     VARCHAR(20) NOT NULL,
  trigger_day VARCHAR(30),
  message     TEXT,
  status      VARCHAR(20) DEFAULT 'sent',
  provider_ref VARCHAR(100),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─── NOTIFICATIONS ───────────────────────────────────────────────────
CREATE TABLE notifications (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type        notification_type NOT NULL,
  title       VARCHAR(300) NOT NULL,
  body        TEXT NOT NULL,
  data        JSONB DEFAULT '{}',
  is_read     BOOLEAN DEFAULT FALSE,
  read_at     TIMESTAMPTZ,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─── KRA / eTIMS RECORDS ─────────────────────────────────────────────
CREATE TABLE kra_records (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  landlord_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  period_month    INTEGER NOT NULL,
  period_year     INTEGER NOT NULL,
  gross_income    NUMERIC(14,2) NOT NULL,
  wht_amount      NUMERIC(14,2) NOT NULL,
  net_income      NUMERIC(14,2) NOT NULL,
  invoice_count   INTEGER DEFAULT 0,
  etims_invoices  JSONB DEFAULT '[]',
  filed_at        TIMESTAMPTZ,
  status          VARCHAR(30) DEFAULT 'pending',
  kra_receipt     TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(landlord_id, period_month, period_year)
);

-- ─── INTEGRATIONS ────────────────────────────────────────────────────
CREATE TABLE integrations (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES organizations(id),
  provider        VARCHAR(50) NOT NULL,  -- quickbooks, xero, wave, mpesa, etc.
  status          integration_status DEFAULT 'inactive',
  access_token    TEXT,
  refresh_token   TEXT,
  token_expires_at TIMESTAMPTZ,
  config          JSONB DEFAULT '{}',
  last_sync_at    TIMESTAMPTZ,
  error_message   TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, provider)
);

-- ─── AUDIT LOG ───────────────────────────────────────────────────────
CREATE TABLE audit_logs (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID REFERENCES users(id),
  action      VARCHAR(100) NOT NULL,
  entity      VARCHAR(100),
  entity_id   UUID,
  old_values  JSONB,
  new_values  JSONB,
  ip_address  INET,
  user_agent  TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ═══════════════════════════════════════════════════════════════════
-- INDEXES
-- ═══════════════════════════════════════════════════════════════════
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_org ON users(organization_id);
CREATE INDEX idx_properties_landlord ON properties(landlord_id);
CREATE INDEX idx_properties_org ON properties(organization_id);
CREATE INDEX idx_units_property ON units(property_id);
CREATE INDEX idx_units_status ON units(status);
CREATE INDEX idx_leases_unit ON leases(unit_id);
CREATE INDEX idx_leases_tenant ON leases(tenant_id);
CREATE INDEX idx_leases_status ON leases(status);
CREATE INDEX idx_leases_end_date ON leases(end_date);
CREATE INDEX idx_invoices_tenant ON invoices(tenant_id);
CREATE INDEX idx_invoices_landlord ON invoices(landlord_id);
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_invoices_due_date ON invoices(due_date);
CREATE INDEX idx_payments_tenant ON payments(tenant_id);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_payments_method ON payments(method);
CREATE INDEX idx_maintenance_unit ON maintenance_requests(unit_id);
CREATE INDEX idx_maintenance_status ON maintenance_requests(status);
CREATE INDEX idx_maintenance_priority ON maintenance_requests(priority);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(is_read);
CREATE INDEX idx_vacancies_property ON vacancies(property_id);
CREATE INDEX idx_vacancies_published ON vacancies(is_published);
CREATE INDEX idx_applications_vacancy ON applications(vacancy_id);
CREATE INDEX idx_kra_landlord_period ON kra_records(landlord_id, period_year, period_month);

-- ═══════════════════════════════════════════════════════════════════
-- FUNCTIONS & TRIGGERS
-- ═══════════════════════════════════════════════════════════════════

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

DO $$ DECLARE t TEXT;
BEGIN
  FOR t IN SELECT unnest(ARRAY[
    'organizations','users','properties','units','leases','invoices',
    'payments','maintenance_requests','condition_reports','deposits',
    'disputes','vacancies','applications','contractors','rental_passports',
    'integrations'
  ]) LOOP
    EXECUTE format('CREATE TRIGGER trg_upd_%I BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION update_updated_at()', t, t);
  END LOOP;
END $$;

-- Auto-generate invoice numbers
CREATE SEQUENCE invoice_number_seq START 1000;
CREATE OR REPLACE FUNCTION generate_invoice_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.invoice_number IS NULL OR NEW.invoice_number = '' THEN
    NEW.invoice_number := 'INV-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(nextval('invoice_number_seq')::TEXT, 5, '0');
  END IF; RETURN NEW;
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER trg_invoice_number BEFORE INSERT ON invoices FOR EACH ROW EXECUTE FUNCTION generate_invoice_number();

-- Auto-generate passport numbers
CREATE OR REPLACE FUNCTION generate_passport_number()
RETURNS TRIGGER AS $$
BEGIN
  NEW.passport_number := 'NH-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(FLOOR(RANDOM() * 99999)::TEXT, 5, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER trg_passport_number BEFORE INSERT ON rental_passports FOR EACH ROW EXECUTE FUNCTION generate_passport_number();

-- Recalculate rental passport score on payment insert
CREATE OR REPLACE FUNCTION recalculate_passport_score()
RETURNS TRIGGER AS $$
DECLARE v_tenant_id UUID; v_on_time INTEGER; v_total INTEGER; v_score INTEGER;
BEGIN
  SELECT tenant_id INTO v_tenant_id FROM invoices WHERE id = NEW.invoice_id;
  IF v_tenant_id IS NULL THEN RETURN NEW; END IF;
  SELECT
    COUNT(*) FILTER (WHERE p.completed_at <= i.due_date + INTERVAL '1 day'),
    COUNT(*)
  INTO v_on_time, v_total
  FROM payments p JOIN invoices i ON i.id = p.invoice_id
  WHERE p.tenant_id = v_tenant_id AND p.status = 'completed' AND i.type = 'rent';
  IF v_total > 0 THEN
    v_score := LEAST(100, (v_on_time * 100 / v_total));
    UPDATE rental_passports SET
      score = v_score,
      payment_punctuality = (v_on_time * 100.0 / v_total),
      total_rent_paid = (SELECT COALESCE(SUM(amount),0) FROM payments WHERE tenant_id = v_tenant_id AND status = 'completed'),
      last_calculated_at = NOW()
    WHERE tenant_id = v_tenant_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER trg_passport_score AFTER INSERT OR UPDATE ON payments FOR EACH ROW EXECUTE FUNCTION recalculate_passport_score();

-- Update vacancy application count
CREATE OR REPLACE FUNCTION update_vacancy_application_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE vacancies SET applications_count = (SELECT COUNT(*) FROM applications WHERE vacancy_id = NEW.vacancy_id)
  WHERE id = NEW.vacancy_id; RETURN NEW;
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER trg_vacancy_applications AFTER INSERT ON applications FOR EACH ROW EXECUTE FUNCTION update_vacancy_application_count();
