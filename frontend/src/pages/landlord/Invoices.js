import React from "react";
import { useGet, usePost } from "../../hooks/useApi";
import Badge from "../../components/common/Badge";

export default function Invoices() {
  const { data, isLoading } = useGet("ll-invoices", "/invoices?limit=50");
  const invoices = data?.data || [];
  const now = new Date();
  const { mutate: genMonthly, isLoading: generating } = usePost("/invoices/generate-monthly", { successMsg:"Monthly invoices generated", invalidate:"ll-invoices" });

  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">Invoices</div><div className="page-sub">Rent, utilities and ad-hoc invoices with KRA eTIMS numbers</div></div>
        <div style={{ display:"flex",gap:8 }}>
          <button className="btn btn-secondary" disabled={generating} onClick={() => genMonthly({ month:now.getMonth()+1, year:now.getFullYear() })}>{generating?"Generating...":"Generate this month's rent"}</button>
          <button className="btn btn-primary"><i className="ti ti-plus" /> Create invoice</button>
        </div>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Invoice #</th><th>eTIMS #</th><th>Tenant</th><th>Amount</th><th>Type</th><th>Due</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {isLoading ? <tr><td colSpan={8} style={{ textAlign:"center",padding:32,color:"#ADB5BD" }}>Loading...</td></tr>
              : invoices.map(i => (
                <tr key={i.id}>
                  <td style={{ fontWeight:600 }}>{i.invoice_number}</td>
                  <td style={{ fontSize:12,color:"#868E96" }}>{i.etims_number||"Pending"}</td>
                  <td>{i.tenant_name}</td>
                  <td>KES {Number(i.total_amount).toLocaleString()}</td>
                  <td><Badge label={i.type} /></td>
                  <td>{new Date(i.due_date).toLocaleDateString("en-KE")}</td>
                  <td><Badge label={i.status} /></td>
                  <td>{i.status==="overdue" ? <button className="btn btn-secondary btn-sm">Remind</button> : <button className="btn btn-secondary btn-sm">PDF</button>}</td>
                </tr>
              ))}
              {!isLoading&&!invoices.length&&<tr><td colSpan={8} style={{ textAlign:"center",color:"#ADB5BD",padding:32 }}>No invoices yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
