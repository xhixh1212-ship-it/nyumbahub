import React from "react";
import { useGet } from "../../hooks/useApi";
import Badge from "../../components/common/Badge";

export default function Leases() {
  const { data: leases, isLoading } = useGet("ll-leases", "/leases");
  const daysLeft = end => Math.ceil((new Date(end) - new Date()) / 86400000);

  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">Leases</div><div className="page-sub">All agreements with e-signature status and expiry alerts</div></div>
        <button className="btn btn-primary"><i className="ti ti-file-plus" /> New lease</button>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Tenant</th><th>Unit</th><th>Start</th><th>End</th><th>Rent</th><th>Signed</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {isLoading ? <tr><td colSpan={8} style={{ textAlign:"center",padding:32,color:"#ADB5BD" }}>Loading...</td></tr>
              : (leases||[]).map(l => {
                const left = daysLeft(l.end_date);
                return (
                  <tr key={l.id}>
                    <td style={{ fontWeight:600 }}>{l.tenant_name}</td>
                    <td>{l.unit_number}</td>
                    <td>{new Date(l.start_date).toLocaleDateString("en-KE")}</td>
                    <td>{new Date(l.end_date).toLocaleDateString("en-KE")}</td>
                    <td>KES {Number(l.monthly_rent).toLocaleString()}</td>
                    <td>{l.landlord_signed_at&&l.tenant_signed_at ? <span className="badge badge-green">E-signed ✓</span> : <span className="badge badge-amber">Pending</span>}</td>
                    <td><Badge label={left<=0?"Expired":left<=30?"Expiring soon":"Active"} type={left<=0?"red":left<=30?"amber":"green"} /></td>
                    <td><button className="btn btn-secondary btn-sm">Renew</button></td>
                  </tr>
                );
              })}
              {!isLoading&&!leases?.length&&<tr><td colSpan={8} style={{ textAlign:"center",color:"#ADB5BD",padding:32 }}>No leases yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
