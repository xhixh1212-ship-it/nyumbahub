import React from "react";
import { useGet } from "../../hooks/useApi";
import Badge from "../../components/common/Badge";

export default function PaymentHistory() {
  const { data, isLoading } = useGet("my-payment-history", "/payments?limit=50");
  const payments = data?.data || [];
  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">Payment history</div><div className="page-sub">Your complete payment record</div></div>
        <button className="btn btn-secondary" style={{ borderColor:"#5B3FBE",color:"#5B3FBE" }}><i className="ti ti-download" /> Download certificate</button>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Date</th><th>Amount</th><th>Method</th><th>Reference</th><th>Status</th><th>Receipt</th></tr></thead>
            <tbody>
              {isLoading ? <tr><td colSpan={6} style={{ textAlign:"center",padding:40,color:"#ADB5BD" }}>Loading...</td></tr> :
              payments.map(p => (
                <tr key={p.id}>
                  <td>{p.completed_at ? new Date(p.completed_at).toLocaleDateString("en-KE") : "—"}</td>
                  <td>KES {Number(p.amount).toLocaleString()}</td>
                  <td><Badge label={p.method} /></td>
                  <td style={{ fontSize:12,color:"#868E96" }}>{p.mpesa_code || p.reference || "—"}</td>
                  <td><Badge label={p.status === "completed" ? "On time" : p.status} /></td>
                  <td>{p.receipt_url ? <a href={p.receipt_url} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">PDF</a> : "—"}</td>
                </tr>
              ))}
              {!isLoading && !payments.length && <tr><td colSpan={6} style={{ textAlign:"center",color:"#ADB5BD",padding:32 }}>No payments yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
