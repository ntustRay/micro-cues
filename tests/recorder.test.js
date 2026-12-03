import assert from "node:assert/strict";
import test from "node:test";
import { setImmediate as nextTurn } from "node:timers/promises";
import { mountRecorder } from "../recorder.js";

function fixture(getStream) {
  class Element extends EventTarget {
    children = [];
    append(...nodes) { this.children.push(...nodes); }
    pause() {}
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
  const dispose = mountRecorder(root, { maxSeconds: 2, onBusyChange: (value) => busy.push(value) });
  const [row, audio] = root.children;
  const [button, , status] = row.children;
  return {
    record: () => button.dispatchEvent(new Event("click")),
    advance: () => { now = 2000; tick(); }, revoked, stream, status, audio,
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
