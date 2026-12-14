import React from "react";
import { useGet, usePut } from "../../hooks/useApi";
import Badge from "../../components/common/Badge";

export default function Disputes() {
  const { data, isLoading } = useGet("ag-disputes", "/disputes");
  const { mutate: resolve } = usePut("/disputes", { successMsg:"Dispute resolved", invalidate:"ag-disputes" });

  return (
    <div>
      <div className="page-header"><div><div className="page-title">Dispute resolution</div><div className="page-sub">Formal mediation panel — timestamped, evidence-backed</div></div></div>
      <div className="alert alert-warning"><i className="ti ti-scale" /> {(data||[]).filter(d=>d.status==="open").length} active disputes require review.</div>
      {isLoading ? <p style={{ color:"#ADB5BD" }}>Loading...</p>
      : (data||[]).map(d => (
        <div key={d.id} className="card" style={{ marginBottom:12,padding:16 }}>
          <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:8 }}>
            <div style={{ width:36,height:36,borderRadius:"50%",background:"#FDEAEA",display:"flex",alignItems:"center",justifyContent:"center" }}>
              <i className="ti ti-scale" style={{ color:"#D83434" }} />
            </div>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:600,fontSize:14 }}>{d.title}</div>
              <div style={{ fontSize:12,color:"#868E96" }}>{d.raised_by_name} vs {d.against_user_name} · Filed {new Date(d.created_at).toLocaleDateString("en-KE")}</div>
            </div>
            <Badge label={d.status} />
          </div>
          <p style={{ fontSize:13,color:"#495057",marginBottom:10 }}>{d.description}</p>
          {d.status==="open" && (
            <div style={{ display:"flex",gap:8 }}>
              <button className="btn btn-secondary btn-sm">View evidence</button>
              <button className="btn btn-secondary btn-sm" onClick={() => resolve({ id:d.id, data:{ status:"resolved_tenant", resolution_notes:"Resolved in tenant favour" } })}>Resolve for tenant</button>
              <button className="btn btn-secondary btn-sm" onClick={() => resolve({ id:d.id, data:{ status:"resolved_landlord", resolution_notes:"Resolved in landlord favour" } })}>Resolve for landlord</button>
            </div>
          )}
        </div>
      ))}
      {!isLoading&&!data?.length&&<div className="card"><div className="card-body" style={{ textAlign:"center",padding:40,color:"#ADB5BD" }}>No disputes filed</div></div>}
    </div>
  );
}
