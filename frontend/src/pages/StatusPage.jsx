import StatusBadge from '../components/StatusBadge';
import { longDate } from '../content/format';
import identity from '../content/identity.json';
import snapshot from '../generated/snapshot.json';

export default function StatusPage() {
  const { meta, changes } = snapshot;
  return (
    <div className="wrap section">
      <div className="measure">
        <h1>Status and sources</h1>
        <p>{`Sources last checked on ${longDate(meta.checked_on)}.`}</p>
        <p>{meta.completeness}</p>
        <p className="notice">{meta.disclaimer}</p>
      </div>

      <h2>Notifications used</h2>
      <div className="table-scroll" role="region" aria-label="Gazette notifications" tabIndex={0}>
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">Notification</th>
              <th scope="col">What it does</th>
              <th scope="col">Starts</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {changes.map((c) => (
              <tr key={c.id}>
                <td>
                  <a href={c.url} target="_blank" rel="noopener noreferrer">{c.number}</a>
                  <div className="muted nowrap">{longDate(c.date)}</div>
                </td>
                <td>
                  {c.summary}
                  {c.in_force_note && <div className="muted">{c.in_force_note}</div>}
                </td>
                <td className="nowrap">{longDate(c.in_force_from)}</td>
                <td><StatusBadge status={c.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="measure">
        <h2>Not provided</h2>
        <ul className="plain">
          {identity.project.notProvided.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </div>
    </div>
  );
}
