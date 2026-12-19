import React, { useState } from 'react';
import {
  Check,
  Copy,
  LayoutGrid,
  Lock,
  Palette,
  Plus,
  ShieldCheck,
  Smartphone,
  Trash2,
} from 'lucide-react';
import {
  ACCENT_COLORS,
  ANDROID_MANIFEST_SNIPPET,
  CAPACITOR_CONFIG_SNIPPET,
  WALLPAPERS,
} from '../../constants';
import {
  AccentColor,
  DesktopShortcut,
  LauncherSettings,
  WidgetConfig,
  WidgetId,
} from '../../types';
import { hashPassword } from '../../utils/security';
import { PWAInstallButton } from '../PWAInstallButton';

interface SettingsAppProps {
  settings: LauncherSettings;
  shortcuts: DesktopShortcut[];
  widgets: WidgetConfig[];
  wakeLockActive: boolean;
  onUpdateSettings: (patch: Partial<LauncherSettings>) => void;
  onToggleWidgetDesktop: (id: WidgetId) => void;
  onRemoveShortcut: (id: string) => void;
  onTogglePinTaskbar: (id: string) => void;
  onOpenAddShortcut: () => void;
  onLockNow: () => void;
  onResetDefaults: () => void;
}

type Section = 'personalization' | 'security' | 'shortcuts' | 'power' | 'apk';

export const SettingsApp: React.FC<SettingsAppProps> = ({
  settings,
  shortcuts,
  widgets,
  wakeLockActive,
  onUpdateSettings,
  onToggleWidgetDesktop,
  onRemoveShortcut,
  onTogglePinTaskbar,
  onOpenAddShortcut,
  onLockNow,
  onResetDefaults,
}) => {
  const [section, setSection] = useState<Section>('personalization');
  const [newPassword, setNewPassword] = useState('');
  const [pwSaved, setPwSaved] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const nav: Array<{ id: Section; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'personalization', label: 'Personalization', icon: Palette },
    { id: 'shortcuts', label: 'Shortcuts & Widgets', icon: LayoutGrid },
    { id: 'security', label: 'Lock & Security', icon: Lock },
    { id: 'power', label: 'Sleep Guard', icon: ShieldCheck },
    { id: 'apk', label: 'Android & APK', icon: Smartphone },
  ];

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.trim().length < 4) return;
    const h = await hashPassword(newPassword.trim());
    onUpdateSettings({ passwordHash: h });
    setNewPassword('');
    setPwSaved(true);
    window.setTimeout(() => setPwSaved(false), 2500);
  };

  const copySnippet = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleWallpaperUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    onUpdateSettings({ customWallpaperUrl: url, wallpaperId: 'custom' });
  };

  return (
    <div className="flex h-full flex-col sm:flex-row bg-[#f7f9fc] text-slate-900 dark:bg-[#1c202a] dark:text-slate-100">
      {/* Nav Sidebar */}
      <nav className="flex sm:w-52 shrink-0 flex-row sm:flex-col gap-1 overflow-x-auto border-b sm:border-b-0 sm:border-r border-slate-200 bg-slate-50/70 p-2.5 dark:border-slate-700/80 dark:bg-[#151821]">
        {nav.map((item) => {
          const Icon = item.icon;
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition cursor-pointer ${
                active
                  ? 'bg-[#0067c0]/12 text-[#0067c0] dark:bg-[#60cdff]/15 dark:text-[#60cdff]'
                  : 'text-slate-700 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-white/6'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Main Content */}
      <div className="win-scroll flex-1 overflow-y-auto p-5 sm:p-6">
        {section === 'personalization' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold">Personalization</h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Choose your theme, taskbar layout, accent color, and desktop wallpaper.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700/80 dark:bg-[#232836]">
              <div>
                <div className="text-sm font-medium">Theme mode</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Switch between light and dark surfaces</div>
              </div>
              <div className="flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ theme: 'light', wallpaperId: settings.wallpaperId === 'bloom-dark' ? 'bloom-light' : settings.wallpaperId })}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    settings.theme === 'light' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Light
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ theme: 'dark', wallpaperId: settings.wallpaperId === 'bloom-light' ? 'bloom-dark' : settings.wallpaperId })}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    settings.theme === 'dark' ? 'bg-slate-950 text-white shadow-xs' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Dark
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700/80 dark:bg-[#232836]">
              <div>
                <div className="text-sm font-medium">Taskbar alignment</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Windows 11 center or classic left</div>
              </div>
              <div className="flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                {(['center', 'left'] as const).map((al) => (
                  <button
                    key={al}
                    type="button"
                    onClick={() => onUpdateSettings({ taskbarAlign: al })}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize cursor-pointer ${
                      settings.taskbarAlign === al
                        ? 'bg-[#0067c0] text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {al}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-2 text-xs font-semibold">Accent color</div>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(ACCENT_COLORS) as AccentColor[]).map((key) => {
                  const info = ACCENT_COLORS[key];
                  const active = settings.accent === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => onUpdateSettings({ accent: key })}
                      style={{ backgroundColor: info.hex }}
                      title={info.label}
                      className={`h-8 w-8 rounded-full transition cursor-pointer ${
                        active ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-slate-900' : 'hover:scale-105'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold">Wallpaper</span>
                <label className="text-xs font-medium text-[#0067c0] hover:underline dark:text-[#60cdff] cursor-pointer">
                  Upload image
                  <input type="file" accept="image/*" onChange={handleWallpaperUpload} className="hidden" />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {WALLPAPERS.map((wp) => (
                  <button
                    key={wp.id}
                    type="button"
                    onClick={() => onUpdateSettings({ wallpaperId: wp.id, customWallpaperUrl: null })}
                    className={`group overflow-hidden rounded-xl border-2 text-left transition cursor-pointer ${
                      settings.wallpaperId === wp.id
                        ? 'border-[#0067c0] dark:border-[#60cdff]'
                        : 'border-transparent hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <div className="aspect-video w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
                      <img
                        src={wp.url}
                        alt={wp.label}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="bg-white px-2.5 py-1.5 text-[11px] font-medium dark:bg-[#232836]">
                      {wp.label}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {section === 'shortcuts' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold">Shortcuts & Widgets</h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Customize desktop app icons, taskbar pins, and visible desktop widgets.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenAddShortcut}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0067c0] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#005fb8] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Shortcut</span>
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700/80 dark:bg-[#232836]">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-medium">Desktop widgets</span>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ showDesktopWidgets: !settings.showDesktopWidgets })}
                  className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer ${
                    settings.showDesktopWidgets
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-100'
                  }`}
                >
                  {settings.showDesktopWidgets ? 'Visible' : 'Hidden'}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {widgets.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => onToggleWidgetDesktop(w.id)}
                    className={`rounded-lg border px-3 py-2 text-xs font-medium text-left transition cursor-pointer ${
                      w.showOnDesktop
                        ? 'border-[#0067c0] bg-[#0067c0]/10 text-[#0067c0] dark:border-[#60cdff] dark:text-[#60cdff]'
                        : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {w.title}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white dark:divide-slate-700/80 dark:border-slate-700/80 dark:bg-[#232836]">
              {shortcuts.map((sc) => (
                <div key={sc.id} className="flex items-center justify-between gap-2 px-4 py-2.5 text-xs">
                  <span className="truncate font-medium">{sc.title}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    {sc.appId && (
                      <button
                        type="button"
                        onClick={() => onTogglePinTaskbar(sc.id)}
                        className={`rounded px-2 py-1 text-[11px] font-medium cursor-pointer ${
                          sc.pinnedToTaskbar
                            ? 'bg-[#0067c0]/12 text-[#0067c0] dark:bg-[#60cdff]/15 dark:text-[#60cdff]'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {sc.pinnedToTaskbar ? 'Pinned' : 'Pin'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onRemoveShortcut(sc.id)}
                      aria-label={`Remove ${sc.title}`}
                      className="rounded p-1 text-slate-500 hover:bg-rose-100 hover:text-rose-600 dark:hover:bg-rose-500/20 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={onResetDefaults}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              Restore default shortcuts &amp; widgets
            </button>
          </div>
        )}

        {section === 'security' && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold">Lock &amp; Security</h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Configure lock screen launch, password protection, and Dial 999 quick launch.
              </p>
            </div>

            <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700/80 dark:bg-[#232836]">
              {[
                {
                  title: 'Launch on lock screen',
                  desc: 'Open straight into the Windows 11 lock screen on startup',
                  val: settings.lockScreenEnabled,
                  toggle: () => onUpdateSettings({ lockScreenEnabled: !settings.lockScreenEnabled }),
                },
                {
                  title: 'Require password to unlock',
                  desc: 'Protect access to desktop and installed apps',
                  val: settings.passwordRequired,
                  toggle: () => onUpdateSettings({ passwordRequired: !settings.passwordRequired }),
                },
                {
                  title: 'Dial 999 to open launcher',
                  desc: 'Pressing Call on 999 jumps straight to the desktop',
                  val: settings.dial999Enabled,
                  toggle: () => onUpdateSettings({ dial999Enabled: !settings.dial999Enabled }),
                },
              ].map((row) => (
                <div key={row.title} className="flex items-center justify-between gap-3 py-1">
                  <div>
                    <div className="text-sm font-medium">{row.title}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{row.desc}</div>
                  </div>
                  <button
                    type="button"
                    onClick={row.toggle}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium shrink-0 cursor-pointer ${
                      row.val
                        ? 'bg-[#0067c0] text-white'
                        : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {row.val ? 'On' : 'Off'}
                  </button>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleSavePassword}
              className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700/80 dark:bg-[#232836]"
            >
              <div className="text-sm font-medium">Change launcher password</div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Enter a new PIN or password (at least 4 characters).
              </p>
              <div className="mt-3 flex gap-2">
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password"
                  className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#0067c0] dark:border-slate-700 dark:bg-slate-900"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#0067c0] px-4 py-2 text-xs font-medium text-white hover:bg-[#005fb8] cursor-pointer"
                >
                  Save
                </button>
              </div>
              {pwSaved && <p className="mt-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">Password updated.</p>}
            </form>

            <button
              type="button"
              onClick={onLockNow}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Lock screen now</span>
            </button>
          </div>
        )}

        {section === 'power' && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold">Sleep Guard</h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Keep Lopez&apos;s comp launcher active and reduce automatic screen dimming or sleep.
              </p>
            </div>

            <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700/80 dark:bg-[#232836]">
              <div>
                <div className="text-sm font-medium">Keep screen awake</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Current status: {wakeLockActive ? 'Wake Lock active' : settings.keepAwakeEnabled ? 'Enabled (waiting for foreground)' : 'Disabled'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onUpdateSettings({ keepAwakeEnabled: !settings.keepAwakeEnabled })}
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
                  settings.keepAwakeEnabled
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-100'
                }`}
              >
                {settings.keepAwakeEnabled ? 'Active' : 'Off'}
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-600 dark:border-slate-700/80 dark:bg-[#232836] dark:text-slate-300">
              On Android, full protection against system battery sleep requires enabling <strong>Unrestricted battery</strong> for the app inside Android Settings or requesting <code className="font-mono-num">REQUEST_IGNORE_BATTERY_OPTIMIZATIONS</code> in a native APK wrapper.
            </div>
          </div>
        )}

        {section === 'apk' && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold">Android &amp; APK Packaging</h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                This environment builds an installable Progressive Web App (PWA) rather than compiling a native `.apk` binary directly. Install it right now as a full-screen app, or wrap the built `dist/` folder with Capacitor and Android Studio to generate a signed APK with home-launcher, lock-screen, and radio permissions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <PWAInstallButton />
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700/80 dark:bg-[#232836]">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold">capacitor.config.json</span>
                <button
                  type="button"
                  onClick={() => copySnippet('cap', CAPACITOR_CONFIG_SNIPPET)}
                  className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                >
                  {copiedKey === 'cap' ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                  <span>{copiedKey === 'cap' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className="win-scroll overflow-x-auto rounded-lg bg-slate-950 p-3 text-[11px] text-slate-200 font-mono-num">
                {CAPACITOR_CONFIG_SNIPPET}
              </pre>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700/80 dark:bg-[#232836]">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold">AndroidManifest.xml snippet</span>
                <button
                  type="button"
                  onClick={() => copySnippet('manifest', ANDROID_MANIFEST_SNIPPET)}
                  className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                >
                  {copiedKey === 'manifest' ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                  <span>{copiedKey === 'manifest' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className="win-scroll overflow-x-auto rounded-lg bg-slate-950 p-3 text-[11px] text-slate-200 font-mono-num">
                {ANDROID_MANIFEST_SNIPPET}
              </pre>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-600 dark:border-slate-700/80 dark:bg-[#232836] dark:text-slate-300">
              <div className="font-semibold text-slate-900 dark:text-slate-100">Steps to compile your APK locally</div>
              <ol className="mt-2 list-decimal space-y-1 pl-4">
                <li>Export the project and run <code className="font-mono-num">npm install &amp;&amp; npm run build</code>.</li>
                <li>Run <code className="font-mono-num">npm install @capacitor/core @capacitor/cli @capacitor/android</code>.</li>
                <li>Add <code className="font-mono-num">capacitor.config.json</code> above, then run <code className="font-mono-num">npx cap add android &amp;&amp; npx cap sync</code>.</li>
                <li>Add the manifest permissions &amp; intent filter, then run <code className="font-mono-num">npx cap open android</code> to build the signed `.apk` in Android Studio.</li>
              </ol>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
