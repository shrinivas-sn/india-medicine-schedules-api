import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="wrap section">
      <h1>Page not found</h1>
      <p>This page does not exist.</p>
      <p><Link to="/">Look up a medicine</Link></p>
    </div>
  );
}
