import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../common/Sidebar";
import Topbar from "../common/Topbar";

const NAV = [
  { label: "My Home", items: [
    { to: "/tenant", end: true, icon: "ti-layout-dashboard", label: "Overview" },
    { to: "/tenant/pay", icon: "ti-credit-card", label: "Pay rent" },
    { to: "/tenant/history", icon: "ti-receipt", label: "Payment history" },
  ]},
  { label: "My Tenancy", items: [
    { to: "/tenant/lease", icon: "ti-file-description", label: "My lease" },
    { to: "/tenant/maintenance", icon: "ti-tools", label: "Maintenance" },
    { to: "/tenant/deposit", icon: "ti-lock", label: "My deposit" },
    { to: "/tenant/utilities", icon: "ti-bolt", label: "Utilities" },
  ]},
  { label: "My Profile", items: [
    { to: "/tenant/passport", icon: "ti-certificate", label: "Rental passport" },
    { to: "/tenant/dispute", icon: "ti-scale", label: "Raise dispute" },
  ]},
];

export default function TenantLayout() {
  return (
    <div className="portal">
      <Sidebar sections={NAV} color="#5B3FBE" />
      <div className="main">
        <Topbar color="#5B3FBE" />
        <div className="content"><Outlet /></div>
      </div>
    </div>
  );
}
