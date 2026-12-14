const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const db = require('../config/db');

const OUT_DIR = path.join(__dirname, '../../uploads/documents');
if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

exports.generateReceipt = async (paymentId) => {
  const result = await db.query(
    `SELECT py.*, i.invoice_number, i.description,
      t.first_name||' '||t.last_name AS tenant_name, t.email AS tenant_email, t.phone AS tenant_phone,
      la.first_name||' '||la.last_name AS landlord_name,
      u.unit_number, p.name AS property_name, p.address
     FROM payments py
     JOIN invoices i ON i.id=py.invoice_id
     JOIN users t ON t.id=py.tenant_id
     JOIN users la ON la.id=py.landlord_id
     JOIN leases l ON l.id=py.lease_id
     JOIN units u ON u.id=l.unit_id
     JOIN properties p ON p.id=u.property_id
     WHERE py.id=$1`, [paymentId]);
  if (!result.rows.length) throw new Error('Payment not found');
  const p = result.rows[0];
  const filename = `receipt-${p.invoice_number}-${Date.now()}.pdf`;
  const filepath = path.join(OUT_DIR, filename);

  const doc = new PDFDocument({ margin: 50, size: 'A4' });
  const stream = fs.createWriteStream(filepath);
  doc.pipe(stream);

  // Header
  doc.fontSize(22).fillColor('#0F4C35').text('NyumbaHub', 50, 50);
  doc.fontSize(10).fillColor('#666').text('Kenya\'s Rental Management Platform', 50, 75);
  doc.moveTo(50, 95).lineTo(545, 95).strokeColor('#0F4C35').lineWidth(2).stroke();

  // Title
  doc.fontSize(18).fillColor('#000').text('PAYMENT RECEIPT', 50, 110);
  doc.fontSize(11).fillColor('#666').text(`Invoice: ${p.invoice_number}`, 50, 135);
  doc.text(`Receipt Date: ${new Date().toLocaleDateString('en-KE')}`, 50, 150);

  // Parties
  doc.fontSize(12).fillColor('#000').text('Paid by:', 50, 180);
  doc.fontSize(11).fillColor('#333').text(p.tenant_name, 50, 196).text(p.tenant_phone, 50, 211);
  doc.fontSize(12).fillColor('#000').text('Paid to:', 320, 180);
  doc.fontSize(11).fillColor('#333').text(p.landlord_name, 320, 196).text(p.property_name, 320, 211).text(p.unit_number, 320, 226);

  // Amount box
  doc.rect(50, 250, 495, 70).fillColor('#E8F5EE').fill();
  doc.fontSize(12).fillColor('#0F4C35').text('AMOUNT PAID', 70, 265);
  doc.fontSize(28).fillColor('#0F4C35').text(`KES ${Number(p.amount).toLocaleString()}`, 70, 282);
  doc.fontSize(11).fillColor('#333').text(`Method: ${p.method?.replace('_',' ').toUpperCase()}`, 350, 270);
  if (p.mpesa_code) doc.text(`M-Pesa Code: ${p.mpesa_code}`, 350, 285);
  if (p.reference) doc.text(`Reference: ${p.reference}`, 350, 300);

  // Details
  doc.fontSize(11).fillColor('#000').text(`Description: ${p.description}`, 50, 340);
  doc.text(`Property: ${p.property_name} — Unit ${p.unit_number}`, 50, 358);
  doc.text(`Address: ${p.address}`, 50, 373);

  // Footer
  doc.moveTo(50, 430).lineTo(545, 430).strokeColor('#ccc').lineWidth(1).stroke();
  doc.fontSize(9).fillColor('#999').text('This is an official NyumbaHub payment receipt. For queries contact support@nyumbahub.co.ke', 50, 440);

  doc.end();
  await new Promise((res, rej) => { stream.on('finish', res); stream.on('error', rej); });
  return `/uploads/documents/${filename}`;
};

exports.generateConditionPDF = async (reportId) => {
  const result = await db.query(
    `SELECT cr.*, u.unit_number, p.name AS property_name, p.address,
      up.first_name||' '||up.last_name AS caretaker_name
     FROM condition_reports cr
     JOIN units u ON u.id=cr.unit_id
     JOIN properties p ON p.id=u.property_id
     JOIN users up ON up.id=cr.uploaded_by
     WHERE cr.id=$1`, [reportId]);
  if (!result.rows.length) return null;
  const r = result.rows[0];
  const filename = `condition-${r.type}-${r.unit_number}-${Date.now()}.pdf`;
  const filepath = path.join(OUT_DIR, filename);
  const photos = typeof r.photos === 'string' ? JSON.parse(r.photos) : r.photos;

  const doc = new PDFDocument({ margin: 50, size: 'A4' });
  const stream = fs.createWriteStream(filepath);
  doc.pipe(stream);

  doc.fontSize(20).fillColor('#0F4C35').text('NyumbaHub', 50, 50);
  doc.fontSize(15).fillColor('#000').text(`CONDITION REPORT — ${r.type.replace('_',' ').toUpperCase()}`, 50, 80);
  doc.fontSize(11).fillColor('#333')
    .text(`Property: ${r.property_name}`, 50, 110)
    .text(`Unit: ${r.unit_number}`, 50, 125)
    .text(`Date: ${new Date(r.report_date).toLocaleDateString('en-KE')}`, 50, 140)
    .text(`Overall Condition: ${r.overall_condition}`, 50, 155)
    .text(`GPS: ${r.gps_latitude}, ${r.gps_longitude}`, 50, 170);

  doc.text(`Photos recorded: ${photos.length}`, 50, 200);
  if (r.notes) doc.text(`Notes: ${r.notes}`, 50, 215);

  // Signatures
  doc.moveTo(50, 460).lineTo(545, 460).strokeColor('#ccc').lineWidth(1).stroke();
  doc.fontSize(10).fillColor('#333')
    .text(`Caretaker signed: ${r.caretaker_signed_at ? new Date(r.caretaker_signed_at).toLocaleString('en-KE') : 'Pending'}`, 50, 470)
    .text(`Landlord signed: ${r.landlord_signed_at ? new Date(r.landlord_signed_at).toLocaleString('en-KE') : 'Pending'}`, 50, 485)
    .text(`Tenant signed: ${r.tenant_signed_at ? new Date(r.tenant_signed_at).toLocaleString('en-KE') : 'Pending'}`, 50, 500);
  doc.fontSize(8).fillColor('#999').text('This document is GPS-verified and tamper-proof once all parties have signed. NyumbaHub.', 50, 530);

  doc.end();
  await new Promise((res, rej) => { stream.on('finish', res); stream.on('error', rej); });
  return `/uploads/documents/${filename}`;
};
