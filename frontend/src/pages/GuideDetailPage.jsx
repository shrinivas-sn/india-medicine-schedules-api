import { Link, useParams } from 'react-router-dom';
import CodeSnippet from '../components/CodeSnippet';
import { longDate } from '../content/format';
import { GUIDES } from '../content/guidesData';
import NotFoundPage from './NotFoundPage';

export default function GuideDetailPage({ origin }) {
  const { slug } = useParams();
  const guide = GUIDES.find((g) => g.id === slug);
  if (!guide) return <NotFoundPage />;

  return (
    <article className="wrap section measure">
      <p><Link to="/guides">All guides</Link></p>
      <h1>{guide.title}</h1>
      <p className="lede">{guide.summary}</p>
      {guide.sections.map((s) => (
        <section key={s.heading} className="guide-section">
          <h2>{s.heading}</h2>
          {s.list && <ul className="plain">{s.list.map((item) => <li key={item}>{item}</li>)}</ul>}
          {s.body.map((p) => <p key={p}>{p}</p>)}
          {s.code && <CodeSnippet label="Request" text={`curl "${origin}${s.code}"`} />}
        </section>
      ))}
      <p className="muted">{`Updated ${longDate(guide.modified)}. Information only, not legal or medical advice.`}</p>
    </article>
  );
}
