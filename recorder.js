// Generated from src/recorder.js. Run npm run build:recorder to update.

// node_modules/camera-microphone-kit/index.js
function isMediaCaptureSupported(devices = globalThis.navigator?.mediaDevices) {
  return typeof devices?.getUserMedia === "function";
}
async function openMediaStream(constraints, devices = globalThis.navigator?.mediaDevices) {
  if (typeof devices?.getUserMedia !== "function") {
    throw new DOMException(
      "Media capture requires a supported browser and a secure context (HTTPS or localhost).",
      "NotSupportedError"
    );
  }
  return devices.getUserMedia(constraints);
}
function openMicrophone(audio = true, devices) {
  return openMediaStream({ audio, video: false }, devices);
}
function stopMediaStream(stream) {
  for (const track of stream.getTracks()) {
    track.stop();
  }
}

// src/recorder.js
var translations = {
  "zh-TW": {
    start: "開始錄音",
    stop: "停止錄音",
    cancel: "取消等待",
    canceled: "已取消錄音。",
    waiting: "等待麥克風權限…",
    recording: "錄音中",
    remaining: "剩餘 {seconds} 秒",
    playback: "回聽我的錄音",
    remove: "刪除錄音",
    removed: "已刪除錄音。",
    ready: "錄音完成，可以回聽。",
    unsupported: "此瀏覽器無法錄音，請使用支援麥克風的 HTTPS 頁面。",
    interrupted: "錄音中斷，請重新錄製。",
    empty: "沒有錄到聲音，請重試。",
    denied: "麥克風權限尚未開啟，可以調整權限後重試。",
    unavailable: "麥克風無法錄音，請確認裝置後重試。"
  },
  "en": {
    start: "Start recording",
    stop: "Stop recording",
    cancel: "Cancel request",
    canceled: "Recording canceled.",
    waiting: "Waiting for microphone permission…",
    recording: "Recording",
    remaining: "{seconds} s left",
    playback: "Play my recording",
    remove: "Delete recording",
    removed: "Recording deleted.",
    ready: "Recording ready for playback.",
    unsupported: "Recording requires HTTPS and a browser with microphone support.",
    interrupted: "Recording interrupted. Try again.",
    empty: "No audio captured. Try again.",
    denied: "Allow microphone access and try again.",
    unavailable: "Check your microphone and try again."
  },
  "ja": {
    start: "録音を開始",
    stop: "録音を停止",
    cancel: "待機をキャンセル",
    canceled: "録音をキャンセルしました。",
    waiting: "マイクの許可を待っています…",
    recording: "録音中",
    remaining: "残り {seconds} 秒",
    playback: "録音を再生",
    remove: "録音を削除",
    removed: "録音を削除しました。",
    ready: "録音が完了しました。再生できます。",
    unsupported: "マイク対応のブラウザーで HTTPS ページを開いてください。",
    interrupted: "録音が中断されました。もう一度お試しください。",
    empty: "音声を録音できませんでした。もう一度お試しください。",
    denied: "マイクの使用を許可して、もう一度お試しください。",
    unavailable: "マイクを確認して、もう一度お試しください。"
  }
};
function mountRecorder(container, {
  maxSeconds = 60,
  locale = "zh-TW",
  beforeRecord,
  beforePlayback,
  onBusyChange
} = {}) {
  if (!Number.isSafeInteger(maxSeconds) || maxSeconds < 1 || maxSeconds > 3600) {
    throw new RangeError("maxSeconds must be between 1 and 3600");
  }
  const language = locale === "en" || locale === "ja" ? locale : "zh-TW";
  const labels = translations[language];
  const doc = container.ownerDocument;
  const view = doc.defaultView;
  const button = doc.createElement("button");
  button.type = "button";
  button.className = "mc-button";
  button.textContent = labels.start;
  button.setAttribute("data-variant", "primary");
  const discard = doc.createElement("button");
  discard.type = "button";
  discard.className = "mc-button";
  discard.hidden = true;
  discard.textContent = labels.remove;
  const clock = doc.createElement("span");
  clock.setAttribute("role", "timer");
  const status = doc.createElement("span");
  status.setAttribute("role", "status");
  const playback = doc.createElement("audio");
  playback.setAttribute("lang", language);
  playback.controls = true;
  playback.hidden = true;
  playback.setAttribute("aria-label", labels.playback);
  const row = doc.createElement("div");
  row.className = "mc-toolbar";
  row.setAttribute("lang", language);
  row.append(button, clock, status, discard);
  container.append(row, playback);
  const devices = view?.navigator.mediaDevices ?? null;
  const supported = isMediaCaptureSupported(devices) && Boolean(view.MediaRecorder);
  button.disabled = !supported;
  if (!supported) status.textContent = labels.unsupported;
  let current = null;
  let objectUrl = null;
  function clearPlayback() {
    discard.hidden = true;
    playback.pause();
    playback.removeAttribute("src");
    playback.load();
    playback.hidden = true;
    if (objectUrl) view.URL.revokeObjectURL(objectUrl);
    objectUrl = null;
  }
  function deleteClip() {
    if (current || !objectUrl) return;
    clearPlayback();
    status.textContent = labels.removed;
    button.focus();
  }
  function release(session) {
    view.clearInterval(session.timer);
    if (session.stream) stopMediaStream(session.stream);
    session.stream = null;
  }
  function finish(session, message) {
    release(session);
    if (current !== session) return;
    current = null;
    discard.disabled = false;
    button.disabled = !supported;
    button.textContent = labels.start;
    clock.textContent = "";
    status.textContent = message;
    onBusyChange?.(false);
  }
  function stop(session) {
    if (current !== session || session.recorder?.state !== "recording") return;
    button.disabled = true;
    try {
      session.recorder.stop();
    } catch {
      finish(session, labels.interrupted);
    }
  }
  async function record() {
    if (current) return current.recorder ? stop(current) : finish(current, labels.canceled);
    if (!supported) return;
    const session = { stream: null, recorder: null, timer: null };
    current = session;
    discard.disabled = true;
    button.textContent = labels.cancel;
    status.textContent = labels.waiting;
    playback.pause();
    try {
      let updateClock = function() {
        const remaining = Math.max(0, Math.ceil((deadline - view.performance.now()) / 1e3));
        clock.textContent = labels.remaining.replace("{seconds}", String(remaining));
        if (!remaining) stop(session);
      };
      beforeRecord?.();
      if (current !== session) return;
      onBusyChange?.(true);
      if (current !== session) return;
      const stream = await openMicrophone(true, devices);
      session.stream = stream;
      if (current !== session) return release(session);
      const recorder = new view.MediaRecorder(stream);
      session.recorder = recorder;
      const chunks = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size) chunks.push(event.data);
      };
      recorder.onerror = () => finish(session, labels.interrupted);
      recorder.onstop = () => {
        if (current !== session) return;
        if (!chunks.length) return finish(session, labels.empty);
        try {
          const audio = new Blob(chunks, { type: recorder.mimeType || chunks[0].type });
          const nextUrl = view.URL.createObjectURL(audio);
          clearPlayback();
          objectUrl = nextUrl;
          playback.src = nextUrl;
          playback.hidden = false;
          discard.hidden = false;
        } catch {
          return finish(session, labels.interrupted);
        }
        finish(session, labels.ready);
      };
      stream.getAudioTracks().forEach((track) => {
        track.addEventListener("ended", () => stop(session), { once: true });
      });
      recorder.start();
      const deadline = view.performance.now() + maxSeconds * 1e3;
      button.textContent = labels.stop;
      button.disabled = false;
      status.textContent = labels.recording;
      updateClock();
      session.timer = view.setInterval(updateClock, 150);
    } catch (error) {
      finish(session, error?.name === "NotAllowedError" ? labels.denied : labels.unavailable);
    }
  }
  function onPlay() {
    if (current) playback.pause();
    else beforePlayback?.();
  }
  function reset() {
    const session = current;
    if (session) {
      stop(session);
      finish(session, "");
    }
    clearPlayback();
    if (supported) status.textContent = "";
  }
  discard.addEventListener("click", deleteClip);
  button.addEventListener("click", record);
  playback.addEventListener("play", onPlay);
  view?.addEventListener("pagehide", reset);
  return () => {
    view?.removeEventListener("pagehide", reset);
    discard.removeEventListener("click", deleteClip);
    button.removeEventListener("click", record);
    playback.removeEventListener("play", onPlay);
    reset();
    row.remove();
    playback.remove();
  };
}
export {
  mountRecorder
};
