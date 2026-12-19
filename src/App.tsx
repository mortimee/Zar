import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Flashlight,
  LayoutGrid,
  Lock,
  Moon,
  Plus,
  RefreshCw,
  Settings,
  Sun,
  WifiOff,
  X,
} from 'lucide-react';
import {
  APP_CATALOG,
  DEFAULT_CONTROLS,
  DEFAULT_SHORTCUTS,
  DEFAULT_WIDGETS,
  INITIAL_FILES,
  INITIAL_SETTINGS,
  WALLPAPERS,
} from './constants';
import {
  AppId,
  CallRecord,
  ControlState,
  DebugLogEntry,
  DebugLogLevel,
  DesktopShortcut,
  FileCategory,
  FileItem,
  LauncherSettings,
  WidgetConfig,
  WidgetId,
  WindowState,
} from './types';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { useWakeLock } from './hooks/useWakeLock';
import { synthPlayer } from './utils/audio';
import { getDefaultPasswordHash } from './utils/security';
import { AppIcon, IconKey } from './components/AppIcons';
import { LockScreen } from './components/LockScreen';
import { WindowFrame } from './components/WindowFrame';
import { Taskbar } from './components/Taskbar';
import { StartMenu } from './components/StartMenu';
import { CalendarFlyout, QuickSettings } from './components/QuickSettings';
import { WidgetCard, WidgetsBoard } from './components/DesktopWidgets';
import { VirtualKeyboard } from './components/VirtualKeyboard';
import { FileManagerApp } from './components/apps/FileManagerApp';
import { CameraApp } from './components/apps/CameraApp';
import { DialerApp } from './components/apps/DialerApp';
import { GamesApp } from './components/apps/GamesApp';
import { ControlPanelApp } from './components/apps/ControlPanelApp';
import { SettingsApp } from './components/apps/SettingsApp';
import { NotesApp } from './components/apps/NotesApp';
import { CalculatorApp } from './components/apps/CalculatorApp';
import { DeviceServiceApp } from './components/apps/DeviceServiceApp';

const STORAGE_KEYS = {
  settings: 'lopez_launcher_settings_v1',
  shortcuts: 'lopez_launcher_shortcuts_v1',
  widgets: 'lopez_launcher_widgets_v1',
  recents: 'lopez_launcher_recents_v1',
  debugLogs: 'lopez_launcher_debug_log_v1',
  deviceServiceMigrated: 'lopez_launcher_migrated_device_service_v1',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...(fallback as object), ...(JSON.parse(raw) as object) } as T;
  } catch {
    return fallback;
  }
}

function loadArray<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const isOnline = useOnlineStatus();

  const [settings, setSettings] = useState<LauncherSettings>(() =>
    loadJson(STORAGE_KEYS.settings, INITIAL_SETTINGS)
  );
  const [shortcuts, setShortcuts] = useState<DesktopShortcut[]>(() => {
    const saved = loadArray(STORAGE_KEYS.shortcuts, DEFAULT_SHORTCUTS);
    try {
      const migrated = localStorage.getItem(STORAGE_KEYS.deviceServiceMigrated);
      if (!migrated) {
        localStorage.setItem(STORAGE_KEYS.deviceServiceMigrated, '1');
        if (!saved.some((s) => s.appId === 'deviceService')) {
          return [
            ...saved,
            {
              id: 'sc-device-service',
              title: 'Device Service',
              appId: 'deviceService',
              iconKey: 'deviceService',
              pinnedToStart: true,
              pinnedToTaskbar: true,
            },
          ];
        }
      }
    } catch {
      /* ignore */
    }
    return saved;
  });
  const [widgets, setWidgets] = useState<WidgetConfig[]>(() =>
    loadArray(STORAGE_KEYS.widgets, DEFAULT_WIDGETS)
  );
  const [recents, setRecents] = useState<CallRecord[]>(() =>
    loadArray(STORAGE_KEYS.recents, [])
  );
  const [debugLogs, setDebugLogs] = useState<DebugLogEntry[]>(() => {
    const saved = loadArray<DebugLogEntry>(STORAGE_KEYS.debugLogs, []);
    if (saved.length > 0) return saved;
    return [
      {
        id: 'dbg-init',
        timestamp: new Date().toLocaleTimeString([], { hour12: false }),
        level: 'info',
        source: 'launcher',
        message: 'Device Service debug registry initialized.',
      },
    ];
  });
  const [files, setFiles] = useState<FileItem[]>(INITIAL_FILES);
  const [controls, setControls] = useState<ControlState>(DEFAULT_CONTROLS);

  // Lock screen / setup state
  const [screenMode, setScreenMode] = useState<'setup' | 'lock' | 'desktop'>(() => {
    const saved = loadJson(STORAGE_KEYS.settings, INITIAL_SETTINGS);
    if (!saved.setupCompleted) return 'setup';
    return saved.lockScreenEnabled ? 'lock' : 'desktop';
  });

  // Desktop UI state
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [activeWindowId, setActiveWindowId] = useState<string | null>(null);
  const zCounterRef = useRef(20);
  const [startOpen, setStartOpen] = useState(false);
  const [quickSettingsOpen, setQuickSettingsOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [widgetsOpen, setWidgetsOpen] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [screenTorchOverlay, setScreenTorchOverlay] = useState(false);
  const torchStreamRef = useRef<MediaStream | null>(null);

  // Audio playback state
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [playingTrackIndex, setPlayingTrackIndex] = useState(0);

  // Context menu & shortcut modal & toast
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [addShortcutOpen, setAddShortcutOpen] = useState(false);
  const [newScTitle, setNewScTitle] = useState('');
  const [newScType, setNewScType] = useState<'app' | 'url'>('app');
  const [newScApp, setNewScApp] = useState<AppId>('files');
  const [newScUrl, setNewScUrl] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const wakeLock = useWakeLock(settings.keepAwakeEnabled && screenMode === 'desktop');

  // Ensure default password hash is populated once
  useEffect(() => {
    if (!settings.passwordHash) {
      getDefaultPasswordHash().then((h) => {
        setSettings((prev) => (prev.passwordHash ? prev : { ...prev, passwordHash: h }));
      });
    }
  }, [settings.passwordHash]);

  // Persist settings/shortcuts/widgets/recents
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings)); } catch { /* ignore */ }
  }, [settings]);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.shortcuts, JSON.stringify(shortcuts)); } catch { /* ignore */ }
  }, [shortcuts]);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.widgets, JSON.stringify(widgets)); } catch { /* ignore */ }
  }, [widgets]);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.recents, JSON.stringify(recents.slice(0, 30))); } catch { /* ignore */ }
  }, [recents]);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.debugLogs, JSON.stringify(debugLogs.slice(0, 150))); } catch { /* ignore */ }
  }, [debugLogs]);

  const addDebugLog = useCallback((level: DebugLogLevel, source: string, message: string) => {
    const entry: DebugLogEntry = {
      id: `dbg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toLocaleTimeString([], { hour12: false }),
      level,
      source,
      message,
    };
    setDebugLogs((prev) => [entry, ...prev].slice(0, 150));
  }, []);

  // Capture uncaught errors and unhandled rejections into Device Service debug registry
  useEffect(() => {
    const onError = (e: ErrorEvent) => {
      addDebugLog('error', 'runtime', e.message || 'Uncaught runtime error');
    };
    const onRejection = (e: PromiseRejectionEvent) => {
      const reason =
        e.reason instanceof Error
          ? e.reason.message
          : typeof e.reason === 'string'
          ? e.reason
          : 'Unhandled promise rejection';
      addDebugLog('error', 'promise', reason);
    };
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);
    return () => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRejection);
    };
  }, [addDebugLog]);

  // Sync Tailwind v4 .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Sync synth music volume
  useEffect(() => {
    synthPlayer.setVolume(controls.volume / 100);
  }, [controls.volume]);

  useEffect(() => {
    return () => {
      synthPlayer.stop();
      if (torchStreamRef.current) {
        torchStreamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  }, []);

  const activeWallpaper = useMemo(() => {
    if (settings.customWallpaperUrl && settings.wallpaperId === 'custom') {
      return settings.customWallpaperUrl;
    }
    const found = WALLPAPERS.find((w) => w.id === settings.wallpaperId);
    return found ? found.url : WALLPAPERS[settings.theme === 'dark' ? 1 : 0].url;
  }, [settings.customWallpaperUrl, settings.wallpaperId, settings.theme]);

  const closeAllFlyouts = useCallback(() => {
    setStartOpen(false);
    setQuickSettingsOpen(false);
    setCalendarOpen(false);
    setWidgetsOpen(false);
    setContextMenu(null);
  }, []);

  const launchApp = useCallback(
    (appId: AppId, initialParam?: string) => {
      if (appId === 'keyboard') {
        setKeyboardOpen((v) => !v);
        return;
      }

      setStartOpen(false);
      setQuickSettingsOpen(false);
      setCalendarOpen(false);
      setWidgetsOpen(false);
      setContextMenu(null);

      const nextZ = ++zCounterRef.current;
      const existing = windows.find((w) => w.appId === appId);
      if (existing) {
        setActiveWindowId(existing.id);
        setWindows((prev) =>
          prev.map((w) =>
            w.id === existing.id
              ? { ...w, minimized: false, zIndex: nextZ, initialParam: initialParam ?? w.initialParam }
              : w
          )
        );
      } else {
        const meta = APP_CATALOG[appId];
        const offset = (windows.length % 6) * 26;
        const maxW = typeof window !== 'undefined' ? window.innerWidth : 1280;
        const maxH = typeof window !== 'undefined' ? window.innerHeight : 720;
        const w = Math.min(meta.defaultWidth, Math.max(320, maxW - 40));
        const h = Math.min(meta.defaultHeight, Math.max(320, maxH - 84));
        const id = `win-${appId}-${Date.now()}`;
        setActiveWindowId(id);
        setWindows((prev) => [
          ...prev,
          {
            id,
            appId,
            title: meta.title,
            x: Math.max(12, Math.round((maxW - w) / 2) + offset - 30),
            y: Math.max(12, Math.round((maxH - 48 - h) / 2) + offset - 20),
            width: w,
            height: h,
            zIndex: nextZ,
            minimized: false,
            maximized: false,
            initialParam,
          },
        ]);
      }
      addDebugLog('debug', 'launcher', `Opened ${APP_CATALOG[appId].title}`);
    },
    [windows, addDebugLog]
  );

  const handleTaskbarLaunch = useCallback(
    (appId: AppId) => {
      const existing = windows.find((w) => w.appId === appId);
      if (existing && !existing.minimized && existing.id === activeWindowId) {
        setWindows((prev) => prev.map((w) => (w.id === existing.id ? { ...w, minimized: true } : w)));
        setActiveWindowId(null);
      } else {
        launchApp(appId);
      }
    },
    [windows, activeWindowId, launchApp]
  );

  const focusWindow = useCallback((id: string) => {
    const nextZ = ++zCounterRef.current;
    setActiveWindowId(id);
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, zIndex: nextZ } : w)));
  }, []);

  const closeWindow = useCallback((id: string) => {
    setWindows((prev) => prev.filter((w) => w.id !== id));
    setActiveWindowId((curr) => (curr === id ? null : curr));
  }, []);

  const minimizeWindow = useCallback((id: string) => {
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, minimized: true } : w)));
    setActiveWindowId((curr) => (curr === id ? null : curr));
  }, []);

  const maximizeWindow = useCallback((id: string) => {
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, maximized: !w.maximized } : w)));
  }, []);

  const moveWindow = useCallback((id: string, x: number, y: number) => {
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, x, y } : w)));
  }, []);

  const updateSettings = useCallback((patch: Partial<LauncherSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const updateControl = useCallback(<K extends keyof ControlState>(key: K, value: ControlState[K]) => {
    setControls((prev) => ({ ...prev, [key]: value }));
  }, []);

  const toggleTheme = useCallback(() => {
    setSettings((prev) => {
      const nextTheme = prev.theme === 'dark' ? 'light' : 'dark';
      const nextWallpaper =
        prev.wallpaperId === 'bloom-dark' && nextTheme === 'light'
          ? 'bloom-light'
          : prev.wallpaperId === 'bloom-light' && nextTheme === 'dark'
          ? 'bloom-dark'
          : prev.wallpaperId;
      return { ...prev, theme: nextTheme, wallpaperId: nextWallpaper };
    });
  }, []);

  const toggleBluetooth = useCallback(async () => {
    const next = !controls.bluetooth;
    updateControl('bluetooth', next);
    if (next && typeof navigator !== 'undefined' && 'bluetooth' in navigator) {
      try {
        const bt = navigator as unknown as {
          bluetooth: { requestDevice: (opts: { acceptAllDevices: boolean }) => Promise<{ name?: string }> };
        };
        const dev = await bt.bluetooth.requestDevice({ acceptAllDevices: true });
        showToast(`Bluetooth paired with ${dev.name || 'device'}`);
      } catch {
        showToast('Bluetooth toggled in launcher');
      }
    } else {
      showToast(next ? 'Bluetooth enabled in launcher' : 'Bluetooth turned off');
    }
  }, [controls.bluetooth, updateControl, showToast]);

  const toggleTorch = useCallback(async () => {
    const next = !controls.torch;
    if (!next) {
      if (torchStreamRef.current) {
        torchStreamRef.current.getTracks().forEach((t) => t.stop());
        torchStreamRef.current = null;
      }
      setScreenTorchOverlay(false);
      updateControl('torch', false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      const track = stream.getVideoTracks()[0];
      await track.applyConstraints({ advanced: [{ torch: true } as MediaTrackConstraintSet] });
      torchStreamRef.current = stream;
      updateControl('torch', true);
      showToast('Camera torch turned on');
    } catch {
      updateControl('torch', true);
      setScreenTorchOverlay(true);
      showToast('Using bright screen torch');
    }
  }, [controls.torch, updateControl, showToast]);

  const toggleSynthPlay = useCallback(() => {
    if (isMusicPlaying) {
      synthPlayer.stop();
      setIsMusicPlaying(false);
    } else {
      synthPlayer.start(playingTrackIndex, controls.volume / 100);
      setIsMusicPlaying(true);
    }
  }, [isMusicPlaying, playingTrackIndex, controls.volume]);

  const selectSynthTrack = useCallback(
    (index: number) => {
      setPlayingTrackIndex(index);
      synthPlayer.start(index, controls.volume / 100);
      setIsMusicPlaying(true);
    },
    [controls.volume]
  );

  const handleToggleWidgetDesktop = useCallback((id: WidgetId) => {
    setWidgets((prev) =>
      prev.map((w) => (w.id === id ? { ...w, showOnDesktop: !w.showOnDesktop } : w))
    );
  }, []);

  const handleCreateShortcut = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newScTitle.trim();
    if (!title) return;
    if (newScType === 'app') {
      setShortcuts((prev) => [
        ...prev,
        {
          id: `sc-${Date.now()}`,
          title,
          appId: newScApp,
          iconKey: newScApp,
          pinnedToStart: true,
          pinnedToTaskbar: false,
        },
      ]);
    } else {
      const url = newScUrl.trim();
      if (!url) return;
      setShortcuts((prev) => [
        ...prev,
        {
          id: `sc-${Date.now()}`,
          title,
          customUrl: /^https?:\/\//i.test(url) ? url : `https://${url}`,
          iconKey: 'globe',
          pinnedToStart: true,
          pinnedToTaskbar: false,
        },
      ]);
    }
    setNewScTitle('');
    setNewScUrl('');
    setAddShortcutOpen(false);
    showToast(`Added shortcut "${title}"`);
  };

  const openCustomUrl = (url: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.click();
  };

  const pinnedDesktopWidgets = widgets.filter((w) => w.showOnDesktop);

  const brightnessOpacity = Math.max(0, Math.min(0.62, (100 - controls.brightness) / 100));

  const renderWindowContent = (win: WindowState) => {
    switch (win.appId) {
      case 'files':
      case 'music':
      case 'photos': {
        const initialCat: FileCategory =
          win.appId === 'music'
            ? 'music'
            : win.appId === 'photos'
            ? 'pictures'
            : (win.initialParam as FileCategory) || 'home';
        return (
          <FileManagerApp
            files={files}
            initialCategory={initialCat}
            volume={controls.volume}
            isMusicPlaying={isMusicPlaying}
            playingTrackIndex={playingTrackIndex}
            onSelectSynthTrack={selectSynthTrack}
            onToggleSynthPlay={toggleSynthPlay}
            onAddFiles={(added) => {
              setFiles((prev) => [...added, ...prev]);
              showToast(`Added ${added.length} item${added.length > 1 ? 's' : ''} to File Explorer`);
            }}
            onDeleteFile={(id) => setFiles((prev) => prev.filter((f) => f.id !== id))}
            onSetWallpaper={(url) => {
              updateSettings({ customWallpaperUrl: url, wallpaperId: 'custom' });
              showToast('Desktop wallpaper updated');
            }}
          />
        );
      }
      case 'camera':
        return (
          <CameraApp
            onSaveMedia={(item) => {
              setFiles((prev) => [item, ...prev]);
              showToast(`Saved ${item.name} to File Explorer`);
            }}
          />
        );
      case 'dialer':
        return (
          <DialerApp
            dial999Enabled={settings.dial999Enabled}
            recents={recents}
            volume={controls.volume}
            onAddCallRecord={(rec) => setRecents((prev) => [rec, ...prev])}
            onTrigger999Launch={() => {
              setWindows((prev) => prev.map((w) => ({ ...w, minimized: true })));
              setActiveWindowId(null);
              showToast("Dial 999 triggered — Lopez's comp launcher ready");
            }}
          />
        );
      case 'controlPanel':
        return (
          <ControlPanelApp
            controls={controls}
            theme={settings.theme}
            keepAwakeEnabled={settings.keepAwakeEnabled}
            wakeLockActive={wakeLock.active}
            isOnline={isOnline}
            onUpdateControl={updateControl}
            onToggleBluetooth={toggleBluetooth}
            onToggleTorch={toggleTorch}
            onToggleTheme={toggleTheme}
            onToggleKeepAwake={() => updateSettings({ keepAwakeEnabled: !settings.keepAwakeEnabled })}
          />
        );
      case 'games':
        return <GamesApp />;
      case 'notes':
        return (
          <NotesApp
            value={settings.noteText}
            onChange={(noteText) => updateSettings({ noteText })}
          />
        );
      case 'calculator':
        return <CalculatorApp />;
      case 'deviceService':
        return (
          <DeviceServiceApp
            isOnline={isOnline}
            controls={controls}
            keepAwakeEnabled={settings.keepAwakeEnabled}
            wakeLockActive={wakeLock.active}
            wakeLockSupported={wakeLock.supported}
            debugLogs={debugLogs}
            onAddDebugLog={addDebugLog}
            onClearDebugLogs={() => {
              setDebugLogs([]);
              showToast('Debug registry cleared');
            }}
            onToggleKeepAwake={() =>
              updateSettings({ keepAwakeEnabled: !settings.keepAwakeEnabled })
            }
            onOpenSettings={() => launchApp('settings')}
          />
        );
      case 'settings':
        return (
          <SettingsApp
            settings={settings}
            shortcuts={shortcuts}
            widgets={widgets}
            wakeLockActive={wakeLock.active}
            onUpdateSettings={updateSettings}
            onToggleWidgetDesktop={handleToggleWidgetDesktop}
            onRemoveShortcut={(id) => setShortcuts((prev) => prev.filter((s) => s.id !== id))}
            onTogglePinTaskbar={(id) =>
              setShortcuts((prev) =>
                prev.map((s) => (s.id === id ? { ...s, pinnedToTaskbar: !s.pinnedToTaskbar } : s))
              )
            }
            onOpenAddShortcut={() => setAddShortcutOpen(true)}
            onLockNow={() => {
              closeAllFlyouts();
              setScreenMode('lock');
            }}
            onResetDefaults={() => {
              setShortcuts(DEFAULT_SHORTCUTS);
              setWidgets(DEFAULT_WIDGETS);
              showToast('Default shortcuts and widgets restored');
            }}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-slate-950">
      {/* Lock Screen / Installation Setup */}
      {screenMode !== 'desktop' ? (
        <LockScreen
          mode={screenMode}
          userName={settings.userName}
          passwordRequired={settings.passwordRequired}
          storedHash={settings.passwordHash}
          dial999Enabled={settings.dial999Enabled}
          onUnlock={(newSetupHash) => {
            if (newSetupHash) {
              updateSettings({ setupCompleted: true, passwordHash: newSetupHash });
            }
            setScreenMode('desktop');
            showToast("Welcome to Lopez's comp launcher");
          }}
          onQuickAction={(action) => {
            if (action === 'keyboard') {
              setKeyboardOpen((v) => !v);
            } else {
              setScreenMode('desktop');
              launchApp(action);
            }
          }}
        />
      ) : (
        /* Desktop Canvas */
        <div
          className="relative h-full w-full overflow-hidden bg-slate-200 dark:bg-slate-950"
          style={{
            backgroundImage: `url(${activeWallpaper})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
          onClick={closeAllFlyouts}
          onContextMenu={(e) => {
            e.preventDefault();
            closeAllFlyouts();
            setContextMenu({
              x: Math.min(e.clientX, window.innerWidth - 210),
              y: Math.min(e.clientY, window.innerHeight - 250),
            });
          }}
        >
          {/* Subtle readability vignette */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/15 via-transparent to-black/20" />

          {/* Desktop Shortcut Grid */}
          <main className="relative z-10 flex h-[calc(100%-48px)] w-full justify-between p-3 sm:p-4">
            <div className="win-scroll flex max-h-full flex-col flex-wrap content-start gap-2 overflow-y-auto pr-2">
              {shortcuts.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onDoubleClick={() => {
                    if (sc.appId) launchApp(sc.appId);
                    else if (sc.customUrl) openCustomUrl(sc.customUrl);
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (window.innerWidth < 768 || e.detail === 2) {
                      if (sc.appId) launchApp(sc.appId);
                      else if (sc.customUrl) openCustomUrl(sc.customUrl);
                    }
                  }}
                  className="group flex w-22 flex-col items-center gap-1.5 rounded-lg p-2 text-center transition hover:bg-white/18 focus-visible:bg-white/22 focus-visible:outline-none active:scale-95 cursor-pointer"
                >
                  <AppIcon iconKey={sc.iconKey} className="h-10 w-10 drop-shadow-md transition-transform group-hover:scale-105" />
                  <span className="desktop-icon-shadow line-clamp-2 text-[11px] font-medium leading-tight text-white">
                    {sc.title}
                  </span>
                </button>
              ))}
            </div>

            {/* Pinned Desktop Widgets (right rail on md+) */}
            {settings.showDesktopWidgets && pinnedDesktopWidgets.length > 0 && (
              <div
                className="win-scroll hidden md:flex w-68 shrink-0 flex-col gap-3 overflow-y-auto pl-2"
                onClick={(e) => e.stopPropagation()}
              >
                {pinnedDesktopWidgets.map((w) => (
                  <WidgetCard
                    key={w.id}
                    id={w.id}
                    noteText={settings.noteText}
                    onChangeNote={(noteText) => updateSettings({ noteText })}
                    isOnline={isOnline}
                    wakeLockActive={wakeLock.active}
                    keepAwakeEnabled={settings.keepAwakeEnabled}
                    onToggleKeepAwake={() =>
                      updateSettings({ keepAwakeEnabled: !settings.keepAwakeEnabled })
                    }
                    playingTrackIndex={playingTrackIndex}
                    isMusicPlaying={isMusicPlaying}
                    onToggleMusic={toggleSynthPlay}
                    onOpenApp={(appId) => launchApp(appId)}
                  />
                ))}
              </div>
            )}
          </main>

          {/* Open Windows */}
          {windows.map((win) => (
            <WindowFrame
              key={win.id}
              win={win}
              isFocused={activeWindowId === win.id}
              onFocus={() => focusWindow(win.id)}
              onClose={() => closeWindow(win.id)}
              onMinimize={() => minimizeWindow(win.id)}
              onMaximize={() => maximizeWindow(win.id)}
              onMove={(x, y) => moveWindow(win.id, x, y)}
            >
              {renderWindowContent(win)}
            </WindowFrame>
          ))}

          {/* Desktop Context Menu */}
          {contextMenu && (
            <div
              style={{ left: contextMenu.x, top: contextMenu.y }}
              onClick={(e) => e.stopPropagation()}
              className="win-acrylic win-flyout-shadow animate-win-pop fixed z-[80] w-52 rounded-xl border border-slate-900/12 p-1.5 text-xs text-slate-900 dark:border-white/12 dark:text-slate-100"
            >
              {[
                { label: 'Add shortcut', icon: Plus, action: () => { setContextMenu(null); setAddShortcutOpen(true); } },
                { label: 'Widgets board', icon: LayoutGrid, action: () => { setContextMenu(null); setWidgetsOpen(true); } },
                {
                  label: settings.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode',
                  icon: settings.theme === 'dark' ? Sun : Moon,
                  action: () => { setContextMenu(null); toggleTheme(); },
                },
                { label: 'Refresh desktop', icon: RefreshCw, action: () => { setContextMenu(null); showToast('Desktop refreshed'); } },
                { label: 'Display settings', icon: Settings, action: () => { setContextMenu(null); launchApp('settings'); } },
                { label: 'Lock screen', icon: Lock, action: () => { setContextMenu(null); setScreenMode('lock'); } },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={item.action}
                    className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition hover:bg-slate-900/8 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <Icon className="h-3.5 w-3.5 text-slate-600 dark:text-slate-300" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Start Menu, Widgets, Quick Settings, Calendar */}
          <StartMenu
            isOpen={startOpen}
            userName={settings.userName}
            theme={settings.theme}
            shortcuts={shortcuts}
            searchFocusSignal={0}
            onClose={() => setStartOpen(false)}
            onLaunchApp={(appId) => launchApp(appId)}
            onOpenCustomUrl={openCustomUrl}
            onToggleTheme={toggleTheme}
            onLock={() => setScreenMode('lock')}
            onAddShortcut={() => {
              setStartOpen(false);
              setAddShortcutOpen(true);
            }}
          />

          <WidgetsBoard
            open={widgetsOpen}
            widgets={widgets}
            onClose={() => setWidgetsOpen(false)}
            onTogglePinDesktop={handleToggleWidgetDesktop}
            cardProps={{
              noteText: settings.noteText,
              onChangeNote: (noteText) => updateSettings({ noteText }),
              isOnline,
              wakeLockActive: wakeLock.active,
              keepAwakeEnabled: settings.keepAwakeEnabled,
              onToggleKeepAwake: () =>
                updateSettings({ keepAwakeEnabled: !settings.keepAwakeEnabled }),
              playingTrackIndex,
              isMusicPlaying,
              onToggleMusic: toggleSynthPlay,
              onOpenApp: (appId) => launchApp(appId),
            }}
          />

          <QuickSettings
            open={quickSettingsOpen}
            controls={controls}
            theme={settings.theme}
            keepAwakeEnabled={settings.keepAwakeEnabled}
            wakeLockActive={wakeLock.active}
            onUpdateControl={updateControl}
            onToggleBluetooth={toggleBluetooth}
            onToggleTorch={toggleTorch}
            onToggleTheme={toggleTheme}
            onToggleKeepAwake={() =>
              updateSettings({ keepAwakeEnabled: !settings.keepAwakeEnabled })
            }
            onOpenControlPanel={() => launchApp('controlPanel')}
            onOpenSettings={() => launchApp('settings')}
          />

          <CalendarFlyout open={calendarOpen} />

          {/* Taskbar */}
          <Taskbar
            align={settings.taskbarAlign}
            shortcuts={shortcuts}
            windows={windows}
            activeWindowId={activeWindowId}
            startOpen={startOpen}
            quickSettingsOpen={quickSettingsOpen}
            calendarOpen={calendarOpen}
            widgetsOpen={widgetsOpen}
            keyboardOpen={keyboardOpen}
            controls={controls}
            wakeLockActive={wakeLock.active}
            isOnline={isOnline}
            onToggleStart={() => {
              setQuickSettingsOpen(false);
              setCalendarOpen(false);
              setWidgetsOpen(false);
              setStartOpen((v) => !v);
            }}
            onOpenSearch={() => {
              setQuickSettingsOpen(false);
              setCalendarOpen(false);
              setWidgetsOpen(false);
              setStartOpen(true);
            }}
            onToggleWidgets={() => {
              setStartOpen(false);
              setQuickSettingsOpen(false);
              setCalendarOpen(false);
              setWidgetsOpen((v) => !v);
            }}
            onToggleQuickSettings={() => {
              setStartOpen(false);
              setCalendarOpen(false);
              setWidgetsOpen(false);
              setQuickSettingsOpen((v) => !v);
            }}
            onToggleCalendar={() => {
              setStartOpen(false);
              setQuickSettingsOpen(false);
              setWidgetsOpen(false);
              setCalendarOpen((v) => !v);
            }}
            onToggleKeyboard={() => setKeyboardOpen((v) => !v)}
            onShowDesktop={() => {
              setWindows((prev) => prev.map((w) => ({ ...w, minimized: true })));
              setActiveWindowId(null);
              closeAllFlyouts();
            }}
            onLaunchApp={handleTaskbarLaunch}
          />
        </div>
      )}

      {/* Virtual Touch Keyboard (available on both lock screen & desktop) */}
      <VirtualKeyboard open={keyboardOpen} onClose={() => setKeyboardOpen(false)} />

      {/* Add Custom Shortcut Modal */}
      {addShortcutOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setAddShortcutOpen(false)}
        >
          <form
            onSubmit={handleCreateShortcut}
            onClick={(e) => e.stopPropagation()}
            className="animate-win-pop w-full max-w-sm rounded-xl border border-slate-200 bg-white p-5 text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Add Desktop Shortcut</h3>
              <button
                type="button"
                onClick={() => setAddShortcutOpen(false)}
                aria-label="Close modal"
                className="rounded p-1 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-medium">Name</label>
                <input
                  type="text"
                  autoFocus
                  required
                  value={newScTitle}
                  onChange={(e) => setNewScTitle(e.target.value)}
                  placeholder="e.g. News, Music, Work"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-[#0067c0] dark:border-slate-700 dark:bg-slate-800"
                />
              </div>

              <div className="flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setNewScType('app')}
                  className={`flex-1 rounded-md py-1.5 font-medium cursor-pointer ${
                    newScType === 'app' ? 'bg-white shadow-xs dark:bg-slate-950' : ''
                  }`}
                >
                  Built-in App
                </button>
                <button
                  type="button"
                  onClick={() => setNewScType('url')}
                  className={`flex-1 rounded-md py-1.5 font-medium cursor-pointer ${
                    newScType === 'url' ? 'bg-white shadow-xs dark:bg-slate-950' : ''
                  }`}
                >
                  Website Link
                </button>
              </div>

              {newScType === 'app' ? (
                <div className="win-scroll grid max-h-48 grid-cols-3 gap-2 overflow-y-auto pr-1">
                  {(Object.keys(APP_CATALOG) as AppId[]).map((id) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setNewScApp(id)}
                      className={`flex flex-col items-center gap-1 rounded-lg border p-2 cursor-pointer ${
                        newScApp === id
                          ? 'border-[#0067c0] bg-[#0067c0]/10'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <AppIcon iconKey={id as IconKey} className="h-6 w-6" />
                      <span className="truncate w-full text-center text-[10px]">{APP_CATALOG[id].title}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div>
                  <label className="mb-1 block font-medium">URL</label>
                  <input
                    type="text"
                    required
                    value={newScUrl}
                    onChange={(e) => setNewScUrl(e.target.value)}
                    placeholder="example.com"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-[#0067c0] dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
              )}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAddShortcutOpen(false)}
                className="rounded-lg px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#0067c0] px-4 py-2 text-xs font-medium text-white hover:bg-[#005fb8] cursor-pointer"
              >
                Add Shortcut
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Bright Screen Flashlight Fallback Overlay */}
      {screenTorchOverlay && (
        <div className="fixed inset-0 z-[130] flex flex-col items-center justify-center bg-white text-slate-900">
          <Flashlight className="h-14 w-14 text-amber-500" />
          <p className="mt-3 text-sm font-semibold">Screen Torch Active</p>
          <button
            type="button"
            onClick={toggleTorch}
            className="mt-6 rounded-full bg-slate-900 px-6 py-2.5 text-sm font-medium text-white hover:bg-slate-800 cursor-pointer"
          >
            Turn off torch
          </button>
        </div>
      )}

      {/* Night Light & Brightness Overlays */}
      {controls.nightLight && (
        <div className="pointer-events-none fixed inset-0 z-[110] bg-amber-500/15 mix-blend-multiply" />
      )}
      {brightnessOpacity > 0 && (
        <div
          className="pointer-events-none fixed inset-0 z-[111] bg-black transition-opacity duration-150"
          style={{ opacity: brightnessOpacity }}
        />
      )}

      {/* Offline Banner */}
      {!isOnline && (
        <div className="fixed left-3 top-3 z-[95] flex items-center gap-2 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-medium text-white shadow-lg">
          <WifiOff className="h-3.5 w-3.5" />
          <span>Offline Mode — cached launcher active</span>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="animate-win-slide-up fixed right-3 top-3 z-[96] rounded-lg border border-white/15 bg-slate-900/90 px-4 py-2 text-xs font-medium text-white shadow-xl backdrop-blur-md">
          {toast}
        </div>
      )}
    </div>
  );
}
