import assert from "node:assert/strict";
import test from "node:test";
import { setImmediate as nextTurn } from "node:timers/promises";
import { mountRecorder } from "../recorder.js";

function fixture(getStream, options) {
  class Element extends EventTarget {
    children = [];
    append(...nodes) { this.children.push(...nodes); }
    pause() {}
    focus() { this.focused = true; }
    load() {}
    setAttribute(key, value) { this[key] = value; }
    removeAttribute(key) { delete this[key]; }
    remove() {}
  }
  const track = new EventTarget();
  let stops = 0;
  track.stop = () => { stops++; };
  const stream = { getTracks: () => [track], getAudioTracks: () => [track] };
  class Recorder {
    start() { this.state = "recording"; }
    stop() {
      this.state = "inactive";
      this.ondataavailable({ data: new Blob(["sample"], { type: "audio/webm" }) });
      queueMicrotask(() => this.onstop());
    }
  }
  let now = 0;
  let tick = () => {};
  const revoked = [];
  const view = Object.assign(new EventTarget(), {
    navigator: { mediaDevices: { getUserMedia: getStream ?? (async () => stream) } },
    MediaRecorder: Recorder, performance: { now: () => now },
    setInterval: (update) => { tick = update; return 1; },
    clearInterval: () => { tick = () => {}; },
    URL: { createObjectURL: () => "blob:clip", revokeObjectURL: (url) => revoked.push(url) },
  });
  const root = new Element();
  root.ownerDocument = { createElement: () => new Element(), defaultView: view };
  const busy = [];
  const dispose = mountRecorder(root, { maxSeconds: 2, onBusyChange: (value) => busy.push(value), ...options });
  const [row, audio] = root.children;
  const [button, clock, status, discard] = row.children;
  return {
    record: () => button.dispatchEvent(new Event("click")),
    advance: () => { now = 2000; tick(); }, revoked, stream, status, audio,
    button, clock, discard, row, view,
    stopped: () => stops, busy, dispose,
  };
}

test("duration limit produces one playable clip, releases the microphone and revokes on disposal", async () => {
  const widget = fixture();
  widget.record();
  await nextTurn();
  widget.advance();
  await nextTurn();
  assert.equal(widget.audio.src, "blob:clip");
  assert.deepEqual(widget.busy, [true, false]);
  assert.equal(widget.stopped(), 1);
  widget.dispose();
  assert.deepEqual(widget.revoked, ["blob:clip"]);
});

test("a permission response after disposal immediately releases the new stream", async () => {
  let allow;
  const widget = fixture(() => new Promise((resolve) => { allow = resolve; }));
  widget.record();
  widget.dispose();
  allow(widget.stream);
  await nextTurn();
  assert.equal(widget.stopped(), 1);
  assert.equal(widget.audio.hidden, true);
});

test("permission denial restores controls and explains how to retry", async () => {
  const widget = fixture(async () => { throw new DOMException("Denied", "NotAllowedError"); });
  widget.record();
  await nextTurn();
  assert.match(widget.status.textContent, /權限/);
  assert.deepEqual(widget.busy, [true, false]);
  widget.dispose();
});

test("English labels, countdown, and deleting a clip restore focus and free the URL once", async () => {
  const widget = fixture(undefined, { locale: "en" });
  assert.equal(widget.row.lang, "en");
  assert.equal(widget.button.textContent, "Start recording");
  assert.equal(widget.audio["aria-label"], "Play my recording");
  assert.equal(widget.discard.hidden, true);
  widget.record();
  await nextTurn();
  assert.equal(widget.button.textContent, "Stop recording");
  assert.equal(widget.clock.role, "timer");
  assert.equal(widget.clock.textContent, "2 s left");
  widget.record();
  await nextTurn();
  assert.equal(widget.discard.hidden, false);
  widget.discard.dispatchEvent(new Event("click"));
  assert.equal(widget.button.focused, true);
  assert.equal(widget.status.textContent, "Recording deleted.");
  assert.equal(widget.audio.src, undefined);
  assert.equal(widget.discard.hidden, true);
  assert.equal(widget.audio.hidden, true);
  widget.dispose();
  assert.deepEqual(widget.revoked, ["blob:clip"]);
});

test("canceling a permission request releases a late grant without starting a recording", async () => {
  let allow;
  const widget = fixture(() => new Promise((resolve) => { allow = resolve; }), { locale: "ja" });
  widget.record();
  assert.equal(widget.button.textContent, "待機をキャンセル");
  assert.equal(widget.button.disabled, false);
  widget.record();
  assert.equal(widget.button.textContent, "録音を開始");
  allow(widget.stream);
  await nextTurn();
  assert.equal(widget.stopped(), 1);
  assert.equal(widget.status.textContent, "録音をキャンセルしました。");
  assert.equal(widget.audio.hidden, true);
  assert.deepEqual(widget.busy, [true, false]);
  widget.dispose();
});

test("when stop throws the microphone is released and recording can be retried", async () => {
  const widget = fixture(undefined, { locale: "en" });
  widget.view.MediaRecorder.prototype.stop = () => { throw new Error("Device lost"); };
  widget.record();
  await nextTurn();
  widget.record();
  assert.equal(widget.stopped(), 1);
  assert.equal(widget.button.disabled, false);
  assert.deepEqual(widget.busy, [true, false]);
  assert.match(widget.status.textContent, /interrupted/);
  widget.dispose();
});

test("failed playback preparation releases the microphone and pagehide clears stale status", async () => {
  const widget = fixture(undefined, { locale: "toString" });
  widget.view.URL.createObjectURL = () => { throw new Error("Unavailable"); };
  assert.equal(widget.row.lang, "zh-TW");
  widget.record();
  await nextTurn();
  widget.advance();
  await nextTurn();
  assert.equal(widget.stopped(), 1);
  assert.deepEqual(widget.busy, [true, false]);
  assert.match(widget.status.textContent, /中斷/);
  widget.view.dispatchEvent(new Event("pagehide"));
  assert.equal(widget.status.textContent, "");
  widget.dispose();
});
