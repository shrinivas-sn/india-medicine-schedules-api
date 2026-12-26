import { STATUS_TEXT } from '../content/format';

export default function StatusBadge({ status }) {
  return <span className={`status status--${status}`}>{STATUS_TEXT[status] ?? status}</span>;
}
