import React, { useEffect, useState } from 'react';
import {
  CloudSun,
  Music,
  Pause,
  Pin,
  PinOff,
  Play,
  ShieldCheck,
  StickyNote,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { SYNTH_TRACKS } from '../constants';
import { WidgetConfig, WidgetId } from '../types';

interface WidgetCardProps {
  id: WidgetId;
  noteText: string;
  onChangeNote: (text: string) => void;
  isOnline: boolean;
  wakeLockActive: boolean;
  keepAwakeEnabled: boolean;
  onToggleKeepAwake: () => void;
  playingTrackIndex: number;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
  onOpenApp: (appId: 'music' | 'notes' | 'settings') => void;
}

export const WidgetCard: React.FC<WidgetCardProps> = ({
  id,
  noteText,
  onChangeNote,
  isOnline,
  wakeLockActive,
  keepAwakeEnabled,
  onToggleKeepAwake,
  playingTrackIndex,
  isMusicPlaying,
  onToggleMusic,
  onOpenApp,
}) => {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    if (id !== 'clock') return;
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, [id]);

  if (id === 'clock') {
    return (
      <div className="win-acrylic rounded-xl border border-white/25 p-4 text-slate-900 shadow-lg dark:border-white/10 dark:text-slate-100">
        <div className="text-3xl font-semibold tracking-tight tabular-nums">
          {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
        <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
          {now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
        </div>
      </div>
    );
  }

  if (id === 'system') {
    return (
      <div className="win-acrylic rounded-xl border border-white/25 p-4 text-slate-900 shadow-lg dark:border-white/10 dark:text-slate-100">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span>Device Status</span>
          {isOnline ? (
            <Wifi className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <WifiOff className="h-3.5 w-3.5 text-amber-500" />
          )}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
          <div>
            <div className="text-slate-500 dark:text-slate-400">Network</div>
            <div className="mt-0.5 font-medium">{isOnline ? 'Online' : 'Offline'}</div>
          </div>
          <div>
            <div className="text-slate-500 dark:text-slate-400">Sleep Guard</div>
            <div className="mt-0.5 font-medium">
              {wakeLockActive ? 'Locked On' : keepAwakeEnabled ? 'Standby' : 'Off'}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (id === 'music') {
    const track = SYNTH_TRACKS[playingTrackIndex] || SYNTH_TRACKS[0];
    return (
      <div className="win-acrylic rounded-xl border border-white/25 p-4 text-slate-900 shadow-lg dark:border-white/10 dark:text-slate-100">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onOpenApp('music')}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-rose-600 text-white cursor-pointer"
          >
            <Music className="h-5 w-5" />
          </button>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-semibold">{track.title}</div>
            <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
              {track.artist}
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={isMusicPlaying ? 'Pause music' : 'Play music'}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white transition hover:bg-slate-700 dark:bg-white dark:text-slate-950 cursor-pointer"
          >
            {isMusicPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 ml-0.5" />}
          </button>
        </div>
      </div>
    );
  }

  if (id === 'weather') {
    return (
      <div className="win-acrylic rounded-xl border border-white/25 p-4 text-slate-900 shadow-lg dark:border-white/10 dark:text-slate-100">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-2xl font-semibold tabular-nums">23°C</div>
            <div className="text-xs text-slate-600 dark:text-slate-400">Partly cloudy · Local</div>
          </div>
          <CloudSun className="h-8 w-8 text-amber-500" />
        </div>
      </div>
    );
  }

  if (id === 'notes') {
    return (
      <div className="win-acrylic rounded-xl border border-white/25 p-3.5 text-slate-900 shadow-lg dark:border-white/10 dark:text-slate-100">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
            <StickyNote className="h-3.5 w-3.5 text-[#0067c0] dark:text-[#60cdff]" />
            Quick Note
          </span>
          <button
            type="button"
            onClick={() => onOpenApp('notes')}
            className="text-[11px] text-[#0067c0] hover:underline dark:text-[#60cdff] cursor-pointer"
          >
            Expand
          </button>
        </div>
        <textarea
          value={noteText}
          onChange={(e) => onChangeNote(e.target.value)}
          rows={3}
          className="w-full resize-none rounded-md border border-slate-300/60 bg-white/60 p-2 text-xs text-slate-800 outline-none focus:border-[#0067c0] dark:border-white/10 dark:bg-slate-900/50 dark:text-slate-200"
        />
      </div>
    );
  }

  return (
    <div className="win-acrylic rounded-xl border border-white/25 p-4 text-slate-900 shadow-lg dark:border-white/10 dark:text-slate-100">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck
            className={`h-5 w-5 ${
              keepAwakeEnabled
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-slate-400'
            }`}
          />
          <div>
            <div className="text-xs font-semibold">Sleep Guard</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {keepAwakeEnabled ? 'Prevents screen sleep' : 'Disabled'}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleKeepAwake}
          className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${
            keepAwakeEnabled
              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
              : 'bg-slate-200 text-slate-800 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-100'
          }`}
        >
          {keepAwakeEnabled ? 'On' : 'Off'}
        </button>
      </div>
    </div>
  );
};

interface WidgetsBoardProps {
  open: boolean;
  widgets: WidgetConfig[];
  onClose: () => void;
  onTogglePinDesktop: (id: WidgetId) => void;
  cardProps: Omit<WidgetCardProps, 'id'>;
}

export const WidgetsBoard: React.FC<WidgetsBoardProps> = ({
  open,
  widgets,
  onClose,
  onTogglePinDesktop,
  cardProps,
}) => {
  if (!open) return null;

  return (
    <aside
      className="win-acrylic win-flyout-shadow animate-win-slide-up fixed bottom-14 left-3 top-3 z-50 flex w-[min(92vw,360px)] flex-col overflow-hidden rounded-xl border border-slate-900/12 text-slate-900 dark:border-white/12 dark:text-slate-100"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between border-b border-slate-900/8 px-4 py-3 dark:border-white/10">
        <div>
          <h2 className="text-sm font-semibold">Widgets</h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Pin widgets to your desktop
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close widgets"
          className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-slate-900/8 dark:hover:bg-white/10 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="win-scroll flex-1 space-y-3 overflow-y-auto p-4">
        {widgets.map((w) => (
          <div key={w.id} className="space-y-1.5">
            <div className="flex items-center justify-between px-1">
              <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                {w.title}
              </span>
              <button
                type="button"
                onClick={() => onTogglePinDesktop(w.id)}
                className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-[#0067c0] hover:bg-slate-900/6 dark:text-[#60cdff] dark:hover:bg-white/10 cursor-pointer"
              >
                {w.showOnDesktop ? (
                  <>
                    <PinOff className="h-3 w-3" />
                    <span>Unpin</span>
                  </>
                ) : (
                  <>
                    <Pin className="h-3 w-3" />
                    <span>Pin to desktop</span>
                  </>
                )}
              </button>
            </div>
            <WidgetCard id={w.id} {...cardProps} />
          </div>
        ))}
      </div>
    </aside>
  );
};
