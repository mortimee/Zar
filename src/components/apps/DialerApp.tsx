import React, { useEffect, useState } from 'react';
import {
  Clock,
  Delete,
  Phone,
  PhoneOff,
  User,
  Volume2,
} from 'lucide-react';
import { DEFAULT_CONTACTS } from '../../constants';
import { CallRecord } from '../../types';
import { playDtmf, playStartupChime } from '../../utils/audio';

interface DialerAppProps {
  dial999Enabled: boolean;
  recents: CallRecord[];
  onAddCallRecord: (rec: CallRecord) => void;
  onTrigger999Launch: () => void;
  volume: number;
}

const KEYPAD = [
  { key: '1', sub: '' },
  { key: '2', sub: 'ABC' },
  { key: '3', sub: 'DEF' },
  { key: '4', sub: 'GHI' },
  { key: '5', sub: 'JKL' },
  { key: '6', sub: 'MNO' },
  { key: '7', sub: 'PQRS' },
  { key: '8', sub: 'TUV' },
  { key: '9', sub: 'WXYZ' },
  { key: '*', sub: '' },
  { key: '0', sub: '+' },
  { key: '#', sub: '' },
];

export const DialerApp: React.FC<DialerAppProps> = ({
  dial999Enabled,
  recents,
  onAddCallRecord,
  onTrigger999Launch,
  volume,
}) => {
  const [tab, setTab] = useState<'keypad' | 'contacts' | 'recents'>('keypad');
  const [number, setNumber] = useState('');
  const [activeCall, setActiveCall] = useState<{ name: string; number: string; seconds: number } | null>(null);

  useEffect(() => {
    if (!activeCall) return;
    const t = window.setInterval(() => {
      setActiveCall((c) => (c ? { ...c, seconds: c.seconds + 1 } : null));
    }, 1000);
    return () => window.clearInterval(t);
  }, [activeCall]);

  const placeCall = (rawNum: string, contactName?: string) => {
    const clean = rawNum.trim();
    if (!clean) return;

    if (dial999Enabled && clean === '999') {
      playStartupChime(Math.max(0.2, volume / 100));
      onAddCallRecord({
        id: `call-${Date.now()}`,
        number: '999',
        name: "Lopez's comp launcher",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        direction: 'launcher',
        duration: 'Launched',
      });
      setNumber('');
      onTrigger999Launch();
      return;
    }

    const match = DEFAULT_CONTACTS.find((c) => c.number.replace(/\s+/g, '') === clean.replace(/\s+/g, ''));
    setActiveCall({
      name: contactName || match?.name || clean,
      number: clean,
      seconds: 0,
    });
  };

  const endCall = () => {
    if (!activeCall) return;
    const mins = Math.floor(activeCall.seconds / 60);
    const secs = String(activeCall.seconds % 60).padStart(2, '0');
    onAddCallRecord({
      id: `call-${Date.now()}`,
      number: activeCall.number,
      name: activeCall.name,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      direction: 'outgoing',
      duration: `${mins}:${secs}`,
    });
    setActiveCall(null);
  };

  if (activeCall) {
    const mins = Math.floor(activeCall.seconds / 60);
    const secs = String(activeCall.seconds % 60).padStart(2, '0');
    return (
      <div className="flex h-full flex-col items-center justify-between bg-gradient-to-b from-slate-900 to-slate-950 p-8 text-white">
        <div className="text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-600/25 text-emerald-300">
            <User className="h-10 w-10" />
          </div>
          <h2 className="mt-5 text-2xl font-semibold">{activeCall.name}</h2>
          <p className="mt-1 text-sm text-slate-400 font-mono-num">{activeCall.number}</p>
          <p className="mt-3 text-sm font-medium text-emerald-400 tabular-nums">
            Calling · {mins}:{secs}
          </p>
        </div>

        <div className="flex flex-col items-center gap-4">
          <a
            href={`tel:${encodeURIComponent(activeCall.number)}`}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-medium hover:bg-white/20"
          >
            <Volume2 className="h-4 w-4" />
            <span>Open device phone app</span>
          </a>
          <button
            type="button"
            onClick={endCall}
            aria-label="End call"
            className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-600 text-white shadow-lg transition hover:bg-rose-500 active:scale-95 cursor-pointer"
          >
            <PhoneOff className="h-6 w-6" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-[#f7f9fc] text-slate-900 dark:bg-[#1c202a] dark:text-slate-100">
      {/* Tabs */}
      <div className="flex border-b border-slate-200 bg-white/80 dark:border-slate-700/80 dark:bg-[#151821]">
        {[
          { id: 'keypad' as const, label: 'Keypad', icon: Phone },
          { id: 'contacts' as const, label: 'Contacts', icon: User },
          { id: 'recents' as const, label: 'Recents', icon: Clock },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex flex-1 items-center justify-center gap-1.5 border-b-2 py-2.5 text-xs font-medium transition cursor-pointer ${
                active
                  ? 'border-[#0067c0] text-[#0067c0] dark:border-[#60cdff] dark:text-[#60cdff]'
                  : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {tab === 'keypad' && (
        <div className="flex flex-1 flex-col justify-between p-5">
          <div className="text-center">
            <div className="flex h-14 items-center justify-center text-3xl font-semibold tracking-wider font-mono-num">
              {number || <span className="text-sm font-normal text-slate-400">Enter number (999 opens launcher)</span>}
            </div>
          </div>

          <div className="mx-auto grid w-full max-w-[290px] grid-cols-3 gap-3">
            {KEYPAD.map((k) => (
              <button
                key={k.key}
                type="button"
                onClick={() => {
                  playDtmf(k.key, Math.max(0.15, volume / 100));
                  setNumber((n) => (n.length < 18 ? n + k.key : n));
                }}
                className="flex h-14 flex-col items-center justify-center rounded-xl border border-slate-200/80 bg-white shadow-xs transition hover:bg-slate-50 active:scale-95 dark:border-slate-700/70 dark:bg-[#252a38] dark:hover:bg-[#2e3547] cursor-pointer"
              >
                <span className="text-xl font-semibold leading-none tabular-nums">{k.key}</span>
                {k.sub && (
                  <span className="mt-1 text-[9px] font-medium tracking-wider text-slate-400">
                    {k.sub}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="mx-auto mt-4 flex w-full max-w-[290px] items-center justify-center gap-4">
            <div className="w-12" />
            <button
              type="button"
              onClick={() => placeCall(number)}
              aria-label="Call"
              className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-md transition hover:bg-emerald-500 active:scale-95 cursor-pointer"
            >
              <Phone className="h-6 w-6" />
            </button>
            <button
              type="button"
              onClick={() => setNumber((n) => n.slice(0, -1))}
              aria-label="Backspace"
              className="flex h-12 w-12 items-center justify-center rounded-full text-slate-500 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-white/10 cursor-pointer"
            >
              <Delete className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {tab === 'contacts' && (
        <div className="win-scroll flex-1 divide-y divide-slate-200 overflow-y-auto p-2 dark:divide-slate-700/70">
          {DEFAULT_CONTACTS.map((c) => (
            <div key={c.id} className="flex items-center justify-between px-3 py-3">
              <div className="min-w-0">
                <div className="text-sm font-medium">{c.name}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {c.number} · {c.role}
                </div>
              </div>
              <button
                type="button"
                onClick={() => placeCall(c.number, c.name)}
                aria-label={`Call ${c.name}`}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600/15 text-emerald-700 hover:bg-emerald-600 hover:text-white dark:text-emerald-400 cursor-pointer"
              >
                <Phone className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'recents' && (
        <div className="win-scroll flex-1 divide-y divide-slate-200 overflow-y-auto p-2 dark:divide-slate-700/70">
          {recents.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
              No recent calls yet.
            </div>
          ) : (
            recents.map((r) => (
              <div key={r.id} className="flex items-center justify-between px-3 py-3">
                <div>
                  <div className="text-sm font-medium">{r.name}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {r.number} · {r.timestamp} · {r.duration}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => placeCall(r.number, r.name)}
                  aria-label={`Redial ${r.number}`}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600/15 text-emerald-700 hover:bg-emerald-600 hover:text-white dark:text-emerald-400 cursor-pointer"
                >
                  <Phone className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
