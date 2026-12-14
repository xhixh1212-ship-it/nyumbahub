import React from "react";
import { useGet } from "../../hooks/useApi";
import KpiCard from "../../components/common/KpiCard";

export default function Analytics() {
  const { data, isLoading } = useGet("ll-analytics", "/analytics/dashboard");

  return (
    <div>
      <div className="page-header"><div><div className="page-title">Analytics</div><div className="page-sub">Portfolio performance — {new Date().toLocaleString("en-KE",{month:"long",year:"numeric"})}</div></div></div>
      <div className="kpi-grid">
        <KpiCard label="Total units" value={isLoading?"…":data?.units?.total} trend={`${data?.units?.occupied||0} occupied`} trendDir="up" icon="ti-home" />
        <KpiCard label="Occupancy rate" value={isLoading?"…":`${data?.units?.total ? Math.round((data.units.occupied/data.units.total)*100) : 0}%`} trendDir="up" icon="ti-chart-pie" />
        <KpiCard label="Collected (month)" value={isLoading?"…":`KES ${Number(data?.collected||0).toLocaleString()}`} trendDir="up" icon="ti-cash" />
        <KpiCard label="Arrears" value={isLoading?"…":`KES ${Number(data?.arrears?.total||0).toLocaleString()}`} trend={`${data?.arrears?.count||0} tenants`} trendDir="down" icon="ti-alert-circle" />
      </div>
      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:16 }}>
        <div className="card">
          <div className="card-header"><span className="card-title">Unit status breakdown</span></div>
          <div className="card-body">
            {[
              ["Occupied",data?.units?.occupied||0,"#0F4C35"],
              ["Vacant",data?.units?.vacant||0,"#868E96"],
              ["Maintenance hold",data?.units?.maintenance||0,"#D83434"],
            ].map(([label,count,color]) => (
              <div key={label} style={{ display:"flex",alignItems:"center",gap:12,marginBottom:12 }}>
                <div style={{ width:12,height:12,borderRadius:"50%",background:color }} />
                <span style={{ flex:1,fontSize:14 }}>{label}</span>
                <span style={{ fontWeight:700,fontSize:14 }}>{count}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="card-header"><span className="card-title">Maintenance summary</span></div>
          <div className="card-body">
            {[
              ["Open tickets",data?.maintenance?.total||0,"#D83434"],
              ["Urgent",data?.maintenance?.urgent||0,"#F4A623"],
              ["Resolved this month",data?.maintenance?.resolved||0,"#0F4C35"],
            ].map(([label,count,color]) => (
              <div key={label} style={{ display:"flex",alignItems:"center",gap:12,marginBottom:12 }}>
                <div style={{ width:12,height:12,borderRadius:"50%",background:color }} />
                <span style={{ flex:1,fontSize:14 }}>{label}</span>
                <span style={{ fontWeight:700,fontSize:14,color }}>{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
