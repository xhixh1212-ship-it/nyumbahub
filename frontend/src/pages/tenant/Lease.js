import React from "react";
import { useGet, usePost } from "../../hooks/useApi";

export default function Lease() {
  const { data: leases, isLoading } = useGet("my-lease", "/leases");
  const lease = (leases || [])[0];
  const { mutate: requestRenewal } = usePost("/disputes", { successMsg: "Renewal request sent to landlord" });

  if (isLoading) return <p style={{ color:"#ADB5BD" }}>Loading...</p>;
  if (!lease) return <div className="card"><div className="card-body" style={{ textAlign:"center",color:"#ADB5BD",padding:40 }}>No active lease found</div></div>;

  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">My lease</div></div>
        <button className="btn btn-secondary" style={{ borderColor:"#5B3FBE",color:"#5B3FBE" }}><i className="ti ti-download" /> Download PDF</button>
      </div>
      <div className="card" style={{ maxWidth:560 }}>
        <div className="card-body">
          <div className="form-row" style={{ marginBottom:16 }}>
            <div><div style={{ fontSize:11,color:"#868E96",marginBottom:3 }}>Property</div><div style={{ fontWeight:600 }}>{lease.property_name}, Unit {lease.unit_number}</div></div>
            <div><div style={{ fontSize:11,color:"#868E96",marginBottom:3 }}>Landlord</div><div style={{ fontWeight:600 }}>{lease.landlord_name || "—"}</div></div>
          </div>
          <div className="form-row" style={{ marginBottom:16 }}>
            <div><div style={{ fontSize:11,color:"#868E96",marginBottom:3 }}>Start date</div><div style={{ fontWeight:600 }}>{new Date(lease.start_date).toLocaleDateString("en-KE")}</div></div>
            <div><div style={{ fontSize:11,color:"#868E96",marginBottom:3 }}>End date</div><div style={{ fontWeight:600,color:"#D83434" }}>{new Date(lease.end_date).toLocaleDateString("en-KE")} ⚠</div></div>
          </div>
          <div className="form-row" style={{ marginBottom:16 }}>
            <div><div style={{ fontSize:11,color:"#868E96",marginBottom:3 }}>Monthly rent</div><div style={{ fontWeight:600 }}>KES {Number(lease.monthly_rent).toLocaleString()}</div></div>
            <div><div style={{ fontSize:11,color:"#868E96",marginBottom:3 }}>Security deposit</div><div style={{ fontWeight:600 }}>KES {Number(lease.deposit_amount).toLocaleString()} (held)</div></div>
          </div>
          <div style={{ height:1,background:"#E9ECEF",margin:"20px 0" }} />
          <div style={{ display:"flex",gap:8,flexWrap:"wrap" }}>
            <span className="badge badge-green">{lease.tenant_signed_at ? "✓ E-signed by tenant" : "Pending tenant signature"}</span>
            <span className="badge badge-green">{lease.landlord_signed_at ? "✓ E-signed by landlord" : "Pending landlord signature"}</span>
          </div>
          <button className="btn btn-primary" style={{ marginTop:16,background:"#5B3FBE",width:"100%",justifyContent:"center" }}
            onClick={() => requestRenewal({ lease_id: lease.id, against_user: lease.landlord_id, dispute_type:"renewal_request", title:"Lease renewal request", description:`Requesting renewal for Unit ${lease.unit_number}` })}>
            Request lease renewal
          </button>
        </div>
      </div>
    </div>
  );
}
