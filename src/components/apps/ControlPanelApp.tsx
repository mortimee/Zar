import React from 'react';
import {
  BatteryCharging,
  Bluetooth,
  Flashlight,
  MapPin,
  Moon,
  Plane,
  Radio,
  ShieldCheck,
  Signal,
  Sun,
  Volume2,
  Wifi,
} from 'lucide-react';
import { ControlState, ThemeMode } from '../../types';

interface ControlPanelAppProps {
  controls: ControlState;
  theme: ThemeMode;
  keepAwakeEnabled: boolean;
  wakeLockActive: boolean;
  isOnline: boolean;
  onUpdateControl: <K extends keyof ControlState>(key: K, value: ControlState[K]) => void;
  onToggleBluetooth: () => void;
  onToggleTorch: () => void;
  onToggleTheme: () => void;
  onToggleKeepAwake: () => void;
}

export const ControlPanelApp: React.FC<ControlPanelAppProps> = ({
  controls,
  theme,
  keepAwakeEnabled,
  wakeLockActive,
  isOnline,
  onUpdateControl,
  onToggleBluetooth,
  onToggleTorch,
  onToggleTheme,
  onToggleKeepAwake,
}) => {
  const items = [
    {
      label: 'Wi-Fi',
      desc: isOnline && controls.wifi ? 'Connected' : controls.airplane ? 'Airplane mode' : 'Disconnected',
      active: controls.wifi && !controls.airplane,
      icon: Wifi,
      onClick: () => onUpdateControl('wifi', !controls.wifi),
    },
    {
      label: 'Bluetooth',
      desc: controls.bluetooth ? 'Enabled (Web Bluetooth ready)' : 'Off',
      active: controls.bluetooth && !controls.airplane,
      icon: Bluetooth,
      onClick: onToggleBluetooth,
    },
    {
      label: 'Mobile Data',
      desc: controls.mobileData && !controls.airplane ? 'Active' : 'Off',
      active: controls.mobileData && !controls.airplane,
      icon: Signal,
      onClick: () => onUpdateControl('mobileData', !controls.mobileData),
    },
    {
      label: 'Torch / Flashlight',
      desc: controls.torch ? 'Torch active' : 'Tap to turn on torch',
      active: controls.torch,
      icon: Flashlight,
      onClick: onToggleTorch,
    },
    {
      label: 'Sleep Guard',
      desc: wakeLockActive ? 'Wake Lock active' : keepAwakeEnabled ? 'Standby protection' : 'Disabled',
      active: keepAwakeEnabled,
      icon: ShieldCheck,
      onClick: onToggleKeepAwake,
    },
    {
      label: 'Airplane Mode',
      desc: controls.airplane ? 'Radios paused' : 'Off',
      active: controls.airplane,
      icon: Plane,
      onClick: () => onUpdateControl('airplane', !controls.airplane),
    },
    {
      label: 'Hotspot',
      desc: controls.hotspot ? 'Broadcasting' : 'Off',
      active: controls.hotspot,
      icon: Radio,
      onClick: () => onUpdateControl('hotspot', !controls.hotspot),
    },
    {
      label: 'Location',
      desc: controls.location ? 'Enabled' : 'Off',
      active: controls.location,
      icon: MapPin,
      onClick: () => onUpdateControl('location', !controls.location),
    },
    {
      label: 'Night Light',
      desc: controls.nightLight ? 'Warm filter on' : 'Off',
      active: controls.nightLight,
      icon: Moon,
      onClick: () => onUpdateControl('nightLight', !controls.nightLight),
    },
    {
      label: 'Battery Saver',
      desc: controls.batterySaver ? 'Active' : 'Standard mode',
      active: controls.batterySaver,
      icon: BatteryCharging,
      onClick: () => onUpdateControl('batterySaver', !controls.batterySaver),
    },
    {
      label: 'Appearance',
      desc: theme === 'dark' ? 'Dark mode' : 'Light mode',
      active: theme === 'dark',
      icon: theme === 'dark' ? Moon : Sun,
      onClick: onToggleTheme,
    },
  ];

  return (
    <div className="win-scroll h-full overflow-y-auto bg-[#f7f9fc] p-5 text-slate-900 dark:bg-[#1c202a] dark:text-slate-100">
      <div className="mb-5">
        <h2 className="text-lg font-semibold tracking-tight">Control Panel</h2>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          Manage Wi-Fi, Bluetooth, mobile data, torch, display brightness, audio volume, and sleep protection directly inside Lopez&apos;s comp launcher.
        </p>
      </div>

      {/* Sliders */}
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700/80 dark:bg-[#232836]">
          <div className="mb-2 flex items-center justify-between text-xs font-medium">
            <span className="inline-flex items-center gap-2">
              <Sun className="h-4 w-4 text-amber-500" />
              Screen Brightness
            </span>
            <span className="tabular-nums">{controls.brightness}%</span>
          </div>
          <input
            type="range"
            min={30}
            max={100}
            value={controls.brightness}
            onChange={(e) => onUpdateControl('brightness', Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer accent-[#0067c0] dark:accent-[#60cdff]"
          />
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700/80 dark:bg-[#232836]">
          <div className="mb-2 flex items-center justify-between text-xs font-medium">
            <span className="inline-flex items-center gap-2">
              <Volume2 className="h-4 w-4 text-[#0067c0] dark:text-[#60cdff]" />
              Media Volume
            </span>
            <span className="tabular-nums">{controls.volume}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={controls.volume}
            onChange={(e) => onUpdateControl('volume', Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer accent-[#0067c0] dark:accent-[#60cdff]"
          />
        </div>
      </div>

      {/* Control Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className={`flex items-center gap-3.5 rounded-xl border p-4 text-left transition active:scale-[0.98] cursor-pointer ${
                item.active
                  ? 'border-[#0067c0]/60 bg-[#0067c0]/10 dark:border-[#60cdff]/50 dark:bg-[#60cdff]/12'
                  : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-700/80 dark:bg-[#232836] dark:hover:bg-[#2a3040]'
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                  item.active
                    ? 'bg-[#0067c0] text-white dark:bg-[#4cc2ff] dark:text-slate-950'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{item.label}</div>
                <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {item.desc}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <p className="mt-5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
        Sleep Guard uses the browser Screen Wake Lock API, Torch uses camera flash when available (with a screen-light fallback), and Bluetooth invokes Web Bluetooth on supported browsers. Direct Android radio switches (Wi-Fi / Mobile Data) require wrapping this launcher as a native APK.
      </p>
    </div>
  );
};
