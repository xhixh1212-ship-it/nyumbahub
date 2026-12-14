import React from "react";
import { NavLink } from "react-router-dom";

export default function Sidebar({ logo, color = "#0F4C35", sections }) {
  return (
    <div className="sidebar">
      <div style={{ padding: "16px 20px 8px", borderBottom: "1px solid #E9ECEF", marginBottom: 8 }}>
        <div style={{ fontFamily: "Sora,sans-serif", fontSize: 18, fontWeight: 700, color }}>
          {logo || "NyumbaHub"}
        </div>
      </div>
      {sections.map((sec, i) => (
        <div key={i} className="sidebar-section">
          {sec.label && <div className="nav-section">{sec.label}</div>}
          {sec.items.map((item, j) => (
            <NavLink
              key={j}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}
            >
              <i className={`ti ${item.icon}`} style={{ fontSize: 18 }} />
              <span style={{ flex: 1 }}>{item.label}</span>
              {item.badge && (
                <span style={{ background: "#D83434", color: "#fff", fontSize: 10, padding: "1px 6px", borderRadius: 20, fontWeight: 700 }}>
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}
        </div>
      ))}
    </div>
  );
}
