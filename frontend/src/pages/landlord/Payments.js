import React, { useState } from "react";
import { useGet } from "../../hooks/useApi";
import KpiCard from "../../components/common/KpiCard";
import Badge from "../../components/common/Badge";

export default function Payments() {
  const [method, setMethod] = useState(""); const [status, setStatus] = useState("");
  const { data, isLoading } = useGet(["payments",method,status], `/payments?method=${method}&status=${status}&limit=50`);
  const payments = data?.data || [];
  const total = payments.filter(p => p.status==="completed").reduce((s,p) => s+Number(p.amount),0);
  const mpesa = payments.filter(p => p.method==="mpesa"&&p.status==="completed").reduce((s,p) => s+Number(p.amount),0);
  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">Payments</div><div className="page-sub">All transactions across your portfolio</div></div>
        <button className="btn btn-secondary" onClick={() => window.open("/api/payments/export")}><i className="ti ti-download" /> Export CSV</button>
      </div>
      <div className="kpi-grid">
        <KpiCard label="Total collected" value={`KES ${total.toLocaleString()}`} trendDir="up" trend="+12% vs last month" />
        <KpiCard label="M-Pesa" value={`KES ${mpesa.toLocaleString()}`} trend={`${total ? Math.round(mpesa/total*100) : 0}% of total`} />
        <KpiCard label="Bank / Other" value={`KES ${(total-mpesa).toLocaleString()}`} />
        <KpiCard label="Outstanding" value={`KES ${payments.filter(p=>p.status==="pending").reduce((s,p)=>s+Number(p.amount),0).toLocaleString()}`} trendDir="down" />
      </div>
      <div className="card">
        <div className="card-header">
          <span className="card-title">Transaction history</span>
          <div style={{ display:"flex",gap:8 }}>
            <select className="form-input" style={{ width:150,padding:"6px 12px" }} value={method} onChange={e => setMethod(e.target.value)}>
              <option value="">All methods</option>
              {["mpesa","bank_transfer","airtel_money","card","pesalink"].map(m => <option key={m} value={m}>{m.replace("_"," ")}</option>)}
            </select>
            <select className="form-input" style={{ width:140,padding:"6px 12px" }} value={status} onChange={e => setStatus(e.target.value)}>
              <option value="">All statuses</option>
              {["completed","pending","processing","failed"].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Tenant</th><th>Unit</th><th>Amount</th><th>Method</th><th>Reference</th><th>Date</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {isLoading ? <tr><td colSpan={8} style={{ textAlign:"center",padding:40,color:"#ADB5BD" }}>Loading...</td></tr> :
              payments.map(p => (
                <tr key={p.id}>
                  <td style={{ fontWeight:600 }}>{p.tenant_name}</td>
                  <td>{p.unit_number}</td>
                  <td>KES {Number(p.amount).toLocaleString()}</td>
                  <td><Badge label={p.method} /></td>
                  <td style={{ fontSize:12,color:"#868E96" }}>{p.mpesa_code || p.reference || "—"}</td>
                  <td style={{ fontSize:12,color:"#868E96" }}>{p.completed_at ? new Date(p.completed_at).toLocaleDateString("en-KE") : "—"}</td>
                  <td><Badge label={p.status} /></td>
                  <td>{p.receipt_url ? <a href={p.receipt_url} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">PDF</a> : null}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
