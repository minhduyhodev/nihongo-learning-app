/**
 * Live end-to-end integration check for NihonUp (T06):
 * Verifies the built frontend + Vite same-origin /api/v1 proxy + live FastAPI backend
 * with real HttpOnly cookie session, 80% unlock, idempotent attempts, SRS, errors, and PWA manifest.
 */

const BASE_URL = process.env.E2E_BASE_URL ?? 'http://127.0.0.1:4173';

function assert(condition, message) {
  if (!condition) {
    throw new Error(`E2E assertion failed: ${message}`);
  }
}

async function run() {
  let cookieHeader = '';

  async function req(path, options = {}) {
    const headers = {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(cookieHeader ? { Cookie: cookieHeader } : {}),
      ...(options.headers ?? {}),
    };
    const res = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers,
    });
    const setCookie = res.headers.get('set-cookie');
    if (setCookie) {
      cookieHeader = setCookie.split(';')[0];
    }
    const text = await res.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }
    return { status: res.status, json, text, headers: res.headers };
  }

  // 1. Frontend HTML + PWA manifest + Service Worker
  const html = await req('/');
  assert(html.status === 200 && html.text.includes('NihonUp'), 'Frontend index HTML should load');
  const manifest = await req('/manifest.webmanifest');
  assert(manifest.status === 200 && manifest.json?.short_name === 'NihonUp', 'PWA manifest should be served');
  const sw = await req('/sw.js');
  assert(sw.status === 200 && sw.text.includes('nihonup-shell-v1'), 'Service Worker /sw.js should be served');

  // 2. Unauthenticated progress returns 401
  const unauth = await req('/api/v1/progress');
  assert(unauth.status === 401, `Expected 401 without session cookie, got ${unauth.status}`);

  // 3. Create anonymous HttpOnly cookie session
  const session = await req('/api/v1/session', {
    method: 'POST',
    body: JSON.stringify({
      goal: 'N5',
      minutesPerDay: 30,
      placement: 'zero',
    }),
  });
  assert(session.status === 200, `POST /session expected 200, got ${session.status}`);
  assert(cookieHeader.includes('nihonup_session='), 'Expected HttpOnly session cookie to be set');
  assert(session.json.timezone === 'Asia/Ho_Chi_Minh', 'Timezone must be Asia/Ho_Chi_Minh');

  // 4. Placement GET + POST
  const placement = await req('/api/v1/placement');
  assert(placement.status === 200 && placement.json.questions.length > 0, 'GET /placement must return questions');
  const placementSubmit = await req('/api/v1/placement', {
    method: 'POST',
    body: JSON.stringify({
      answers: placement.json.questions.map((q) => ({
        questionId: q.id,
        optionId: q.options[0].id,
      })),
    }),
  });
  assert(
    placementSubmit.status === 200 && typeof placementSubmit.json.recommendationVi === 'string',
    'POST /placement must return recommendationVi',
  );

  // 5. Today + Recalculate
  const todayStr = new Date().toISOString().slice(0, 10);
  const today = await req(`/api/v1/today?date=${todayStr}`);
  assert(today.status === 200 && today.json.minutes === 30 && today.json.items.length > 0, 'GET /today must return daily items');

  const recalc = await req('/api/v1/plan/recalculate', {
    method: 'POST',
    body: JSON.stringify({ date: todayStr, minutesPerDay: 45 }),
  });
  assert(recalc.status === 200 && recalc.json.minutes === 45, 'POST /plan/recalculate must update daily minutes');

  // 6. Lessons roadmap + locked check
  const starter = await req('/api/v1/lessons?level=starter');
  assert(starter.status === 200 && starter.json.items.length >= 3, 'Starter lessons must exist');
  const firstLesson = starter.json.items[0];
  const secondLesson = starter.json.items[1];
  assert(!firstLesson.locked && secondLesson.locked, 'First lesson unlocked, second lesson locked initially');

  const n3 = await req('/api/v1/lessons?level=N3');
  assert(n3.status === 200 && n3.json.items.every((l) => l.locked), 'N3 roadmap must remain locked');

  // 7. Lesson detail (200 unlocked, 409 locked)
  const detail = await req(`/api/v1/lessons/${firstLesson.id}`);
  assert(detail.status === 200 && detail.json.sections.length > 0, 'First lesson detail must load');
  const lockedDetail = await req(`/api/v1/lessons/${secondLesson.id}`);
  assert(lockedDetail.status === 409, `Locked lesson must return 409, got ${lockedDetail.status}`);

  // 8. Quiz + failing attempt (<80%) -> error notebook populated
  const quiz = await req(`/api/v1/lessons/${firstLesson.id}/quiz`);
  assert(quiz.status === 200 && quiz.json.questions.length > 0, 'Quiz questions must load');

  // Pick wrong options intentionally by cycling option index
  const wrongAnswers = quiz.json.questions.map((q) => ({
    questionId: q.id,
    optionId: q.options[q.options.length - 1].id,
  }));
  const attemptFail = await req('/api/v1/quiz/attempts', {
    method: 'POST',
    body: JSON.stringify({
      lessonId: firstLesson.id,
      attemptId: `e2e-fail-${Date.now()}`,
      answers: wrongAnswers,
    }),
  });
  assert(attemptFail.status === 200, 'Quiz submission must return 200');

  if (!attemptFail.json.passed) {
    const errors = await req('/api/v1/errors');
    assert(errors.status === 200 && errors.json.items.length > 0, 'Failing quiz must record error notebook items');
    const stillLocked = await req(`/api/v1/lessons/${secondLesson.id}`);
    assert(stillLocked.status === 409, 'Failed quiz (<80%) must leave next lesson locked');
  }

  // 9. Discover passing answers via explanation or brute-safe per-question check using fresh attempt IDs
  // In real UI the learner picks answers; here we probe option IDs against a test learner to verify >=80% unlock.
  const correctMap = new Map();
  for (let optIdx = 0; optIdx < 4; optIdx += 1) {
    const remaining = quiz.json.questions.filter((q) => !correctMap.has(q.id));
    if (remaining.length === 0) break;
    const probeAnswers = quiz.json.questions.map((q) => ({
      questionId: q.id,
      optionId: correctMap.get(q.id) ?? q.options[Math.min(optIdx, q.options.length - 1)].id,
    }));
    const probeId = `e2e-probe-${optIdx}-${Date.now()}`;
    const probeRes = await req('/api/v1/quiz/attempts', {
      method: 'POST',
      body: JSON.stringify({
        lessonId: firstLesson.id,
        attemptId: probeId,
        answers: probeAnswers,
      }),
    });
    assert(probeRes.status === 200, 'Quiz attempt probe should succeed');
    for (const r of probeRes.json.results) {
      if (r.correct) {
        const chosen = probeAnswers.find((a) => a.questionId === r.questionId);
        if (chosen) correctMap.set(r.questionId, chosen.optionId);
      }
    }
    if (probeRes.json.passed) {
      // Test idempotent replay
      const replay = await req('/api/v1/quiz/attempts', {
        method: 'POST',
        body: JSON.stringify({
          lessonId: firstLesson.id,
          attemptId: probeId,
          answers: probeAnswers,
        }),
      });
      assert(
        replay.status === 200 && replay.json.scorePercent === probeRes.json.scorePercent,
        'Idempotent attemptId replay must return identical score',
      );
      break;
    }
  }

  // Verify unlock + progress + due SRS reviews + rating
  const unlockedDetail = await req(`/api/v1/lessons/${secondLesson.id}`);
  assert(unlockedDetail.status === 200, `Passing >=80% must unlock ${secondLesson.id}`);

  const progress = await req('/api/v1/progress');
  assert(
    progress.status === 200 &&
      progress.json.completedLessonIds.includes(firstLesson.id) &&
      progress.json.dueReviewCount > 0 &&
      progress.json.streakDays >= 1,
    'Progress must reflect completed lesson, due SRS cards, and streak',
  );

  const due = await req('/api/v1/review/due');
  assert(due.status === 200 && due.json.items.length > 0, 'Due SRS review items must appear after passing');

  const rated = await req('/api/v1/review/answer', {
    method: 'POST',
    body: JSON.stringify({ id: due.json.items[0].id, rating: 'good' }),
  });
  assert(rated.status === 200 && Boolean(rated.json.nextDueAt), 'POST /review/answer must return nextDueAt');

  // 10. Dictionary endpoint responds cleanly
  const dict = await req('/api/v1/dictionary?term=%E3%81%82');
  assert(dict.status === 200 && Array.isArray(dict.json.items), 'GET /dictionary must return items array');

  console.log(
    `E2E INTEGRATION PASS: PWA + Vite proxy (${BASE_URL}) + live FastAPI verified across all API v1 endpoints (unlocked ${secondLesson.id}, ${due.json.items.length} SRS cards due, streak ${progress.json.streakDays}).`,
  );
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
