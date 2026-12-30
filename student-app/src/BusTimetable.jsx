import { useCallback, useEffect, useMemo, useState } from 'react';

const API = '';

const SEMESTERS = ['Semester 1', 'Semester 2', 'Summer Semester'];

// English labels for the stops in the existing GJU timetable import.
// The database IDs, times and GPS tracking are not changed.
const ENGLISH_STOPS = {
  'الاستشارات': 'Istisharat',
  'مستشفى الإسراء': 'Al Isra Hospital',
  'كازية توتال (شارع الجامعة)': 'Total Gas Station (University St.)',
  'مقابل مستشفى ابن الهيثم (جسر المشاة)': 'Opposite Ibn Al-Haytham Hospital (Pedestrian Bridge)',
  'دوار الواحة (حبيبة)': 'Al Waha Circle (Habibah)',
  'دوار الكيلو (جسر المشاة)': 'Kilo Circle (Pedestrian Bridge)',
  'دوار السابع (السيفوي)': '7th Circle (Safeway)',
  'كازية جولف (السابع)': 'Golf Gas Station (7th Circle)',
  'كازية المناصير (جسر المشاة)': 'Manaseer Gas Station (Pedestrian Bridge)',
  'مسجد أبو نصير الكبير': 'Abu Nseir Grand Mosque',
  'دوار الأميرة بسمة': 'Princess Basma Circle',
  'صويلح (مجمع الشعب)': 'Sweileh (Al Shaab Complex)',
  'صويلح (شركة الكهرباء)': 'Sweileh (Electricity Company)',
  'دوار خلدا': 'Khalda Circle',
  'حدائق الحسين (جسر المشاة)': 'Al Hussein Parks (Pedestrian Bridge)',
  'دوار الشعب': 'Al Shaab Circle',
  'مقابل شركة زين (جسر المشاة)': 'Opposite Zain (Pedestrian Bridge)',
  'البنك التجاري (جسر المشاة)': 'Commercial Bank (Pedestrian Bridge)',
  'عريفة مول': 'Arifa Mall',
  'كازية GO (مجمع الشمال)': 'GO Gas Station (North Bus Station)',
  'دوار المدينة الرياضية (بعد السيفوي)': 'Sports City Circle (After Safeway)',
  'الداخلية (مجمع بنك الإسكان)': 'Interior Circle (Housing Bank Complex)',
  'الدوار الرابع': '4th Circle',
  'دوار عبدون': 'Abdoun Circle',
  'تاج مول': 'Taj Mall',
  'كوزمو عبدون': 'Cozmo Abdoun',
  'مرج الحمام (دوار البرنديني)': 'Marj Al Hamam (Al Barandini Circle)',
  'مرج الحمام (إشارة المكتبة)': 'Marj Al Hamam (Library Traffic Light)',
  'محمص الشعب (طريق المطار)': 'Al Shaab Roastery (Airport Road)',
  'مثلث جامعة البلقاء': 'Al Balqa University Junction',
  'جسر وادي حادي': 'Wadi Hadi Bridge',
  'جسر المغاريب': 'Al Maghareeb Bridge',
  'جسر الدباس': 'Al Dabbas Bridge',
  'مثلث المدينة الرياضية': 'Sports City Junction',
  'مجمع المناصير': 'Manaseer Complex',
  'إشارة الدفاع المدني': 'Civil Defense Traffic Light',
  'جسر الدبابنة': 'Al Dababneh Bridge',
  'إشارة عين الباشا': 'Ain Al Basha Traffic Light',
  'دوار أم النعاج': 'Um Al Naaj Circle',
  'دوار الكمالية': 'Al Kamaliyah Circle',
  'إشارة مدخل سحاب': 'Sahab Entrance Traffic Light',
  'صيدلية تال (قبل جسر مرسيدس)': 'Tal Pharmacy (Before Mercedes Bridge)',
  'البنك الإسلامي (جسر أبو علندا)': 'Islamic Bank (Abu Alanda Bridge)',
  'دوار الجمرك': 'Customs Circle',
  'دوار الحويان': 'Al Hwayan Circle',
  'إشارة أبو زغلة': 'Abu Zaghleh Traffic Light',
  'إشارة الحفاظ': 'Al Haffaz Traffic Light',
  'تقاطع الإرسال': 'Al Irsal Intersection',
  'إشارة حي الصحابة': 'Al Sahaba District Traffic Light',
  'دوار قرقش': 'Qarqash Circle',
  'دوار الياسمين': 'Al Yasmeen Circle'
};

const englishStop = (name) => ENGLISH_STOPS[name] || name;
const displayTime = (value) => {
  if (!value) return '—';
  const [hour, minute] = String(value).split(':').map(Number);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return String(value);
  return `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${hour >= 12 ? 'PM' : 'AM'}`;
};
const semesterName = (value) => {
  const text = String(value || '').trim();
  if (/summer/i.test(text)) return 'Summer Semester';
  if (/semester\s*1/i.test(text)) return 'Semester 1';
  if (/semester\s*2/i.test(text)) return 'Semester 2';
  return text || 'Other Schedule';
};
const groupKey = (entry) => JSON.stringify([entry.service_days, entry.run_label]);

const css = `
  .ct-wrap {background:#fff;border:1px solid #dfe7ee;border-radius:18px;padding:18px;color:#193b57;margin:14px 0;font:inherit}
  .ct-wrap * {box-sizing:border-box}
  .ct-top {display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:12px}
  .ct-top h2 {margin:0;font-size:19px;color:#193b57}
  .ct-sub {font-size:12px;color:#718497;margin:4px 0 0}
  .ct-filters {display:grid;grid-template-columns:2fr 1.2fr;gap:10px;margin:12px 0 10px}
  .ct-semesters {display:flex;gap:8px;flex-wrap:wrap;margin:4px 0 14px}
  .ct-semester {border:1px solid #dbe6ee;color:#466079;background:#f7fafc;border-radius:9px;padding:9px 14px;font:inherit;font-size:12px;font-weight:750;cursor:pointer}
  .ct-semester.active {background:#e6f4fc;border-color:#3386b7;color:#155b87}
  .ct-field {display:grid;gap:5px;font-size:12px;color:#4e6475;font-weight:700}
  .ct-field input,.ct-field select {width:100%;min-width:0;border:1px solid #d9e4ec;border-radius:9px;padding:9px 10px;background:#fff;color:#193b57;font:inherit;font-size:13px;height:39px}
  .ct-tabs {display:flex;gap:7px;overflow-x:auto;padding:2px 0 11px}
  .ct-tab {flex-shrink:0;border:1px solid #dbe6ee;color:#466079;background:#f7fafc;border-radius:9px;padding:8px 12px;font:inherit;font-size:12px;font-weight:700;cursor:pointer}
  .ct-tab.active {background:#e6f4fc;border-color:#3386b7;color:#155b87}
  .ct-table {width:100%;border-collapse:collapse;font-size:13px;table-layout:fixed}
  .ct-table th {color:#718397;font-size:11px;font-weight:700;text-align:left;background:#f5f8fb;padding:10px 12px}
  .ct-table td {padding:9px 12px;border-bottom:1px solid #edf1f5;vertical-align:middle}
  .ct-table tr:last-child td {border-bottom:0}
  .ct-num {color:#8a9cac;font-weight:700;margin-right:9px}
  .ct-time {white-space:nowrap;font-weight:750;color:#193b57}
  .ct-updated {background:#e6f7ed;color:#16744f;border-radius:6px;padding:2px 6px;font-size:10px;font-weight:750;margin-left:6px}
  .ct-old {display:block;color:#9aa4af;text-decoration:line-through;font-size:11px;margin-top:3px}
  .ct-note {display:block;color:#667f92;font-size:11px;margin-top:3px}
  .ct-btn {border:0;border-radius:8px;padding:9px 12px;background:#176e9d;color:white;cursor:pointer;font:inherit;font-size:12px;font-weight:700}
  .ct-btn:disabled {opacity:.5;cursor:not-allowed}
  .ct-btn.alt {background:#edf5fa;color:#176e9d}
  .ct-btn.small {padding:6px 9px;font-size:11px}
  .ct-driver {margin-top:14px;border-top:1px solid #e3ebf1;padding-top:12px}
  .ct-driver-head {display:flex;justify-content:space-between;align-items:center;gap:8px}
  .ct-driver-head strong {font-size:13px}
  .ct-form {background:#f7fafc;border:1px solid #e2ebf1;border-radius:12px;padding:12px;margin-top:10px}
  .ct-form h3 {font-size:14px;margin:0 0 10px}
  .ct-grid {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
  .ct-actions {display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
  .ct-empty {background:#f5f8fb;border-radius:10px;text-align:center;color:#73879a;padding:21px;font-size:13px}
  .ct-alert {margin-top:10px;padding:10px;border-radius:8px;background:#edf7fd;color:#1c638f;font-size:12px}
  .ct-alert.error {background:#fff0ec;color:#a63f30}
  @media(max-width:700px) {.ct-wrap{padding:13px}.ct-filters{grid-template-columns:1fr 1fr}.ct-filters .ct-field:first-child{grid-column:auto}.ct-table th,.ct-table td{padding:9px 7px}.ct-grid{grid-template-columns:1fr}.ct-top h2{font-size:17px}}
`;

export default function BusTimetable({ userToken }) {
  const [routes, setRoutes] = useState([]);
  const [routeId, setRouteId] = useState('');
  const [direction, setDirection] = useState('to_campus');
  const [entries, setEntries] = useState([]);
  const [canDrive, setCanDrive] = useState(false);
  const [term, setTerm] = useState('');
  const [run, setRun] = useState('');
  const [editing, setEditing] = useState(null);
  const [editTime, setEditTime] = useState('');
  const [changeNote, setChangeNote] = useState('');
  const [manageOpen, setManageOpen] = useState(false);
  const [newRouteOpen, setNewRouteOpen] = useState(false);
  const [newStopOpen, setNewStopOpen] = useState(false);
  const [newRouteName, setNewRouteName] = useState('');
  const [newRegion, setNewRegion] = useState('');
  const [scheduleTarget, setScheduleTarget] = useState('new');
  const [newSemester, setNewSemester] = useState('Semester 1');
  const [newRunName, setNewRunName] = useState('Morning Trip');
  const [stopName, setStopName] = useState('');
  const [scheduledTime, setScheduledTime] = useState('07:00');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const request = useCallback(async (path, options = {}) => {
    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${userToken}`,
        ...(options.headers || {})
      }
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) throw new Error(data?.error || `Request failed (${response.status})`);
    return data;
  }, [userToken]);

  const loadRoutes = useCallback(async () => {
    const data = await request('/api/bus/routes');
    const list = Array.isArray(data) ? data : [];
    setRoutes(list);
    setRouteId(old => list.some(r => String(r.id) === old) ? old : String(list[0]?.id || ''));
  }, [request]);

  const loadEntries = useCallback(async () => {
    if (!routeId) { setEntries([]); return; }
    const data = await request(`/api/bus/timetable?routeId=${encodeURIComponent(routeId)}`);
    setEntries(Array.isArray(data) ? data : []);
    setError('');
  }, [request, routeId]);

  useEffect(() => {
    if (!userToken) return;
    let active = true;
    const refresh = async () => {
      try {
        const [routeData, access] = await Promise.all([
          request('/api/bus/routes'), request('/api/bus/driver-access')
        ]);
        if (!active) return;
        const list = Array.isArray(routeData) ? routeData : [];
        setRoutes(list);
        setRouteId(old => list.some(r => String(r.id) === old) ? old : String(list[0]?.id || ''));
        setCanDrive(Boolean(access.canDrive));
      } catch (err) { if (active) setError(err.message); }
    };
    refresh();
    const timer = setInterval(refresh, 30000);
    return () => { active = false; clearInterval(timer); };
  }, [userToken, request]);

  useEffect(() => {
    if (!userToken || !routeId) return;
    let active = true;
    const refresh = () => loadEntries().catch(err => { if (active) setError(err.message); });
    refresh();
    const timer = setInterval(refresh, 15000);
    return () => { active = false; clearInterval(timer); };
  }, [userToken, routeId, loadEntries]);

  const schedules = useMemo(() => {
    const map = new Map();
    entries.filter(e => e.direction === direction).forEach(entry => {
      const key = groupKey(entry);
      if (!map.has(key)) map.set(key, { key, rawTerm: entry.service_days, name: semesterName(entry.service_days), label: entry.run_label, rows: [] });
      map.get(key).rows.push(entry);
    });
    return Array.from(map.values()).map(group => ({
      ...group,
      rows: group.rows.sort((a, b) => Number(a.stop_order) - Number(b.stop_order)),
      start: group.rows.reduce((v, r) => String(r.scheduled_time || '') < v ? String(r.scheduled_time || '') : v, '99:99')
    })).sort((a, b) => a.start.localeCompare(b.start));
  }, [entries, direction]);

  const currentTerm = SEMESTERS.includes(term) ? term : 'Semester 1';
  const termSchedules = schedules.filter(s => s.name === currentTerm);
  const currentRun = termSchedules.find(s => s.key === run) || termSchedules[0] || null;
  const currentRoute = routes.find(r => String(r.id) === routeId);
  const activeScheduleForStop = schedules.find(s => s.key === scheduleTarget);
  const nextStopOrder = activeScheduleForStop
    ? Math.max(0, ...activeScheduleForStop.rows.map(r => Number(r.stop_order))) + 1
    : 1;

  const save = async (action) => {
    setBusy(true); setError(''); setMessage('');
    try { await action(); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  const addRoute = (event) => {
    event.preventDefault();
    save(async () => {
      const data = await request('/api/bus/routes', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ routeName: newRouteName, region: newRegion })
      });
      await loadRoutes();
      setRouteId(String(data.route.id));
      setNewRouteName(''); setNewRegion(''); setNewRouteOpen(false);
      setMessage('Bus line created. You can now add its schedule.');
    });
  };

  const addStop = (event) => {
    event.preventDefault();
    save(async () => {
      const serviceDays = activeScheduleForStop ? activeScheduleForStop.rawTerm : newSemester;
      const runLabel = activeScheduleForStop ? activeScheduleForStop.label : newRunName.trim();
      await request('/api/bus/timetable', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ routeId: Number(routeId), direction, serviceDays, runLabel,
          stopOrder: nextStopOrder, stopName: stopName.trim(), scheduledTime })
      });
      await loadEntries();
      setStopName('');
      setMessage('Stop and time saved.');
    });
  };

  const updateTime = (event) => {
    event.preventDefault();
    save(async () => {
      await request(`/api/bus/timetable/${editing}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updatedTime: editTime, changeNote })
      });
      await loadEntries();
      setEditing(null); setChangeNote('');
      setMessage('The updated time is now visible to students.');
    });
  };

  if (!userToken) return null;

  return (
    <section className="ct-wrap">
      <style>{css}</style>
      <div className="ct-top">
        <div>
          <h2>Bus Timetable</h2>
          <p className="ct-sub">Choose your line to view stop times. Schedule updates appear automatically.</p>
        </div>
      </div>

      <div className="ct-filters">
        <label className="ct-field">Bus Line
          <select value={routeId} onChange={e => { setRouteId(e.target.value); setEntries([]); setTerm(''); setRun(''); setScheduleTarget('new'); }}>
            {routes.map(r => <option key={r.id} value={r.id}>{r.route_name}</option>)}
          </select>
        </label>
        <label className="ct-field">Direction
          <select value={direction} onChange={e => { setDirection(e.target.value); setTerm(''); setRun(''); setScheduleTarget('new'); }}>
            <option value="to_campus">To University</option>
            <option value="from_campus">From University</option>
          </select>
        </label>
      </div>

      <div className="ct-semesters" role="group" aria-label="Choose semester">
        {SEMESTERS.map(semester => (
          <button
            key={semester}
            type="button"
            className={`ct-semester ${currentTerm === semester ? 'active' : ''}`}
            aria-pressed={currentTerm === semester}
            onClick={() => {
              setTerm(semester);
              setRun('');
              setNewSemester(semester);
              setScheduleTarget('new');
            }}
          >
            {semester}
          </button>
        ))}
      </div>

      {termSchedules.length > 0 && (
        <div className="ct-tabs" role="group" aria-label="Select scheduled trip">
          {termSchedules.map((s, i) => (
            <button key={s.key} type="button" className={`ct-tab ${currentRun?.key === s.key ? 'active' : ''}`}
              onClick={() => setRun(s.key)}>
              {direction === 'from_campus' ? `Departure ${i + 1}` : `Trip ${i + 1}`} · {displayTime(s.start)}
            </button>
          ))}
        </div>
      )}

      {currentRun ? (
        <table className="ct-table">
          <colgroup><col style={{width:canDrive ? '64%' : '70%'}}/><col style={{width:canDrive ? '22%' : '30%'}}/>{canDrive && <col style={{width:'14%'}}/>}</colgroup>
          <thead><tr><th>Stop</th><th>Time</th>{canDrive && <th>Manage</th>}</tr></thead>
          <tbody>
            {currentRun.rows.map(entry => {
              return (
                <tr key={entry.id}>
                  <td>
                    <span className="ct-num">{entry.stop_order}.</span>{englishStop(entry.stop_name)}
                  </td>
                  <td>
                    <span className="ct-time">{displayTime(entry.updated_time || entry.scheduled_time)}</span>
                  </td>
                  {canDrive && <td>
                    {editing === entry.id ? (
                      <form onSubmit={updateTime} style={{minWidth:155}}>
                        <input type="time" required value={editTime} onChange={e => setEditTime(e.target.value)} style={{width:'100%',marginBottom:5}} />
                        <input type="text" maxLength={250} placeholder="Note (optional)" value={changeNote} onChange={e => setChangeNote(e.target.value)} style={{width:'100%',marginBottom:5}} />
                        <div className="ct-actions">
                          <button className="ct-btn small" disabled={busy}>Save</button>
                          <button type="button" className="ct-btn alt small" onClick={() => setEditing(null)}>Cancel</button>
                        </div>
                      </form>
                    ) : (
                      <button type="button" className="ct-btn alt small" disabled={busy} onClick={() => {
                        setEditing(entry.id);
                        setEditTime(String(entry.updated_time || entry.scheduled_time).slice(0,5));
                        setChangeNote(entry.change_note || '');
                      }}>Edit</button>
                    )}
                  </td>}
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : (
        <div className="ct-empty">
          No {currentTerm} timetable for this line and direction yet.
          {canDrive && (
            <div style={{ marginTop: 12 }}>
              <button
                type="button"
                className="ct-btn"
                onClick={() => {
                  setManageOpen(true);
                  setNewStopOpen(true);
                  setNewRouteOpen(false);
                  setScheduleTarget('new');
                  setNewSemester(currentTerm);
                }}
              >
                + Create {currentTerm} Schedule
              </button>
            </div>
          )}
        </div>
      )}

      {canDrive && (
        <div className="ct-driver">
          <div className="ct-driver-head">
            <strong>Driver schedule tools</strong>
            <button className="ct-btn alt small" type="button" onClick={() => setManageOpen(v => !v)}>{manageOpen ? 'Hide tools' : 'Manage'}</button>
          </div>
          {manageOpen && <>
            <div className="ct-actions">
              <button type="button" className="ct-btn alt" onClick={() => {setNewRouteOpen(v => !v);setNewStopOpen(false);}}>+ Add Bus Line</button>
              <button type="button" className="ct-btn alt" disabled={!routeId} onClick={() => {setNewStopOpen(v => !v);setNewRouteOpen(false);setNewSemester(currentTerm);setScheduleTarget('new');}}>+ Add Stop / Time</button>
            </div>

            {newRouteOpen && <form onSubmit={addRoute} className="ct-form">
              <h3>Add New Bus Line</h3>
              <div className="ct-grid">
                <label className="ct-field">Line Name (English)
                  <input required maxLength={100} value={newRouteName} onChange={e => setNewRouteName(e.target.value)} placeholder="New Campus Line" />
                </label>
                <label className="ct-field">Region
                  <input required maxLength={60} value={newRegion} onChange={e => setNewRegion(e.target.value)} placeholder="Amman" />
                </label>
              </div>
              <div className="ct-actions"><button type="submit" className="ct-btn" disabled={busy}>Save Line</button></div>
            </form>}

            {newStopOpen && <form onSubmit={addStop} className="ct-form">
              <h3>Add Stop / Time — {currentRoute?.route_name}</h3>
              <div className="ct-grid">
                <label className="ct-field">Schedule
                  <select value={scheduleTarget} onChange={e => setScheduleTarget(e.target.value)}>
                    <option value="new">Create New Schedule</option>
                    {schedules.map((s, i) => <option key={s.key} value={s.key}>{s.name} · {direction === 'from_campus' ? `Departure ${i + 1}` : `Trip ${i + 1}`} ({displayTime(s.start)})</option>)}
                  </select>
                </label>
                {!activeScheduleForStop && <>
                  <label className="ct-field">Semester
                    <select value={newSemester} onChange={e => setNewSemester(e.target.value)}>
                      <option value="Semester 1">Semester 1</option>
                      <option value="Semester 2">Semester 2</option>
                      <option value="Summer Semester">Summer Semester</option>
                    </select>
                  </label>
                  <label className="ct-field">Trip Name
                    <input required maxLength={60} value={newRunName} onChange={e => setNewRunName(e.target.value)} placeholder="Morning Trip" />
                  </label>
                </>}
                <label className="ct-field">Stop Name (English)
                  <input required maxLength={120} value={stopName} onChange={e => setStopName(e.target.value)} placeholder="Main Gate" />
                </label>
                <label className="ct-field">Scheduled Time
                  <input required type="time" value={scheduledTime} onChange={e => setScheduledTime(e.target.value)} />
                </label>
              </div>
              <p className="ct-sub" style={{marginTop:8}}>Next stop number: {nextStopOrder}</p>
              <div className="ct-actions"><button type="submit" className="ct-btn" disabled={busy}>Save Stop</button></div>
            </form>}
          </>}
        </div>
      )}

      {error && <div role="alert" className="ct-alert error">{error}</div>}
      {message && <div role="status" className="ct-alert">{message}</div>}
    </section>
  );
}
