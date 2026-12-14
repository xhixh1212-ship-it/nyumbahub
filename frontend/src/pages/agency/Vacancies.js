import React from "react";
import { useGet } from "../../hooks/useApi";

export default function Vacancies() {
  const { data, isLoading } = useGet("ag-vacancies", "/vacancies");
  const vacancies = data?.data || [];
  const gradients = ["linear-gradient(135deg,#1A6BB5,#0D4680)","linear-gradient(135deg,#0F4C35,#1D7A52)","linear-gradient(135deg,#5B3FBE,#3D2980)"];

  return (
    <div>
      <div className="page-header"><div><div className="page-title">Vacancies</div><div className="page-sub">All listings across managed portfolios</div></div></div>
      <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16 }}>
        {isLoading ? <p style={{ color:"#ADB5BD" }}>Loading...</p>
        : vacancies.map((v,i) => (
          <div key={v.id} className="card">
            <div style={{ height:140,background:gradients[i%gradients.length],display:"flex",alignItems:"center",justifyContent:"center" }}>
              <i className="ti ti-building" style={{ fontSize:36,color:"rgba(255,255,255,.3)" }} />
            </div>
            <div style={{ padding:16 }}>
              <div style={{ fontWeight:600,fontSize:14 }}>{v.title}</div>
              <div style={{ fontSize:12,color:"#868E96",marginBottom:8 }}>{v.city}, {v.county}</div>
              <div style={{ fontFamily:"Sora,sans-serif",fontSize:18,fontWeight:700,color:"#1A6BB5" }}>KES {Number(v.monthly_rent).toLocaleString()}/mo</div>
              <div style={{ marginTop:8 }}><span className="badge badge-blue">{v.applications_count||0} applicants</span></div>
            </div>
          </div>
        ))}
        {!isLoading&&!vacancies.length&&<div style={{ gridColumn:"1/-1",textAlign:"center",color:"#ADB5BD",padding:40 }}>No vacancies posted</div>}
      </div>
    </div>
  );
}
