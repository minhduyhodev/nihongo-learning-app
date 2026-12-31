import { useEffect, useState } from 'react';
import { AlertTriangle, BarChart3, CheckCircle2, Clock, Headphones, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { speakJapanese } from '../services/speech';
import type { ErrorItem } from '../types/api';

type ExamSection = 'vocab' | 'grammar' | 'reading' | 'listening';

interface SampleExamQuestion {
  id: string;
  section: ExamSection;
  prompt: string;
  audioJa?: string;
  options: Array<{ id: string; text: string }>;
  correctId: string;
  explanationVi: string;
}

const SAMPLE_EXAM_QUESTIONS: SampleExamQuestion[] = [
  {
    id: 'ex-v1',
    section: 'vocab',
    prompt: 'Chọn cách đọc đúng của từ 「辞書」:',
    options: [
      { id: 'a', text: 'じしょ' },
      { id: 'b', text: 'がくせい' },
      { id: 'c', text: 'でんしゃ' },
    ],
    correctId: 'a',
    explanationVi: '辞書 đọc là じしょ (từ điển — N5 Bài 2).',
  },
  {
    id: 'ex-g1',
    section: 'grammar',
    prompt: 'Điền trợ từ đúng: 「電車（　）会社へ行きます。」',
    options: [
      { id: 'a', text: 'で' },
      { id: 'b', text: 'を' },
      { id: 'c', text: 'の' },
    ],
    correctId: 'a',
    explanationVi: 'Phương tiện giao thông dùng trợ từ で (N5 Bài 5).',
  },
  {
    id: 'ex-r1',
    section: 'reading',
    prompt: 'Đọc đoạn: 「毎日六時に起きます。八時から五時まで働きます。」 — Người này bắt đầu làm việc lúc mấy giờ?',
    options: [
      { id: 'a', text: '6 giờ' },
      { id: 'b', text: '8 giờ' },
      { id: 'c', text: '5 giờ' },
    ],
    correctId: 'b',
    explanationVi: '八時から五時まで = từ 8 giờ đến 5 giờ (N5 Bài 4).',
  },
  {
    id: 'ex-l1',
    section: 'listening',
    prompt: 'Nghe câu mẫu và chọn nghĩa đúng:',
    audioJa: 'すみません、このお茶は百五十円です。',
    options: [
      { id: 'a', text: 'Chai trà này giá 150 yên.' },
      { id: 'b', text: 'Phòng học ở tầng hai.' },
      { id: 'c', text: 'Tôi về nhà lúc 7 giờ.' },
    ],
    correctId: 'a',
    explanationVi: 'このお茶は百五十円です = Chai trà này 150 yên (N5 Bài 3).',
  },
];

const SECTION_LABELS: Record<ExamSection, string> = {
  vocab: 'Từ vựng',
  grammar: 'Ngữ pháp',
  reading: 'Đọc hiểu',
  listening: 'Nghe hiểu',
};

export function ExamPage() {
  const { progress, totalInitialLessons, navigate } = useApp();
  const [selectedSection, setSelectedSection] = useState<ExamSection | 'all'>('all');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<ErrorItem[]>([]);

  useEffect(() => {
    let active = true;
    api.getErrors().then((res) => {
      if (active) setErrors(res.items);
    });
    return () => {
      active = false;
    };
  }, []);

  const visibleQuestions =
    selectedSection === 'all'
      ? SAMPLE_EXAM_QUESTIONS
      : SAMPLE_EXAM_QUESTIONS.filter((q) => q.section === selectedSection);

  const correctCount = visibleQuestions.filter((q) => answers[q.id] === q.correctId).length;
  const scorePercent =
    visibleQuestions.length > 0 ? Math.round((correctCount / visibleQuestions.length) * 100) : 0;

  return (
    <section aria-labelledby="exam-heading" className="space-y-5">
      <div>
        <h1 id="exam-heading" className="text-2xl font-extrabold m-0">
          Luyện thi JLPT (Bản mẫu N5)
        </h1>
        <p className="text-xs sm:text-sm text-muted mt-1 m-0">
          Luyện nhanh 4 phần Từ vựng, Ngữ pháp, Đọc, Nghe theo nội dung N5 Bài 1–5 và phân tích điểm yếu.
        </p>
      </div>

      {/* Explicit non-equivalence & scope disclaimer per docs/MVP.md and docs/API.md */}
      <div
        role="note"
        className="rounded-2xl border border-amber-300/70 dark:border-amber-700/70 bg-amber-50/80 dark:bg-amber-950/40 p-4 space-y-1.5 text-xs text-amber-950 dark:text-amber-200"
      >
        <div className="font-bold flex items-center gap-1.5">
          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Lưu ý về câu hỏi mẫu & điểm mô phỏng</span>
        </div>
        <p className="m-0 leading-relaxed">
          Đây là <strong>bộ câu hỏi mẫu bản đầu</strong> cho 5 bài N5. Điểm mô phỏng chỉ giúp tự kiểm tra mức độ nhớ bài, <strong>không tương đương điểm chuẩn hóa (IRT/scaled score) của kỳ thi JLPT chính thức</strong>. Đề thi thử N4/N3 đầy đủ sẽ được mở sau khi có dữ liệu đã duyệt bởi giáo viên.
        </p>
        <p className="m-0 text-[11px] opacity-90">
          Mốc tham khảo mục tiêu N3 theo yêu cầu sản phẩm: 95/180 điểm tổng và tối thiểu 19/60 mỗi phần (sẽ xác minh lại quy định chính thức của JLPT khi triển khai đề N3 đầy đủ).
        </p>
      </div>

      {/* Section filter */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={selectedSection === 'all'}
          onClick={() => {
            setSelectedSection('all');
            setSubmitted(false);
          }}
          className={`rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
            selectedSection === 'all' ? 'bg-[#E85D4A] text-white' : 'surface-card'
          }`}
        >
          Thi thử mini (4 phần)
        </button>
        {(Object.keys(SECTION_LABELS) as ExamSection[]).map((sec) => (
          <button
            key={sec}
            type="button"
            aria-pressed={selectedSection === sec}
            onClick={() => {
              setSelectedSection(sec);
              setSubmitted(false);
            }}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
              selectedSection === sec ? 'bg-[#E85D4A] text-white' : 'surface-card'
            }`}
          >
            {SECTION_LABELS[sec]}
          </button>
        ))}
      </div>

      {/* Sample exam questions */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-muted">
          <span className="inline-flex items-center gap-1 font-semibold">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            Gợi ý thời gian: {visibleQuestions.length * 2} phút (mô phỏng)
          </span>
          <span>Số câu mẫu: {visibleQuestions.length}</span>
        </div>

        {visibleQuestions.map((q, idx) => (
          <fieldset key={q.id} className="surface-card rounded-2xl p-4 sm:p-5 space-y-3">
            <legend className="text-sm sm:text-base font-bold font-jp">
              <span className="text-xs font-sans uppercase text-[#E85D4A] mr-2">
                [{SECTION_LABELS[q.section]}]
              </span>
              Câu {idx + 1}. {q.prompt}
            </legend>

            {q.audioJa && (
              <button
                type="button"
                onClick={() => speakJapanese(q.audioJa!, 0.9)}
                className="surface-subtle rounded-xl px-3.5 py-2 text-xs font-bold inline-flex items-center gap-1.5 text-[#E85D4A] cursor-pointer"
              >
                <Headphones className="w-4 h-4" aria-hidden="true" />
                <span>Phát đoạn nghe mẫu</span>
              </button>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {q.options.map((opt) => {
                const selected = answers[q.id] === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setAnswers((prev) => ({ ...prev, [q.id]: opt.id }));
                      setSubmitted(false);
                    }}
                    className={`text-left rounded-xl px-3.5 py-2.5 border text-sm font-jp cursor-pointer ${
                      selected
                        ? 'border-[#E85D4A] bg-[#E85D4A]/10 font-bold'
                        : 'border-[var(--border-soft)] hover:bg-[var(--surface-subtle)]'
                    }`}
                  >
                    {opt.text}
                  </button>
                );
              })}
            </div>

            {submitted && (
              <div
                className={`rounded-xl px-3.5 py-2 text-xs font-medium ${
                  answers[q.id] === q.correctId
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                    : 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200'
                }`}
              >
                {answers[q.id] === q.correctId ? 'Đúng! ' : 'Chưa đúng. '}
                {q.explanationVi}
              </div>
            )}
          </fieldset>
        ))}

        <button
          id="btn-submit-sample-exam"
          type="button"
          onClick={() => setSubmitted(true)}
          className="w-full rounded-2xl bg-[#E85D4A] hover:bg-[#C94635] text-white font-bold py-3 px-6 text-sm cursor-pointer"
        >
          Chấm điểm mô phỏng
        </button>

        {submitted && (
          <div role="status" className="surface-card rounded-2xl p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#2F855A]" aria-hidden="true" />
              <div>
                <div className="font-extrabold text-base">
                  Điểm mô phỏng: {scorePercent}% ({correctCount}/{visibleQuestions.length} câu đúng)
                </div>
                <div className="text-xs text-muted">
                  Kết quả tham khảo nhanh — không phản ánh điểm chuẩn hóa JLPT chính thức.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Weak-area analysis */}
      <div className="surface-card rounded-3xl p-5 space-y-3">
        <div className="flex items-center gap-2 font-bold text-base">
          <BarChart3 className="w-5 h-5 text-[#2F855A]" aria-hidden="true" />
          <span>Phân tích điểm yếu & Đề xuất ôn</span>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="surface-subtle rounded-2xl p-3">
            <div className="text-xs text-muted">Bài bản đầu hoàn thành</div>
            <div className="font-extrabold text-lg mt-0.5">
              {progress?.completedLessonIds.length ?? 0}/{totalInitialLessons}
            </div>
          </div>
          <div className="surface-subtle rounded-2xl p-3">
            <div className="text-xs text-muted">Câu đang tồn trong Sổ lỗi</div>
            <div className="font-extrabold text-lg mt-0.5">{errors.length}</div>
          </div>
        </div>
        <div className="flex items-start gap-2 text-xs text-muted">
          <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            {errors.length > 0
              ? `Bạn có ${errors.length} câu từng làm sai. Ưu tiên vào Sổ lỗi sai để củng cố trước khi thi thử tiếp.`
              : 'Hãy hoàn thành lần lượt Nhập môn Kana + 5 bài N5 để mở đủ dữ liệu phân tích kỹ năng.'}
          </span>
        </div>
        {errors.length > 0 && (
          <button
            type="button"
            onClick={() => navigate({ screen: 'review', subTab: 'errors' })}
            className="rounded-xl surface-subtle font-bold px-4 py-2 text-xs cursor-pointer"
          >
            Đi tới Sổ lỗi sai →
          </button>
        )}
      </div>
    </section>
  );
}
