import React, { useMemo, useState } from 'react';
import {
  Battery,
  Bluetooth,
  ChevronLeft,
  ChevronRight,
  Flashlight,
  Moon,
  Plane,
  Settings,
  ShieldCheck,
  Signal,
  Sun,
  Volume2,
  Wifi,
} from 'lucide-react';
import { ControlState, ThemeMode } from '../types';

interface QuickSettingsProps {
  open: boolean;
  controls: ControlState;
  theme: ThemeMode;
  keepAwakeEnabled: boolean;
  wakeLockActive: boolean;
  onUpdateControl: <K extends keyof ControlState>(key: K, value: ControlState[K]) => void;
  onToggleBluetooth: () => void;
  onToggleTorch: () => void;
  onToggleTheme: () => void;
  onToggleKeepAwake: () => void;
  onOpenControlPanel: () => void;
  onOpenSettings: () => void;
}

export const QuickSettings: React.FC<QuickSettingsProps> = ({
  open,
  controls,
  theme,
  keepAwakeEnabled,
  wakeLockActive,
  onUpdateControl,
  onToggleBluetooth,
  onToggleTorch,
  onToggleTheme,
  onToggleKeepAwake,
  onOpenControlPanel,
  onOpenSettings,
}) => {
  if (!open) return null;

  const tiles = [
    {
      label: 'Wi-Fi',
      active: controls.wifi && !controls.airplane,
      icon: Wifi,
      onClick: () => onUpdateControl('wifi', !controls.wifi),
    },
    {
      label: 'Bluetooth',
      active: controls.bluetooth && !controls.airplane,
      icon: Bluetooth,
      onClick: onToggleBluetooth,
    },
    {
      label: 'Mobile Data',
      active: controls.mobileData && !controls.airplane,
      icon: Signal,
      onClick: () => onUpdateControl('mobileData', !controls.mobileData),
    },
    {
      label: 'Torch',
      active: controls.torch,
      icon: Flashlight,
      onClick: onToggleTorch,
    },
    {
      label: 'Airplane',
      active: controls.airplane,
      icon: Plane,
      onClick: () => onUpdateControl('airplane', !controls.airplane),
    },
    {
      label: 'Sleep Guard',
      active: keepAwakeEnabled,
      icon: ShieldCheck,
      onClick: onToggleKeepAwake,
    },
    {
      label: 'Night Light',
      active: controls.nightLight,
      icon: Moon,
      onClick: () => onUpdateControl('nightLight', !controls.nightLight),
    },
    {
      label: theme === 'dark' ? 'Dark Mode' : 'Light Mode',
      active: theme === 'dark',
      icon: theme === 'dark' ? Moon : Sun,
      onClick: onToggleTheme,
    },
  ];

  return (
    <div
      className="win-acrylic win-flyout-shadow animate-win-slide-up fixed bottom-14 right-3 z-50 w-[min(92vw,356px)] overflow-hidden rounded-xl border border-slate-900/12 text-slate-900 dark:border-white/12 dark:text-slate-100"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="p-4">
        <div className="grid grid-cols-3 gap-2">
          {tiles.map((tile) => {
            const Icon = tile.icon;
            return (
              <div key={tile.label} className="flex flex-col items-center gap-1">
                <button
                  type="button"
                  onClick={tile.onClick}
                  className={`flex h-12 w-full items-center justify-center rounded-lg border transition active:scale-95 cursor-pointer ${
                    tile.active
                      ? 'border-[#0067c0] bg-[#0067c0] text-white dark:border-[#60cdff] dark:bg-[#4cc2ff] dark:text-slate-950'
                      : 'border-slate-300/70 bg-white/70 text-slate-800 hover:bg-white dark:border-white/10 dark:bg-white/8 dark:text-slate-100 dark:hover:bg-white/14'
                  }`}
                >
                  <Icon className="h-4.5 w-4.5" />
                </button>
                <span className="truncate text-[11px] text-slate-700 dark:text-slate-300">
                  {tile.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Sliders */}
        <div className="mt-5 space-y-4">
          <div className="flex items-center gap-3">
            <Sun className="h-4 w-4 shrink-0 text-slate-600 dark:text-slate-300" />
            <input
              type="range"
              min={30}
              max={100}
              value={controls.brightness}
              onChange={(e) => onUpdateControl('brightness', Number(e.target.value))}
              aria-label="Brightness"
              className="h-1.5 w-full cursor-pointer accent-[#0067c0] dark:accent-[#60cdff]"
            />
            <span className="w-8 text-right text-[11px] tabular-nums text-slate-600 dark:text-slate-400">
              {controls.brightness}%
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Volume2 className="h-4 w-4 shrink-0 text-slate-600 dark:text-slate-300" />
            <input
              type="range"
              min={0}
              max={100}
              value={controls.volume}
              onChange={(e) => onUpdateControl('volume', Number(e.target.value))}
              aria-label="Volume"
              className="h-1.5 w-full cursor-pointer accent-[#0067c0] dark:accent-[#60cdff]"
            />
            <span className="w-8 text-right text-[11px] tabular-nums text-slate-600 dark:text-slate-400">
              {controls.volume}%
            </span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-slate-900/8 bg-slate-900/4 px-4 py-2.5 text-xs dark:border-white/10 dark:bg-black/25">
        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
          <Battery className="h-4 w-4" />
          <span className="tabular-nums">100%</span>
          <span aria-hidden="true">·</span>
          <span>{wakeLockActive ? 'Awake' : 'Standard'}</span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onOpenControlPanel}
            className="rounded-md px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-900/8 dark:text-slate-200 dark:hover:bg-white/10 cursor-pointer"
          >
            All Controls
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Settings"
            className="flex h-7 w-7 items-center justify-center rounded-md text-slate-700 hover:bg-slate-900/8 dark:text-slate-200 dark:hover:bg-white/10 cursor-pointer"
          >
            <Settings className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export const CalendarFlyout: React.FC<{ open: boolean }> = ({ open }) => {
  const [offsetMonths, setOffsetMonths] = useState(0);

  const today = new Date();
  const viewDate = new Date(today.getFullYear(), today.getMonth() + offsetMonths, 1);
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const monthName = viewDate.toLocaleDateString([], { month: 'long', year: 'numeric' });

  const cells = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const list: Array<{ day: number; isCurrent: boolean }> = [];
    for (let i = 0; i < firstDay; i++) list.push({ day: 0, isCurrent: false });
    for (let d = 1; d <= daysInMonth; d++) list.push({ day: d, isCurrent: true });
    return list;
  }, [year, month]);

  if (!open) return null;

  return (
    <div
      className="win-acrylic win-flyout-shadow animate-win-slide-up fixed bottom-14 right-3 z-50 w-[min(92vw,312px)] rounded-xl border border-slate-900/12 p-4 text-slate-900 dark:border-white/12 dark:text-slate-100"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm font-semibold">{monthName}</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setOffsetMonths((m) => m - 1)}
            aria-label="Previous month"
            className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-slate-900/8 dark:hover:bg-white/10 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setOffsetMonths((m) => m + 1)}
            aria-label="Next month"
            className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-slate-900/8 dark:hover:bg-white/10 cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-slate-500 dark:text-slate-400">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1 text-center text-xs tabular-nums">
        {cells.map((c, idx) => {
          const isToday =
            c.isCurrent &&
            offsetMonths === 0 &&
            c.day === today.getDate();
          return (
            <div
              key={idx}
              className={`flex h-8 items-center justify-center rounded-full ${
                !c.isCurrent
                  ? ''
                  : isToday
                  ? 'bg-[#0067c0] font-semibold text-white dark:bg-[#4cc2ff] dark:text-slate-950'
                  : 'text-slate-800 hover:bg-slate-900/8 dark:text-slate-200 dark:hover:bg-white/10'
              }`}
            >
              {c.isCurrent ? c.day : ''}
            </div>
          );
        })}
      </div>
    </div>
  );
};
