import { useState } from 'react';
import { Link } from 'react-router-dom';
import CodeSnippet from '../components/CodeSnippet';
import MedicineLabel from '../components/MedicineLabel';
import StatusBadge from '../components/StatusBadge';
import { longDate } from '../content/format';
import snapshot from '../generated/snapshot.json';

export default function HomePage({ origin }) {
  const { meta, schedules, changes, example } = snapshot;
  const [name, setName] = useState('Alprazolam');
  const [answer, setAnswer] = useState({ data: example });
  const [loading, setLoading] = useState(false);

  async function lookUp(event) {
    event.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`/v1/medicines/${encodeURIComponent(name.trim())}`, { headers: { Accept: 'application/json' } });
      const body = await res.json();
      setAnswer(body.success ? { data: body.data } : { error: body.error });
    } catch {
      setAnswer({ error: { message: 'The API did not answer. Check your connection and try again.' } });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <section className="wrap section">
        <div>
          <h1>Is this medicine Schedule H, H1 or X?</h1>
          <p>
            A free JSON API over India&rsquo;s prescription drug schedules, with the selling rule and the Gazette
            notification behind each answer.
          </p>
          <form className="form-row" onSubmit={lookUp}>
            <label className="field field--search" htmlFor="medicine">
              <span>Generic name</span>
              <input id="medicine" value={name} maxLength={100} autoComplete="off" onChange={(e) => setName(e.target.value)} />
            </label>
            <button type="submit" className="button" disabled={loading}>{loading ? 'Looking up' : 'Look up'}</button>
          </form>
          <p className="muted">{`Sources last checked on ${longDate(meta.checked_on)}. The list is probably complete, not certified. Not legal or medical advice.`}</p>
        </div>
        <div aria-live="polite">
          {answer.data ? (
            <MedicineLabel data={answer.data} />
          ) : (
            <div className="notice" role="status">
              <p>{answer.error.message}</p>
              {answer.error.closest_names?.length > 0 && <p>{`Different medicines, similar spelling: ${answer.error.closest_names.join(', ')}`}</p>}
              {answer.error.related_order && <p>{`${answer.error.related_order.number}: ${answer.error.related_order.says}`}</p>}
              {answer.error.group_entries?.length > 0 && (
                <details>
                  <summary>Group entries that may cover it</summary>
                  <ul className="plain">
                    {answer.error.group_entries.map((g) => <li key={g.id}>{g.name}</li>)}
                  </ul>
                </details>
              )}
            </div>
          )}
        </div>
      </section>

      <section className="wrap section">
        <h2>What each schedule asks of the seller</h2>
        <div className="table-scroll table-scroll--wide" role="region" aria-label="The three schedules" tabIndex={0}>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Schedule</th>
                <th scope="col">Pack symbol</th>
                <th scope="col">Rule in short</th>
                <th scope="col" className="num">Entries in force</th>
              </tr>
            </thead>
            <tbody>
              {schedules.map((s) => (
                <tr key={s.id}>
                  <th scope="row">{s.id}</th>
                  <td>{`${s.label.symbol}${s.label.symbol_colour ? `, ${s.label.symbol_colour}` : ''}`}</td>
                  <td>{s.summary}</td>
                  <td className="num">{s.entries_in_force}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="wrap section">
        <h2>Latest changes</h2>
        <ul className="changes">
          {changes.slice(0, 4).map((c) => (
            <li key={c.id}>
              <p>{c.summary}</p>
              <p className="muted small"><StatusBadge status={c.status} />{`: ${c.number}, ${longDate(c.date)}`}</p>
            </li>
          ))}
        </ul>
        <p><Link to="/status">All notifications and sources</Link></p>
      </section>

      <section className="wrap section">
        <h2>Use it in code</h2>
        <p>No key and no sign-up. Every answer allows requests from any website.</p>
        <CodeSnippet label="One medicine" text={`curl "${origin}/v1/medicines/alprazolam"`} />
        <CodeSnippet label="Search inside one schedule" text={`curl "${origin}/v1/medicines?q=cef&schedule=H1"`} />
        <p>
          <Link to="/docs">Read the API docs</Link> or <Link to="/playground">try requests in the playground</Link>.
        </p>
      </section>
    </>
  );
}
