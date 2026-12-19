import React, { useEffect, useRef, useState } from 'react';
import { Minus, Square, Copy, X } from 'lucide-react';
import { WindowState } from '../types';
import { AppIcon } from './AppIcons';

interface WindowFrameProps {
  win: WindowState;
  isFocused: boolean;
  onFocus: () => void;
  onClose: () => void;
  onMinimize: () => void;
  onMaximize: () => void;
  onMove: (x: number, y: number) => void;
  children: React.ReactNode;
}

export const WindowFrame: React.FC<WindowFrameProps> = ({
  win,
  isFocused,
  onFocus,
  onClose,
  onMinimize,
  onMaximize,
  onMove,
  children,
}) => {
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  if (win.minimized) return null;

  const isFull = win.maximized || isMobile;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isFull) return;
    if ((e.target as HTMLElement).closest('button')) return;
    onFocus();
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: win.x,
      origY: win.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const nextX = Math.max(-win.width + 120, Math.min(window.innerWidth - 120, dragRef.current.origX + dx));
    const nextY = Math.max(0, Math.min(window.innerHeight - 96, dragRef.current.origY + dy));
    onMove(nextX, nextY);
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const style: React.CSSProperties = isFull
    ? {
        top: 0,
        left: 0,
        width: '100%',
        height: 'calc(100% - 48px)',
        zIndex: win.zIndex,
      }
    : {
        top: win.y,
        left: win.x,
        width: Math.min(win.width, typeof window !== 'undefined' ? window.innerWidth - 24 : win.width),
        height: Math.min(win.height, typeof window !== 'undefined' ? window.innerHeight - 72 : win.height),
        zIndex: win.zIndex,
      };

  return (
    <section
      style={style}
      onMouseDown={onFocus}
      aria-label={win.title}
      className={`animate-win-pop fixed flex flex-col overflow-hidden border transition-shadow duration-150 ${
        isFull ? 'rounded-none border-x-0 border-t-0' : 'rounded-xl'
      } ${
        isFocused
          ? 'win-window-shadow border-slate-300/80 dark:border-slate-600/80'
          : 'shadow-lg border-slate-300/50 dark:border-slate-700/60'
      } bg-[#f7f9fc] text-slate-900 dark:bg-[#1c202a] dark:text-slate-100`}
    >
      {/* Title Bar */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onDoubleClick={() => !isMobile && onMaximize()}
        className="flex h-10 shrink-0 items-center justify-between border-b border-slate-200/80 bg-[#edf1f7] pl-3.5 pr-1 select-none dark:border-slate-700/70 dark:bg-[#151821]"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <AppIcon iconKey={win.appId} className="h-4.5 w-4.5 shrink-0" />
          <span className="truncate text-xs font-medium text-slate-800 dark:text-slate-200">
            {win.title}
          </span>
        </div>

        <div className="flex items-center">
          <button
            type="button"
            onClick={onMinimize}
            aria-label={`Minimize ${win.title}`}
            className="flex h-8 w-10 items-center justify-center rounded-md text-slate-600 transition hover:bg-slate-200/90 dark:text-slate-300 dark:hover:bg-slate-700/80 cursor-pointer"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          {!isMobile && (
            <button
              type="button"
              onClick={onMaximize}
              aria-label={win.maximized ? `Restore ${win.title}` : `Maximize ${win.title}`}
              className="flex h-8 w-10 items-center justify-center rounded-md text-slate-600 transition hover:bg-slate-200/90 dark:text-slate-300 dark:hover:bg-slate-700/80 cursor-pointer"
            >
              {win.maximized ? <Copy className="h-3 w-3" /> : <Square className="h-3 w-3" />}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${win.title}`}
            className="flex h-8 w-10 items-center justify-center rounded-md text-slate-600 transition hover:bg-rose-600 hover:text-white dark:text-slate-300 dark:hover:bg-rose-600 dark:hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Window Content */}
      <div className="relative min-h-0 flex-1 overflow-hidden">{children}</div>
    </section>
  );
};
