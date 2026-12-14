import React, { useState } from "react";
import { useGet, usePost } from "../../hooks/useApi";
import toast from "react-hot-toast";

const METHODS = [
  { id:"mpesa", icon:"📱", name:"M-Pesa", sub:"Receive STK push to confirm" },
  { id:"bank_transfer", icon:"🏦", name:"Bank transfer", sub:"KCB, Equity, Co-op, NCBA" },
  { id:"card", icon:"💳", name:"Card (Visa/MC)", sub:"Debit or credit card" },
  { id:"split", icon:"🤝", name:"Split payment", sub:"Part M-Pesa, part bank" },
];

export default function PayRent() {
  const { data: invoices } = useGet("my-due-invoices", "/invoices?status=sent");
  const invoice = (invoices?.data || [])[0];
  const [method, setMethod] = useState("mpesa");
  const [phone, setPhone] = useState("");
  const { mutate: pay, isLoading } = usePost("/payments/initiate", {
    successMsg: "Payment request sent!",
    invalidate: ["my-due-invoices","my-recent-payments"],
    onSuccess: (data) => toast.success(data.message || "Check your phone to complete payment"),
  });

  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">Pay rent</div><div className="page-sub">Choose your payment method</div></div>
      </div>
      <div className="card" style={{ maxWidth:560 }}>
        <div className="card-header"><span className="card-title">{invoice ? invoice.description : "No invoice due"}</span></div>
        <div className="card-body">
          {invoice ? (
            <>
              <div style={{ background:"#EEE9FB",borderRadius:10,padding:16,marginBottom:20 }}>
                <div style={{ fontSize:12,color:"#5B3FBE",fontWeight:700 }}>AMOUNT DUE — {new Date(invoice.due_date).toLocaleDateString("en-KE")}</div>
                <div style={{ fontFamily:"Sora,sans-serif",fontSize:30,fontWeight:700,color:"#5B3FBE" }}>KES {Number(invoice.total_amount).toLocaleString()}</div>
              </div>
              <div style={{ fontSize:13,fontWeight:600,marginBottom:12 }}>Select payment method</div>
              <div style={{ display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:12,marginBottom:16 }}>
                {METHODS.map(m => (
                  <div key={m.id} onClick={() => setMethod(m.id)}
                    style={{ border:`2px solid ${method===m.id?"#5B3FBE":"#E9ECEF"}`,borderRadius:10,padding:16,cursor:"pointer",textAlign:"center",background:method===m.id?"#EEE9FB":"#fff" }}>
                    <div style={{ fontSize:28,marginBottom:6 }}>{m.icon}</div>
                    <div style={{ fontSize:13,fontWeight:600 }}>{m.name}</div>
                    <div style={{ fontSize:11,color:"#868E96" }}>{m.sub}</div>
                  </div>
                ))}
              </div>
              {(method === "mpesa" || method === "split") && (
                <div className="form-group">
                  <label className="form-label">M-Pesa phone number</label>
                  <input className="form-input" value={phone} onChange={e => setPhone(e.target.value)} placeholder="07XX XXX XXX" />
                </div>
              )}
              <button className="btn btn-primary" style={{ width:"100%",justifyContent:"center",background:"#5B3FBE" }} disabled={isLoading}
                onClick={() => pay({ invoice_id: invoice.id, method, amount: invoice.total_amount, phone })}>
                <i className="ti ti-device-mobile" /> {isLoading ? "Sending..." : `Pay KES ${Number(invoice.total_amount).toLocaleString()}`}
              </button>
              <p style={{ fontSize:12,color:"#868E96",textAlign:"center",marginTop:10 }}>
                You'll receive a confirmation prompt. A digital receipt is sent immediately on success.
              </p>
            </>
          ) : (
            <div style={{ textAlign:"center",padding:40,color:"#868E96" }}>
              <i className="ti ti-check" style={{ fontSize:40,color:"#0F4C35",display:"block",marginBottom:10 }} />
              No rent currently due. You're all caught up!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
