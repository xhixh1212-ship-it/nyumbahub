import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useGet, usePost } from "../../hooks/useApi";
import Modal from "../../components/common/Modal";

export default function HouseHunter() {
  const navigate = useNavigate();
  const [city, setCity] = useState("");
  const [maxRent, setMaxRent] = useState("");
  const [bedrooms, setBedrooms] = useState("");
  const { data, isLoading } = useGet(["public-vacancies",city,maxRent,bedrooms], `/vacancies?city=${city}&max_rent=${maxRent}&bedrooms=${bedrooms}`);
  const vacancies = data?.data || [];

  const [applyOpen, setApplyOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ applicant_name:"",applicant_email:"",applicant_phone:"",national_id:"",employer:"",monthly_income:"",move_in_date:"" });
  const upd = (k,v) => setForm(p=>({...p,[k]:v}));
  const { mutate: apply, isLoading: applying } = usePost("/vacancies/apply", {
    successMsg:"Application submitted! The landlord will contact you within 2 working days.",
    onSuccess: () => setApplyOpen(false),
  });

  const gradients = ["linear-gradient(135deg,#0F4C35,#1D7A52)","linear-gradient(135deg,#1A6BB5,#0D4680)","linear-gradient(135deg,#5B3FBE,#3D2980)","linear-gradient(135deg,#A07000,#7A5200)","linear-gradient(135deg,#D83434,#A52828)"];

  return (
    <div style={{ fontFamily:"Inter,sans-serif",background:"#fff",minHeight:"100vh" }}>
      <nav style={{ display:"flex",alignItems:"center",justifyContent:"space-between",padding:"16px 48px",borderBottom:"1px solid #E9ECEF",position:"sticky",top:0,background:"rgba(255,255,255,.96)",backdropFilter:"blur(8px)",zIndex:100 }}>
        <div onClick={()=>navigate("/")} style={{ fontFamily:"Sora,sans-serif",fontSize:22,fontWeight:700,color:"#0F4C35",display:"flex",alignItems:"center",gap:10,cursor:"pointer" }}>
          <div style={{ width:36,height:36,background:"#0F4C35",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff" }}><i className="ti ti-home-2" /></div>
          NyumbaHub
        </div>
        <div style={{ display:"flex",gap:12 }}>
          <a onClick={()=>navigate("/login")} style={{ color:"#495057",fontSize:14,fontWeight:500,cursor:"pointer" }}>List your property</a>
          <button onClick={()=>navigate("/login")} style={{ background:"#0F4C35",color:"#fff",border:"none",padding:"9px 20px",borderRadius:10,fontWeight:600,cursor:"pointer",fontSize:14 }}>Sign in</button>
        </div>
      </nav>

      <div style={{ background:"linear-gradient(135deg,#0F4C35,#1D7A52)",padding:"48px 48px 32px",color:"#fff" }}>
        <h1 style={{ fontFamily:"Sora,sans-serif",fontSize:36,fontWeight:700,marginBottom:8 }}>Find your next home 🏠</h1>
        <p style={{ opacity:.85,fontSize:15,marginBottom:24 }}>Verified, NyumbaHub-confirmed properties from trusted landlords and agencies across Kenya</p>
        <div style={{ display:"flex",gap:10,flexWrap:"wrap" }}>
          <div style={{ background:"#fff",borderRadius:10,display:"flex",alignItems:"center",gap:8,padding:"0 14px",flex:"1 1 220px" }}>
            <i className="ti ti-map-pin" style={{ color:"#0F4C35" }} />
            <input style={{ border:"none",outline:"none",padding:"12px 0",fontSize:14,width:"100%" }} placeholder="City e.g. Nairobi, Mombasa, Kisumu" value={city} onChange={e=>setCity(e.target.value)} />
          </div>
          <select style={{ borderRadius:10,border:"none",padding:"0 14px",fontSize:14,background:"#fff",minWidth:160 }} value={bedrooms} onChange={e=>setBedrooms(e.target.value)}>
            <option value="">Any size</option>
            <option value="0">Bedsitter</option><option value="1">1 bedroom</option><option value="2">2 bedroom</option><option value="3">3+ bedrooms</option>
          </select>
          <input style={{ borderRadius:10,border:"none",padding:"0 14px",fontSize:14,background:"#fff",minWidth:160 }} placeholder="Max rent (KES)" type="number" value={maxRent} onChange={e=>setMaxRent(e.target.value)} />
        </div>
      </div>

      <div style={{ padding:"32px 48px" }}>
        <div style={{ fontSize:14,color:"#868E96",marginBottom:20 }}>{isLoading ? "Searching..." : `${vacancies.length} properties available`}</div>
        <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16 }}>
          {isLoading ? <p style={{ color:"#ADB5BD" }}>Loading vacancies...</p>
          : vacancies.map((v,i) => (
            <div key={v.id} className="card" style={{ cursor:"pointer",overflow:"hidden" }}>
              <div style={{ height:160,background:gradients[i%gradients.length],display:"flex",alignItems:"center",justifyContent:"center",position:"relative" }}>
                <i className="ti ti-building" style={{ fontSize:40,color:"rgba(255,255,255,.3)" }} />
                {v.applications_count > 0 && <span style={{ position:"absolute",top:10,left:10,background:"#F4A623",color:"#212529",fontSize:10,fontWeight:700,padding:"3px 8px",borderRadius:20 }}>{v.applications_count} applicants</span>}
                <span style={{ position:"absolute",top:10,right:10,background:"rgba(255,255,255,.2)",color:"#fff",fontSize:10,fontWeight:600,padding:"3px 8px",borderRadius:20 }}>✓ Verified</span>
              </div>
              <div style={{ padding:16 }}>
                <div style={{ fontWeight:600,fontSize:15,marginBottom:2 }}>{v.title}</div>
                <div style={{ fontSize:12,color:"#868E96",display:"flex",alignItems:"center",gap:4,marginBottom:12 }}><i className="ti ti-map-pin" style={{ fontSize:12 }} />{v.city}, {v.county}</div>
                <div style={{ fontFamily:"Sora,sans-serif",fontSize:20,fontWeight:700,color:"#0F4C35" }}>KES {Number(v.monthly_rent).toLocaleString()} <span style={{ fontSize:12,color:"#868E96",fontWeight:400,fontFamily:"Inter,sans-serif" }}>/month</span></div>
                {v.bedrooms != null && <div style={{ fontSize:12,color:"#868E96",marginTop:4 }}>{v.bedrooms===0?"Bedsitter":`${v.bedrooms} bedroom${v.bedrooms>1?"s":""}`}</div>}
                <div style={{ display:"flex",gap:6,flexWrap:"wrap",marginTop:8 }}>
                  {(v.unit_amenities||[]).slice(0,3).map(a=><span key={a} style={{ background:"#F1F3F5",color:"#868E96",fontSize:11,padding:"3px 8px",borderRadius:20 }}>{a}</span>)}
                </div>
                <button className="btn btn-primary" style={{ width:"100%",justifyContent:"center",marginTop:12 }}
                  onClick={() => { setSelected(v); setApplyOpen(true); }}>
                  Apply now →
                </button>
              </div>
            </div>
          ))}
          {!isLoading&&!vacancies.length&&(
            <div style={{ gridColumn:"1/-1",textAlign:"center",padding:48,color:"#ADB5BD" }}>
              <i className="ti ti-home-off" style={{ fontSize:48,display:"block",marginBottom:12,color:"#DEE2E6" }} />
              <p>No vacancies match your search. Try widening your filters.</p>
            </div>
          )}
        </div>
      </div>

      <Modal open={applyOpen} onClose={()=>setApplyOpen(false)} title="Apply for this property"
        subtitle={selected ? `${selected.title} · KES ${Number(selected.monthly_rent).toLocaleString()}/month · ${selected.city}` : ""}
        footer={<><button className="btn btn-secondary" onClick={()=>setApplyOpen(false)}>Cancel</button>
          <button className="btn btn-primary" disabled={applying} onClick={()=>apply({ vacancy_id:selected.id, ...form })}>{applying?"Submitting...":"Submit application"}</button></>}>
        <div className="form-row">
          <div className="form-group"><label className="form-label">Full name</label><input className="form-input" value={form.applicant_name} onChange={e=>upd("applicant_name",e.target.value)} /></div>
          <div className="form-group"><label className="form-label">National ID</label><input className="form-input" value={form.national_id} onChange={e=>upd("national_id",e.target.value)} /></div>
        </div>
        <div className="form-row">
          <div className="form-group"><label className="form-label">Phone</label><input className="form-input" value={form.applicant_phone} onChange={e=>upd("applicant_phone",e.target.value)} placeholder="07XX XXX XXX" /></div>
          <div className="form-group"><label className="form-label">Email</label><input className="form-input" value={form.applicant_email} onChange={e=>upd("applicant_email",e.target.value)} /></div>
        </div>
        <div className="form-group"><label className="form-label">Employer / income source</label><input className="form-input" value={form.employer} onChange={e=>upd("employer",e.target.value)} /></div>
        <div className="form-row">
          <div className="form-group"><label className="form-label">Monthly income (KES)</label><input className="form-input" type="number" value={form.monthly_income} onChange={e=>upd("monthly_income",e.target.value)} /></div>
          <div className="form-group"><label className="form-label">Move-in date</label><input className="form-input" type="date" value={form.move_in_date} onChange={e=>upd("move_in_date",e.target.value)} /></div>
        </div>
      </Modal>
    </div>
  );
}
