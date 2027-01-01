import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpenText,
  CheckCircle2,
  Headphones,
  Mic,
  PenLine,
  Play,
  ShieldCheck,
  Square,
  Volume2,
} from 'lucide-react';
import { ProvisionalBanner } from '../components/ProvisionalBanner';
import { RubyText } from '../components/RubyText';
import { WritingCanvas } from '../components/WritingCanvas';
import { useApp } from '../context/AppContext';
import { api, ApiError } from '../services/api';
import { speakJapanese, stopJapaneseSpeech } from '../services/speech';
import type { DictionaryItem, LessonDetail } from '../types/api';

interface SkillsPageProps {
  lessonId: string;
}

type SkillTab = 'listening' | 'reading' | 'speaking' | 'writing';

export function SkillsPage({ lessonId }: SkillsPageProps) {
  const { navigate } = useApp();
  const [lesson, setLesson] = useState<LessonDetail | null>(null);
  const [activeSkill, setActiveSkill] = useState<SkillTab>('listening');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Listening state
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [showSubJa, setShowSubJa] = useState<boolean>(true);
  const [showSubVi, setShowSubVi] = useState<boolean>(false);

  // Reading dictionary tap state
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [lookupResults, setLookupResults] = useState<DictionaryItem[]>([]);
  const [lookupLoading, setLookupLoading] = useState(false);

  // Speaking consent + local-only MediaRecorder state
  const [micConsent, setMicConsent] = useState(false);
  const [requestingMic, setRequestingMic] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [recordingStatus, setRecordingStatus] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordedUrlRef = useRef<string | null>(null);
  const micRequestIdRef = useRef(0);
  const discardOnStopRef = useRef(false);
  const isMountedRef = useRef(true);
  const micConsentRef = useRef(micConsent);
  const activeSkillRef = useRef<SkillTab>(activeSkill);

  // Writing dictation state
  const [writingInput, setWritingInput] = useState('');
  const [writingChecked, setWritingChecked] = useState<'correct' | 'wrong' | null>(null);

  useEffect(() => {
    micConsentRef.current = micConsent;
  }, [micConsent]);

  useEffect(() => {
    activeSkillRef.current = activeSkill;
  }, [activeSkill]);

  function stopStreamTracks(stream: MediaStream | null) {
    if (!stream) return;
    stream.getTracks().forEach((track) => {
      try {
        track.stop();
      } catch {
        // Ignore already-stopped track errors
      }
    });
  }

  function stopAndReleaseMic(options: { discard?: boolean; statusMessage?: string } = {}) {
    const { discard = false, statusMessage } = options;
    // Invalidate any pending getUserMedia() promise so resolved streams are immediately stopped
    micRequestIdRef.current += 1;
    discardOnStopRef.current = discard;

    const recorder = mediaRecorderRef.current;
    mediaRecorderRef.current = null;
    if (recorder && recorder.state !== 'inactive') {
      try {
        recorder.stop();
      } catch {
        // Ignore recorder stop errors if already inactive
      }
    }

    const stream = mediaStreamRef.current;
    mediaStreamRef.current = null;
    stopStreamTracks(stream);

    if (isMountedRef.current) {
      setRequestingMic(false);
      setRecording(false);
      if (statusMessage !== undefined) {
        setRecordingStatus(statusMessage);
      }
    }
  }

  // Stop recording & release tracks on unmount or browser pagehide
  useEffect(() => {
    isMountedRef.current = true;
    const handlePageHide = () => {
      stopAndReleaseMic({ discard: true });
    };
    window.addEventListener('pagehide', handlePageHide);
    return () => {
      isMountedRef.current = false;
      window.removeEventListener('pagehide', handlePageHide);
      stopAndReleaseMic({ discard: true });
      stopJapaneseSpeech();
      if (recordedUrlRef.current) {
        URL.revokeObjectURL(recordedUrlRef.current);
        recordedUrlRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Release mic if learner leaves the Speaking tab
  useEffect(() => {
    if (activeSkill !== 'speaking' && (recording || requestingMic || mediaStreamRef.current)) {
      stopAndReleaseMic({ discard: true, statusMessage: 'Đã dừng ghi âm khi chuyển sang kỹ năng khác.' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSkill]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    stopAndReleaseMic({ discard: true });
    api
      .getLessonDetail(lessonId)
      .then((data) => {
        if (active) setLesson(data);
      })
      .catch((err) => {
        if (active) setError(err instanceof ApiError ? err.message : 'Không thể tải bài luyện kỹ năng.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      stopJapaneseSpeech();
      stopAndReleaseMic({ discard: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId]);

  const listeningItem = lesson?.sections.find((s) => s.type === 'listening')?.items[0];
  const readingItem = lesson?.sections.find((s) => s.type === 'reading')?.items[0];
  const speakingItem = lesson?.sections.find((s) => s.type === 'speaking')?.items[0];
  const writingItem = lesson?.sections.find((s) => s.type === 'writing')?.items[0];

  async function handleTapWord(rawToken: string) {
    const cleaned = rawToken.replace(/[。、？！\s]/g, '');
    if (!cleaned) return;
    setSelectedWord(cleaned);
    setLookupLoading(true);
    try {
      const res = await api.lookupDictionary(cleaned);
      setLookupResults(res.items);
    } finally {
      setLookupLoading(false);
    }
  }

  function handleConsentChange(checked: boolean) {
    micConsentRef.current = checked;
    setMicConsent(checked);
    if (!checked) {
      const wasActive = recording || requestingMic || Boolean(mediaStreamRef.current) || Boolean(mediaRecorderRef.current);
      stopAndReleaseMic({
        discard: true,
        statusMessage: wasActive
          ? 'Đã thu hồi đồng ý: micro đã tắt và hủy phiên ghi âm hiện tại.'
          : undefined,
      });
    }
  }

  async function startLocalRecording() {
    if (!micConsentRef.current) {
      setRecordingStatus('Vui lòng tick xác nhận đồng ý bật micro cục bộ trước khi ghi âm.');
      return;
    }
    if (requestingMic || recording) {
      return;
    }
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setRecordingStatus(
        'Trình duyệt hiện tại không hỗ trợ ghi âm MediaRecorder. Bạn vẫn có thể nghe mẫu và đọc đuổi theo âm thanh.',
      );
      return;
    }

    const reqId = ++micRequestIdRef.current;
    discardOnStopRef.current = false;
    setRequestingMic(true);
    setRecordingStatus('Đang xin quyền micro cục bộ...');

    let stream: MediaStream | null = null;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Abort and release tracks immediately if consent was revoked, tab changed, or component unmounted while awaiting
      if (
        !isMountedRef.current ||
        !micConsentRef.current ||
        activeSkillRef.current !== 'speaking' ||
        micRequestIdRef.current !== reqId
      ) {
        stopStreamTracks(stream);
        return;
      }

      mediaStreamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        stopStreamTracks(stream);
        if (mediaStreamRef.current === stream) {
          mediaStreamRef.current = null;
        }
        if (mediaRecorderRef.current === recorder) {
          mediaRecorderRef.current = null;
        }
        if (!isMountedRef.current || discardOnStopRef.current) {
          chunksRef.current = [];
          return;
        }
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        if (recordedUrlRef.current) {
          URL.revokeObjectURL(recordedUrlRef.current);
        }
        const url = URL.createObjectURL(blob);
        recordedUrlRef.current = url;
        setRecordedUrl(url);
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setRequestingMic(false);
      setRecording(true);
      setRecordingStatus('Đang ghi âm cục bộ trên thiết bị... Nhấn "Dừng ghi" khi nói xong.');
    } catch {
      stopStreamTracks(stream);
      if (mediaStreamRef.current === stream) {
        mediaStreamRef.current = null;
      }
      mediaRecorderRef.current = null;
      if (isMountedRef.current && micRequestIdRef.current === reqId) {
        setRequestingMic(false);
        setRecording(false);
        setRecordingStatus('Không thể truy cập micro. Hãy kiểm tra quyền micro của trình duyệt.');
      }
    }
  }

  function stopLocalRecording() {
    stopAndReleaseMic({
      discard: false,
      statusMessage: 'Đã lưu bản ghi tạm trên thiết bị để bạn nghe lại và tự so sánh với giọng mẫu.',
    });
  }

  function handleCheckWriting(e: React.FormEvent) {
    e.preventDefault();
    if (!writingItem) return;
    const normalize = (s: string) => s.replace(/[\s。、.]/g, '').trim();
    const ok = normalize(writingInput) === normalize(writingItem.japanese);
    setWritingChecked(ok ? 'correct' : 'wrong');
  }

  if (loading) {
    return <div className="surface-card rounded-3xl p-6 text-center text-sm text-muted">Đang tải phần luyện kỹ năng...</div>;
  }

  if (error || !lesson) {
    return (
      <div className="surface-card rounded-3xl p-6 space-y-3">
        <p className="text-sm text-red-600 dark:text-red-300 m-0">{error ?? 'Không tìm thấy bài học.'}</p>
        <button
          type="button"
          onClick={() => navigate({ screen: 'roadmap' })}
          className="rounded-xl bg-[#E85D4A] text-white font-bold px-4 py-2 text-sm cursor-pointer"
        >
          Quay lại Lộ trình
        </button>
      </div>
    );
  }

  const skillTabs: Array<{ id: SkillTab; label: string; icon: typeof Headphones }> = [
    { id: 'listening', label: 'Nghe', icon: Headphones },
    { id: 'reading', label: 'Đọc', icon: BookOpenText },
    { id: 'speaking', label: 'Nói', icon: Mic },
    { id: 'writing', label: 'Viết', icon: PenLine },
  ];

  return (
    <section aria-labelledby="skills-heading" className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate({ screen: 'lesson', lessonId })}
          className="surface-subtle rounded-xl px-3 py-1.5 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Về bài học</span>
        </button>
        <button
          type="button"
          onClick={() => navigate({ screen: 'quiz', lessonId })}
          className="rounded-xl bg-[#E85D4A] text-white font-bold px-3.5 py-1.5 text-xs cursor-pointer"
        >
          Chuyển sang Quiz →
        </button>
      </div>

      <div className="surface-card rounded-3xl p-5 space-y-4">
        <div>
          <div className="text-xs font-bold text-[#2F855A] dark:text-[#48BB78]">Luyện 4 kỹ năng</div>
          <h1 id="skills-heading" className="text-xl font-extrabold mt-0.5 m-0">
            {lesson.title}
          </h1>
        </div>

        <div role="tablist" aria-label="Chọn kỹ năng luyện tập" className="grid grid-cols-4 gap-2">
          {skillTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeSkill === tab.id;
            return (
              <button
                key={tab.id}
                id={`skill-tab-${tab.id}`}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveSkill(tab.id)}
                className={`rounded-2xl py-2.5 px-2 text-xs sm:text-sm font-bold flex flex-col sm:flex-row items-center justify-center gap-1.5 cursor-pointer ${
                  active ? 'bg-[#E85D4A] text-white' : 'surface-subtle'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. LISTENING */}
      {activeSkill === 'listening' && (
        <div className="surface-card rounded-3xl p-5 space-y-4">
          <h2 className="text-base font-bold m-0">Luyện nghe có tốc độ & phụ đề</h2>
          {listeningItem ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  id="btn-play-listening"
                  type="button"
                  onClick={() => speakJapanese(listeningItem.japanese, playbackRate)}
                  className="rounded-xl bg-[#E85D4A] hover:bg-[#C94635] text-white font-bold px-4 py-2.5 text-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4" aria-hidden="true" />
                  <span>Phát audio mẫu ({playbackRate}x)</span>
                </button>
                <button
                  type="button"
                  onClick={stopJapaneseSpeech}
                  className="surface-subtle rounded-xl px-3.5 py-2.5 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Dừng</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold text-muted">Tốc độ:</span>
                {[0.75, 1, 1.25].map((speed) => (
                  <button
                    key={speed}
                    type="button"
                    aria-pressed={playbackRate === speed}
                    onClick={() => setPlaybackRate(speed)}
                    className={`rounded-lg px-2.5 py-1 font-bold cursor-pointer ${
                      playbackRate === speed ? 'bg-[#E85D4A] text-white' : 'surface-subtle'
                    }`}
                  >
                    {speed}x
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  aria-pressed={showSubJa}
                  onClick={() => setShowSubJa((p) => !p)}
                  className="surface-subtle rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer"
                >
                  {showSubJa ? 'Ẩn phụ đề tiếng Nhật' : 'Hiện phụ đề tiếng Nhật'}
                </button>
                <button
                  type="button"
                  aria-pressed={showSubVi}
                  onClick={() => setShowSubVi((p) => !p)}
                  className="surface-subtle rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer"
                >
                  {showSubVi ? 'Ẩn dịch tiếng Việt' : 'Hiện dịch tiếng Việt'}
                </button>
              </div>

              {showSubJa && (
                <div className="surface-subtle rounded-2xl p-4 text-lg font-bold">
                  <RubyText japanese={listeningItem.japanese} reading={listeningItem.reading} />
                </div>
              )}
              {showSubVi && (
                <div className="rounded-2xl border border-[var(--border-soft)] p-3.5 text-sm text-muted">
                  {listeningItem.meaningVi}
                </div>
              )}
              <p className="text-[11px] text-muted m-0">
                Âm thanh bản đầu sử dụng bộ tổng hợp giọng đọc tiếng Nhật cục bộ trên trình duyệt (Web Speech API), không sao chép audio bản quyền.
              </p>
            </>
          ) : (
            <p className="text-sm text-muted m-0">Bài này chưa có đoạn nghe riêng.</p>
          )}
        </div>
      )}

      {/* 2. READING */}
      {activeSkill === 'reading' && (
        <div className="surface-card rounded-3xl p-5 space-y-4">
          <div>
            <h2 className="text-base font-bold m-0">Đọc đoạn ngắn — chạm từ để tra nghĩa</h2>
            <p className="text-xs text-muted mt-1 m-0">
              Tra cứu trực tiếp từ vựng trong phạm vi bạn đã học (GET /dictionary).
            </p>
          </div>
          {readingItem ? (
            <>
              <div className="surface-subtle rounded-2xl p-4 flex flex-wrap gap-2 leading-loose">
                {readingItem.japanese.split(/\s+/).map((token, idx) => (
                  <button
                    key={`${token}-${idx}`}
                    type="button"
                    onClick={() => void handleTapWord(token)}
                    className="font-jp text-xl sm:text-2xl font-bold px-2 py-1 rounded-xl hover:bg-[#E85D4A]/15 hover:text-[#E85D4A] transition cursor-pointer"
                  >
                    {token}
                  </button>
                ))}
              </div>

              {selectedWord && (
                <div
                  role="region"
                  aria-label="Kết quả tra từ"
                  className="rounded-2xl border border-[#E85D4A]/40 bg-[#E85D4A]/5 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-bold uppercase text-[#E85D4A]">
                      Tra từ đã học: <span className="font-jp text-sm">{selectedWord}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakJapanese(selectedWord, 0.85)}
                      className="text-xs font-bold inline-flex items-center gap-1 text-[#E85D4A] cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Nghe</span>
                    </button>
                  </div>
                  {lookupLoading ? (
                    <div className="text-xs text-muted">Đang tra từ...</div>
                  ) : lookupResults.length > 0 ? (
                    <ul className="space-y-1.5 m-0 p-0 list-none">
                      {lookupResults.map((entry) => (
                        <li key={entry.japanese} className="text-sm">
                          <strong className="font-jp">{entry.japanese}</strong> ({entry.reading}):{' '}
                          <span>{entry.meaningVi}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-muted m-0">
                      Chưa có mục từ đã được giáo viên duyệt khớp với từ này (hoặc từ là trợ từ). Bạn có thể xem bản dịch đoạn đọc bên dưới.
                    </p>
                  )}
                </div>
              )}

              <details className="surface-subtle rounded-xl px-4 py-2.5 text-xs sm:text-sm">
                <summary className="font-bold cursor-pointer">Xem bản dịch tiếng Việt</summary>
                <p className="mt-2 mb-0 text-muted">{readingItem.meaningVi}</p>
              </details>
            </>
          ) : (
            <p className="text-sm text-muted m-0">Bài này chưa có đoạn đọc.</p>
          )}
        </div>
      )}

      {/* 3. SPEAKING */}
      {activeSkill === 'speaking' && (
        <div className="surface-card rounded-3xl p-5 space-y-4">
          <h2 className="text-base font-bold m-0">Nói đuổi, ghi âm cục bộ & tự so sánh</h2>
          {speakingItem ? (
            <>
              <div className="surface-subtle rounded-2xl p-4 space-y-2">
                <div className="text-xl font-bold">
                  <RubyText japanese={speakingItem.japanese} reading={speakingItem.reading} />
                </div>
                <div className="text-xs sm:text-sm text-muted">{speakingItem.meaningVi}</div>
                <button
                  type="button"
                  onClick={() => speakJapanese(speakingItem.japanese, 0.85)}
                  className="rounded-xl surface-card px-3.5 py-2 text-xs font-bold inline-flex items-center gap-1.5 text-[#E85D4A] cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                  <span>Nghe câu mẫu trước</span>
                </button>
              </div>

              {/* Explicit consent block per docs/API.md */}
              <div className="rounded-2xl border border-emerald-300/70 dark:border-emerald-700/70 bg-emerald-50/60 dark:bg-emerald-950/30 p-4 space-y-3">
                <div className="flex items-start gap-2 text-xs text-emerald-900 dark:text-emerald-200">
                  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    <strong>Quyền riêng tư:</strong> Bản ghi chỉ lưu tạm trên thiết bị để bạn tự nghe và so sánh với câu mẫu — tuyệt đối không tải lên máy chủ. Bản đầu không chấm phát âm AI.
                  </span>
                </div>
                <label className="flex items-start gap-2.5 text-xs sm:text-sm font-semibold cursor-pointer">
                  <input
                    id="chk-mic-consent"
                    type="checkbox"
                    checked={micConsent}
                    onChange={(e) => handleConsentChange(e.target.checked)}
                    className="mt-1 w-4 h-4 accent-[#2F855A]"
                  />
                  <span>Tôi đồng ý bật micro cục bộ để ghi âm tự so sánh trên thiết bị này.</span>
                </label>
              </div>

              <div className="flex flex-wrap gap-2">
                {!recording ? (
                  <button
                    id="btn-start-recording"
                    type="button"
                    disabled={!micConsent || requestingMic}
                    onClick={() => void startLocalRecording()}
                    className="rounded-xl bg-[#E85D4A] hover:bg-[#C94635] disabled:opacity-45 text-white font-bold px-4 py-2.5 text-sm inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Mic className="w-4 h-4" aria-hidden="true" />
                    <span>{requestingMic ? 'Đang kết nối micro...' : 'Bắt đầu ghi âm'}</span>
                  </button>
                ) : (
                  <button
                    id="btn-stop-recording"
                    type="button"
                    onClick={stopLocalRecording}
                    className="rounded-xl bg-red-600 text-white font-bold px-4 py-2.5 text-sm inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Square className="w-4 h-4" aria-hidden="true" />
                    <span>Dừng ghi</span>
                  </button>
                )}
              </div>

              {recordingStatus && (
                <p role="status" className="text-xs text-muted m-0">
                  {recordingStatus}
                </p>
              )}

              {recordedUrl && (
                <div className="surface-subtle rounded-2xl p-3 space-y-1.5">
                  <div className="text-xs font-bold">Bản ghi của bạn (chỉ lưu cục bộ):</div>
                  <audio controls src={recordedUrl} className="w-full" />
                </div>
              )}
            </>
          ) : (
            <p className="text-sm text-muted m-0">Bài này chưa có câu luyện nói.</p>
          )}
        </div>
      )}

      {/* 4. WRITING */}
      {activeSkill === 'writing' && (
        <div className="surface-card rounded-3xl p-5 space-y-4">
          <h2 className="text-base font-bold m-0">Chính tả & Đặt câu</h2>
          {writingItem ? (
            <>
              <p className="text-sm m-0">{writingItem.meaningVi}</p>
              <form onSubmit={handleCheckWriting} className="space-y-3">
                <label htmlFor="writing-answer" className="sr-only">
                  Nhập câu tiếng Nhật
                </label>
                <input
                  id="writing-answer"
                  type="text"
                  value={writingInput}
                  onChange={(e) => {
                    setWritingInput(e.target.value);
                    setWritingChecked(null);
                  }}
                  placeholder="Nhập Hiragana (vd: わたしはがくせいです)"
                  className="w-full rounded-xl border border-[var(--border-soft)] bg-[var(--surface-bg)] px-4 py-3 font-jp text-lg"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    id="btn-check-writing"
                    type="submit"
                    className="rounded-xl bg-[#E85D4A] text-white font-bold px-4 py-2 text-sm cursor-pointer"
                  >
                    Kiểm tra đáp án
                  </button>
                  <button
                    type="button"
                    onClick={() => setWritingInput(writingItem.japanese)}
                    className="surface-subtle rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer"
                  >
                    Xem gợi ý đáp án
                  </button>
                </div>
              </form>

              {writingChecked && (
                <div
                  role="status"
                  className={`rounded-xl px-4 py-3 text-sm font-semibold flex items-center gap-2 ${
                    writingChecked === 'correct'
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200'
                      : 'bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200'
                  }`}
                >
                  {writingChecked === 'correct' ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Chính xác! Câu chuẩn: {writingItem.reading}</span>
                    </>
                  ) : (
                    <span>Chưa khớp hoàn toàn. Gợi ý: {writingItem.reading}</span>
                  )}
                </div>
              )}

              <div className="pt-2 border-t border-[var(--border-soft)]">
                <WritingCanvas
                  guideChar={writingItem.japanese.slice(0, 1)}
                  label="Khung tập viết tay bổ trợ"
                />
              </div>
            </>
          ) : (
            <p className="text-sm text-muted m-0">Bài này chưa có bài tập viết.</p>
          )}
        </div>
      )}

      <ProvisionalBanner compact />
    </section>
  );
}
