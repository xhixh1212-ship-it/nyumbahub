import React from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useGet } from "../../hooks/useApi";
import Badge from "../../components/common/Badge";

export default function Overview() {
  const { user } = useSelector(s => s.auth);
  const navigate = useNavigate();
  const { data: leases } = useGet("my-leases", "/leases");
  const lease = (leases || [])[0];
  const { data: payments } = useGet("my-recent-payments", "/payments?limit=3");
  const { data: maintenance } = useGet("my-maintenance", "/maintenance?status=open");
  const { data: passport } = useGet("my-passport", "/passport");

  return (
    <div>
      <div style={{ background:"linear-gradient(135deg,#5B3FBE,#3D2980)",borderRadius:24,padding:28,color:"#fff",marginBottom:24 }}>
        <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start" }}>
          <div>
            <h2 style={{ fontFamily:"Sora,sans-serif",fontSize:22,fontWeight:700,marginBottom:4 }}>Hello, {user?.first_name} 👋</h2>
            <p style={{ opacity:.8,fontSize:13 }}>
              {lease ? `Unit ${lease.unit_number} · ${lease.property_name} · Landlord: ${lease.landlord_name || "—"}` : "No active lease found"}
            </p>
          </div>
          {lease && <span className="badge" style={{ background:"rgba(255,255,255,.25)",color:"#fff",fontSize:13,padding:"6px 14px" }}>
            Lease ends {new Date(lease.end_date).toLocaleDateString("en-KE")}
          </span>}
        </div>
        <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12,marginTop:20 }}>
          <div style={{ background:"rgba(255,255,255,.15)",borderRadius:10,padding:14 }}>
            <div style={{ fontFamily:"Sora,sans-serif",fontSize:22,fontWeight:700 }}>KES {Number(lease?.monthly_rent || 0).toLocaleString()}</div>
            <div style={{ fontSize:11,opacity:.7,marginTop:2 }}>Monthly rent</div>
          </div>
          <div style={{ background:"rgba(255,255,255,.15)",borderRadius:10,padding:14 }}>
            <div style={{ fontFamily:"Sora,sans-serif",fontSize:22,fontWeight:700 }}>KES {Number(lease?.deposit_amount || 0).toLocaleString()}</div>
            <div style={{ fontSize:11,opacity:.7,marginTop:2 }}>Deposit held</div>
          </div>
          <div style={{ background:"rgba(255,255,255,.15)",borderRadius:10,padding:14 }}>
            <div style={{ fontFamily:"Sora,sans-serif",fontSize:22,fontWeight:700 }}>{passport?.score ?? "—"}</div>
            <div style={{ fontSize:11,opacity:.7,marginTop:2 }}>Rental passport score</div>
          </div>
        </div>
      </div>

      {lease && new Date(lease.end_date) - new Date() < 1000*60*60*24*30 && (
        <div className="alert alert-warning">
          <i className="ti ti-alert-triangle" />
          Your lease expires {new Date(lease.end_date).toLocaleDateString("en-KE")}.
          <a onClick={() => navigate("/tenant/lease")} style={{ color:"inherit",fontWeight:700,cursor:"pointer",marginLeft:4 }}>Request renewal →</a>
        </div>
      )}

      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:16 }}>
        <div className="card">
          <div className="card-header"><span className="card-title">Recent payments</span></div>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Date</th><th>Amount</th><th>Method</th><th>Status</th></tr></thead>
              <tbody>
                {(payments?.data || []).map(p => (
                  <tr key={p.id}>
                    <td>{p.completed_at ? new Date(p.completed_at).toLocaleDateString("en-KE") : "—"}</td>
                    <td>KES {Number(p.amount).toLocaleString()}</td>
                    <td><Badge label={p.method} /></td>
                    <td><Badge label={p.status} /></td>
                  </tr>
                ))}
                {!payments?.data?.length && <tr><td colSpan={4} style={{ textAlign:"center",color:"#ADB5BD",padding:24 }}>No payments yet</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card">
          <div className="card-header"><span className="card-title">Maintenance</span></div>
          <div className="card-body">
            {(maintenance || []).length ? (maintenance || []).map(m => (
              <div key={m.id} style={{ display:"flex",alignItems:"center",gap:10,padding:"10px 0",borderBottom:"1px solid #F1F3F5" }}>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13,fontWeight:600 }}>{m.title}</div>
                  <div style={{ fontSize:12,color:"#868E96" }}>{m.status}</div>
                </div>
                <Badge label={m.priority} />
              </div>
            )) : (
              <div style={{ textAlign:"center",padding:"20px 0" }}>
                <i className="ti ti-check" style={{ fontSize:36,color:"#0F4C35",display:"block",marginBottom:8 }} />
                <p style={{ fontSize:13,color:"#868E96" }}>No open issues. Your home is in good order.</p>
              </div>
            )}
            <button className="btn btn-primary" style={{ width:"100%",justifyContent:"center",background:"#5B3FBE",marginTop:12 }} onClick={() => navigate("/tenant/maintenance")}>
              <i className="ti ti-plus" /> Report an issue
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
