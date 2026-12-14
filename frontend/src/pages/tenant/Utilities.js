import React from "react";
import { useGet } from "../../hooks/useApi";
import Badge from "../../components/common/Badge";

export default function Utilities() {
  const { data: leases } = useGet("my-lease-util", "/leases");
  const lease = (leases || [])[0];
  const { data: readings, isLoading } = useGet(["my-utilities",lease?.unit_id], `/utilities?unit_id=${lease?.unit_id}`, { enabled: !!lease?.unit_id });

  return (
    <div>
      <div className="page-header"><div><div className="page-title">Utilities</div><div className="page-sub">Water, electricity and garbage charges per month</div></div></div>
      <div className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Month</th><th>Water (KES)</th><th>Electricity (KES)</th><th>Garbage (KES)</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>
              {isLoading ? <tr><td colSpan={6} style={{ textAlign:"center",padding:32,color:"#ADB5BD" }}>Loading...</td></tr>
              : (readings || []).map(r => (
                <tr key={r.id}>
                  <td>{new Date(0,r.period_month-1).toLocaleString("en-KE",{month:"long"})} {r.period_year}</td>
                  <td>{Number(r.water_amount).toLocaleString()}</td>
                  <td>{Number(r.electricity_amount).toLocaleString()}</td>
                  <td>{Number(r.garbage_amount).toLocaleString()}</td>
                  <td style={{ fontWeight:600 }}>KES {Number(r.total_amount).toLocaleString()}</td>
                  <td><Badge label={r.invoiced ? "Invoiced" : "Pending"} /></td>
                </tr>
              ))}
              {!isLoading && !readings?.length && <tr><td colSpan={6} style={{ textAlign:"center",color:"#ADB5BD",padding:32 }}>No utility readings recorded yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
