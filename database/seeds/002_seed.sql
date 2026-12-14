-- ═══════════════════════════════════════════════════════════════
-- NyumbaHub Seed Data
-- ═══════════════════════════════════════════════════════════════
-- passwords are all: Password123! (bcrypt hash)

-- Organization (Agency)
INSERT INTO organizations (id, name, slug, plan, kra_pin, phone, email, city, county) VALUES
('aaaaaaaa-0001-0001-0001-000000000001','Savanna Realty Agency','savanna-realty','agency','A001234567K','+254700000001','info@savannarealty.co.ke','Nairobi','Nairobi');

-- Users
INSERT INTO users (id, organization_id, role, first_name, last_name, email, phone, national_id, password_hash, kra_pin, is_active, is_verified) VALUES
-- Superadmin
('00000000-0000-0000-0000-000000000001', NULL, 'superadmin','Admin','NyumbaHub','admin@nyumbahub.co.ke','+254700000000','00000000',crypt('Password123!', gen_salt('bf')),'A000000000K', TRUE, TRUE),
-- Agency admin
('00000000-0000-0000-0000-000000000002','aaaaaaaa-0001-0001-0001-000000000001','agency_admin','Sarah','Kamau','sarah@savannarealty.co.ke','+254700000002','12345001',crypt('Password123!', gen_salt('bf')),'A000000001K', TRUE, TRUE),
-- Landlords
('00000000-0000-0000-0000-000000000003','aaaaaaaa-0001-0001-0001-000000000001','landlord','James','Mwangi','james@mwangiproperties.co.ke','+254712345678','34512100',crypt('Password123!', gen_salt('bf')),'A000712345K', TRUE, TRUE),
('00000000-0000-0000-0000-000000000004','aaaaaaaa-0001-0001-0001-000000000001','landlord','Amina','Khalid','amina@khalidestates.co.ke','+254723456789','22834200',crypt('Password123!', gen_salt('bf')),'B001238812K', TRUE, TRUE),
-- Caretaker
('00000000-0000-0000-0000-000000000005','aaaaaaaa-0001-0001-0001-000000000001','caretaker','David','Kamau','david.caretaker@nyumbahub.co.ke','+254734567890','31024300',crypt('Password123!', gen_salt('bf')), NULL, TRUE, TRUE),
-- Tenants
('00000000-0000-0000-0000-000000000006', NULL,'tenant','Grace','Njeri','grace.njeri@gmail.com','+254712111111','34512789',crypt('Password123!', gen_salt('bf')), NULL, TRUE, TRUE),
('00000000-0000-0000-0000-000000000007', NULL,'tenant','Samuel','Otieno','samuel.otieno@gmail.com','+254723222222','22834456',crypt('Password123!', gen_salt('bf')), NULL, TRUE, TRUE),
('00000000-0000-0000-0000-000000000008', NULL,'tenant','Faith','Wambui','faith.wambui@gmail.com','+254734333333','31024567',crypt('Password123!', gen_salt('bf')), NULL, TRUE, TRUE),
('00000000-0000-0000-0000-000000000009', NULL,'tenant','Peter','Kamau','peter.kamau@gmail.com','+254745444444','45678901',crypt('Password123!', gen_salt('bf')), NULL, TRUE, TRUE);

-- Landlord-Agency links
INSERT INTO landlord_agency (landlord_id, organization_id, commission_pct) VALUES
('00000000-0000-0000-0000-000000000003','aaaaaaaa-0001-0001-0001-000000000001',10.00),
('00000000-0000-0000-0000-000000000004','aaaaaaaa-0001-0001-0001-000000000001',8.00);

-- Properties
INSERT INTO properties (id, landlord_id, organization_id, name, type, address, city, county, latitude, longitude, total_units) VALUES
('bbbbbbbb-0001-0001-0001-000000000001','00000000-0000-0000-0000-000000000003','aaaaaaaa-0001-0001-0001-000000000001','Kimani Court','apartment','123 Kimani Road, Kileleshwa','Nairobi','Nairobi',-1.2864,36.8012,8),
('bbbbbbbb-0001-0001-0001-000000000002','00000000-0000-0000-0000-000000000003','aaaaaaaa-0001-0001-0001-000000000001','Karen Annex','house','45 Karen Estate','Nairobi','Nairobi',-1.3186,36.7100,2),
('bbbbbbbb-0001-0001-0001-000000000003','00000000-0000-0000-0000-000000000004','aaaaaaaa-0001-0001-0001-000000000001','Nyali Suites','apartment','78 Nyali Road','Mombasa','Mombasa',-4.0247,39.7197,12);

-- Units
INSERT INTO units (id, property_id, unit_number, bedrooms, bathrooms, monthly_rent, deposit_months, status, allowed_payment_methods) VALUES
('cccccccc-0001-0001-0001-000000000001','bbbbbbbb-0001-0001-0001-000000000001','4B',2,1,22000,2,'occupied','{mpesa,bank_transfer,airtel_money}'),
('cccccccc-0001-0001-0001-000000000002','bbbbbbbb-0001-0001-0001-000000000001','2A',1,1,18500,2,'occupied','{mpesa,bank_transfer}'),
('cccccccc-0001-0001-0001-000000000003','bbbbbbbb-0001-0001-0001-000000000001','7C',1,1,15000,2,'occupied','{mpesa,airtel_money}'),
('cccccccc-0001-0001-0001-000000000004','bbbbbbbb-0001-0001-0001-000000000001','1D',2,1,20000,2,'occupied','{mpesa,bank_transfer,card}'),
('cccccccc-0001-0001-0001-000000000005','bbbbbbbb-0001-0001-0001-000000000002','B1',2,1,35000,2,'vacant','{mpesa,bank_transfer,card,pesalink}'),
('cccccccc-0001-0001-0001-000000000006','bbbbbbbb-0001-0001-0001-000000000003','M12',2,1,28000,2,'occupied','{mpesa,bank_transfer}');

-- Caretaker assignment
INSERT INTO property_caretakers (property_id, user_id, is_primary) VALUES
('bbbbbbbb-0001-0001-0001-000000000001','00000000-0000-0000-0000-000000000005',TRUE),
('bbbbbbbb-0001-0001-0001-000000000002','00000000-0000-0000-0000-000000000005',FALSE);

-- Leases
INSERT INTO leases (id, unit_id, tenant_id, landlord_id, start_date, end_date, monthly_rent, deposit_amount, deposit_paid, status, allowed_methods, landlord_signed_at, tenant_signed_at) VALUES
('dddddddd-0001-0001-0001-000000000001','cccccccc-0001-0001-0001-000000000001','00000000-0000-0000-0000-000000000006','00000000-0000-0000-0000-000000000003','2025-03-01','2025-06-30',22000,44000,TRUE,'active','{mpesa,bank_transfer}',NOW()-INTERVAL '100 days',NOW()-INTERVAL '100 days'),
('dddddddd-0001-0001-0001-000000000002','cccccccc-0001-0001-0001-000000000002','00000000-0000-0000-0000-000000000007','00000000-0000-0000-0000-000000000003','2025-01-15','2025-07-15',18500,37000,TRUE,'active','{mpesa,bank_transfer}',NOW()-INTERVAL '150 days',NOW()-INTERVAL '150 days'),
('dddddddd-0001-0001-0001-000000000003','cccccccc-0001-0001-0001-000000000003','00000000-0000-0000-0000-000000000008','00000000-0000-0000-0000-000000000003','2024-10-01','2025-09-01',15000,30000,TRUE,'active','{mpesa,airtel_money}',NOW()-INTERVAL '260 days',NOW()-INTERVAL '260 days'),
('dddddddd-0001-0001-0001-000000000004','cccccccc-0001-0001-0001-000000000004','00000000-0000-0000-0000-000000000009','00000000-0000-0000-0000-000000000003','2025-01-01','2025-07-31',20000,40000,TRUE,'active','{mpesa,bank_transfer,card}',NOW()-INTERVAL '165 days',NOW()-INTERVAL '165 days');

-- Invoices (rent June)
INSERT INTO invoices (lease_id, unit_id, tenant_id, landlord_id, type, status, amount, tax_amount, total_amount, due_date, paid_at, description) VALUES
('dddddddd-0001-0001-0001-000000000001','cccccccc-0001-0001-0001-000000000001','00000000-0000-0000-0000-000000000006','00000000-0000-0000-0000-000000000003','rent','paid',22000,0,22000,'2025-06-01',NOW()-INTERVAL '1 day','Rent — June 2025'),
('dddddddd-0001-0001-0001-000000000002','cccccccc-0001-0001-0001-000000000002','00000000-0000-0000-0000-000000000007','00000000-0000-0000-0000-000000000003','rent','paid',18500,0,18500,'2025-06-01',NOW()-INTERVAL '2 days','Rent — June 2025'),
('dddddddd-0001-0001-0001-000000000003','cccccccc-0001-0001-0001-000000000003','00000000-0000-0000-0000-000000000008','00000000-0000-0000-0000-000000000003','rent','paid',15000,0,15000,'2025-06-01',NOW()-INTERVAL '3 days','Rent — June 2025'),
('dddddddd-0001-0001-0001-000000000004','cccccccc-0001-0001-0001-000000000004','00000000-0000-0000-0000-000000000009','00000000-0000-0000-0000-000000000003','rent','overdue',20000,0,20000,'2025-06-01',NULL,'Rent — June 2025 (OVERDUE)');

-- Payments
INSERT INTO payments (invoice_id, lease_id, tenant_id, landlord_id, amount, method, status, reference, mpesa_code, mpesa_phone, completed_at) VALUES
((SELECT id FROM invoices WHERE tenant_id='00000000-0000-0000-0000-000000000006' AND type='rent' LIMIT 1),'dddddddd-0001-0001-0001-000000000001','00000000-0000-0000-0000-000000000006','00000000-0000-0000-0000-000000000003',22000,'mpesa','completed','QJY4K9P2L1','QJY4K9P2L1','0712111111',NOW()-INTERVAL '1 day'),
((SELECT id FROM invoices WHERE tenant_id='00000000-0000-0000-0000-000000000007' AND type='rent' LIMIT 1),'dddddddd-0001-0001-0001-000000000002','00000000-0000-0000-0000-000000000007','00000000-0000-0000-0000-000000000003',18500,'bank_transfer','completed','TRF-0041822',NULL,NULL,NOW()-INTERVAL '2 days'),
((SELECT id FROM invoices WHERE tenant_id='00000000-0000-0000-0000-000000000008' AND type='rent' LIMIT 1),'dddddddd-0001-0001-0001-000000000003','00000000-0000-0000-0000-000000000008','00000000-0000-0000-0000-000000000003',15000,'airtel_money','completed','AM4487201',NULL,'0734333333',NOW()-INTERVAL '3 days');

-- Deposits
INSERT INTO deposits (lease_id, tenant_id, landlord_id, amount, status) VALUES
('dddddddd-0001-0001-0001-000000000001','00000000-0000-0000-0000-000000000006','00000000-0000-0000-0000-000000000003',44000,'held'),
('dddddddd-0001-0001-0001-000000000002','00000000-0000-0000-0000-000000000007','00000000-0000-0000-0000-000000000003',37000,'held'),
('dddddddd-0001-0001-0001-000000000003','00000000-0000-0000-0000-000000000008','00000000-0000-0000-0000-000000000003',30000,'held'),
('dddddddd-0001-0001-0001-000000000004','00000000-0000-0000-0000-000000000009','00000000-0000-0000-0000-000000000003',40000,'held');

-- Maintenance requests
INSERT INTO maintenance_requests (unit_id, property_id, reported_by, title, description, category, priority, status) VALUES
('cccccccc-0001-0001-0001-000000000002','bbbbbbbb-0001-0001-0001-000000000001','00000000-0000-0000-0000-000000000007','Burst pipe in kitchen','Water is leaking from the pipe under the kitchen sink. Urgent!','plumbing','urgent','in_progress'),
('cccccccc-0001-0001-0001-000000000003','bbbbbbbb-0001-0001-0001-000000000001','00000000-0000-0000-0000-000000000008','Broken window pane','The glass on the north-facing window cracked. Need replacement.','structural','high','open'),
('cccccccc-0001-0001-0001-000000000001','bbbbbbbb-0001-0001-0001-000000000001','00000000-0000-0000-0000-000000000006','Power socket not working','The socket next to the bed stopped working.','electrical','medium','open');

-- Contractors
INSERT INTO contractors (name, phone, email, trade, city, county, rate_per_visit, rate_note, is_verified, total_jobs, avg_rating) VALUES
('Joseph Odhiambo','+254711000001','joseph@contractors.co.ke','Plumber','Nairobi','Nairobi',2500,'Per callout',TRUE,87,4.9),
('Alice Muthoni','+254711000002','alice@contractors.co.ke','Electrician','Nairobi','Nairobi',3000,'Per callout',TRUE,54,4.7),
('Paul Kariuki','+254711000003','paul@contractors.co.ke','Painter','Nairobi','Nairobi',4500,'Per room',TRUE,41,4.8),
('Rose Wanjiku','+254711000004','rose@contractors.co.ke','Cleaner','Nairobi','Nairobi',1800,'Per unit',TRUE,112,5.0);

-- Vacancy listing
INSERT INTO vacancies (unit_id, property_id, landlord_id, organization_id, title, description, monthly_rent, deposit_months, available_from, amenities, is_published) VALUES
('cccccccc-0001-0001-0001-000000000005','bbbbbbbb-0001-0001-0001-000000000002','00000000-0000-0000-0000-000000000003','aaaaaaaa-0001-0001-0001-000000000001','2-Bedroom House, Karen','Spacious 2-bedroom house in Karen with DSQ, parking and security. Modern kitchen and large garden.', 35000,2,'2025-07-01','{parking,dsq,security,garden}',TRUE);

-- Rental passports
INSERT INTO rental_passports (tenant_id, score, payment_punctuality, tenancies_completed, clean_exits) VALUES
('00000000-0000-0000-0000-000000000006',94,97.0,2,2),
('00000000-0000-0000-0000-000000000007',88,92.0,1,1),
('00000000-0000-0000-0000-000000000008',91,95.0,1,1),
('00000000-0000-0000-0000-000000000009',72,70.0,1,0);

-- Notifications
INSERT INTO notifications (user_id, type, title, body, data) VALUES
('00000000-0000-0000-0000-000000000003','rent_overdue','Rent overdue — Peter Kamau','Unit 1D rent of KES 20,000 is 15 days overdue.','{}'::jsonb),
('00000000-0000-0000-0000-000000000003','maintenance_update','New maintenance request — Unit 2A','Samuel Otieno reported a burst pipe. Priority: Urgent.','{}'::jsonb),
('00000000-0000-0000-0000-000000000003','payment_received','Payment received — Grace Njeri','KES 22,000 received via M-Pesa for Unit 4B June rent.','{}'::jsonb),
('00000000-0000-0000-0000-000000000006','rent_due','Rent due in 15 days','Your July 2025 rent of KES 22,000 is due on 1 July.','{}'::jsonb);
