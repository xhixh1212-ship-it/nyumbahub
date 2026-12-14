import React, { useState } from "react";
import { useSelector } from "react-redux";

export default function Settings() {
  const { user } = useSelector(s => s.auth);
  const [form, setForm] = useState({ first_name:user?.first_name||"", last_name:user?.last_name||"", phone:user?.phone||"", email:user?.email||"", kra_pin:"" });
  const upd = (k,v) => setForm(p=>({...p,[k]:v}));

  return (
    <div>
      <div className="page-header"><div><div className="page-title">Account settings</div></div><button className="btn btn-primary">Save changes</button></div>
      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:16 }}>
        <div className="card">
          <div className="card-header"><span className="card-title">Profile</span></div>
          <div className="card-body">
            <div className="form-row">
              <div className="form-group"><label className="form-label">First name</label><input className="form-input" value={form.first_name} onChange={e=>upd("first_name",e.target.value)} /></div>
              <div className="form-group"><label className="form-label">Last name</label><input className="form-input" value={form.last_name} onChange={e=>upd("last_name",e.target.value)} /></div>
            </div>
            <div className="form-group"><label className="form-label">KRA PIN</label><input className="form-input" value={form.kra_pin} onChange={e=>upd("kra_pin",e.target.value)} placeholder="A000712345K" /></div>
            <div className="form-group"><label className="form-label">Phone</label><input className="form-input" value={form.phone} onChange={e=>upd("phone",e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Email</label><input className="form-input" value={form.email} disabled /></div>
          </div>
        </div>
        <div className="card">
          <div className="card-header"><span className="card-title">Subscription plan</span></div>
          <div className="card-body">
            <div style={{ background:"#E8F5EE",borderRadius:10,padding:16,marginBottom:16 }}>
              <div style={{ fontSize:12,fontWeight:700,color:"#0F4C35" }}>CURRENT PLAN</div>
              <div style={{ fontFamily:"Sora,sans-serif",fontSize:20,fontWeight:700,color:"#0F4C35",marginTop:4 }}>{user?.org_plan||"Free Trial"}</div>
              <div style={{ fontSize:13,color:"#868E96",marginTop:4 }}>9 days remaining · Up to 5 units</div>
            </div>
            <button className="btn btn-primary" style={{ width:"100%",justifyContent:"center" }}><i className="ti ti-crown" /> Upgrade to Pro — KES 1,499/mo</button>
            <div style={{ fontSize:12,color:"#868E96",textAlign:"center",marginTop:8 }}>Cancel anytime. No lock-in.</div>
          </div>
        </div>
      </div>
    </div>
  );
}
