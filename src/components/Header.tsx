import type { FC } from 'react';
import type { PageKey } from '../types';

interface HeaderProps {
  brandTitle: string;
  activePage: PageKey;
  onNavigate: (page: PageKey) => void;
  onWriteMessage: () => void;
}

const NAV_ITEMS: Array<{ key: PageKey; label: string }> = [
  { key: 'beranda', label: 'Beranda' },
  { key: 'kenangan', label: 'Kenangan' },
  { key: 'waktu', label: 'Waktu Kita' },
  { key: 'catatan', label: 'Catatan' },
];

export const Header: FC<HeaderProps> = ({
  brandTitle,
  activePage,
  onNavigate,
  onWriteMessage,
}) => {
  return (
    <header className="relative z-30 border-b border-blush-border bg-blush-canvas/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:h-16 sm:gap-8 sm:px-6 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('beranda')}
          className="font-display cursor-pointer text-xl font-semibold tracking-tight text-rose-ink transition-colors hover:text-rose-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rose-accent whitespace-nowrap shrink-0 sm:text-2xl"
        >
          {brandTitle}
        </button>

        {/* Zone 2: 4 concise single-line text links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onNavigate(item.key)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative cursor-pointer py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rose-accent ${
                  isActive
                    ? 'text-rose-accent'
                    : 'text-rose-muted hover:text-rose-ink'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute right-0 -bottom-0.5 left-0 h-px bg-rose-accent"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <button
          type="button"
          onClick={onWriteMessage}
          className="cursor-pointer rounded-full bg-rose-accent px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-rose-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-accent whitespace-nowrap shrink-0 sm:px-5 sm:text-sm"
        >
          Tulis Pesan
        </button>
      </div>

      {/* Mobile compact single-line navigation strip */}
      <nav
        aria-label="Navigasi seluler"
        className="flex items-center justify-around border-t border-blush-border/70 px-2 py-1.5 md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activePage === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onNavigate(item.key)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[36px] cursor-pointer px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'border-b border-rose-accent text-rose-accent'
                  : 'text-rose-muted hover:text-rose-ink'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
