import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Gamepad2, Headphones, Puzzle, RefreshCw, Target, Volume2 } from 'lucide-react';
import { api } from '../services/api';
import { speakJapanese } from '../services/speech';
import type { LessonItem } from '../types/api';

type GameMode = 'match' | 'kana-shoot' | 'sentence' | 'listen-pick';

interface SentencePuzzle {
  meaningVi: string;
  tokens: string[];
}

const SENTENCE_POOL: SentencePuzzle[] = [
  { meaningVi: 'Tôi là học sinh.', tokens: ['私', 'は', '学生', 'です'] },
  { meaningVi: 'Cái này là sách của tôi.', tokens: ['これ', 'は', '私', 'の', '本', 'です'] },
  { meaningVi: 'Ở đây là phòng học.', tokens: ['ここ', 'は', '教室', 'です'] },
  { meaningVi: 'Tôi đi đến ga bằng tàu điện.', tokens: ['電車', 'で', '駅', 'へ', '行きます'] },
];

export function GamesPage() {
  const [gameMode, setGameMode] = useState<GameMode>('match');
  const [studiedItems, setStudiedItems] = useState<LessonItem[]>([]);
  const [loading, setLoading] = useState(true);

  // 1. Pair Match state
  const [selectedJa, setSelectedJa] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [matchStatus, setMatchStatus] = useState<string | null>(null);

  // 2. Kana Shooter state
  const [shootIdx, setShootIdx] = useState(0);
  const [shootScore, setShootScore] = useState(0);
  const [shootFeedback, setShootFeedback] = useState<string | null>(null);

  // 3. Sentence Builder state
  const [sentIdx, setSentIdx] = useState(0);
  const [pickedTokens, setPickedTokens] = useState<number[]>([]);
  const [sentFeedback, setSentFeedback] = useState<'correct' | 'wrong' | null>(null);

  // 4. Listen Quick-Pick state
  const [listenIdx, setListenIdx] = useState(0);
  const [listenScore, setListenScore] = useState(0);
  const [listenFeedback, setListenFeedback] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadStudied() {
      setLoading(true);
      try {
        const [starterRes, n5Res] = await Promise.all([
          api.getLessons('starter'),
          api.getLessons('N5'),
        ]);
        const unlocked = [...starterRes.items, ...n5Res.items].filter((l) => !l.locked);
        const details = await Promise.all(unlocked.map((l) => api.getLessonDetail(l.id)));
        const pool: LessonItem[] = [];
        for (const d of details) {
          for (const sec of d.sections) {
            if (sec.type === 'vocab' || sec.type === 'kana') {
              pool.push(...sec.items.slice(0, 10));
            }
          }
        }
        if (active) setStudiedItems(pool);
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadStudied();
    return () => {
      active = false;
    };
  }, []);

  const matchSet = useMemo(() => studiedItems.slice(0, 5), [studiedItems]);
  const matchShuffledVi = useMemo(
    () => [...matchSet].sort((a, b) => a.meaningVi.localeCompare(b.meaningVi)),
    [matchSet],
  );

  const shootTarget = studiedItems.length > 0 ? studiedItems[shootIdx % studiedItems.length] : null;
  const shootChoices = useMemo(() => {
    if (!shootTarget || studiedItems.length < 4) return studiedItems;
    const set = new Set<LessonItem>([shootTarget]);
    let k = (shootIdx * 3 + 1) % studiedItems.length;
    while (set.size < 4) {
      set.add(studiedItems[k]);
      k = (k + 2) % studiedItems.length;
    }
    return Array.from(set).sort((a, b) => a.japanese.localeCompare(b.japanese));
  }, [shootTarget, shootIdx, studiedItems]);

  const currentSentence = SENTENCE_POOL[sentIdx % SENTENCE_POOL.length];
  const shuffledSentenceTokens = useMemo(() => {
    return currentSentence.tokens
      .map((text, origIdx) => ({ text, origIdx }))
      .sort((a, b) => ((a.origIdx * 7 + sentIdx) % 11) - ((b.origIdx * 7 + sentIdx) % 11));
  }, [currentSentence, sentIdx]);

  const listenTarget = studiedItems.length > 0 ? studiedItems[listenIdx % studiedItems.length] : null;
  const listenChoices = useMemo(() => {
    if (!listenTarget || studiedItems.length < 4) return studiedItems;
    const set = new Set<LessonItem>([listenTarget]);
    let k = (listenIdx * 5 + 2) % studiedItems.length;
    while (set.size < 4) {
      set.add(studiedItems[k]);
      k = (k + 3) % studiedItems.length;
    }
    return Array.from(set).sort((a, b) => a.meaningVi.localeCompare(b.meaningVi));
  }, [listenTarget, listenIdx, studiedItems]);

  function handleMatchPickVi(item: LessonItem) {
    if (!selectedJa || matchedIds.includes(item.id)) return;
    if (selectedJa === item.id) {
      setMatchedIds((prev) => [...prev, item.id]);
      setSelectedJa(null);
      setMatchStatus(`Khớp chính xác: ${item.japanese} = ${item.meaningVi}`);
      speakJapanese(item.japanese.split('/')[0].trim(), 0.9);
    } else {
      setMatchStatus('Chưa khớp cặp này, thử chọn lại nhé!');
      setSelectedJa(null);
    }
  }

  function handleShootChoice(choice: LessonItem) {
    if (!shootTarget) return;
    if (choice.id === shootTarget.id) {
      setShootScore((s) => s + 10);
      setShootFeedback(`Trúng mục tiêu! ${choice.japanese} (${choice.reading}) +10 điểm`);
      speakJapanese(choice.japanese.split('/')[0].trim(), 0.9);
      setShootIdx((i) => i + 1);
    } else {
      setShootFeedback(`Hụt rồi! Bạn chọn ${choice.japanese} (${choice.reading}), hãy tìm "${shootTarget.reading}".`);
    }
  }

  function handleToggleToken(shuffledIndex: number) {
    setSentFeedback(null);
    setPickedTokens((prev) =>
      prev.includes(shuffledIndex) ? prev.filter((i) => i !== shuffledIndex) : [...prev, shuffledIndex],
    );
  }

  function handleCheckSentence() {
    const built = pickedTokens.map((i) => shuffledSentenceTokens[i]?.text).join('');
    const expected = currentSentence.tokens.join('');
    if (built === expected) {
      setSentFeedback('correct');
      speakJapanese(expected, 0.9);
    } else {
      setSentFeedback('wrong');
    }
  }

  function handleListenChoice(choice: LessonItem) {
    if (!listenTarget) return;
    if (choice.id === listenTarget.id) {
      setListenScore((s) => s + 10);
      setListenFeedback(`Chính xác! ${choice.japanese} — ${choice.meaningVi}`);
      setListenIdx((i) => i + 1);
    } else {
      setListenFeedback('Chưa đúng, nghe lại rồi chọn nhé!');
    }
  }

  if (loading) {
    return <div className="surface-card rounded-3xl p-6 text-center text-sm text-muted">Đang chuẩn bị trò chơi từ kho từ đã học...</div>;
  }

  const tabs: Array<{ id: GameMode; label: string; icon: typeof Gamepad2 }> = [
    { id: 'match', label: 'Ghép thẻ', icon: Puzzle },
    { id: 'kana-shoot', label: 'Bắn Kana', icon: Target },
    { id: 'sentence', label: 'Xếp câu', icon: Gamepad2 },
    { id: 'listen-pick', label: 'Nghe chọn', icon: Headphones },
  ];

  return (
    <div className="space-y-4">
      <div className="surface-card rounded-3xl p-5 space-y-3">
        <div>
          <h2 className="text-lg font-extrabold m-0">Trò chơi ôn đúng từ đã học</h2>
          <p className="text-xs text-muted mt-0.5 m-0">
            Sử dụng trực tiếp {studiedItems.length} mục từ/Kana bạn đã mở khóa. Đấu với bạn bè & BXH trực tuyến sẽ mở ở bản sau.
          </p>
        </div>

        <div role="tablist" aria-label="Chọn trò chơi" className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = gameMode === t.id;
            return (
              <button
                key={t.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setGameMode(t.id)}
                className={`rounded-xl py-2 px-3 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                  active ? 'bg-[#E85D4A] text-white' : 'surface-subtle'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. Pair Match */}
      {gameMode === 'match' && (
        <div className="surface-card rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-sm font-bold">
              Ghép chữ Nhật (trái) với nghĩa đúng (phải) · {matchedIds.length}/{matchSet.length}
            </div>
            <button
              type="button"
              onClick={() => {
                setMatchedIds([]);
                setSelectedJa(null);
                setMatchStatus(null);
              }}
              className="surface-subtle rounded-lg px-2.5 py-1 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" aria-hidden="true" />
              <span>Chơi lại</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              {matchSet.map((item) => {
                const done = matchedIds.includes(item.id);
                const active = selectedJa === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={done}
                    onClick={() => setSelectedJa(item.id)}
                    className={`w-full rounded-xl p-3 font-jp text-lg font-bold border transition cursor-pointer ${
                      done
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 opacity-60'
                        : active
                          ? 'border-[#E85D4A] bg-[#E85D4A] text-white'
                          : 'surface-subtle border-transparent hover:border-[#E85D4A]'
                    }`}
                  >
                    {item.japanese}
                  </button>
                );
              })}
            </div>
            <div className="space-y-2">
              {matchShuffledVi.map((item) => {
                const done = matchedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={done}
                    onClick={() => handleMatchPickVi(item)}
                    className={`w-full rounded-xl p-3 text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                      done
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 opacity-60'
                        : 'surface-card hover:border-[#E85D4A]'
                    }`}
                  >
                    {item.meaningVi}
                  </button>
                );
              })}
            </div>
          </div>

          {matchStatus && (
            <p role="status" className="text-xs font-bold text-[#2F855A] dark:text-[#48BB78] m-0">
              {matchStatus}
            </p>
          )}
        </div>
      )}

      {/* 2. Kana Shooter */}
      {gameMode === 'kana-shoot' && shootTarget && (
        <div className="surface-card rounded-3xl p-5 text-center space-y-4">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-muted">Bắn đúng chữ theo âm đọc</span>
            <span className="text-[#E85D4A]">Điểm: {shootScore}</span>
          </div>
          <div className="py-2">
            <div className="text-xs text-muted">Mục tiêu cần bắn:</div>
            <div className="text-3xl font-extrabold text-[#E85D4A] mt-1">{shootTarget.reading}</div>
          </div>
          <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
            {shootChoices.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => handleShootChoice(c)}
                className="surface-subtle hover:bg-[#E85D4A] hover:text-white rounded-2xl py-5 font-jp text-4xl font-bold transition cursor-pointer"
              >
                {c.japanese}
              </button>
            ))}
          </div>
          {shootFeedback && (
            <p role="status" className="text-xs font-bold text-muted m-0">
              {shootFeedback}
            </p>
          )}
        </div>
      )}

      {/* 3. Sentence Builder */}
      {gameMode === 'sentence' && (
        <div className="surface-card rounded-3xl p-5 space-y-4">
          <div className="text-xs font-bold text-muted">
            Xếp câu tiếng Nhật đúng nghĩa ({(sentIdx % SENTENCE_POOL.length) + 1}/{SENTENCE_POOL.length})
          </div>
          <div className="text-base font-extrabold">“{currentSentence.meaningVi}”</div>

          <div className="min-h-14 rounded-2xl border-2 border-dashed border-[var(--border-soft)] p-3 flex flex-wrap gap-2 items-center">
            {pickedTokens.length === 0 ? (
              <span className="text-xs text-muted">Chạm các mảnh từ bên dưới để xếp thành câu...</span>
            ) : (
              pickedTokens.map((idx) => (
                <button
                  key={`picked-${idx}`}
                  type="button"
                  onClick={() => handleToggleToken(idx)}
                  className="rounded-xl bg-[#E85D4A] text-white px-3 py-1.5 font-jp text-base font-bold cursor-pointer"
                >
                  {shuffledSentenceTokens[idx]?.text}
                </button>
              ))
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {shuffledSentenceTokens.map((tok, i) => {
              const used = pickedTokens.includes(i);
              return (
                <button
                  key={`${tok.text}-${i}`}
                  type="button"
                  disabled={used}
                  onClick={() => handleToggleToken(i)}
                  className={`rounded-xl px-3.5 py-2 font-jp text-base font-bold border cursor-pointer ${
                    used ? 'opacity-30 surface-subtle border-transparent' : 'surface-card hover:border-[#E85D4A]'
                  }`}
                >
                  {tok.text}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCheckSentence}
              className="rounded-xl bg-[#E85D4A] text-white font-bold px-4 py-2 text-xs sm:text-sm cursor-pointer"
            >
              Kiểm tra câu
            </button>
            <button
              type="button"
              onClick={() => {
                setSentIdx((s) => s + 1);
                setPickedTokens([]);
                setSentFeedback(null);
              }}
              className="surface-subtle rounded-xl font-bold px-4 py-2 text-xs sm:text-sm cursor-pointer"
            >
              Câu tiếp theo →
            </button>
          </div>

          {sentFeedback && (
            <div role="status" className="text-xs sm:text-sm font-bold flex items-center gap-1.5">
              {sentFeedback === 'correct' ? (
                <span className="text-[#2F855A] dark:text-[#48BB78] inline-flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  Chính xác! {currentSentence.tokens.join(' ')}
                </span>
              ) : (
                <span className="text-[#E85D4A]">
                  Chưa đúng thứ tự. Gợi ý: {currentSentence.tokens.join(' ')}
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* 4. Listen Quick-Pick */}
      {gameMode === 'listen-pick' && listenTarget && (
        <div className="surface-card rounded-3xl p-5 text-center space-y-4">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-muted">Nghe phát âm & chọn nhanh đáp án</span>
            <span className="text-[#2F855A] dark:text-[#48BB78]">Điểm: {listenScore}</span>
          </div>
          <button
            type="button"
            onClick={() => speakJapanese(listenTarget.japanese.split('/')[0].trim(), 0.85)}
            className="mx-auto rounded-2xl bg-[#E85D4A] hover:bg-[#C94635] text-white font-bold px-6 py-4 inline-flex items-center gap-2 text-sm cursor-pointer"
          >
            <Volume2 className="w-5 h-5" aria-hidden="true" />
            <span>Nghe từ cần chọn</span>
          </button>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {listenChoices.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => handleListenChoice(c)}
                className="surface-subtle hover:border-[#E85D4A] border border-transparent rounded-2xl p-3 text-sm font-bold cursor-pointer"
              >
                {c.meaningVi}
              </button>
            ))}
          </div>
          {listenFeedback && (
            <p role="status" className="text-xs font-bold text-muted m-0">
              {listenFeedback}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
