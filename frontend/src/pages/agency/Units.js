import React from "react";
import { useGet } from "../../hooks/useApi";
import Badge from "../../components/common/Badge";

export default function Units() {
  const { data: units, isLoading } = useGet("ag-units", "/units");
  return (
    <div>
      <div className="page-header"><div><div className="page-title">All units</div><div className="page-sub">Across every landlord in your agency</div></div></div>
      <div className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Unit</th><th>Property</th><th>Tenant</th><th>Rent</th><th>Status</th></tr></thead>
            <tbody>
              {isLoading ? <tr><td colSpan={5} style={{ textAlign:"center",padding:32,color:"#ADB5BD" }}>Loading...</td></tr>
              : (units||[]).map(u => (
                <tr key={u.id}>
                  <td>{u.unit_number}</td><td>{u.property_name||"—"}</td>
                  <td style={{ fontWeight:600 }}>{u.tenant_name||<span style={{ color:"#ADB5BD" }}>— Vacant —</span>}</td>
                  <td>KES {Number(u.monthly_rent).toLocaleString()}</td>
                  <td><Badge label={u.status} /></td>
                </tr>
              ))}
              {!isLoading&&!units?.length&&<tr><td colSpan={5} style={{ textAlign:"center",color:"#ADB5BD",padding:32 }}>No units found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
