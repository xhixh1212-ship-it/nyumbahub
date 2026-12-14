import React from "react";
const map = { paid:"green",completed:"green",active:"green",filed:"green",
  overdue:"red",failed:"red",urgent:"red",open:"red",
  pending:"amber","in_progress":"amber",processing:"amber",assigned:"amber",
  draft:"gray",cancelled:"gray",vacant:"gray","free_trial":"gray",
  info:"blue",pro:"blue","bank_transfer":"blue",
  mpesa:"green",airtel_money:"amber",card:"purple" };
export default function Badge({ label, type }) {
  const cls = type || map[label?.toLowerCase?.().replace(" ","_")] || "gray";
  return <span className={`badge badge-${cls}`}>{label}</span>;
}
