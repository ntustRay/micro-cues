# micro-cues

Small, opt-in UI styles and interaction feedback for HTML, React and Vue. The package ships standard CSS, browser ES modules, TypeScript declarations and a short PCM reminder sound. It has zero runtime dependencies.

## Install

```sh
npm install micro-cues
```

## Shared controls

Import the stylesheet once in the application entry point.

```js
import "micro-cues/ui.css";
```

```html
<div class="mc-field-group">
  <label for="query">Search</label>
  <input id="query" class="mc-field" type="search">
</div>
<button type="button" class="mc-button mc-press" data-variant="primary">Apply</button>
<p role="status" class="mc-status"></p>
```

| Classes | Use |
| --- | --- |
| `mc-button`, `mc-icon-button` | Native buttons. Give icon-only buttons an accessible name. |
| `mc-field`, `mc-field-group`, `mc-field-hint` | Text input, select or textarea with its associated label and description. |
| `mc-checkbox`, `mc-radio`, `mc-range` | Native form controls with the app's accent color. |
| `mc-panel`, `mc-toolbar`, `mc-badge` | Panel, wrapping group of controls and compact label. |
| `mc-status`, `mc-toast` | Inline results or transient messages. Supply a status region and control timing in the app. |
| `mc-dialog` | Native dialog opened with `showModal()`. Give it an accessible title and a close action. |
| `mc-focus`, `mc-press`, `mc-fade-in`, `mc-spin`, `mc-spinner`, `mc-sr-only` | Focus, active feedback, entry animation, rotation, loading indicator and screen-reader text. |

Animation follows the user's reduced-motion preference. Styles live in the `micro-cues` cascade layer, so applications can style controls in their own stylesheets. Override `--mc-accent`, `--mc-on-accent`, `--mc-surface`, `--mc-text`, `--mc-border`, `--mc-focus`, `--mc-radius`, `--mc-gap`, `--mc-space` or `--mc-min-height` on an application container. Native apps can read the equivalent dimensions from `micro-cues/tokens.json` in logical pixels.

For operations with a pending and settled state, `actionButtonProps(pending, outcome)` exports the matching `aria-busy` and `data-mr-action` attributes. The caller controls labels and whether pressing the button can start another operation.

```jsx
import { actionButtonProps } from "micro-cues/action-button";

<button className="mc-button mr-action-button" disabled={saving}
  {...actionButtonProps(saving, outcome)}>
  Save
</button>
```

`outcome` accepts `idle`, `success` and `error`. The same API is available from the package root. The root entry point contains only button feedback.

## Icons and motion presets

[Browse the preset catalog](examples/presets.html). To try it from a checkout, run `python3 -m http.server 8000` at the repository root and open [the local preview](http://localhost:8000/examples/presets.html). Switch between English and Traditional Chinese or filter icons by name. Each sound has a play button. Select a motion to replay it on the star.

`micro-cues/icons` exposes 78 outline icons for navigation, editing, media, collaboration, learning and data tools. The icons use a 24 × 24 viewBox and inherit the surrounding text color and size.

```js
import { createIcon } from "micro-cues/icons";

const button = document.querySelector("#save");
button.prepend(createIcon("save")); // Decorative beside a visible button label.
const recording = createIcon("mic", { label: "Recording" }); // Standalone named image.
```

For React or server rendering, use the path data directly.

```jsx
import { iconPaths } from "micro-cues/icons";

<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none"
  stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"
  aria-hidden="true" focusable="false">
  <path d={iconPaths["bar-chart"]} />
</svg>
```

Import `micro-cues/motion.css` to enable the additional animation classes. Apply them to a block or inline-block element. The ambient indicators run until the class is removed. With reduced motion enabled, the element stays in its natural state.

| Use | Classes |
| --- | --- |
| Entrances | `mc-rise-in`, `mc-drop-in`, `mc-slide-in-left`, `mc-slide-in-right`, `mc-zoom-in`, `mc-settle-in`, `mc-pop-in`, `mc-unfold` |
| One-time feedback | `mc-pulse`, `mc-bounce`, `mc-shake`, `mc-nod`, `mc-wiggle`, `mc-ring`, `mc-nudge-left`, `mc-nudge-right` |
| Ambient indicators | `mc-breathe`, `mc-float`, `mc-rock`, `mc-blink-soft` |

## Opt-in audio

Import audio from its own entry point in applications with sound preferences. Call `unlock()` directly during a user gesture, then play a cue once the application's operation completes.

```js
import { createCuePlayer } from "micro-cues/audio";

const sounds = createCuePlayer({ volume: 0.15 });
enableSound.addEventListener("click", async () => {
  if (await sounds.unlock()) sounds.play("notice");
});
// After the user's operation succeeds:
function onComplete() { sounds.play("complete"); }
// Dispose on component or view teardown.
function onUnmount() { sounds.dispose(); }
```

Import `cueNames` from `micro-cues/audio` to enumerate all 30 synthesized cues.

| Use | Cue names |
| --- | --- |
| Results | `success`, `complete`, `notice`, `save`, `warning`, `error` |
| Learning | `correct`, `incorrect`, `hint`, `retry`, `streak`, `level-up`, `achievement`, `checkpoint`, `reveal`, `countdown` |
| Controls | `tap`, `select`, `toggle-on`, `toggle-off`, `open`, `close`, `next`, `previous` |
| Communication and timing | `message`, `join`, `leave`, `record-start`, `record-stop`, `timer` |

`unlock()` and `play()` return false when audio is unavailable. Apps that own an audio graph can call `playCue(context, destination, name, volume?)` on a running context and route the cue through their own gain controls. Desktop apps can bundle `micro-cues/assets/notice.wav` (mono PCM, 22,050 Hz).

## Microphone practice

```js
import { mountRecorder } from "micro-cues/recorder";

const unmount = mountRecorder(document.querySelector("#practice"), { maxSeconds: 60, locale: "en" });
// Call unmount() when leaving the exercise.
```

The recorder requests permission after the user activates its record button and provides local playback in Traditional Chinese (default `zh-TW`), English (`en`) or Japanese (`ja`). The language applies to the countdown, accessible names and feedback too. Canceling while permission is pending abandons the request in the widget. The browser may still show its prompt, but a late grant is immediately released. Delete a clip to revoke its playback URL and return focus to the record button. It needs a secure browser context and support for getUserMedia and MediaRecorder. `beforeRecord` and `beforePlayback` let the application stop its own narration. `onBusyChange` follows the permission request and recording session. The widget releases microphone tracks after recording and releases the recording URL when a new clip replaces it or the widget is removed.

## Static and offline apps

The installed package contains standalone `ui.css`, `action-button.js`, `audio.js` and `recorder.js` files. A static site can copy the entries it uses to its assets directory during its build and reference them locally. A native app can package the WAV and JSON files directly.

## Development

The recorder source in `src/recorder.js` uses `camera-microphone-kit` to request and release the microphone. Run `npm run build:recorder` after editing it to refresh the standalone module for static apps.

With Node.js 22 or newer, run `npm ci`, then `npm test` for the module and recorder tests and `npm run test:browser` for the CSS smoke test. Set `CHROME_BIN` to the path of a Chromium browser when needed. After editing the dimensions or notification sound source, run `npm run generate` and commit the generated assets. `npm pack --dry-run` lists the public files.

## 開發導覽

[專案架構與程式流程](agents/architecture/README.md) · [Agent 開發規則](AGENTS.md) · [專案待辦](TODO.md)
