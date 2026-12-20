import { useEffect, useState } from 'react';
import type { FC } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Heart } from 'lucide-react';
import type { CoupleProfile, MemoryPhoto, PageKey, RomanticNote } from '../types';
import {
  calculateElapsed,
  calculateNextAnniversary,
  formatIndonesianDate,
  formatNumberId,
} from '../utils/loveTime';
import { MemoryImage } from './MemoryImage';

interface HomeViewProps {
  profile: CoupleProfile;
  memories: MemoryPhoto[];
  notes: RomanticNote[];
  now: Date;
  onNavigate: (page: PageKey) => void;
  onOpenMemory: (memoryId: string) => void;
  onWriteMessage: () => void;
}

function getHeroObjectPosition(memoryId: string): string {
  if (memoryId === 'mem-beach-full') return 'object-[50%_70%]';
  if (memoryId === 'mem-cliff-selfie') return 'object-[50%_22%]';
  if (memoryId === 'mem-cozy-home') return 'object-[50%_30%]';
  return 'object-[50%_24%]';
}

export const HomeView: FC<HomeViewProps> = ({
  profile,
  memories,
  notes,
  now,
  onNavigate,
  onOpenMemory,
  onWriteMessage,
}) => {
  const elapsed = calculateElapsed(profile.anniversaryDate, now);
  const nextAnniv = calculateNextAnniversary(profile.anniversaryDate, now);

  const spotlightList = memories.filter((m) => m.favorite).length > 0
    ? memories.filter((m) => m.favorite)
    : memories;
  const [heroIndex, setHeroIndex] = useState(0);
  const [isHeroPaused, setIsHeroPaused] = useState(false);

  const safeHeroIndex = spotlightList.length > 0 ? heroIndex % spotlightList.length : 0;
  const heroMemory = spotlightList[safeHeroIndex];

  useEffect(() => {
    if (spotlightList.length <= 1 || isHeroPaused) return;
    const timer = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % spotlightList.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [spotlightList.length, isHeroPaused]);

  const handleStepHero = (dir: 'prev' | 'next') => {
    if (spotlightList.length <= 1) return;
    setHeroIndex((prev) =>
      dir === 'next'
        ? (prev + 1) % spotlightList.length
        : (prev - 1 + spotlightList.length) % spotlightList.length
    );
  };

  const featuredMemories = memories.slice(1, 4);
  const latestNote = notes.find((n) => n.pinned) ?? notes[0];
  const totalMonthsElapsed = elapsed.years * 12 + elapsed.months;

  return (
    <div className="animate-view-enter">
      {/* Split-Screen Editorial Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-8 pb-10 sm:px-6 sm:pt-12 sm:pb-14 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Typographic Column */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="mb-4 text-xs font-medium tracking-wide text-rose-accent sm:text-sm">
              Sejak {formatIndonesianDate(profile.anniversaryDate)}
              <span aria-hidden="true" className="mx-2 text-petal-deep">·</span>
              {profile.partnerOne} &amp; {profile.partnerTwo}
            </p>

            <h1 className="font-display text-balance text-4xl leading-[1.08] font-normal tracking-tight text-rose-ink sm:text-5xl lg:text-[3.5rem]">
              Ruang kecil untuk semua{' '}
              <em className="text-rose-accent italic">cerita kita</em> berdua.
            </h1>

            <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-rose-muted sm:text-[1.05rem]">
              {profile.heroSubtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('kenangan')}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-rose-accent px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-rose-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-accent whitespace-nowrap shrink-0"
              >
                Jelajahi Kenangan
                <ArrowRight size={16} />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('catatan')}
                className="cursor-pointer border-b border-blush-border py-2 text-sm font-medium text-rose-ink transition-colors hover:border-rose-accent hover:text-rose-accent whitespace-nowrap shrink-0"
              >
                Buka Buku Catatan
              </button>
            </div>

            <p className="mt-7 text-xs text-rose-muted">
              Putar lagu <span className="font-medium text-rose-ink">Sementara</span> di bilah musik bawah untuk menemani setiap halaman.
            </p>
          </div>

          {/* Right Matching-Height Romantic Memory Spotlight */}
          <div
            className="relative lg:col-span-6"
            onMouseEnter={() => setIsHeroPaused(true)}
            onMouseLeave={() => setIsHeroPaused(false)}
          >
            {heroMemory && (
              <div className="group relative aspect-[4/4.3] w-full overflow-hidden rounded-2xl bg-blush-soft sm:aspect-[4/3] lg:h-full lg:min-h-[470px]">
                {/* Cross-fade layered images with gentle Ken Burns drift */}
                {spotlightList.map((mem, idx) => {
                  const isActive = idx === safeHeroIndex;
                  return (
                    <button
                      key={mem.id}
                      type="button"
                      onClick={() => onOpenMemory(mem.id)}
                      aria-label={`Buka foto ${mem.title}`}
                      aria-hidden={!isActive}
                      tabIndex={isActive ? 0 : -1}
                      className={`absolute inset-0 block h-full w-full cursor-pointer text-left transition-opacity duration-1000 ease-in-out ${
                        isActive ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0'
                      }`}
                    >
                      <MemoryImage
                        src={mem.src}
                        alt={mem.title}
                        objectPositionClass={getHeroObjectPosition(mem.id)}
                        className={`h-full w-full object-cover ${
                          isActive ? 'animate-ken-burns' : ''
                        }`}
                      />
                    </button>
                  );
                })}

                {/* Prev/Next controls on spotlight */}
                {spotlightList.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleStepHero('prev')}
                      aria-label="Kenangan sebelumnya"
                      className="absolute top-1/2 left-3 z-20 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/85 text-rose-ink opacity-90 shadow-sm backdrop-blur-sm transition-all hover:scale-105 hover:bg-white sm:opacity-0 sm:group-hover:opacity-100"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStepHero('next')}
                      aria-label="Kenangan berikutnya"
                      className="absolute top-1/2 right-3 z-20 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/85 text-rose-ink opacity-90 shadow-sm backdrop-blur-sm transition-all hover:scale-105 hover:bg-white sm:opacity-0 sm:group-hover:opacity-100"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </>
                )}

                {/* Bottom scrim with animated caption & slide dots */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-4 bg-gradient-to-t from-[#261119]/82 via-[#261119]/32 to-transparent p-5 pt-16 sm:p-6">
                  <div key={heroMemory.id} className="animate-caption-rise min-w-0">
                    <p className="font-display truncate text-lg font-normal text-white sm:text-xl">
                      {heroMemory.title}
                    </p>
                    <p className="mt-1 text-xs text-white/85">
                      {heroMemory.location}
                      <span aria-hidden="true" className="mx-2">·</span>
                      {formatIndonesianDate(heroMemory.date)}
                    </p>
                  </div>

                  {spotlightList.length > 1 && (
                    <div
                      className="pointer-events-auto flex shrink-0 items-center gap-1.5 pb-1"
                      role="tablist"
                      aria-label="Pilih foto sorotan"
                    >
                      {spotlightList.map((mem, idx) => (
                        <button
                          key={mem.id}
                          type="button"
                          role="tab"
                          aria-selected={idx === safeHeroIndex}
                          aria-label={`Tampilkan ${mem.title}`}
                          onClick={() => setHeroIndex(idx)}
                          className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${
                            idx === safeHeroIndex
                              ? 'w-6 bg-white'
                              : 'w-1.5 bg-white/50 hover:bg-white/80'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Full-Width Elapsed Summary Strip below hero split */}
        <div className="mt-10 grid grid-cols-2 gap-6 border-y border-blush-border py-6 sm:mt-14 sm:grid-cols-4 sm:gap-8">
          <div>
            <p className="font-display text-3xl text-rose-ink tabular-nums sm:text-4xl">
              {elapsed.isFuture ? '0' : formatNumberId(elapsed.totalDays)}
            </p>
            <p className="mt-1 text-xs text-rose-muted sm:text-sm">
              Total hari bersama
            </p>
          </div>

          <div>
            <p className="font-display text-3xl text-rose-ink tabular-nums sm:text-4xl">
              {elapsed.isFuture ? '0' : formatNumberId(totalMonthsElapsed)}
            </p>
            <p className="mt-1 text-xs text-rose-muted sm:text-sm">
              Bulan terlewati
            </p>
          </div>

          <div>
            <p className="font-display text-3xl text-rose-ink tabular-nums sm:text-4xl">
              {formatNumberId(nextAnniv.daysLeft)}
            </p>
            <p className="mt-1 text-xs text-rose-muted sm:text-sm">
              Hari menuju anniv ke-{nextAnniv.nthCount}
            </p>
          </div>

          <div>
            <p className="font-display text-3xl text-rose-ink tabular-nums sm:text-4xl">
              {formatNumberId(memories.length)}
            </p>
            <p className="mt-1 text-xs text-rose-muted sm:text-sm">
              Foto kenangan tersimpan
            </p>
          </div>
        </div>
      </section>

      {/* Subtle Editorial Marquee Divider */}
      <div
        aria-hidden="true"
        className="overflow-hidden border-y border-blush-border/70 bg-blush-soft/65 py-3 text-xs tracking-wide text-rose-muted"
      >
        <div className="animate-marquee gap-8">
          {Array.from({ length: 2 }).map((_, dup) => (
            <div key={dup} className="flex shrink-0 items-center gap-8 pr-8">
              <span className="font-display italic text-rose-accent">31 Agustus 2025</span>
              <span>·</span>
              <span>Sementara</span>
              <span>·</span>
              <span>Kisah Kita Berdua</span>
              <span>·</span>
              <span>Senyum &amp; Perjalanan</span>
              <span>·</span>
              <span>Pesan Kecil Setiap Hari</span>
              <span>·</span>
              <span>Sampai Nanti</span>
              <span>·</span>
            </div>
          ))}
        </div>
      </div>

      {/* Curated Memory Highlights */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-rose-accent">
              Potret pilihan
            </p>
            <h2 className="font-display mt-1 text-2xl font-normal text-rose-ink sm:text-3xl">
              Kenangan yang paling sering kuulang
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('kenangan')}
            className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-rose-accent transition-colors hover:text-rose-accent-hover whitespace-nowrap shrink-0"
          >
            Lihat semua ({memories.length})
            <ArrowRight size={15} />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {featuredMemories.map((mem) => (
            <button
              key={mem.id}
              type="button"
              onClick={() => onOpenMemory(mem.id)}
              aria-label={`Lihat kenangan ${mem.title}`}
              className="group flex cursor-pointer flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rose-accent"
            >
              <div className="aspect-[3/4] w-full overflow-hidden rounded-2xl bg-blush-soft">
                <MemoryImage
                  src={mem.src}
                  alt={mem.title}
                  objectPositionClass={
                    mem.id === 'mem-beach-full' ? 'object-[50%_70%]' : 'object-[50%_28%]'
                  }
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <div className="mt-3.5">
                <h3 className="font-display text-lg text-rose-ink transition-colors group-hover:text-rose-accent">
                  {mem.title}
                </h3>
                <p className="mt-0.5 text-xs text-rose-muted">
                  {mem.category}
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  {formatIndonesianDate(mem.date)}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Daily Note & Promise Preview */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-8 border-t border-blush-border pt-14 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="text-xs font-medium text-rose-accent">
                Buku catatan kecil
              </p>
              <h2 className="font-display text-balance mt-2 text-2xl leading-snug font-normal text-rose-ink sm:text-3xl">
                Pesan sederhana untuk dibaca saat kangen
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-rose-muted sm:text-base">
                &ldquo;{profile.dailyPromise}&rdquo;
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onWriteMessage}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-rose-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-accent-hover whitespace-nowrap shrink-0"
              >
                <Heart size={15} className="fill-current" />
                Tulis Pesan Hari Ini
              </button>
              <button
                type="button"
                onClick={() => onNavigate('waktu')}
                className="cursor-pointer border-b border-blush-border py-1.5 text-sm font-medium text-rose-ink transition-colors hover:border-rose-accent hover:text-rose-accent whitespace-nowrap shrink-0"
              >
                Lihat Hitung Waktu
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            {latestNote ? (
              <div className="notebook-paper flex h-full flex-col justify-between rounded-2xl border border-blush-border p-6 sm:p-8">
                <div>
                  <p className="text-xs text-rose-muted">
                    {formatIndonesianDate(latestNote.date)}
                    <span aria-hidden="true" className="mx-2">·</span>
                    Dari {latestNote.author}
                    <span aria-hidden="true" className="mx-2">·</span>
                    {latestNote.mood}
                  </p>
                  <h3 className="font-display mt-3 text-xl font-normal text-rose-ink sm:text-2xl">
                    {latestNote.title}
                  </h3>
                  <p className="mt-3 text-sm leading-8 text-rose-ink/90 sm:text-[0.95rem]">
                    {latestNote.body}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-blush-border/70 pt-4 text-xs text-rose-muted">
                  <span>{notes.length} pesan tersimpan di catatan</span>
                  <button
                    type="button"
                    onClick={() => onNavigate('catatan')}
                    className="cursor-pointer font-medium text-rose-accent hover:text-rose-accent-hover"
                  >
                    Baca semua catatan →
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-blush-border bg-white p-8 text-center">
                <p className="font-display text-lg text-rose-ink">
                  Belum ada catatan tersimpan
                </p>
                <p className="mt-1 text-sm text-rose-muted">
                  Mulai tulis pesan romantis pertamamu hari ini.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
