import React from "react";
import { useGet } from "../../hooks/useApi";
import KpiCard from "../../components/common/KpiCard";

export default function Collections() {
  const { data, isLoading } = useGet("ag-collections", "/analytics/agency");
  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">Collections</div><div className="page-sub">Aggregate rent collection — {new Date().toLocaleString("en-KE",{month:"long",year:"numeric"})}</div></div>
        <button className="btn btn-secondary"><i className="ti ti-download" /> Export all</button>
      </div>
      <div className="kpi-grid">
        <KpiCard label="Total collected" value={isLoading?"…":`KES ${Number(data?.month_collected||0).toLocaleString()}`} trendDir="up" icon="ti-cash" />
        <KpiCard label="Total units" value={isLoading?"…":data?.units?.total} icon="ti-building" />
        <KpiCard label="Occupied" value={isLoading?"…":data?.units?.occupied} trendDir="up" icon="ti-door" />
        <KpiCard label="Landlords" value={isLoading?"…":data?.landlords} icon="ti-users" />
      </div>
      <div className="card">
        <div className="card-header"><span className="card-title">Per-landlord breakdown</span></div>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Landlord</th><th>Properties</th><th>Units</th><th>Collected this month</th></tr></thead>
            <tbody>
              {(data?.landlord_breakdown||[]).map(l => (
                <tr key={l.id}><td style={{ fontWeight:600 }}>{l.name}</td><td>{l.properties}</td><td>{l.units}</td><td>KES {Number(l.month_collected).toLocaleString()}</td></tr>
              ))}
              {!isLoading&&!data?.landlord_breakdown?.length&&<tr><td colSpan={4} style={{ textAlign:"center",color:"#ADB5BD",padding:32 }}>No data yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
