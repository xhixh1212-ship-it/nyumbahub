import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../common/Sidebar";
import Topbar from "../common/Topbar";

const NAV = [
  { label: "Overview", items: [
    { to: "/landlord", end: true, icon: "ti-layout-dashboard", label: "Dashboard" },
    { to: "/landlord/analytics", icon: "ti-chart-bar", label: "Analytics" },
  ]},
  { label: "Properties", items: [
    { to: "/landlord/units", icon: "ti-door", label: "Units & Tenants" },
    { to: "/landlord/leases", icon: "ti-file-description", label: "Leases" },
    { to: "/landlord/vacancies", icon: "ti-home-search", label: "Vacancies" },
  ]},
  { label: "Finance", items: [
    { to: "/landlord/payments", icon: "ti-credit-card", label: "Payments" },
    { to: "/landlord/reminders", icon: "ti-bell", label: "Rent reminders" },
    { to: "/landlord/invoices", icon: "ti-receipt", label: "Invoices" },
    { to: "/landlord/deposits", icon: "ti-lock", label: "Deposits" },
    { to: "/landlord/utilities", icon: "ti-bolt", label: "Utilities" },
    { to: "/landlord/kra", icon: "ti-certificate", label: "KRA / Tax" },
  ]},
  { label: "Operations", items: [
    { to: "/landlord/maintenance", icon: "ti-tools", label: "Maintenance" },
    { to: "/landlord/contractors", icon: "ti-hammer", label: "Contractors" },
    { to: "/landlord/conditions", icon: "ti-camera", label: "Condition reports" },
  ]},
  { label: "Settings", items: [
    { to: "/landlord/integrations", icon: "ti-plug", label: "Integrations" },
    { to: "/landlord/settings", icon: "ti-settings", label: "Settings" },
  ]},
];

export default function LandlordLayout() {
  return (
    <div className="portal">
      <Sidebar sections={NAV} />
      <div className="main">
        <Topbar color="#0F4C35" planLabel="Pro" />
        <div className="content"><Outlet /></div>
      </div>
    </div>
  );
}
