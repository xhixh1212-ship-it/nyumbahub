import React, { useState } from "react";
import { useGet, usePost } from "../../hooks/useApi";
import Badge from "../../components/common/Badge";
import Modal from "../../components/common/Modal";

export default function Maintenance() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ unit_id:"",title:"",description:"",category:"plumbing",priority:"medium" });
  const { data: items, isLoading } = useGet("maintenance", "/maintenance");
  const { mutate: create } = usePost("/maintenance", { successMsg:"Request created", invalidate:"maintenance", onSuccess:() => setOpen(false) });

  const steps = ["open","assigned","in_progress","fixed","closed"];
  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">Maintenance</div><div className="page-sub">{items?.length || 0} open tickets</div></div>
        <button className="btn btn-primary" onClick={() => setOpen(true)}><i className="ti ti-plus" /> Log request</button>
      </div>

      {isLoading ? <p style={{ color:"#ADB5BD" }}>Loading...</p> :
      (items || []).map(item => (
        <div key={item.id} className="card" style={{ marginBottom:12,padding:"16px 20px" }}>
          <div style={{ display:"flex",alignItems:"center",gap:12,marginBottom:10 }}>
            <div style={{ width:36,height:36,borderRadius:"50%",background:"#FDEAEA",display:"flex",alignItems:"center",justifyContent:"center" }}>
              <i className="ti ti-tools" style={{ color:"#D83434" }} />
            </div>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:600,fontSize:14 }}>{item.title} — Unit {item.unit_number}</div>
              <div style={{ fontSize:12,color:"#868E96" }}>Reported by {item.reported_by_name} · {new Date(item.created_at).toLocaleDateString("en-KE")}</div>
            </div>
            <Badge label={item.priority} />
            <Badge label={item.status} />
          </div>
          <div style={{ fontSize:13,color:"#495057",marginBottom:12 }}>{item.description}</div>
          <div style={{ display:"flex",alignItems:"center",gap:8 }}>
            {steps.map((s, i) => (
              <React.Fragment key={s}>
                <div className={`step-dot ${item.status===s?"active":steps.indexOf(item.status)>i?"done":"pending"}`}>
                  {steps.indexOf(item.status) > i ? <i className="ti ti-check" style={{ fontSize:10 }} /> : i+1}
                </div>
                {i < steps.length-1 && <div className={`step-line ${steps.indexOf(item.status) > i ? "done":""}`} />}
              </React.Fragment>
            ))}
          </div>
        </div>
      ))}

      <Modal open={open} onClose={() => setOpen(false)} title="Log maintenance request"
        footer={<><button className="btn btn-secondary" onClick={() => setOpen(false)}>Cancel</button><button className="btn btn-primary" onClick={() => create(form)}>Submit</button></>}>
        <div className="form-group"><label className="form-label">Unit ID</label><input className="form-input" value={form.unit_id} onChange={e => setForm(p=>({...p,unit_id:e.target.value}))} placeholder="Unit UUID" /></div>
        <div className="form-group"><label className="form-label">Title</label><input className="form-input" value={form.title} onChange={e => setForm(p=>({...p,title:e.target.value}))} /></div>
        <div className="form-group"><label className="form-label">Description</label><textarea className="form-input" rows={3} value={form.description} onChange={e => setForm(p=>({...p,description:e.target.value}))} /></div>
        <div className="form-row">
          <div className="form-group"><label className="form-label">Category</label>
            <select className="form-input" value={form.category} onChange={e => setForm(p=>({...p,category:e.target.value}))}>
              {["plumbing","electrical","structural","pest_control","painting","cleaning","other"].map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group"><label className="form-label">Priority</label>
            <select className="form-input" value={form.priority} onChange={e => setForm(p=>({...p,priority:e.target.value}))}>
              {["urgent","high","medium","low"].map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
      </Modal>
    </div>
  );
}
