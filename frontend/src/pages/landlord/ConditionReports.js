import React from "react";
import { useGet } from "../../hooks/useApi";

export default function ConditionReports() {
  const { data: reports, isLoading } = useGet("ll-cond-reports", "/condition-reports");

  return (
    <div>
      <div className="page-header"><div><div className="page-title">Condition reports</div><div className="page-sub">GPS-tagged, timestamped move-in/out photo evidence per unit</div></div></div>
      <div className="alert alert-success"><i className="ti ti-shield-check" /> All photos include GPS coordinates, timestamp, and caretaker ID — legally admissible for deposit dispute resolution.</div>
      {isLoading ? <p style={{ color:"#ADB5BD" }}>Loading...</p>
      : (reports||[]).map(r => {
        const photos = typeof r.photos==="string" ? JSON.parse(r.photos) : (r.photos||[]);
        return (
          <div key={r.id} className="card" style={{ marginBottom:16 }}>
            <div className="card-header">
              <span className="card-title">Unit {r.unit_number} — {r.type?.replace("_"," ")} · {new Date(r.report_date).toLocaleDateString("en-KE")} · {r.uploaded_by_name}</span>
              <span className={`badge ${r.is_locked?"badge-green":"badge-amber"}`}>{r.is_locked?"✓ All signed":"Awaiting signatures"}</span>
            </div>
            <div className="card-body">
              <div style={{ display:"grid",gridTemplateColumns:"repeat(8,1fr)",gap:8 }}>
                {photos.map((ph,i) => (
                  <div key={i} style={{ aspectRatio:"1",borderRadius:8,background:"linear-gradient(135deg,#1D7A52,#0F4C35)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:3,color:"#fff",fontSize:10 }}>
                    <i className="ti ti-photo" style={{ fontSize:20,opacity:.5 }} />
                    <span style={{ background:"rgba(0,0,0,.4)",padding:"2px 5px",borderRadius:4,fontWeight:600 }}>{ph.room}</span>
                  </div>
                ))}
              </div>
              <div style={{ marginTop:12,display:"flex",gap:8,flexWrap:"wrap" }}>
                <span className={`badge ${r.caretaker_signed_at?"badge-green":"badge-gray"}`}>{r.caretaker_signed_at?"✓ Caretaker":"Caretaker pending"}</span>
                <span className={`badge ${r.landlord_signed_at?"badge-green":"badge-gray"}`}>{r.landlord_signed_at?"✓ Landlord":"Landlord pending"}</span>
                <span className={`badge ${r.tenant_signed_at?"badge-green":"badge-gray"}`}>{r.tenant_signed_at?"✓ Tenant":"Tenant pending"}</span>
                <span style={{ fontSize:12,color:"#868E96" }}>GPS: {r.gps_latitude}, {r.gps_longitude}</span>
              </div>
            </div>
          </div>
        );
      })}
      {!isLoading&&!reports?.length&&<div className="card"><div className="card-body" style={{ textAlign:"center",padding:40,color:"#ADB5BD" }}>No condition reports yet</div></div>}
    </div>
  );
}
