// Builds data/*.json from the sources in ingest/. Needs pdftotext on the PATH.
// Every name taken from a PDF, and every quoted condition, must be found in that PDF's own text or the build stops.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(HERE, 'source');
const DATA = path.join(HERE, '..', 'data');
const RULES = 'DrugsRules_consolidated_upto_2016-12-31_cdsco.pdf';
const RULES_URL = 'https://cdsco.gov.in/opencms/export/sites/CDSCO_WEB/Pdf-documents/acts_rules/2016DrugsandCosmeticsAct1940Rules1945.pdf';
const CHECKED_ON = '2026-12-26';
const noticeUrl = (id) => `https://cdsco.gov.in/opencms/opencms/system/modules/CDSCO.WEB/elements/download_file_division.jsp?num_id=${id}`;

const readJson = (f) => JSON.parse(readFileSync(path.join(HERE, f), 'utf8'));
const squash = (s) => s.toLowerCase().replace(/[^a-z0-9%]/g, '');
const pdfText = (file) => execFileSync('pdftotext', ['-layout', '-enc', 'UTF-8', path.join(SRC, file), '-'], { encoding: 'utf8', maxBuffer: 64e6, stdio: ['ignore', 'pipe', 'ignore'] });
const must = (ok, message) => { if (!ok) throw new Error(message); };

const pages = pdfText(RULES).split('\f');
const pageHas = (page, words) => { const text = squash(pages[page - 1]); return words.split(/\s+/).every((w) => text.includes(squash(w))); };

const RULES_DOC = 'CDSCO copy of the Drugs Rules 1945, amended to 31/12/2016';
const entries = [];

// Schedule H, 2016 copy. The list itself was substituted by G.S.R. 160(E) of 16/03/2006.
const FOOTNOTE = {
  2: { by: 'G.S.R. 588(E)', id: 'gsr-588e-2013', from: '2014-03-01' },
  3: { by: 'G.S.R. 602(E) of 19/07/2010', id: null, from: '2010-07-19' },
  4: { by: 'G.S.R. 724(E) of 07/11/2013', id: null, from: '2013-11-07' },
};
let page = null;
for (const line of readFileSync(path.join(HERE, 'schedule-h-pages.txt'), 'utf8').split('\n').map((l) => l.trim())) {
  if (!line || line.startsWith('#')) continue;
  if (line.startsWith('@')) { page = Number(line.slice(1)); continue; }
  const m = line.match(/^(\d+) (.*?)(?: \{(\d)\})?$/);
  const serial = Number(m[1]);
  must(serial === entries.length + 1, `Schedule H serial ${serial} out of order`);
  const named = m[2] !== '***';
  must(!named || pageHas(page, m[2]), `"${m[2]}" not found on page ${page}`);
  const gone = m[3] ? FOOTNOTE[m[3]] : null;
  must(named || gone, `Serial ${serial} has no name and no omission footnote`);
  entries.push({
    id: `h-${serial}`, schedule: 'H', serial, printed_name: named ? m[2] : null,
    in_force_from: '2006-03-16', in_force_from_note: 'Date of G.S.R. 160(E), which replaced the whole of Schedule H. The drug may have been listed earlier.',
    omitted_from: gone?.from ?? null, omitted_by: gone?.by ?? null, omitted_by_id: gone?.id ?? null,
    added_by: 'G.S.R. 160(E) of 16/03/2006', added_by_id: null, source: { document: RULES_DOC, page, url: RULES_URL },
  });
}
must(entries.length === 536, 'Schedule H must have 536 serials in the 2016 copy');
must(entries.filter((e) => e.omitted_by_id === 'gsr-588e-2013' && e.printed_name).length === 26, 'G.S.R. 588(E) omits 26 names');

// Schedule H1, 46 names with serials, read from pages 7 and 8 of G.S.R. 588(E) (a scan) and compared with page 407 of the 2016 copy.
const H1 = `Alprazolam|Balofloxacin|Buprenorphine|Capreomycin|Cefdinir|Cefditoren|Cefepime|Cefetamet|Cefixime|Cefoperazone|Cefotaxime|Cefpirome|Cefpodoxime|Ceftazidime|Ceftibuten|Ceftizoxime|Ceftriaxone|Chlordiazepoxide|Clofazimine|Codeine|Cycloserine|Diazepam|Diphenoxylate|Doripenem|Ertapenem|Ethambutol Hydrochloride|Ethionamide|Feropenem|Gemifloxacin|Imipenem|Isoniazid|Levofloxacin|Meropenem|Midazolam|Moxifloxacin|Nitrazepam|Pentazocine|Prulifloxacin|Pyrazinamide|Rifabutin|Rifampicin|Sodium Para-aminosalicylate|Sparfloxacin|Thiacetazone|Tramadol|Zolpidem`.split('|');
const PRINTED_IN_2016_COPY = { Chlordiazepoxide: 'Chlorodiazepoxide', Doripenem: 'Doripenam', Feropenem: 'Feropenam', Isoniazid: 'Isoniazide' };
must(H1.length === 46, 'Schedule H1 must start with 46 names');
H1.forEach((name, i) => {
  must(pageHas(407, PRINTED_IN_2016_COPY[name] ?? name), `H1 "${name}" not found on page 407`);
  entries.push({
    id: `h1-${i + 1}`, schedule: 'H1', serial: i + 1, printed_name: name,
    in_force_from: '2014-03-01', in_force_from_note: 'G.S.R. 588(E) says "after six months of their publication"; 1 March 2014 is our reading.',
    omitted_from: null, omitted_by: null, omitted_by_id: null, added_by: 'G.S.R. 588(E)', added_by_id: 'gsr-588e-2013',
    source: { document: 'G.S.R. 588(E), 30/08/2013', page: i < 29 ? 7 : 8, url: noticeUrl('MTM0NA==') },
  });
});

// Schedule X, page 583. The Rules print no serial numbers here, so position is the printed order.
const X = 'Amobarbital|Glutethimide|Pentobarbital|Ketamine hydrochloride|Amphetamine|Meprobamate|Phencyclidine|Barbital|Methamphetamine|Phenometrazine|Cyclobarbital|***|***|Dexamphetamine|Methylphenidate|Secobarbital|Ethclorvynol|Methylphenobarbital'.split('|');
const X_GONE = { 12: ['G.S.R. 647(E) of 28/10/1998', '1998-10-28'], 13: ['G.S.R. 673(E) of 27/10/1993', '1993-10-27'] };
X.forEach((name, i) => {
  const position = i + 1; const gone = X_GONE[position]; const ketamine = name.startsWith('Ketamine');
  must(gone || pageHas(583, name), `X "${name}" not found on page 583`);
  entries.push({
    id: `x-${position}`, schedule: 'X', serial: null, printed_name: gone ? null : name,
    in_force_from: ketamine ? '2013-11-07' : '1982-06-22', in_force_from_note: ketamine ? 'Date of G.S.R. 724(E).' : 'Date of G.S.R. 462(E), which inserted Schedule X.',
    omitted_from: gone?.[1] ?? null, omitted_by: gone?.[0] ?? null, omitted_by_id: null,
    added_by: ketamine ? 'G.S.R. 724(E) of 07/11/2013' : 'G.S.R. 462(E) of 22/06/1982', added_by_id: null,
    source: { document: RULES_DOC, page: 583, url: RULES_URL },
  });
});

// Later notifications.
const notices = readJson('notifications.json');
const byId = new Map(entries.map((e) => [e.id, e]));
for (const n of notices) {
  const text = n.scan ? null : squash(pdfText(n.file));
  for (const p of n.proof ?? []) must(text.includes(squash(p)), `${n.number}: "${p}" not found in ${n.file}`);
  must(n.scan || text.includes(squash(n.number.replace('G.S.R. ', 'G.S.R.'))), `${n.number} not found in ${n.file}`);
  n.add?.names.forEach((name, i) => {
    const serial = n.add.from + i;
    must(text.includes(squash(`${serial}. ${name}`)), `${n.number}: "${serial}. ${name}" not found`);
    const entry = {
      id: `${n.add.schedule.toLowerCase()}-${serial}`, schedule: n.add.schedule, serial, printed_name: name,
      in_force_from: n.in_force_from, in_force_from_note: n.in_force_note ?? null, omitted_from: null, omitted_by: null, omitted_by_id: null,
      added_by: n.number, added_by_id: n.id, source: { document: `${n.number}, ${n.date.split('-').reverse().join('/')}`, page: null, url: noticeUrl(n.num_id) },
    };
    must(!byId.has(entry.id), `Duplicate ${entry.id}`);
    entries.push(entry); byId.set(entry.id, entry);
  });
  for (const id of n.omit ?? []) Object.assign(byId.get(id), { omitted_from: n.in_force_from, omitted_by: n.number, omitted_by_id: n.id });
}

// Our additions, kept apart from the printed text.
const spell = readJson('spellings.json');
const CLASS_IDS = ['h-31', 'h-32', 'h-35', 'h-50', 'h-134', 'h-137', 'h-178', 'h-219', 'h-236', 'h-251', 'h-260', 'h-264', 'h-346', 'h-387', 'h-388', 'h-397', 'h-404', 'h-428', 'h1-52'];
const CONTRACEPTIVE = 'Not covered by Schedule H when it is one of the contraceptive tablets listed at serial 15 of Schedule K (Note 6, G.S.R. 135(E)).';
const NOTES = {
  'h-50': 'Note 2 of Schedule H also covers the salts, esters and derivatives of this substance.',
  'x-6': 'Combinations that the Licensing Authority exempts from Schedule X are covered by Schedule H (Schedule H, Note 1).',
  'h-101': CONTRACEPTIVE, 'h-142': CONTRACEPTIVE, 'h-186': CONTRACEPTIVE,
  'h-107': 'The 2016 copy prints no name for this omitted entry.', 'h-269': 'The 2016 copy prints no name for this omitted entry.',
  'h-145': 'The 2016 copy prints no name here and credits G.S.R. 588(E), but that notification does not list this entry.',
  'x-12': 'The 2016 copy prints no name for this omitted entry.', 'x-13': 'The 2016 copy prints no name for this omitted entry.',
};
for (const id of [...Object.keys(spell.corrected), ...Object.keys(spell.other_names), ...Object.keys(spell.unsettled), ...CLASS_IDS]) must(byId.has(id) || entries.some((e) => e.id === id), `Unknown entry ${id}`);
const out = entries.map((e) => ({
  id: e.id, schedule: e.schedule, serial: e.serial, printed_name: e.printed_name,
  usual_spelling: spell.corrected[e.id] ?? null, other_names: spell.other_names[e.id] ?? [],
  kind: CLASS_IDS.includes(e.id) ? 'group' : 'substance',
  in_force_from: e.in_force_from, in_force_from_note: e.in_force_from_note, omitted_from: e.omitted_from, omitted_by: e.omitted_by, omitted_by_id: e.omitted_by_id,
  added_by: e.added_by, added_by_id: e.added_by_id, note: NOTES[e.id] ?? (spell.unsettled[e.id] ? `Name not settled by us: ${spell.unsettled[e.id]}` : null), source: e.source,
}));
must(new Set(out.map((e) => e.id)).size === out.length, 'Duplicate entry id');

// Medicines and forms that only a note names. They have no serial, so they are kept apart from the entries.
const noticeById = new Map(notices.map((n) => [n.id, n]));
const fromNotice = (id) => {
  const n = noticeById.get(id);
  return { in_force_from: n.in_force_from, added_by: n.number, added_by_id: n.id, source: { document: `${n.number}, ${n.date.split('-').reverse().join('/')}`, page: null, url: noticeUrl(n.num_id) } };
};
const xNote = readJson('rules.json').X.notes[0];
must(squash(pages[xNote.page - 1]).includes(squash('Any stereoisometric form of the substance specified in this Schedule')), 'Schedule X Note 1 not found');
const noteTerms = [
  { id: 'h-note-4-hydroquinone', schedule: 'H', printed_name: 'Hydroquinone', other_names: ['Topical hydroquinone', 'Hydroquinone cream'], ...fromNotice('gsr-186e-2019'),
    note: 'Named in Note 4 of Schedule H, not in the list: salts, esters, derivatives and preparations containing Hydroquinone for topical or external use are covered.' },
  { id: 'h-note-4-steroids', schedule: 'H', printed_name: 'Steroids for topical or external use', other_names: ['Steroids', 'Steroid', 'Topical steroids', 'Steroid creams'], ...fromNotice('gsr-408e-2018'),
    note: 'Named in Note 4 of Schedule H, not in the list: salts, esters, derivatives and preparations containing steroids for topical or external use are covered.' },
  { id: 'x-note-1', schedule: 'X', printed_name: 'Any stereoisomeric form or salt of a Schedule X substance, and preparations containing it', other_names: [],
    in_force_from: '1982-06-22', added_by: 'Schedule X, Note 1', added_by_id: null, source: { document: RULES_DOC, page: xNote.page, url: RULES_URL },
    in_force_from_note: 'Date of G.S.R. 462(E), which inserted Schedule X. The note may be later.', note: 'From Note 1 of Schedule X.' },
].map((t) => ({ serial: null, usual_spelling: null, kind: 'note', in_force_from_note: null, omitted_from: null, omitted_by: null, omitted_by_id: null, ...t }));

const changes = notices.map(({ num_id, file, proof, scan, add, omit, ...n }) => ({
  ...n, in_force_note: n.in_force_note ?? null,
  adds: out.filter((e) => e.added_by_id === n.id).map((e) => ({ id: e.id, name: e.printed_name })),
  removes: out.filter((e) => e.omitted_by_id === n.id && e.printed_name).map((e) => ({ id: e.id, name: e.printed_name })),
  proposes: n.proposes ?? [], url: noticeUrl(num_id),
}));

// Selling and label rules. Rule 65 wording is checked against the 2016 copy, labels against G.S.R. 408(E).
const labelText = squash(pdfText('GSR408E_2018-04-26_rule97_steroid_note.pdf'));
const schedules = Object.values(readJson('rules.json')).map((s) => {
  must(labelText.includes(squash(s.label.proof)), `Schedule ${s.id} label not found in G.S.R. 408(E)`);
  const { proof: _label, ...label } = s.label;
  const rules = s.rules.map(({ proof, ...rule }) => {
    must(squash(pages[rule.page - 1]).includes(squash(proof)), `Rule ${rule.rule} wording not found on page ${rule.page}`);
    return rule;
  });
  return { ...s, label, rules };
});

const FILES = {
  [RULES]: [RULES_URL, '2016-12-31'],
  'GSR42E_2017-01-17_ScheduleH.pdf': [noticeUrl('MTAyMQ=='), '2017-01-17'], 'GSR1357E_2017-11-01_ScheduleH.pdf': [noticeUrl('OTY2'), '2017-11-01'],
  'GSR144E_2017-02-17_oseltamivir_s26B.pdf': [noticeUrl('OTk3'), '2017-02-17'], 'GSR219E_2020-03-26_HCQ_s26B.pdf': [noticeUrl('NjMyNw=='), '2020-03-26'],
  ...Object.fromEntries(notices.map((n) => [n.file, [noticeUrl(n.num_id), n.date]])),
};
const sources = readdirSync(SRC).filter((f) => f.endsWith('.pdf')).sort().map((file) => {
  must(FILES[file], `No URL recorded for ${file}`);
  return { file, url: FILES[file][0], date: FILES[file][1], sha256: createHash('sha256').update(readFileSync(path.join(SRC, file))).digest('hex') };
});

const meta = {
  name: 'India Medicine Schedules API',
  attribution: 'Central Drugs Standard Control Organisation (CDSCO), Ministry of Health and Family Welfare, Government of India: Drugs Rules, 1945 and Gazette notifications',
  source: 'Drugs Rules, 1945 (CDSCO copy to 31/12/2016) and later Gazette notifications on cdsco.gov.in',
  source_url: 'https://cdsco.gov.in/opencms/opencms/en/Notifications/Gazette-Notifications/',
  license: 'Gazette matter, reproducible under section 52(1)(q) of the Copyright Act, 1957',
  latest_fetched_at: `${CHECKED_ON}T16:00:00.000Z`,
  checked_on: CHECKED_ON,
  completeness: 'Probably complete, not certified. We searched the text of the CDSCO Gazette list from January 2017 to 26/12/2026; eight scanned or non-text files and one missing file in that list could not be searched.',
  disclaimer: 'Information only, not legal or medical advice. A name that is not found here may still need a prescription. Check the current Rules before you act.',
  counts: { entries: out.length, named_entries: out.filter((e) => e.printed_name).length, schedule_h_serials: out.filter((e) => e.schedule === 'H').length, schedule_h1_serials: out.filter((e) => e.schedule === 'H1').length, schedule_x_names: out.filter((e) => e.schedule === 'X' && e.printed_name).length, notifications: changes.length },
  sources,
};

mkdirSync(DATA, { recursive: true });
for (const [name, value] of Object.entries({ entries: out, note_terms: noteTerms, changes, schedules, meta })) writeFileSync(path.join(DATA, `${name}.json`), `${JSON.stringify(value, null, 1)}\n`);
console.log(JSON.stringify(meta.counts));
