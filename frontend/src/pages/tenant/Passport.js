import React from "react";
import { useGet } from "../../hooks/useApi";
import Badge from "../../components/common/Badge";

export default function Passport() {
  const { data: p, isLoading } = useGet("my-passport-full", "/passport");
  if (isLoading) return <p style={{ color:"#ADB5BD" }}>Loading...</p>;

  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">Rental passport</div><div className="page-sub">Your portable, verified rental credit history</div></div>
        <button className="btn btn-primary" style={{ background:"#5B3FBE" }}><i className="ti ti-share" /> Share with landlord</button>
      </div>
      <div style={{ background:"linear-gradient(135deg,#1A2744,#2D4A8A)",borderRadius:24,padding:28,color:"#fff",marginBottom:16 }}>
        <div style={{ display:"flex",alignItems:"center",gap:16,marginBottom:20 }}>
          <div style={{ width:64,height:64,borderRadius:"50%",background:"rgba(255,255,255,.2)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,fontWeight:700 }}>
            {p?.first_name?.[0]}{p?.last_name?.[0]}
          </div>
          <div>
            <div style={{ fontFamily:"Sora,sans-serif",fontSize:20,fontWeight:700 }}>{p?.first_name} {p?.last_name}</div>
            <div style={{ fontSize:12,opacity:.7 }}>NyumbaHub ID: {p?.passport_number} · National ID: {p?.national_id}</div>
          </div>
          <div style={{ marginLeft:"auto",textAlign:"right" }}>
            <div style={{ fontFamily:"Sora,sans-serif",fontSize:48,fontWeight:700,color:"#4ECCA3",lineHeight:1 }}>{p?.score ?? 0}</div>
            <div style={{ fontSize:11,opacity:.7 }}>Rental score</div>
          </div>
        </div>
        <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12 }}>
          {[
            ["Payment punctuality",`${Number(p?.payment_punctuality||0).toFixed(0)}% on time`,p?.payment_punctuality],
            ["Tenancies completed",`${p?.clean_exits||0} clean exits`,100],
            ["Open disputes",`${p?.open_disputes||0} disputes`,p?.open_disputes ? 60 : 10],
          ].map(([label,val,pct]) => (
            <div key={label} style={{ background:"rgba(255,255,255,.1)",borderRadius:10,padding:12 }}>
              <div style={{ fontSize:11,opacity:.7,marginBottom:6 }}>{label}</div>
              <div style={{ height:4,background:"rgba(255,255,255,.2)",borderRadius:2 }}>
                <div style={{ height:4,background:"#4ECCA3",borderRadius:2,width:`${Math.min(100,pct||0)}%` }} />
              </div>
              <div style={{ fontSize:13,fontWeight:600,marginTop:4 }}>{val}</div>
            </div>
          ))}
        </div>
      </div>
      {p?.score >= 85 && (
        <div className="alert alert-success">
          <i className="ti ti-star" />
          <strong>Score benefit:</strong> Your {p.score} score qualifies you for reduced deposit (1 month instead of 2) with participating NyumbaHub landlords.
        </div>
      )}
      <div className="card">
        <div className="card-header"><span className="card-title">Tenancy history</span></div>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Property</th><th>Landlord</th><th>Duration</th><th>Payments</th><th>Status</th></tr></thead>
            <tbody>
              {(p?.history || []).map((h,i) => (
                <tr key={i}>
                  <td>{h.property_name}, Unit {h.unit_number}</td>
                  <td>{h.landlord_name}</td>
                  <td>{new Date(h.start_date).toLocaleDateString("en-KE")} – {h.status==="active"?"present":new Date(h.end_date).toLocaleDateString("en-KE")}</td>
                  <td>{h.payments_made}</td>
                  <td><Badge label={h.status==="active"?"Active":"Clean exit"} /></td>
                </tr>
              ))}
              {!p?.history?.length && <tr><td colSpan={5} style={{ textAlign:"center",color:"#ADB5BD",padding:32 }}>No tenancy history yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
