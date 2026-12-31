import { ApiError, mockApi } from '../mocks/mockApi';
import type {
  CurriculumLevel,
  DictionaryResponse,
  ErrorsResponse,
  LessonDetail,
  LessonQuizResponse,
  LessonsResponse,
  PlacementResponse,
  PlacementSubmitRequest,
  PlacementSubmitResponse,
  PlanRecalculateRequest,
  ProgressResponse,
  QuizAttemptRequest,
  QuizAttemptResponse,
  ReviewAnswerRequest,
  ReviewAnswerResponse,
  ReviewDueResponse,
  SessionRequest,
  SessionResponse,
  TodayResponse,
} from '../types/api';

const API_BASE = '/api/v1';

let modeOverride: 'live' | 'mock' | null = null;
let baseOriginOverride = '';

export function configureApiClient(options: { mode?: 'live' | 'mock' | null; baseOrigin?: string }) {
  if (options.mode !== undefined) {
    modeOverride = options.mode;
  }
  if (options.baseOrigin !== undefined) {
    baseOriginOverride = options.baseOrigin;
  }
}

export function isMockMode(): boolean {
  if (modeOverride !== null) {
    return modeOverride === 'mock';
  }
  if (import.meta.env.VITE_API_MODE === 'mock') {
    return true;
  }
  if (import.meta.env.VITE_API_MODE === 'live') {
    return false;
  }
  // Default to live /api/v1 in dev/prod; use mock in isolated unit tests unless overridden
  return import.meta.env.MODE === 'test';
}

async function httpRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${baseOriginOverride}${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    let message = `Yêu cầu thất bại (${response.status})`;
    try {
      const body = (await response.json()) as { detail?: string | Array<{ msg?: string }>; message?: string };
      if (typeof body.detail === 'string') {
        message = body.detail;
      } else if (Array.isArray(body.detail) && body.detail[0]?.msg) {
        message = body.detail[0].msg;
      } else if (body.message) {
        message = body.message;
      }
    } catch {
      // Fallback to status message
    }
    throw new ApiError(response.status, message);
  }

  return (await response.json()) as T;
}

export const api = {
  createSession(payload: SessionRequest): Promise<SessionResponse> {
    if (isMockMode()) return mockApi.createSession(payload);
    return httpRequest<SessionResponse>('/session', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getPlacement(): Promise<PlacementResponse> {
    if (isMockMode()) return mockApi.getPlacement();
    return httpRequest<PlacementResponse>('/placement');
  },

  submitPlacement(payload: PlacementSubmitRequest): Promise<PlacementSubmitResponse> {
    if (isMockMode()) return mockApi.submitPlacement(payload);
    return httpRequest<PlacementSubmitResponse>('/placement', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getToday(date: string): Promise<TodayResponse> {
    if (isMockMode()) return mockApi.getToday(date);
    return httpRequest<TodayResponse>(`/today?date=${encodeURIComponent(date)}`);
  },

  recalculatePlan(payload: PlanRecalculateRequest): Promise<TodayResponse> {
    if (isMockMode()) return mockApi.recalculatePlan(payload);
    return httpRequest<TodayResponse>('/plan/recalculate', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getLessons(level?: CurriculumLevel): Promise<LessonsResponse> {
    if (isMockMode()) return mockApi.getLessons(level);
    const query = level ? `?level=${encodeURIComponent(level)}` : '';
    return httpRequest<LessonsResponse>(`/lessons${query}`);
  },

  getLessonDetail(id: string): Promise<LessonDetail> {
    if (isMockMode()) return mockApi.getLessonDetail(id);
    return httpRequest<LessonDetail>(`/lessons/${encodeURIComponent(id)}`);
  },

  getLessonQuiz(id: string): Promise<LessonQuizResponse> {
    if (isMockMode()) return mockApi.getLessonQuiz(id);
    return httpRequest<LessonQuizResponse>(`/lessons/${encodeURIComponent(id)}/quiz`);
  },

  submitQuizAttempt(payload: QuizAttemptRequest): Promise<QuizAttemptResponse> {
    if (isMockMode()) return mockApi.submitQuizAttempt(payload);
    return httpRequest<QuizAttemptResponse>('/quiz/attempts', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getProgress(): Promise<ProgressResponse> {
    if (isMockMode()) return mockApi.getProgress();
    return httpRequest<ProgressResponse>('/progress');
  },

  getDueReviews(): Promise<ReviewDueResponse> {
    if (isMockMode()) return mockApi.getDueReviews();
    return httpRequest<ReviewDueResponse>('/review/due');
  },

  submitReviewAnswer(payload: ReviewAnswerRequest): Promise<ReviewAnswerResponse> {
    if (isMockMode()) return mockApi.submitReviewAnswer(payload);
    return httpRequest<ReviewAnswerResponse>('/review/answer', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getErrors(): Promise<ErrorsResponse> {
    if (isMockMode()) return mockApi.getErrors();
    return httpRequest<ErrorsResponse>('/errors');
  },

  lookupDictionary(term: string): Promise<DictionaryResponse> {
    if (isMockMode()) return mockApi.lookupDictionary(term);
    return httpRequest<DictionaryResponse>(`/dictionary?term=${encodeURIComponent(term)}`);
  },
};

export { ApiError };
