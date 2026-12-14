import React from "react";
import { useGet, usePost } from "../../hooks/useApi";
import Badge from "../../components/common/Badge";

export default function KRA() {
  const yr = new Date().getFullYear();
  const { data, isLoading } = useGet(["kra",yr], `/kra?year=${yr}`);
  const { mutate: fileReturn, isLoading: filing } = usePost("/kra/file", { successMsg:"KRA return filed!", invalidate:["kra",yr] });

  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">KRA & Tax compliance</div><div className="page-sub">eTIMS-ready reporting and iTax integration</div></div>
        <button className="btn btn-primary" onClick={() => fileReturn({ period_month: new Date().getMonth()+1, period_year: yr })} disabled={filing}>
          <i className="ti ti-file-description" /> {filing ? "Filing…" : "File this month"}
        </button>
      </div>
      <div style={{ background:"linear-gradient(135deg,#1A1A2E,#16213E)",borderRadius:16,padding:24,color:"#fff",marginBottom:16 }}>
        <div style={{ fontFamily:"Sora,sans-serif",fontSize:18,fontWeight:700,marginBottom:4 }}>KRA iTax Integration</div>
        <div style={{ fontSize:12,opacity:.6 }}>Auto-synced · eTIMS invoices submitted in real-time · Withholding tax (15%) calculated automatically</div>
        <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12,marginTop:16 }}>
          {[
            [`KES ${Number(data?.totals?.ytd_gross||0).toLocaleString()}`,"Gross rental income YTD"],
            [`KES ${Number(data?.totals?.ytd_wht||0).toLocaleString()}`,"Withholding tax (15%) YTD"],
            [`${data?.totals?.ytd_invoices||0}`,"eTIMS invoices issued YTD"],
          ].map(([v,l]) => (
            <div key={l} style={{ background:"rgba(255,255,255,.08)",borderRadius:10,padding:14 }}>
              <div style={{ fontFamily:"Sora,sans-serif",fontSize:20,fontWeight:700,color:"#60E8A0" }}>{v}</div>
              <div style={{ fontSize:11,opacity:.6,marginTop:2 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="card">
        <div className="card-header"><span className="card-title">Monthly tax summary — {yr}</span></div>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Month</th><th>Gross rent</th><th>WHT (15%)</th><th>eTIMS invoices</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {isLoading ? <tr><td colSpan={6} style={{ textAlign:"center",padding:32,color:"#ADB5BD" }}>Loading…</td></tr> :
              (data?.records||[]).map(r => (
                <tr key={r.id}>
                  <td>{new Date(0,r.period_month-1).toLocaleString("en-KE",{month:"long"})} {r.period_year}</td>
                  <td>KES {Number(r.gross_income).toLocaleString()}</td>
                  <td>KES {Number(r.wht_amount).toLocaleString()}</td>
                  <td>{r.invoice_count}</td>
                  <td><Badge label={r.status} /></td>
                  <td><button className="btn btn-secondary btn-sm">Download</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
