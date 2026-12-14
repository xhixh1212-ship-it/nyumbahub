import React from "react";
import { useGet } from "../../hooks/useApi";
import Badge from "../../components/common/Badge";

export default function Tenants() {
  const { data: leases, isLoading } = useGet("ag-tenants", "/leases");
  return (
    <div>
      <div className="page-header"><div><div className="page-title">All tenants</div><div className="page-sub">Across every landlord in your agency</div></div></div>
      <div className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Tenant</th><th>Unit</th><th>Property</th><th>Rent</th><th>Lease ends</th><th>Status</th></tr></thead>
            <tbody>
              {isLoading ? <tr><td colSpan={6} style={{ textAlign:"center",padding:32,color:"#ADB5BD" }}>Loading...</td></tr>
              : (leases||[]).map(l => (
                <tr key={l.id}>
                  <td style={{ fontWeight:600 }}>{l.tenant_name}</td><td>{l.unit_number}</td><td>{l.property_name}</td>
                  <td>KES {Number(l.monthly_rent).toLocaleString()}</td>
                  <td>{new Date(l.end_date).toLocaleDateString("en-KE")}</td>
                  <td><Badge label={l.status} /></td>
                </tr>
              ))}
              {!isLoading&&!leases?.length&&<tr><td colSpan={6} style={{ textAlign:"center",color:"#ADB5BD",padding:32 }}>No tenants found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
