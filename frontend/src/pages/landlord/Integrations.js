import React from "react";

const INTEGRATIONS = [
  { name:"QuickBooks",provider:"quickbooks",color:"#2CA01C",label:"QB",type:"Accounting · Bi-directional",desc:"Auto-sync rent income, expenses and invoices to QuickBooks Online.",connected:true },
  { name:"Xero",provider:"xero",color:"#13B5EA",label:"XR",type:"Accounting · Bi-directional",desc:"Sync rent receipts and landlord statements with Xero.",connected:false },
  { name:"Wave Accounting",provider:"wave",color:"#4267B2",label:"WV",type:"Accounting · Free tier",desc:"Sync to Wave's free accounting platform. Perfect for small portfolios.",connected:false },
  { name:"M-Pesa Daraja",provider:"mpesa",color:"#00B900",label:"MP",type:"Payments · STK Push",desc:"Safaricom Daraja API for instant M-Pesa STK push and real-time confirmation.",connected:true },
  { name:"KRA eTIMS",provider:"kra",color:"#003893",label:"KRA",type:"Tax compliance",desc:"Submit eTIMS invoices directly to KRA. Auto-calculate 15% withholding tax.",connected:true },
  { name:"Airtel Money",provider:"airtel",color:"#FF6900",label:"AIR",type:"Payments · Mobile money",desc:"Accept Airtel Money from tenants with automatic reconciliation.",connected:true },
  { name:"PesaLink",provider:"pesalink",color:"#0070BA",label:"PL",type:"Payments · Bank-to-bank",desc:"Accept instant bank-to-bank transfers via PesaLink.",connected:false },
  { name:"Stripe",provider:"stripe",color:"#635BFF",label:"STR",type:"Payments · Cards",desc:"Accept Visa/Mastercard from diaspora landlords and international tenants.",connected:false },
  { name:"Africa's Talking",provider:"at",color:"#1A1A2E",label:"SMS",type:"Messaging · Bulk SMS",desc:"Automated rent reminders and payment confirmations via SMS.",connected:true },
];

export default function Integrations() {
  return (
    <div>
      <div className="page-header"><div><div className="page-title">Integrations</div><div className="page-sub">Connect NyumbaHub with your financial and payment tools</div></div></div>
      <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16 }}>
        {INTEGRATIONS.map(integ => (
          <div key={integ.provider} className="card" style={{ padding:20 }}>
            <div style={{ display:"flex",alignItems:"center",gap:12,marginBottom:10 }}>
              <div style={{ width:42,height:42,borderRadius:10,background:integ.color,color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700,flexShrink:0 }}>{integ.label}</div>
              <div><div style={{ fontWeight:600,fontSize:15 }}>{integ.name}</div><div style={{ fontSize:12,color:"#868E96" }}>{integ.type}</div></div>
            </div>
            <p style={{ fontSize:12,color:"#868E96",lineHeight:1.6,marginBottom:12 }}>{integ.desc}</p>
            <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between" }}>
              <span className={`badge ${integ.connected?"badge-green":"badge-gray"}`}>
                {integ.connected ? "✓ Connected" : "Not connected"}
              </span>
              <button className={`btn btn-sm ${integ.connected?"btn-secondary":"btn-primary"}`}>
                {integ.connected ? "Configure" : "Connect"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
