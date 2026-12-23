#!/usr/bin/env node
// Zero-dependency MCP stdio server (22 local, read-only tools; no network, file writes, or sending)
const C=require('../core.js');const P=require('../pro.js');const F=require('../formats.js');const I=require('../i18n.js');
let buf='';
process.stdin.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\n'))>=0){const line=buf.slice(0,i);buf=buf.slice(i+1);if(line.trim())handle(JSON.parse(line));}});
function send(o){process.stdout.write(JSON.stringify(o)+'\n');}
const tools=[
 {name:'score_job',description:'Score a job against a profile with reasons and gaps',inputSchema:{type:'object',properties:{profile:{type:'object'},job:{type:'object'}},required:['profile','job']},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}},
 {name:'draft_mail',description:'Draft a personalized application email (never sends)',inputSchema:{type:'object',properties:{profile:{type:'object'},job:{type:'object'}},required:['profile','job']},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}},
 {name:'evening_recap',description:'Evening recap from applications list',inputSchema:{type:'object',properties:{applications:{type:'array'}},required:['applications']},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}},
 {name:'analyze_cv',description:'Analyse CV text: skills, contact, tips (local)',inputSchema:{type:'object',properties:{text:{type:'string'}},required:['text']},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}},
 {name:'dedupe_jobs',description:'Deduplicate jobs across sources',inputSchema:{type:'object',properties:{jobs:{type:'array'}},required:['jobs']},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}},
 {name:'letter_variants',description:'Short/formal/creative letter variants (never sends)',inputSchema:{type:'object',properties:{profile:{type:'object'},job:{type:'object'}},required:['profile','job']},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}},
 {name:'interview_prep',description:'Pitch, likely questions, checklist',inputSchema:{type:'object',properties:{profile:{type:'object'},job:{type:'object'}},required:['profile','job']},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}},
 {name:'followups_due',description:'Applications waiting 7+ days with drafts',inputSchema:{type:'object',properties:{applications:{type:'array'}},required:['applications']},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}},
 {name:'classify_reply',description:'Classify recruiter reply + next action',inputSchema:{type:'object',properties:{text:{type:'string'}},required:['text']},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}},
 {name:'dashboard_stats',description:'Reply rate, avg reply days, pipeline',inputSchema:{type:'object',properties:{applications:{type:'array'}},required:['applications']},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}},
 {name:'new_alerts',description:'New strong matches not seen before',inputSchema:{type:'object',properties:{profile:{type:'object'},jobs:{type:'array'},seenIds:{type:'array'}},required:['profile','jobs']},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}},
 {name:'profile_completeness',description:'Precise questionnaire completeness + missing fields',inputSchema:{type:'object',properties:{profile:{type:'object'}},required:['profile']},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}},
 {name:'adaptive_questions',description:'Next precise questions to ask the candidate',inputSchema:{type:'object',properties:{profile:{type:'object'}},required:['profile']},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}},
 {name:'targeted_search_links',description:'International/local/small-ads targeted search links (official sites)',inputSchema:{type:'object',properties:{profile:{type:'object'},country:{type:'string'},kind:{type:'string'}},required:['profile']},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}},
 {name:'rank_jobs_exact',description:'Exact ranking with must-haves, deal-breakers, target/blocked companies, values, benefits, language',inputSchema:{type:'object',properties:{profile:{type:'object'},jobs:{type:'array'}},required:['profile','jobs']},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}},
 {name:'company_research',description:'Public company research links, signals, hooks (no scraping)',inputSchema:{type:'object',properties:{profile:{type:'object'},job:{type:'object'}},required:['profile','job']},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}},
 {name:'masterclass_letter',description:'Ultra-personalised proof-based letter + quality checklist (never sends)',inputSchema:{type:'object',properties:{profile:{type:'object'},job:{type:'object'},lang:{type:'string'}},required:['profile','job']},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}},
 {name:'detect_language',description:'Detect job posting language',inputSchema:{type:'object',properties:{text:{type:'string'}},required:['text']},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}},
 {name:'parse_any_format',description:'Parse CSV/TSV/JSON/NDJSON/XML/RSS/YAML/Markdown applications',inputSchema:{type:'object',properties:{text:{type:'string'}},required:['text']},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}},
 {name:'export_format',description:'Export applications as csv/tsv/markdown/yaml/xml/html/ndjson/json',inputSchema:{type:'object',properties:{rows:{type:'array'},format:{type:'string'}},required:['rows','format']},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}},
 {name:'ui_languages',description:'List 24 UI languages',inputSchema:{type:'object',properties:{}},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}},
 {name:'linkedin_search_url',description:'Official LinkedIn job search link from criteria',inputSchema:{type:'object',properties:{profile:{type:'object'}},required:['profile']},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}}
];
function handle(m){
 if(m.method==='initialize')return send({jsonrpc:'2.0',id:m.id,result:{protocolVersion:'2024-11-05',capabilities:{tools:{}},serverInfo:{name:'job-hunt-agent',version:'3.0.0'}}});
 if(m.method==='tools/list')return send({jsonrpc:'2.0',id:m.id,result:{tools}});
 if(m.method==='tools/call'){const a=m.params.arguments||{};let out;
  if(m.params.name==='score_job')out=C.scoreJob(a.profile,a.job);
  else if(m.params.name==='draft_mail')out=C.mailDraft(a.profile,a.job);
  else if(m.params.name==='evening_recap')out={recap:C.eveningRecap(a.applications)};
  else if(m.params.name==='analyze_cv')out=C.analyzeCV(a.text);
  else if(m.params.name==='dedupe_jobs')out=C.dedupeJobs(a.jobs);
  else if(m.params.name==='letter_variants')out=C.letterVariants(a.profile,a.job);
  else if(m.params.name==='interview_prep')out=C.interviewPrep(a.profile,a.job);
  else if(m.params.name==='followups_due')out=C.followUpsDue(a.applications);
  else if(m.params.name==='classify_reply')out=C.classifyReply(a.text);
  else if(m.params.name==='dashboard_stats')out=C.dashboardStats(a.applications);
  else if(m.params.name==='new_alerts')out=C.newAlerts(a.profile,a.jobs,a.seenIds||[]);
  else if(m.params.name==='profile_completeness')out=P.profileCompleteness(a.profile);
  else if(m.params.name==='adaptive_questions')out=P.adaptiveQuestions(a.profile);
  else if(m.params.name==='targeted_search_links')out=P.targetedSearchLinks(a.profile,{country:a.country,kind:a.kind,onlyRelevant:!a.country});
  else if(m.params.name==='rank_jobs_exact')out=P.rankJobs(a.profile,a.jobs);
  else if(m.params.name==='company_research')out=P.companyResearch(a.profile,a.job);
  else if(m.params.name==='masterclass_letter')out=P.masterclassLetter(a.profile,a.job,{lang:a.lang});
  else if(m.params.name==='detect_language')out={language:P.detectLanguage(a.text)};
  else if(m.params.name==='parse_any_format')out=F.parseAny(a.text);
  else if(m.params.name==='export_format')out=F.exportAs(a.rows,a.format||'json');
  else if(m.params.name==='ui_languages')out={languages:I.languages,names:I.NAMES};
  else if(m.params.name==='linkedin_search_url')out={url:C.linkedinUrl(a.profile)};
  else return send({jsonrpc:'2.0',id:m.id,error:{code:-32601,message:'unknown tool'}});
  return send({jsonrpc:'2.0',id:m.id,result:{content:[{type:'text',text:JSON.stringify(out,null,2)}]}});}
 if(m.id!==undefined)send({jsonrpc:'2.0',id:m.id,result:{}});
}
