import React, { useMemo, useState } from 'react';
import { Lock, Moon, Plus, Search, Settings, Sun } from 'lucide-react';
import { APP_CATALOG } from '../constants';
import { AppId, DesktopShortcut, ThemeMode } from '../types';
import { AppIcon } from './AppIcons';
import { PWAInstallButton } from './PWAInstallButton';

interface StartMenuProps {
  isOpen: boolean;
  userName: string;
  theme: ThemeMode;
  shortcuts: DesktopShortcut[];
  searchFocusSignal: number;
  onClose: () => void;
  onLaunchApp: (appId: AppId) => void;
  onOpenCustomUrl: (url: string) => void;
  onToggleTheme: () => void;
  onLock: () => void;
  onAddShortcut: () => void;
}

export const StartMenu: React.FC<StartMenuProps> = ({
  isOpen,
  userName,
  theme,
  shortcuts,
  onClose,
  onLaunchApp,
  onOpenCustomUrl,
  onToggleTheme,
  onLock,
  onAddShortcut,
}) => {
  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = showAll
      ? Object.entries(APP_CATALOG).map(([id, meta]) => ({
          id: `cat-${id}`,
          title: meta.title,
          appId: id as AppId,
          iconKey: id as AppId,
          category: meta.category,
        }))
      : shortcuts.map((s) => ({ ...s, category: s.appId ? APP_CATALOG[s.appId].category : 'Shortcut' }));

    if (!q) return list;
    return list.filter(
      (item) =>
        item.title.toLowerCase().includes(q) || item.category.toLowerCase().includes(q)
    );
  }, [query, showAll, shortcuts]);

  if (!isOpen) return null;

  const recommended = [
    { title: 'File Explorer', meta: 'Music, Photos & Videos', appId: 'files' as AppId },
    { title: 'Device Service', meta: 'Diagnostics & debug registry', appId: 'deviceService' as AppId },
    { title: 'Phone Dialer', meta: 'Dial 999 to launch', appId: 'dialer' as AppId },
    { title: 'Control Panel', meta: 'Wi-Fi, Bluetooth & Torch', appId: 'controlPanel' as AppId },
  ];

  return (
    <div
      className="win-acrylic win-flyout-shadow animate-win-slide-up fixed bottom-14 left-1/2 z-50 w-[min(94vw,600px)] -translate-x-1/2 overflow-hidden rounded-xl border border-slate-900/12 text-slate-900 dark:border-white/12 dark:text-slate-100"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="p-5 sm:p-6">
        {/* Search Input */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search apps, settings, and files"
            className="w-full rounded-full border border-slate-300/80 bg-white/85 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-500 outline-none transition focus:border-[#0067c0] focus:ring-2 focus:ring-[#0067c0]/25 dark:border-white/15 dark:bg-slate-900/75 dark:text-slate-100 dark:placeholder-slate-400"
          />
        </div>

        {/* Pinned Header */}
        <div className="mt-5 flex items-center justify-between px-1">
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            {showAll ? 'All apps' : 'Pinned'}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onAddShortcut}
              className="inline-flex items-center gap-1 rounded-md border border-slate-300/80 bg-white/70 px-2.5 py-1 text-[11px] font-medium text-slate-700 transition hover:bg-white dark:border-white/10 dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/15 cursor-pointer"
            >
              <Plus className="h-3 w-3" />
              <span>Add</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="rounded-md border border-slate-300/80 bg-white/70 px-2.5 py-1 text-[11px] font-medium text-slate-700 transition hover:bg-white dark:border-white/10 dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/15 cursor-pointer"
            >
              {showAll ? 'Pinned' : 'All apps'}
            </button>
          </div>
        </div>

        {/* Grid */}
        <div className="win-scroll mt-3 grid max-h-56 grid-cols-4 gap-1.5 overflow-y-auto sm:grid-cols-5">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (item.appId) {
                  onLaunchApp(item.appId);
                } else if ('customUrl' in item && item.customUrl) {
                  onOpenCustomUrl(item.customUrl);
                }
                onClose();
              }}
              className="flex flex-col items-center gap-1.5 rounded-lg p-2.5 text-center transition hover:bg-slate-900/6 active:scale-95 dark:hover:bg-white/10 cursor-pointer"
            >
              <AppIcon iconKey={item.iconKey} className="h-8 w-8" />
              <span className="line-clamp-1 text-[11px] font-medium text-slate-800 dark:text-slate-200">
                {item.title}
              </span>
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-full py-8 text-center text-xs text-slate-500 dark:text-slate-400">
              No apps matched &ldquo;{query}&rdquo;.
            </div>
          )}
        </div>

        {/* Recommended */}
        <div className="mt-5">
          <div className="px-1 text-xs font-semibold text-slate-800 dark:text-slate-200">
            Recommended
          </div>
          <div className="mt-2 grid grid-cols-1 gap-1 sm:grid-cols-2">
            {recommended.map((rec) => (
              <button
                key={rec.appId}
                type="button"
                onClick={() => {
                  onLaunchApp(rec.appId);
                  onClose();
                }}
                className="flex items-center gap-3 rounded-lg px-2.5 py-2 text-left transition hover:bg-slate-900/6 dark:hover:bg-white/10 cursor-pointer"
              >
                <AppIcon iconKey={rec.appId} className="h-7 w-7 shrink-0" />
                <div className="min-w-0">
                  <div className="truncate text-xs font-medium text-slate-900 dark:text-slate-100">
                    {rec.title}
                  </div>
                  <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {rec.meta}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Footer Profile & Power Bar */}
      <div className="flex items-center justify-between border-t border-slate-900/8 bg-slate-900/4 px-5 py-3 dark:border-white/10 dark:bg-black/25">
        <button
          type="button"
          onClick={() => {
            onLaunchApp('settings');
            onClose();
          }}
          className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 transition hover:bg-slate-900/8 dark:hover:bg-white/10 cursor-pointer"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0067c0] text-xs font-semibold text-white">
            {userName.charAt(0).toUpperCase()}
          </div>
          <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
            {userName}
          </span>
        </button>

        <div className="flex items-center gap-1.5">
          <PWAInstallButton compact />
          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label="Toggle color theme"
            className="flex h-8 w-8 items-center justify-center rounded-md text-slate-700 transition hover:bg-slate-900/8 dark:text-slate-200 dark:hover:bg-white/10 cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => {
              onLaunchApp('settings');
              onClose();
            }}
            title="Settings"
            aria-label="Open Settings"
            className="flex h-8 w-8 items-center justify-center rounded-md text-slate-700 transition hover:bg-slate-900/8 dark:text-slate-200 dark:hover:bg-white/10 cursor-pointer"
          >
            <Settings className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onLock();
            }}
            title="Lock screen"
            aria-label="Lock launcher"
            className="flex h-8 w-8 items-center justify-center rounded-md text-slate-700 transition hover:bg-slate-900/8 dark:text-slate-200 dark:hover:bg-white/10 cursor-pointer"
          >
            <Lock className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
