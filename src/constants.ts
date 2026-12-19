import {
  AccentColor,
  AppId,
  ContactItem,
  ControlState,
  DesktopShortcut,
  FileItem,
  LauncherSettings,
  WidgetConfig,
} from './types';

export const WALLPAPERS = [
  {
    id: 'bloom-light',
    label: 'Bloom Light',
    url: '/src/assets/images/wallpaper_bloom_light_1797628078865.jpg',
    mode: 'light' as const,
  },
  {
    id: 'bloom-dark',
    label: 'Bloom Dark',
    url: '/src/assets/images/wallpaper_bloom_dark_1797628080064.jpg',
    mode: 'dark' as const,
  },
  {
    id: 'alpine-lake',
    label: 'Alpine Dawn',
    url: '/src/assets/images/wallpaper_lockscreen_1797628079174.jpg',
    mode: 'dark' as const,
  },
  {
    id: 'coastal-sunset',
    label: 'Basalt Dusk',
    url: '/src/assets/images/gallery_coastal_sunset_1797628080375.jpg',
    mode: 'dark' as const,
  },
  {
    id: 'forest-mist',
    label: 'Misty Pines',
    url: '/src/assets/images/gallery_forest_mist_1797628082042.jpg',
    mode: 'light' as const,
  },
  {
    id: 'atrium-glass',
    label: 'Glass Atrium',
    url: '/src/assets/images/gallery_minimal_architecture_1797628079118.jpg',
    mode: 'light' as const,
  },
];

export const LOCK_SCREEN_WALLPAPER = '/src/assets/images/wallpaper_lockscreen_1797628079174.jpg';

export const ACCENT_COLORS: Record<AccentColor, { label: string; hex: string; ring: string; bg: string; text: string; soft: string }> = {
  blue: {
    label: 'Windows Blue',
    hex: '#0067c0',
    ring: 'ring-blue-500',
    bg: 'bg-[#0067c0] hover:bg-[#005fb8]',
    text: 'text-[#0067c0] dark:text-[#60cdff]',
    soft: 'bg-[#0067c0]/12 dark:bg-[#60cdff]/18',
  },
  indigo: {
    label: 'Cobalt Indigo',
    hex: '#4f46e5',
    ring: 'ring-indigo-500',
    bg: 'bg-indigo-600 hover:bg-indigo-700',
    text: 'text-indigo-600 dark:text-indigo-400',
    soft: 'bg-indigo-600/12 dark:bg-indigo-400/18',
  },
  teal: {
    label: 'Fluent Teal',
    hex: '#0d9488',
    ring: 'ring-teal-500',
    bg: 'bg-teal-600 hover:bg-teal-700',
    text: 'text-teal-600 dark:text-teal-400',
    soft: 'bg-teal-600/12 dark:bg-teal-400/18',
  },
  emerald: {
    label: 'Pine Green',
    hex: '#059669',
    ring: 'ring-emerald-500',
    bg: 'bg-emerald-600 hover:bg-emerald-700',
    text: 'text-emerald-600 dark:text-emerald-400',
    soft: 'bg-emerald-600/12 dark:bg-emerald-400/18',
  },
  rose: {
    label: 'Crimson Rose',
    hex: '#e11d48',
    ring: 'ring-rose-500',
    bg: 'bg-rose-600 hover:bg-rose-700',
    text: 'text-rose-600 dark:text-rose-400',
    soft: 'bg-rose-600/12 dark:bg-rose-400/18',
  },
  amber: {
    label: 'Warm Amber',
    hex: '#d97706',
    ring: 'ring-amber-500',
    bg: 'bg-amber-600 hover:bg-amber-700',
    text: 'text-amber-600 dark:text-amber-400',
    soft: 'bg-amber-600/12 dark:bg-amber-400/18',
  },
};

export const APP_CATALOG: Record<AppId, { title: string; defaultWidth: number; defaultHeight: number; category: string }> = {
  files: { title: 'File Explorer', defaultWidth: 940, defaultHeight: 590, category: 'System' },
  camera: { title: 'Camera', defaultWidth: 780, defaultHeight: 540, category: 'Media' },
  dialer: { title: 'Phone', defaultWidth: 420, defaultHeight: 610, category: 'Communication' },
  controlPanel: { title: 'Control Panel', defaultWidth: 820, defaultHeight: 560, category: 'System' },
  settings: { title: 'Settings', defaultWidth: 880, defaultHeight: 600, category: 'System' },
  games: { title: 'Games', defaultWidth: 780, defaultHeight: 560, category: 'Entertainment' },
  keyboard: { title: 'Touch Keyboard', defaultWidth: 720, defaultHeight: 300, category: 'Utilities' },
  notes: { title: 'Notepad', defaultWidth: 620, defaultHeight: 460, category: 'Productivity' },
  calculator: { title: 'Calculator', defaultWidth: 340, defaultHeight: 520, category: 'Utilities' },
  music: { title: 'Media Player', defaultWidth: 820, defaultHeight: 540, category: 'Media' },
  photos: { title: 'Photos', defaultWidth: 860, defaultHeight: 560, category: 'Media' },
  deviceService: { title: 'Device Service', defaultWidth: 860, defaultHeight: 590, category: 'System' },
};

export const DEFAULT_SHORTCUTS: DesktopShortcut[] = [
  { id: 'sc-files', title: 'File Explorer', appId: 'files', iconKey: 'files', pinnedToStart: true, pinnedToTaskbar: true },
  { id: 'sc-dialer', title: 'Phone', appId: 'dialer', iconKey: 'dialer', pinnedToStart: true, pinnedToTaskbar: true },
  { id: 'sc-camera', title: 'Camera', appId: 'camera', iconKey: 'camera', pinnedToStart: true, pinnedToTaskbar: true },
  { id: 'sc-control', title: 'Control Panel', appId: 'controlPanel', iconKey: 'controlPanel', pinnedToStart: true, pinnedToTaskbar: true },
  { id: 'sc-device-service', title: 'Device Service', appId: 'deviceService', iconKey: 'deviceService', pinnedToStart: true, pinnedToTaskbar: true },
  { id: 'sc-games', title: 'Games', appId: 'games', iconKey: 'games', pinnedToStart: true, pinnedToTaskbar: true },
  { id: 'sc-music', title: 'Media Player', appId: 'music', iconKey: 'music', pinnedToStart: true, pinnedToTaskbar: false },
  { id: 'sc-photos', title: 'Photos', appId: 'photos', iconKey: 'photos', pinnedToStart: true, pinnedToTaskbar: false },
  { id: 'sc-notes', title: 'Notepad', appId: 'notes', iconKey: 'notes', pinnedToStart: true, pinnedToTaskbar: false },
  { id: 'sc-calc', title: 'Calculator', appId: 'calculator', iconKey: 'calculator', pinnedToStart: true, pinnedToTaskbar: false },
  { id: 'sc-settings', title: 'Settings', appId: 'settings', iconKey: 'settings', pinnedToStart: true, pinnedToTaskbar: true },
];

export const DEFAULT_WIDGETS: WidgetConfig[] = [
  { id: 'clock', title: 'Clock & Date', enabled: true, showOnDesktop: true },
  { id: 'system', title: 'Device Status', enabled: true, showOnDesktop: true },
  { id: 'music', title: 'Now Playing', enabled: true, showOnDesktop: true },
  { id: 'weather', title: 'Weather', enabled: true, showOnDesktop: false },
  { id: 'notes', title: 'Quick Note', enabled: true, showOnDesktop: false },
  { id: 'awake', title: 'Sleep Guard', enabled: true, showOnDesktop: false },
];

export const DEFAULT_CONTROLS: ControlState = {
  wifi: true,
  bluetooth: false,
  mobileData: true,
  torch: false,
  airplane: false,
  nightLight: false,
  hotspot: false,
  location: true,
  batterySaver: false,
  volume: 70,
  brightness: 100,
};

export const INITIAL_SETTINGS: LauncherSettings = {
  theme: 'dark',
  accent: 'blue',
  wallpaperId: 'bloom-dark',
  customWallpaperUrl: null,
  lockScreenEnabled: true,
  passwordRequired: true,
  // Computed dynamically on first load via hashPassword('57006584')
  passwordHash: '',
  setupCompleted: false,
  keepAwakeEnabled: true,
  dial999Enabled: true,
  showDesktopWidgets: true,
  taskbarAlign: 'center',
  iconSize: 'normal',
  userName: 'Lopez',
  noteText: 'Welcome to Lopez\'s comp launcher.\n\n• Dial 999 in Phone to launch back to desktop.\n• Open File Explorer to play music, view photos, or upload your own videos.\n• Open Settings for APK packaging guide.',
};

export const INITIAL_FILES: FileItem[] = [
  {
    id: 'pic-1',
    name: 'Alpine Dawn.jpg',
    kind: 'image',
    folder: 'pictures',
    sizeLabel: '2.4 MB',
    modified: 'Today',
    url: '/src/assets/images/wallpaper_lockscreen_1797628079174.jpg',
    mimeType: 'image/jpeg',
  },
  {
    id: 'pic-2',
    name: 'Basalt Dusk.jpg',
    kind: 'image',
    folder: 'pictures',
    sizeLabel: '1.9 MB',
    modified: 'Yesterday',
    url: '/src/assets/images/gallery_coastal_sunset_1797628080375.jpg',
    mimeType: 'image/jpeg',
  },
  {
    id: 'pic-3',
    name: 'Glass Atrium.jpg',
    kind: 'image',
    folder: 'pictures',
    sizeLabel: '2.1 MB',
    modified: '2 days ago',
    url: '/src/assets/images/gallery_minimal_architecture_1797628079118.jpg',
    mimeType: 'image/jpeg',
  },
  {
    id: 'pic-4',
    name: 'Misty Pines.jpg',
    kind: 'image',
    folder: 'pictures',
    sizeLabel: '2.8 MB',
    modified: '3 days ago',
    url: '/src/assets/images/gallery_forest_mist_1797628082042.jpg',
    mimeType: 'image/jpeg',
  },
  {
    id: 'pic-5',
    name: 'Bloom Light.jpg',
    kind: 'image',
    folder: 'pictures',
    sizeLabel: '1.6 MB',
    modified: 'Last week',
    url: '/src/assets/images/wallpaper_bloom_light_1797628078865.jpg',
    mimeType: 'image/jpeg',
  },
  {
    id: 'pic-6',
    name: 'Bloom Dark.jpg',
    kind: 'image',
    folder: 'pictures',
    sizeLabel: '1.7 MB',
    modified: 'Last week',
    url: '/src/assets/images/wallpaper_bloom_dark_1797628080064.jpg',
    mimeType: 'image/jpeg',
  },
  {
    id: 'aud-1',
    name: 'Morning Horizon (Ambient).wav',
    kind: 'audio',
    folder: 'music',
    sizeLabel: '4.2 MB',
    modified: 'Today',
    synthTrackIndex: 0,
    durationLabel: '2:15',
  },
  {
    id: 'aud-2',
    name: 'Midnight Glass (Synth).wav',
    kind: 'audio',
    folder: 'music',
    sizeLabel: '3.8 MB',
    modified: 'Yesterday',
    synthTrackIndex: 1,
    durationLabel: '1:58',
  },
  {
    id: 'aud-3',
    name: 'Coastal Drift (Chill).wav',
    kind: 'audio',
    folder: 'music',
    sizeLabel: '5.1 MB',
    modified: '3 days ago',
    synthTrackIndex: 2,
    durationLabel: '2:40',
  },
  {
    id: 'vid-1',
    name: 'Horizon Motion Preview.mp4',
    kind: 'video',
    folder: 'videos',
    sizeLabel: '12.4 MB',
    modified: 'Today',
    isDemoVideo: true,
    durationLabel: '0:30',
  },
  {
    id: 'doc-1',
    name: 'Launcher Quick Guide.txt',
    kind: 'document',
    folder: 'documents',
    sizeLabel: '2 KB',
    modified: 'Today',
    textContent:
      "Lopez's comp launcher — Quick Guide\n\n" +
      "• Unlock Password: Configured during installation setup.\n" +
      "• Dial 999: Open Phone, dial 999, and press Call to jump straight to the launcher desktop.\n" +
      "• File Explorer: Upload your own MP3 audio, JPG/PNG photos, and MP4 videos directly from your device.\n" +
      "• Camera: Uses your device camera to capture photos into Pictures or record videos into Videos.\n" +
      "• Sleep Guard: Uses the Screen Wake Lock API to keep your screen awake while active.\n" +
      "• Android APK Build: Open Settings > Android & APK to copy the Capacitor project configuration.",
  },
  {
    id: 'doc-2',
    name: 'Shortcuts List.txt',
    kind: 'document',
    folder: 'desktop',
    sizeLabel: '1 KB',
    modified: 'Yesterday',
    textContent:
      "Keyboard Shortcuts:\n\n" +
      "• Right-click desktop to add shortcuts, toggle dark mode, or lock.\n" +
      "• Click the taskbar clock for calendar.\n" +
      "• Click Wi-Fi / Battery tray for Quick Settings & Torch.\n" +
      "• Click the keyboard tray icon anytime for the on-screen touch keyboard.",
  },
];

export const DEFAULT_CONTACTS: ContactItem[] = [
  { id: 'c-1', name: 'Launcher Trigger', number: '999', role: 'Quick Launch Desktop' },
  { id: 'c-2', name: 'Lopez Home', number: '+254 700 570 065', role: 'Mobile' },
  { id: 'c-3', name: 'Work Office', number: '+254 711 234 567', role: 'Work' },
  { id: 'c-4', name: 'Support Desk', number: '100', role: 'Carrier' },
];

export const SYNTH_TRACKS = [
  { id: 0, title: 'Morning Horizon', artist: 'Lopez Ambient', duration: 135, baseFreqs: [261.63, 329.63, 392.0, 493.88] },
  { id: 1, title: 'Midnight Glass', artist: 'Studio Synth', duration: 118, baseFreqs: [220.0, 261.63, 329.63, 440.0] },
  { id: 2, title: 'Coastal Drift', artist: 'Acoustic Loop', duration: 160, baseFreqs: [196.0, 246.94, 293.66, 392.0] },
];

export const CAPACITOR_CONFIG_SNIPPET = `{
  "appId": "com.lopez.complauncher",
  "appName": "Lopez's comp launcher",
  "webDir": "dist",
  "server": {
    "androidScheme": "https"
  }
}`;

export const ANDROID_MANIFEST_SNIPPET = `<!-- Home Launcher + Lock Screen + Permissions -->
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.CALL_PHONE" />
<uses-permission android:name="android.permission.FLASHLIGHT" />
<uses-permission android:name="android.permission.WAKE_LOCK" />
<uses-permission android:name="android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS" />
<uses-permission android:name="android.permission.ACCESS_WIFI_STATE" />
<uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />
<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />

<activity
  android:name=".MainActivity"
  android:showOnLockScreen="true"
  android:turnScreenOn="true"
  android:launchMode="singleTask">
  <intent-filter>
    <action android:name="android.intent.action.MAIN" />
    <category android:name="android.intent.category.HOME" />
    <category android:name="android.intent.category.DEFAULT" />
    <category android:name="android.intent.category.LAUNCHER" />
  </intent-filter>
</activity>`;
