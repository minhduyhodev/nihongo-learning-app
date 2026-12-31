import type {
  CurriculumLevel,
  DictionaryResponse,
  ErrorItem,
  ErrorsResponse,
  LessonDetail,
  LessonQuizResponse,
  LessonsResponse,
  LessonSummary,
  PlacementResponse,
  PlacementSubmitRequest,
  PlacementSubmitResponse,
  PlanRecalculateRequest,
  ProgressResponse,
  QuizAttemptRequest,
  QuizAttemptResponse,
  ReviewAnswerRequest,
  ReviewAnswerResponse,
  ReviewDueItem,
  ReviewDueResponse,
  SessionRequest,
  SessionResponse,
  TodayPlanItem,
  TodayResponse,
} from '../types/api';
import {
  INITIAL_LESSONS,
  INITIAL_REVIEW_CARDS,
  LESSON_DETAILS,
  LESSON_ORDER_UNLOCK_CHAIN,
  LESSON_QUIZZES,
  PLACEMENT_QUESTIONS,
} from './fixtures';

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = 'ApiError';
  }
}

interface MockPersistedState {
  session: SessionResponse | null;
  unlockedLessonIds: string[];
  completedLessonIds: string[];
  attemptCount: number;
  attemptCache: Record<string, QuizAttemptResponse>;
  streakDays: number;
  badges: string[];
  reviewCards: ReviewDueItem[];
  errors: Record<string, ErrorItem>;
  catchUpNote?: string;
}

const STORAGE_KEY = 'nihonup_mock_state_v1';

function createDefaultState(): MockPersistedState {
  return {
    session: null,
    unlockedLessonIds: ['kana-hiragana'],
    completedLessonIds: [],
    attemptCount: 0,
    attemptCache: {},
    streakDays: 1,
    badges: ['Khởi hành NihonUp'],
    reviewCards: INITIAL_REVIEW_CARDS.map((card) => ({ ...card })),
    errors: {},
  };
}

let memoryState: MockPersistedState = loadState();

function loadState(): MockPersistedState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createDefaultState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<MockPersistedState>;
    return {
      ...createDefaultState(),
      ...parsed,
      unlockedLessonIds: parsed.unlockedLessonIds ?? ['kana-hiragana'],
      completedLessonIds: parsed.completedLessonIds ?? [],
      attemptCache: parsed.attemptCache ?? {},
      badges: parsed.badges ?? ['Khởi hành NihonUp'],
      reviewCards: parsed.reviewCards ?? INITIAL_REVIEW_CARDS.map((c) => ({ ...c })),
      errors: parsed.errors ?? {},
    };
  } catch {
    return createDefaultState();
  }
}

function saveState() {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryState));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }
}

export function resetMockState() {
  memoryState = createDefaultState();
  if (typeof window !== 'undefined' && window.localStorage) {
    window.localStorage.removeItem(STORAGE_KEY);
  }
}

export function getStoredSession(): SessionResponse | null {
  return memoryState.session;
}

function buildLessonList(level?: CurriculumLevel): LessonSummary[] {
  return INITIAL_LESSONS.filter((lesson) => !level || lesson.level === level).map((lesson) => {
    const isFuture = lesson.level === 'N4' || lesson.level === 'N3';
    const unlocked = !isFuture && memoryState.unlockedLessonIds.includes(lesson.id);
    const completed = memoryState.completedLessonIds.includes(lesson.id);
    return {
      ...lesson,
      locked: !unlocked,
      completed,
    };
  });
}

function getActiveLesson(): LessonSummary {
  const all = buildLessonList();
  const nextIncomplete = all.find(
    (l) => !l.locked && !l.completed && (l.level === 'starter' || l.level === 'N5'),
  );
  if (nextIncomplete) return nextIncomplete;
  const lastUnlocked = [...all]
    .reverse()
    .find((l) => !l.locked && (l.level === 'starter' || l.level === 'N5'));
  return lastUnlocked ?? all[0];
}

function buildTodayPlan(date: string, overrideMinutes?: number): TodayResponse {
  const minutes = overrideMinutes ?? memoryState.session?.minutesPerDay ?? 30;
  const activeLesson = getActiveLesson();
  const dueCount = getDueReviewsInternal().length;
  const errorCount = Object.keys(memoryState.errors).length;

  const items: TodayPlanItem[] = [];
  let remaining = minutes;

  // Always preserve core learning step first — never silently skip knowledge
  items.push({
    lessonId: activeLesson.id,
    title: `Học bài: ${activeLesson.title}`,
    type: 'learn',
    minutes: 15,
    status: activeLesson.completed ? 'done' : 'ready',
  });
  remaining -= 15;

  // Quiz checkpoint for the active lesson
  if (remaining >= 15) {
    items.push({
      lessonId: activeLesson.id,
      title: `Quiz mở khóa (>=80%): ${activeLesson.title}`,
      type: 'quiz',
      minutes: 15,
      status: activeLesson.completed ? 'done' : 'ready',
    });
    remaining -= 15;
  }

  // SRS / Error review block when minutes allow or errors exist
  if (remaining >= 15 || errorCount > 0) {
    items.push({
      lessonId: activeLesson.id,
      title:
        errorCount > 0
          ? `Ôn sổ lỗi sai (${errorCount} câu) & Flashcard SRS`
          : `Ôn Flashcard SRS (${dueCount} thẻ đến hạn)`,
      type: 'review',
      minutes: 15,
      status: dueCount > 0 || errorCount > 0 ? 'ready' : 'done',
    });
    remaining -= 15;
  }

  // Next locked lesson preview for 60-minute learners
  if (remaining >= 15) {
    const activeIndex = LESSON_ORDER_UNLOCK_CHAIN.indexOf(activeLesson.id);
    const nextId =
      activeIndex >= 0 && activeIndex < LESSON_ORDER_UNLOCK_CHAIN.length - 1
        ? LESSON_ORDER_UNLOCK_CHAIN[activeIndex + 1]
        : null;
    const nextSummary = nextId ? INITIAL_LESSONS.find((l) => l.id === nextId) : null;
    if (nextSummary) {
      items.push({
        lessonId: nextSummary.id,
        title: `Chặng tiếp theo: ${nextSummary.title}`,
        type: 'learn',
        minutes: 15,
        status: memoryState.unlockedLessonIds.includes(nextSummary.id) ? 'ready' : 'locked',
      });
    }
  }

  return {
    date,
    minutes,
    items,
  };
}

function getDueReviewsInternal(): ReviewDueItem[] {
  const now = Date.now();
  return memoryState.reviewCards.filter((card) => {
    const unlocked = memoryState.unlockedLessonIds.includes(card.lessonId);
    const isDue = new Date(card.dueAt).getTime() <= now + 60_000;
    return unlocked && isDue;
  });
}

export const mockApi = {
  async createSession(payload: SessionRequest): Promise<SessionResponse> {
    if (
      !['N5', 'N4', 'N3'].includes(payload.goal) ||
      !Number.isFinite(payload.minutesPerDay) ||
      payload.minutesPerDay < 30 ||
      payload.minutesPerDay > 60
    ) {
      throw new ApiError(422, 'Thời lượng học mỗi ngày cần nằm trong khoảng 30–60 phút.');
    }

    const session: SessionResponse = {
      learnerId: memoryState.session?.learnerId ?? 'learner-vn-001',
      goal: payload.goal,
      examDate: payload.examDate || null,
      minutesPerDay: Math.round(payload.minutesPerDay),
      placement: payload.placement,
      timezone: 'Asia/Ho_Chi_Minh',
    };
    memoryState.session = session;
    saveState();
    return { ...session };
  },

  async getPlacement(): Promise<PlacementResponse> {
    return {
      questions: PLACEMENT_QUESTIONS.map(({ id, prompt, options }) => ({
        id,
        prompt,
        options,
      })),
    };
  },

  async submitPlacement(payload: PlacementSubmitRequest): Promise<PlacementSubmitResponse> {
    if (!Array.isArray(payload.answers)) {
      throw new ApiError(422, 'Thiếu danh sách câu trả lời kiểm tra đầu vào.');
    }
    let correct = 0;
    for (const ans of payload.answers) {
      const q = PLACEMENT_QUESTIONS.find((item) => item.id === ans.questionId);
      if (q && q.correctOptionId === ans.optionId) {
        correct += 1;
      }
    }

    if (correct >= 4) {
      // Unlock introductory kana + N5 lesson 1 while keeping kana accessible for reference
      const toUnlock = ['kana-hiragana', 'kana-katakana', 'kana-variations', 'n5-01'];
      for (const id of toUnlock) {
        if (!memoryState.unlockedLessonIds.includes(id)) {
          memoryState.unlockedLessonIds.push(id);
        }
      }
      saveState();
      return {
        startingLevel: 'N5',
        recommendationVi: `Bạn trả lời đúng ${correct}/${PLACEMENT_QUESTIONS.length} câu. Bạn đã có nền tảng Kana vững — hệ thống mở sẵn N5 Bài 1 và giữ mở phần Nhập môn Kana để bạn tra cứu bất cứ lúc nào.`,
      };
    }

    saveState();
    return {
      startingLevel: 'starter',
      recommendationVi: `Bạn trả lời đúng ${correct}/${PLACEMENT_QUESTIONS.length} câu. Gợi ý bắt đầu từ Nhập môn Hiragana với các phiên 15 phút để nắm chắc bảng chữ trước khi vào N5.`,
    };
  },

  async getToday(date: string): Promise<TodayResponse> {
    return buildTodayPlan(date);
  },

  async recalculatePlan(payload: PlanRecalculateRequest): Promise<TodayResponse> {
    const minutes = payload.minutesPerDay ?? memoryState.session?.minutesPerDay ?? 30;
    if (minutes < 30 || minutes > 60) {
      throw new ApiError(422, 'Thời lượng học mỗi ngày cần trong khoảng 30–60 phút.');
    }
    if (memoryState.session) {
      memoryState.session = {
        ...memoryState.session,
        minutesPerDay: Math.round(minutes),
      };
      saveState();
    }
    return buildTodayPlan(payload.date, Math.round(minutes));
  },

  async getLessons(level?: CurriculumLevel): Promise<LessonsResponse> {
    return {
      items: buildLessonList(level),
    };
  },

  async getLessonDetail(id: string): Promise<LessonDetail> {
    const summary = buildLessonList().find((l) => l.id === id);
    if (!summary) {
      throw new ApiError(404, 'Không tìm thấy bài học yêu cầu.');
    }
    if (summary.locked) {
      throw new ApiError(409, 'Bài học đang khóa. Hãy vượt qua bài kiểm tra trước (>=80%) để mở khóa.');
    }
    const detail = LESSON_DETAILS[id];
    if (!detail) {
      throw new ApiError(404, 'Nội dung bài học chưa sẵn sàng.');
    }
    return detail;
  },

  async getLessonQuiz(id: string): Promise<LessonQuizResponse> {
    const summary = buildLessonList().find((l) => l.id === id);
    if (!summary) {
      throw new ApiError(404, 'Không tìm thấy bài học yêu cầu.');
    }
    if (summary.locked) {
      throw new ApiError(409, 'Bài học đang khóa.');
    }
    const quiz = LESSON_QUIZZES[id];
    if (!quiz) {
      throw new ApiError(404, 'Bài kiểm tra chưa sẵn sàng.');
    }
    return {
      questions: quiz.map(({ id: qId, prompt, options }) => ({
        id: qId,
        prompt,
        options,
      })),
    };
  },

  async submitQuizAttempt(payload: QuizAttemptRequest): Promise<QuizAttemptResponse> {
    if (!payload.lessonId || !payload.attemptId || !Array.isArray(payload.answers)) {
      throw new ApiError(422, 'Dữ liệu nộp bài kiểm tra không hợp lệ.');
    }

    // Idempotent check by attemptId
    const cached = memoryState.attemptCache[payload.attemptId];
    if (cached) {
      return cached;
    }

    const summary = buildLessonList().find((l) => l.id === payload.lessonId);
    if (!summary) {
      throw new ApiError(404, 'Không tìm thấy bài học.');
    }
    if (summary.locked) {
      throw new ApiError(409, 'Bài học đang khóa, chưa thể nộp quiz.');
    }
    const quiz = LESSON_QUIZZES[payload.lessonId];
    if (!quiz) {
      throw new ApiError(404, 'Không tìm thấy bộ câu hỏi quiz.');
    }

    let correctCount = 0;
    const results = quiz.map((q) => {
      const submitted = payload.answers.find((a) => a.questionId === q.id);
      const isCorrect = submitted?.optionId === q.correctOptionId;
      if (isCorrect) {
        correctCount += 1;
        // If user previously got this wrong and now answers right, reduce error count
        if (memoryState.errors[q.id]) {
          delete memoryState.errors[q.id];
        }
      } else {
        const existing = memoryState.errors[q.id];
        memoryState.errors[q.id] = {
          questionId: q.id,
          lessonId: payload.lessonId,
          prompt: q.prompt,
          explanationVi: q.explanationVi,
          wrongCount: (existing?.wrongCount ?? 0) + 1,
        };
      }
      return {
        questionId: q.id,
        correct: isCorrect,
        explanationVi: q.explanationVi,
      };
    });

    const total = quiz.length;
    const scorePercent = Math.round((correctCount / total) * 100);
    const passed = scorePercent >= 80;
    let unlockedLessonId: string | undefined;

    memoryState.attemptCount += 1;

    if (passed) {
      if (!memoryState.completedLessonIds.includes(payload.lessonId)) {
        memoryState.completedLessonIds.push(payload.lessonId);
      }
      const idx = LESSON_ORDER_UNLOCK_CHAIN.indexOf(payload.lessonId);
      if (idx >= 0 && idx < LESSON_ORDER_UNLOCK_CHAIN.length - 1) {
        const nextId = LESSON_ORDER_UNLOCK_CHAIN[idx + 1];
        if (!memoryState.unlockedLessonIds.includes(nextId)) {
          memoryState.unlockedLessonIds.push(nextId);
          unlockedLessonId = nextId;
        }
      }

      // Award milestone badges
      if (
        payload.lessonId === 'kana-variations' &&
        !memoryState.badges.includes('Chinh phục Nhập môn Kana')
      ) {
        memoryState.badges.push('Chinh phục Nhập môn Kana');
      }
      if (
        payload.lessonId === 'n5-01' &&
        !memoryState.badges.includes('Khởi động N5')
      ) {
        memoryState.badges.push('Khởi động N5');
      }
      if (
        payload.lessonId === 'n5-review-1' &&
        !memoryState.badges.includes('Hoàn thành N5 Bài 1–5')
      ) {
        memoryState.badges.push('Hoàn thành N5 Bài 1–5');
      }
    }

    const response: QuizAttemptResponse = {
      scorePercent,
      correctCount,
      total,
      passed,
      results,
      ...(unlockedLessonId ? { unlockedLessonId } : {}),
    };

    memoryState.attemptCache[payload.attemptId] = response;
    saveState();
    return response;
  },

  async getProgress(): Promise<ProgressResponse> {
    return {
      completedLessonIds: [...memoryState.completedLessonIds],
      attemptCount: memoryState.attemptCount,
      dueReviewCount: getDueReviewsInternal().length,
      streakDays: memoryState.streakDays,
      badges: [...memoryState.badges],
    };
  },

  async getDueReviews(): Promise<ReviewDueResponse> {
    return {
      items: getDueReviewsInternal(),
    };
  },

  async submitReviewAnswer(payload: ReviewAnswerRequest): Promise<ReviewAnswerResponse> {
    const card = memoryState.reviewCards.find((c) => c.id === payload.id);
    if (!card) {
      throw new ApiError(404, 'Không tìm thấy thẻ ôn tập.');
    }
    const intervalsMs: Record<ReviewAnswerRequest['rating'], number> = {
      again: 10 * 60 * 1000, // 10 minutes
      hard: 12 * 60 * 60 * 1000, // 12 hours
      good: 24 * 60 * 60 * 1000, // 1 day
      easy: 4 * 24 * 60 * 60 * 1000, // 4 days
    };
    const delay = intervalsMs[payload.rating];
    if (!delay) {
      throw new ApiError(422, 'Mức đánh giá SRS không hợp lệ.');
    }
    const nextDueAt = new Date(Date.now() + delay).toISOString();
    card.dueAt = nextDueAt;
    saveState();
    return {
      id: card.id,
      nextDueAt,
    };
  },

  async getErrors(): Promise<ErrorsResponse> {
    return {
      items: Object.values(memoryState.errors).sort((a, b) => b.wrongCount - a.wrongCount),
    };
  },

  async lookupDictionary(term: string): Promise<DictionaryResponse> {
    const q = term.trim().toLowerCase();
    if (!q) return { items: [] };

    // Strictly search ONLY unlocked/reviewed vocabulary per docs/API.md
    const results: DictionaryResponse['items'] = [];
    const seen = new Set<string>();

    for (const lessonId of memoryState.unlockedLessonIds) {
      const detail = LESSON_DETAILS[lessonId];
      if (!detail) continue;
      for (const sec of detail.sections) {
        if (sec.type !== 'vocab' && sec.type !== 'kana' && sec.type !== 'kanji') continue;
        for (const item of sec.items) {
          const match =
            item.japanese.toLowerCase().includes(q) ||
            item.reading.toLowerCase().includes(q) ||
            item.meaningVi.toLowerCase().includes(q) ||
            q.includes(item.japanese.toLowerCase());
          if (match && !seen.has(item.japanese)) {
            seen.add(item.japanese);
            results.push({
              japanese: item.japanese,
              reading: item.reading,
              meaningVi: item.meaningVi,
            });
          }
        }
      }
    }

    return { items: results.slice(0, 12) };
  },
};
