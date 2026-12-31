/**
 * Local Japanese audio helper using Web Speech API (no paid services, no copyrighted audio).
 */

export function canSpeakJapanese(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

export function speakJapanese(text: string, rate = 1): boolean {
  if (!canSpeakJapanese()) {
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ja-JP';
    utterance.rate = Math.min(1.5, Math.max(0.5, rate));
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

export function stopJapaneseSpeech(): void {
  if (canSpeakJapanese()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore browser speech errors
    }
  }
}
