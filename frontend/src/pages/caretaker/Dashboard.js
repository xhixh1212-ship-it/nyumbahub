import React from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useGet } from "../../hooks/useApi";
import KpiCard from "../../components/common/KpiCard";

export default function Dashboard() {
  const { user } = useSelector(s => s.auth);
  const navigate = useNavigate();
  const { data: maintenance } = useGet("ct-maint", "/maintenance");
  const { data: viewings } = useGet("ct-viewings-dash", "/viewings");
  const myTasks = (maintenance || []).filter(m => m.status !== "closed");
  const upcoming = (viewings || []).filter(v => v.status === "scheduled" || v.status === "confirmed");

  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">Good morning, {user?.first_name} 👋</div><div className="page-sub">Caretaker dashboard</div></div>
      </div>
      <div className="kpi-grid" style={{ gridTemplateColumns:"repeat(3,1fr)" }}>
        <KpiCard label="Maintenance assigned" value={myTasks.length} trend={`${myTasks.filter(m=>m.priority==="urgent").length} urgent`} icon="ti-tools" />
        <KpiCard label="Viewings this week" value={upcoming.length} trend={upcoming[0] ? `Next: ${new Date(upcoming[0].scheduled_at).toLocaleString("en-KE",{weekday:"short",hour:"numeric",minute:"2-digit"})}` : "None scheduled"} trendDir="up" icon="ti-calendar" />
        <KpiCard label="Condition reports" value="0 pending" trend="All units covered" trendDir="up" icon="ti-camera" />
      </div>
      <div className="card">
        <div className="card-header"><span className="card-title">Today's tasks</span><a style={{ fontSize:12,color:"#D83434",cursor:"pointer" }} onClick={() => navigate("/caretaker/maintenance")}>View all →</a></div>
        <div className="card-body">
          {myTasks.slice(0,5).map(t => (
            <div key={t.id} style={{ display:"flex",alignItems:"center",gap:12,padding:12,background:t.priority==="urgent"?"#FDEAEA":"#FEF3DC",borderRadius:10,marginBottom:10 }}>
              <i className="ti ti-tools" style={{ fontSize:20,color:t.priority==="urgent"?"#D83434":"#A07000" }} />
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:600,fontSize:14 }}>{t.title} — Unit {t.unit_number}</div>
                <div style={{ fontSize:12,color:"#868E96" }}>{t.description}</div>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => navigate("/caretaker/maintenance")}>View →</button>
            </div>
          ))}
          {!myTasks.length && <div style={{ textAlign:"center",padding:24,color:"#ADB5BD" }}>No tasks assigned today</div>}
        </div>
      </div>
    </div>
  );
}
