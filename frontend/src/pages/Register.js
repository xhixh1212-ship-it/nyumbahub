import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../utils/api";
import toast from "react-hot-toast";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ first_name:"",last_name:"",email:"",phone:"",password:"",role:"landlord" });
  const [loading, setLoading] = useState(false);
  const upd = (k, v) => setForm(p => ({...p,[k]:v}));

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      const { data } = await api.post("/auth/register", form);
      localStorage.setItem("nh_token", data.token);
      localStorage.setItem("nh_refresh", data.refresh);
      toast.success("Account created! Welcome to NyumbaHub.");
      const routes = { landlord:"/landlord",agency_admin:"/agency",tenant:"/tenant",caretaker:"/caretaker" };
      navigate(routes[form.role] || "/portal");
    } catch (err) { toast.error(err.response?.data?.error || "Registration failed"); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"#F8F9FA",padding:20 }}>
      <div style={{ background:"#fff",borderRadius:24,padding:40,width:"100%",maxWidth:480,boxShadow:"0 8px 32px rgba(0,0,0,.1)" }}>
        <div style={{ textAlign:"center",marginBottom:24 }}>
          <div style={{ fontFamily:"Sora,sans-serif",fontSize:24,fontWeight:700,color:"#0F4C35" }}>NyumbaHub</div>
          <div style={{ fontSize:14,color:"#868E96",marginTop:4 }}>Create your account — 14 days free</div>
        </div>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom:16 }}>
            <label className="form-label">I am a</label>
            <div style={{ display:"flex",gap:8 }}>
              {[["landlord","Landlord"],["agency_admin","Agency"],["tenant","Tenant"],["caretaker","Caretaker"]].map(([v,l]) => (
                <button key={v} type="button" onClick={() => upd("role",v)}
                  style={{ flex:1,padding:"8px 4px",border:`2px solid ${form.role===v?"#0F4C35":"#DEE2E6"}`,borderRadius:8,background:form.role===v?"#E8F5EE":"#fff",color:form.role===v?"#0F4C35":"#495057",fontWeight:600,cursor:"pointer",fontSize:12 }}>
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">First name</label><input className="form-input" required value={form.first_name} onChange={e => upd("first_name",e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Last name</label><input className="form-input" required value={form.last_name} onChange={e => upd("last_name",e.target.value)} /></div>
          </div>
          <div className="form-group"><label className="form-label">Email</label><input className="form-input" type="email" required value={form.email} onChange={e => upd("email",e.target.value)} /></div>
          <div className="form-group"><label className="form-label">Phone</label><input className="form-input" type="tel" value={form.phone} onChange={e => upd("phone",e.target.value)} placeholder="07XX XXX XXX" /></div>
          <div className="form-group"><label className="form-label">Password</label><input className="form-input" type="password" required minLength={8} value={form.password} onChange={e => upd("password",e.target.value)} placeholder="At least 8 characters" /></div>
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ width:"100%",justifyContent:"center",padding:"12px",marginTop:8 }}>
            {loading ? "Creating account..." : "Create account — free"}
          </button>
        </form>
        <div style={{ textAlign:"center",marginTop:16,fontSize:13,color:"#868E96" }}>
          Already have an account? <Link to="/login" style={{ color:"#0F4C35",fontWeight:600 }}>Sign in</Link>
        </div>
      </div>
    </div>
  );
}
