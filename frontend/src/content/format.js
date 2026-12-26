export const STATUS_TEXT = { in_force: 'In force', not_yet_in_force: 'Not yet in force', omitted: 'Omitted', draft: 'Draft' };

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function longDate(iso) {
  if (!iso) return 'No date';
  const [year, month, day] = iso.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}
