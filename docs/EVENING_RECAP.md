# Evening recap — every night, what replied?

## In the app
Applications section → set each status (sent/reply/interview/rejected/offer) and reply note, or import CSV:
`company,title,status,sentAt,replyAt,replyNote`
Then **Generate tonight's recap**: sent today, replies today, waiting list oldest first, interviews, tomorrow actions.

## With an agent (Claude / Muse / cron)
Schedule a daily evening run (e.g. 20:00) with this prompt:

> Read my exported job-hunt data (JSON/CSV I provide or my connected mailbox with my consent). Compare with yesterday. Report only: new replies with company and next step, interviews, applications waiting 7+ days to follow up, and tomorrow's top 3 actions. Never send or reply to any email without my exact validation. If nothing changed, say so in one line.

Mailbox access requires your own connected account and consent in that platform; this repo never reads email by itself and stores no credentials.
