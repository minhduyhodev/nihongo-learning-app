# Status — screen list approved (2027-01-01)
Initial release: complete introductory kana + 5 N5 lessons. Read docs/MVP.md and docs/API.md.
| Task | Owner | Dependency | Status |
|---|---|---|---|
| T00 Screen list + API contract | Dot | approval | DONE |
| T01 Backend scaffold | Codex | T00 | READY |
| T02 Frontend scaffold | Anti | T00 | READY |
| T03 Learning logic/content | Codex | T01 | TODO |
| T04 Learning UI | Anti | T02 | TODO |
| T05 Backend tests and review | Codex | T03 | TODO |
| T06 Integrate | Anti | T04,T05 | BLOCKED |
| T07 Independent review | Codex | T06 | TODO |
Anti alone merges passing PRs into develop. Never touch main. Log task results; no false PASS or unreviewed content claims.
