import { useEffect, useRef, useState } from 'react';
import type { FC, ChangeEvent } from 'react';
import {
  Disc3,
  ExternalLink,
  Pause,
  Play,
  Repeat,
  Upload,
  Volume2,
  VolumeX,
  Flower2,
} from 'lucide-react';
import {
  SementaraSynth,
  SEMENTARA_DURATION_SECONDS,
  formatTrackTime,
} from '../utils/musicEngine';

interface MusicBarProps {
  petalsEnabled: boolean;
  onTogglePetals: () => void;
}

export const MusicBar: FC<MusicBarProps> = ({ petalsEnabled, onTogglePetals }) => {
  const synthRef = useRef<SementaraSynth | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(SEMENTARA_DURATION_SECONDS);
  const [loop, setLoop] = useState(true);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.6);
  const [customAudioUrl, setCustomAudioUrl] = useState<string | null>(null);
  const [customTrackLabel, setCustomTrackLabel] = useState<string | null>(null);

  useEffect(() => {
    const synth = new SementaraSynth({
      onProgress: (sec) => setElapsed(sec),
      onEnded: () => setIsPlaying(false),
    });
    synth.setVolume(volume);
    synth.setLoop(loop);
    synthRef.current = synth;

    return () => {
      synth.destroy();
      synthRef.current = null;
    };
  }, []);

  useEffect(() => {
    synthRef.current?.setLoop(loop);
    if (audioRef.current) {
      audioRef.current.loop = loop;
    }
  }, [loop]);

  useEffect(() => {
    const effectiveVol = muted ? 0 : volume;
    synthRef.current?.setVolume(effectiveVol);
    if (audioRef.current) {
      audioRef.current.volume = effectiveVol;
    }
  }, [muted, volume]);

  useEffect(() => {
    return () => {
      if (customAudioUrl) {
        URL.revokeObjectURL(customAudioUrl);
      }
    };
  }, [customAudioUrl]);

  const togglePlay = async () => {
    if (customAudioUrl && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        try {
          await audioRef.current.play();
          setIsPlaying(true);
        } catch {
          setIsPlaying(false);
        }
      }
      return;
    }

    if (!synthRef.current) return;
    if (isPlaying) {
      synthRef.current.pause();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      await synthRef.current.play();
    }
  };

  const handleSeek = (e: ChangeEvent<HTMLInputElement>) => {
    const nextSec = Number(e.target.value);
    setElapsed(nextSec);
    if (customAudioUrl && audioRef.current) {
      audioRef.current.currentTime = nextSec;
    } else {
      synthRef.current?.seek(nextSec);
    }
  };

  const handleAudioUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    synthRef.current?.pause();
    if (customAudioUrl) {
      URL.revokeObjectURL(customAudioUrl);
    }

    const nextUrl = URL.createObjectURL(file);
    setCustomAudioUrl(nextUrl);
    setCustomTrackLabel(file.name.replace(/\.[^/.]+$/, ''));
    setElapsed(0);
    setIsPlaying(false);
    e.target.value = '';
  };

  const TIKTOK_SOUND_URL = 'https://vt.tiktok.com/ZS9aCm7vwdK9J-g0vsW/';

  const displaySubtitle = customTrackLabel
    ? `Audio pilihan · ${customTrackLabel}`
    : 'Instrumental lembut · suara asli - Artvy';

  return (
    <aside
      aria-label="Pemutar musik Sementara"
      className="fixed right-0 bottom-0 left-0 z-40 border-t border-blush-border bg-white/95 backdrop-blur-md"
    >
      {customAudioUrl && (
        <audio
          ref={audioRef}
          src={customAudioUrl}
          loop={loop}
          onLoadedMetadata={(ev) => {
            const audioEl = ev.currentTarget;
            if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
              setDuration(audioEl.duration);
            }
          }}
          onTimeUpdate={(ev) => setElapsed(ev.currentTarget.currentTime)}
          onEnded={() => {
            if (!loop) setIsPlaying(false);
          }}
        />
      )}

      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:h-16 sm:gap-5 sm:px-6 lg:px-8">
        {/* Track Identity + Rotating Disc */}
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blush-soft text-rose-accent sm:h-10 sm:w-10">
            <Disc3
              size={22}
              className={isPlaying ? 'animate-disc-spin' : 'animate-disc-paused'}
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-display truncate text-sm font-semibold text-rose-ink sm:text-base">
                Sementara
              </span>
              {isPlaying && (
                <span aria-hidden="true" className="hidden h-3 items-end gap-0.5 sm:flex">
                  <span className="animate-eq-1 h-3 w-0.5 bg-rose-accent" />
                  <span className="animate-eq-2 h-3 w-0.5 bg-rose-accent" />
                  <span className="animate-eq-3 h-3 w-0.5 bg-rose-accent" />
                </span>
              )}
            </div>
            <p className="hidden truncate text-xs text-rose-muted sm:flex sm:items-center sm:gap-1.5">
              <span className="truncate">{displaySubtitle}</span>
              <span aria-hidden="true">·</span>
              <a
                href={TIKTOK_SOUND_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1 font-medium text-rose-accent hover:text-rose-accent-hover hover:underline"
              >
                TikTok
                <ExternalLink size={11} />
              </a>
            </p>
          </div>
        </div>

        {/* Center Scrubber */}
        <div className="hidden max-w-md flex-1 items-center gap-3 md:flex">
          <span className="w-9 text-right text-xs text-rose-muted tabular-nums">
            {formatTrackTime(elapsed)}
          </span>
          <input
            type="range"
            min={0}
            max={Math.max(1, Math.floor(duration))}
            step={1}
            value={Math.min(Math.floor(elapsed), Math.max(1, Math.floor(duration)))}
            onChange={handleSeek}
            aria-label="Posisi lagu Sementara"
            className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-blush-border accent-rose-accent"
          />
          <span className="w-9 text-xs text-rose-muted tabular-nums">
            {formatTrackTime(duration)}
          </span>
        </div>

        {/* Right Controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Jeda lagu Sementara' : 'Putar lagu Sementara'}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-rose-accent text-white transition-colors hover:bg-rose-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-accent"
          >
            {isPlaying ? <Pause size={17} /> : <Play size={17} className="translate-x-[1px]" />}
          </button>

          <button
            type="button"
            onClick={() => setLoop((prev) => !prev)}
            aria-label={loop ? 'Nonaktifkan ulang otomatis' : 'Aktifkan ulang otomatis'}
            aria-pressed={loop}
            className={`hidden h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors sm:flex ${
              loop
                ? 'bg-blush-soft text-rose-accent'
                : 'text-rose-muted hover:bg-blush-soft hover:text-rose-ink'
            }`}
          >
            <Repeat size={15} />
          </button>

          <button
            type="button"
            onClick={() => setMuted((prev) => !prev)}
            aria-label={muted ? 'Nyalakan suara' : 'Bisukan suara'}
            aria-pressed={muted}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-rose-muted transition-colors hover:bg-blush-soft hover:text-rose-ink"
          >
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>

          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={muted ? 0 : volume}
            onChange={(e) => {
              const v = Number(e.target.value);
              setVolume(v);
              if (v > 0 && muted) setMuted(false);
            }}
            aria-label="Volume musik"
            className="hidden h-1 w-16 cursor-pointer appearance-none rounded-full bg-blush-border accent-rose-accent lg:block"
          />

          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            onChange={handleAudioUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            aria-label="Unggah file audio lagu Sementara"
            title="Pilih file MP3 Sementara dari perangkatmu"
            className="flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-blush-border px-3 text-xs font-medium text-rose-muted transition-colors hover:border-rose-accent hover:text-rose-accent whitespace-nowrap shrink-0"
          >
            <Upload size={13} />
            <span className="hidden sm:inline">Ganti Audio</span>
          </button>

          <button
            type="button"
            onClick={onTogglePetals}
            aria-label={petalsEnabled ? 'Sembunyikan kelopak jatuh' : 'Tampilkan kelopak jatuh'}
            aria-pressed={petalsEnabled}
            title={petalsEnabled ? 'Animasi kelopak aktif' : 'Animasi kelopak nonaktif'}
            className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors ${
              petalsEnabled
                ? 'bg-blush-soft text-rose-accent'
                : 'text-rose-muted hover:bg-blush-soft hover:text-rose-ink'
            }`}
          >
            <Flower2 size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
};
