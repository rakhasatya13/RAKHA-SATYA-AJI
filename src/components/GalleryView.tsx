import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { CSSProperties, FC, FormEvent, ChangeEvent } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type { MemoryCategory, MemoryPhoto } from '../types';
import { formatIndonesianDate, toIsoDate } from '../utils/loveTime';
import { MemoryImage } from './MemoryImage';

type FilterKey = 'Semua' | MemoryCategory | 'Favorit';

interface GalleryViewProps {
  memories: MemoryPhoto[];
  activeLightboxId: string | null;
  onOpenLightbox: (id: string | null) => void;
  onToggleFavorite: (id: string) => void;
  onAddMemory: (memory: Omit<MemoryPhoto, 'id' | 'isUserAdded'>) => void;
  onDeleteMemory: (id: string) => void;
}

const FILTERS: FilterKey[] = ['Semua', 'Berdua', 'Perjalanan', 'Manis', 'Favorit'];
const CATEGORIES: MemoryCategory[] = ['Berdua', 'Perjalanan', 'Manis'];

export const GalleryView: FC<GalleryViewProps> = ({
  memories,
  activeLightboxId,
  onOpenLightbox,
  onToggleFavorite,
  onAddMemory,
  onDeleteMemory,
}) => {
  const [filter, setFilter] = useState<FilterKey>('Semua');
  const [showAddForm, setShowAddForm] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [slideDir, setSlideDir] = useState<'next' | 'prev'>('next');
  const [switchPulseKey, setSwitchPulseKey] = useState(0);

  // Add Memory Form State
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(() => toIsoDate(new Date()));
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState<MemoryCategory>('Berdua');
  const [caption, setCaption] = useState('');
  const [previewSrc, setPreviewSrc] = useState('');
  const [formError, setFormError] = useState('');

  const filtered = memories.filter((mem) => {
    if (filter === 'Semua') return true;
    if (filter === 'Favorit') return mem.favorite;
    return mem.category === filter;
  });

  const activeIndex = activeLightboxId
    ? filtered.findIndex((m) => m.id === activeLightboxId)
    : -1;
  const activeMemory =
    activeLightboxId !== null
      ? memories.find((m) => m.id === activeLightboxId) ?? null
      : null;

  const navigateLightbox = (targetId: string, direction: 'next' | 'prev') => {
    setSlideDir(direction);
    setSwitchPulseKey((k) => k + 1);
    onOpenLightbox(targetId);
  };

  useEffect(() => {
    if (!activeMemory) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onOpenLightbox(null);
      } else if (e.key === 'ArrowRight' && filtered.length > 1) {
        const idx = filtered.findIndex((m) => m.id === activeMemory.id);
        const nextIdx = (idx + 1) % filtered.length;
        navigateLightbox(filtered[nextIdx].id, 'next');
      } else if (e.key === 'ArrowLeft' && filtered.length > 1) {
        const idx = filtered.findIndex((m) => m.id === activeMemory.id);
        const prevIdx = (idx - 1 + filtered.length) % filtered.length;
        navigateLightbox(filtered[prevIdx].id, 'prev');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeMemory, filtered, onOpenLightbox]);

  const handlePhotoSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFormError('Pilih file foto berformat JPG, PNG, atau WebP.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') return;
      // Resize via canvas so localStorage stays compact and fast
      const img = new Image();
      img.onload = () => {
        const maxSide = 960;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setPreviewSrc(result);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setPreviewSrc(canvas.toDataURL('image/jpeg', 0.8));
        setFormError('');
      };
      img.onerror = () => setPreviewSrc(result);
      img.src = result;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Judul kenangan wajib diisi ya.');
      return;
    }
    if (!previewSrc.trim()) {
      setFormError('Pilih foto dari perangkatmu terlebih dahulu.');
      return;
    }

    onAddMemory({
      src: previewSrc.trim(),
      title: title.trim(),
      date: date || toIsoDate(new Date()),
      location: location.trim() || 'Momen Kita',
      caption: caption.trim() || 'Satu lagi kenangan manis yang tersimpan di sini.',
      category,
      favorite: false,
      aspect: 'portrait',
    });

    setTitle('');
    setLocation('');
    setCaption('');
    setPreviewSrc('');
    setFormError('');
    setShowAddForm(false);
  };

  const favoriteCount = memories.filter((m) => m.favorite).length;

  return (
    <div className="animate-view-enter mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-blush-border pb-6">
        <div>
          <p className="text-xs font-medium text-rose-accent">
            Galeri kenangan
          </p>
          <h1 className="font-display mt-1 text-3xl font-normal text-rose-ink sm:text-4xl">
            Album foto kita berdua
          </h1>
          <p className="mt-2 text-xs text-rose-muted sm:text-sm">
            {memories.length} foto tersimpan
            <span aria-hidden="true" className="mx-2">·</span>
            {favoriteCount} favorit
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowAddForm((prev) => !prev);
            setFormError('');
          }}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-rose-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-accent-hover whitespace-nowrap shrink-0"
        >
          {showAddForm ? <X size={16} /> : <Plus size={16} />}
          {showAddForm ? 'Tutup Form' : 'Tambah Foto'}
        </button>
      </div>

      {/* Add Memory Form */}
      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-8 rounded-2xl border border-blush-border bg-white p-6 sm:p-8"
        >
          <h2 className="font-display text-xl text-rose-ink">
            Simpan kenangan baru
          </h2>
          <p className="mt-1 text-xs text-rose-muted">
            Foto akan diperkecil otomatis agar tetap ringan saat disimpan di peramban ini.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="mem-title" className="mb-1.5 block text-xs font-medium text-rose-ink">
                Judul Kenangan
              </label>
              <input
                id="mem-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Jalan Sore di Pantai"
                className="w-full rounded-lg border border-blush-border bg-blush-canvas px-3.5 py-2.5 text-sm text-rose-ink outline-none focus:border-rose-accent"
              />
            </div>

            <div>
              <label htmlFor="mem-date" className="mb-1.5 block text-xs font-medium text-rose-ink">
                Tanggal Foto
              </label>
              <input
                id="mem-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-blush-border bg-blush-canvas px-3.5 py-2.5 text-sm text-rose-ink tabular-nums outline-none focus:border-rose-accent"
              />
            </div>

            <div>
              <label htmlFor="mem-location" className="mb-1.5 block text-xs font-medium text-rose-ink">
                Lokasi / Tempat
              </label>
              <input
                id="mem-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Contoh: Kafe Sudut Kota"
                className="w-full rounded-lg border border-blush-border bg-blush-canvas px-3.5 py-2.5 text-sm text-rose-ink outline-none focus:border-rose-accent"
              />
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-medium text-rose-ink">
                Kategori
              </span>
              <div className="flex items-center gap-1 rounded-lg bg-blush-soft p-1">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`flex-1 cursor-pointer rounded-md px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                      category === cat
                        ? 'bg-white text-rose-accent shadow-sm'
                        : 'text-rose-muted hover:text-rose-ink'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="mem-caption" className="mb-1.5 block text-xs font-medium text-rose-ink">
                Cerita Singkat
              </label>
              <textarea
                id="mem-caption"
                rows={2}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Tulis sedikit cerita di balik foto ini..."
                className="w-full rounded-lg border border-blush-border bg-blush-canvas px-3.5 py-2.5 text-sm text-rose-ink outline-none focus:border-rose-accent"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="mem-file" className="mb-1.5 block text-xs font-medium text-rose-ink">
                Pilih Foto dari Perangkat
              </label>
              <input
                id="mem-file"
                type="file"
                accept="image/*"
                onChange={handlePhotoSelect}
                className="block w-full cursor-pointer text-xs text-rose-muted file:mr-4 file:cursor-pointer file:rounded-full file:border-0 file:bg-blush-soft file:px-4 file:py-2 file:text-xs file:font-medium file:text-rose-accent hover:file:bg-petal-light/60"
              />
              {previewSrc && (
                <div className="mt-3 h-36 w-28 overflow-hidden rounded-xl border border-blush-border">
                  <img
                    src={previewSrc}
                    alt="Pratinjau foto baru"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
            </div>
          </div>

          {formError && (
            <p role="alert" className="mt-4 text-xs font-medium text-rose-accent">
              {formError}
            </p>
          )}

          <div className="mt-6 flex items-center gap-3">
            <button
              type="submit"
              className="cursor-pointer rounded-full bg-rose-accent px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-accent-hover whitespace-nowrap"
            >
              Simpan Foto
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="cursor-pointer px-4 py-2.5 text-sm font-medium text-rose-muted hover:text-rose-ink whitespace-nowrap"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      {/* Interactive Category Filter Segmented Control */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <div
          role="tablist"
          aria-label="Filter kategori kenangan"
          className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-blush-soft p-1"
        >
          {FILTERS.map((key) => {
            const active = filter === key;
            return (
              <button
                key={key}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setFilter(key)}
                className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 sm:text-sm ${
                  active
                    ? 'bg-white text-rose-accent shadow-sm'
                    : 'text-rose-muted hover:text-rose-ink'
                }`}
              >
                {key}
              </button>
            );
          })}
        </div>
      </div>

      {/* Gallery Grid */}
      {filtered.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-blush-border bg-white px-6 py-16 text-center">
          <p className="font-display text-xl text-rose-ink">
            Belum ada foto di kategori ini
          </p>
          <p className="mt-2 text-sm text-rose-muted">
            Coba pilih kategori lain atau tambahkan kenangan baru.
          </p>
        </div>
      ) : (
        <div
          key={filter}
          data-testid="memory-gallery-grid"
          className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filtered.map((mem, cardIdx) => (
            <article
              key={mem.id}
              className="animate-card-stagger group flex flex-col"
              style={{ animationDelay: `${Math.min(cardIdx * 55, 330)}ms` }}
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-blush-soft">
                <button
                  type="button"
                  onClick={() => onOpenLightbox(mem.id)}
                  aria-label={`Perbesar foto ${mem.title}`}
                  className="block h-full w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-accent"
                >
                  <MemoryImage
                    src={mem.src}
                    alt={mem.title}
                    objectPositionClass={
                      mem.id === 'mem-beach-full'
                        ? 'object-[50%_70%]'
                        : mem.id === 'mem-cliff-selfie'
                          ? 'object-[50%_22%]'
                          : mem.id === 'mem-cozy-home'
                            ? 'object-[50%_30%]'
                            : 'object-[50%_24%]'
                    }
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => onToggleFavorite(mem.id)}
                  aria-label={
                    mem.favorite
                      ? `Hapus ${mem.title} dari favorit`
                      : `Tambahkan ${mem.title} ke favorit`
                  }
                  aria-pressed={mem.favorite}
                  className="absolute top-3 right-3 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/90 text-rose-accent shadow-sm backdrop-blur-sm transition-transform hover:scale-105 active:scale-95"
                >
                  <Heart
                    size={18}
                    className={mem.favorite ? 'animate-heart-pop fill-rose-accent text-rose-accent' : 'text-rose-ink/70'}
                  />
                </button>
              </div>

              <div className="mt-3.5 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-display truncate text-lg text-rose-ink">
                    {mem.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-rose-muted">
                    {mem.location}
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    {formatIndonesianDate(mem.date)}
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-rose-muted">
                    {mem.caption}
                  </p>
                </div>

                {mem.isUserAdded && (
                  <div className="shrink-0">
                    {confirmDeleteId === mem.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteMemory(mem.id);
                            setConfirmDeleteId(null);
                          }}
                          className="cursor-pointer rounded-md bg-rose-accent px-2 py-1 text-xs font-medium text-white"
                        >
                          Hapus
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="cursor-pointer text-xs text-rose-muted"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(mem.id)}
                        aria-label={`Hapus kenangan ${mem.title}`}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-rose-muted hover:bg-blush-soft hover:text-rose-accent"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Fullscreen Lightbox Modal (portaled to body to escape view-enter transform stacking context) */}
      {activeMemory && typeof document !== 'undefined' && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Detail foto ${activeMemory.title}`}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1b0d13]/92 p-4 sm:p-6"
          onClick={() => onOpenLightbox(null)}
        >
          <div
            className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-blush-canvas shadow-2xl md:flex-row"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => onOpenLightbox(null)}
              aria-label="Tutup tampilan foto"
              className="absolute top-3 right-3 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/95 text-rose-ink shadow-sm transition-colors hover:text-rose-accent"
            >
              <X size={20} />
            </button>

            <div className="relative flex max-h-[55vh] flex-1 items-center justify-center overflow-hidden bg-[#1c0f14] md:max-h-[82vh]">
              <div
                key={activeMemory.id}
                className={`flex h-full w-full items-center justify-center ${
                  slideDir === 'next' ? 'animate-lightbox-next' : 'animate-lightbox-prev'
                }`}
              >
                <MemoryImage
                  src={activeMemory.src}
                  alt={activeMemory.title}
                  className="max-h-[55vh] w-full object-contain md:max-h-[82vh]"
                />
              </div>

              {/* Soft romantic petal/heart shimmer on memory change */}
              {switchPulseKey > 0 && (
                <div
                  key={switchPulseKey}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-8 z-10 flex justify-center"
                >
                  {[
                    { sx: '-40px', end: '-64px', delay: '0ms', size: 12 },
                    { sx: '-12px', end: '-22px', delay: '70ms', size: 14 },
                    { sx: '16px', end: '30px', delay: '40ms', size: 11 },
                    { sx: '42px', end: '62px', delay: '110ms', size: 13 },
                  ].map((p, i) => (
                    <Heart
                      key={i}
                      size={p.size}
                      className="animate-switch-petal absolute fill-petal-light/90 text-petal-light/90"
                      style={
                        {
                          '--sx': p.sx,
                          '--sx-end': p.end,
                          animationDelay: p.delay,
                        } as CSSProperties
                      }
                    />
                  ))}
                </div>
              )}

              {filtered.length > 1 && activeIndex !== -1 && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const prevIdx = (activeIndex - 1 + filtered.length) % filtered.length;
                      navigateLightbox(filtered[prevIdx].id, 'prev');
                    }}
                    aria-label="Foto sebelumnya"
                    className="absolute top-1/2 left-3 z-20 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-rose-ink transition-transform hover:scale-105 hover:bg-white active:scale-95"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const nextIdx = (activeIndex + 1) % filtered.length;
                      navigateLightbox(filtered[nextIdx].id, 'next');
                    }}
                    aria-label="Foto berikutnya"
                    className="absolute top-1/2 right-3 z-20 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-rose-ink transition-transform hover:scale-105 hover:bg-white active:scale-95"
                  >
                    <ChevronRight size={20} />
                  </button>
                </>
              )}
            </div>

            <div className="flex w-full flex-col justify-between p-6 md:w-80">
              <div key={activeMemory.id} className="animate-caption-rise">
                <p className="text-xs text-rose-muted">
                  {activeMemory.category}
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  {formatIndonesianDate(activeMemory.date)}
                </p>
                <h2 className="font-display mt-2 text-2xl font-normal text-rose-ink">
                  {activeMemory.title}
                </h2>
                <p className="mt-1 text-xs font-medium text-rose-accent">
                  {activeMemory.location}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-rose-muted">
                  {activeMemory.caption}
                </p>
              </div>

              <div className="mt-6 space-y-4">
                {filtered.length > 1 && (
                  <div
                    aria-label="Pilih foto kenangan"
                    className="flex items-center gap-2 overflow-x-auto pb-1"
                  >
                    {filtered.map((thumb, tIdx) => {
                      const isCurrent = thumb.id === activeMemory.id;
                      return (
                        <button
                          key={thumb.id}
                          type="button"
                          onClick={() =>
                            navigateLightbox(
                              thumb.id,
                              activeIndex !== -1 && tIdx < activeIndex ? 'prev' : 'next'
                            )
                          }
                          aria-label={`Lihat ${thumb.title}`}
                          aria-current={isCurrent ? 'true' : undefined}
                          className={`relative h-12 w-10 shrink-0 cursor-pointer overflow-hidden rounded-lg transition-all duration-300 ${
                            isCurrent
                              ? 'scale-105 opacity-100 ring-2 ring-rose-accent ring-offset-2 ring-offset-blush-canvas'
                              : 'opacity-55 hover:opacity-90'
                          }`}
                        >
                          <MemoryImage
                            src={thumb.src}
                            alt={thumb.title}
                            objectPositionClass={
                              thumb.id === 'mem-beach-full' ? 'object-[50%_70%]' : 'object-[50%_22%]'
                            }
                            className="h-full w-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="flex items-center justify-between border-t border-blush-border pt-4">
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(activeMemory.id)}
                    className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-rose-ink hover:text-rose-accent"
                  >
                    <Heart
                      size={17}
                      className={activeMemory.favorite ? 'fill-rose-accent text-rose-accent' : ''}
                    />
                    {activeMemory.favorite ? 'Difavoritkan' : 'Favoritkan'}
                  </button>
                  <span className="text-xs text-rose-muted tabular-nums">
                    {activeIndex >= 0 ? `${activeIndex + 1} / ${filtered.length}` : ''}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
