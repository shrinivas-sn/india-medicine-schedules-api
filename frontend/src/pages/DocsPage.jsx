import CodeSnippet from '../components/CodeSnippet';
import { API_ENDPOINTS, ERROR_CODES } from '../content/apiReference';

export default function DocsPage({ origin }) {
  return (
    <div className="wrap section docs">
      <nav className="docs__nav" aria-label="On this page">
        <ul>
          {API_ENDPOINTS.map((ep) => <li key={ep.id}><a href={`#${ep.id}`}>{ep.path.replace('/v1', '')}</a></li>)}
          <li><a href="#dates">Dates and status</a></li>
          <li><a href="#errors">Errors</a></li>
        </ul>
      </nav>
      <div className="measure">
        <h1>API documentation</h1>
        <p>
          Base URL: <code>{origin}</code>. Send GET requests, no key needed. Limit: 100 requests in 15 minutes for one
          address on each server instance.
        </p>
        <p>
          A good answer is <code>{'{ "success": true, "data": ..., "meta": { ... } }'}</code>. An error is{' '}
          <code>{'{ "success": false, "error": { "code": "...", "message": "..." } }'}</code>.
        </p>

        {API_ENDPOINTS.map((ep) => (
          <section key={ep.id} id={ep.id} className="endpoint">
            <h2><code>{`${ep.method} ${ep.path}`}</code></h2>
            <p>{ep.summary}</p>
            {ep.note && <p className="notice">{ep.note}</p>}
            {ep.params.length > 0 && (
              <dl className="params">
                {ep.params.map((p) => (
                  <div key={p.name}>
                    <dt><code>{p.name}</code>{p.required ? ' required' : ''}</dt>
                    <dd>{p.description}</dd>
                  </div>
                ))}
              </dl>
            )}
            <CodeSnippet label="Example" text={`curl "${origin}${ep.example}"`} />
          </section>
        ))}

        <section id="dates" className="endpoint">
          <h2>Dates and status</h2>
          <p>
            Status is worked out for the date in <code>meta.as_of</code>, in Indian time. Answers may be stored for up to a
            day, so a change that starts today can show tomorrow. <code>in_force_from_note</code> says when a start date is
            our own count, because some notifications give a period and not a date.
          </p>
          <p>
            <code>printed_name</code> is the text of the Rules. <code>name</code> and <code>other_names</code> hold usual
            spellings that we added; they are not official text.
          </p>
        </section>

        <section id="errors" className="endpoint">
          <h2>Errors</h2>
          <div className="table-scroll" role="region" aria-label="Error codes" tabIndex={0}>
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">HTTP</th>
                  <th scope="col">Code</th>
                  <th scope="col">Meaning</th>
                </tr>
              </thead>
              <tbody>
                {ERROR_CODES.map(([status, code, meaning]) => (
                  <tr key={code}>
                    <td>{status}</td>
                    <td><code>{code}</code></td>
                    <td>{meaning}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
