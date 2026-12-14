import React from "react";
import { useGet } from "../../hooks/useApi";

export default function Deposits() {
  const { data: leases, isLoading } = useGet("ll-deposit-leases", "/leases");

  return (
    <div>
      <div className="page-header"><div><div className="page-title">Deposit management</div><div className="page-sub">Transparent escrow tracking — photo evidence required for any deduction</div></div></div>
      <div className="alert alert-success"><i className="ti ti-shield-check" /> All deductions require move-in vs move-out photo comparison. Tenants approve before funds are released.</div>
      {isLoading ? <p style={{ color:"#ADB5BD" }}>Loading...</p>
      : (leases||[]).map(l => (
        <div key={l.id} className="card" style={{ marginBottom:14,padding:18 }}>
          <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12 }}>
            <div>
              <div style={{ fontWeight:600,fontSize:14 }}>{l.tenant_name} — Unit {l.unit_number}</div>
              <div style={{ fontSize:12,color:"#868E96" }}>{l.property_name}</div>
            </div>
            <div style={{ textAlign:"right" }}>
              <div style={{ fontFamily:"Sora,sans-serif",fontSize:20,fontWeight:700,color:"#0F4C35" }}>KES {Number(l.deposit_amount).toLocaleString()}</div>
              <div style={{ fontSize:11,color:"#868E96" }}>Held in escrow</div>
            </div>
          </div>
          <div style={{ display:"flex",gap:8 }}>
            <span className={`badge ${l.deposit_paid?"badge-green":"badge-gray"}`}>{l.deposit_paid?"✓ Collected":"Pending collection"}</span>
            <span className={`badge ${l.status==="active"?"badge-blue":"badge-gray"}`}>{l.status==="active"?"Active tenancy":"Inactive"}</span>
          </div>
        </div>
      ))}
      {!isLoading&&!leases?.length&&<div className="card"><div className="card-body" style={{ textAlign:"center",padding:40,color:"#ADB5BD" }}>No active leases</div></div>}
    </div>
  );
}
