import React, { useState } from 'react';
import { ArrowUp, CornerDownLeft, Delete, X } from 'lucide-react';

interface VirtualKeyboardProps {
  open: boolean;
  onClose: () => void;
}

const ROWS_ALPHA = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

const ROWS_SYM = [
  ['!', '@', '#', '$', '%', '^', '&', '*', '(', ')'],
  ['-', '_', '=', '+', '[', ']', '{', '}', ';', ':'],
  ["'", '"', ',', '.', '<', '>', '/', '?', '\\', '|'],
  ['~', '`', '€', '£', '¥', '•', '°'],
];

export const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({ open, onClose }) => {
  const [shift, setShift] = useState(false);
  const [symbols, setSymbols] = useState(false);
  const [buffer, setBuffer] = useState('');

  if (!open) return null;

  const insertText = (val: string) => {
    const active = document.activeElement as HTMLInputElement | HTMLTextAreaElement | null;
    if (
      active &&
      (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA') &&
      !active.readOnly &&
      !active.disabled
    ) {
      const start = active.selectionStart ?? active.value.length;
      const end = active.selectionEnd ?? active.value.length;
      const next = active.value.slice(0, start) + val + active.value.slice(end);
      const proto =
        active.tagName === 'TEXTAREA'
          ? window.HTMLTextAreaElement.prototype
          : window.HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
      if (setter) {
        setter.call(active, next);
      } else {
        active.value = next;
      }
      active.dispatchEvent(new Event('input', { bubbles: true }));
      active.selectionStart = active.selectionEnd = start + val.length;
    } else {
      setBuffer((b) => (val === '\n' ? '' : b + val));
    }
    if (shift) setShift(false);
  };

  const handleBackspace = () => {
    const active = document.activeElement as HTMLInputElement | HTMLTextAreaElement | null;
    if (
      active &&
      (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA') &&
      !active.readOnly &&
      !active.disabled
    ) {
      const start = active.selectionStart ?? active.value.length;
      const end = active.selectionEnd ?? active.value.length;
      if (start === 0 && end === 0) return;
      const delStart = start === end ? start - 1 : start;
      const next = active.value.slice(0, delStart) + active.value.slice(end);
      const proto =
        active.tagName === 'TEXTAREA'
          ? window.HTMLTextAreaElement.prototype
          : window.HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
      if (setter) {
        setter.call(active, next);
      } else {
        active.value = next;
      }
      active.dispatchEvent(new Event('input', { bubbles: true }));
      active.selectionStart = active.selectionEnd = delStart;
    } else {
      setBuffer((b) => b.slice(0, -1));
    }
  };

  const rows = symbols ? ROWS_SYM : ROWS_ALPHA;

  return (
    <div
      onMouseDown={(e) => e.preventDefault()}
      className="win-acrylic win-flyout-shadow animate-win-slide-up fixed bottom-14 left-1/2 z-[70] w-[min(98vw,740px)] -translate-x-1/2 overflow-hidden rounded-xl border border-slate-900/15 p-3 text-slate-900 dark:border-white/15 dark:text-slate-100"
    >
      <div className="mb-2 flex items-center justify-between gap-2 px-1">
        <span className="truncate text-[11px] font-medium text-slate-600 dark:text-slate-400">
          {buffer ? `Scratchpad: ${buffer}` : 'Touch Keyboard — tap any input to type directly'}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close keyboard"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md hover:bg-slate-900/10 dark:hover:bg-white/10 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-1.5">
        {rows.map((row, rIdx) => (
          <div key={rIdx} className="flex justify-center gap-1">
            {rIdx === 3 && !symbols && (
              <button
                type="button"
                onClick={() => setShift((s) => !s)}
                aria-label="Shift"
                className={`flex h-10 w-12 items-center justify-center rounded-md border text-xs font-medium transition cursor-pointer ${
                  shift
                    ? 'border-[#0067c0] bg-[#0067c0] text-white'
                    : 'border-slate-300/70 bg-white/80 text-slate-800 hover:bg-white dark:border-white/10 dark:bg-white/10 dark:text-slate-100'
                }`}
              >
                <ArrowUp className="h-4 w-4" />
              </button>
            )}

            {row.map((key) => {
              const label = !symbols && shift ? key.toUpperCase() : key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => insertText(label)}
                  className="flex h-10 min-w-[28px] flex-1 items-center justify-center rounded-md border border-slate-300/70 bg-white/85 text-sm font-medium text-slate-900 shadow-xs transition hover:bg-white active:scale-95 dark:border-white/10 dark:bg-white/10 dark:text-slate-100 dark:hover:bg-white/18 cursor-pointer"
                >
                  {label}
                </button>
              );
            })}

            {rIdx === 3 && (
              <button
                type="button"
                onClick={handleBackspace}
                aria-label="Backspace"
                className="flex h-10 w-12 items-center justify-center rounded-md border border-slate-300/70 bg-slate-200/80 text-slate-800 transition hover:bg-slate-200 active:scale-95 dark:border-white/10 dark:bg-white/12 dark:text-slate-100 cursor-pointer"
              >
                <Delete className="h-4 w-4" />
              </button>
            )}
          </div>
        ))}

        {/* Bottom row */}
        <div className="flex justify-center gap-1">
          <button
            type="button"
            onClick={() => setSymbols((s) => !s)}
            className="h-10 w-14 rounded-md border border-slate-300/70 bg-slate-200/80 text-xs font-medium text-slate-800 dark:border-white/10 dark:bg-white/12 dark:text-slate-100 cursor-pointer"
          >
            {symbols ? 'ABC' : '&123'}
          </button>
          <button
            type="button"
            onClick={() => insertText(',')}
            className="h-10 w-10 rounded-md border border-slate-300/70 bg-white/85 text-sm font-medium dark:border-white/10 dark:bg-white/10 cursor-pointer"
          >
            ,
          </button>
          <button
            type="button"
            onClick={() => insertText(' ')}
            className="h-10 flex-1 rounded-md border border-slate-300/70 bg-white/85 text-xs font-medium text-slate-600 transition hover:bg-white active:scale-[0.99] dark:border-white/10 dark:bg-white/10 dark:text-slate-300 cursor-pointer"
          >
            Space
          </button>
          <button
            type="button"
            onClick={() => insertText('.')}
            className="h-10 w-10 rounded-md border border-slate-300/70 bg-white/85 text-sm font-medium dark:border-white/10 dark:bg-white/10 cursor-pointer"
          >
            .
          </button>
          <button
            type="button"
            onClick={() => insertText('\n')}
            aria-label="Enter"
            className="flex h-10 w-14 items-center justify-center rounded-md bg-[#0067c0] text-white transition hover:bg-[#005fb8] active:scale-95 cursor-pointer"
          >
            <CornerDownLeft className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
