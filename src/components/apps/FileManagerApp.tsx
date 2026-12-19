import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  FileText,
  Film,
  Folder,
  FolderPlus,
  Grid,
  Home,
  Image as ImageIcon,
  List,
  Music,
  Pause,
  Play,
  RotateCw,
  Search,
  SkipBack,
  SkipForward,
  Trash2,
  Upload,
  Volume2,
  Wallpaper,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { SYNTH_TRACKS } from '../../constants';
import { FileCategory, FileItem } from '../../types';

interface FileManagerAppProps {
  files: FileItem[];
  initialCategory?: FileCategory;
  volume: number;
  isMusicPlaying: boolean;
  playingTrackIndex: number;
  onSelectSynthTrack: (index: number) => void;
  onToggleSynthPlay: () => void;
  onAddFiles: (newFiles: FileItem[]) => void;
  onDeleteFile: (id: string) => void;
  onSetWallpaper: (url: string) => void;
}

const SIDEBAR_ITEMS: Array<{ id: FileCategory; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'desktop', label: 'Desktop', icon: Folder },
  { id: 'pictures', label: 'Pictures', icon: ImageIcon },
  { id: 'music', label: 'Music', icon: Music },
  { id: 'videos', label: 'Videos', icon: Film },
  { id: 'documents', label: 'Documents', icon: FileText },
];

const DemoVideoCanvas: React.FC<{ playing: boolean }> = ({ playing }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let t = 0;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, `hsl(${210 + Math.sin(t * 0.4) * 18}, 68%, 14%)`);
      grad.addColorStop(0.55, `hsl(${222 + Math.cos(t * 0.3) * 16}, 72%, 22%)`);
      grad.addColorStop(1, `hsl(${200 + Math.sin(t * 0.25) * 14}, 60%, 10%)`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        const baseY = h * (0.48 + i * 0.08);
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 16) {
          const y =
            baseY +
            Math.sin(x * 0.008 + t * (0.8 + i * 0.22) + i) * (24 + i * 8) +
            Math.cos(x * 0.004 - t * 0.5) * 14;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fillStyle = `rgba(96, 197, 255, ${0.09 + i * 0.045})`;
        ctx.fill();
      }

      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Horizon Motion Preview', w / 2, h / 2 - 8);
      ctx.fillStyle = 'rgba(226,232,240,0.72)';
      ctx.font = '400 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Upload your own MP4 or WebM video from the toolbar to play it here.', w / 2, h / 2 + 18);

      if (playing) {
        t += 0.025;
      }
      raf = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  return <canvas ref={canvasRef} width={760} height={420} className="w-full h-full object-cover rounded-lg" />;
};

export const FileManagerApp: React.FC<FileManagerAppProps> = ({
  files,
  initialCategory = 'home',
  volume,
  isMusicPlaying,
  playingTrackIndex,
  onSelectSynthTrack,
  onToggleSynthPlay,
  onAddFiles,
  onDeleteFile,
  onSetWallpaper,
}) => {
  const [category, setCategory] = useState<FileCategory>(initialCategory);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');
  const [previewItem, setPreviewItem] = useState<FileItem | null>(null);
  const [imageZoom, setImageZoom] = useState(1);
  const [imageRotate, setImageRotate] = useState(0);
  const [demoVideoPlaying, setDemoVideoPlaying] = useState(true);
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [folderName, setFolderName] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (audioElRef.current) {
      audioElRef.current.volume = Math.max(0, Math.min(1, volume / 100));
    }
  }, [volume]);

  const visibleFiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return files.filter((f) => {
      const catMatch = category === 'home' ? true : f.folder === category;
      const qMatch = !q || f.name.toLowerCase().includes(q) || f.kind.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [files, category, search]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files;
    if (!list || list.length === 0) return;
    const added: FileItem[] = [];
    Array.from(list).forEach((file) => {
      const url = URL.createObjectURL(file);
      let kind: FileItem['kind'] = 'document';
      let folder: FileItem['folder'] = category === 'home' ? 'documents' : category;
      if (file.type.startsWith('image/')) {
        kind = 'image';
        folder = 'pictures';
      } else if (file.type.startsWith('audio/')) {
        kind = 'audio';
        folder = 'music';
      } else if (file.type.startsWith('video/')) {
        kind = 'video';
        folder = 'videos';
      }
      added.push({
        id: `up-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        kind,
        folder,
        sizeLabel: file.size > 1024 * 1024 ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(file.size / 1024))} KB`,
        modified: 'Just now',
        url,
        mimeType: file.type,
      });
    });
    onAddFiles(added);
    e.target.value = '';
  };

  const handleCreateFolder = (e: React.FormEvent) => {
    e.preventDefault();
    const name = folderName.trim();
    if (!name) return;
    onAddFiles([
      {
        id: `fld-${Date.now()}`,
        name,
        kind: 'folder',
        folder: category === 'home' ? 'documents' : category,
        sizeLabel: 'Folder',
        modified: 'Just now',
      },
    ]);
    setFolderName('');
    setCreatingFolder(false);
  };

  const openFile = (item: FileItem) => {
    if (item.kind === 'folder') return;
    setImageZoom(1);
    setImageRotate(0);
    setDemoVideoPlaying(true);
    setPreviewItem(item);
    if (item.kind === 'audio' && typeof item.synthTrackIndex === 'number') {
      onSelectSynthTrack(item.synthTrackIndex);
    }
  };

  const renderIcon = (item: FileItem, lg = false) => {
    const cls = lg ? 'h-9 w-9' : 'h-5 w-5';
    switch (item.kind) {
      case 'folder':
        return <Folder className={`${cls} text-amber-500`} />;
      case 'image':
        return <ImageIcon className={`${cls} text-sky-500`} />;
      case 'audio':
        return <Music className={`${cls} text-rose-500`} />;
      case 'video':
        return <Film className={`${cls} text-indigo-500`} />;
      default:
        return <FileText className={`${cls} text-slate-500 dark:text-slate-400`} />;
    }
  };

  return (
    <div className="flex h-full flex-col bg-[#f7f9fc] text-slate-900 dark:bg-[#1c202a] dark:text-slate-100">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white/80 px-3 py-2 dark:border-slate-700/80 dark:bg-[#161922]">
        <div className="flex items-center gap-1.5">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,audio/*,video/*,.txt,.pdf,.md"
            onChange={handleUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0067c0] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#005fb8] cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Add Media</span>
          </button>
          <button
            type="button"
            onClick={() => setCreatingFolder(true)}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
          >
            <FolderPlus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">New Folder</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search files"
              className="w-36 sm:w-48 rounded-md border border-slate-300 bg-white py-1 pl-8 pr-2.5 text-xs outline-none focus:border-[#0067c0] dark:border-slate-700 dark:bg-slate-900"
            />
          </div>
          <div className="flex rounded-md border border-slate-300 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`rounded p-1 cursor-pointer ${
                viewMode === 'grid' ? 'bg-slate-200 dark:bg-slate-700' : ''
              }`}
            >
              <Grid className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`rounded p-1 cursor-pointer ${
                viewMode === 'list' ? 'bg-slate-200 dark:bg-slate-700' : ''
              }`}
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Split */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Sidebar */}
        <nav className="hidden sm:flex w-44 shrink-0 flex-col gap-0.5 border-r border-slate-200 bg-slate-50/70 p-2 dark:border-slate-700/80 dark:bg-[#171a23]">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = category === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setCategory(item.id)}
                className={`flex items-center gap-2.5 rounded-md px-2.5 py-2 text-xs font-medium transition cursor-pointer ${
                  active
                    ? 'bg-[#0067c0]/12 text-[#0067c0] dark:bg-[#60cdff]/15 dark:text-[#60cdff]'
                    : 'text-slate-700 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-white/6'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Mobile Folder Tabs */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <div className="flex sm:hidden gap-1 overflow-x-auto border-b border-slate-200 bg-slate-50 px-2 py-1.5 dark:border-slate-700 dark:bg-[#171a23]">
            {SIDEBAR_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setCategory(item.id)}
                className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                  category === item.id
                    ? 'bg-[#0067c0] text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {creatingFolder && (
            <form
              onSubmit={handleCreateFolder}
              className="flex items-center gap-2 border-b border-slate-200 bg-blue-50/60 px-4 py-2 dark:border-slate-700 dark:bg-slate-800/60"
            >
              <input
                type="text"
                autoFocus
                value={folderName}
                onChange={(e) => setFolderName(e.target.value)}
                placeholder="Folder name"
                className="flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs outline-none focus:border-[#0067c0] dark:border-slate-600 dark:bg-slate-900"
              />
              <button
                type="submit"
                className="rounded-md bg-[#0067c0] px-3 py-1 text-xs font-medium text-white cursor-pointer"
              >
                Create
              </button>
              <button
                type="button"
                onClick={() => setCreatingFolder(false)}
                className="rounded-md px-2 py-1 text-xs text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
            </form>
          )}

          {/* File Content */}
          <div className="win-scroll flex-1 overflow-y-auto p-4">
            {viewMode === 'grid' ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {visibleFiles.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => openFile(item)}
                    className="group relative flex flex-col overflow-hidden rounded-lg border border-slate-200/80 bg-white p-2.5 transition hover:border-[#0067c0]/60 hover:shadow-sm dark:border-slate-700/70 dark:bg-[#222734] dark:hover:border-[#60cdff]/50 cursor-pointer"
                  >
                    <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-md bg-slate-100 dark:bg-slate-800">
                      {item.kind === 'image' && item.url ? (
                        <img
                          src={item.url}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        renderIcon(item, true)
                      )}
                    </div>
                    <div className="mt-2 min-w-0">
                      <div className="truncate text-xs font-medium text-slate-900 dark:text-slate-100">
                        {item.name}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {item.sizeLabel} · {item.modified}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteFile(item.id);
                      }}
                      aria-label={`Delete ${item.name}`}
                      className="absolute right-2 top-2 rounded-md bg-black/55 p-1 text-white opacity-0 transition group-hover:opacity-100 hover:bg-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white dark:divide-slate-700/80 dark:border-slate-700/80 dark:bg-[#222734]">
                {visibleFiles.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => openFile(item)}
                    className="flex items-center justify-between gap-3 px-3 py-2.5 text-xs transition hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {renderIcon(item)}
                      <span className="truncate font-medium">{item.name}</span>
                    </div>
                    <div className="flex shrink-0 items-center gap-4 text-slate-500 dark:text-slate-400 tabular-nums">
                      <span className="hidden sm:inline">{item.modified}</span>
                      <span>{item.sizeLabel}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteFile(item.id);
                        }}
                        aria-label={`Delete ${item.name}`}
                        className="rounded p-1 hover:bg-rose-100 hover:text-rose-600 dark:hover:bg-rose-500/20 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {visibleFiles.length === 0 && (
              <div className="py-16 text-center text-sm text-slate-500 dark:text-slate-400">
                No files in this folder yet. Click <strong>Add Media</strong> to upload photos, music, or videos.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Persistent Music Mini-Bar */}
      <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-white/90 px-4 py-2 text-xs dark:border-slate-700/80 dark:bg-[#151821]">
        <div className="flex min-w-0 items-center gap-2.5">
          <Music className="h-4 w-4 shrink-0 text-rose-500" />
          <div className="min-w-0">
            <div className="truncate font-medium">
              {SYNTH_TRACKS[playingTrackIndex]?.title ?? 'Morning Horizon'}
            </div>
            <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
              {SYNTH_TRACKS[playingTrackIndex]?.artist ?? 'Lopez Ambient'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onSelectSynthTrack((playingTrackIndex + SYNTH_TRACKS.length - 1) % SYNTH_TRACKS.length)}
            aria-label="Previous track"
            className="rounded-md p-1.5 hover:bg-slate-200/70 dark:hover:bg-white/10 cursor-pointer"
          >
            <SkipBack className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onToggleSynthPlay}
            aria-label={isMusicPlaying ? 'Pause' : 'Play'}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0067c0] text-white hover:bg-[#005fb8] cursor-pointer"
          >
            {isMusicPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 ml-0.5" />}
          </button>
          <button
            type="button"
            onClick={() => onSelectSynthTrack((playingTrackIndex + 1) % SYNTH_TRACKS.length)}
            aria-label="Next track"
            className="rounded-md p-1.5 hover:bg-slate-200/70 dark:hover:bg-white/10 cursor-pointer"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="hidden sm:flex items-center gap-1.5 text-slate-500 dark:text-slate-400 tabular-nums">
          <Volume2 className="h-3.5 w-3.5" />
          <span>{volume}%</span>
        </div>
      </div>

      {/* Media Viewer Overlay */}
      {previewItem && (
        <div className="absolute inset-0 z-30 flex flex-col bg-slate-950/92 text-white backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
            <span className="truncate text-sm font-medium">{previewItem.name}</span>
            <div className="flex items-center gap-1.5">
              {previewItem.kind === 'image' && previewItem.url && (
                <>
                  <button
                    type="button"
                    onClick={() => setImageZoom((z) => Math.min(3, z + 0.25))}
                    aria-label="Zoom in"
                    className="rounded-md p-1.5 hover:bg-white/10 cursor-pointer"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageZoom((z) => Math.max(0.5, z - 0.25))}
                    aria-label="Zoom out"
                    className="rounded-md p-1.5 hover:bg-white/10 cursor-pointer"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageRotate((r) => (r + 90) % 360)}
                    aria-label="Rotate"
                    className="rounded-md p-1.5 hover:bg-white/10 cursor-pointer"
                  >
                    <RotateCw className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetWallpaper(previewItem.url!)}
                    className="inline-flex items-center gap-1 rounded-md bg-[#0067c0] px-2.5 py-1 text-xs font-medium hover:bg-[#0078d4] cursor-pointer"
                  >
                    <Wallpaper className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Set Wallpaper</span>
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                aria-label="Close viewer"
                className="rounded-md p-1.5 hover:bg-white/15 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-1 items-center justify-center overflow-auto p-6">
            {previewItem.kind === 'image' && previewItem.url && (
              <img
                src={previewItem.url}
                alt={previewItem.name}
                referrerPolicy="no-referrer"
                style={{ transform: `scale(${imageZoom}) rotate(${imageRotate}deg)` }}
                className="max-h-full max-w-full rounded-lg object-contain transition-transform duration-150"
              />
            )}

            {previewItem.kind === 'video' && (
              <div className="flex w-full max-w-3xl flex-col items-center gap-3">
                {previewItem.url ? (
                  <video
                    src={previewItem.url}
                    controls
                    autoPlay
                    className="max-h-[65vh] w-full rounded-lg bg-black"
                  />
                ) : (
                  <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-white/10">
                    <DemoVideoCanvas playing={demoVideoPlaying} />
                    <button
                      type="button"
                      onClick={() => setDemoVideoPlaying((p) => !p)}
                      className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-md bg-black/60 px-3 py-1.5 text-xs font-medium text-white hover:bg-black/80 cursor-pointer"
                    >
                      {demoVideoPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                      <span>{demoVideoPlaying ? 'Pause' : 'Play'}</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {previewItem.kind === 'audio' && (
              <div className="w-full max-w-md rounded-xl border border-white/10 bg-slate-900 p-6 text-center">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-rose-600/20 text-rose-400">
                  <Music className="h-10 w-10" />
                </div>
                <h3 className="mt-4 text-base font-semibold">{previewItem.name}</h3>
                <p className="mt-1 text-xs text-slate-400">
                  {previewItem.url ? 'Local audio file' : 'Built-in ambient audio track'}
                </p>
                {previewItem.url ? (
                  <audio ref={audioElRef} src={previewItem.url} controls autoPlay className="mt-5 w-full" />
                ) : (
                  <button
                    type="button"
                    onClick={onToggleSynthPlay}
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-rose-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-rose-500 cursor-pointer"
                  >
                    {isMusicPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    <span>{isMusicPlaying ? 'Pause Track' : 'Play Track'}</span>
                  </button>
                )}
              </div>
            )}

            {previewItem.kind === 'document' && (
              <div className="win-scroll max-h-full w-full max-w-2xl overflow-y-auto rounded-xl border border-white/10 bg-slate-900 p-6 text-sm leading-relaxed whitespace-pre-wrap text-slate-200">
                {previewItem.textContent || 'Preview unavailable for this binary document. Open it locally to inspect.'}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
