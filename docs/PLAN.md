# NihonUp MVP
## Scope
Vietnamese UI, mobile-first web learning app: kana (hiragana/katakana), N5/N4/N3 roadmap, vocabulary, kanji, grammar, listening exercises, quiz, spaced review, progress. First deliver end-to-end vertical slices and original reviewed sample lessons for each level; full N3 coverage follows content review.
## Architecture (proposed)
Frontend: React + Vite + TypeScript + Tailwind. Backend: FastAPI + SQLAlchemy/Alembic + PostgreSQL; local/dev Docker Compose or isolated test DB, no production dependency. Anonymous progress session with HttpOnly cookie; no billing or AI inference initially.
Frontend uses mock API fixtures until backend integration. Use same-origin /api proxy in development; never expose secrets.
## API contract v1 (freeze for parallel tasks)
GET /api/v1/lessons?level=starter|N5|N4|N3 -> {items:[{id,level,type,title,description}]}; type=kana|vocab|kanji|grammar|listening.
GET /api/v1/lessons/{id} -> {id,level,type,title,description,items:[{id,japanese,reading,meaningVi,exampleJa,exampleVi,audioUrl?}]}
GET /api/v1/lessons/{id}/quiz -> {questions:[{id,prompt,options:[{id,text}]}]}
POST /api/v1/quiz/attempts {lessonId,answers:[{questionId,optionId}]} -> {score,total,results:[{questionId,correct,explanationVi}]}
GET /api/v1/progress -> {completedLessonIds,attemptCount,reviewDueLessonIds}
POST /api/v1/progress/complete {lessonId} -> {completedLessonIds,attemptCount,reviewDueLessonIds}
Backend validates IDs, scores server-side, uses anonymous session; 404 for unknown IDs; 422 invalid payload. No keys or real user data in fixtures.
## Task roadmap
- T01 Codex: scaffold backend, dependency locks, migrations, schema, dev DB, test runner.
- T02 Anti: scaffold frontend, shared UI, navigation, responsive dashboard/roadmap, mock contract.
- T03 Codex: lesson catalog, starter/N5/N4/N3 sample content, quiz/progress API; validate Japanese and source provenance.
- T04 Anti: lesson, flashcards, grammar/kanji, listening, quiz and progress screens using mock fixtures; accessibility.
- T05 Codex: server scoring, review queue, session and tests; backend API docs.
- T06 Anti + Codex sequential: once Anti reviews, tests and merges independent PRs into develop, integrate frontend against real API, run end-to-end test.
- T07 Codex review: security, content review, responsive + build/test checks, report remaining coverage. Expand curriculum only after sample flows pass.
## Git integration
Both agents start from develop and use separate feature branches. Anti alone merges passing PRs into develop; do not target or merge main. Rebase/refresh from develop before integration. No force-push or broad conflict resolution.
## Acceptance
Build/lint/test pass; Vietnamese UI works on desktop/mobile, starter lessons playable, quiz scoring and progress persist across reload, empty/error states, no private secrets or copied materials, PR with test evidence and limits.
