# NihonUp — implementation plan (screen list approved)
Requirements: docs/MVP.md. Screens: docs/design/SCREENS.md. Duy approved the 14-screen list. API contract: docs/API.md; implementation may begin within initial-release scope.
## Proposed architecture
React/Vite/TypeScript/Tailwind responsive PWA; FastAPI + PostgreSQL, migrations, isolated dev/test DB, anonymous cookie session initially. Media original/licensed; no paid external services or production deploy until approval. Confirm account sync/native app separately.
## Work phases — initial release
- T00 Dot: screen list approved; API contract documented.
- T01 Codex: backend skeleton, curriculum/lesson schema, session, test harness, API contract for daily plan, placement and unlock.
- T02 Anti: frontend skeleton + mobile navigation, style, mascot placeholder, onboarding, Today and roadmap mock screens.
- T03 Codex: original starter kana and 5 N5 lesson data + daily plan, quiz scoring, 80% unlock, SRS/error review, progress and tests.
- T04 Anti: lesson/skills/quiz/flashcard/error review/game interfaces; audio playback, recording with consent, accessible furigana/dark mode, mock API.
- T05 Codex: API tests, planning catch-up, review queue, validation, content provenance, initial teacher review checklist.
- T06 Anti: sole integrator; after independent tasks tested, merge PRs into develop only; integrate actual API, responsive PWA and E2E checks.
- T07 Codex: independent review of develop; verify end-to-end flow, content status, security/accessibility, remaining blockers. Later expand curriculum by level.
## Design/API gate
Use the approved scope and docs/API.md. Keep frontend mock fixtures aligned with the contract; no direct shared file edits. No assertion that simulated scores predict JLPT outcomes.
## Merge rules
Branches from develop: anti/frontend, codex/backend; all PRs target develop. Anti alone merges passing PRs into develop, never main. No force-push. In case of blockers or quota exhaustion record progress and stop.
