import React from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useGet } from "../../hooks/useApi";
import KpiCard from "../../components/common/KpiCard";
import Badge from "../../components/common/Badge";

export default function Dashboard() {
  const { user } = useSelector(s => s.auth);
  const navigate = useNavigate();
  const { data: dash, isLoading } = useGet("dashboard", "/analytics/dashboard");
  const { data: payments } = useGet("recent-payments", "/payments?limit=5");
  const { data: maintenance } = useGet("recent-maintenance", "/maintenance?limit=4");

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Good morning, {user?.first_name} 👋</div>
          <div className="page-sub">{new Date().toLocaleDateString("en-KE",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}</div>
        </div>
        <button className="btn btn-primary" onClick={() => navigate("/landlord/units")}><i className="ti ti-plus" /> Add tenant</button>
      </div>

      {/* Trial banner */}
      <div style={{ background:"linear-gradient(90deg,#F4A623,#E8860A)",borderRadius:16,padding:"16px 20px",display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:24,color:"#fff" }}>
        <div><strong style={{ fontSize:15 }}>🎉 Free trial — 9 days remaining</strong><p style={{ fontSize:12,opacity:.9,marginTop:2 }}>Upgrade to Pro to unlock KRA integration, contractor marketplace, and unlimited units.</p></div>
        <button onClick={() => navigate("/landlord/settings")} style={{ background:"#fff",color:"#212529",border:"none",padding:"9px 18px",borderRadius:10,fontWeight:700,fontSize:13,cursor:"pointer" }}>Upgrade now</button>
      </div>

      <div className="kpi-grid">
        <KpiCard label="Total units" value={isLoading ? "…" : dash?.units?.total} trend={`${dash?.units?.occupied || 0} occupied`} trendDir="up" icon="ti-home" />
        <KpiCard label="Rent collected (this month)" value={isLoading ? "…" : `KES ${Number(dash?.collected || 0).toLocaleString()}`} trend="+12% vs last month" trendDir="up" icon="ti-cash" />
        <KpiCard label="Arrears" value={isLoading ? "…" : `KES ${Number(dash?.arrears?.total || 0).toLocaleString()}`} trend={`${dash?.arrears?.count || 0} tenants`} trendDir="down" icon="ti-alert-circle" />
        <KpiCard label="Open maintenance" value={isLoading ? "…" : dash?.maintenance?.total} trend={`${dash?.maintenance?.urgent || 0} urgent`} icon="ti-tools" />
      </div>

      <div style={{ display:"grid",gridTemplateColumns:"2fr 1fr",gap:16,marginBottom:24 }}>
        <div className="card">
          <div className="card-header"><span className="card-title">Recent payments</span><a style={{ fontSize:12,color:"#0F4C35",cursor:"pointer" }} onClick={() => navigate("/landlord/payments")}>View all →</a></div>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Tenant</th><th>Unit</th><th>Amount</th><th>Method</th><th>Status</th></tr></thead>
              <tbody>
                {(payments?.data || []).map(p => (
                  <tr key={p.id}>
                    <td style={{ fontWeight:600 }}>{p.tenant_name}</td>
                    <td>{p.unit_number}</td>
                    <td>KES {Number(p.amount).toLocaleString()}</td>
                    <td><Badge label={p.method} /></td>
                    <td><Badge label={p.status} /></td>
                  </tr>
                ))}
                {!payments?.data?.length && <tr><td colSpan={5} style={{ textAlign:"center",color:"#ADB5BD",padding:24 }}>No recent payments</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card">
          <div className="card-header"><span className="card-title">Maintenance</span><a style={{ fontSize:12,color:"#0F4C35",cursor:"pointer" }} onClick={() => navigate("/landlord/maintenance")}>View all →</a></div>
          <div>
            {(maintenance || []).map(m => (
              <div key={m.id} style={{ padding:"12px 20px",borderBottom:"1px solid #F1F3F5",display:"flex",alignItems:"center",gap:10 }}>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13,fontWeight:600 }}>{m.title}</div>
                  <div style={{ fontSize:12,color:"#868E96" }}>Unit {m.unit_number}</div>
                </div>
                <Badge label={m.priority} />
              </div>
            ))}
            {!maintenance?.length && <div style={{ padding:24,textAlign:"center",color:"#ADB5BD",fontSize:13 }}>No open issues</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
