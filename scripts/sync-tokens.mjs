import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const tokens = JSON.parse(readFileSync(new URL('tokens.json', root), 'utf8'));
const cssPath = new URL('ui.css', root);
const css = readFileSync(cssPath, 'utf8');
const declarations = [
  ['radius', tokens.control.radiusPx], ['min-height', tokens.control.minHeightPx],
  ['gap', tokens.layout.gapPx], ['space', tokens.layout.panelPaddingPx],
].map(([name, value]) => `    --mc-${name}: ${value}px;`).join('\n');
const pattern = /  \/\* Generated from tokens\.json\. \*\/\n  :root \{[^}]*\}/;
if (!pattern.test(css)) throw new Error('Missing generated token block');
const updated = css.replace(pattern, `  /* Generated from tokens.json. */\n  :root {\n${declarations}\n  }`);
if (process.argv.includes('--check')) {
  if (css !== updated) throw new Error('Run npm run generate to update ui.css');
} else writeFileSync(cssPath, updated);
