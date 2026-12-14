const own = require('../middleware/ownership');
const router = require('express').Router();
const { verifyToken, requireRole } = require('../middleware/auth');
const auth = require('../controllers/auth.controller');
const props = require('../controllers/properties.controller');
const pay = require('../controllers/payments.controller');
const inv = require('../controllers/invoices.controller');
const maint = require('../controllers/maintenance.controller');
const cond = require('../controllers/conditions.controller');
const misc = require('../controllers/misc.controller');
const upload = require('../middleware/upload');

// ── AUTH ────────────────────────────────────────────────────────
router.post('/auth/register', auth.register);
router.post('/auth/login', auth.login);
router.post('/auth/refresh', auth.refresh);
router.post('/auth/forgot-password', auth.forgotPassword);
router.post('/auth/reset-password', auth.resetPassword);
router.get('/auth/me', verifyToken, auth.me);
router.post('/auth/logout', verifyToken, auth.logout);

// ── PROPERTIES ──────────────────────────────────────────────────
router.get('/properties', verifyToken, props.listProperties);
router.get('/properties/:id', verifyToken, props.getProperty);
router.post('/properties', verifyToken, requireRole('landlord','agency_admin','superadmin'), props.createProperty);
router.put('/properties/:id', verifyToken, requireRole('landlord','agency_admin','superadmin'), own.propertyGuard('param:id'), props.updateProperty);

// ── UNITS ───────────────────────────────────────────────────────
router.get('/units', verifyToken, props.listUnits);
router.post('/units', verifyToken, requireRole('landlord','agency_admin','superadmin'), own.propertyGuard('body:property_id'), props.createUnit);
router.put('/units/:id', verifyToken, requireRole('landlord','agency_admin','superadmin'), own.guardUnit('param:id', 'SELECT $1::uuid AS unit_id'), props.updateUnit);

// ── LEASES ──────────────────────────────────────────────────────
router.get('/leases', verifyToken, props.listLeases);
router.post('/tenants/onboard', verifyToken, requireRole('landlord','agency_admin','superadmin'), own.unitBody(), props.onboardTenant);
router.post('/landlords/onboard', verifyToken, requireRole('agency_admin','superadmin'), props.onboardLandlord);
router.post('/leases', verifyToken, requireRole('landlord','agency_admin','superadmin'), own.unitBody(), props.createLease);
router.post('/leases/:id/sign', verifyToken, own.guardSql('param:id', `SELECT 1 FROM leases l WHERE l.id=$1 AND (l.tenant_id=$2 OR l.landlord_id=$2 OR EXISTS (SELECT 1 FROM units u JOIN properties p ON p.id=u.property_id WHERE u.id=l.unit_id AND p.organization_id=$3))`), props.signLease);

// ── PAYMENTS ────────────────────────────────────────────────────
router.get('/payments', verifyToken, pay.listPayments);
router.post('/payments/initiate', verifyToken, own.guardSql('body:invoice_id', `SELECT 1 FROM invoices WHERE id=$1 AND tenant_id=$2`, { roles:['tenant'] }), pay.initiatePayment);
router.post('/payments/mpesa/callback', pay.mpesaCallback);  // public webhook
router.post('/payments/:payment_id/confirm-bank', verifyToken, requireRole('landlord','agency_admin'), own.guardUnit('param:payment_id', 'SELECT l.unit_id FROM payments p JOIN leases l ON l.id=p.lease_id WHERE p.id=$1'), pay.confirmBankTransfer);

// ── INVOICES ────────────────────────────────────────────────────
router.get('/invoices', verifyToken, inv.listInvoices);
router.post('/invoices', verifyToken, requireRole('landlord','agency_admin','superadmin'), own.leaseUnit('body:lease_id'), inv.createInvoice);
router.post('/invoices/generate-monthly', verifyToken, requireRole('landlord','agency_admin'), inv.generateMonthlyInvoices);

// ── MAINTENANCE ─────────────────────────────────────────────────
router.get('/maintenance', verifyToken, maint.list);
router.post('/maintenance', verifyToken, own.unitBody(), maint.create);
router.put('/maintenance/:id', verifyToken, own.guardUnit('param:id', 'SELECT unit_id FROM maintenance_requests WHERE id=$1'), maint.update);
router.get('/maintenance/:id/updates', verifyToken, maint.getUpdates);
router.get('/contractors', verifyToken, maint.listContractors);

// ── CONDITION REPORTS ───────────────────────────────────────────
router.get('/condition-reports', verifyToken, cond.list);
router.post('/condition-reports', verifyToken, upload.array('photos', 20), own.unitBody(), cond.create);
router.post('/condition-reports/:id/sign', verifyToken, own.guardUnit('param:id', 'SELECT unit_id FROM condition_reports WHERE id=$1'), cond.sign);

// ── DEPOSITS ────────────────────────────────────────────────────
router.get('/deposits/:lease_id', verifyToken, misc.getDeposit);
router.post('/deposits/deduction', verifyToken, requireRole('landlord','agency_admin'), own.guardUnit('body:deposit_id', 'SELECT l.unit_id FROM deposits d JOIN leases l ON l.id=d.lease_id WHERE d.id=$1'), misc.addDeduction);
router.post('/deposits/:id/approve', verifyToken, requireRole('tenant'), own.guardSql('param:id', `SELECT 1 FROM deposits WHERE id=$1 AND tenant_id=$2`), misc.approveDeposit);
router.post('/deposits/:id/release', verifyToken, requireRole('landlord','agency_admin'), own.guardUnit('param:id', 'SELECT l.unit_id FROM deposits d JOIN leases l ON l.id=d.lease_id WHERE d.id=$1'), misc.releaseDeposit);

// ── DISPUTES ────────────────────────────────────────────────────
router.get('/disputes', verifyToken, misc.listDisputes);
router.post('/disputes', verifyToken, own.leaseUnit('body:lease_id'), misc.createDispute);
router.put('/disputes/:id/resolve', verifyToken, requireRole('agency_admin','superadmin'), own.guardSql('param:id', `SELECT 1 FROM disputes WHERE id=$1 AND organization_id=$3`), misc.resolveDispute);

// ── VACANCIES (public + authenticated) ──────────────────────────
router.get('/vacancies', misc.listVacancies);
router.post('/vacancies', verifyToken, requireRole('landlord','agency_admin'), own.unitBody(), misc.createVacancy);
router.post('/vacancies/apply', misc.applyVacancy);

// ── NOTIFICATIONS ───────────────────────────────────────────────
router.get('/notifications', verifyToken, misc.listNotifications);
router.post('/notifications/read', verifyToken, misc.markRead);
router.post('/notifications/read-all', verifyToken, misc.markAllRead);

// ── RENTAL PASSPORT ─────────────────────────────────────────────
router.get('/passport', verifyToken, requireRole('tenant'), misc.getPassport);
router.get('/passport/:tenant_id', verifyToken, misc.getPassport);

// ── UTILITIES ───────────────────────────────────────────────────
router.get('/utilities', verifyToken, misc.listReadings);
router.post('/utilities', verifyToken, requireRole('landlord','caretaker','agency_admin'), own.unitBody(), misc.createReading);

// ── KRA / TAX ───────────────────────────────────────────────────
router.get('/kra', verifyToken, requireRole('landlord','agency_admin'), misc.getKRASummary);
router.post('/kra/file', verifyToken, requireRole('landlord','agency_admin'), misc.fileKRA);

// ── ANALYTICS / DASHBOARDS ──────────────────────────────────────
router.get('/analytics/dashboard', verifyToken, requireRole('landlord'), misc.getDashboard);
router.get('/analytics/agency', verifyToken, requireRole('agency_admin','superadmin'), misc.getAgencyDashboard);

// ── FILE UPLOAD ─────────────────────────────────────────────────
router.post('/upload', verifyToken, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  res.json({ url: `/uploads/${req.file.filename}`, filename: req.file.filename });
});

module.exports = router;

// ── VIEWINGS ────────────────────────────────────────────────────
router.get('/viewings', verifyToken, misc.listViewings);
router.post('/viewings', verifyToken, own.guardUnit('body:vacancy_id', 'SELECT unit_id FROM vacancies WHERE id=$1'), misc.createViewing);
router.put('/viewings/:id', verifyToken, own.guardUnit('param:id', 'SELECT v.unit_id FROM viewings vw JOIN vacancies v ON v.id=vw.vacancy_id WHERE vw.id=$1'), misc.updateViewing);
