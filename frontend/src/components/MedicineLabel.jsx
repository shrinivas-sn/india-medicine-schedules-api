import { longDate } from '../content/format';
import StatusBadge from './StatusBadge';

// The answer for one medicine, laid out like the warning box that rule 97 puts on the pack.
export default function MedicineLabel({ data }) {
  const current = data.schedules_now;
  return (
    <article className="label" aria-label={`Result for ${data.query}`}>
      <header className="label__head">
        <h2>{data.query}</h2>
        <p>{current.length ? `Schedule ${current.join(' and ')}` : 'No entry in force today'}</p>
      </header>
      {data.rules_now.map((r) => (
        <div key={r.schedule} className="label__box">
          <p className="label__symbol" data-red={r.label.symbol_colour === 'red'}>{r.label.symbol}</p>
          <p>{r.label.text}</p>
        </div>
      ))}
      <div className="label__body">
        {data.rules_now.map((r) => (
          <div key={r.schedule}>
            <p>{r.summary}</p>
            {r.label.ndps_note && <p className="muted">{r.label.ndps_note}</p>}
          </div>
        ))}
        <ul className="entries">
          {data.entries.map((e) => (
            <li key={e.id}>
              <strong>{`Schedule ${e.schedule}${e.serial ? `, serial ${e.serial}` : ''}: ${e.printed_name}`}</strong>
              <StatusBadge status={e.status} />
              <span className="muted">
                {e.omitted_from ? `Omitted from ${longDate(e.omitted_from)} by ${e.omitted_by}` : `From ${longDate(e.in_force_from)}, ${e.added_by}`}
              </span>
              {e.note && <span className="muted">{e.note}</span>}
            </li>
          ))}
        </ul>
        {data.proposed_changes.map((c) => <p key={c.id}>{`Draft ${c.number}: ${c.summary}`}</p>)}
        {data.read_with_care.map((t) => <p key={t} className="muted">{t}</p>)}
      </div>
    </article>
  );
}
