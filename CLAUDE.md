# CLAUDE.md

@AGENTS.md

## Claude Code specifics

- Skills live in `.claude/skills/` (`payload`, `ui-ux-pro-max`, `reglass-visual-director`). Load
  `payload` before touching `src/collections`, `src/globals`, hooks or access functions.
- Commands (npm only): `npm run dev` · `npm run lint` · `npm run typecheck` · `npm test` ·
  `npm run test:e2e` · `npm run build` · `npm run migrate` · `npm run seed` · `npm run db:poc`.
- On Windows use `python` (not `python3`) for the ui-ux-pro-max search script.
- Integration tests reset `data/test.db` (from `test.env`); e2e resets `data/e2e.db`. Never point
  either at `.env`'s database or at Turso production.
- The Payload SQLite adapter runs **without transactions** (Payload's recommendation). Any new
  concurrency-sensitive write must use a single conditional `UPDATE … RETURNING` (see
  `src/services/sql.ts`) plus compensation, and must get a concurrency test.
- Payload Local API defaults to `overrideAccess: true`. When acting for a user or visitor, pass
  `overrideAccess: false` and `user`.
- Responses to the project owner are in Vietnamese; code, comments and commit messages in English;
  UI copy in Vietnamese.
