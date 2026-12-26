'use strict';

const fs = require('node:fs');
const path = require('node:path');

const DEFAULT_DATA_DIR = path.resolve(__dirname, '..', '..', 'data');
const SCHEDULE_IDS = ['H', 'H1', 'X'];
const STATUSES = ['in_force', 'not_yet_in_force', 'omitted'];
const MAX_TEXT = 100;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;
// Salt and ester words. "Cefixime trihydrate" and "Cefixime" are treated as one substance for matching.
const SALT_WORDS = new Set(`acetate acetonide anhydrous axetil besilate besylate bisulphate bisulfate bromide butyrate calcium camsylate carbonate chloride citrate decanoate dihydrate dihydrochloride dipropionate disodium enanthate fumarate furoate hydrobromide hydrochloride hcl lactate magnesium malate maleate mesilate mesylate mofetil monohydrate nitrate olamine pentahydrate phosphate pivoxil potassium propionate proxetil sodium stearate stearoylglycolate succinate sulfate sulphate tartrate tosylate trihydrate trometamol tromethamine undecanoate valerate 17`.split(' '));

// Orders made under section 26B of the Act: the drug is not in the Schedule's own list because of them.
const RELATED_ORDERS = {
  hydroxychloroquine: {
    number: 'G.S.R. 219(E)', date: '2020-03-26',
    says: 'Retail sale of any preparation containing Hydroxychloroquine follows the conditions for Schedule H1 drugs. We did not check whether this order is still in force.',
    url: 'https://cdsco.gov.in/opencms/opencms/system/modules/CDSCO.WEB/elements/download_file_division.jsp?num_id=NjMyNw==',
  },
};

class ApiError extends Error {
  constructor(status, code, message, extra = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.extra = extra;
  }
}

const normalise = (s) => s.normalize('NFKC').toLowerCase().replace(/sulph/g, 'sulf').replace(/[^\p{L}\p{M}\p{N}%]+/gu, ' ').trim();
const compact = (s) => normalise(s).replace(/ /g, '');
const baseName = (s) => {
  const words = normalise(s.split(',')[0]).split(' '); // "Diphenoxylate, its salts" is Diphenoxylate
  const kept = words.filter((w) => !SALT_WORDS.has(w));
  return (kept.length ? kept : words).join('');
};

function scalar(value, name) {
  if (value === undefined || value === null) return null;
  if (typeof value !== 'string') throw new ApiError(400, 'INVALID_PARAM', `Parameter "${name}" must be a single value.`);
  const s = value.trim().replace(/\s+/g, ' ');
  if (s.length > MAX_TEXT) throw new ApiError(400, 'INVALID_PARAM', `Parameter "${name}" must be at most ${MAX_TEXT} characters.`);
  return s === '' ? null : s;
}

function wholeNumber(value, name, fallback, min, max) {
  const s = scalar(value, name);
  if (s === null) return fallback;
  const n = Number(s);
  if (!/^\d{1,6}$/.test(s) || n < min || n > max) throw new ApiError(400, 'INVALID_PARAM', `Parameter "${name}" must be a whole number from ${min} to ${max}.`);
  return n;
}

function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const next = [i];
    for (let j = 1; j <= b.length; j += 1) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

const dateInIndia = (now) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(now);

function createService(options = {}) {
  const dataDir = options.dataDir ?? DEFAULT_DATA_DIR;
  const read = (name) => JSON.parse(fs.readFileSync(path.join(dataDir, `${name}.json`), 'utf8'));
  const [entries, changes, schedules, meta] = ['entries', 'changes', 'schedules', 'meta'].map(read);
  const today = () => dateInIndia(options.now ? options.now() : new Date());

  const allNames = (e) => [e.printed_name, e.usual_spelling, ...e.other_names].filter(Boolean);
  const index = entries.filter((e) => e.printed_name).map((entry) => {
    const names = allNames(entry);
    return { entry, exact: names.map(compact), base: names.map(baseName), text: names.map(normalise) };
  });

  const statusOf = (e, date) => {
    if (e.omitted_from && e.omitted_from <= date) return 'omitted';
    return e.in_force_from <= date ? 'in_force' : 'not_yet_in_force';
  };
  const view = (e, date) => ({
    id: e.id, name: e.usual_spelling ?? e.printed_name, printed_name: e.printed_name, other_names: e.other_names,
    schedule: e.schedule, serial: e.serial, kind: e.kind, status: statusOf(e, date),
    in_force_from: e.in_force_from, in_force_from_note: e.in_force_from_note,
    omitted_from: e.omitted_from, omitted_by: e.omitted_by, added_by: e.added_by, note: e.note, source: e.source,
  });
  const caution = (date) => ({ as_of: date, checked_on: meta.checked_on, completeness: meta.completeness, disclaimer: meta.disclaimer });

  function parseSchedule(raw) {
    const s = scalar(raw, 'schedule');
    if (s === null) return null;
    const id = s.toUpperCase().replace(/^SCHEDULE[\s-]*/, '').replace(/[\s-]/g, '');
    if (!SCHEDULE_IDS.includes(id)) throw new ApiError(404, 'UNKNOWN_SCHEDULE', `Unknown schedule "${s}". Valid values: ${SCHEDULE_IDS.join(', ')}.`, { valid_values: SCHEDULE_IDS });
    return id;
  }
  function parseStatus(raw, valid) {
    const s = scalar(raw, 'status');
    if (s === null) return null;
    const status = s.toLowerCase().replace(/[\s-]/g, '_');
    if (!valid.includes(status)) throw new ApiError(404, 'UNKNOWN_STATUS', `Unknown status "${s}". Valid values: ${valid.join(', ')}.`, { valid_values: valid });
    return status;
  }
  const page = (rows, query) => {
    const limit = wholeNumber(query.limit, 'limit', DEFAULT_LIMIT, 1, MAX_LIMIT);
    const offset = wholeNumber(query.offset, 'offset', 0, 0, 100000);
    return { rows: rows.slice(offset, offset + limit), meta: { total: rows.length, limit, offset } };
  };

  function closest(text) {
    const q = compact(text);
    return index
      .map(({ entry, exact, base }) => ({ entry, d: Math.min(...[...exact, ...base].map((n) => distance(q, n))) }))
      .filter(({ d }) => d <= Math.max(2, Math.floor(q.length / 3)))
      .sort((a, b) => a.d - b.d || a.entry.id.localeCompare(b.entry.id))
      .map(({ entry }) => entry.usual_spelling ?? entry.printed_name)
      .filter((name, i, list) => list.indexOf(name) === i)
      .slice(0, 5);
  }

  return {
    meta,
    SCHEDULE_IDS,

    search(query) {
      const q = scalar(query.q, 'q');
      if (q === null) throw new ApiError(400, 'MISSING_PARAM', 'Parameter "q" is required: part of a medicine name, at least 2 characters. Example: /v1/medicines?q=cef');
      const needle = normalise(q);
      if (needle.length < 2) throw new ApiError(400, 'INVALID_PARAM', 'Parameter "q" needs at least 2 letters or digits.');
      const schedule = parseSchedule(query.schedule);
      const status = parseStatus(query.status, STATUSES);
      const date = today();
      const tight = needle.replace(/ /g, '');
      const rows = index
        .filter(({ text, exact }) => text.some((t) => t.includes(needle)) || exact.some((t) => t.includes(tight)))
        .map(({ entry }) => view(entry, date))
        .filter((r) => (!schedule || r.schedule === schedule) && (!status || r.status === status))
        .sort((a, b) => Number(normalise(b.name).startsWith(needle)) - Number(normalise(a.name).startsWith(needle)) || a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
      const result = page(rows, query);
      const extra = rows.length ? {} : { note: `No name containing "${q}" is listed here. That does not mean it can be sold without a prescription.` };
      return { data: result.rows, meta: { count: result.rows.length, ...result.meta, q, ...(schedule && { schedule }), ...(status && { status }), ...extra, ...caution(date) } };
    },

    medicine(raw) {
      const name = scalar(raw, 'name');
      if (name === null || normalise(name).length < 2) throw new ApiError(400, 'INVALID_PARAM', 'The medicine name needs at least 2 letters or digits.');
      const date = today();
      const wanted = compact(name);
      const wantedBase = baseName(name);
      const hits = index.filter(({ exact, base }) => exact.includes(wanted) || base.includes(wantedBase));
      if (hits.length === 0) {
        const order = RELATED_ORDERS[wantedBase];
        throw new ApiError(404, 'NOT_LISTED',
          `"${name}" is not listed here by name in Schedule H, H1 or X. This does not mean it can be sold without a prescription: it may fall under a group entry, be listed under another name, or be covered by another rule.`,
          {
            closest_names: closest(name),
            group_entries: entries.filter((e) => e.kind === 'group' && statusOf(e, date) === 'in_force').map((e) => ({ id: e.id, schedule: e.schedule, name: e.usual_spelling ?? e.printed_name })),
            ...(order && { related_order: order }),
            ...caution(date),
          });
      }
      const rows = hits.map(({ entry, exact }) => ({ match: exact.includes(wanted) ? 'exact' : 'same_base_name', ...view(entry, date) }));
      const current = SCHEDULE_IDS.filter((id) => rows.some((r) => r.schedule === id && r.status === 'in_force'));
      const live = rows.filter((r) => r.status === 'in_force');
      const proposed = changes.filter((c) => c.status === 'draft' && c.proposes.some((p) => hits.some(({ base }) => base.includes(baseName(p)))));
      return {
        data: {
          query: name,
          schedules_now: current,
          rules_now: schedules.filter((s) => current.includes(s.id)).map(({ id, title, summary, label, notes }) => ({ schedule: id, title, summary, label, notes })),
          entries: rows,
          proposed_changes: proposed.map(({ id, number, date: on, summary, url }) => ({ id, number, date: on, summary, url })),
          read_with_care: [
            ...(live.length && live.every((r) => r.match !== 'exact') ? ['The Schedule prints a different salt or form of this name. Check that it is the same substance.'] : []),
            ...(current.length ? ['The notes of the Schedule decide which salts and preparations are covered, for example skin creams.'] : ['No entry is in force for this name today. This does not mean it can be sold without a prescription.']),
          ],
        },
        meta: { count: rows.length, ...caution(date) },
      };
    },

    listSchedules() {
      const date = today();
      const data = schedules.map(({ id, title, summary }) => ({
        id, title, summary, entries_in_force: entries.filter((e) => e.schedule === id && e.printed_name && statusOf(e, date) === 'in_force').length,
      }));
      return { data, meta: { count: data.length, ...caution(date) } };
    },

    schedule(raw, query) {
      const id = parseSchedule(raw);
      const status = parseStatus(query.status, [...STATUSES, 'all']) ?? 'in_force';
      const date = today();
      const rows = entries.filter((e) => e.schedule === id).map((e) => view(e, date)).filter((r) => status === 'all' || r.status === status);
      const result = page(rows, query);
      return { data: { ...schedules.find((s) => s.id === id), entries: result.rows }, meta: { count: result.rows.length, ...result.meta, status, ...caution(date) } };
    },

    changes(query) {
      const schedule = parseSchedule(query.schedule);
      const status = parseStatus(query.status, ['in_force', 'not_yet_in_force', 'draft']);
      const date = today();
      const data = changes
        .map((c) => ({ ...c, status: c.status === 'draft' ? 'draft' : c.in_force_from <= date ? 'in_force' : 'not_yet_in_force' }))
        .filter((c) => (!schedule || c.schedules.includes(schedule)) && (!status || c.status === status))
        .sort((a, b) => b.date.localeCompare(a.date));
      return { data, meta: { count: data.length, ...(schedule && { schedule }), ...(status && { status }), ...caution(date) } };
    },
  };
}

module.exports = { ApiError, createService };
