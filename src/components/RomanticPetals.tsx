import type { FC } from 'react';

interface PetalConfig {
  id: number;
  left: string;
  size: number;
  delay: string;
  duration: string;
  alt: boolean;
  kind: 'petal' | 'heart';
}

const PETALS: PetalConfig[] = [
  { id: 1, left: '4%', size: 13, delay: '0s', duration: '15s', alt: false, kind: 'petal' },
  { id: 2, left: '12%', size: 10, delay: '3.2s', duration: '18s', alt: true, kind: 'heart' },
  { id: 3, left: '21%', size: 14, delay: '6.5s', duration: '16s', alt: false, kind: 'petal' },
  { id: 4, left: '33%', size: 11, delay: '1.8s', duration: '20s', alt: true, kind: 'petal' },
  { id: 5, left: '45%', size: 9, delay: '8.1s', duration: '17s', alt: false, kind: 'heart' },
  { id: 6, left: '56%', size: 15, delay: '4.4s', duration: '19s', alt: true, kind: 'petal' },
  { id: 7, left: '68%', size: 10, delay: '0.9s', duration: '16s', alt: false, kind: 'heart' },
  { id: 8, left: '78%', size: 13, delay: '5.7s', duration: '21s', alt: true, kind: 'petal' },
  { id: 9, left: '88%', size: 11, delay: '2.5s', duration: '15.5s', alt: false, kind: 'petal' },
  { id: 10, left: '95%', size: 9, delay: '7.2s', duration: '18.5s', alt: true, kind: 'heart' },
  { id: 11, left: '27%', size: 12, delay: '10.2s', duration: '22s', alt: false, kind: 'petal' },
  { id: 12, left: '73%', size: 12, delay: '11.4s', duration: '19.5s', alt: true, kind: 'petal' },
];

interface RomanticPetalsProps {
  enabled: boolean;
}

export const RomanticPetals: FC<RomanticPetalsProps> = ({ enabled }) => {
  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
    >
      {PETALS.map((item) => (
        <span
          key={item.id}
          className={item.alt ? 'animate-petal-alt absolute -top-6' : 'animate-petal absolute -top-6'}
          style={{
            left: item.left,
            animationDelay: item.delay,
            animationDuration: item.duration,
          }}
        >
          {item.kind === 'petal' ? (
            <svg
              width={item.size}
              height={item.size}
              viewBox="0 0 24 24"
              fill="none"
              className="text-petal-deep/55"
            >
              <path
                d="M12 2C15.5 5.2 20 8.8 19.5 14.2C19.1 18.6 15.8 21.5 12 22C8.2 21.5 4.9 18.6 4.5 14.2C4 8.8 8.5 5.2 12 2Z"
                fill="currentColor"
              />
            </svg>
          ) : (
            <svg
              width={item.size}
              height={item.size}
              viewBox="0 0 24 24"
              fill="none"
              className="text-rose-accent/25"
            >
              <path
                d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                fill="currentColor"
              />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
};
