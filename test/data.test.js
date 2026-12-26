'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const data = (name) => require(path.join('..', 'data', name));
const entries = data('entries.json');
const changes = data('changes.json');
const meta = data('meta.json');
const get = (id) => entries.find((e) => e.id === id);
const named = (schedule) => entries.filter((e) => e.schedule === schedule && e.printed_name);

test('consolidated copy: 46 names in H1, 16 in X, 536 serials in H', () => {
  assert.equal(named('H1').filter((e) => e.serial <= 46).length, 46);
  assert.equal(named('X').length, 16);
  const h = entries.filter((e) => e.schedule === 'H' && e.serial <= 536);
  assert.deepEqual(h.map((e) => e.serial), Array.from({ length: 536 }, (_, i) => i + 1));
});

test('after later notifications: H ends at 552 and H1 at 52', () => {
  assert.equal(Math.max(...entries.filter((e) => e.schedule === 'H').map((e) => e.serial)), 552);
  assert.equal(Math.max(...entries.filter((e) => e.schedule === 'H1').map((e) => e.serial)), 52);
  assert.equal(entries.length, meta.counts.entries);
  assert.equal(changes.length, meta.counts.notifications);
});

test('no duplicate ids, no duplicate live names in one schedule, no empty required field', () => {
  assert.equal(new Set(entries.map((e) => e.id)).size, entries.length);
  const live = entries.filter((e) => e.printed_name && !e.omitted_from).map((e) => `${e.schedule}:${e.printed_name.toLowerCase()}`);
  assert.equal(new Set(live).size, live.length);
  for (const e of entries) {
    assert.match(e.in_force_from, /^\d{4}-\d{2}-\d{2}$/, e.id);
    assert.ok(e.added_by && e.source.document && e.source.url.startsWith('https://cdsco.gov.in/'), e.id);
    assert.ok(e.printed_name || (e.omitted_from && e.note), e.id);
    if (e.omitted_from) assert.ok(e.omitted_from > e.in_force_from && e.omitted_by, e.id);
  }
});

test('names keep no footnote digits, brackets or page text', () => {
  for (const e of entries.filter((x) => x.printed_name)) {
    assert.doesNotMatch(e.printed_name, /[[\]*{}]|G\.S\.R|Omitted|^\d(?!-fluorouracil)/, e.id);
  }
});

// Second source: G.S.R. 588(E) of 2013 lists by name what it removes from H. The base list is the separate 2016 copy.
test('every name G.S.R. 588(E) removed from H is in H1', () => {
  const removed = entries.filter((e) => e.omitted_by_id === 'gsr-588e-2013' && e.printed_name);
  assert.equal(removed.length, 26);
  const h1 = named('H1').map((e) => e.printed_name.toLowerCase());
  for (const e of removed) {
    const usual = (e.usual_spelling ?? e.printed_name).toLowerCase();
    assert.ok(h1.some((n) => usual.startsWith(n)), e.printed_name);
  }
});

test('facts stated in a second Gazette notification', () => {
  // G.S.R. 795(E): "the entry at serial number 382 relating to Oxytocin", "after entry at serial number 46".
  assert.equal(get('h-382').printed_name, 'Oxytocin');
  assert.equal(get('h-382').omitted_from, '2018-09-01');
  assert.equal(get('h1-47').in_force_from, '2018-09-01');
  // G.S.R. 607(E): 'after the entry "51. Pregabalin"'.
  assert.equal(get('h1-51').printed_name, 'Pregabalin');
  // G.S.R. 153(E): serials 538 to 551 were inserted by G.S.R. 277(E).
  assert.ok(entries.filter((e) => e.schedule === 'H' && e.serial >= 538 && e.serial <= 551).every((e) => e.added_by_id === 'gsr-277e-2018'));
  // G.S.R. 42(E) and 1357(E), the drafts: 537 Etizolam and 538 Alclometasone.
  assert.equal(get('h-537').printed_name, 'Etizolam');
  assert.equal(get('h-538').printed_name, 'Alclometasone');
});

test('future and draft changes are not shown as in force', () => {
  assert.equal(get('h1-52').in_force_from, '2027-01-10');
  const draft = changes.find((c) => c.id === 'gsr-745e-2026');
  assert.equal(draft.status, 'draft');
  assert.deepEqual(draft.adds, []);
  assert.ok(!named('H1').some((e) => /gabapentin|zopiclone/i.test(e.printed_name)));
});

test('every source file has a URL, a date and a SHA-256', () => {
  assert.ok(meta.sources.length >= 18);
  for (const s of meta.sources) {
    assert.match(s.sha256, /^[0-9a-f]{64}$/);
    assert.match(s.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(s.url.startsWith('https://cdsco.gov.in/'));
  }
});
