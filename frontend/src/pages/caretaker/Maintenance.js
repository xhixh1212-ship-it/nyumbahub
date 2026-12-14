import React from "react";
import { useGet, usePut } from "../../hooks/useApi";
import Badge from "../../components/common/Badge";

export default function Maintenance() {
  const { data: items, isLoading } = useGet("ct-my-tasks", "/maintenance");
  const { mutate: update } = usePut("/maintenance", { successMsg:"Updated", invalidate:"ct-my-tasks" });

  return (
    <div>
      <div className="page-header"><div><div className="page-title">My maintenance tasks</div><div className="page-sub">{(items||[]).filter(m=>m.status!=="closed").length} open tasks</div></div></div>
      {isLoading ? <p style={{ color:"#ADB5BD" }}>Loading...</p> :
      (items || []).map(item => (
        <div key={item.id} className="card" style={{ marginBottom:12,padding:16 }}>
          <div style={{ display:"flex",alignItems:"center",gap:12,marginBottom:8 }}>
            <div style={{ width:36,height:36,borderRadius:"50%",background:item.priority==="urgent"?"#FDEAEA":"#FEF3DC",display:"flex",alignItems:"center",justifyContent:"center" }}>
              <i className="ti ti-tools" style={{ color:item.priority==="urgent"?"#D83434":"#A07000" }} />
            </div>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:600,fontSize:14 }}>{item.title} — Unit {item.unit_number}</div>
              <div style={{ fontSize:12,color:"#868E96" }}>Reported by {item.reported_by_name} · {new Date(item.created_at).toLocaleDateString("en-KE")}</div>
            </div>
            <Badge label={item.priority} /><Badge label={item.status} />
          </div>
          <p style={{ fontSize:13,color:"#495057",marginBottom:12 }}>{item.description}</p>
          <div style={{ display:"flex",gap:8 }}>
            {item.status==="open" && <button className="btn btn-secondary btn-sm" onClick={() => update({ id:item.id, data:{ status:"in_progress" } })}>Start working</button>}
            {(item.status==="open"||item.status==="in_progress"||item.status==="assigned") &&
              <button className="btn btn-primary btn-sm" onClick={() => update({ id:item.id, data:{ status:"fixed", resolution_notes:"Fixed by caretaker" } })}>Mark fixed ✓</button>}
          </div>
        </div>
      ))}
      {!isLoading && !items?.length && <div className="card"><div className="card-body" style={{ textAlign:"center",padding:40,color:"#ADB5BD" }}>No tasks assigned</div></div>}
    </div>
  );
}
