import React, { useState } from "react";
import { useGet, usePost } from "../../hooks/useApi";
import Modal from "../../components/common/Modal";
import Badge from "../../components/common/Badge";

export default function Maintenance() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ unit_id:"", title:"", description:"", category:"plumbing", priority:"medium" });
  const { data: leases } = useGet("my-leases-for-maint", "/leases");
  const lease = (leases || [])[0];
  const { data: items, isLoading } = useGet("my-maintenance-list", "/maintenance");
  const { mutate: create, isLoading: submitting } = usePost("/maintenance", {
    successMsg: "Request submitted! Your landlord has been notified.",
    invalidate: "my-maintenance-list",
    onSuccess: () => setOpen(false),
  });

  const upd = (k,v) => setForm(p => ({...p,[k]:v}));
  const submit = () => create({ ...form, unit_id: lease?.unit_id });

  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">Maintenance</div><div className="page-sub">Report issues — track progress in real time</div></div>
        <button className="btn btn-primary" style={{ background:"#5B3FBE" }} onClick={() => setOpen(true)}><i className="ti ti-plus" /> Report issue</button>
      </div>

      {isLoading ? <p style={{ color:"#ADB5BD" }}>Loading...</p> : (items || []).length ? (items||[]).map(item => (
        <div key={item.id} className="card" style={{ marginBottom:12,padding:16 }}>
          <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:8 }}>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:600,fontSize:14 }}>{item.title}</div>
              <div style={{ fontSize:12,color:"#868E96" }}>Reported {new Date(item.created_at).toLocaleDateString("en-KE")}</div>
            </div>
            <Badge label={item.priority} /><Badge label={item.status} />
          </div>
          <div style={{ fontSize:13,color:"#495057" }}>{item.description}</div>
        </div>
      )) : (
        <div className="card"><div className="card-body" style={{ textAlign:"center",padding:40 }}>
          <i className="ti ti-check" style={{ fontSize:40,color:"#0F4C35",display:"block",marginBottom:10 }} />
          <p style={{ color:"#868E96" }}>No open maintenance issues.<br/>Your home is in good order!</p>
        </div></div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Report a maintenance issue" subtitle="Your landlord and caretaker will be notified immediately"
        footer={<><button className="btn btn-secondary" onClick={() => setOpen(false)}>Cancel</button><button className="btn btn-primary" style={{ background:"#5B3FBE" }} disabled={submitting} onClick={submit}>{submitting?"Submitting...":"Submit request"}</button></>}>
        <div className="form-group"><label className="form-label">Issue type</label>
          <select className="form-input" value={form.category} onChange={e => upd("category",e.target.value)}>
            {["plumbing","electrical","structural","pest_control","security","other"].map(c => <option key={c} value={c}>{c.replace("_"," ")}</option>)}
          </select>
        </div>
        <div className="form-group"><label className="form-label">Title</label><input className="form-input" value={form.title} onChange={e => upd("title",e.target.value)} placeholder="e.g. Kitchen sink leaking" /></div>
        <div className="form-group"><label className="form-label">Description</label><textarea className="form-input" rows={3} value={form.description} onChange={e => upd("description",e.target.value)} placeholder="Describe the issue clearly..." /></div>
        <div className="form-group"><label className="form-label">Priority</label>
          <select className="form-input" value={form.priority} onChange={e => upd("priority",e.target.value)}>
            <option value="urgent">🔴 Urgent — safety risk</option>
            <option value="high">🟡 High — affects daily use</option>
            <option value="low">🟢 Low — can wait a few days</option>
          </select>
        </div>
        <div className="form-group"><label className="form-label">Photos (optional)</label>
          <div className="upload-zone"><i className="ti ti-upload" style={{ fontSize:32,color:"#ADB5BD",display:"block",marginBottom:8 }} /><p style={{ fontSize:13,color:"#868E96" }}>Click to upload photos</p></div>
        </div>
      </Modal>
    </div>
  );
}
