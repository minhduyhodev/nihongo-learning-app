interface MascotProps {
  mood?: 'happy' | 'cheer' | 'study' | 'curious';
  size?: 'sm' | 'md' | 'lg';
  showPlaceholderNote?: boolean;
  message?: string;
}

const SIZE_MAP = {
  sm: 'w-12 h-12',
  md: 'w-20 h-20',
  lg: 'w-28 h-28',
};

/**
 * Mochi-kun placeholder mascot SVG (pending final mascot art approval per docs/design/SCREENS.md).
 */
export function Mascot({
  mood = 'happy',
  size = 'md',
  showPlaceholderNote = false,
  message,
}: MascotProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="shrink-0 flex flex-col items-center">
        <svg
          viewBox="0 0 120 120"
          className={`${SIZE_MAP[size]} drop-shadow-sm`}
          role="img"
          aria-label="Linh vật Mochi-kun (bản phác thảo)"
        >
          {/* Ears */}
          <path d="M30 42 L42 18 L54 38 Z" fill="#F29F67" stroke="#1C2434" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M90 42 L78 18 L66 38 Z" fill="#F29F67" stroke="#1C2434" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M36 37 L43 24 L49 36 Z" fill="#FFD9B8" />
          <path d="M84 37 L77 24 L71 36 Z" fill="#FFD9B8" />

          {/* Head */}
          <ellipse cx="60" cy="68" rx="42" ry="38" fill="#FFF7EC" stroke="#1C2434" strokeWidth="3.5" />
          {/* Headband (hachimaki) for study/cheer */}
          {(mood === 'study' || mood === 'cheer') && (
            <>
              <path d="M24 52 Q60 42 96 52" stroke="#E85D4A" strokeWidth="7" fill="none" strokeLinecap="round" />
              <circle cx="60" cy="47" r="5" fill="#FFFBF5" stroke="#E85D4A" strokeWidth="2.5" />
            </>
          )}

          {/* Eyes */}
          {mood === 'cheer' ? (
            <>
              <path d="M40 66 Q46 58 52 66" stroke="#1C2434" strokeWidth="3.5" fill="none" strokeLinecap="round" />
              <path d="M68 66 Q74 58 80 66" stroke="#1C2434" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle cx="46" cy="66" r="4.5" fill="#1C2434" />
              <circle cx="74" cy="66" r="4.5" fill="#1C2434" />
              <circle cx="44.5" cy="64.5" r="1.4" fill="#FFFFFF" />
              <circle cx="72.5" cy="64.5" r="1.4" fill="#FFFFFF" />
            </>
          )}

          {/* Cheeks */}
          <ellipse cx="34" cy="74" rx="6" ry="3.5" fill="#F9A8A1" opacity="0.85" />
          <ellipse cx="86" cy="74" rx="6" ry="3.5" fill="#F9A8A1" opacity="0.85" />

          {/* Mouth */}
          {mood === 'curious' ? (
            <circle cx="60" cy="78" r="4" fill="#E85D4A" />
          ) : (
            <path d="M51 76 Q60 85 69 76" stroke="#1C2434" strokeWidth="3.2" fill="none" strokeLinecap="round" />
          )}

          {/* Collar badge */}
          <rect x="47" y="96" width="26" height="14" rx="7" fill="#E85D4A" />
          <text x="60" y="107" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFBF5">
            あ
          </text>
        </svg>
        {showPlaceholderNote && (
          <span className="mt-1 text-[11px] text-muted">
            Mascot mẫu (chờ duyệt bản cuối)
          </span>
        )}
      </div>
      {message && (
        <div className="surface-card rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-xs">
          {message}
        </div>
      )}
    </div>
  );
}
