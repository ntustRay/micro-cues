export interface RecorderOptions {
  maxSeconds?: number;
  beforeRecord?: () => void;
  beforePlayback?: () => void;
  onBusyChange?: (busy: boolean) => void;
}

/** Mounts a user-initiated microphone recorder; dispose when the container unmounts. */
export function mountRecorder(container: HTMLElement, options?: RecorderOptions): () => void;
