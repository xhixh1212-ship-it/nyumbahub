import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout } from "../../store/slices/authSlice";

export default function Topbar({ color = "#0F4C35", planLabel }) {
  const { user } = useSelector((s) => s.auth);
  const dispatch = useDispatch(); const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const handleLogout = async () => { await dispatch(logout()); navigate("/login"); };
  const initials = user ? `${user.first_name?.[0]}${user.last_name?.[0]}` : "?";
  return (
    <div className="topbar" style={{ background: color }}>
      <div style={{ fontFamily: "Sora,sans-serif", fontSize: 18, fontWeight: 700, color: "#fff", display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 32, height: 32, background: "rgba(255,255,255,.2)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <i className="ti ti-home-2" />
        </div>
        NyumbaHub
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        {planLabel && (
          <span style={{ background: "#F4A623", color: "#212529", padding: "4px 10px", borderRadius: 8, fontSize: 12, fontWeight: 700 }}>
            {planLabel}
          </span>
        )}
        <span style={{ color: "#fff", fontSize: 13, opacity: .85 }}>
          {user?.first_name} {user?.last_name}
        </span>
        <div style={{ position: "relative" }}>
          <div onClick={() => setOpen(!open)} style={{ width: 34, height: 34, borderRadius: "50%", background: "rgba(255,255,255,.25)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 13, color: "#fff", cursor: "pointer" }}>
            {initials}
          </div>
          {open && (
            <div style={{ position: "absolute", top: 42, right: 0, background: "#fff", borderRadius: 10, boxShadow: "0 8px 32px rgba(0,0,0,.14)", border: "1px solid #E9ECEF", minWidth: 180, zIndex: 200 }}>
              <div style={{ padding: "12px 16px", borderBottom: "1px solid #E9ECEF", fontSize: 13, fontWeight: 600 }}>{user?.email}</div>
              <div onClick={() => { navigate("/portal"); setOpen(false); }} style={{ padding: "10px 16px", fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}><i className="ti ti-switch-horizontal" />Switch portal</div>
              <div onClick={handleLogout} style={{ padding: "10px 16px", fontSize: 13, cursor: "pointer", color: "#D83434", display: "flex", alignItems: "center", gap: 8 }}><i className="ti ti-logout" />Sign out</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
