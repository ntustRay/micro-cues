export type CueName = 'success' | 'complete' | 'notice';
export interface CuePlayer {
  /** Call directly during a user gesture before playing a cue. */
  unlock(): Promise<boolean>;
  play(name: CueName): boolean;
  dispose(): void;
}
export declare function createCuePlayer(options?: { volume?: number }): CuePlayer;

/** Schedules a cue into a caller-owned, running audio graph. */
export declare function playCue(context: AudioContext, destination: AudioNode, name: CueName, volume?: number): boolean;
