// Each instance owns its context. Importing this module never opens an audio device.
const cues = {
  success: [[587.33, 0, .075], [880, .07, .12]],
  complete: [[523.25, 0, .08], [659.25, .075, .08], [783.99, .15, .16]],
  notice: [[659.25, 0, .11], [523.25, .15, .16]],
  // Learning feedback
  correct: [[698.46, 0, .075], [1046.5, .08, .12]],
  incorrect: [[311.13, 0, .10], [233.08, .12, .14]],
  hint: [[783.99, 0, .07], [987.77, .14, .11]],
  retry: [[392, 0, .08], [349.23, .10, .08], [392, .20, .12]],
  streak: [[523.25, 0, .06], [659.25, .065, .06], [880, .13, .07], [1046.5, .21, .14]],
  'level-up': [[392, 0, .08], [493.88, .09, .08], [587.33, .18, .08], [783.99, .28, .20]],
  achievement: [[523.25, 0, .09], [783.99, .12, .09], [659.25, .24, .09], [1046.5, .36, .22]],
  checkpoint: [[440, 0, .08], [554.37, .11, .13]],
  reveal: [[392, 0, .06], [523.25, .07, .07], [698.46, .15, .14]],
  countdown: [[660, 0, .07], [660, .25, .07], [880, .5, .14]],
  // Controls and navigation
  tap: [[540, 0, .035]],
  select: [[740, 0, .055]],
  'toggle-on': [[392, 0, .045], [622.25, .05, .065]],
  'toggle-off': [[622.25, 0, .045], [392, .05, .065]],
  open: [[349.23, 0, .065], [440, .07, .09]],
  close: [[440, 0, .065], [349.23, .07, .09]],
  next: [[587.33, 0, .045], [739.99, .05, .075]],
  previous: [[739.99, 0, .045], [587.33, .05, .075]],
  // Tasks and communication
  save: [[523.25, 0, .055], [523.25, .08, .055], [698.46, .16, .09]],
  warning: [[440, 0, .13], [440, .21, .13]],
  error: [[293.66, 0, .11], [220, .125, .17]],
  message: [[880, 0, .065], [1174.66, .095, .10]],
  join: [[329.63, 0, .09], [493.88, .11, .12]],
  leave: [[493.88, 0, .09], [329.63, .11, .12]],
  'record-start': [[698.46, 0, .12]],
  'record-stop': [[523.25, 0, .07], [392, .11, .10]],
  timer: [[987.77, 0, .09], [987.77, .16, .09], [987.77, .32, .15]],
};

export const cueNames = Object.freeze(Object.keys(cues));

function cueVolume(volume) {
  return Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : .15;
}

export function playCue(context, destination, name, volume = .15) {
  const level = cueVolume(volume);
  if (!level || context?.state !== 'running' || !Object.hasOwn(cues, name)) return false;
  const now = context.currentTime;
  try {
    for (const [frequency, offset, duration] of cues[name]) {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.frequency.value = frequency;
      const start = now + offset;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(level, start + .012);
      gain.gain.linearRampToValueAtTime(0, start + duration);
      oscillator.connect(gain);
      gain.connect(destination);
      oscillator.onended = () => {
        oscillator.disconnect();
        gain.disconnect();
      };
      oscillator.start(start);
      oscillator.stop(start + duration);
    }
    return true;
  } catch {
    return false;
  }
}

export function createCuePlayer({ volume = .15 } = {}) {
  const level = cueVolume(volume);
  let context;
  let disposed = false;

  async function unlock() {
    if (disposed || !level) return false;
    try {
      const Context = globalThis.AudioContext ?? globalThis.webkitAudioContext;
      if (!Context) return false;
      if (!context || context.state === 'closed') context = new Context();
      if (context.state !== 'running') await context.resume();
      return !disposed && context?.state === 'running';
    } catch {
      return false;
    }
  }

  function play(name) {
    return !disposed && Boolean(context) && playCue(context, context.destination, name, level);
  }

  function dispose() {
    disposed = true;
    const current = context;
    context = undefined;
    if (current && current.state !== 'closed') void current.close().catch(() => {});
  }

  return { unlock, play, dispose };
}
