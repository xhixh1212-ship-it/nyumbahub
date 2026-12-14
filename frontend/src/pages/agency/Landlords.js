import React, { useState } from "react";
import { useGet, usePost } from "../../hooks/useApi";
import Modal from "../../components/common/Modal";
import toast from "react-hot-toast";

export default function Landlords() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ first_name:"",last_name:"",email:"",phone:"",password:"",role:"landlord" });
  const { data } = useGet("ag-landlords", "/analytics/agency");
  const { mutate: invite, isLoading } = usePost("/landlords/onboard", { invalidate:"ag-landlords", onSuccess:(d)=>{ setOpen(false); toast.success(`Landlord created. Temporary password for ${d.landlord.email}: ${d.temp_password}`, { duration: 20000 }); } });
  const upd = (k,v) => setForm(p=>({...p,[k]:v}));
  const colors = ["#0F4C35","#1A6BB5","#5B3FBE","#D83434","#A07000"];

  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">Managed landlords</div><div className="page-sub">Fully isolated data per landlord. White-label reports.</div></div>
        <button className="btn btn-primary" style={{ background:"#1A6BB5" }} onClick={()=>setOpen(true)}><i className="ti ti-plus" /> Add landlord</button>
      </div>
      <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
        {(data?.landlord_breakdown||[]).map((l,i) => (
          <div key={l.id} className="card" style={{ padding:"14px 16px",display:"flex",alignItems:"center",gap:14 }}>
            <div style={{ width:40,height:40,borderRadius:"50%",background:colors[i%colors.length],color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:14 }}>
              {l.name.split(" ").map(w=>w[0]).join("").slice(0,2)}
            </div>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:600,fontSize:14 }}>{l.name}</div>
              <div style={{ fontSize:12,color:"#868E96" }}>{l.units} units · {l.properties} properties</div>
            </div>
            <span className="badge badge-green">Active</span>
            <button className="btn btn-secondary btn-sm">View portfolio</button>
            <button className="btn btn-secondary btn-sm">Branded PDF</button>
          </div>
        ))}
        {!data?.landlord_breakdown?.length && <div className="card"><div className="card-body" style={{ textAlign:"center",padding:40,color:"#ADB5BD" }}>No landlords yet. Onboard your first one.</div></div>}
      </div>
      <Modal open={open} onClose={()=>setOpen(false)} title="Onboard new landlord" subtitle="They will receive login credentials and be added to your agency."
        footer={<><button className="btn btn-secondary" onClick={()=>setOpen(false)}>Cancel</button><button className="btn btn-primary" style={{ background:"#1A6BB5" }} disabled={isLoading} onClick={()=>invite(form)}>{isLoading?"Onboarding...":"Onboard landlord"}</button></>}>
        <div className="form-row">
          <div className="form-group"><label className="form-label">First name</label><input className="form-input" value={form.first_name} onChange={e=>upd("first_name",e.target.value)} /></div>
          <div className="form-group"><label className="form-label">Last name</label><input className="form-input" value={form.last_name} onChange={e=>upd("last_name",e.target.value)} /></div>
        </div>
        <div className="form-group"><label className="form-label">Email</label><input className="form-input" type="email" value={form.email} onChange={e=>upd("email",e.target.value)} /></div>
        <div className="form-group"><label className="form-label">Phone</label><input className="form-input" value={form.phone} onChange={e=>upd("phone",e.target.value)} placeholder="07XX XXX XXX" /></div>
      </Modal>
    </div>
  );
}
