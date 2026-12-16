import { useEffect, useState } from "react";
import { ImageOff } from "lucide-react";

interface PosterImageProps {
  src?: string | null;
  alt: string;
  className?: string;
}

export function PosterImage({
  src,
  alt,
  className = "",
}: PosterImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-base-200 text-base-content/40 ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="size-4" aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={`object-cover ${className}`}
      onError={() => setFailed(true)}
      loading="lazy"
    />
  );
}
