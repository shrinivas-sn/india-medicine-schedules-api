'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { createApp } = require('../src/app');

const on = (date) => () => new Date(`${date}T06:00:00.000Z`);

function start(options = {}) {
  const { app } = createApp({ quiet: true, rateLimit: false, now: on('2026-12-26'), ...options });
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => resolve({ url: `http://127.0.0.1:${server.address().port}`, close: () => new Promise((r) => server.close(r)) }));
  });
}

async function withApi(options, run) {
  const srv = await start(options);
  try {
    await run(async (p) => {
      const res = await fetch(`${srv.url}${p}`, { headers: { Accept: 'application/json' } });
      return { status: res.status, headers: res.headers, body: await res.json() };
    });
  } finally {
    await srv.close();
  }
}

test('root and health answer 200, never cached, with CORS', () => withApi({}, async (get) => {
  for (const p of ['/', '/health']) {
    const r = await get(p);
    assert.equal(r.status, 200);
    assert.equal(r.body.data.status, 'operational');
    assert.equal(r.headers.get('access-control-allow-origin'), '*');
    assert.equal(r.headers.get('cache-control'), 'no-store');
  }
}));

test('a medicine moved from H to H1 shows H1 now and H as omitted', () => withApi({}, async (get) => {
  const { status, body } = await get('/v1/medicines/alprazolam');
  assert.equal(status, 200);
  assert.deepEqual(body.data.schedules_now, ['H1']);
  assert.match(body.data.rules_now[0].summary, /separate register/);
  assert.deepEqual(body.data.entries.map((e) => [e.id, e.status]), [['h-15', 'omitted'], ['h1-1', 'in_force']]);
  assert.match(body.meta.completeness, /Probably complete/);
  assert.equal(body.meta.checked_on, '2026-12-26');
}));

test('salts, usual spellings and odd spacing find the entry', () => withApi({}, async (get) => {
  const expect = {
    'cefixime%20trihydrate': 'h1-9', '%20%20ALLOPURINOL%20': 'h-13', tobramycin: 'h-503', 'ketamine': 'x-4', diclofenac: 'h-149', prednisolone: 'h-410',
    insulin: 'h-250', 'Sulfasalazine': 'h-444', 'salbutamol%20sulfate': 'h-443', isoniazid: 'h1-31', 'hydrocortisone': 'h-241', methotrexate: 'h-316',
  };
  for (const [name, id] of Object.entries(expect)) {
    const r = await get(`/v1/medicines/${name}`);
    assert.equal(r.status, 200, name);
    assert.ok(r.body.data.entries.some((e) => e.id === id), `${name} should find ${id}`);
  }
}));

test('every named entry can be looked up by its printed name and usual spelling', () => withApi({}, async (get) => {
  for (const e of require('../../data/entries.json').filter((x) => x.printed_name && x.printed_name.length <= 100)) {
    for (const name of [e.printed_name, e.usual_spelling].filter(Boolean)) {
      const r = await get(`/v1/medicines/${encodeURIComponent(name)}`);
      assert.equal(r.status, 200, name);
      assert.ok(r.body.data.entries.some((x) => x.id === e.id && x.match === 'exact'), name);
    }
  }
}));

test('not listed never reads as safe, and points to group entries and close names', () => withApi({}, async (get) => {
  const r = await get('/v1/medicines/amoxicillin');
  assert.equal(r.status, 404);
  assert.equal(r.body.error.code, 'NOT_LISTED');
  assert.match(r.body.error.message, /not listed here/);
  assert.match(r.body.error.message, /does not mean it can be sold without a prescription/);
  assert.ok(r.body.error.group_entries.some((g) => g.name === 'Antibiotics'));
  assert.equal(r.headers.get('cache-control'), 'no-store');
  const typo = await get('/v1/medicines/alprazolem');
  assert.equal(typo.status, 404);
  assert.equal(typo.body.error.closest_names[0], 'Alprazolam');
  const hcq = await get('/v1/medicines/Hydroxychloroquine%20sulphate');
  assert.equal(hcq.body.error.related_order.number, 'G.S.R. 219(E)');
}));

test('start dates decide the status', async () => {
  const id = '/v1/schedules/H1?limit=100&status=not_yet_in_force';
  await withApi({}, async (get) => {
    const r = await get(id);
    assert.deepEqual(r.body.data.entries.map((e) => e.id), ['h1-52']);
    assert.equal(r.body.meta.as_of, '2026-12-26');
    assert.deepEqual((await get('/v1/medicines/pregabalin')).body.data.schedules_now, ['H1']);
    assert.equal((await get('/v1/changes?status=not_yet_in_force')).body.data[0].id, 'gsr-607e-2026');
  });
  await withApi({ now: on('2027-02-01') }, async (get) => assert.equal((await get(id)).body.meta.total, 0));
  await withApi({ now: on('2026-11-01') }, async (get) => {
    const r = await get('/v1/medicines/pregabalin');
    assert.deepEqual(r.body.data.schedules_now, []);
    assert.match(r.body.data.read_with_care.join(' '), /does not mean/);
  });
});

test('a draft is shown as a proposal, not as the law', () => withApi({}, async (get) => {
  const { body } = await get('/v1/medicines/gabapentin');
  assert.deepEqual(body.data.schedules_now, ['H']);
  assert.equal(body.data.proposed_changes[0].id, 'gsr-745e-2026');
}));

test('search needs q, pages results and rejects bad input', () => withApi({}, async (get) => {
  const r = await get('/v1/medicines?q=cef&schedule=h1&limit=5');
  assert.equal(r.status, 200);
  assert.equal(r.body.data.length, 5);
  assert.ok(r.body.meta.total >= 12);
  const none = await get('/v1/medicines?q=zzzz');
  assert.equal(none.status, 200);
  assert.match(none.body.meta.note, /does not mean/);
  const bad = {
    '/v1/medicines': 400, '/v1/medicines?q=': 400, '/v1/medicines?q=%20%20': 400, '/v1/medicines?q=a': 400, '/v1/medicines?q=cef&q=met': 400, '/v1/medicines?q[a]=1': 400,
    [`/v1/medicines?q=${'a'.repeat(101)}`]: 400, '/v1/medicines?q=cef&limit=0': 400, '/v1/medicines?q=cef&limit=-1': 400, '/v1/medicines?q=cef&limit=101': 400,
    '/v1/medicines?q=cef&limit=ten': 400, '/v1/medicines?q=cef&offset=-1': 400, '/v1/medicines?q=cef&schedule=Z': 404, '/v1/medicines?q=cef&status=maybe': 404,
    [`/v1/medicines/${'a'.repeat(101)}`]: 400, '/v1/medicines/%20': 400, '/v1/medicines/%25': 400, '/v1/medicines/%E0%A4%A': 400,
    '/v1/schedules/G': 404, '/v1/schedules/H?status=maybe': 404, '/v1/changes?schedule=Q': 404, '/v1/nope': 404, '/nope': 404,
  };
  for (const [p, status] of Object.entries(bad)) {
    const b = await get(p);
    assert.equal(b.status, status, p);
    assert.equal(b.body.success, false, p);
    assert.equal(b.headers.get('cache-control'), 'no-store', p);
  }
  assert.deepEqual((await get('/v1/schedules/G')).body.error.valid_values, ['H', 'H1', 'X']);
  assert.equal((await get(`/v1/medicines/${encodeURIComponent('पैरासिटामोल')}`)).body.error.code, 'NOT_LISTED');
}));

test('schedules carry rules, label and notes', () => withApi({}, async (get) => {
  assert.equal((await get('/v1/schedules')).body.data.length, 3);
  const h = (await get('/v1/schedules/schedule-h?limit=1')).body.data;
  assert.equal(h.id, 'H');
  assert.match(h.notes.find((n) => n.note === 4).text, /steroids or Hydroquinone/);
  const x = (await get('/v1/schedules/x')).body;
  assert.equal(x.meta.total, 16);
  assert.match(x.data.summary, /duplicate/);
}));

test('successful answers are cached for a day and vercel.json does not override that', () => withApi({}, async (get) => {
  for (const p of ['/v1/medicines?q=cef', '/v1/medicines/codeine', '/v1/schedules', '/v1/schedules/x', '/v1/changes', '/v1/meta']) {
    assert.equal((await get(p)).headers.get('cache-control'), 'public, max-age=0, s-maxage=86400', p);
  }
  const vercel = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', '..', 'vercel.json'), 'utf8'));
  assert.ok(!vercel.headers.some((h) => h.source.startsWith('/v1') && h.headers.some((x) => x.key === 'Cache-Control')));
}));

test('rate limiter answers 429 in JSON', () => withApi({ rateLimit: true, rateLimitMax: 1 }, async (get) => {
  assert.equal((await get('/v1/schedules')).status, 200);
  const limited = await get('/v1/schedules');
  assert.equal(limited.status, 429);
  assert.equal(limited.body.error.code, 'RATE_LIMITED');
}));
