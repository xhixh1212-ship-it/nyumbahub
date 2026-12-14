import React, { useState } from "react";
import { useGet, usePost } from "../../hooks/useApi";
import Modal from "../../components/common/Modal";
import Badge from "../../components/common/Badge";
import toast from "react-hot-toast";

export default function Units() {
  const [open, setOpen] = useState(false);
  const { data: properties } = useGet("ll-properties", "/properties");
  const [propertyId, setPropertyId] = useState("");
  const { data: units, isLoading } = useGet(["ll-units",propertyId], `/units?property_id=${propertyId}`, { enabled: !!propertyId });
  const [form, setForm] = useState({ first_name:"",last_name:"",email:"",phone:"",unit_id:"",monthly_rent:"",start_date:"",end_date:"",deposit_amount:"" });
  const upd = (k,v) => setForm(p => ({...p,[k]:v}));
  const { mutate: createTenant, isLoading: creating } = usePost("/tenants/onboard", {
    invalidate: ["ll-units"],
    onSuccess: (d) => {
      setOpen(false);
      toast.success(d.temp_password ? `Tenant created. Temporary password for ${d.email}: ${d.temp_password}` : "Tenant added to unit", { duration: 20000 });
    },
  });

  React.useEffect(() => { if (properties?.length && !propertyId) setPropertyId(properties[0].id); }, [properties]);

  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">Units & Tenants</div><div className="page-sub">{properties?.length||0} properties</div></div>
        <button className="btn btn-primary" onClick={() => setOpen(true)}><i className="ti ti-plus" /> Add tenant</button>
      </div>
      <div style={{ marginBottom:16 }}>
        <select className="form-input" style={{ width:280 }} value={propertyId} onChange={e => setPropertyId(e.target.value)}>
          {(properties||[]).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Unit</th><th>Tenant</th><th>Phone</th><th>Rent (KES)</th><th>Lease ends</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {isLoading ? <tr><td colSpan={7} style={{ textAlign:"center",padding:32,color:"#ADB5BD" }}>Loading...</td></tr>
              : (units||[]).map(u => (
                <tr key={u.id}>
                  <td>{u.unit_number}</td>
                  <td style={{ fontWeight:600 }}>{u.tenant_name||<span style={{ color:"#ADB5BD" }}>— Vacant —</span>}</td>
                  <td>{u.tenant_phone||"—"}</td>
                  <td>{Number(u.monthly_rent).toLocaleString()}</td>
                  <td>{u.end_date ? new Date(u.end_date).toLocaleDateString("en-KE") : "—"}</td>
                  <td><Badge label={u.lease_status||u.status} /></td>
                  <td>{u.tenant_name
                    ? <><button className="btn btn-secondary btn-sm">View</button></>
                    : <button className="btn btn-secondary btn-sm" onClick={() => { upd("unit_id",u.id); upd("monthly_rent",u.monthly_rent); setOpen(true); }}>Add tenant</button>}
                  </td>
                </tr>
              ))}
              {!isLoading&&!units?.length&&<tr><td colSpan={7} style={{ textAlign:"center",color:"#ADB5BD",padding:32 }}>No units in this property</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
      <Modal open={open} onClose={()=>setOpen(false)} title="Add new tenant" subtitle="An invite link is sent for the tenant to complete onboarding."
        footer={<><button className="btn btn-secondary" onClick={()=>setOpen(false)}>Cancel</button><button className="btn btn-primary" disabled={creating} onClick={()=>createTenant(form)}>{creating?"Sending...":"Send invite"}</button></>}>
        <div className="form-row">
          <div className="form-group"><label className="form-label">First name</label><input className="form-input" value={form.first_name} onChange={e=>upd("first_name",e.target.value)} /></div>
          <div className="form-group"><label className="form-label">Last name</label><input className="form-input" value={form.last_name} onChange={e=>upd("last_name",e.target.value)} /></div>
        </div>
        <div className="form-row">
          <div className="form-group"><label className="form-label">Phone</label><input className="form-input" value={form.phone} onChange={e=>upd("phone",e.target.value)} placeholder="07XX XXX XXX" /></div>
          <div className="form-group"><label className="form-label">Email</label><input className="form-input" value={form.email} onChange={e=>upd("email",e.target.value)} /></div>
        </div>
        <div className="form-row">
          <div className="form-group"><label className="form-label">Unit</label>
            <select className="form-input" value={form.unit_id} onChange={e=>upd("unit_id",e.target.value)}>
              <option value="">-- Select --</option>
              {(units||[]).filter(u=>!u.tenant_name).map(u=><option key={u.id} value={u.id}>Unit {u.unit_number}</option>)}
            </select>
          </div>
          <div className="form-group"><label className="form-label">Monthly rent (KES)</label><input className="form-input" type="number" value={form.monthly_rent} onChange={e=>upd("monthly_rent",e.target.value)} /></div>
        </div>
        <div className="form-row">
          <div className="form-group"><label className="form-label">Lease start</label><input className="form-input" type="date" value={form.start_date} onChange={e=>upd("start_date",e.target.value)} /></div>
          <div className="form-group"><label className="form-label">Lease end</label><input className="form-input" type="date" value={form.end_date} onChange={e=>upd("end_date",e.target.value)} /></div>
        </div>
        <div className="form-group"><label className="form-label">Deposit (KES)</label><input className="form-input" type="number" value={form.deposit_amount} onChange={e=>upd("deposit_amount",e.target.value)} placeholder="Usually 2 months rent" /></div>
      </Modal>
    </div>
  );
}
