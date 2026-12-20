export type PageKey = 'beranda' | 'kenangan' | 'waktu' | 'catatan';

export type MemoryCategory = 'Berdua' | 'Perjalanan' | 'Manis';

export interface MemoryPhoto {
  id: string;
  src: string;
  title: string;
  date: string; // YYYY-MM-DD
  location: string;
  caption: string;
  category: MemoryCategory;
  favorite: boolean;
  aspect: 'portrait' | 'landscape';
  isUserAdded?: boolean;
}

export type NoteMood = 'Kangen' | 'Bersyukur' | 'Bahagia' | 'Janji';

export interface RomanticNote {
  id: string;
  title: string;
  body: string;
  date: string; // YYYY-MM-DD
  mood: NoteMood;
  author: 'Aku' | 'Kamu';
  pinned: boolean;
  createdAt: number;
}

export interface CoupleProfile {
  brandTitle: string;
  partnerOne: string;
  partnerTwo: string;
  anniversaryDate: string; // YYYY-MM-DD
  heroSubtitle: string;
  dailyPromise: string;
}

export interface StoredAppState {
  profile: CoupleProfile;
  memories: MemoryPhoto[];
  notes: RomanticNote[];
  petalsEnabled: boolean;
}
