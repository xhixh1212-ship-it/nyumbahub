import React from "react";
export default function KpiCard({ label, value, trend, trendDir, icon, color }) {
  return (
    <div className="kpi">
      <div className="kpi-label">{icon && <i className={`ti ${icon}`} />} {label}</div>
      <div className="kpi-value" style={color ? { color } : {}}>{value ?? "—"}</div>
      {trend && <div className={`kpi-trend ${trendDir || ""}`}>{trend}</div>}
    </div>
  );
}
