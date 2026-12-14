import React from "react";
export default function Table({ columns, data, loading, emptyMsg = "No data found" }) {
  if (loading) return <div style={{ padding: 40, textAlign: "center", color: "#ADB5BD" }}>Loading...</div>;
  if (!data?.length) return <div style={{ padding: 40, textAlign: "center", color: "#ADB5BD" }}>{emptyMsg}</div>;
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead><tr>{columns.map((c, i) => <th key={i}>{c.header}</th>)}</tr></thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={row.id || i}>
              {columns.map((c, j) => <td key={j}>{c.render ? c.render(row) : row[c.key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
