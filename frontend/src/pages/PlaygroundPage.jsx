import { useState } from 'react';
import CodeSnippet from '../components/CodeSnippet';
import CustomSelect from '../components/CustomSelect';
import JsonViewer from '../components/JsonViewer';

const ANY = { value: '', label: 'Any' };
const SCHEDULES = ['H', 'H1', 'X'].map((id) => ({ value: id, label: id }));
const STATUSES = [['in_force', 'In force'], ['not_yet_in_force', 'Not yet in force'], ['omitted', 'Omitted']].map(([value, label]) => ({ value, label }));
const KINDS = [
  { value: 'medicine', label: 'One medicine' },
  { value: 'search', label: 'Search names' },
  { value: 'schedule', label: 'One schedule' },
  { value: 'changes', label: 'Changes' },
];
const PRESETS = [
  ['Moved from H to H1', '/v1/medicines/oxytocin'],
  ['Usual spelling', '/v1/medicines/tobramycin'],
  ['Not listed by name', '/v1/medicines/amoxicillin'],
  ['Schedule X', '/v1/schedules/X'],
  ['Not yet in force', '/v1/changes?status=not_yet_in_force'],
];

function buildPath({ kind, text, schedule, status }) {
  const params = new URLSearchParams();
  if (kind === 'medicine') return `/v1/medicines/${encodeURIComponent(text.trim())}`;
  if (kind === 'search') params.set('q', text.trim());
  if (kind !== 'schedule' && schedule) params.set('schedule', schedule);
  if (kind !== 'changes' && status) params.set('status', status);
  const base = { search: '/v1/medicines', schedule: `/v1/schedules/${schedule || 'H'}`, changes: '/v1/changes' }[kind];
  return params.size ? `${base}?${params}` : base;
}

export default function PlaygroundPage({ origin }) {
  const [form, setForm] = useState({ kind: 'medicine', text: 'Codeine', schedule: '', status: '' });
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState(null);
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));
  const path = buildPath(form);
  const needsText = form.kind === 'medicine' || form.kind === 'search';

  async function send(target) {
    setLoading(true);
    try {
      const res = await fetch(target, { headers: { Accept: 'application/json' } });
      setAnswer({ path: target, status: res.status, body: await res.json() });
    } catch {
      setAnswer({ path: target, failed: true });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="wrap section">
      <h1>Playground</h1>
      <p className="measure">Build a request, send it to this API and read the answer.</p>

      <form className="form-grid" onSubmit={(e) => { e.preventDefault(); send(path); }}>
        <CustomSelect id="pg-kind" label="Request" value={form.kind} onChange={set('kind')} options={KINDS} />
        {needsText && (
          <label className="field" htmlFor="pg-text">
            <span>{form.kind === 'medicine' ? 'Generic name' : 'Part of a name'}</span>
            <input id="pg-text" value={form.text} maxLength={100} required minLength={2} onChange={(e) => set('text')(e.target.value)} />
          </label>
        )}
        {form.kind !== 'medicine' && (
          <CustomSelect id="pg-schedule" label="Schedule" value={form.schedule} onChange={set('schedule')} options={form.kind === 'schedule' ? SCHEDULES : [ANY, ...SCHEDULES]} />
        )}
        {(form.kind === 'search' || form.kind === 'schedule') && (
          <CustomSelect id="pg-status" label="Status" value={form.status} onChange={set('status')} options={[ANY, ...STATUSES]} />
        )}
        <button type="submit" className="button" disabled={loading}>{loading ? 'Sending' : 'Send'}</button>
      </form>
      <CodeSnippet label="Request" text={`curl "${origin}${path}"`} />

      <h2>Examples</h2>
      <div className="preset-list">
        {PRESETS.map(([label, target]) => (
          <button key={target} type="button" className="button button--secondary" disabled={loading} onClick={() => send(target)}>{label}</button>
        ))}
      </div>

      <div aria-live="polite">
        {answer?.failed && <p className="notice">The API did not answer. Check your connection and try again.</p>}
        {answer?.body && <JsonViewer label={`${answer.status} ${answer.path}`} data={answer.body} />}
      </div>
    </div>
  );
}
