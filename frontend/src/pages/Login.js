import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { login, clearError } from "../store/slices/authSlice";
import toast from "react-hot-toast";

export default function Login() {
  const dispatch = useDispatch(); const navigate = useNavigate();
  const { loading, error } = useSelector(s => s.auth);
  const [form, setForm] = useState({ email:"", password:"" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(clearError());
    const res = await dispatch(login(form));
    if (login.fulfilled.match(res)) {
      toast.success("Welcome back!");
      const role = res.payload.user.role;
      const routes = { landlord:"/landlord",agency_admin:"/agency",tenant:"/tenant",caretaker:"/caretaker",superadmin:"/landlord" };
      navigate(routes[role] || "/portal");
    } else { toast.error(res.payload || "Login failed"); }
  };

  return (
    <div style={{ minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"#F8F9FA",padding:20 }}>
      <div style={{ background:"#fff",borderRadius:24,padding:40,width:"100%",maxWidth:420,boxShadow:"0 8px 32px rgba(0,0,0,.1)" }}>
        <div style={{ textAlign:"center",marginBottom:32 }}>
          <div style={{ fontFamily:"Sora,sans-serif",fontSize:24,fontWeight:700,color:"#0F4C35",marginBottom:4 }}>NyumbaHub</div>
          <div style={{ fontSize:14,color:"#868E96" }}>Sign in to your account</div>
        </div>
        {error && <div className="alert alert-danger" style={{ marginBottom:16 }}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email address</label>
            <input className="form-input" type="email" required value={form.email} onChange={e => setForm(p => ({...p,email:e.target.value}))} placeholder="you@example.com" />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" required value={form.password} onChange={e => setForm(p => ({...p,password:e.target.value}))} placeholder="••••••••" />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ width:"100%",justifyContent:"center",padding:"12px",marginTop:8 }}>
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
        <div style={{ textAlign:"center",marginTop:20,fontSize:13,color:"#868E96" }}>
          Don't have an account? <Link to="/register" style={{ color:"#0F4C35",fontWeight:600 }}>Start free trial</Link>
        </div>
        <div style={{ textAlign:"center",marginTop:12,fontSize:13,color:"#868E96" }}>
          <Link to="/" style={{ color:"#868E96" }}>← Back to home</Link>
        </div>
      </div>
    </div>
  );
}
