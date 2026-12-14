import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../common/Sidebar";
import Topbar from "../common/Topbar";

const NAV = [
  { label: "Agency", items: [
    { to: "/agency", end: true, icon: "ti-layout-dashboard", label: "Dashboard" },
    { to: "/agency/landlords", icon: "ti-users", label: "Landlords" },
  ]},
  { label: "Portfolio", items: [
    { to: "/agency/units", icon: "ti-building", label: "All units" },
    { to: "/agency/tenants", icon: "ti-user", label: "All tenants" },
    { to: "/agency/vacancies", icon: "ti-home-search", label: "Vacancies" },
  ]},
  { label: "Finance", items: [
    { to: "/agency/collections", icon: "ti-cash", label: "Collections" },
    { to: "/agency/reports", icon: "ti-chart-bar", label: "Branded reports" },
  ]},
  { label: "Operations", items: [
    { to: "/agency/maintenance", icon: "ti-tools", label: "Maintenance" },
    { to: "/agency/disputes", icon: "ti-scale", label: "Disputes" },
  ]},
];

export default function AgencyLayout() {
  return (
    <div className="portal">
      <Sidebar sections={NAV} color="#1A6BB5" />
      <div className="main">
        <Topbar color="#1A6BB5" planLabel="Agency" />
        <div className="content"><Outlet /></div>
      </div>
    </div>
  );
}
