import { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { RomanticPetals } from './components/RomanticPetals';
import { HeartBurst } from './components/HeartBurst';
import { MusicBar } from './components/MusicBar';
import { HomeView } from './components/HomeView';
import { GalleryView } from './components/GalleryView';
import { TimeView } from './components/TimeView';
import { NotebookView } from './components/NotebookView';
import type { CoupleProfile, MemoryPhoto, PageKey, RomanticNote } from './types';
import { loadAppState, saveAppState } from './utils/storage';
import { formatIndonesianDate } from './utils/loveTime';

export default function App() {
  const [appState, setAppState] = useState(() => loadAppState());
  const [activePage, setActivePage] = useState<PageKey>('beranda');
  const [now, setNow] = useState<Date>(() => new Date());
  const [activeLightboxId, setActiveLightboxId] = useState<string | null>(null);
  const [focusComposerSignal, setFocusComposerSignal] = useState(0);
  const [burstKey, setBurstKey] = useState(0);

  // Persist changes to localStorage
  useEffect(() => {
    saveAppState(appState);
  }, [appState]);

  // Live 1-second clock for elapsed timer & countdowns
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const triggerBurst = () => {
    setBurstKey((k) => k + 1);
  };

  const handleNavigate = (page: PageKey) => {
    setActivePage(page);
    setActiveLightboxId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleWriteMessage = () => {
    setActivePage('catatan');
    setFocusComposerSignal((n) => n + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenMemoryFromHome = (memoryId: string) => {
    setActivePage('kenangan');
    setActiveLightboxId(memoryId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFavorite = (memoryId: string) => {
    setAppState((prev) => {
      const target = prev.memories.find((m) => m.id === memoryId);
      if (target && !target.favorite) {
        triggerBurst();
      }
      return {
        ...prev,
        memories: prev.memories.map((m) =>
          m.id === memoryId ? { ...m, favorite: !m.favorite } : m
        ),
      };
    });
  };

  const handleAddMemory = (newMem: Omit<MemoryPhoto, 'id' | 'isUserAdded'>) => {
    const created: MemoryPhoto = {
      ...newMem,
      id: `mem-user-${Date.now()}`,
      isUserAdded: true,
    };
    setAppState((prev) => ({
      ...prev,
      memories: [created, ...prev.memories],
    }));
    triggerBurst();
  };

  const handleDeleteMemory = (memoryId: string) => {
    setAppState((prev) => ({
      ...prev,
      memories: prev.memories.filter((m) => m.id !== memoryId),
    }));
    if (activeLightboxId === memoryId) {
      setActiveLightboxId(null);
    }
  };

  const handleAddNote = (newNote: Omit<RomanticNote, 'id' | 'createdAt' | 'pinned'>) => {
    const created: RomanticNote = {
      ...newNote,
      id: `note-${Date.now()}`,
      pinned: false,
      createdAt: Date.now(),
    };
    setAppState((prev) => ({
      ...prev,
      notes: [created, ...prev.notes],
    }));
    triggerBurst();
  };

  const handleUpdateNote = (
    id: string,
    patch: Partial<Omit<RomanticNote, 'id' | 'createdAt'>>
  ) => {
    setAppState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => (n.id === id ? { ...n, ...patch } : n)),
    }));
    if (patch.pinned === true) {
      triggerBurst();
    }
  };

  const handleDeleteNote = (id: string) => {
    setAppState((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== id),
    }));
  };

  const handleUpdateProfile = (nextProfile: CoupleProfile) => {
    setAppState((prev) => ({
      ...prev,
      profile: nextProfile,
    }));
    triggerBurst();
  };

  const handleTogglePetals = () => {
    setAppState((prev) => ({
      ...prev,
      petalsEnabled: !prev.petalsEnabled,
    }));
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-blush-canvas text-rose-ink">
      <RomanticPetals enabled={appState.petalsEnabled} />
      <HeartBurst triggerKey={burstKey} />

      <Header
        brandTitle={appState.profile.brandTitle}
        activePage={activePage}
        onNavigate={handleNavigate}
        onWriteMessage={handleWriteMessage}
      />

      <main className="relative z-20 flex-1 pb-24 sm:pb-28">
        {activePage === 'beranda' && (
          <HomeView
            profile={appState.profile}
            memories={appState.memories}
            notes={appState.notes}
            now={now}
            onNavigate={handleNavigate}
            onOpenMemory={handleOpenMemoryFromHome}
            onWriteMessage={handleWriteMessage}
          />
        )}

        {activePage === 'kenangan' && (
          <GalleryView
            memories={appState.memories}
            activeLightboxId={activeLightboxId}
            onOpenLightbox={setActiveLightboxId}
            onToggleFavorite={handleToggleFavorite}
            onAddMemory={handleAddMemory}
            onDeleteMemory={handleDeleteMemory}
          />
        )}

        {activePage === 'waktu' && (
          <TimeView
            profile={appState.profile}
            now={now}
            onUpdateProfile={handleUpdateProfile}
          />
        )}

        {activePage === 'catatan' && (
          <NotebookView
            notes={appState.notes}
            focusComposerSignal={focusComposerSignal}
            onAddNote={handleAddNote}
            onUpdateNote={handleUpdateNote}
            onDeleteNote={handleDeleteNote}
          />
        )}
      </main>

      <footer className="relative z-20 border-t border-blush-border/80 bg-blush-canvas pb-20 sm:pb-24">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-center text-xs text-rose-muted sm:flex-row sm:px-6 lg:px-8">
          <p className="font-display text-sm text-rose-ink">
            {appState.profile.brandTitle}
            <span aria-hidden="true" className="mx-2 text-petal-deep">·</span>
            Sejak {formatIndonesianDate(appState.profile.anniversaryDate)}
          </p>
          <p>
            Dibuat khusus untuk {appState.profile.partnerOne} &amp; {appState.profile.partnerTwo}
          </p>
        </div>
      </footer>

      <MusicBar
        petalsEnabled={appState.petalsEnabled}
        onTogglePetals={handleTogglePetals}
      />
    </div>
  );
}
