import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Upload, Download, Trash2, Loader2 } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, RadialBarChart, RadialBar, PolarAngleAxis } from 'recharts';
import { savePdf, report } from './pdf';
import './index.css';

const Ring = ({ value, label }) => (
  <div className="card text-center">
    <div className="relative h-32">
      <ResponsiveContainer>
        <RadialBarChart innerRadius="75%" outerRadius="100%" data={[{ value }]} startAngle={90} endAngle={-270}>
          <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
          <RadialBar dataKey="value" fill="#6d28d9" background />
        </RadialBarChart>
      </ResponsiveContainer>
      <span className="absolute inset-0 grid place-items-center text-2xl font-bold">{value}</span>
    </div>
    <p>{label}</p>
  </div>
);
const Tags = ({ title, items = [], color }) => (
  <div className="card"><h3 className="mb-3 font-semibold">{title}</h3>
    <div className="flex flex-wrap gap-2">
      {items.length ? items.map((i, n) => <span key={n} className={`rounded-md px-3 py-1 text-sm ${color}`}>{i}</span>) : <p className="text-slate-500">None found</p>}
    </div></div>
);

function App() {
  const [page, setPage] = useState('home');
  const [file, setFile] = useState(null);
  const [form, setForm] = useState({ jd: '', title: '', company: '' });
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  const pick = f => {
    if (!f) return;
    if (f.type !== 'application/pdf' || f.size > 5e6) return setError('Choose a PDF under 5 MB.');
    setError(''); setFile(f); setProgress(0);
  };
  const clear = () => { setFile(null); setResult(null); setForm({ jd: '', title: '', company: '' }); setProgress(0); setError(''); setPage('analyze'); };
  const submit = () => {
    const body = new FormData();
    body.append('resume', file);
    Object.entries(form).forEach(([k, v]) => body.append(k, v));
    const x = new XMLHttpRequest();
    x.open('POST', '/api/analyze');
    x.upload.onprogress = e => setProgress(Math.round(100 * e.loaded / e.total));
    x.onload = () => {
      setBusy(false);
      let data;
      try { data = JSON.parse(x.responseText); } catch { return setError('Server unavailable. Is it running?'); }
      if (x.status !== 200) return setError(data.error);
      setResult(data); setPage('results');
    };
    x.onerror = () => { setBusy(false); setError('Cannot reach the server.'); };
    setBusy(true); setError(''); x.send(body);
  };
  const r = result;

  return (<>
    <nav className="bg-slate-900 text-white"><div className="mx-auto flex max-w-5xl flex-wrap gap-5 p-4">
      <b className="mr-auto">Resume Analyzer</b>
      {[['home', 'Home'], ['analyze', 'Analyze'], ['results', 'Results'], ['improve', 'Improve']].map(([id, n]) =>
        <button key={id} onClick={() => setPage(id)} className={page === id ? 'text-violet-300 underline' : ''}>{n}</button>)}
    </div></nav>
    <main className="mx-auto max-w-5xl space-y-5 p-4 py-8">
      {page === 'home' && <>
        <h1 className="text-4xl font-bold text-slate-900 md:text-6xl">Your Resume. Your Next Opportunity.</h1>
        <p className="max-w-xl text-lg">Compare your resume with a job description, see what is missing, and improve it without making anything up.</p>
        <button className="btn" onClick={() => setPage('analyze')}><Upload size={18} />Upload resume</button>
        <ol className="grid list-inside list-decimal gap-4 pt-6 md:grid-cols-3">
          {['Upload a PDF and paste the job description', 'Review your scores and missing skills', 'Download your report and improved resume'].map(s => <li key={s} className="card">{s}</li>)}
        </ol>
      </>}
      {page === 'analyze' && <>
        <label className="card block cursor-pointer border-2 border-dashed text-center" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); pick(e.dataTransfer.files[0]); }}>
          <Upload className="mx-auto mb-2" />{file ? file.name : 'Drop a PDF here or click to choose (max 5 MB)'}
          <input type="file" accept=".pdf" className="sr-only" onChange={e => { pick(e.target.files[0]); e.target.value = ''; }} />
        </label>
        <div className="grid gap-3 md:grid-cols-2">
          {['title', 'company'].map(k => <input key={k} className="field" placeholder={k === 'title' ? 'Job title (optional)' : 'Company (optional)'} value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} />)}
        </div>
        <textarea className="field h-56" maxLength={20000} placeholder="Paste the job description" value={form.jd} onChange={e => setForm({ ...form, jd: e.target.value })} />
        <p className="text-sm text-slate-500">With an API key set, resume text is sent to the AI provider. This app does not save it.</p>
        <button className="btn" disabled={busy || !file || form.jd.trim().length < 50} onClick={submit}>{busy && <Loader2 className="animate-spin" size={18} />}{busy ? (progress < 100 ? `Uploading ${progress}%` : 'Analyzing') : 'Analyze resume'}</button>
        <button className="ml-4" onClick={clear} disabled={busy}><Trash2 className="inline" size={16} /> Delete data</button>
      </>}
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {(page === 'results' || page === 'improve') && !r && <p className="card">No analysis yet. Open Analyze to start.</p>}
      {r?.demo && (page === 'results' || page === 'improve') && <p className="card border-amber-400 bg-amber-50"><b>Demo mode, not AI analysis.</b> This is a basic keyword check against a short built-in list. Add an API key in .env for full scoring and rewriting.</p>}
      {page === 'results' && r && <>
        {r.demo ? <Ring value={r.keywordScore} label="Demo keyword match" /> : <>
          <p>AI-generated estimate, not a guarantee of selection. Shortlisting potential: <b>{r.potential}</b></p>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Ring value={r.overall} label="Overall match" />
            {[['technical', 'Technical'], ['experience', 'Experience'], ['education', 'Education'], ['keywords', 'Keywords'], ['ats', 'ATS compatibility'], ['soft', 'Soft skills']].map(([k, n]) => <Ring key={k} value={r.scores[k]} label={`${n} (${r.weights[k]}%)`} />)}
          </div>
          <div className="card h-64"><ResponsiveContainer><BarChart data={Object.entries(r.scores).map(([name, score]) => ({ name, score }))}><XAxis dataKey="name" fontSize={11} /><YAxis domain={[0, 100]} width={30} /><Tooltip /><Bar dataKey="score" fill="#1e3a8a" /></BarChart></ResponsiveContainer></div>
        </>}
        <div className="grid gap-3 md:grid-cols-2">
          <Tags title="Matching skills" items={r.matched} color="bg-emerald-100" />
          <Tags title="Missing skills and keywords" items={r.missing} color="bg-red-100" />
          {!r.demo && <><Tags title="Needs improvement" items={r.weak} color="bg-amber-100" /><Tags title="Experience and qualification gaps" items={r.gaps} color="bg-slate-100" /></>}
        </div>
        {!r.demo && <>
          {r.suggestions.map((s, i) => <div key={i} className="card"><h3 className="font-semibold">{s.area}</h3><p>{s.advice}</p></div>)}
          <button className="btn" onClick={() => savePdf('analysis-report.pdf', report(r))}><Download size={18} />Download report</button>
        </>}
      </>}
      {page === 'improve' && r && (r.demo ? <p className="card">Rewriting needs an API key.</p> : <>
        <p>Check every line before sending it. AI can make mistakes.</p>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="card"><h3 className="font-semibold">Original summary</h3><p>{r.originalSummary || 'No summary in original'}</p></div>
          <div className="card"><h3 className="font-semibold">Improved summary</h3><p>{r.improvedSummary}</p></div>
          <div className="card whitespace-pre-wrap text-sm"><h3 className="font-semibold">Original resume</h3>{r.original}</div>
          <textarea aria-label="Improved resume" className="field min-h-[30rem] text-sm" value={r.improvedResume} onChange={e => setResult({ ...r, improvedResume: e.target.value })} />
        </div>
        <button className="btn" onClick={() => savePdf('improved-resume.pdf', r.improvedResume)}><Download size={18} />Download resume</button>
      </>)}
    </main>
  </>);
}
createRoot(document.getElementById('root')).render(<App />);
