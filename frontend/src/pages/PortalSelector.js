import React from "react";
import { useNavigate } from "react-router-dom";

const PORTALS = [
  { title:"Landlord",icon:"ti-home-2",color:"#0F4C35",bg:"#E8F5EE",desc:"Manage properties, collect rent, file KRA returns.",to:"/landlord" },
  { title:"Agency",icon:"ti-building",color:"#1A6BB5",bg:"#E6F1FA",desc:"Multi-landlord management with white-label reports.",to:"/agency" },
  { title:"Tenant",icon:"ti-user",color:"#5B3FBE",bg:"#EEE9FB",desc:"Pay rent, raise issues, view lease, track deposit.",to:"/tenant" },
  { title:"Caretaker",icon:"ti-camera",color:"#D83434",bg:"#FDEAEA",desc:"Upload condition photos, manage maintenance, book viewings.",to:"/caretaker" },
  { title:"House Hunter",icon:"ti-home-search",color:"#A07000",bg:"#FEF3DC",desc:"Browse verified vacancies and apply online.",to:"/vacancies" },
];

export default function PortalSelector() {
  const navigate = useNavigate();
  return (
    <div style={{ minHeight:"100vh",background:"#F8F9FA",padding:"64px 48px" }}>
      <div style={{ textAlign:"center",marginBottom:48 }}>
        <div style={{ fontFamily:"Sora,sans-serif",fontSize:28,fontWeight:700,marginBottom:8 }}>Welcome to NyumbaHub</div>
        <div style={{ fontSize:15,color:"#868E96" }}>Select your role to continue</div>
      </div>
      <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:20,maxWidth:900,margin:"0 auto" }}>
        {PORTALS.map(p => (
          <div key={p.title} onClick={() => navigate(p.to)}
            style={{ background:"#fff",borderRadius:20,border:"2px solid #E9ECEF",padding:"36px 28px",textAlign:"center",cursor:"pointer",transition:"all .2s" }}
            onMouseEnter={e => { e.currentTarget.style.borderColor=p.color; e.currentTarget.style.transform="translateY(-2px)"; e.currentTarget.style.boxShadow="0 8px 32px rgba(0,0,0,.1)"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor="#E9ECEF"; e.currentTarget.style.transform="none"; e.currentTarget.style.boxShadow="none"; }}>
            <div style={{ width:64,height:64,background:p.bg,borderRadius:16,display:"flex",alignItems:"center",justifyContent:"center",fontSize:30,margin:"0 auto 16px" }}>
              <i className={`ti ${p.icon}`} style={{ color:p.color }} />
            </div>
            <div style={{ fontFamily:"Sora,sans-serif",fontSize:18,fontWeight:700,marginBottom:8 }}>{p.title}</div>
            <div style={{ fontSize:13,color:"#868E96",lineHeight:1.6,marginBottom:20 }}>{p.desc}</div>
            <button style={{ background:p.color,color:"#fff",border:"none",padding:"11px 24px",borderRadius:10,fontWeight:600,fontSize:14,cursor:"pointer",width:"100%" }}>Open portal</button>
          </div>
        ))}
      </div>
    </div>
  );
}
