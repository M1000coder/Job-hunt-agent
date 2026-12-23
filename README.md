# Job Hunt Agent v3

[![M8ven Score](https://m8ven.ai/badge/mcp/m1000coder/job-hunt-agent)](https://m8ven.ai/mcp/m1000coder/job-hunt-agent?s=readme)

![hero](assets/hero.svg)

**Answer a questionnaire, get matched job proposals, approve each one, send a validated email, track replies, read your evening recap.**

Free, MIT, local-first. Works with Claude, ChatGPT, Gemini, Grok, Copilot, Cursor, Windsurf, Cline, Continue, Aider, Ollama/local models, Muse and any agent that reads Markdown/JSON/MCP.

## Quick start
1. Open `index.html` in a browser (or enable GitHub Pages: Settings → Pages → `main` / root).
2. Fill the questionnaire: titles, skills, location, remote, contract, salary, exclusions, summary, CV text. It stays in your browser.
3. Click **Fetch** — 5 free public sources Remote OK, Arbeitnow, Remotive, Jobicy, The Muse — deduplicated across sources, new strong matches flagged as alerts (credited, links back to original postings).
4. Each proposal shows a match score with reasons and gaps. **Accept** or **Reject**.
5. On accept, read and edit the exact email, tick validation, then open it in your mail app or Gmail. Nothing is ever sent automatically.
6. Track applications and replies, import CSV, generate the **evening recap**.

## LinkedIn (official route only)
The app builds your official LinkedIn job-search link from your criteria. Open it, then use LinkedIn **Set alert** for daily/weekly emails. There is no public LinkedIn job-search API and scraping/auto-apply violates LinkedIn terms — this project does neither.

## More sources (free keys)
France Travail (free account, OAuth2, reuse licence) and Adzuna (free app_id/app_key, personal job search, attribution) — step by step in `docs/SOURCES.md`.

## Evening recap automation
See `docs/EVENING_RECAP.md`: a daily agent/cron prompt for Claude/Muse that checks your tracked applications and replies and summarizes the day. Replies are recorded by you or imported by CSV — no mailbox is read without your own connected account and consent.

## Agent exports
- `agents/AGENTS.md` — universal agent instructions
- `agents/CLAUDE.md`, `agents/GEMINI.md` — platform files
- `mcp/server.js` — zero-dependency local MCP server (score jobs, draft mail, evening recap)

## Honest limits
Match scores are heuristics, not guarantees. Free feeds cover their own listings only and may block browser CORS — failures are shown, never faked. Always verify the original posting before applying.

## Tests
`node tests/test.js`

## v2 additions
- **CV analysis**: paste text or upload PDF/TXT — skills detected, contact extracted, concrete tips. PDF extraction is local and best-effort; scanned/compressed PDFs ask you to paste text.
- **Smarter scoring**: skills, title, location/remote, contract, salary parsed from the posting (`45-55k`, `3000 €/mois`…) vs your target.
- **Letter variants**: short / formal / creative — you still validate the exact text before anything opens in your mail app.
- **Interview prep** per proposal: pitch, likely questions, gaps to prepare, checklist.
- **Follow-ups**: applications waiting 7+ days listed with a polite draft; export follow-ups + interviews as `.ics` calendar.
- **Reply classification**: paste a recruiter reply → interview / offer / rejected / test / info request + next action.
- **Dashboard**: reply rate, average reply time, pipeline by status.
- **LinkedIn official export import**: Positions/Skills/Profile CSV from LinkedIn's own data download, parsed locally.
- **MCP**: 12 tools (score, draft, variants, prep, follow-ups, classify, stats, alerts, CV analysis, dedupe, recap, LinkedIn link).

## v3 — maximum compatibility + precise matching
- **24 interface languages** (auto-detected, RTL Arabic/Persian), job-language detection, letters in 7 languages auto-matched to the posting.
- **Precise adaptive questionnaire**: 31 weighted fields (seniority, must-haves, languages+levels, achievements with numbers, portfolio, work authorisation, timezone, day rate, benefits, dream/blocked companies, deal-breakers…) + completeness score + adaptive follow-up questions.
- **Search everywhere**: 93 targeted sources / 29 countries — public services, aggregators, small-ads/local sites, remote, startup, freelance, sector boards — as official search links with alerts. No scraping, no auto-apply.
- **Best exact job ranking**: must-haves, hard deal-breaker/blocked filters, target companies, values, benefits, sector, seniority, posting language.
- **Company research**: public links (official site, Wikipedia/Wikidata, registries, news), signals + stack from the posting, hooks, questions to ask.
- **Masterclass letter**: hook + proof bullets with your numbers + matched skills + CTA + portfolio PS + quality score/warnings + 3 subjects. Exact-text validation before mail/Gmail — never blind auto-send.
- **Agents everywhere**: 17 platform instruction files + 7 MCP configs + OpenAI/Anthropic/Gemini tool schemas + OpenAPI; MCP now 22 tools.
- **17 programming-language SDK examples** (JS/TS/Python/Bash/PowerShell/Go/Rust/Java/C#/PHP/Ruby/Swift/Kotlin/Dart/Lua/R/Julia).
- **Formats**: import CSV/TSV/JSON/NDJSON/XML/RSS/YAML/Markdown (auto-detect); export JSON/CSV/TSV/Markdown/YAML/XML/HTML/NDJSON/ICS.
- **PWA offline + accessibility**: installable, mobile, skip link, aria-live, focus, reduced motion, high contrast, print.
- Docs: `docs/COMPATIBILITY.md`, `docs/QUESTIONNAIRE.md`, `docs/SOURCES_DIRECTORY.md`, `docs/LETTER_MASTERCLASS.md`.
