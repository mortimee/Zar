import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Battery,
  BatteryCharging,
  Bluetooth,
  Bug,
  Camera,
  Check,
  Copy,
  Cpu,
  Download,
  HardDrive,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Terminal,
  Trash2,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { ControlState, DebugLogEntry, DebugLogLevel } from '../../types';

interface DeviceServiceAppProps {
  isOnline: boolean;
  controls: ControlState;
  keepAwakeEnabled: boolean;
  wakeLockActive: boolean;
  wakeLockSupported: boolean;
  debugLogs: DebugLogEntry[];
  onAddDebugLog: (level: DebugLogLevel, source: string, message: string) => void;
  onClearDebugLogs: () => void;
  onToggleKeepAwake: () => void;
  onOpenSettings: () => void;
}

interface BatteryInfo {
  supported: boolean;
  level: number | null;
  charging: boolean | null;
}

interface ServiceCheck {
  id: string;
  label: string;
  available: boolean;
  detail: string;
}

const ADB_DEBUG_SNIPPET = `# Stream live debug logs from your connected Android device
adb devices
adb logcat -s Capacitor:V Chromium:V Console:V AndroidRuntime:E`;

const ANDROID_SERVICE_SNIPPET = `<!-- Register Device Service inside <application> in AndroidManifest.xml -->
<service
  android:name=".DeviceMonitorService"
  android:enabled="true"
  android:exported="false"
  android:foregroundServiceType="dataSync" />`;

export const DeviceServiceApp: React.FC<DeviceServiceAppProps> = ({
  isOnline,
  controls,
  keepAwakeEnabled,
  wakeLockActive,
  wakeLockSupported,
  debugLogs,
  onAddDebugLog,
  onClearDebugLogs,
  onToggleKeepAwake,
  onOpenSettings,
}) => {
  const [tab, setTab] = useState<'services' | 'debug' | 'android'>('services');
  const [swState, setSwState] = useState<'checking' | 'registered' | 'unregistered' | 'unsupported'>('checking');
  const [swScope, setSwScope] = useState<string>('');
  const [battery, setBattery] = useState<BatteryInfo>({ supported: false, level: null, charging: null });
  const [storageInfo, setStorageInfo] = useState<{ keys: number; approxKb: string }>({ keys: 0, approxKb: '0.0' });
  const [runningDiag, setRunningDiag] = useState(false);

  // Debug registration form state
  const [levelFilter, setLevelFilter] = useState<'all' | DebugLogLevel>('all');
  const [newLevel, setNewLevel] = useState<DebugLogLevel>('debug');
  const [newSource, setNewSource] = useState('device-service');
  const [newMessage, setNewMessage] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const inspectStorage = useCallback(() => {
    try {
      let bytes = 0;
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i) || '';
        const v = localStorage.getItem(k) || '';
        bytes += (k.length + v.length) * 2;
      }
      setStorageInfo({ keys: localStorage.length, approxKb: (bytes / 1024).toFixed(1) });
    } catch {
      setStorageInfo({ keys: 0, approxKb: '—' });
    }
  }, []);

  const inspectServiceWorker = useCallback(async () => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
      setSwState('unsupported');
      return;
    }
    try {
      const regs = await navigator.serviceWorker.getRegistrations();
      if (regs.length > 0) {
        setSwState('registered');
        setSwScope(regs[0].scope);
      } else {
        setSwState('unregistered');
        setSwScope('');
      }
    } catch {
      setSwState('unregistered');
    }
  }, []);

  useEffect(() => {
    inspectStorage();
    inspectServiceWorker();

    const nav = navigator as unknown as {
      getBattery?: () => Promise<{
        level: number;
        charging: boolean;
        addEventListener: (ev: string, fn: () => void) => void;
        removeEventListener: (ev: string, fn: () => void) => void;
      }>;
    };

    let cleanup: (() => void) | undefined;
    if (typeof nav.getBattery === 'function') {
      nav
        .getBattery()
        .then((bat) => {
          const update = () =>
            setBattery({
              supported: true,
              level: Math.round(bat.level * 100),
              charging: bat.charging,
            });
          update();
          bat.addEventListener('levelchange', update);
          bat.addEventListener('chargingchange', update);
          cleanup = () => {
            bat.removeEventListener('levelchange', update);
            bat.removeEventListener('chargingchange', update);
          };
        })
        .catch(() => {
          setBattery({ supported: false, level: null, charging: null });
        });
    }

    return () => {
      cleanup?.();
    };
  }, [inspectStorage, inspectServiceWorker]);

  const registerOrRefreshService = async () => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
      setSwState('unsupported');
      onAddDebugLog('warn', 'service-worker', 'Service Worker API is not supported in this browser.');
      return;
    }
    try {
      const regs = await navigator.serviceWorker.getRegistrations();
      if (regs.length > 0) {
        await regs[0].update();
        setSwState('registered');
        setSwScope(regs[0].scope);
        onAddDebugLog('info', 'service-worker', `Refreshed existing registration (${regs[0].scope}).`);
      } else {
        const reg = await navigator.serviceWorker.register('/sw.js');
        setSwState('registered');
        setSwScope(reg.scope);
        onAddDebugLog('info', 'service-worker', `Registered Device Service worker (${reg.scope}).`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to register service worker.';
      onAddDebugLog('warn', 'service-worker', `Service worker registration skipped: ${msg}`);
    }
  };

  const runDiagnostics = async () => {
    setRunningDiag(true);
    onAddDebugLog('info', 'diagnostics', 'Started device service self-diagnostics sweep.');

    // Storage read/write check
    try {
      const probeKey = '__lopez_diag_probe__';
      localStorage.setItem(probeKey, 'ok');
      const ok = localStorage.getItem(probeKey) === 'ok';
      localStorage.removeItem(probeKey);
      onAddDebugLog(
        ok ? 'debug' : 'error',
        'storage',
        ok ? 'localStorage read/write check passed.' : 'localStorage verification mismatch.'
      );
    } catch {
      onAddDebugLog('error', 'storage', 'localStorage is unavailable or quota exceeded.');
    }

    // Network check
    onAddDebugLog(
      isOnline ? 'debug' : 'warn',
      'network',
      isOnline ? 'Network interface reports online.' : 'Device is currently offline.'
    );

    // Media & hardware APIs
    const hasMedia =
      typeof navigator !== 'undefined' &&
      Boolean(navigator.mediaDevices) &&
      typeof navigator.mediaDevices.getUserMedia === 'function';
    onAddDebugLog(hasMedia ? 'debug' : 'warn', 'hardware', `Camera/MediaDevices API: ${hasMedia ? 'available' : 'unavailable'}.`);
    onAddDebugLog(
      wakeLockSupported ? 'debug' : 'warn',
      'power',
      `Screen Wake Lock API: ${wakeLockSupported ? (wakeLockActive ? 'active' : 'supported/standby') : 'unsupported'}.`
    );

    await inspectServiceWorker();
    inspectStorage();
    onAddDebugLog('info', 'diagnostics', 'Diagnostics sweep completed.');
    setRunningDiag(false);
  };

  const serviceChecks = useMemo<ServiceCheck[]>(() => {
    const hasNav = typeof navigator !== 'undefined';
    return [
      {
        id: 'sw',
        label: 'Service Worker',
        available: swState === 'registered',
        detail:
          swState === 'registered'
            ? `Registered (${swScope || '/'})`
            : swState === 'unsupported'
            ? 'Unsupported in browser'
            : swState === 'checking'
            ? 'Checking…'
            : 'Not registered',
      },
      {
        id: 'wakelock',
        label: 'Sleep Guard',
        available: wakeLockSupported,
        detail: wakeLockActive ? 'Active (screen locked awake)' : wakeLockSupported ? (keepAwakeEnabled ? 'Standby' : 'Turned off') : 'Unsupported',
      },
      {
        id: 'media',
        label: 'Camera & Mic',
        available: hasNav && Boolean(navigator.mediaDevices) && typeof navigator.mediaDevices.getUserMedia === 'function',
        detail:
          hasNav && Boolean(navigator.mediaDevices) && typeof navigator.mediaDevices.getUserMedia === 'function'
            ? 'MediaDevices ready'
            : 'Unavailable',
      },
      {
        id: 'bluetooth',
        label: 'Web Bluetooth',
        available: hasNav && 'bluetooth' in navigator,
        detail: hasNav && 'bluetooth' in navigator ? (controls.bluetooth ? 'Enabled' : 'Available (off)') : 'Not supported in browser',
      },
      {
        id: 'notifications',
        label: 'Notifications',
        available: typeof Notification !== 'undefined',
        detail: typeof Notification !== 'undefined' ? `Permission: ${Notification.permission}` : 'Unavailable',
      },
      {
        id: 'clipboard',
        label: 'Clipboard API',
        available: hasNav && Boolean(navigator.clipboard),
        detail: hasNav && navigator.clipboard ? 'Ready' : 'Unavailable',
      },
    ];
  }, [swState, swScope, wakeLockSupported, wakeLockActive, keepAwakeEnabled, controls.bluetooth]);

  const deviceSpecs = useMemo(() => {
    if (typeof navigator === 'undefined') return [];
    const nav = navigator as unknown as {
      hardwareConcurrency?: number;
      deviceMemory?: number;
      userAgentData?: { platform?: string };
    };
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local';
    return [
      { label: 'Platform', value: nav.userAgentData?.platform || navigator.platform || 'Unknown' },
      { label: 'Viewport', value: `${window.innerWidth} × ${window.innerHeight} (${window.devicePixelRatio || 1}x DPR)` },
      { label: 'CPU Threads', value: nav.hardwareConcurrency ? String(nav.hardwareConcurrency) : 'N/A' },
      { label: 'Memory Est.', value: nav.deviceMemory ? `${nav.deviceMemory} GB` : 'N/A' },
      { label: 'Language', value: navigator.language || 'en' },
      { label: 'Timezone', value: tz },
      { label: 'Local Storage', value: `${storageInfo.keys} keys (${storageInfo.approxKb} KB)` },
      {
        label: 'Battery',
        value: battery.supported && battery.level !== null
          ? `${battery.level}%${battery.charging ? ' (Charging)' : ''}`
          : 'Not exposed by browser',
      },
    ];
  }, [storageInfo, battery]);

  const filteredLogs = useMemo(() => {
    if (levelFilter === 'all') return debugLogs;
    return debugLogs.filter((entry) => entry.level === levelFilter);
  }, [debugLogs, levelFilter]);

  const handleRegisterDebug = (e: React.FormEvent) => {
    e.preventDefault();
    const msg = newMessage.trim();
    if (!msg) return;
    onAddDebugLog(newLevel, newSource.trim() || 'custom', msg);
    setNewMessage('');
  };

  const copyText = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  const exportDebugJson = () => {
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        app: "Lopez's comp launcher — Device Service",
        online: isOnline,
        serviceWorker: swState,
        wakeLock: { supported: wakeLockSupported, active: wakeLockActive, enabled: keepAwakeEnabled },
        logs: debugLogs,
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `device-debug-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onAddDebugLog('info', 'debug-export', 'Exported JSON debug report.');
  };

  const levelBadgeClass = (level: DebugLogLevel) => {
    switch (level) {
      case 'error':
        return 'bg-rose-500/15 text-rose-700 dark:text-rose-300';
      case 'warn':
        return 'bg-amber-500/15 text-amber-700 dark:text-amber-300';
      case 'debug':
        return 'bg-teal-500/15 text-teal-700 dark:text-teal-300';
      default:
        return 'bg-sky-500/15 text-sky-700 dark:text-sky-300';
    }
  };

  return (
    <div className="flex h-full flex-col bg-[#f7f9fc] text-slate-900 dark:bg-[#1c202a] dark:text-slate-100">
      {/* Top Tab Bar */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-white/80 px-4 dark:border-slate-700/80 dark:bg-[#151821]">
        <div className="flex">
          {[
            { id: 'services' as const, label: 'Device Services', icon: Activity },
            { id: 'debug' as const, label: `Debug Registry (${debugLogs.length})`, icon: Bug },
            { id: 'android' as const, label: 'Android & ADB', icon: Terminal },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-1.5 border-b-2 px-3 py-3 text-xs font-medium whitespace-nowrap transition cursor-pointer ${
                  active
                    ? 'border-[#0f766e] text-[#0f766e] dark:border-teal-400 dark:text-teal-300'
                    : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={runDiagnostics}
          disabled={runningDiag}
          className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-[#0f766e] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#0d655e] disabled:opacity-60 cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${runningDiag ? 'animate-spin' : ''}`} />
          <span>Run Diagnostics</span>
        </button>
      </div>

      {/* Body */}
      <div className="win-scroll flex-1 overflow-y-auto p-5">
        {tab === 'services' && (
          <div className="space-y-5">
            {/* Hero Status Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700/80 dark:bg-[#232836]">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-600/15 text-teal-700 dark:bg-teal-400/15 dark:text-teal-300">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-sm font-semibold">Device Service Hub</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Inspect live browser APIs, manage service worker registration, and monitor device hardware.
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={registerOrRefreshService}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0067c0] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#005fb8] cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>{swState === 'registered' ? 'Refresh Worker' : 'Register Worker'}</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleKeepAwake}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                    keepAwakeEnabled
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                      : 'bg-slate-200 text-slate-800 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-100'
                  }`}
                >
                  Sleep Guard: {keepAwakeEnabled ? 'On' : 'Off'}
                </button>
              </div>
            </div>

            {/* Service Capabilities Grid */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {serviceChecks.map((check) => {
                const Icon =
                  check.id === 'sw'
                    ? HardDrive
                    : check.id === 'wakelock'
                    ? ShieldCheck
                    : check.id === 'media'
                    ? Camera
                    : check.id === 'bluetooth'
                    ? Bluetooth
                    : check.id === 'notifications'
                    ? Smartphone
                    : Cpu;
                return (
                  <div
                    key={check.id}
                    className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-700/80 dark:bg-[#232836]"
                  >
                    <div
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        check.available
                          ? 'bg-teal-600/12 text-teal-700 dark:bg-teal-400/15 dark:text-teal-300'
                          : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold">{check.label}</div>
                      <div className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {check.detail}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quick Network & Battery Strip */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700/80 dark:bg-[#232836]">
                <div className="flex items-center gap-2.5 text-xs">
                  {isOnline ? (
                    <Wifi className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <WifiOff className="h-4 w-4 text-amber-500" />
                  )}
                  <span className="font-medium">Network Connectivity</span>
                </div>
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  {isOnline ? 'Online' : 'Offline Mode'}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700/80 dark:bg-[#232836]">
                <div className="flex items-center gap-2.5 text-xs">
                  {battery.charging ? (
                    <BatteryCharging className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Battery className="h-4 w-4 text-slate-600 dark:text-slate-300" />
                  )}
                  <span className="font-medium">Battery Status</span>
                </div>
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300 tabular-nums">
                  {battery.supported && battery.level !== null
                    ? `${battery.level}%${battery.charging ? ' · Charging' : ''}`
                    : 'Unavailable'}
                </span>
              </div>
            </div>

            {/* Device Specifications */}
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700/80 dark:bg-[#232836]">
              <h3 className="mb-3 text-xs font-semibold">Device Environment</h3>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-xs">
                {deviceSpecs.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2 last:border-b-0 sm:last:border-b-0 dark:border-slate-700/50"
                  >
                    <span className="text-slate-500 dark:text-slate-400">{spec.label}</span>
                    <span className="truncate font-medium font-mono-num text-[11px]">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={runDiagnostics}
              disabled={runningDiag}
              className="sm:hidden inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0f766e] px-3 py-2 text-xs font-medium text-white cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${runningDiag ? 'animate-spin' : ''}`} />
              <span>Run Diagnostics</span>
            </button>
          </div>
        )}

        {tab === 'debug' && (
          <div className="space-y-4">
            {/* Register a Debug Entry Form */}
            <form
              onSubmit={handleRegisterDebug}
              className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700/80 dark:bg-[#232836]"
            >
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold">Register Debug Entry</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Record a custom diagnostic note, runtime check, or device service event. Uncaught browser errors are captured automatically.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                <select
                  value={newLevel}
                  onChange={(e) => setNewLevel(e.target.value as DebugLogLevel)}
                  aria-label="Log level"
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs outline-none focus:border-[#0f766e] sm:col-span-2 dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="debug">debug</option>
                  <option value="info">info</option>
                  <option value="warn">warn</option>
                  <option value="error">error</option>
                </select>
                <input
                  type="text"
                  value={newSource}
                  onChange={(e) => setNewSource(e.target.value)}
                  placeholder="Subsystem (e.g. dialer)"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-[#0f766e] sm:col-span-3 dark:border-slate-700 dark:bg-slate-900"
                />
                <input
                  type="text"
                  required
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Describe debug event or check…"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-[#0f766e] sm:col-span-5 dark:border-slate-700 dark:bg-slate-900"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#0f766e] px-3 py-2 text-xs font-medium text-white transition hover:bg-[#0d655e] sm:col-span-2 cursor-pointer"
                >
                  Register
                </button>
              </div>
            </form>

            {/* Filter & Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1">
                {(['all', 'debug', 'info', 'warn', 'error'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLevelFilter(lvl)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-medium capitalize transition cursor-pointer ${
                      levelFilter === lvl
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                        : 'bg-slate-200/80 text-slate-700 hover:bg-slate-300/80 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => copyText('logs', JSON.stringify(debugLogs, null, 2))}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 cursor-pointer"
                >
                  {copiedKey === 'logs' ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                  <span>{copiedKey === 'logs' ? 'Copied' : 'Copy JSON'}</span>
                </button>
                <button
                  type="button"
                  onClick={exportDebugJson}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 cursor-pointer"
                >
                  <Download className="h-3 w-3" />
                  <span>Export</span>
                </button>
                <button
                  type="button"
                  onClick={onClearDebugLogs}
                  className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Clear</span>
                </button>
              </div>
            </div>

            {/* Log Entries */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700/80 dark:bg-[#232836]">
              {filteredLogs.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                  No debug entries registered for this filter. Use the form above or click Run Diagnostics.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-700/60">
                  {filteredLogs.map((entry) => (
                    <div key={entry.id} className="flex flex-col gap-1 px-4 py-2.5 sm:flex-row sm:items-center sm:gap-3 text-xs">
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono-num text-[11px] text-slate-400">
                          {entry.timestamp}
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${levelBadgeClass(
                            entry.level
                          )}`}
                        >
                          {entry.level}
                        </span>
                        <span className="font-mono-num text-[11px] font-medium text-slate-600 dark:text-slate-300">
                          [{entry.source}]
                        </span>
                      </div>
                      <span className="break-words text-slate-800 dark:text-slate-100">
                        {entry.message}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'android' && (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700/80 dark:bg-[#232836]">
              <h3 className="text-sm font-semibold">Android Device Service &amp; Debugging</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                When wrapping this launcher with Capacitor for Android, register a native foreground service in{' '}
                <code className="font-mono-num">AndroidManifest.xml</code> and monitor live WebView debug logs over USB with <code className="font-mono-num">adb logcat</code>.
              </p>
              <button
                type="button"
                onClick={onOpenSettings}
                className="mt-3 rounded-lg bg-[#0067c0] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#005fb8] cursor-pointer"
              >
                Open Android &amp; APK Settings
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700/80 dark:bg-[#232836]">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold">USB Debug Log Command (ADB)</span>
                <button
                  type="button"
                  onClick={() => copyText('adb', ADB_DEBUG_SNIPPET)}
                  className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                >
                  {copiedKey === 'adb' ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                  <span>{copiedKey === 'adb' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className="win-scroll overflow-x-auto rounded-lg bg-slate-950 p-3 text-[11px] text-slate-200 font-mono-num">
                {ADB_DEBUG_SNIPPET}
              </pre>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700/80 dark:bg-[#232836]">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold">Device Service Manifest Entry</span>
                <button
                  type="button"
                  onClick={() => copyText('service', ANDROID_SERVICE_SNIPPET)}
                  className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                >
                  {copiedKey === 'service' ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                  <span>{copiedKey === 'service' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className="win-scroll overflow-x-auto rounded-lg bg-slate-950 p-3 text-[11px] text-slate-200 font-mono-num">
                {ANDROID_SERVICE_SNIPPET}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
