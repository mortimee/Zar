export type AppId =
  | 'files'
  | 'camera'
  | 'dialer'
  | 'controlPanel'
  | 'settings'
  | 'games'
  | 'keyboard'
  | 'notes'
  | 'calculator'
  | 'music'
  | 'photos'
  | 'deviceService';

export type WidgetId =
  | 'clock'
  | 'weather'
  | 'system'
  | 'music'
  | 'notes'
  | 'awake';

export type ThemeMode = 'light' | 'dark';

export type AccentColor = 'blue' | 'indigo' | 'teal' | 'emerald' | 'rose' | 'amber';

export interface DesktopShortcut {
  id: string;
  title: string;
  appId?: AppId;
  customUrl?: string;
  iconKey: AppId | 'globe' | 'folder' | 'star';
  pinnedToStart?: boolean;
  pinnedToTaskbar?: boolean;
}

export interface WidgetConfig {
  id: WidgetId;
  title: string;
  enabled: boolean;
  showOnDesktop: boolean;
}

export interface WindowState {
  id: string;
  appId: AppId;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  minimized: boolean;
  maximized: boolean;
  initialParam?: string;
}

export type FileCategory = 'home' | 'desktop' | 'music' | 'pictures' | 'videos' | 'documents';

export type FileKind = 'folder' | 'image' | 'audio' | 'video' | 'document';

export interface FileItem {
  id: string;
  name: string;
  kind: FileKind;
  folder: Exclude<FileCategory, 'home'>;
  sizeLabel: string;
  modified: string;
  url?: string;
  mimeType?: string;
  textContent?: string;
  synthTrackIndex?: number;
  isDemoVideo?: boolean;
  durationLabel?: string;
}

export interface ContactItem {
  id: string;
  name: string;
  number: string;
  role: string;
}

export interface CallRecord {
  id: string;
  number: string;
  name: string;
  timestamp: string;
  direction: 'outgoing' | 'incoming' | 'launcher';
  duration: string;
}

export interface ControlState {
  wifi: boolean;
  bluetooth: boolean;
  mobileData: boolean;
  torch: boolean;
  airplane: boolean;
  nightLight: boolean;
  hotspot: boolean;
  location: boolean;
  batterySaver: boolean;
  volume: number;
  brightness: number;
}

export interface LauncherSettings {
  theme: ThemeMode;
  accent: AccentColor;
  wallpaperId: string;
  customWallpaperUrl: string | null;
  lockScreenEnabled: boolean;
  passwordRequired: boolean;
  passwordHash: string;
  setupCompleted: boolean;
  keepAwakeEnabled: boolean;
  dial999Enabled: boolean;
  showDesktopWidgets: boolean;
  taskbarAlign: 'center' | 'left';
  iconSize: 'compact' | 'normal' | 'large';
  userName: string;
  noteText: string;
}

export type DebugLogLevel = 'info' | 'debug' | 'warn' | 'error';

export interface DebugLogEntry {
  id: string;
  timestamp: string;
  level: DebugLogLevel;
  source: string;
  message: string;
}

