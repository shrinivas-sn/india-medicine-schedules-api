import { execFileSync } from 'node:child_process';
import { existsSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const FRONTEND = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(FRONTEND, 'public', 'og-image.png');
const TMP_HTML = join(FRONTEND, '.og-image-render.html');

const BROWSER_CANDIDATES = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);

const html = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      body { margin: 0; width: 1200px; height: 630px; box-sizing: border-box; padding: 60px 70px; background: #fff; color: #1c1b1a; font-family: Verdana, sans-serif; }
      .box { height: 100%; box-sizing: border-box; border: 10px solid #b01020; padding: 44px 52px; display: flex; flex-direction: column; justify-content: space-between; }
      .rx { font-size: 96px; font-weight: 700; color: #b01020; line-height: 1; }
      h1 { font-size: 58px; line-height: 1.15; margin: 0 0 18px; }
      p { font-size: 29px; line-height: 1.4; margin: 0; }
    </style>
  </head>
  <body>
    <div class="box">
      <div class="rx">Rx</div>
      <div>
        <h1>India Medicine Schedules API</h1>
        <p>Is a medicine Schedule H, H1 or X? The answer, the selling rule and the Gazette source, as JSON.</p>
      </div>
    </div>
  </body>
</html>`;

const browser = BROWSER_CANDIDATES.find((p) => existsSync(p));
if (!browser) throw new Error('No headless browser found. Set CHROME_PATH.');

writeFileSync(TMP_HTML, html, 'utf8');
try {
  execFileSync(
    browser,
    ['--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars', '--window-size=1200,630', `--screenshot=${OUT}`, `file://${TMP_HTML.replace(/\\/g, '/')}`],
    { stdio: 'pipe' },
  );
  console.log(`Saved ${OUT} (${statSync(OUT).size} bytes)`);
} finally {
  if (existsSync(TMP_HTML)) unlinkSync(TMP_HTML);
}
