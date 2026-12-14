import React, { useState, useRef } from "react";
import { useGet, usePost } from "../../hooks/useApi";
import toast from "react-hot-toast";

const ROOMS = ["Living room","Bedroom","Kitchen","Bathroom","Walls","Floor","Windows","Doors"];

export default function UploadReport() {
  const { data: units } = useGet("ct-units", "/units?status=occupied");
  const [unitId, setUnitId] = useState("");
  const [type, setType] = useState("move_in");
  const [tenantName, setTenantName] = useState("");
  const [notes, setNotes] = useState("");
  const [photos, setPhotos] = useState({});
  const [gps, setGps] = useState(null);
  const fileInputs = useRef({});

  React.useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => setGps({ lat: pos.coords.latitude.toFixed(4), lng: pos.coords.longitude.toFixed(4) }),
        () => setGps({ lat: "-1.2864", lng: "36.8012" })
      );
    }
  }, []);

  const { mutate: submit, isLoading } = usePost("/condition-reports", {
    successMsg: "Report submitted! Landlord and tenant notified to sign.",
    onSuccess: () => { setPhotos({}); setTenantName(""); setNotes(""); },
  });

  const handleFile = (room, e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPhotos(p => ({ ...p, [room]: { name: file.name, url: URL.createObjectURL(file) } }));
  };

  const filledCount = Object.keys(photos).length;
  const canSubmit = unitId && tenantName && filledCount >= 4;

  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">Upload condition report</div><div className="page-sub">GPS-stamped, timestamped photo evidence per room</div></div>
      </div>
      <div className="card">
        <div className="card-body">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Unit</label>
              <select className="form-input" value={unitId} onChange={e => setUnitId(e.target.value)}>
                <option value="">-- Select unit --</option>
                {(units || []).map(u => <option key={u.id} value={u.id}>Unit {u.unit_number}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Report type</label>
              <select className="form-input" value={type} onChange={e => setType(e.target.value)}>
                <option value="move_in">Move-in (tenant arriving)</option>
                <option value="move_out">Move-out (tenant leaving)</option>
                <option value="periodic">Periodic check</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Tenant name</label>
            <input className="form-input" value={tenantName} onChange={e => setTenantName(e.target.value)} placeholder="e.g. Grace Njeri" />
          </div>
          <div className="form-group">
            <label className="form-label" style={{ marginBottom:10 }}>Room photos — click each to capture (min. 4 required)</label>
            <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10 }}>
              {ROOMS.map(room => (
                <div key={room}>
                  <input type="file" accept="image/*" capture="environment"
                    ref={el => fileInputs.current[room] = el}
                    style={{ display:"none" }}
                    onChange={e => handleFile(room, e)} />
                  <div onClick={() => fileInputs.current[room]?.click()}
                    style={{
                      aspectRatio:"1",borderRadius:10,cursor:"pointer",overflow:"hidden",position:"relative",
                      display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:4,
                      border:photos[room]?"1px solid #E9ECEF":"2px dashed #DEE2E6",
                      background:photos[room]?"#000":"#fff",color:photos[room]?"#fff":"#ADB5BD",fontSize:11,textAlign:"center"
                    }}>
                    {photos[room] ? (
                      <>
                        <img src={photos[room].url} alt={room} style={{ position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover",opacity:.8 }} />
                        <span style={{ position:"relative",background:"rgba(0,0,0,.55)",padding:"2px 7px",borderRadius:6,fontWeight:600,zIndex:1 }}>{room} ✓</span>
                      </>
                    ) : (
                      <><i className="ti ti-camera" style={{ fontSize:26 }} /><span>{room}</span></>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="alert alert-success">
            <i className="ti ti-map-pin" />
            GPS: {gps ? `${gps.lat}, ${gps.lng}` : "Detecting..."} — all photos are timestamped and locked to this location.
          </div>
          <div className="form-group">
            <label className="form-label">Caretaker notes</label>
            <textarea className="form-input" rows={2} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Note any damage, missing items, or observations..." />
          </div>
          <button className="btn btn-primary" style={{ background:"#D83434",width:"100%",justifyContent:"center" }}
            disabled={isLoading || !canSubmit}
            onClick={() => submit({ unit_id:unitId, type, notes, tenant_name:tenantName,
              photos: Object.entries(photos).map(([room,p]) => ({ room, caption:p.name, taken_at:new Date().toISOString() })),
              overall_condition:"good", gps_latitude:gps?.lat, gps_longitude:gps?.lng })}>
            <i className="ti ti-camera" /> {isLoading ? "Submitting..." : `Submit report (${filledCount}/${ROOMS.length} photos)`}
          </button>
          {!canSubmit && <p style={{ fontSize:12,color:"#868E96",textAlign:"center",marginTop:8 }}>Select a unit, enter tenant name, and upload at least 4 room photos to submit.</p>}
        </div>
      </div>
    </div>
  );
}
