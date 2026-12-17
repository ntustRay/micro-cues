import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';

const root = new URL('../', import.meta.url);
const css = await readFile(new URL('ui.css', root));
const sample = `<!doctype html><html lang="en"><head><title>Smoke</title><link rel="stylesheet" href="/ui.css">
<style>:root { color-scheme: light dark } .consumer { border-radius: 3px }</style></head><body>
<button class="mc-button consumer">Button</button><button hidden class="mc-button" id="hidden">Hidden</button>
<dialog class="mc-dialog"><button>Close</button></dialog><span class="mc-spinner"></span>
<button class="mr-action-button" data-mr-action="busy">Working</button><output></output>
<script>
addEventListener('load', () => {
  const style = (selector, pseudo) => getComputedStyle(document.querySelector(selector), pseudo);
  const dialog = document.querySelector('dialog');
  dialog.showModal();
  document.querySelector('output').textContent = JSON.stringify({
    button: style('.mc-button').display, radius: style('.mc-button').borderRadius,
    hidden: style('#hidden').display, dialog: dialog.matches(':modal'),
    prefersReduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
    spinner: style('.mc-spinner').animationName,
    legacyBusy: style('.mr-action-button','::after').visibility,
  });
});
</script></body></html>`;

const server = createServer((request, response) => {
  const isCss = request.url === '/ui.css';
  response.setHeader('Content-Type', isCss ? 'text/css' : 'text/html; charset=utf-8');
  response.end(isCss ? css : sample);
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const profile = await mkdtemp(path.join(tmpdir(), 'mc-browser-'));
try {
  for (const reduced of [false, true]) {
    const args = ['--headless', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
      '--user-data-dir=' + profile, '--dump-dom'];
    if (reduced) args.push('--force-prefers-reduced-motion');
    args.push('http://127.0.0.1:' + server.address().port);
    const { stdout } = await promisify(execFile)(process.env.CHROME_BIN || 'chromium', args, { timeout: 30000 });
    const rendered = JSON.parse(stdout.match(/<output>([^<]*)<\/output>/)?.[1] || '{}');
    // The default run inherits the user's OS setting. The forced run must always reduce motion.
    const { prefersReduced, ...controls } = rendered;
    assert.equal(typeof prefersReduced, 'boolean');
    if (reduced) assert.equal(prefersReduced, true);
    assert.deepEqual(controls, {
      button: 'inline-flex', radius: '3px', hidden: 'none', dialog: true,
      spinner: prefersReduced ? 'none' : 'mc-rotate', legacyBusy: 'visible',
    });
  }
  console.log('Verified CSS cascade, native dialog, hidden controls, spinner and reduced motion.');
} finally {
  await new Promise(resolve => server.close(resolve));
  await rm(profile, { recursive: true, force: true });
}
