import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';

const root = new URL('../', import.meta.url);
const assets = new Map();
for (const file of ['ui.css', 'motion.css', 'icons.js', 'audio.js', 'examples/presets.html']) {
  assets.set('/' + file, await readFile(new URL(file, root), 'utf8'));
}
const motionNames = [...assets.get('/motion.css').matchAll(/@keyframes (mc-[a-z-]+)/g)].map(match => match[1]);
const sample = `<!doctype html><html lang="en"><head><title>Smoke</title><link rel="stylesheet" href="/ui.css">
<style>:root { color-scheme: light dark } .consumer { border-radius: 3px }</style></head><body>
<button class="mc-button consumer">Button</button><button hidden class="mc-button" id="hidden">Hidden</button>
<dialog class="mc-dialog"><button>Close</button></dialog><span class="mc-spinner"></span>
<button class="mr-action-button" data-mr-action="busy">Working</button><output></output>
<iframe title="Preset catalog" src="/examples/presets.html"></iframe>
<script type="module">
import { createIcon, iconPaths } from '/icons.js';
import { cueNames } from '/audio.js';
addEventListener('load', () => {
  const style = (selector, pseudo) => getComputedStyle(document.querySelector(selector), pseudo);
  const dialog = document.querySelector('dialog');
  dialog.showModal();
  const frame = document.querySelector('iframe');
  const catalog = frame.contentDocument;
  const preview = catalog.getElementById('sample');
  const names = [...catalog.querySelectorAll('#motion-list button')].map(button => {
    button.click();
    return frame.contentWindow.getComputedStyle(preview).animationName;
  });
  catalog.getElementById('stop').click();
  const namedIcon = createIcon('mic', { label: 'Recording' });
  const icons = [...catalog.querySelectorAll('#icon-list svg')];
  const language = catalog.getElementById('language');
  language.value = 'zh-Hant';
  language.dispatchEvent(new Event('change'));
  const translated = catalog.getElementById('stop').textContent === '停止動畫';
  const search = catalog.getElementById('filter');
  search.value = 'ZOOM';
  search.dispatchEvent(new Event('input'));
  const matches = [...catalog.querySelectorAll('#icon-list li:not([hidden])')].map(item => item.textContent);
  language.value = 'en';
  language.dispatchEvent(new Event('change'));
  document.querySelector('output').textContent = JSON.stringify({
    translated, matches, english: catalog.getElementById('stop').textContent,
    prefersReduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
    motions: names, stopped: preview.className === '',
    icons: icons.length === Object.keys(iconPaths).length && icons.every(svg =>
      svg.getAttribute('aria-hidden') === 'true' && svg.firstElementChild.getTotalLength() > 0),
    named: namedIcon.getAttribute('aria-label'), role: namedIcon.getAttribute('role'),
    soundButtons: catalog.querySelectorAll('#sound-list button').length === cueNames.length,
    button: style('.mc-button').display, radius: style('.mc-button').borderRadius,
    hidden: style('#hidden').display, dialog: dialog.matches(':modal'),
    spinner: style('.mc-spinner').animationName,
    legacyBusy: style('.mr-action-button','::after').visibility,
  });
});
</script></body></html>`;

const server = createServer((request, response) => {
  const type = { '.css': 'text/css', '.js': 'text/javascript' }[path.extname(request.url)];
  response.setHeader('Content-Type', type || 'text/html; charset=utf-8');
  response.end(assets.get(request.url) ?? sample);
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
    const { prefersReduced, ...controls } = rendered;
    assert.equal(typeof prefersReduced, 'boolean');
    if (reduced) assert.equal(prefersReduced, true);
    assert.deepEqual(controls, {
      translated: true, matches: ['zoom-in','zoom-out'], english: 'Stop animation',
      motions: prefersReduced ? motionNames.map(() => 'none') : motionNames,
      stopped: true, icons: true, named: 'Recording', role: 'img', soundButtons: true,
      button: 'inline-flex', radius: '3px', hidden: 'none', dialog: true,
      spinner: prefersReduced ? 'none' : 'mc-rotate', legacyBusy: 'visible',
    });
  }
  console.log('Verified CSS cascade, native dialog, hidden controls, spinner, preset catalog and reduced motion.');
} finally {
  await new Promise(resolve => server.close(resolve));
  await rm(profile, { recursive: true, force: true });
}
