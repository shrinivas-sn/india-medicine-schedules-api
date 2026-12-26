const SCHEDULE = { name: 'schedule', in: 'query', required: false, description: 'H, H1 or X' };
const LIMIT = { name: 'limit', in: 'query', required: false, description: '1 to 100, default 20' };
const OFFSET = { name: 'offset', in: 'query', required: false, description: 'Number of rows to skip, default 0' };

export const API_ENDPOINTS = [
  {
    id: 'medicine',
    method: 'GET',
    path: '/v1/medicines/{name}',
    summary: 'Look up one medicine. Returns the schedules it is in today, the selling and label rules, every past and future entry with dates, and draft changes.',
    params: [{ name: 'name', in: 'path', required: true, description: 'Generic name, with or without the salt. Brand names are not covered.' }],
    example: '/v1/medicines/alprazolam',
    note: 'A name that is not listed answers 404 NOT_LISTED with the group entries that may still cover it, and different medicines with a similar spelling. It never means that no prescription is needed.',
  },
  {
    id: 'medicines',
    method: 'GET',
    path: '/v1/medicines',
    summary: 'Search names by any part of the name, usual spelling or other name.',
    params: [
      { name: 'q', in: 'query', required: true, description: 'Part of a name, at least 2 characters' },
      SCHEDULE,
      { name: 'status', in: 'query', required: false, description: 'in_force, not_yet_in_force or omitted' },
      LIMIT,
      OFFSET,
    ],
    example: '/v1/medicines?q=cef&schedule=H1',
  },
  {
    id: 'schedules',
    method: 'GET',
    path: '/v1/schedules',
    summary: 'The three schedules with a one-line rule and the number of entries in force today.',
    params: [],
    example: '/v1/schedules',
  },
  {
    id: 'schedule',
    method: 'GET',
    path: '/v1/schedules/{id}',
    summary: 'One schedule: selling rules with rule numbers, label text, the notes that widen or narrow it, and its entries.',
    params: [
      { name: 'id', in: 'path', required: true, description: 'H, H1 or X' },
      { name: 'status', in: 'query', required: false, description: 'in_force (default), not_yet_in_force, omitted or all' },
      LIMIT,
      OFFSET,
    ],
    example: '/v1/schedules/H1?limit=100',
  },
  {
    id: 'changes',
    method: 'GET',
    path: '/v1/changes',
    summary: 'Gazette notifications that changed these schedules, newest first, with start dates and what each one added or removed.',
    params: [SCHEDULE, { name: 'status', in: 'query', required: false, description: 'in_force, not_yet_in_force or draft' }],
    example: '/v1/changes?schedule=H1',
  },
  {
    id: 'meta',
    method: 'GET',
    path: '/v1/meta',
    summary: 'Every source file with its address, date and SHA-256, the date we last checked, and what the list may be missing.',
    params: [],
    example: '/v1/meta',
  },
];

export const ERROR_CODES = [
  ['400', 'MISSING_PARAM', 'Search was called without q.'],
  ['400', 'INVALID_PARAM', 'A value is too short, too long, repeated, not a whole number, or out of range.'],
  ['404', 'NOT_LISTED', 'The name is not listed here. The answer carries group entries, different medicines with a similar spelling, and a warning.'],
  ['404', 'UNKNOWN_SCHEDULE', 'The schedule is not H, H1 or X. The answer lists the valid values.'],
  ['404', 'UNKNOWN_STATUS', 'The status is not known. The answer lists the valid values.'],
  ['404', 'NOT_FOUND', 'No such endpoint.'],
  ['429', 'RATE_LIMITED', 'More than 100 requests in 15 minutes from one address on one server instance.'],
];
