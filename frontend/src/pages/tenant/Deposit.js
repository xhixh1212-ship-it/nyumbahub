import React from "react";
import { useGet } from "../../hooks/useApi";

export default function Deposit() {
  const { data: leases } = useGet("my-lease-dep", "/leases");
  const lease = (leases || [])[0];
  const { data: deposit, isLoading } = useGet(["my-deposit",lease?.id], `/deposits/${lease?.id}`, { enabled: !!lease?.id });

  return (
    <div>
      <div className="page-header"><div><div className="page-title">My deposit</div><div className="page-sub">Escrow-protected. Deductions require photo evidence.</div></div></div>
      <div className="card" style={{ maxWidth:520 }}>
        <div className="card-body">
          <div style={{ background:"#EEE9FB",borderRadius:10,padding:16,marginBottom:16 }}>
            <div style={{ fontSize:12,color:"#5B3FBE",fontWeight:700 }}>DEPOSIT HELD IN ESCROW</div>
            <div style={{ fontFamily:"Sora,sans-serif",fontSize:30,fontWeight:700,color:"#5B3FBE" }}>
              KES {Number(deposit?.amount || lease?.deposit_amount || 0).toLocaleString()}
            </div>
            <div style={{ fontSize:12,color:"#868E96" }}>
              {lease ? `Paid on ${new Date(lease.start_date).toLocaleDateString("en-KE")}` : ""}
            </div>
          </div>
          <p style={{ fontSize:13,color:"#495057",lineHeight:1.7,marginBottom:16 }}>
            Your deposit is digitally recorded and tracked. Any deductions on exit require photographic
            evidence compared against the move-in condition report. You must approve or dispute each
            deduction before money is released to the landlord.
          </p>
          <div style={{ display:"flex",gap:8,flexWrap:"wrap" }}>
            <span className="badge badge-green"><i className="ti ti-photo" /> Move-in photos on file</span>
            <span className="badge badge-blue"><i className="ti ti-shield-check" /> Protected until exit</span>
          </div>
          {deposit?.deductions?.length > 0 && (
            <div style={{ marginTop:20 }}>
              <div style={{ fontSize:13,fontWeight:600,marginBottom:8 }}>Proposed deductions</div>
              {deposit.deductions.map((d,i) => (
                <div key={i} style={{ display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:"1px solid #F1F3F5",fontSize:13 }}>
                  <span>{d.item}</span><span style={{ fontWeight:600 }}>KES {Number(d.amount).toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
