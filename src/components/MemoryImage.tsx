import { useState } from 'react';
import type { FC } from 'react';
import { Image as ImageIcon } from 'lucide-react';

interface MemoryImageProps {
  src: string;
  alt: string;
  className?: string;
  objectPositionClass?: string;
}

export const MemoryImage: FC<MemoryImageProps> = ({
  src,
  alt,
  className = '',
  objectPositionClass = 'object-center',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-blush-soft to-petal-light/60 p-6 text-center text-rose-muted ${className}`}
      >
        <ImageIcon size={28} className="text-rose-accent/60" />
        <span className="font-display text-sm text-rose-ink">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} ${objectPositionClass}`}
    />
  );
};
