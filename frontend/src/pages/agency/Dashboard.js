import React from "react";
import { useNavigate } from "react-router-dom";
import { useGet } from "../../hooks/useApi";
import KpiCard from "../../components/common/KpiCard";

export default function Dashboard() {
  const navigate = useNavigate();
  const { data, isLoading } = useGet("ag-dashboard", "/analytics/agency");

  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">Agency overview</div><div className="page-sub">Managing {data?.landlords||0} landlords · {data?.units?.total||0} units</div></div>
        <button className="btn btn-primary" style={{ background:"#1A6BB5" }} onClick={() => navigate("/agency/landlords")}><i className="ti ti-plus" /> Onboard landlord</button>
      </div>
      <div className="kpi-grid">
        <KpiCard label="Managed landlords" value={isLoading?"…":data?.landlords} icon="ti-users" />
        <KpiCard label="Total units" value={isLoading?"…":data?.units?.total} trend={`${data?.units?.occupied||0} occupied`} trendDir="up" icon="ti-building" />
        <KpiCard label="Collected (this month)" value={isLoading?"…":`KES ${Number(data?.month_collected||0).toLocaleString()}`} trendDir="up" icon="ti-cash" />
        <KpiCard label="Open disputes" value={isLoading?"…":data?.open_disputes} icon="ti-scale" />
      </div>
      <div className="card">
        <div className="card-header"><span className="card-title">Landlord performance</span><a style={{ fontSize:12,color:"#1A6BB5",cursor:"pointer" }} onClick={() => navigate("/agency/landlords")}>Manage all →</a></div>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Landlord</th><th>Properties</th><th>Units</th><th>Collected this month</th></tr></thead>
            <tbody>
              {(data?.landlord_breakdown||[]).map(l => (
                <tr key={l.id}><td style={{ fontWeight:600 }}>{l.name}</td><td>{l.properties}</td><td>{l.units}</td><td>KES {Number(l.month_collected).toLocaleString()}</td></tr>
              ))}
              {!data?.landlord_breakdown?.length && !isLoading && <tr><td colSpan={4} style={{ textAlign:"center",color:"#ADB5BD",padding:32 }}>No landlords onboarded yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
