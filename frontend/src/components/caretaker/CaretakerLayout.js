import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../common/Sidebar";
import Topbar from "../common/Topbar";

const NAV = [
  { label: "My Tasks", items: [
    { to: "/caretaker", end: true, icon: "ti-layout-dashboard", label: "Dashboard" },
    { to: "/caretaker/upload", icon: "ti-camera", label: "Condition report" },
    { to: "/caretaker/maintenance", icon: "ti-tools", label: "Maintenance" },
    { to: "/caretaker/viewings", icon: "ti-calendar", label: "Viewings" },
  ]},
];

export default function CaretakerLayout() {
  return (
    <div className="portal">
      <Sidebar sections={NAV} color="#D83434" />
      <div className="main">
        <Topbar color="#D83434" />
        <div className="content"><Outlet /></div>
      </div>
    </div>
  );
}
