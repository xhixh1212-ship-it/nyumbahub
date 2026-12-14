import React, { useState } from "react";
import { useGet, usePost } from "../../hooks/useApi";
import Badge from "../../components/common/Badge";

export default function Dispute() {
  const { data: leases } = useGet("my-lease-dispute", "/leases");
  const lease = (leases || [])[0];
  const { data: disputes } = useGet("my-disputes", "/disputes");
  const [form, setForm] = useState({ dispute_type:"deposit_deduction", title:"", description:"" });
  const { mutate: submit, isLoading } = usePost("/disputes", {
    successMsg: "Dispute submitted. Your landlord has 5 working days to respond.",
    invalidate: "my-disputes",
    onSuccess: () => setForm({ dispute_type:"deposit_deduction", title:"", description:"" }),
  });
  const upd = (k,v) => setForm(p => ({...p,[k]:v}));

  return (
    <div>
      <div className="page-header"><div><div className="page-title">Raise a dispute</div><div className="page-sub">Formally contest a charge or landlord action</div></div></div>

      {(disputes || []).length > 0 && (
        <div className="card" style={{ marginBottom:16 }}>
          <div className="card-header"><span className="card-title">Your disputes</span></div>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Title</th><th>Type</th><th>Filed</th><th>Status</th></tr></thead>
              <tbody>{disputes.map(d => (
                <tr key={d.id}>
                  <td>{d.title}</td>
                  <td>{d.dispute_type?.replace(/_/g," ")}</td>
                  <td>{new Date(d.created_at).toLocaleDateString("en-KE")}</td>
                  <td><Badge label={d.status} /></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      )}

      <div className="card" style={{ maxWidth:560 }}>
        <div className="card-body">
          <div className="form-group"><label className="form-label">Dispute type</label>
            <select className="form-input" value={form.dispute_type} onChange={e => upd("dispute_type",e.target.value)}>
              <option value="deposit_deduction">Deposit deduction I disagree with</option>
              <option value="rent_increase">Illegal rent increase</option>
              <option value="maintenance_ignored">Maintenance not addressed</option>
              <option value="uninhabitable">Uninhabitable conditions</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="form-group"><label className="form-label">Title</label>
            <input className="form-input" value={form.title} onChange={e => upd("title",e.target.value)} placeholder="Brief summary of the issue" />
          </div>
          <div className="form-group"><label className="form-label">Describe the issue clearly</label>
            <textarea className="form-input" rows={4} value={form.description} onChange={e => upd("description",e.target.value)}
              placeholder="e.g. My landlord deducted KES 15,000 for wall painting but the marks were there before I moved in..." />
          </div>
          <div className="form-group"><label className="form-label">Upload supporting evidence</label>
            <div className="upload-zone"><i className="ti ti-upload" style={{ fontSize:32,color:"#ADB5BD",display:"block",marginBottom:8 }} /><p style={{ fontSize:13,color:"#868E96" }}>Drag and drop photos or documents</p></div>
          </div>
          <button className="btn btn-primary" style={{ background:"#5B3FBE",width:"100%",justifyContent:"center" }}
            disabled={isLoading || !lease}
            onClick={() => submit({ ...form, lease_id:lease?.id, against_user:lease?.landlord_id })}>
            <i className="ti ti-scale" /> {isLoading ? "Submitting..." : "Submit dispute formally"}
          </button>
          <p style={{ fontSize:12,color:"#868E96",textAlign:"center",marginTop:10 }}>
            Your dispute is logged with a timestamp. Your landlord has 5 working days to respond.
          </p>
        </div>
      </div>
    </div>
  );
}
