import { useMemo, useState } from 'react';
import { Activity, AudioWaveform, Download, FlaskConical, Plus, Search, Trash2, Volume2 } from 'lucide-react';

const initialTests = [
  { id: 1, material: 'Acoustic foam', frequency: 500, before: 82, after: 61, date: '2026-12-18' },
  { id: 2, material: 'Coconut coir panel', frequency: 1000, before: 84, after: 68, date: '2026-12-18' },
  { id: 3, material: 'Felt composite', frequency: 2000, before: 80, after: 55, date: '2026-12-19' },
];

function absorption(before, after) {
  const ratio = Math.pow(10, (after - before) / 10);
  return Math.max(0, Math.min(1, 1 - ratio));
}
const fmt = value => `${(value * 100).toFixed(1)}%`;

export default function App() {
  const [tests, setTests] = useState(() => {
    try { return JSON.parse(localStorage.getItem('echolab-tests')) ?? initialTests; }
    catch { return initialTests; }
  });
  const [form, setForm] = useState({ material: '', frequency: '1000', before: '80', after: '60' });
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');

  const save = next => {
    setTests(next);
    localStorage.setItem('echolab-tests', JSON.stringify(next));
  };
  const visible = useMemo(() => tests.filter(t => t.material.toLowerCase().includes(query.toLowerCase())), [tests, query]);
  const average = tests.length ? tests.reduce((sum, t) => sum + absorption(t.before, t.after), 0) / tests.length : 0;
  const best = tests.length ? tests.reduce((a, b) => absorption(a.before, a.after) > absorption(b.before, b.after) ? a : b) : null;

  function addTest(e) {
    e.preventDefault();
    const before = Number(form.before), after = Number(form.after), frequency = Number(form.frequency);
    if (!form.material.trim()) return setError('Enter a material name.');
    if (![before, after, frequency].every(Number.isFinite) || frequency <= 0 || before < 0 || after < 0 || after > before) {
      return setError('Enter valid values. Frequency must be positive and the measured level after the sample must not exceed the reference level.');
    }
    const next = [{ id: Date.now(), material: form.material.trim(), frequency, before, after, date: new Date().toISOString().slice(0, 10) }, ...tests];
    save(next);
    setForm({ material: '', frequency: '1000', before: '80', after: '60' });
    setError('');
  }

  function exportCsv() {
    const rows = [['Material', 'Frequency (Hz)', 'Reference level (dB)', 'Measured level (dB)', 'Estimated absorption', 'Date'],
      ...tests.map(t => [t.material, t.frequency, t.before, t.after, fmt(absorption(t.before, t.after)), t.date])];
    const csv = rows.map(row => row.map(v => `"${String(v).replaceAll('"', '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = 'echolab-test-results.csv'; a.click(); URL.revokeObjectURL(url);
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><AudioWaveform size={22}/></div><div><strong>EchoLab</strong><span>ACOUSTIC TESTING</span></div></div>
      <div className="side-label">WORKSPACE</div>
      <div className="nav-item active"><Activity size={17}/> Overview</div>
      <div className="nav-item"><FlaskConical size={17}/> Material tests</div>
      <div className="sidebar-note"><div className="pulse"></div><span>Testing workspace</span><small>Local data storage</small></div>
      <div className="side-footer">SMART ACOUSTIC<br/>MATERIAL TESTING SYSTEM</div>
    </aside>
    <main className="main">
      <header className="topbar"><div><div className="eyebrow">LAB WORKSPACE / OVERVIEW</div><h1>Acoustic test dashboard</h1><p>Record measurements and compare material sound absorption.</p></div><button className="export-btn" onClick={exportCsv}><Download size={16}/> Export CSV</button></header>
      <section className="stats">
        <div className="stat-card"><div className="stat-top"><span>Total tests</span><FlaskConical size={18}/></div><strong>{tests.length}</strong><small>Measurements recorded</small></div>
        <div className="stat-card"><div className="stat-top"><span>Average estimated absorption</span><Activity size={18}/></div><strong>{fmt(average)}</strong><small>Across all saved tests</small></div>
        <div className="stat-card"><div className="stat-top"><span>Top result</span><Volume2 size={18}/></div><strong className="top-result">{best ? best.material : '—'}</strong><small>{best ? `${fmt(absorption(best.before, best.after))} estimated absorption` : 'No results yet'}</small></div>
      </section>
      <div className="content-grid">
        <section className="panel form-panel">
          <div className="panel-heading"><div><span className="eyebrow">NEW MEASUREMENT</span><h2>Add material test</h2></div><div className="icon-tile"><Plus size={19}/></div></div>
          <form onSubmit={addTest}>
            <label>Material name<input value={form.material} onChange={e=>setForm({...form, material:e.target.value})} placeholder="e.g. Recycled fibre board" maxLength={60}/></label>
            <label>Test frequency (Hz)<input type="number" min="1" max="20000" value={form.frequency} onChange={e=>setForm({...form,frequency:e.target.value})}/></label>
            <div className="field-row"><label>Reference level (dB)<input type="number" min="0" max="160" step="0.1" value={form.before} onChange={e=>setForm({...form,before:e.target.value})}/></label><label>Measured level (dB)<input type="number" min="0" max="160" step="0.1" value={form.after} onChange={e=>setForm({...form,after:e.target.value})}/></label></div>
            {error && <div className="error" role="alert">{error}</div>}
            <div className="formula"><span>ESTIMATED ABSORPTION</span><strong>{form.before !== '' && form.after !== '' && Number(form.before)>=Number(form.after) ? fmt(absorption(Number(form.before),Number(form.after))) : '—'}</strong><small>1 − 10<sup>(L₂ − L₁)/10</sup></small></div>
            <button className="primary-btn" type="submit"><Plus size={17}/> Save measurement</button>
          </form>
        </section>
        <section className="panel info-panel">
          <div className="panel-heading"><div><span className="eyebrow">HOW IT WORKS</span><h2>Measurement guide</h2></div><div className="icon-tile"><AudioWaveform size={19}/></div></div>
          <div className="guide-step"><span>01</span><div><b>Record reference level</b><p>Measure the sound level without the test sample in the measurement path.</p></div></div>
          <div className="guide-step"><span>02</span><div><b>Test the material</b><p>Place the sample consistently and record the measured sound level.</p></div></div>
          <div className="guide-step"><span>03</span><div><b>Compare results</b><p>Save the reading and compare estimated absorption across samples.</p></div></div>
          <div className="notice"><b>Note</b><p>This is an educational comparison estimate based on sound-level difference. It is not a standardized laboratory absorption coefficient or a substitute for calibrated acoustic testing.</p></div>
        </section>
      </div>
      <section className="panel results-panel">
        <div className="results-heading"><div><span className="eyebrow">DATA LOG</span><h2>Recent measurements</h2></div><div className="search"><Search size={16}/><input aria-label="Search materials" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search materials"/></div></div>
        <div className="table-wrap"><table><thead><tr><th>MATERIAL</th><th>FREQUENCY</th><th>REFERENCE</th><th>MEASURED</th><th>EST. ABSORPTION</th><th>DATE</th><th></th></tr></thead><tbody>
          {visible.map(t=><tr key={t.id}><td><b>{t.material}</b></td><td>{t.frequency.toLocaleString()} Hz</td><td>{t.before} dB</td><td>{t.after} dB</td><td><span className="result-pill">{fmt(absorption(t.before,t.after))}</span></td><td>{t.date}</td><td><button className="delete-btn" aria-label={`Delete ${t.material}`} onClick={()=>save(tests.filter(x=>x.id!==t.id))}><Trash2 size={15}/></button></td></tr>)}
          {!visible.length && <tr><td colSpan="7" className="empty">{tests.length ? 'No matching materials found.' : 'No measurements yet. Add your first test above.'}</td></tr>}
        </tbody></table></div>
        <div className="table-foot">Showing {visible.length} of {tests.length} measurements <span>Saved in this browser</span></div>
      </section>
      <footer>EchoLab · Smart Acoustic Material Testing System <span>Educational prototype</span></footer>
    </main>
  </div>;
}