import { useEffect, useRef, useState } from 'react';
import type { FC, FormEvent } from 'react';
import { Pencil, Pin, Search, Trash2 } from 'lucide-react';
import type { NoteMood, RomanticNote } from '../types';
import { formatIndonesianDate, toIsoDate } from '../utils/loveTime';

interface NotebookViewProps {
  notes: RomanticNote[];
  focusComposerSignal: number;
  onAddNote: (note: Omit<RomanticNote, 'id' | 'createdAt' | 'pinned'>) => void;
  onUpdateNote: (id: string, patch: Partial<Omit<RomanticNote, 'id' | 'createdAt'>>) => void;
  onDeleteNote: (id: string) => void;
}

const MOODS: NoteMood[] = ['Kangen', 'Bersyukur', 'Bahagia', 'Janji'];
const MOOD_FILTERS: Array<'Semua' | NoteMood | 'Disematkan'> = [
  'Semua',
  'Disematkan',
  ...MOODS,
];

export const NotebookView: FC<NotebookViewProps> = ({
  notes,
  focusComposerSignal,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
}) => {
  const titleInputRef = useRef<HTMLInputElement | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [date, setDate] = useState(() => toIsoDate(new Date()));
  const [mood, setMood] = useState<NoteMood>('Kangen');
  const [author, setAuthor] = useState<'Aku' | 'Kamu'>('Aku');
  const [errorMsg, setErrorMsg] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [moodFilter, setMoodFilter] = useState<'Semua' | NoteMood | 'Disematkan'>('Semua');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (focusComposerSignal > 0) {
      titleInputRef.current?.focus();
    }
  }, [focusComposerSignal]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setBody('');
    setDate(toIsoDate(new Date()));
    setMood('Kangen');
    setAuthor('Aku');
    setErrorMsg('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('Judul pesan wajib diisi sebelum menyimpan.');
      return;
    }
    if (!body.trim()) {
      setErrorMsg('Tuliskan isi pesan romantisnya terlebih dahulu.');
      return;
    }

    if (editingId) {
      onUpdateNote(editingId, {
        title: title.trim(),
        body: body.trim(),
        date: date || toIsoDate(new Date()),
        mood,
        author,
      });
    } else {
      onAddNote({
        title: title.trim(),
        body: body.trim(),
        date: date || toIsoDate(new Date()),
        mood,
        author,
      });
    }

    resetForm();
  };

  const handleStartEdit = (note: RomanticNote) => {
    setEditingId(note.id);
    setTitle(note.title);
    setBody(note.body);
    setDate(note.date);
    setMood(note.mood);
    setAuthor(note.author);
    setErrorMsg('');
    titleInputRef.current?.focus();
  };

  const filteredNotes = notes
    .filter((note) => {
      if (moodFilter === 'Disematkan' && !note.pinned) return false;
      if (moodFilter !== 'Semua' && moodFilter !== 'Disematkan' && note.mood !== moodFilter) {
        return false;
      }
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        note.title.toLowerCase().includes(q) ||
        note.body.toLowerCase().includes(q) ||
        note.mood.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.createdAt - a.createdAt;
    });

  return (
    <div className="animate-view-enter mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      {/* Page Title */}
      <div className="border-b border-blush-border pb-6">
        <p className="text-xs font-medium text-rose-accent">
          Buku catatan kecil
        </p>
        <h1 className="font-display mt-1 text-3xl font-normal text-rose-ink sm:text-4xl">
          Pesan romantis setiap hari
        </h1>
        <p className="mt-2 text-xs text-rose-muted sm:text-sm">
          {notes.length} pesan tersimpan
          <span aria-hidden="true" className="mx-2">·</span>
          {notes.filter((n) => n.pinned).length} disematkan
        </p>
      </div>

      {/* Main 2-Column Split */}
      <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left Stationery Composer */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-blush-border bg-white p-6 lg:sticky lg:top-6 lg:col-span-5"
        >
          <h2 className="font-display text-xl font-normal text-rose-ink">
            {editingId ? 'Edit pesan' : 'Tulis pesan baru'}
          </h2>
          <p className="mt-1 text-xs text-rose-muted">
            Catatan kecil untuk disimpan dan dibaca ulang bersama.
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="note-title" className="mb-1.5 block text-xs font-medium text-rose-ink">
                Judul Pesan
              </label>
              <input
                ref={titleInputRef}
                id="note-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Contoh: Rindu Malam Ini"
                className="w-full rounded-lg border border-blush-border bg-white/90 px-3.5 py-2.5 text-sm text-rose-ink outline-none focus:border-rose-accent"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="note-date" className="mb-1.5 block text-xs font-medium text-rose-ink">
                  Tanggal
                </label>
                <input
                  id="note-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-lg border border-blush-border bg-white/90 px-3 py-2 text-xs text-rose-ink tabular-nums outline-none focus:border-rose-accent sm:text-sm"
                />
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-medium text-rose-ink">
                  Ditulis oleh
                </span>
                <div className="flex items-center gap-1 rounded-lg bg-blush-soft p-1">
                  {(['Aku', 'Kamu'] as const).map((person) => (
                    <button
                      key={person}
                      type="button"
                      onClick={() => setAuthor(person)}
                      className={`flex-1 cursor-pointer rounded-md py-1.5 text-xs font-medium transition-colors ${
                        author === person
                          ? 'bg-white text-rose-accent shadow-sm'
                          : 'text-rose-muted hover:text-rose-ink'
                      }`}
                    >
                      {person}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-medium text-rose-ink">
                Suasana Hati
              </span>
              <div className="flex flex-wrap items-center gap-1 rounded-lg bg-blush-soft p-1">
                {MOODS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMood(m)}
                    className={`flex-1 cursor-pointer rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      mood === m
                        ? 'bg-white text-rose-accent shadow-sm'
                        : 'text-rose-muted hover:text-rose-ink'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="note-body" className="mb-1.5 block text-xs font-medium text-rose-ink">
                Isi Pesan Romantis
              </label>
              <textarea
                id="note-body"
                rows={5}
                value={body}
                onChange={(e) => {
                  setBody(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Tulis apa yang ingin kamu sampaikan hari ini..."
                className="w-full resize-none rounded-lg border border-blush-border bg-white/90 px-3.5 py-2.5 text-sm leading-relaxed text-rose-ink outline-none focus:border-rose-accent"
              />
            </div>

            {errorMsg && (
              <p role="alert" className="text-xs font-medium text-rose-accent">
                {errorMsg}
              </p>
            )}

            <div className="flex items-center gap-3 pt-1">
              <button
                type="submit"
                className="cursor-pointer rounded-full bg-rose-accent px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-accent-hover whitespace-nowrap"
              >
                {editingId ? 'Simpan Perubahan' : 'Simpan Pesan'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="cursor-pointer px-3 py-2 text-sm font-medium text-rose-muted hover:text-rose-ink whitespace-nowrap"
                >
                  Batal
                </button>
              )}
            </div>
          </div>
        </form>

        {/* Right Notes List */}
        <div className="lg:col-span-7">
          {/* Search & Mood Filter */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search
                size={15}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-rose-muted"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari judul atau isi pesan..."
                aria-label="Cari catatan romantis"
                className="w-full rounded-full border border-blush-border bg-white py-2 pr-4 pl-10 text-sm text-rose-ink outline-none focus:border-rose-accent"
              />
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-1 rounded-xl bg-blush-soft p-1">
            {MOOD_FILTERS.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setMoodFilter(key)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  moodFilter === key
                    ? 'bg-white text-rose-accent shadow-sm'
                    : 'text-rose-muted hover:text-rose-ink'
                }`}
              >
                {key}
              </button>
            ))}
          </div>

          {/* Note Entries */}
          {filteredNotes.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-blush-border bg-white px-6 py-14 text-center">
              <p className="font-display text-xl text-rose-ink">
                Tidak ada pesan yang cocok
              </p>
              <p className="mt-1.5 text-sm text-rose-muted">
                Coba ubah kata kunci pencarian atau tulis pesan baru di samping.
              </p>
            </div>
          ) : (
            <div data-testid="notes-list" className="mt-6 space-y-5">
              {filteredNotes.map((note) => (
                <article
                  key={note.id}
                  className="rounded-2xl border border-blush-border bg-white p-6 transition-colors hover:border-petal-deep"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-rose-muted">
                        {formatIndonesianDate(note.date)}
                        <span aria-hidden="true" className="mx-2">·</span>
                        Dari {note.author}
                        <span aria-hidden="true" className="mx-2">·</span>
                        {note.mood}
                        {note.pinned && (
                          <>
                            <span aria-hidden="true" className="mx-2">·</span>
                            <span className="font-medium text-rose-accent">Disematkan</span>
                          </>
                        )}
                      </p>
                      <h3 className="font-display mt-2 text-xl font-normal text-rose-ink">
                        {note.title}
                      </h3>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onUpdateNote(note.id, { pinned: !note.pinned })}
                        aria-label={note.pinned ? `Lepas sematan ${note.title}` : `Sematkan ${note.title}`}
                        aria-pressed={note.pinned}
                        className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-colors ${
                          note.pinned
                            ? 'bg-blush-soft text-rose-accent'
                            : 'text-rose-muted hover:bg-blush-soft hover:text-rose-ink'
                        }`}
                      >
                        <Pin size={14} className={note.pinned ? 'fill-current' : ''} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStartEdit(note)}
                        aria-label={`Edit pesan ${note.title}`}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-rose-muted transition-colors hover:bg-blush-soft hover:text-rose-ink"
                      >
                        <Pencil size={14} />
                      </button>

                      {confirmDeleteId === note.id ? (
                        <div className="ml-1 flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteNote(note.id);
                              setConfirmDeleteId(null);
                              if (editingId === note.id) resetForm();
                            }}
                            className="cursor-pointer rounded-md bg-rose-accent px-2.5 py-1 text-xs font-medium text-white whitespace-nowrap"
                          >
                            Ya, Hapus
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="cursor-pointer px-1.5 py-1 text-xs text-rose-muted"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(note.id)}
                          aria-label={`Hapus pesan ${note.title}`}
                          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-rose-muted transition-colors hover:bg-blush-soft hover:text-rose-accent"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-rose-ink/90">
                    {note.body}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
