import { DEFAULT_PROFILE, SEED_MEMORIES, SEED_NOTES } from '../data/seed';
import type { CoupleProfile, MemoryPhoto, RomanticNote, StoredAppState } from '../types';

const STORAGE_KEY = 'kisah_kita_state_v1';

export function loadAppState(): StoredAppState {
  if (typeof window === 'undefined') {
    return {
      profile: DEFAULT_PROFILE,
      memories: SEED_MEMORIES,
      notes: SEED_NOTES,
      petalsEnabled: true,
    };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        profile: DEFAULT_PROFILE,
        memories: SEED_MEMORIES,
        notes: SEED_NOTES,
        petalsEnabled: true,
      };
    }

    const parsed = JSON.parse(raw) as Partial<StoredAppState>;

    const profile: CoupleProfile = {
      brandTitle:
        typeof parsed.profile?.brandTitle === 'string' && parsed.profile.brandTitle.trim()
          ? parsed.profile.brandTitle
          : DEFAULT_PROFILE.brandTitle,
      partnerOne:
        typeof parsed.profile?.partnerOne === 'string' && parsed.profile.partnerOne.trim()
          ? parsed.profile.partnerOne
          : DEFAULT_PROFILE.partnerOne,
      partnerTwo:
        typeof parsed.profile?.partnerTwo === 'string' && parsed.profile.partnerTwo.trim()
          ? parsed.profile.partnerTwo
          : DEFAULT_PROFILE.partnerTwo,
      anniversaryDate:
        typeof parsed.profile?.anniversaryDate === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(parsed.profile.anniversaryDate)
          ? parsed.profile.anniversaryDate
          : DEFAULT_PROFILE.anniversaryDate,
      heroSubtitle:
        typeof parsed.profile?.heroSubtitle === 'string' && parsed.profile.heroSubtitle.trim()
          ? parsed.profile.heroSubtitle
          : DEFAULT_PROFILE.heroSubtitle,
      dailyPromise:
        typeof parsed.profile?.dailyPromise === 'string' && parsed.profile.dailyPromise.trim()
          ? parsed.profile.dailyPromise
          : DEFAULT_PROFILE.dailyPromise,
    };

    const memories: MemoryPhoto[] = Array.isArray(parsed.memories) && parsed.memories.length > 0
      ? parsed.memories
      : SEED_MEMORIES;

    const notes: RomanticNote[] = Array.isArray(parsed.notes)
      ? parsed.notes
      : SEED_NOTES;

    const petalsEnabled = typeof parsed.petalsEnabled === 'boolean' ? parsed.petalsEnabled : true;

    return { profile, memories, notes, petalsEnabled };
  } catch {
    return {
      profile: DEFAULT_PROFILE,
      memories: SEED_MEMORIES,
      notes: SEED_NOTES,
      petalsEnabled: true,
    };
  }
}

export function saveAppState(state: StoredAppState): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
