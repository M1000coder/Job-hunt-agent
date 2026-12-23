// MCP contract tests: every tool is named, annotated, listed, and callable.
// All 22 handlers are local pure functions: they never send mail, write files,
// or fetch the network (link tools only construct URLs for the user to open).
const assert = require('assert');
const { spawnSync } = require('child_process');
const path = require('path');

const profile = {
  name: 'Alex', email: 'a@b.c', titles: ['video editor'],
  skills: ['Premiere', 'TikTok'], mustSkills: ['Premiere'],
  achievements: ['+40% views in 3 months with Premiere edits'],
  languages: ['French native', 'English B2'], countries: ['FR'],
  location: 'Lille', remote: true, contract: 'CDI',
  portfolio: 'https://example.com/work', summary: 'Video editor.'
};
const job = {
  title: 'Video Editor', company: 'Studio', location: 'Lille Remote',
  description: 'Premiere TikTok CDI remote. We are looking for an editor with experience to join our team.'
};
const applications = [
  { company: 'Studio', title: 'Editor', status: 'reply', sentAt: '2026-12-18T10:00', replyAt: '2026-12-19T09:00', replyNote: 'Interview' },
  { company: 'Co', title: 'Dev', status: 'sent', sentAt: '2026-12-01T10:00' }
];

// One explicit case per MCP tool, keyed by the exact tool name.
const cases = {
  score_job: { profile, job },
  draft_mail: { profile, job },
  evening_recap: { applications },
  analyze_cv: { text: 'JavaScript Python React, 5 years experience, a@b.c' },
  dedupe_jobs: { jobs: [{ id: '1', title: 'Dev', company: 'Co' }, { id: '2', title: 'Dev', company: 'Co' }] },
  letter_variants: { profile, job },
  interview_prep: { profile, job },
  followups_due: { applications },
  classify_reply: { text: 'Nous vous proposons un entretien vendredi' },
  dashboard_stats: { applications },
  new_alerts: { profile, jobs: [{ id: 'n1', ...job }], seenIds: [] },
  profile_completeness: { profile },
  adaptive_questions: { profile },
  targeted_search_links: { profile, country: 'FR' },
  rank_jobs_exact: { profile, jobs: [job] },
  company_research: { profile, job },
  masterclass_letter: { profile, job, lang: 'en' },
  detect_language: { text: 'We are looking for an editor with experience to join our team' },
  parse_any_format: { text: 'company,title\nStudio,Editor' },
  export_format: { rows: applications, format: 'json' },
  ui_languages: {},
  linkedin_search_url: { profile }
};
const expectedTools = [
  'score_job', 'draft_mail', 'evening_recap', 'analyze_cv', 'dedupe_jobs',
  'letter_variants', 'interview_prep', 'followups_due', 'classify_reply',
  'dashboard_stats', 'new_alerts', 'profile_completeness',
  'adaptive_questions', 'targeted_search_links', 'rank_jobs_exact',
  'company_research', 'masterclass_letter', 'detect_language',
  'parse_any_format', 'export_format', 'ui_languages', 'linkedin_search_url'
];
assert.deepStrictEqual(Object.keys(cases).sort(), [...expectedTools].sort());

const requests = [
  { jsonrpc: '2.0', id: 0, method: 'initialize', params: {} },
  { jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} },
  ...expectedTools.map((name, i) => ({
    jsonrpc: '2.0', id: i + 2, method: 'tools/call',
    params: { name, arguments: cases[name] }
  }))
];
const run = spawnSync(process.execPath, [path.join(__dirname, '..', 'mcp', 'server.js')], {
  input: requests.map(r => JSON.stringify(r)).join('\n') + '\n',
  encoding: 'utf8', timeout: 30000
});
assert.strictEqual(run.status, 0, run.stderr);
const replies = run.stdout.trim().split('\n').map(line => JSON.parse(line));
const byId = new Map(replies.map(r => [r.id, r]));

const tools = byId.get(1).result.tools;
assert.strictEqual(tools.length, 22);
assert.deepStrictEqual(tools.map(t => t.name).sort(), [...expectedTools].sort());
for (const tool of tools) {
  assert.deepStrictEqual(tool.annotations, {
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false
  }, tool.name + ' annotations');
  assert(tool.description && tool.inputSchema, tool.name + ' schema');
}
expectedTools.forEach((name, i) => {
  const reply = byId.get(i + 2);
  assert(reply && !reply.error, name + ': ' + JSON.stringify(reply));
  const text = reply.result.content[0].text;
  assert(text && text.length > 2, name + ' returned empty content');
  JSON.parse(text); // every tool returns valid JSON text
});
console.log('MCP tools test passed: 22/22 tools listed, annotated, and callable');
