import type { FC, CSSProperties } from 'react';
import { Heart } from 'lucide-react';

interface BurstProps {
  triggerKey: number;
}

const OFFSETS = [
  { bx: '-12px', end: '-28px', delay: '0ms', size: 12 },
  { bx: '0px', end: '4px', delay: '60ms', size: 15 },
  { bx: '14px', end: '30px', delay: '110ms', size: 11 },
  { bx: '-6px', end: '-16px', delay: '140ms', size: 10 },
  { bx: '8px', end: '18px', delay: '180ms', size: 13 },
];

export const HeartBurst: FC<BurstProps> = ({ triggerKey }) => {
  if (triggerKey <= 0) return null;

  return (
    <div
      key={triggerKey}
      aria-hidden="true"
      className="pointer-events-none fixed bottom-24 left-1/2 z-50 -translate-x-1/2"
    >
      <div className="relative flex items-center justify-center">
        {OFFSETS.map((o, idx) => (
          <Heart
            key={idx}
            size={o.size}
            className="animate-burst-rise absolute fill-rose-accent text-rose-accent"
            style={
              {
                '--bx': o.bx,
                '--bx-end': o.end,
                animationDelay: o.delay,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
};
