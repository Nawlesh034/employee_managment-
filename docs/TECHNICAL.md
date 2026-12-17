# Crystal People (Lite): Technical Overview

## Architecture
```
React SPA (Vite, Vercel) ──anon key──► Supabase Postgres (users, reviews, RLS)
        │
        └── supabase.functions.invoke('ai') ──► Edge Function "ai" (Deno)
                                                 ├─ reads history with service role
                                                 ├─ calls Gemini Flash (JSON output)
                                                 └─ reads/writes insights cache
```
The Gemini key exists only as an Edge Function secret. The function loads review history itself, so the model sees what is really in the database, not whatever the browser sends.

## Data model
| Table | Purpose |
|---|---|
| `users` | 1 manager + 20 employees (`role`, `title`) |
| `credentials` | demo passwords. No RLS policy, so the browser can't read it; only the `login()` SECURITY DEFINER RPC can |
| `reviews` | **one row per employee per month**: 3 scores (CHECK 1–5), `comment`, `ai_assisted`, `created_at`/`updated_at`, `UNIQUE(employee_id, month)` |
| `insights` | cached AI insight JSON per employee. Reused while it is newer than the latest saved review |

Submitting a review for a month that already has one updates it (upsert on `employee_id,month`), which also invalidates that employee's insights cache.

## AI flows
**Review Coach**: input: scores, draft notes, month. The server adds the last 3 reviews and works out the score changes in code, so the model doesn't have to do arithmetic. Gemini returns `{verdict, issues[{type, severity, quote, explanation, fix}], suggested_comment}`. Issue types are a fixed list: vague, score_mismatch, unexplained_change, not_actionable, bias, tone. The prompt forbids invented facts. Where details are missing, the model leaves `[placeholders]`, and the UI won't submit a comment that still contains them. The manager decides whether to use the suggestion, and `ai_assisted` records whether they did.

**Growth Insights**: input: all of an employee's reviews. Output: `{headline, trend, summary, strength, focus_areas[{title, why, evidence_quote, evidence_month, next_step}]}`. Every focus area must quote the manager's own words, so the employee can check it against the timeline. The result is cached and only regenerated when a review is added or edited, which keeps free-tier usage at about one call per employee per month.

**Employee Summary** (manager): input: all of one employee's reviews. Output: `{headline, trend, summary, strengths[], concerns[], suggested_actions[]}`, written for the manager. Generated only when the manager clicks "Summarize with AI", and not cached.

**Reports** (no AI): `src/lib/report.js` builds a per-employee report in the browser as PDF (jsPDF), Excel (SheetJS) or CSV, all from the same rows so the numbers match.

All prompts include an example of the JSON we want back, and Gemini is told to answer in JSON only, so the UI gets structured fields rather than free text. Each Gemini call has a 25-second timeout. If the main model (`gemini-flash-latest`) is busy (503), rate-limited (429) or slow, the function retries with `gemini-flash-lite-latest`. If both fail, the UI shows a clear message and the core review flow still works.

## Security trade-offs (prototype)
- The brief allows hardcoded users, so there is no Supabase Auth. The session is the user row in localStorage. Passwords can't be read by the browser, but RLS lets the anon key read and write all reviews.
- The Edge Function is deployed with `--no-verify-jwt` and accepts any caller.
- **For production:** Supabase Auth, RLS (employees read only their own rows, managers write only their team's), JWT-verified function, and per-user rate limiting.

## Limitations
Single manager; no team hierarchy; no audit trail of edits; AI output is not evaluated against a test set.
