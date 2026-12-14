import React from "react";
import { useGet } from "../../hooks/useApi";

export default function Reports() {
  const { data, isLoading } = useGet("ag-reports", "/analytics/agency");
  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">Branded reports</div><div className="page-sub">White-label PDF statements per landlord — your logo, their data only</div></div>
        <button className="btn btn-primary" style={{ background:"#1A6BB5" }}><i className="ti ti-file-description" /> Generate all this month</button>
      </div>
      <div className="alert alert-success"><i className="ti ti-shield-check" /> Reports carry your agency branding. Landlords never see each other's information.</div>
      <div className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Landlord</th><th>Units</th><th>Collected this month</th><th>Actions</th></tr></thead>
            <tbody>
              {isLoading ? <tr><td colSpan={4} style={{ textAlign:"center",padding:32,color:"#ADB5BD" }}>Loading...</td></tr>
              : (data?.landlord_breakdown||[]).map(l => (
                <tr key={l.id}>
                  <td style={{ fontWeight:600 }}>{l.name}</td><td>{l.units}</td>
                  <td>KES {Number(l.month_collected).toLocaleString()}</td>
                  <td><button className="btn btn-secondary btn-sm">Download PDF</button> <button className="btn btn-secondary btn-sm">Email to landlord</button></td>
                </tr>
              ))}
              {!isLoading&&!data?.landlord_breakdown?.length&&<tr><td colSpan={4} style={{ textAlign:"center",color:"#ADB5BD",padding:32 }}>No landlords yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
