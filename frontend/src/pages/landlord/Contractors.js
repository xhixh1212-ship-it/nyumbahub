import React, { useState } from "react";
import { useGet } from "../../hooks/useApi";

export default function Contractors() {
  const [trade, setTrade] = useState("");
  const { data: contractors, isLoading } = useGet(["ll-contractors",trade], `/contractors?trade=${trade}`);
  const colors = ["#0F4C35","#1A6BB5","#5B3FBE","#D83434","#A07000"];

  return (
    <div>
      <div className="page-header"><div><div className="page-title">Contractor marketplace</div><div className="page-sub">Vetted professionals rated by NyumbaHub landlords</div></div></div>
      <div style={{ display:"flex",gap:10,marginBottom:16 }}>
        <select className="form-input" style={{ width:200 }} value={trade} onChange={e=>setTrade(e.target.value)}>
          <option value="">All trades</option>
          {["Plumber","Electrician","Painter","Cleaner","Carpenter","Pest control"].map(t=><option key={t} value={t}>{t}</option>)}
        </select>
      </div>
      <div style={{ display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:14 }}>
        {isLoading ? <p style={{ color:"#ADB5BD" }}>Loading...</p>
        : (contractors||[]).map((c,i) => (
          <div key={c.id} className="card" style={{ padding:18,display:"flex",gap:14 }}>
            <div style={{ width:48,height:48,borderRadius:"50%",background:colors[i%colors.length],color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:16,flexShrink:0 }}>
              {c.name.split(" ").map(w=>w[0]).join("").slice(0,2)}
            </div>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:600,fontSize:14 }}>{c.name}</div>
              <div style={{ fontSize:12,color:"#868E96",marginBottom:4 }}>{c.trade} · {c.city}</div>
              <div style={{ color:"#F4A623",fontSize:12 }}>{"★".repeat(Math.round(c.avg_rating||0))}{"☆".repeat(5-Math.round(c.avg_rating||0))} {c.avg_rating||"New"} · {c.total_jobs||0} jobs</div>
              <div style={{ fontSize:13,fontWeight:600,color:"#0F4C35",marginTop:4 }}>KES {Number(c.rate_per_visit||0).toLocaleString()}/visit</div>
            </div>
            <button className="btn btn-secondary btn-sm" style={{ alignSelf:"flex-start" }}>Request</button>
          </div>
        ))}
        {!isLoading&&!contractors?.length&&<div style={{ gridColumn:"1/-1",textAlign:"center",color:"#ADB5BD",padding:40 }}>No contractors found</div>}
      </div>
    </div>
  );
}
