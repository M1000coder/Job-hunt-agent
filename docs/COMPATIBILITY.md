# Compatibility matrix — Job Hunt Agent v3

## Interface languages (24, selectable, auto-detected, RTL supported)
English, Français, Español, Deutsch, Italiano, Português, Nederlands, Polski, Русский, Українська, العربية (RTL), فارسی (RTL), हिन्दी, 中文， 日本語， 한국어, Türkçe, Bahasa Indonesia, Tiếng Việt, Svenska, Dansk, Suomi, Čeština, Ελληνικά.
Job-posting language detection: en/fr/es/de/it/pt/nl/pl + script detection ja/ko/zh/ar/ru/uk/hi/el. Letter generation: en/fr/es/de/it/pt/nl (auto = job language).

## Browsers / devices
Modern Chrome, Edge, Firefox, Safari (desktop + iOS/Android), PWA installable, offline app shell (service worker), responsive mobile layout, 44px touch targets, print stylesheet. No build step, no dependencies: open `index.html` or GitHub Pages.

## Accessibility
Skip link, landmarks + aria-labelledby, aria-live status regions, visible focus, prefers-reduced-motion, prefers-contrast, 16px inputs (no iOS zoom), RTL layout, noscript notice.

## AI agents / platforms (agents/)
AGENTS.md (universal), CLAUDE.md, GEMINI.md, CHATGPT.md, GROK.md, PERPLEXITY.md, MISTRAL.md, DEEPSEEK.md, QWEN.md, COPILOT.md, CURSOR.md + cursor-rules.mdc, WINDSURF.md, CLINE.md, CONTINUE.md + continue-config.yaml, AIDER.md + aider.conf.yml, OPENCLAW.md, MUSE.md, ollama-Modelfile (local models).
MCP configs: Claude Desktop, Cursor, VS Code, Windsurf, Cline, Gemini, Codex. Function-calling schemas: OpenAI, Anthropic, Gemini + OpenAPI description (schemas/).

## MCP tools (22, zero dependency, stdio)
score_job, draft_mail, evening_recap, analyze_cv, dedupe_jobs, letter_variants, interview_prep, followups_due, classify_reply, dashboard_stats, new_alerts, linkedin_search_url, profile_completeness, adaptive_questions, targeted_search_links, rank_jobs_exact, company_research, masterclass_letter, detect_language, parse_any_format, export_format, ui_languages.

## Programming languages (examples/, 17)
JavaScript, TypeScript, Python, Bash, PowerShell, Go, Rust, Java, C#, PHP, Ruby, Swift, Kotlin, Dart, Lua, R, Julia — each calls the local MCP server over stdio JSON-RPC. JS/Python/Bash examples executed in validation.

## Import / export formats
Import auto-detect: CSV, TSV, JSON, NDJSON/JSONL, XML, RSS/Atom, YAML (subset), Markdown table. Export: JSON, CSV, TSV, Markdown, YAML, XML, HTML, NDJSON + ICS calendar. LinkedIn official data-export CSV import.

## Honest limits
Search links open official sites (no scraping, no auto-apply — against platform terms). Letters use only facts you entered; company hooks must be verified via the research links. UI translations cover the core interface; long docs are English.
