import React, { useState } from "react";
import { useGet, usePost } from "../../hooks/useApi";
import Modal from "../../components/common/Modal";

export default function Vacancies() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ unit_id:"",property_id:"",title:"",monthly_rent:"",description:"",deposit_months:2 });
  const { data: vacancies } = useGet("vacancies-ll", "/vacancies");
  const { mutate: create } = usePost("/vacancies", { successMsg:"Vacancy posted!", invalidate:"vacancies-ll", onSuccess:() => setOpen(false) });
  const upd = (k,v) => setForm(p=>({...p,[k]:v}));

  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">Vacancies</div><div className="page-sub">Live listings on the NyumbaHub marketplace</div></div>
        <button className="btn btn-primary" onClick={() => setOpen(true)}><i className="ti ti-plus" /> Post vacancy</button>
      </div>
      <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16 }}>
        {(vacancies?.data || []).map(v => (
          <div key={v.id} className="card" style={{ overflow:"hidden" }}>
            <div style={{ height:160,background:"linear-gradient(135deg,#0F4C35,#1D7A52)",display:"flex",alignItems:"center",justifyContent:"center" }}>
              <i className="ti ti-building" style={{ fontSize:40,color:"rgba(255,255,255,.3)" }} />
            </div>
            <div style={{ padding:16 }}>
              <div style={{ fontWeight:600,fontSize:15,marginBottom:4 }}>{v.title}</div>
              <div style={{ fontSize:12,color:"#868E96",display:"flex",alignItems:"center",gap:4,marginBottom:12 }}><i className="ti ti-map-pin" style={{ fontSize:12 }} />{v.city}, {v.county}</div>
              <div style={{ fontFamily:"Sora,sans-serif",fontSize:20,fontWeight:700,color:"#0F4C35" }}>KES {Number(v.monthly_rent).toLocaleString()} <span style={{ fontSize:12,color:"#868E96",fontWeight:400,fontFamily:"Inter,sans-serif" }}>/month</span></div>
              <div style={{ display:"flex",gap:6,flexWrap:"wrap",marginTop:10 }}>
                {(v.amenities||[]).slice(0,4).map(a => <span key={a} style={{ background:"#F1F3F5",color:"#868E96",fontSize:11,padding:"3px 8px",borderRadius:20 }}>{a}</span>)}
              </div>
              <div style={{ marginTop:12,display:"flex",gap:8 }}>
                <span className="badge badge-blue">{v.applications_count || 0} applicants</span>
                <span className="badge badge-green">{v.views_count || 0} views</span>
              </div>
            </div>
          </div>
        ))}
        {!vacancies?.data?.length && <div style={{ gridColumn:"1/-1",padding:48,textAlign:"center",color:"#ADB5BD" }}>No vacancies posted yet. Post your first listing!</div>}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Post a vacancy" subtitle="This listing goes live on the NyumbaHub marketplace"
        footer={<><button className="btn btn-secondary" onClick={() => setOpen(false)}>Cancel</button><button className="btn btn-primary" onClick={() => create(form)}>Publish</button></>}>
        <div className="form-group"><label className="form-label">Title</label><input className="form-input" value={form.title} onChange={e => upd("title",e.target.value)} placeholder="e.g. 2-Bedroom, Karen Annex" /></div>
        <div className="form-row">
          <div className="form-group"><label className="form-label">Monthly rent (KES)</label><input className="form-input" type="number" value={form.monthly_rent} onChange={e => upd("monthly_rent",e.target.value)} /></div>
          <div className="form-group"><label className="form-label">Deposit (months)</label><input className="form-input" type="number" value={form.deposit_months} onChange={e => upd("deposit_months",e.target.value)} /></div>
        </div>
        <div className="form-group"><label className="form-label">Description</label><textarea className="form-input" rows={3} value={form.description} onChange={e => upd("description",e.target.value)} /></div>
      </Modal>
    </div>
  );
}
