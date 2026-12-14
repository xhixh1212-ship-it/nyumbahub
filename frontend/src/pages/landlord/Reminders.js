import React from "react";
import { useGet } from "../../hooks/useApi";

export default function Reminders() {
  const { data, isLoading } = useGet("ll-overdue", "/invoices?status=overdue");
  const overdue = data?.data || [];

  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">Rent reminders</div><div className="page-sub">Automated SMS schedule — Day 1, Day 5, Day 10</div></div>
        <button className="btn btn-primary"><i className="ti ti-send" /> Send bulk reminder now</button>
      </div>
      {overdue.length > 0 && <div className="alert alert-warning"><i className="ti ti-bell" /> <strong>{overdue.length} tenant(s)</strong> currently overdue.</div>}
      <div className="card" style={{ marginBottom:16 }}>
        <div className="card-header"><span className="card-title">Automated schedule (active for all units)</span></div>
        <div className="card-body" style={{ display:"flex",gap:12 }}>
          {[["1 DAY BEFORE DUE","Friendly SMS reminder","Africa's Talking","#E8F5EE","#0F4C35"],
            ["5 DAYS OVERDUE","Formal notice + WhatsApp","With outstanding balance","#FEF3DC","#A07000"],
            ["10 DAYS OVERDUE","Final notice + late fee","Auto-creates penalty invoice","#FDEAEA","#D83434"]
          ].map(([title,desc,sub,bg,color]) => (
            <div key={title} style={{ background:bg,borderRadius:10,padding:14,flex:1 }}>
              <div style={{ fontSize:11,color,fontWeight:700 }}>{title}</div>
              <div style={{ fontSize:13,fontWeight:600,marginTop:4 }}>{desc}</div>
              <div style={{ fontSize:12,color:"#868E96",marginTop:2 }}>{sub}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="card">
        <div className="card-header"><span className="card-title">Overdue tenants</span></div>
        <div className="card-body">
          {isLoading ? <p style={{ color:"#ADB5BD" }}>Loading...</p>
          : overdue.map(inv => {
            const days = Math.floor((new Date()-new Date(inv.due_date))/86400000);
            return (
              <div key={inv.id} style={{ display:"flex",alignItems:"center",gap:12,padding:12,border:"1px solid #E9ECEF",borderRadius:10,marginBottom:10 }}>
                <div style={{ width:38,height:38,borderRadius:10,background:"#FDEAEA",display:"flex",alignItems:"center",justifyContent:"center" }}><i className="ti ti-user" style={{ color:"#D83434" }} /></div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:600,fontSize:14 }}>{inv.tenant_name} — {inv.unit_number}</div>
                  <div style={{ fontSize:12,color:"#868E96" }}>KES {Number(inv.total_amount).toLocaleString()} · {days} days overdue</div>
                </div>
                <button className="btn btn-secondary btn-sm">SMS</button>
                <button className="btn btn-secondary btn-sm">WhatsApp</button>
              </div>
            );
          })}
          {!isLoading&&!overdue.length&&<div style={{ textAlign:"center",padding:24,color:"#ADB5BD" }}>No overdue tenants — great job!</div>}
        </div>
      </div>
    </div>
  );
}
