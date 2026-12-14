import React, { useState } from "react";
import { useGet, usePost } from "../../hooks/useApi";
import Modal from "../../components/common/Modal";

export default function Utilities() {
  const [open, setOpen] = useState(false);
  const { data: units } = useGet("ll-units-util", "/units?status=occupied");
  const [unitId, setUnitId] = useState("");
  const { data: readings, isLoading } = useGet(["ll-utils",unitId], `/utilities?unit_id=${unitId}`, { enabled:!!unitId });
  const [form, setForm] = useState({ water_prev:"",water_curr:"",electricity_amount:"",garbage_amount:500 });
  const upd = (k,v) => setForm(p=>({...p,[k]:v}));
  const now = new Date();
  const { mutate: add, isLoading: saving } = usePost("/utilities", { successMsg:"Reading recorded", invalidate:["ll-utils"], onSuccess:()=>setOpen(false) });

  React.useEffect(() => { if (units?.length && !unitId) setUnitId(units[0].id); }, [units]);

  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">Utility billing</div><div className="page-sub">Water, electricity and garbage — per unit, per month</div></div>
        <button className="btn btn-primary" onClick={()=>setOpen(true)}><i className="ti ti-bolt" /> Record reading</button>
      </div>
      <div style={{ marginBottom:16 }}>
        <select className="form-input" style={{ width:240 }} value={unitId} onChange={e=>setUnitId(e.target.value)}>
          {(units||[]).map(u=><option key={u.id} value={u.id}>Unit {u.unit_number}</option>)}
        </select>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Month</th><th>Water (KES)</th><th>Electricity</th><th>Garbage</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>
              {isLoading ? <tr><td colSpan={6} style={{ textAlign:"center",padding:32,color:"#ADB5BD" }}>Loading...</td></tr>
              : (readings||[]).map(r => (
                <tr key={r.id}>
                  <td>{new Date(0,r.period_month-1).toLocaleString("en-KE",{month:"long"})} {r.period_year}</td>
                  <td>{Number(r.water_amount).toLocaleString()}</td>
                  <td>{Number(r.electricity_amount).toLocaleString()}</td>
                  <td>{Number(r.garbage_amount).toLocaleString()}</td>
                  <td style={{ fontWeight:600 }}>KES {Number(r.total_amount).toLocaleString()}</td>
                  <td><span className={`badge ${r.invoiced?"badge-green":"badge-amber"}`}>{r.invoiced?"Invoiced":"Pending"}</span></td>
                </tr>
              ))}
              {!isLoading&&!readings?.length&&<tr><td colSpan={6} style={{ textAlign:"center",color:"#ADB5BD",padding:32 }}>No readings yet for this unit</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
      <Modal open={open} onClose={()=>setOpen(false)} title="Record utility reading"
        footer={<><button className="btn btn-secondary" onClick={()=>setOpen(false)}>Cancel</button><button className="btn btn-primary" disabled={saving} onClick={()=>add({ unit_id:unitId, reading_date:new Date().toISOString().slice(0,10), period_month:now.getMonth()+1, period_year:now.getFullYear(), ...form })}>{saving?"Saving...":"Save reading"}</button></>}>
        <div className="form-row">
          <div className="form-group"><label className="form-label">Previous water reading</label><input className="form-input" type="number" value={form.water_prev} onChange={e=>upd("water_prev",e.target.value)} /></div>
          <div className="form-group"><label className="form-label">Current water reading</label><input className="form-input" type="number" value={form.water_curr} onChange={e=>upd("water_curr",e.target.value)} /></div>
        </div>
        <div className="form-row">
          <div className="form-group"><label className="form-label">Electricity (KES)</label><input className="form-input" type="number" value={form.electricity_amount} onChange={e=>upd("electricity_amount",e.target.value)} /></div>
          <div className="form-group"><label className="form-label">Garbage (KES)</label><input className="form-input" type="number" value={form.garbage_amount} onChange={e=>upd("garbage_amount",e.target.value)} /></div>
        </div>
      </Modal>
    </div>
  );
}
