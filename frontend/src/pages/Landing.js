import React from "react";
import { useNavigate } from "react-router-dom";

export default function Landing() {
  const navigate = useNavigate();
  return (
    <div style={{ fontFamily: "Inter,sans-serif", background: "#fff" }}>
      {/* NAV */}
      <nav style={{ display:"flex",alignItems:"center",justifyContent:"space-between",padding:"16px 48px",borderBottom:"1px solid #E9ECEF",position:"sticky",top:0,background:"rgba(255,255,255,.96)",backdropFilter:"blur(8px)",zIndex:100 }}>
        <div style={{ fontFamily:"Sora,sans-serif",fontSize:22,fontWeight:700,color:"#0F4C35",display:"flex",alignItems:"center",gap:10 }}>
          <div style={{ width:36,height:36,background:"#0F4C35",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff" }}><i className="ti ti-home-2" /></div>
          NyumbaHub
        </div>
        <div style={{ display:"flex",alignItems:"center",gap:24 }}>
          {["Features","Pricing"].map(l => <a key={l} style={{ color:"#495057",fontSize:14,fontWeight:500,cursor:"pointer",textDecoration:"none" }}>{l}</a>)}
          <a onClick={() => navigate("/vacancies")} style={{ color:"#495057",fontSize:14,fontWeight:500,cursor:"pointer" }}>Find a house</a>
          <button onClick={() => navigate("/register")} style={{ background:"#0F4C35",color:"#fff",border:"none",padding:"9px 20px",borderRadius:10,fontWeight:600,cursor:"pointer" }}>Start free</button>
          <button onClick={() => navigate("/login")} style={{ background:"#fff",color:"#212529",border:"1.5px solid #DEE2E6",padding:"9px 20px",borderRadius:10,fontWeight:600,cursor:"pointer" }}>Sign in</button>
        </div>
      </nav>

      {/* HERO */}
      <div style={{ padding:"80px 48px 60px",display:"grid",gridTemplateColumns:"1fr 1fr",gap:60,maxWidth:1200,margin:"0 auto",alignItems:"center" }}>
        <div>
          <div style={{ display:"inline-flex",alignItems:"center",gap:6,background:"#E8F5EE",color:"#0F4C35",padding:"6px 14px",borderRadius:20,fontSize:12,fontWeight:600,marginBottom:20 }}>
            <i className="ti ti-map-pin" /> Built for Kenya's rental market
          </div>
          <h1 style={{ fontFamily:"Sora,sans-serif",fontSize:46,fontWeight:700,lineHeight:1.15,marginBottom:20 }}>
            Manage every<br />rental. <span style={{ color:"#0F4C35" }}>Effortlessly.</span>
          </h1>
          <p style={{ fontSize:17,color:"#868E96",lineHeight:1.7,marginBottom:32 }}>
            Kenya's most comprehensive property management platform — M-Pesa to KRA, vacancies to deposits, landlords to tenants, all in one place.
          </p>
          <div style={{ display:"flex",gap:12 }}>
            <button onClick={() => navigate("/register")} className="btn btn-primary" style={{ fontSize:15,padding:"13px 28px" }}>
              <i className="ti ti-player-play" /> Start free
            </button>
            <button onClick={() => navigate("/vacancies")} className="btn btn-secondary" style={{ fontSize:15,padding:"13px 28px" }}>
              <i className="ti ti-home-search" /> Browse vacancies
            </button>
          </div>
          <div style={{ display:"flex",gap:32,marginTop:36 }}>
            {[["8.5M+","Kenyans in rentals"],["5","Payment methods"],["KES 0","to get started"]].map(([n,l]) => (
              <div key={l}><div style={{ fontFamily:"Sora,sans-serif",fontSize:26,fontWeight:700,color:"#0F4C35" }}>{n}</div><div style={{ fontSize:12,color:"#ADB5BD",marginTop:2 }}>{l}</div></div>
            ))}
          </div>
        </div>
        <div style={{ background:"linear-gradient(135deg,#0F4C35,#1D7A52)",borderRadius:24,padding:28,color:"#fff" }}>
          <div style={{ background:"rgba(255,255,255,.12)",borderRadius:10,padding:16,marginBottom:12 }}>
            <div style={{ fontSize:11,opacity:.7,marginBottom:10,textTransform:"uppercase",letterSpacing:.5 }}>Dashboard — June 2025</div>
            <div style={{ display:"flex",gap:8 }}>
              {[["94%","Occupancy"],["KES 847K","Collected"],["3","Open tickets"]].map(([v,l]) => (
                <div key={l} style={{ background:"rgba(255,255,255,.15)",borderRadius:6,padding:"10px 14px",flex:1 }}>
                  <div style={{ fontSize:18,fontWeight:700,fontFamily:"Sora,sans-serif" }}>{v}</div>
                  <div style={{ fontSize:10,opacity:.7,marginTop:2 }}>{l}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ background:"rgba(255,255,255,.12)",borderRadius:10,padding:16 }}>
            <div style={{ fontSize:11,opacity:.7,marginBottom:10,textTransform:"uppercase" }}>Today's payments</div>
            {[["4B","Grace Njeri","M-Pesa ✓",true],["7A","Samuel Otieno","Bank ✓",true],["2C","Peter Kamau","Due today",false]].map(([u,n,s,ok]) => (
              <div key={u} style={{ display:"flex",alignItems:"center",gap:10,background:"rgba(255,255,255,.1)",borderRadius:6,padding:"10px 12px",marginBottom:6,fontSize:12 }}>
                <span style={{ fontWeight:600 }}>Apt {u}</span><span>·</span><span>{n}</span>
                <span style={{ marginLeft:"auto",background:ok?"rgba(52,211,153,.3)":"rgba(255,255,255,.2)",padding:"2px 8px",borderRadius:20,fontSize:10 }}>{s}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* PORTAL CARDS */}
      <div style={{ background:"#F8F9FA",padding:"64px 48px" }}>
        <div style={{ textAlign:"center",marginBottom:48 }}>
          <div style={{ fontSize:12,fontWeight:700,color:"#0F4C35",textTransform:"uppercase",letterSpacing:1,marginBottom:12 }}>Who uses NyumbaHub</div>
          <h2 style={{ fontFamily:"Sora,sans-serif",fontSize:32,fontWeight:700,marginBottom:8 }}>One platform. Every role.</h2>
        </div>
        <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:20,maxWidth:1100,margin:"0 auto" }}>
          {[
            {title:"Landlord",icon:"ti-home-2",color:"#0F4C35",bg:"#E8F5EE",desc:"Collect rent, manage units, track maintenance and file KRA returns.",to:"/login"},
            {title:"Agency",icon:"ti-building",color:"#1A6BB5",bg:"#E6F1FA",desc:"Manage multiple landlords with white-label reports and isolated data.",to:"/login"},
            {title:"Tenant",icon:"ti-user",color:"#5B3FBE",bg:"#EEE9FB",desc:"Pay rent, track your lease, raise issues and build your rental passport.",to:"/login"},
            {title:"Caretaker",icon:"ti-camera",color:"#D83434",bg:"#FDEAEA",desc:"Upload condition photos, manage maintenance and schedule viewings.",to:"/login"},
          ].map(p => (
            <div key={p.title} onClick={() => navigate(p.to)} style={{ background:"#fff",borderRadius:16,border:"2px solid #E9ECEF",padding:"32px 24px",textAlign:"center",cursor:"pointer",transition:"all .2s" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor=p.color; e.currentTarget.style.transform="translateY(-2px)"; e.currentTarget.style.boxShadow="0 8px 32px rgba(0,0,0,.12)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor="#E9ECEF"; e.currentTarget.style.transform="none"; e.currentTarget.style.boxShadow="none"; }}>
              <div style={{ width:64,height:64,background:p.bg,borderRadius:16,display:"flex",alignItems:"center",justifyContent:"center",fontSize:30,margin:"0 auto 16px" }}>
                <i className={`ti ${p.icon}`} style={{ color:p.color }} />
              </div>
              <div style={{ fontFamily:"Sora,sans-serif",fontSize:18,fontWeight:700,marginBottom:8 }}>{p.title}</div>
              <div style={{ fontSize:13,color:"#868E96",lineHeight:1.6,marginBottom:20 }}>{p.desc}</div>
              <button style={{ background:p.color,color:"#fff",border:"none",padding:"11px 24px",borderRadius:10,fontWeight:600,fontSize:14,cursor:"pointer",width:"100%" }}>Enter portal</button>
            </div>
          ))}
        </div>
      </div>

      {/* FOOTER CTA */}
      <div style={{ background:"#0F4C35",padding:"64px 48px",textAlign:"center",color:"#fff" }}>
        <h2 style={{ fontFamily:"Sora,sans-serif",fontSize:32,fontWeight:700,marginBottom:12 }}>Kenya's rental market, finally organised.</h2>
        <p style={{ fontSize:16,opacity:.8,marginBottom:28 }}>Join landlords and agencies managing smarter with NyumbaHub.</p>
        <button onClick={() => navigate("/register")} style={{ background:"#fff",color:"#212529",border:"none",padding:"13px 32px",borderRadius:10,fontWeight:700,fontSize:15,cursor:"pointer" }}>
          Start your free trial →
        </button>
      </div>
    </div>
  );
}
