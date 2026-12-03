import { useState } from 'react';
import { Package } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
  fallbackTitle?: string;
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  eager = false,
  fallbackTitle,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full bg-[#F2EFE8] flex flex-col items-center justify-center p-6 text-center border border-[#E5E1D8]"
      >
        <div className="w-12 h-12 rounded-lg bg-white border border-[#E5E1D8] flex items-center justify-center text-[#B58C63] mb-3">
          <Package className="w-6 h-6" />
        </div>
        <span className="text-xs font-medium text-[#5C615A]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
