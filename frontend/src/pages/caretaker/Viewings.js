import React from "react";
import { useGet, usePut } from "../../hooks/useApi";
import Badge from "../../components/common/Badge";

export default function Viewings() {
  const { data: viewings, isLoading } = useGet("ct-viewings", "/viewings");
  const { mutate: update } = usePut("/viewings", { successMsg:"Updated", invalidate:"ct-viewings" });

  return (
    <div>
      <div className="page-header"><div><div className="page-title">Property viewings</div><div className="page-sub">Scheduled visits for vacant units</div></div></div>
      <div className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Date & Time</th><th>Unit</th><th>Applicant</th><th>Phone</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {isLoading ? <tr><td colSpan={6} style={{ textAlign:"center",padding:32,color:"#ADB5BD" }}>Loading...</td></tr>
              : (viewings || []).map(v => (
                <tr key={v.id}>
                  <td>{new Date(v.scheduled_at).toLocaleString("en-KE",{weekday:"short",day:"numeric",month:"short",hour:"numeric",minute:"2-digit"})}</td>
                  <td>{v.unit_number || "—"}</td>
                  <td style={{ fontWeight:600 }}>{v.applicant_name}</td>
                  <td>{v.applicant_phone}</td>
                  <td><Badge label={v.status} /></td>
                  <td>
                    {v.status==="scheduled" && <button className="btn btn-secondary btn-sm" onClick={() => update({ id:v.id, data:{ status:"confirmed" } })}>Confirm</button>}
                    {v.status==="confirmed" && <button className="btn btn-primary btn-sm" onClick={() => update({ id:v.id, data:{ status:"completed" } })}>Mark done</button>}
                  </td>
                </tr>
              ))}
              {!isLoading && !viewings?.length && <tr><td colSpan={6} style={{ textAlign:"center",color:"#ADB5BD",padding:32 }}>No viewings scheduled</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
