import { useApp } from '../context/AppContext';

interface RubyTextProps {
  japanese: string;
  reading?: string;
  className?: string;
}

/**
 * Accessible Japanese renderer that respects the global Furigana toggle.
 */
export function RubyText({ japanese, reading, className = '' }: RubyTextProps) {
  const { furigana } = useApp();
  const hasDifferentReading = Boolean(reading && reading.trim() && reading.trim() !== japanese.trim());

  if (!furigana || !hasDifferentReading) {
    return (
      <span lang="ja" className={`font-jp ${className}`}>
        {japanese}
      </span>
    );
  }

  return (
    <ruby lang="ja" className={`font-jp ${className}`}>
      {japanese}
      <rp>(</rp>
      <rt>{reading}</rt>
      <rp>)</rp>
    </ruby>
  );
}
