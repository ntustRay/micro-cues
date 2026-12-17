import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { actionButtonProps } from 'micro-cues';
import { createCuePlayer, cueNames, playCue } from 'micro-cues/audio';
import { iconPaths } from 'micro-cues/icons';
import { mountRecorder } from 'micro-cues/recorder';

test('imports in SSR and preserves action state for all consumers', async () => {
  assert.equal(typeof mountRecorder, 'function');
  assert.equal((await import('micro-cues/action-button')).actionButtonProps, actionButtonProps);
  for (const outcome of ['idle', 'success', 'error']) {
    assert.deepEqual(actionButtonProps(false, outcome), { 'data-mr-action': outcome, 'aria-busy': undefined });
    assert.deepEqual(actionButtonProps(true, outcome), { 'data-mr-action': 'busy', 'aria-busy': true });
  }
  assert.equal(await createCuePlayer().unlock(), false);
});

test('cues require unlock and stop cleanly', async (t) => {
  const nodes = [];
  const destinations = [];
  let openCount = 0;
  let closed = false;
  class Context {
    constructor() { openCount++; }
    state = 'suspended';
    currentTime = 4;
    destination = {};
    async resume() { this.state = 'running'; }
    async close() { this.state = 'closed'; closed = true; }
    createOscillator() {
      const oscillator = { frequency: {}, connect() {}, disconnect() {}, start(time) { this.at = time; }, stop(time) { this.end = time; } };
      nodes.push(oscillator);
      return oscillator;
    }
    createGain() {
      return { gain: { setValueAtTime() {}, linearRampToValueAtTime() {} }, connect(node) { destinations.push(node); }, disconnect() {} };
    }
  }
  t.after(() => { delete globalThis.AudioContext; });
  globalThis.AudioContext = Context;
  const player = createCuePlayer();
  assert.equal(openCount, 0);
  assert.equal(player.play('success'), false);
  assert.equal(await player.unlock(), true);
  assert.equal(await player.unlock(), true);
  assert.equal(openCount, 1);
  assert.equal(player.play('toString'), false);
  assert.equal(player.play('success'), true);
  assert.equal(nodes.length, 2);
  for (const node of nodes) { assert.ok(node.end > node.at); node.onended(); }
  player.dispose();
  player.dispose();
  assert.equal(closed, true);
  assert.equal(await player.unlock(), false);
  assert.equal(player.play('complete'), false);
  assert.equal(await createCuePlayer({ volume: 0 }).unlock(), false);
  const context = new Context();
  await context.resume();
  const bus = {};
  assert.ok(playCue(context, bus, "notice"));
  assert.deepEqual(destinations.slice(-2), [bus, bus]);
  for (const name of cueNames) {
    const before = nodes.length;
    assert.ok(playCue(context, bus, name), name);
    assert.ok(nodes.length > before, name);
    for (const note of nodes.slice(before)) {
      assert.ok(note.frequency.value > 0, name);
      assert.ok(note.at >= context.currentTime && note.end > note.at + .012, name);
      note.onended();
    }
  }
});

test('public preset names match TypeScript autocomplete', () => {
  for (const [entry, names] of [['icons', Object.keys(iconPaths)], ['audio', cueNames]]) {
    const source = readFileSync(new URL('../' + entry + '.d.ts', import.meta.url), 'utf8');
    const union = source.slice(0, source.indexOf(';'));
    assert.deepEqual([...union.matchAll(/'([^']+)'/g)].map(match => match[1]).sort(), [...names].sort());
  }
});

test('native notification sound is PCM with an accurate WAV header', () => {
  const wav = readFileSync(new URL(import.meta.resolve('micro-cues/assets/notice.wav')));
  assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
  assert.equal(wav.toString('ascii', 8, 12), 'WAVE');
  assert.equal(wav.readUInt16LE(20), 1);
  assert.equal(wav.readUInt16LE(22), 1);
  assert.equal(wav.readUInt32LE(24), 22050);
  assert.equal(wav.readUInt16LE(34), 16);
  assert.equal(wav.readUInt32LE(40), wav.length - 44);
});
