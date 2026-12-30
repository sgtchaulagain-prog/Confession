import {useState} from 'react';
import {Sparkles} from 'lucide-react';

interface MediaFrameProps {
  src: string;
  alt: string;
  aspectClass?: string;
  imgClassName?: string;
  fallbackTitle: string;
}

export default function MediaFrame({
  src,
  alt,
  aspectClass = 'aspect-[4/3]',
  imgClassName = 'object-cover',
  fallbackTitle,
}: MediaFrameProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-[#1b1420] ${aspectClass}`}>
      {!failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className={`h-full w-full ${imgClassName} transition-transform duration-700 ease-out`}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#2a1929] via-[#1b1320] to-[#120d16] p-6 text-center">
          <Sparkles className="mb-3 h-7 w-7 text-[#e2c290]/75" />
          <p className="font-display text-xl italic text-[#f5ede4]">{fallbackTitle}</p>
        </div>
      )}
    </div>
  );
}
