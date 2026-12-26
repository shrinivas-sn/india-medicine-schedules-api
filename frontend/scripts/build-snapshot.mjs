import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT_DIR = join(ROOT, 'frontend', 'src', 'generated');
const { createService } = createRequire(import.meta.url)(join(ROOT, 'backend', 'src', 'service.js'));

// The pages show the state on the day the sources were last checked, so every build gives the same text.
const { meta } = createService();
const service = createService({ now: () => new Date(`${meta.checked_on}T12:00:00+05:30`) });
const schedules = service.listSchedules().data.map((s) => ({ ...s, label: service.schedule(s.id, { limit: '1' }).data.label }));
const changes = service.changes({}).data;
const { name, checked_on, completeness, disclaimer, source_url, counts } = meta;

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(
  join(OUT_DIR, 'snapshot.json'),
  `${JSON.stringify({ meta: { name, checked_on, completeness, disclaimer, source_url, counts }, schedules, changes, example: service.medicine('Alprazolam').data }, null, 2)}\n`,
);
console.log(`[snapshot] ${schedules.length} schedules, ${changes.length} notifications`);
