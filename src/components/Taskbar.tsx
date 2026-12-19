import React, { useEffect, useState } from 'react';
import {
  Battery,
  Bluetooth,
  Keyboard,
  LayoutGrid,
  Search,
  ShieldCheck,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { AppId, ControlState, DesktopShortcut, WindowState } from '../types';
import { AppIcon, WindowsLogo } from './AppIcons';

interface TaskbarProps {
  align: 'center' | 'left';
  shortcuts: DesktopShortcut[];
  windows: WindowState[];
  activeWindowId: string | null;
  startOpen: boolean;
  quickSettingsOpen: boolean;
  calendarOpen: boolean;
  widgetsOpen: boolean;
  keyboardOpen: boolean;
  controls: ControlState;
  wakeLockActive: boolean;
  isOnline: boolean;
  onToggleStart: () => void;
  onOpenSearch: () => void;
  onToggleWidgets: () => void;
  onToggleQuickSettings: () => void;
  onToggleCalendar: () => void;
  onToggleKeyboard: () => void;
  onShowDesktop: () => void;
  onLaunchApp: (appId: AppId) => void;
}

export const Taskbar: React.FC<TaskbarProps> = ({
  align,
  shortcuts,
  windows,
  activeWindowId,
  startOpen,
  quickSettingsOpen,
  calendarOpen,
  widgetsOpen,
  keyboardOpen,
  controls,
  wakeLockActive,
  isOnline,
  onToggleStart,
  onOpenSearch,
  onToggleWidgets,
  onToggleQuickSettings,
  onToggleCalendar,
  onToggleKeyboard,
  onShowDesktop,
  onLaunchApp,
}) => {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 10000);
    return () => window.clearInterval(id);
  }, []);

  const pinnedApps = shortcuts.filter((s) => s.pinnedToTaskbar && s.appId);
  const pinnedIds = new Set(pinnedApps.map((p) => p.appId));
  const extraRunning = windows.filter((w) => !pinnedIds.has(w.appId));

  const timeText = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const dateText = now.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <footer className="win-acrylic fixed bottom-0 left-0 right-0 z-50 flex h-12 items-center border-t border-slate-900/10 px-2 text-slate-900 dark:border-white/10 dark:text-slate-100">
      {/* Left Widgets Button */}
      <div className="flex shrink-0 items-center">
        <button
          type="button"
          onClick={onToggleWidgets}
          title="Widgets"
          aria-label="Toggle widgets board"
          className={`flex h-9 items-center gap-2 rounded-md px-2.5 text-xs font-medium transition cursor-pointer ${
            widgetsOpen
              ? 'bg-slate-900/10 dark:bg-white/15'
              : 'hover:bg-slate-900/8 dark:hover:bg-white/10'
          }`}
        >
          <LayoutGrid className="h-4 w-4 text-[#0067c0] dark:text-[#60cdff]" />
          <span className="hidden md:inline whitespace-nowrap">Widgets</span>
        </button>
      </div>

      {/* Main App Bar (centered or left aligned) */}
      <div
        className={`flex min-w-0 flex-1 items-center gap-1 overflow-x-auto px-1 ${
          align === 'center' ? 'justify-center' : 'justify-start pl-2'
        }`}
      >
        <button
          type="button"
          onClick={onToggleStart}
          title="Start"
          aria-label="Toggle Start Menu"
          className={`flex h-9 w-10 shrink-0 items-center justify-center rounded-md transition active:scale-95 cursor-pointer ${
            startOpen
              ? 'bg-slate-900/12 dark:bg-white/18'
              : 'hover:bg-slate-900/8 dark:hover:bg-white/10'
          }`}
        >
          <WindowsLogo className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={onOpenSearch}
          title="Search launcher"
          aria-label="Search apps and files"
          className="hidden sm:flex h-8 shrink-0 items-center gap-2 rounded-full border border-slate-900/10 bg-white/60 px-3 text-xs text-slate-600 transition hover:bg-white/85 dark:border-white/10 dark:bg-white/8 dark:text-slate-300 dark:hover:bg-white/14 cursor-pointer"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="hidden lg:inline whitespace-nowrap pr-3">Search</span>
        </button>

        {pinnedApps.map((sc) => {
          const appId = sc.appId!;
          const win = windows.find((w) => w.appId === appId);
          const isOpen = Boolean(win);
          const isActive = Boolean(win && !win.minimized && win.id === activeWindowId);
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => onLaunchApp(appId)}
              title={sc.title}
              aria-label={sc.title}
              className={`relative flex h-9 w-10 shrink-0 items-center justify-center rounded-md transition active:scale-95 cursor-pointer ${
                isActive
                  ? 'bg-slate-900/12 dark:bg-white/16'
                  : 'hover:bg-slate-900/8 dark:hover:bg-white/10'
              }`}
            >
              <AppIcon iconKey={sc.iconKey} className="h-5.5 w-5.5" />
              {isOpen && (
                <span
                  className={`absolute bottom-0.5 h-0.5 rounded-full transition-all ${
                    isActive
                      ? 'w-4 bg-[#0067c0] dark:bg-[#60cdff]'
                      : 'w-1.5 bg-slate-500 dark:bg-slate-400'
                  }`}
                />
              )}
            </button>
          );
        })}

        {extraRunning.map((win) => {
          const isActive = !win.minimized && win.id === activeWindowId;
          return (
            <button
              key={win.id}
              type="button"
              onClick={() => onLaunchApp(win.appId)}
              title={win.title}
              aria-label={win.title}
              className={`relative flex h-9 w-10 shrink-0 items-center justify-center rounded-md transition active:scale-95 cursor-pointer ${
                isActive
                  ? 'bg-slate-900/12 dark:bg-white/16'
                  : 'hover:bg-slate-900/8 dark:hover:bg-white/10'
              }`}
            >
              <AppIcon iconKey={win.appId} className="h-5.5 w-5.5" />
              <span
                className={`absolute bottom-0.5 h-0.5 rounded-full transition-all ${
                  isActive
                    ? 'w-4 bg-[#0067c0] dark:bg-[#60cdff]'
                    : 'w-1.5 bg-slate-500 dark:bg-slate-400'
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Right System Tray */}
      <div className="flex shrink-0 items-center gap-0.5">
        {wakeLockActive && (
          <span
            title="Sleep Guard active"
            className="hidden sm:flex h-8 w-7 items-center justify-center text-emerald-600 dark:text-emerald-400"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
          </span>
        )}

        <button
          type="button"
          onClick={onToggleKeyboard}
          title="Touch Keyboard"
          aria-label="Toggle touch keyboard"
          className={`flex h-9 w-8 items-center justify-center rounded-md transition cursor-pointer ${
            keyboardOpen
              ? 'bg-slate-900/12 text-[#0067c0] dark:bg-white/15 dark:text-[#60cdff]'
              : 'hover:bg-slate-900/8 dark:hover:bg-white/10'
          }`}
        >
          <Keyboard className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onToggleQuickSettings}
          title="Quick Settings"
          aria-label="Open Quick Settings"
          className={`flex h-9 items-center gap-1.5 rounded-md px-2 transition cursor-pointer ${
            quickSettingsOpen
              ? 'bg-slate-900/12 dark:bg-white/15'
              : 'hover:bg-slate-900/8 dark:hover:bg-white/10'
          }`}
        >
          {controls.wifi && isOnline ? (
            <Wifi className="h-3.5 w-3.5" />
          ) : (
            <WifiOff className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
          )}
          {controls.bluetooth && <Bluetooth className="hidden sm:inline h-3.5 w-3.5 text-[#0067c0] dark:text-[#60cdff]" />}
          {controls.volume === 0 ? (
            <VolumeX className="hidden sm:inline h-3.5 w-3.5" />
          ) : (
            <Volume2 className="hidden sm:inline h-3.5 w-3.5" />
          )}
          <Battery className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={onToggleCalendar}
          title="Clock & Calendar"
          aria-label="Open calendar"
          className={`hidden sm:flex h-9 flex-col items-end justify-center rounded-md px-2.5 leading-tight transition cursor-pointer ${
            calendarOpen
              ? 'bg-slate-900/12 dark:bg-white/15'
              : 'hover:bg-slate-900/8 dark:hover:bg-white/10'
          }`}
        >
          <span className="text-[11px] font-medium tabular-nums">{timeText}</span>
          <span className="text-[10px] text-slate-600 dark:text-slate-400 tabular-nums">{dateText}</span>
        </button>

        <button
          type="button"
          onClick={onShowDesktop}
          title="Show desktop"
          aria-label="Show desktop"
          className="ml-0.5 h-9 w-1.5 rounded-sm border-l border-slate-400/40 transition hover:bg-slate-900/15 dark:border-white/15 dark:hover:bg-white/20 cursor-pointer"
        />
      </div>
    </footer>
  );
};
