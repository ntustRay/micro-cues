export type IconName =
  | 'home' | 'menu' | 'search' | 'arrow-left' | 'arrow-right' | 'arrow-up' | 'arrow-down'
  | 'chevron-left' | 'chevron-right' | 'chevron-up' | 'chevron-down' | 'external-link' | 'link'
  | 'grid' | 'list' | 'filter' | 'plus' | 'minus' | 'close' | 'check' | 'edit' | 'copy'
  | 'clipboard' | 'trash' | 'save' | 'undo' | 'redo' | 'upload' | 'download' | 'file'
  | 'folder' | 'bookmark' | 'pin' | 'play' | 'pause' | 'stop' | 'record' | 'replay'
  | 'skip-next' | 'skip-back' | 'volume' | 'mute' | 'mic' | 'mic-off' | 'camera' | 'camera-off'
  | 'headphones' | 'image' | 'fullscreen' | 'user' | 'users' | 'chat' | 'send' | 'bell'
  | 'info' | 'warning' | 'error' | 'check-circle' | 'clock' | 'calendar' | 'lock' | 'unlock'
  | 'eye' | 'sliders' | 'book' | 'cards' | 'bulb' | 'trophy' | 'target' | 'star' | 'flag'
  | 'code' | 'terminal' | 'bar-chart' | 'line-chart' | 'table' | 'zoom-in' | 'zoom-out';

/** SVG path data on a 24 × 24 viewBox, suitable for server-side rendering. */
export declare const iconPaths: Readonly<Record<IconName, string>>;

/** Creates a decorative SVG by default, or a named image when given a label. */
export declare function createIcon(name: IconName, options?: { label?: string }): SVGSVGElement;
