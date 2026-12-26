import { GUIDES } from './guidesData.js';
import { SITE_NAME } from './site.js';

const PAGES = {
  '/': {
    title: `${SITE_NAME}: H, H1 and X`,
    description: 'Free, keyless REST API that tells you which Indian drug schedule (H, H1 or X) a medicine is in and the selling rule that follows.',
  },
  '/docs': {
    title: `API Docs | ${SITE_NAME}`,
    description: 'Endpoints, parameters, error codes and curl examples for looking up Schedule H, H1 and X medicines in India.',
  },
  '/playground': {
    title: `Playground | ${SITE_NAME}`,
    description: 'Send live requests for a medicine name, a schedule or a list of Gazette changes and read the JSON answer.',
  },
  '/guides': {
    title: `Guides | ${SITE_NAME}`,
    description: 'Short answers on Schedule H, H1 and X: how to check a medicine, how the three differ, and what was added to H1.',
  },
  '/status': {
    title: `Status and Sources | ${SITE_NAME}`,
    description: 'When the schedules were last checked, what may be missing, and every Gazette notification used with its start date.',
  },
  '/about': {
    title: `About and Contact | ${SITE_NAME}`,
    description: 'Why this API exists, how the schedules are read from the Drugs Rules and the Gazette, who built it, and how to report an error.',
  },
  '/404': {
    title: `Page Not Found | ${SITE_NAME}`,
    description: 'This page does not exist. Go back to the home page to look up a medicine.',
  },
};

export function metaForPath(route) {
  if (PAGES[route]) return PAGES[route];
  const guide = route.startsWith('/guides/') && GUIDES.find((g) => g.id === route.slice('/guides/'.length));
  return guide ? { title: guide.metaTitle, description: guide.summary, guide } : PAGES['/404'];
}
