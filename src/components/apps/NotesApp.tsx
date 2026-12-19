import React from 'react';

interface NotesAppProps {
  value: string;
  onChange: (value: string) => void;
}

export const NotesApp: React.FC<NotesAppProps> = ({ value, onChange }) => {
  return (
    <div className="flex h-full flex-col bg-white text-slate-900 dark:bg-[#1e222d] dark:text-slate-100">
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-1.5 text-[11px] text-slate-500 dark:border-slate-700/80 dark:bg-[#171a23] dark:text-slate-400">
        <span>Synced with Desktop Quick Note widget</span>
        <span className="tabular-nums">{value.length} chars</span>
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Type your note here…"
        className="win-scroll flex-1 resize-none bg-transparent p-5 text-sm leading-relaxed outline-none"
      />
    </div>
  );
};
