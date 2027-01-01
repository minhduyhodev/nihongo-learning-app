# Anti work log

## T02 — Frontend scaffold, mobile nav, S01–S04
- Scope: Vite/React/TS/Tailwind PWA, API v1 types & stateful mock, Mochi-kun placeholder, S01 Onboarding, S02 Placement, S03 Today, S04 Roadmap.
- Checks: `npm run lint` PASS (0 err/0 warn), `npm run test` PASS (5/5), `npm run build` PASS.
- Commit: `740c30a` (branch `anti/frontend`, merged to `develop` via PR #3).
- Blockers: None.

## T04 — Learning, Skills, Quiz, Review, Games, Exam & Profile UI (S05–S14)
- Scope: S05 Kana + canvas, S06 Lesson, S07 Skills (audio speed/subtitles, dictionary tap, consent-gated local mic recording, writing), S08 Quiz >=80% unlock, S09 SRS, S10 Errors, S11 4 games, S12 Exam sample+disclaimer, S13 Japan map, S14 Furigana/Dark mode.
- Checks: `npm ci && npm run lint && npm run test && npm run build` PASS (4 files, 8/8 tests, 0 lint warnings).
- Commit: `36d59ce` (branch `anti/frontend`, merged to `develop` via PR #3).
- Blockers: None.

## T06 — Integration (merge PR #2 & PR #3, live API wiring & E2E verification)
- Scope: Verified & merged Codex PR #2 (`0bebeb1`) and Anti PR #3 (`76c7497`) into `develop`; wired Vite proxy to FastAPI `:8100`, switched runtime default to live `/api/v1` cookie sessions, aligned Kana/Review/Today routing & `scripts/e2e-integration.mjs`.
- Checks: Frontend `lint/test/build` PASS (8/8); Backend `pytest` (32/32) + `ruff check .` PASS; Live E2E (`vite preview :4173` -> FastAPI `:8100` isolated SQLite) PASS across all API v1 endpoints + PWA manifest.
- Notes: Content remains provisional awaiting teacher review (`backend/CONTENT_REVIEW.md`); dictionary stays empty until words are approved; `main` untouched; ready for Codex T07 review on `develop`.
- Blockers: None.

## T07-fix — P1 MediaRecorder cleanup, P2 SW offline shell, P3 Profile switches
- Scope: `SkillsPage.tsx` (stop recorder & all tracks on consent revoke/tab switch/pagehide/unmount & pending `getUserMedia`); `main.tsx` + `public/sw.js` + `pwa.ts` (SW offline reload for shell/assets, zero `/api/*` caching); `ProfilePage.tsx` (`aria-labelledby` + `aria-describedby` for both switches).
- Checks: `npm ci && npm run lint && npm run test && npm run build` PASS (5 files, 13/13 tests); live E2E PASS; real browser mobile (390×844) + offline reload PASS (shell/assets cached, `/api/v1/progress` bypassed).
- Branch: `anti/fix-t07` (PR targeting `develop`, awaiting Codex review before merge).
- Blockers: None.

