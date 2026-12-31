import { beforeEach, describe, expect, it } from 'vitest';
import { ApiError, mockApi, resetMockState } from '../mocks/mockApi';

describe('Mock API contract v1 (docs/API.md)', () => {
  beforeEach(() => {
    resetMockState();
  });

  it('validates minutesPerDay 30..60 on POST /session and returns Asia/Ho_Chi_Minh timezone', async () => {
    await expect(
      mockApi.createSession({ goal: 'N5', minutesPerDay: 15, placement: 'zero' }),
    ).rejects.toMatchObject({ status: 422 });

    const session = await mockApi.createSession({
      goal: 'N3',
      examDate: '2027-07-04',
      minutesPerDay: 45,
      placement: 'zero',
    });
    expect(session.learnerId).toBeTruthy();
    expect(session.goal).toBe('N3');
    expect(session.minutesPerDay).toBe(45);
    expect(session.timezone).toBe('Asia/Ho_Chi_Minh');
  });

  it('enforces 80% pass unlock and idempotent attemptId on POST /quiz/attempts', async () => {
    // Locked lesson returns 409
    await expect(mockApi.getLessonDetail('kana-katakana')).rejects.toBeInstanceOf(ApiError);
    await expect(mockApi.getLessonDetail('kana-katakana')).rejects.toMatchObject({ status: 409 });

    // Unknown lesson returns 404
    await expect(mockApi.getLessonDetail('unknown-lesson')).rejects.toMatchObject({ status: 404 });

    // Failing quiz (<80%) keeps next lesson locked and records errors
    const failRes = await mockApi.submitQuizAttempt({
      lessonId: 'kana-hiragana',
      attemptId: 'att-fail-1',
      answers: [
        { questionId: 'q-h-1', optionId: 'a' },
        { questionId: 'q-h-2', optionId: 'a' },
        { questionId: 'q-h-3', optionId: 'a' },
        { questionId: 'q-h-4', optionId: 'a' },
        { questionId: 'q-h-5', optionId: 'a' },
      ],
    });
    expect(failRes.passed).toBe(false);
    expect(failRes.scorePercent).toBe(20);
    expect(failRes.unlockedLessonId).toBeUndefined();

    const errorsAfterFail = await mockApi.getErrors();
    expect(errorsAfterFail.items.length).toBe(4);

    // Passing quiz (>=80%) unlocks kana-katakana
    const passRes = await mockApi.submitQuizAttempt({
      lessonId: 'kana-hiragana',
      attemptId: 'att-pass-1',
      answers: [
        { questionId: 'q-h-1', optionId: 'a' },
        { questionId: 'q-h-2', optionId: 'b' },
        { questionId: 'q-h-3', optionId: 'b' },
        { questionId: 'q-h-4', optionId: 'c' },
        { questionId: 'q-h-5', optionId: 'c' },
      ],
    });
    expect(passRes.passed).toBe(true);
    expect(passRes.scorePercent).toBe(100);
    expect(passRes.unlockedLessonId).toBe('kana-katakana');

    // Re-submitting same attemptId is idempotent and does not increment attemptCount
    const progressBefore = await mockApi.getProgress();
    const repeatRes = await mockApi.submitQuizAttempt({
      lessonId: 'kana-hiragana',
      attemptId: 'att-pass-1',
      answers: [],
    });
    const progressAfter = await mockApi.getProgress();
    expect(repeatRes).toEqual(passRes);
    expect(progressAfter.attemptCount).toBe(progressBefore.attemptCount);
  });

  it('returns only own reviewed vocabulary in GET /dictionary and marks N4/N3 locked', async () => {
    // Initially only kana-hiragana is unlocked, so N5 lesson 5 word 電車 must not appear yet
    const dictBefore = await mockApi.lookupDictionary('電車');
    expect(dictBefore.items).toHaveLength(0);

    const dictKana = await mockApi.lookupDictionary('あ');
    expect(dictKana.items.length).toBeGreaterThan(0);

    const n4Lessons = await mockApi.getLessons('N4');
    const n3Lessons = await mockApi.getLessons('N3');
    expect(n4Lessons.items.every((l) => l.locked)).toBe(true);
    expect(n3Lessons.items.every((l) => l.locked)).toBe(true);
  });
});
