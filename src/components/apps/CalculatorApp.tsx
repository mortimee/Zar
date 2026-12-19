import React, { useState } from 'react';

export const CalculatorApp: React.FC = () => {
  const [display, setDisplay] = useState('0');
  const [prev, setPrev] = useState<number | null>(null);
  const [op, setOp] = useState<string | null>(null);
  const [resetNext, setResetNext] = useState(false);

  const inputDigit = (d: string) => {
    if (resetNext || display === '0') {
      setDisplay(d === '.' ? '0.' : d);
      setResetNext(false);
    } else if (!(d === '.' && display.includes('.'))) {
      setDisplay(display + d);
    }
  };

  const compute = (a: number, b: number, operator: string) => {
    switch (operator) {
      case '+': return a + b;
      case '-': return a - b;
      case '×': return a * b;
      case '÷': return b === 0 ? NaN : a / b;
      default: return b;
    }
  };

  const pressOp = (nextOp: string) => {
    const val = parseFloat(display);
    if (prev !== null && op && !resetNext) {
      const res = compute(prev, val, op);
      setDisplay(Number.isFinite(res) ? String(Number(res.toPrecision(12))) : 'Error');
      setPrev(Number.isFinite(res) ? res : null);
    } else {
      setPrev(val);
    }
    setOp(nextOp);
    setResetNext(true);
  };

  const pressEq = () => {
    if (prev === null || !op) return;
    const res = compute(prev, parseFloat(display), op);
    setDisplay(Number.isFinite(res) ? String(Number(res.toPrecision(12))) : 'Error');
    setPrev(null);
    setOp(null);
    setResetNext(true);
  };

  const clear = () => {
    setDisplay('0');
    setPrev(null);
    setOp(null);
    setResetNext(false);
  };

  const buttons = [
    { label: 'C', kind: 'fn', onClick: clear },
    { label: '±', kind: 'fn', onClick: () => setDisplay((d) => String(-parseFloat(d || '0'))) },
    { label: '%', kind: 'fn', onClick: () => setDisplay((d) => String(parseFloat(d || '0') / 100)) },
    { label: '÷', kind: 'op', onClick: () => pressOp('÷') },
    { label: '7', kind: 'num', onClick: () => inputDigit('7') },
    { label: '8', kind: 'num', onClick: () => inputDigit('8') },
    { label: '9', kind: 'num', onClick: () => inputDigit('9') },
    { label: '×', kind: 'op', onClick: () => pressOp('×') },
    { label: '4', kind: 'num', onClick: () => inputDigit('4') },
    { label: '5', kind: 'num', onClick: () => inputDigit('5') },
    { label: '6', kind: 'num', onClick: () => inputDigit('6') },
    { label: '-', kind: 'op', onClick: () => pressOp('-') },
    { label: '1', kind: 'num', onClick: () => inputDigit('1') },
    { label: '2', kind: 'num', onClick: () => inputDigit('2') },
    { label: '3', kind: 'num', onClick: () => inputDigit('3') },
    { label: '+', kind: 'op', onClick: () => pressOp('+') },
    { label: '0', kind: 'num', wide: true, onClick: () => inputDigit('0') },
    { label: '.', kind: 'num', onClick: () => inputDigit('.') },
    { label: '=', kind: 'eq', onClick: pressEq },
  ];

  return (
    <div className="flex h-full flex-col bg-[#f3f5f8] p-3 text-slate-900 dark:bg-[#191d26] dark:text-slate-100">
      <div className="mb-3 flex flex-1 flex-col items-end justify-end rounded-xl px-3 py-4">
        <div className="h-4 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {prev !== null && op ? `${prev} ${op}` : ''}
        </div>
        <div className="max-w-full truncate text-4xl font-semibold tracking-tight tabular-nums">
          {display}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        {buttons.map((b) => (
          <button
            key={b.label}
            type="button"
            onClick={b.onClick}
            className={`h-12 rounded-lg text-sm font-medium transition active:scale-95 tabular-nums cursor-pointer ${
              b.wide ? 'col-span-2' : ''
            } ${
              b.kind === 'eq'
                ? 'bg-[#0067c0] text-white hover:bg-[#005fb8]'
                : b.kind === 'op' || b.kind === 'fn'
                ? 'bg-slate-200/80 text-slate-800 hover:bg-slate-300/80 dark:bg-white/8 dark:text-slate-200 dark:hover:bg-white/14'
                : 'bg-white text-slate-900 hover:bg-slate-50 dark:bg-white/12 dark:text-white dark:hover:bg-white/18'
            }`}
          >
            {b.label}
          </button>
        ))}
      </div>
    </div>
  );
};
