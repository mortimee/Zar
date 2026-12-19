import React, { useEffect, useState } from 'react';
import {
  BatteryCharging,
  Camera,
  Delete,
  Eye,
  EyeOff,
  Keyboard,
  Lock,
  Phone,
  ShieldCheck,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { LOCK_SCREEN_WALLPAPER } from '../constants';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { playStartupChime } from '../utils/audio';
import { hashPassword, verifyPassword } from '../utils/security';
import { WindowsLogo } from './AppIcons';

interface LockScreenProps {
  mode: 'setup' | 'lock';
  userName: string;
  passwordRequired: boolean;
  storedHash: string;
  dial999Enabled: boolean;
  onUnlock: (newSetupHash?: string) => void;
  onQuickAction: (action: 'camera' | 'dialer' | 'keyboard') => void;
}

export const LockScreen: React.FC<LockScreenProps> = ({
  mode,
  userName,
  passwordRequired,
  storedHash,
  dial999Enabled,
  onUnlock,
  onQuickAction,
}) => {
  const isOnline = useOnlineStatus();
  const [now, setNow] = useState(new Date());
  const [showSignIn, setShowSignIn] = useState(mode === 'setup');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showQuickDial, setShowQuickDial] = useState(false);
  const [dialValue, setDialValue] = useState('');

  useEffect(() => {
    setShowSignIn(mode === 'setup');
  }, [mode]);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const timeString = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const dateString = now.toLocaleDateString([], {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!passwordRequired && mode === 'lock') {
      playStartupChime(0.35);
      onUnlock();
      return;
    }

    setSubmitting(true);
    setError(null);
    const ok = await verifyPassword(pin, storedHash);
    setSubmitting(false);

    if (ok) {
      playStartupChime(0.35);
      const nextHash = mode === 'setup' ? await hashPassword(pin.trim()) : undefined;
      setPin('');
      onUnlock(nextHash);
    } else {
      setError('Incorrect password. Please try again.');
      setPin('');
    }
  };

  const handleDialSubmit = () => {
    if (dial999Enabled && dialValue.trim() === '999') {
      playStartupChime(0.4);
      setShowQuickDial(false);
      setDialValue('');
      onUnlock();
      return;
    }
    setShowQuickDial(false);
    setDialValue('');
    onQuickAction('dialer');
  };

  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-slate-950 text-white"
      style={{
        backgroundImage: `url(${LOCK_SCREEN_WALLPAPER})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
      onClick={() => {
        if (!showSignIn && !showQuickDial) {
          if (!passwordRequired && mode === 'lock') {
            playStartupChime(0.35);
            onUnlock();
          } else {
            setShowSignIn(true);
          }
        }
      }}
    >
      {/* Contrast scrim */}
      <div
        className={`absolute inset-0 transition-all duration-300 ${
          showSignIn || showQuickDial
            ? 'bg-slate-950/60 backdrop-blur-2xl'
            : 'bg-gradient-to-b from-slate-950/45 via-slate-950/20 to-slate-950/65'
        }`}
      />

      {/* Top status bar */}
      <div className="relative z-10 flex items-center justify-between px-6 pt-5 text-sm font-medium text-white/90">
        <div className="flex items-center gap-2.5">
          <WindowsLogo className="h-5 w-5" />
          <span className="tracking-tight">Lopez&apos;s comp launcher</span>
        </div>
        <div className="flex items-center gap-4 text-xs text-white/85">
          <span className="flex items-center gap-1.5">
            {isOnline ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4 text-amber-300" />}
            <span className="hidden sm:inline">{isOnline ? 'Connected' : 'Offline'}</span>
          </span>
          <span className="flex items-center gap-1">
            <BatteryCharging className="h-4 w-4" />
            <span className="tabular-nums">100%</span>
          </span>
        </div>
      </div>

      {/* Main Content */}
      {!showSignIn && !showQuickDial && (
        <div className="relative z-10 flex flex-1 flex-col items-center justify-start pt-16 sm:pt-24 text-center px-4">
          <div className="text-7xl sm:text-8xl md:text-9xl font-semibold tracking-tight tabular-nums drop-shadow-lg">
            {timeString}
          </div>
          <div className="mt-2 text-lg sm:text-2xl font-medium text-white/95 drop-shadow">
            {dateString}
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (!passwordRequired) {
                playStartupChime(0.35);
                onUnlock();
              } else {
                setShowSignIn(true);
              }
            }}
            className="mt-12 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-6 py-2.5 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-white/25 cursor-pointer"
          >
            <Lock className="h-4 w-4" />
            <span>{passwordRequired ? 'Click or tap to unlock' : 'Enter desktop'}</span>
          </button>
        </div>
      )}

      {/* Setup or Sign-In Screen */}
      {showSignIn && !showQuickDial && (
        <div
          className="relative z-10 flex flex-1 items-center justify-center p-4"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="animate-win-pop w-full max-w-sm rounded-2xl border border-white/15 bg-slate-900/55 p-7 text-center shadow-2xl backdrop-blur-xl">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-white/25 bg-gradient-to-br from-[#0078d4] to-[#004578] shadow-lg">
              {mode === 'setup' ? (
                <ShieldCheck className="h-10 w-10 text-white" />
              ) : (
                <span className="text-3xl font-semibold text-white">
                  {userName.charAt(0).toUpperCase()}
                </span>
              )}
            </div>

            <h1 className="mt-4 text-xl font-semibold tracking-tight text-white">
              {mode === 'setup' ? "Install Lopez's comp launcher" : userName}
            </h1>
            <p className="mt-1 text-xs text-white/75">
              {mode === 'setup'
                ? 'Enter your installation password to activate and lock the launcher.'
                : 'Enter your launcher password to unlock.'}
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-3">
              <div className="relative">
                <input
                  type={showPin ? 'text' : 'password'}
                  inputMode="numeric"
                  autoFocus
                  value={pin}
                  onChange={(e) => {
                    setPin(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Password"
                  className="w-full rounded-lg border border-white/20 bg-slate-950/65 px-4 py-2.5 pr-10 text-center text-base tracking-widest text-white placeholder-white/45 outline-none transition focus:border-[#60cdff] focus:ring-2 focus:ring-[#60cdff]/35 font-mono-num"
                />
                <button
                  type="button"
                  onClick={() => setShowPin((v) => !v)}
                  aria-label={showPin ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-white/65 hover:text-white cursor-pointer"
                >
                  {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              {error && (
                <p className="text-xs font-medium text-rose-300">{error}</p>
              )}

              {/* Compact Touch Keypad */}
              <div className="grid grid-cols-3 gap-2 pt-1">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                  <button
                    key={digit}
                    type="button"
                    onClick={() => {
                      setPin((p) => p + digit);
                      if (error) setError(null);
                    }}
                    className="h-11 rounded-lg border border-white/10 bg-white/10 text-sm font-semibold text-white transition hover:bg-white/20 active:scale-95 tabular-nums cursor-pointer"
                  >
                    {digit}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setPin('')}
                  className="h-11 rounded-lg border border-white/10 bg-white/5 text-xs font-medium text-white/80 transition hover:bg-white/15 cursor-pointer"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPin((p) => p + '0');
                    if (error) setError(null);
                  }}
                  className="h-11 rounded-lg border border-white/10 bg-white/10 text-sm font-semibold text-white transition hover:bg-white/20 active:scale-95 tabular-nums cursor-pointer"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={() => setPin((p) => p.slice(0, -1))}
                  aria-label="Backspace"
                  className="flex h-11 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/80 transition hover:bg-white/15 cursor-pointer"
                >
                  <Delete className="h-4 w-4" />
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting || pin.length === 0}
                className="mt-2 w-full rounded-lg bg-[#0067c0] py-2.5 text-sm font-medium text-white transition hover:bg-[#0078d4] disabled:opacity-50 cursor-pointer"
              >
                {submitting ? 'Checking…' : mode === 'setup' ? 'Activate & Launch' : 'Unlock'}
              </button>
            </form>

            {mode === 'lock' && (
              <button
                type="button"
                onClick={() => setShowSignIn(false)}
                className="mt-3 text-xs text-white/70 hover:text-white underline-offset-2 hover:underline cursor-pointer"
              >
                Back to lock screen
              </button>
            )}
          </div>
        </div>
      )}

      {/* Quick 999 Dial Overlay from Lock Screen */}
      {showQuickDial && (
        <div
          className="relative z-10 flex flex-1 items-center justify-center p-4"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="animate-win-pop w-full max-w-xs rounded-2xl border border-white/15 bg-slate-900/75 p-6 text-center shadow-2xl backdrop-blur-xl">
            <p className="text-xs font-medium text-white/75">Quick Dial (999 opens launcher)</p>
            <div className="mt-3 flex h-12 items-center justify-center rounded-lg border border-white/15 bg-slate-950/60 text-2xl font-semibold tracking-widest font-mono-num">
              {dialValue || '—'}
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setDialValue((v) => v + k)}
                  className="h-11 rounded-lg bg-white/10 text-base font-semibold text-white hover:bg-white/20 active:scale-95 tabular-nums cursor-pointer"
                >
                  {k}
                </button>
              ))}
            </div>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowQuickDial(false);
                  setDialValue('');
                }}
                className="flex-1 rounded-lg bg-white/10 py-2.5 text-sm font-medium text-white hover:bg-white/20 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDialSubmit}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 py-2.5 text-sm font-medium text-white hover:bg-emerald-500 cursor-pointer"
              >
                <Phone className="h-4 w-4" />
                <span>Call</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Quick Launch Controls */}
      <div
        className="relative z-10 flex items-center justify-between px-6 pb-5 text-white/85"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowQuickDial(true)}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-3.5 text-xs font-medium backdrop-blur-md transition hover:bg-white/20 cursor-pointer"
          >
            <Phone className="h-4 w-4 text-emerald-300" />
            <span>Dial 999</span>
          </button>
          <button
            type="button"
            onClick={() => onQuickAction('camera')}
            aria-label="Open Camera"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/10 backdrop-blur-md transition hover:bg-white/20 cursor-pointer"
          >
            <Camera className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onQuickAction('keyboard')}
          aria-label="Toggle Keyboard"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/10 backdrop-blur-md transition hover:bg-white/20 cursor-pointer"
        >
          <Keyboard className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
