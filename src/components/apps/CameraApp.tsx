import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Download,
  Flashlight,
  RefreshCw,
  Square,
  Video,
} from 'lucide-react';
import { FileItem } from '../../types';

interface CameraAppProps {
  onSaveMedia: (item: FileItem) => void;
}

export const CameraApp: React.FC<CameraAppProps> = ({ onSaveMedia }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const [mode, setMode] = useState<'photo' | 'video'>('photo');
  const [facing, setFacing] = useState<'user' | 'environment'>('user');
  const [hasCamera, setHasCamera] = useState<boolean | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [torchOn, setTorchOn] = useState(false);
  const [recording, setRecording] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [flashAnim, setFlashAnim] = useState(false);

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    let active = true;
    const startCamera = async () => {
      stopStream();
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        if (active) {
          setHasCamera(false);
          setErrorMsg('Camera API is not available in this browser.');
        }
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: facing },
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
        setHasCamera(true);
        setErrorMsg(null);
      } catch {
        if (active) {
          setHasCamera(false);
          setErrorMsg('Camera access not granted or no device camera detected.');
        }
      }
    };
    startCamera();
    return () => {
      active = false;
      stopStream();
    };
  }, [facing]);

  const toggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;
    try {
      const next = !torchOn;
      await track.applyConstraints({ advanced: [{ torch: next } as MediaTrackConstraintSet] });
      setTorchOn(next);
    } catch {
      setErrorMsg('Hardware torch is unavailable on this camera.');
    }
  };

  const capturePhoto = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (hasCamera && videoRef.current && videoRef.current.videoWidth > 0) {
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      if (facing === 'user') {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(videoRef.current, 0, 0);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    } else {
      canvas.width = 960;
      canvas.height = 540;
      const g = ctx.createLinearGradient(0, 0, 960, 540);
      g.addColorStop(0, '#0f172a');
      g.addColorStop(1, '#1d4ed8');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 960, 540);
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`Snapshot · ${new Date().toLocaleTimeString()}`, 480, 270);
    }

    const url = canvas.toDataURL('image/jpeg', 0.9);
    const filename = `Photo_${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}.jpg`;
    onSaveMedia({
      id: `cam-${Date.now()}`,
      name: filename,
      kind: 'image',
      folder: 'pictures',
      sizeLabel: '1.1 MB',
      modified: 'Just now',
      url,
      mimeType: 'image/jpeg',
    });
    setLastSaved(url);
    setFlashAnim(true);
    window.setTimeout(() => setFlashAnim(false), 180);
  };

  const toggleRecording = () => {
    if (!recording) {
      if (!streamRef.current || typeof MediaRecorder === 'undefined') {
        setErrorMsg('Video recording requires active camera access.');
        return;
      }
      chunksRef.current = [];
      try {
        const rec = new MediaRecorder(streamRef.current);
        rec.ondataavailable = (ev) => {
          if (ev.data.size > 0) chunksRef.current.push(ev.data);
        };
        rec.onstop = () => {
          const blob = new Blob(chunksRef.current, { type: 'video/webm' });
          const url = URL.createObjectURL(blob);
          const filename = `Video_${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}.webm`;
          onSaveMedia({
            id: `vid-${Date.now()}`,
            name: filename,
            kind: 'video',
            folder: 'videos',
            sizeLabel: `${Math.max(1, Math.round(blob.size / 1024))} KB`,
            modified: 'Just now',
            url,
            mimeType: 'video/webm',
          });
          setLastSaved(url);
        };
        recorderRef.current = rec;
        rec.start();
        setRecording(true);
      } catch {
        setErrorMsg('Could not start video recorder on this browser.');
      }
    } else {
      recorderRef.current?.stop();
      setRecording(false);
    }
  };

  return (
    <div className="flex h-full flex-col bg-slate-950 text-white">
      <canvas ref={canvasRef} className="hidden" />

      {/* Viewfinder */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-black">
        {hasCamera ? (
          <video
            ref={videoRef}
            muted
            playsInline
            className={`h-full w-full object-cover ${facing === 'user' ? 'scale-x-[-1]' : ''}`}
          />
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 p-6 text-center">
            <Camera className="h-12 w-12 text-slate-500" />
            <p className="max-w-sm text-sm text-slate-300">
              {errorMsg || 'Connecting to camera…'}
            </p>
            <p className="text-xs text-slate-500">
              You can still press the shutter button to save a sample snapshot into File Explorer &gt; Pictures.
            </p>
          </div>
        )}

        {flashAnim && <div className="pointer-events-none absolute inset-0 bg-white/80" />}

        {recording && (
          <div className="absolute left-4 top-4 rounded-md bg-rose-600 px-2.5 py-1 text-xs font-medium">
            Recording
          </div>
        )}

        {lastSaved && !recording && (
          <div className="absolute right-4 top-4 flex items-center gap-2 rounded-lg bg-slate-900/80 px-3 py-1.5 text-xs backdrop-blur-md">
            <Check className="h-3.5 w-3.5 text-emerald-400" />
            <span>Saved to File Explorer</span>
            <a
              href={lastSaved}
              download="lopez-capture"
              className="text-[#60cdff] hover:underline inline-flex items-center gap-1"
            >
              <Download className="h-3 w-3" />
            </a>
          </div>
        )}
      </div>

      {/* Controls Bar */}
      <div className="flex items-center justify-between border-t border-white/10 bg-slate-900 px-6 py-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('photo')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
              mode === 'photo' ? 'bg-white text-slate-950' : 'text-slate-300 hover:bg-white/10'
            }`}
          >
            Photo
          </button>
          <button
            type="button"
            onClick={() => setMode('video')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
              mode === 'video' ? 'bg-white text-slate-950' : 'text-slate-300 hover:bg-white/10'
            }`}
          >
            Video
          </button>
        </div>

        {mode === 'photo' ? (
          <button
            type="button"
            onClick={capturePhoto}
            aria-label="Take photo"
            className="flex h-14 w-14 items-center justify-center rounded-full border-4 border-white bg-white/20 transition active:scale-95 hover:bg-white/35 cursor-pointer"
          >
            <Camera className="h-6 w-6 text-white" />
          </button>
        ) : (
          <button
            type="button"
            onClick={toggleRecording}
            aria-label={recording ? 'Stop recording' : 'Start recording'}
            className={`flex h-14 w-14 items-center justify-center rounded-full border-4 border-white transition active:scale-95 cursor-pointer ${
              recording ? 'bg-rose-600' : 'bg-rose-600/80 hover:bg-rose-600'
            }`}
          >
            {recording ? <Square className="h-5 w-5 fill-white" /> : <Video className="h-6 w-6" />}
          </button>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTorch}
            aria-label="Toggle torch"
            className={`flex h-10 w-10 items-center justify-center rounded-full cursor-pointer ${
              torchOn ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <Flashlight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setFacing((f) => (f === 'user' ? 'environment' : 'user'))}
            aria-label="Switch camera"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
