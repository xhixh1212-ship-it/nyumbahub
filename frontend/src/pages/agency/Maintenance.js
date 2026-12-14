import React from "react";
import { useGet } from "../../hooks/useApi";
import Badge from "../../components/common/Badge";

export default function Maintenance() {
  const { data, isLoading } = useGet("ag-maintenance", "/maintenance");
  return (
    <div>
      <div className="page-header"><div><div className="page-title">Maintenance</div><div className="page-sub">All open requests across managed portfolios</div></div></div>
      <div className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Issue</th><th>Unit</th><th>Priority</th><th>Assigned to</th><th>Status</th></tr></thead>
            <tbody>
              {isLoading ? <tr><td colSpan={5} style={{ textAlign:"center",padding:32,color:"#ADB5BD" }}>Loading...</td></tr>
              : (data||[]).map(m => (
                <tr key={m.id}>
                  <td>{m.title}</td><td>{m.unit_number}</td>
                  <td><Badge label={m.priority} /></td>
                  <td>{m.assigned_to_name||"Unassigned"}</td>
                  <td><Badge label={m.status} /></td>
                </tr>
              ))}
              {!isLoading&&!data?.length&&<tr><td colSpan={5} style={{ textAlign:"center",color:"#ADB5BD",padding:32 }}>No open requests</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
