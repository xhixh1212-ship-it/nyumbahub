// Restricts a unit-id column to the units the current user may see.
// Appends bind params to `vals` and returns a SQL predicate.
exports.unitScope = (user, unitCol, vals) => {
  const push = (v) => { vals.push(v); return `$${vals.length}`; };
  const units = 'SELECT un.id FROM units un JOIN properties pr ON pr.id=un.property_id WHERE ';
  switch (user.role) {
    case 'superadmin': return 'TRUE';
    case 'landlord': return `${unitCol} IN (${units}pr.landlord_id=${push(user.id)})`;
    case 'agency_admin': return `${unitCol} IN (${units}pr.organization_id=${push(user.organization_id || null)})`;
    case 'caretaker': return `${unitCol} IN (${units}pr.id IN (SELECT property_id FROM property_caretakers WHERE user_id=${push(user.id)}))`;
    case 'tenant': return `${unitCol} IN (SELECT unit_id FROM leases WHERE tenant_id=${push(user.id)})`;
    default: return 'FALSE';
  }
};
