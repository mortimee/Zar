import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Flag, RotateCcw, Trophy } from 'lucide-react';

type GameId = 'minesweeper' | 'snake' | 'tictactoe' | 'memory';

/* ── Minesweeper ── */
const MS_SIZE = 8;
const MS_MINES = 10;

interface Cell {
  mine: boolean;
  revealed: boolean;
  flagged: boolean;
  adj: number;
}

function makeBoard(): Cell[][] {
  const board: Cell[][] = Array.from({ length: MS_SIZE }, () =>
    Array.from({ length: MS_SIZE }, () => ({ mine: false, revealed: false, flagged: false, adj: 0 }))
  );
  let placed = 0;
  while (placed < MS_MINES) {
    const r = Math.floor(Math.random() * MS_SIZE);
    const c = Math.floor(Math.random() * MS_SIZE);
    if (!board[r][c].mine) {
      board[r][c].mine = true;
      placed++;
    }
  }
  for (let r = 0; r < MS_SIZE; r++) {
    for (let c = 0; c < MS_SIZE; c++) {
      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < MS_SIZE && nc >= 0 && nc < MS_SIZE && board[nr][nc].mine) {
            count++;
          }
        }
      }
      board[r][c].adj = count;
    }
  }
  return board;
}

const Minesweeper: React.FC = () => {
  const [board, setBoard] = useState<Cell[][]>(() => makeBoard());
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [flagMode, setFlagMode] = useState(false);

  const reset = () => {
    setBoard(makeBoard());
    setStatus('playing');
  };

  const reveal = (r: number, c: number) => {
    if (status !== 'playing') return;
    const next = board.map((row) => row.map((cell) => ({ ...cell })));
    const target = next[r][c];
    if (flagMode) {
      if (!target.revealed) target.flagged = !target.flagged;
      setBoard(next);
      return;
    }
    if (target.flagged || target.revealed) return;
    if (target.mine) {
      next.forEach((row) => row.forEach((cell) => { if (cell.mine) cell.revealed = true; }));
      setBoard(next);
      setStatus('lost');
      return;
    }
    const stack: Array<[number, number]> = [[r, c]];
    while (stack.length > 0) {
      const [cr, cc] = stack.pop()!;
      const cell = next[cr][cc];
      if (cell.revealed || cell.flagged) continue;
      cell.revealed = true;
      if (cell.adj === 0) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = cr + dr;
            const nc = cc + dc;
            if (nr >= 0 && nr < MS_SIZE && nc >= 0 && nc < MS_SIZE && !next[nr][nc].revealed) {
              stack.push([nr, nc]);
            }
          }
        }
      }
    }
    const unrevealedSafe = next.flat().filter((cell) => !cell.mine && !cell.revealed).length;
    setBoard(next);
    if (unrevealedSafe === 0) setStatus('won');
  };

  const flags = board.flat().filter((c) => c.flagged).length;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex w-full max-w-xs items-center justify-between text-xs font-medium">
        <span className="tabular-nums">Mines left: {MS_MINES - flags}</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFlagMode((f) => !f)}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 cursor-pointer ${
              flagMode ? 'bg-amber-500 text-white' : 'bg-slate-200 dark:bg-slate-700'
            }`}
          >
            <Flag className="h-3.5 w-3.5" />
            <span>Flag</span>
          </button>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1 rounded-md bg-[#0067c0] px-2.5 py-1 text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-8 gap-1 rounded-xl border border-slate-300 bg-slate-200 p-2 dark:border-slate-700 dark:bg-slate-800">
        {board.map((row, r) =>
          row.map((cell, c) => (
            <button
              key={`${r}-${c}`}
              type="button"
              onClick={() => reveal(r, c)}
              onContextMenu={(e) => {
                e.preventDefault();
                if (status !== 'playing' || cell.revealed) return;
                const next = board.map((rw) => rw.map((cl) => ({ ...cl })));
                next[r][c].flagged = !next[r][c].flagged;
                setBoard(next);
              }}
              className={`flex h-9 w-9 items-center justify-center rounded-md text-xs font-bold transition tabular-nums cursor-pointer ${
                cell.revealed
                  ? cell.mine
                    ? 'bg-rose-600 text-white'
                    : 'bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-100'
                  : 'bg-slate-300 hover:bg-slate-300/80 dark:bg-slate-700 dark:hover:bg-slate-600'
              }`}
            >
              {cell.revealed
                ? cell.mine
                  ? '●'
                  : cell.adj > 0
                  ? cell.adj
                  : ''
                : cell.flagged
                ? '⚑'
                : ''}
            </button>
          ))
        )}
      </div>

      {status !== 'playing' && (
        <div className="text-sm font-semibold">
          {status === 'won' ? 'You cleared the board!' : 'Hit a mine. Press Reset to play again.'}
        </div>
      )}
    </div>
  );
};

/* ── Snake ── */
const GRID = 16;

const SnakeGame: React.FC = () => {
  const [snake, setSnake] = useState<Array<[number, number]>>([[8, 8], [7, 8], [6, 8]]);
  const [food, setFood] = useState<[number, number]>([12, 8]);
  const [dir, setDir] = useState<[number, number]>([1, 0]);
  const [running, setRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() => {
    try { return Number(localStorage.getItem('lopez-snake-best') || '0'); } catch { return 0; }
  });
  const dirRef = useRef(dir);
  dirRef.current = dir;

  const reset = () => {
    setSnake([[8, 8], [7, 8], [6, 8]]);
    setFood([12, 8]);
    setDir([1, 0]);
    setScore(0);
    setGameOver(false);
    setRunning(true);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' && dirRef.current[1] !== 1) setDir([0, -1]);
      if (e.key === 'ArrowDown' && dirRef.current[1] !== -1) setDir([0, 1]);
      if (e.key === 'ArrowLeft' && dirRef.current[0] !== 1) setDir([-1, 0]);
      if (e.key === 'ArrowRight' && dirRef.current[0] !== -1) setDir([1, 0]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!running || gameOver) return;
    const t = window.setInterval(() => {
      setSnake((prev) => {
        const [dx, dy] = dirRef.current;
        const head: [number, number] = [prev[0][0] + dx, prev[0][1] + dy];
        if (
          head[0] < 0 ||
          head[0] >= GRID ||
          head[1] < 0 ||
          head[1] >= GRID ||
          prev.some(([x, y]) => x === head[0] && y === head[1])
        ) {
          setGameOver(true);
          setRunning(false);
          return prev;
        }
        const ate = head[0] === food[0] && head[1] === food[1];
        const next = ate ? [head, ...prev] : [head, ...prev.slice(0, -1)];
        if (ate) {
          setScore((s) => {
            const ns = s + 10;
            if (ns > best) {
              setBest(ns);
              try { localStorage.setItem('lopez-snake-best', String(ns)); } catch { /* ignore */ }
            }
            return ns;
          });
          setFood([Math.floor(Math.random() * GRID), Math.floor(Math.random() * GRID)]);
        }
        return next;
      });
    }, 150);
    return () => window.clearInterval(t);
  }, [running, gameOver, food, best]);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex w-full max-w-[300px] items-center justify-between text-xs font-medium tabular-nums">
        <span>Score: {score}</span>
        <span className="inline-flex items-center gap-1">
          <Trophy className="h-3.5 w-3.5 text-amber-500" />
          Best: {best}
        </span>
        <button
          type="button"
          onClick={reset}
          className="rounded-md bg-[#0067c0] px-2.5 py-1 text-white cursor-pointer"
        >
          {running ? 'Restart' : 'Start'}
        </button>
      </div>

      <div
        className="grid gap-px rounded-xl border border-slate-300 bg-slate-200 p-1.5 dark:border-slate-700 dark:bg-slate-800"
        style={{ gridTemplateColumns: `repeat(${GRID}, 1fr)` }}
      >
        {Array.from({ length: GRID * GRID }).map((_, idx) => {
          const x = idx % GRID;
          const y = Math.floor(idx / GRID);
          const isHead = snake[0][0] === x && snake[0][1] === y;
          const isBody = snake.some(([sx, sy], i) => i > 0 && sx === x && sy === y);
          const isFood = food[0] === x && food[1] === y;
          return (
            <div
              key={idx}
              className={`h-4 w-4 sm:h-[18px] sm:w-[18px] rounded-[3px] ${
                isHead
                  ? 'bg-emerald-500'
                  : isBody
                  ? 'bg-emerald-600/80'
                  : isFood
                  ? 'bg-rose-500'
                  : 'bg-white dark:bg-slate-900'
              }`}
            />
          );
        })}
      </div>

      {gameOver && <div className="text-xs font-semibold text-rose-500">Game over — tap Start to play again.</div>}

      {/* Touch D-Pad */}
      <div className="grid grid-cols-3 gap-1.5">
        <div />
        <button
          type="button"
          onClick={() => dirRef.current[1] !== 1 && setDir([0, -1])}
          className="h-10 w-12 rounded-md bg-slate-200 text-xs font-semibold dark:bg-slate-700 cursor-pointer"
        >
          Up
        </button>
        <div />
        <button
          type="button"
          onClick={() => dirRef.current[0] !== 1 && setDir([-1, 0])}
          className="h-10 w-12 rounded-md bg-slate-200 text-xs font-semibold dark:bg-slate-700 cursor-pointer"
        >
          Left
        </button>
        <button
          type="button"
          onClick={() => dirRef.current[1] !== -1 && setDir([0, 1])}
          className="h-10 w-12 rounded-md bg-slate-200 text-xs font-semibold dark:bg-slate-700 cursor-pointer"
        >
          Down
        </button>
        <button
          type="button"
          onClick={() => dirRef.current[0] !== -1 && setDir([1, 0])}
          className="h-10 w-12 rounded-md bg-slate-200 text-xs font-semibold dark:bg-slate-700 cursor-pointer"
        >
          Right
        </button>
      </div>
    </div>
  );
};

/* ── Tic-Tac-Toe ── */
const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

const TicTacToe: React.FC = () => {
  const [cells, setCells] = useState<Array<'X' | 'O' | null>>(Array(9).fill(null));
  const [turn, setTurn] = useState<'X' | 'O'>('X');

  const checkWinner = useCallback((arr: Array<'X' | 'O' | null>) => {
    for (const [a, b, c] of WIN_LINES) {
      if (arr[a] && arr[a] === arr[b] && arr[a] === arr[c]) return arr[a];
    }
    return arr.every(Boolean) ? 'Draw' : null;
  }, []);

  const winner = checkWinner(cells);

  const play = (idx: number) => {
    if (cells[idx] || winner) return;
    const next = [...cells];
    next[idx] = turn;
    setCells(next);
    setTurn(turn === 'X' ? 'O' : 'X');
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex w-full max-w-[260px] items-center justify-between text-xs font-medium">
        <span>{winner ? (winner === 'Draw' ? 'Draw game' : `${winner} wins!`) : `Turn: ${turn}`}</span>
        <button
          type="button"
          onClick={() => { setCells(Array(9).fill(null)); setTurn('X'); }}
          className="rounded-md bg-[#0067c0] px-2.5 py-1 text-white cursor-pointer"
        >
          Reset
        </button>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {cells.map((v, i) => (
          <button
            key={i}
            type="button"
            onClick={() => play(i)}
            className="flex h-20 w-20 items-center justify-center rounded-xl border border-slate-300 bg-white text-3xl font-bold shadow-xs transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 cursor-pointer"
          >
            <span className={v === 'X' ? 'text-[#0067c0] dark:text-[#60cdff]' : 'text-rose-500'}>
              {v}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

/* ── Memory Match ── */
const SYMBOLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

function shuffleCards() {
  return [...SYMBOLS, ...SYMBOLS]
    .sort(() => Math.random() - 0.5)
    .map((val, id) => ({ id, val, matched: false }));
}

const MemoryMatch: React.FC = () => {
  const [cards, setCards] = useState(() => shuffleCards());
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);

  const handleFlip = (id: number) => {
    if (flipped.length === 2 || flipped.includes(id)) return;
    const card = cards[id];
    if (card.matched) return;
    const nextFlip = [...flipped, id];
    setFlipped(nextFlip);
    if (nextFlip.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = nextFlip;
      if (cards[a].val === cards[b].val) {
        setCards((prev) => prev.map((c) => (c.id === a || c.id === b ? { ...c, matched: true } : c)));
        setFlipped([]);
      } else {
        window.setTimeout(() => setFlipped([]), 650);
      }
    }
  };

  const done = cards.every((c) => c.matched);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex w-full max-w-[280px] items-center justify-between text-xs font-medium tabular-nums">
        <span>Moves: {moves}</span>
        <button
          type="button"
          onClick={() => { setCards(shuffleCards()); setFlipped([]); setMoves(0); }}
          className="rounded-md bg-[#0067c0] px-2.5 py-1 text-white cursor-pointer"
        >
          Shuffle
        </button>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {cards.map((c) => {
          const shown = c.matched || flipped.includes(c.id);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => handleFlip(c.id)}
              className={`flex h-16 w-16 items-center justify-center rounded-xl border text-lg font-bold transition cursor-pointer ${
                c.matched
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                  : shown
                  ? 'border-[#0067c0] bg-[#0067c0] text-white'
                  : 'border-slate-300 bg-slate-200 hover:bg-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700'
              }`}
            >
              {shown ? c.val : '?'}
            </button>
          );
        })}
      </div>
      {done && <div className="text-xs font-semibold text-emerald-500">All pairs matched in {moves} moves!</div>}
    </div>
  );
};

export const GamesApp: React.FC = () => {
  const [active, setActive] = useState<GameId>('minesweeper');

  const tabs: Array<{ id: GameId; label: string }> = [
    { id: 'minesweeper', label: 'Minesweeper' },
    { id: 'snake', label: 'Snake' },
    { id: 'tictactoe', label: 'Tic-Tac-Toe' },
    { id: 'memory', label: 'Memory Match' },
  ];

  return (
    <div className="flex h-full flex-col bg-[#f7f9fc] text-slate-900 dark:bg-[#1c202a] dark:text-slate-100">
      <div className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-white/80 p-2 dark:border-slate-700/80 dark:bg-[#151821]">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActive(t.id)}
            className={`shrink-0 rounded-md px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
              active === t.id
                ? 'bg-[#0067c0] text-white'
                : 'text-slate-700 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-white/10'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="win-scroll flex flex-1 items-center justify-center overflow-auto p-6">
        {active === 'minesweeper' && <Minesweeper />}
        {active === 'snake' && <SnakeGame />}
        {active === 'tictactoe' && <TicTacToe />}
        {active === 'memory' && <MemoryMatch />}
      </div>
    </div>
  );
};
