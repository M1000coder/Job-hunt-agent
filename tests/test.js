const assert=require('assert');const C=require('../core.js');
const p={name:'Alex',email:'a@b.c',titles:['video editor'],skills:['Premiere','TikTok'],location:'Lille',remote:true,contract:'CDI',exclude:['unpaid'],summary:'Editor.',experience:'3 years'};
const good=C.scoreJob(p,{title:'Video Editor',company:'Studio',location:'Lille Remote',description:'Premiere TikTok CDI remote'});
assert(good.score>=70,good);assert(good.reasons.length>=3);
const bad=C.scoreJob(p,{title:'Accountant',company:'X',location:'Paris',description:'unpaid accounting'});
assert(bad.score<good.score);assert(bad.gaps.join(' ').includes('Excluded'));
assert(C.linkedinUrl(p).includes('linkedin.com/jobs/search'));
const d=C.mailDraft(p,{title:'Video Editor',company:'Studio'});assert(d.subject.includes('Studio'));assert(d.body.includes('Premiere'));
assert(C.mailto(d).startsWith('mailto:'));assert(C.gmailUrl(d).includes('mail.google.com'));
const rows=C.parseCSV('company,title,status,sentAt,replyAt,replyNote\nStudio,Editor,reply,2026-12-18,2026-12-19,Interview Friday');
assert.strictEqual(rows.length,1);assert.strictEqual(rows[0].company,'Studio');
const recap=C.eveningRecap([{company:'Studio',title:'Editor',status:'reply',sentAt:'2026-12-18T10:00',replyAt:'2026-12-19T09:00',replyNote:'Interview'}],'2026-12-19');
assert(recap.includes('Replies today: 1'));assert(recap.includes('Studio'));
assert.strictEqual(C.normalizeRemoteOK([{legal:1},{id:1,position:'Dev',company:'Co',description:'<b>x</b>'}])[0].title,'Dev');
assert.strictEqual(C.normalizeArbeitnow({data:[{slug:'a',title:'Dev',company_name:'Co',location:'Berlin',remote:true}]}).length,1);
assert.strictEqual(C.normalizeRemotive({jobs:[{id:2,title:'Dev',company_name:'Co'}]}).length,1);

// v2
const cv=C.analyzeCV('JavaScript Python React, 5 ans experience, a@b.c, montage video premiere');
assert(cv.skills.includes('javascript')&&cv.skills.includes('python')&&!cv.skills.includes('java'));assert.strictEqual(cv.email,'a@b.c');
assert.deepStrictEqual(C.parseSalary('Salaire 45-55k'),{min:45000,max:55000});
assert.strictEqual(C.parseSalary('3000 € / mois').min,36000);
const dd=C.dedupeJobs([{id:'1',title:'Dev',company:'Co',source:'A',description:'x'},{id:'2',title:'Dev',company:'Co',source:'B',description:'longer text'}]);
assert.strictEqual(dd.length,1);assert.deepStrictEqual(dd[0].sources,['A','B']);
const lv=C.letterVariants(p,{title:'Video Editor',company:'Studio'});assert(lv.short.body&&lv.formal.body&&lv.creative.subject.includes('Studio'));
const prep=C.interviewPrep(p,{title:'Video Editor',company:'Studio',description:'Premiere'});assert(prep.likelyQuestions.length>=5);
const fu=C.followUpsDue([{company:'Co',title:'Dev',status:'sent',sentAt:'2026-12-01'}],'2026-12-19');assert.strictEqual(fu[0].daysWaiting,18);assert(fu[0].draft.includes('follow up'));
assert(C.toICS([{title:'Interview Co',start:'2026-12-20T10:00'}]).includes('BEGIN:VEVENT'));
assert.strictEqual(C.classifyReply('Nous vous proposons un entretien vendredi').type,'interview');
assert.strictEqual(C.classifyReply('Malheureusement autre candidat').type,'rejected');
const st=C.dashboardStats([{status:'sent',sentAt:'2026-12-01'},{status:'interview',sentAt:'2026-12-01',replyAt:'2026-12-05'}]);
assert.strictEqual(st.replyRate,50);assert.strictEqual(st.avgReplyDays,4);
const li=C.parseLinkedInExport({'Positions.csv':'Title,Company Name,Started On\nEditor,Studio,2024','Skills.csv':'Name\nPremiere\nTikTok','Profile.csv':'First Name,Last Name,Headline\nAlex,Martin,Editor'});
assert.strictEqual(li.positions[0].company,'Studio');assert(li.skills.includes('Premiere'));assert.strictEqual(li.profile.name,'Alex Martin');
assert.strictEqual(C.normalizeJobicy({jobs:[{id:1,jobTitle:'Dev',companyName:'Co'}]})[0].source,'Jobicy');
assert.strictEqual(C.normalizeTheMuse({results:[{id:1,name:'Dev',company:{name:'Co'}}]})[0].company,'Co');
assert.strictEqual(C.normalizeAdzuna({results:[{id:1,title:'Dev',company:{display_name:'Co'},salary_min:40000}]})[0].salaryMin,40000);
assert.strictEqual(C.normalizeFranceTravail({resultats:[{id:'1',intitule:'Dev',entreprise:{nom:'Co'},contact:{courriel:'r@co.fr'}}]})[0].contactEmail,'r@co.fr');
assert(C.newAlerts(p,[{id:'n1',title:'Video Editor',company:'S',location:'Lille Remote',description:'Premiere TikTok CDI remote 50k'}],[],60).length===1);
assert(C.extractPdfTextFallback('(Hello CV) Tj (Python) Tj').includes('Hello CV'));
console.log('All tests passed (v2)');

// v3 compatibility + precise questionnaire + sources + masterclass
const I=require('../i18n.js'),P=require('../pro.js'),F=require('../formats.js'),fs=require('fs'),path=require('path');
assert.strictEqual(I.languages.length,24);
for(const l of I.languages)for(const k of I.KEYS)assert(I.LOCALES[l][k],l+' missing '+k);
assert.strictEqual(I.resolve('fr-CA'),'fr');assert(I.isRTL('ar'));assert(I.isRTL('fa'));assert(!I.isRTL('en'));
assert.strictEqual(P.detectLanguage('Nous cherchons un monteur avec experience, vous rejoindrez notre equipe'),'fr');
assert.strictEqual(P.detectLanguage('We are looking for an editor with experience to join our team'),'en');
assert.strictEqual(P.detectLanguage('Buscamos experiencia en el equipo de trabajo'),'es');
assert.strictEqual(P.detectLanguage('求人の経験'), 'ja');
const prof={titles:['video editor'],skills:['Premiere','TikTok'],mustSkills:['Premiere'],achievements:['+40% views in 3 months with Premiere edits'],languages:['French native','English B2'],countries:['FR'],values:['education'],benefits:['mutuelle'],targetCompanies:['Studio'],blockCompanies:['BadCo'],dealbreakers:['unpaid'],sectors:['media'],seniority:'junior',portfolio:'https://example.com/work',availability:'immediately',summary:'Video editor.',name:'Alex',email:'a@b.c'};
const comp=P.profileCompleteness(prof);assert(comp.score>40&&comp.missing.length>0);
assert(P.adaptiveQuestions({}).length>=6);
assert(P.adaptiveQuestions({titles:['dev'],achievements:['x'],workAuth:'EU',languages:['en'],salaryMin:30000,dealbreakers:['x'],availability:'now',portfolio:'u'}).length<=2);
assert(P.SOURCE_DIRECTORY.length>=80,P.SOURCE_DIRECTORY.length);
const kinds=new Set(P.SOURCE_DIRECTORY.map(s=>s.kind));assert(kinds.has('small-ads')&&kinds.has('public')&&kinds.has('remote'));
const countries=new Set(P.SOURCE_DIRECTORY.map(s=>s.country));assert(countries.size>=20);
const links=P.targetedSearchLinks(prof,{onlyRelevant:true});assert(links.length>20&&links.every(l=>l.searchUrl.startsWith('http')));
assert(P.targetedSearchLinks(prof,{country:'FR'}).some(l=>l.name.includes('Leboncoin')));
const ranked=P.rankJobs(prof,[
 {title:'Video Editor',company:'Studio',location:'Lille',description:'Premiere TikTok media education mutuelle junior remote'},
 {title:'Video Editor',company:'BadCo',location:'Paris',description:'Premiere unpaid'},
 {title:'Accountant',company:'X',location:'Paris',description:'excel'}]);
assert.strictEqual(ranked[0].company,'Studio');assert(ranked.find(j=>j.company==='BadCo').hardFiltered);
const research=P.companyResearch(prof,{company:'Studio',description:'Startup remote, react premiere, contact rh@studio.example, equity'});
assert(research.links.length>=10&&research.stack.includes('premiere')&&research.signals.length>=2);
const letter=P.masterclassLetter(prof,{title:'Monteur vidéo',company:'Studio',description:'Nous cherchons un monteur Premiere avec experience, vous rejoindrez notre equipe remote. Mutuelle.'});
assert.strictEqual(letter.lang,'fr');assert(letter.body.includes('+40%'));assert(letter.body.includes('example.com/work'));
assert(letter.quality.score>=70);assert(letter.subjects.length===3);assert(letter.checklist.join(' ').includes('exact'));
const letterEn=P.masterclassLetter(prof,{title:'Video Editor',company:'Studio',description:'We need Premiere experience in our team'},{lang:'en'});
assert(letterEn.body.includes('Proof'));
for(const [txt,fmt] of [['[{"company":"A"}]','json'],['{"company":"A"}\n{"company":"B"}','ndjson'],['company,title\nA,Dev','csv'],['company\ttitle\nA\tDev','tsv'],['| company | title |\n| --- | --- |\n| A | Dev |','markdown-table'],['<rss><channel><item><title>Dev</title><link>https://x</link></item></channel></rss>','rss-atom'],['- company: "A"\n  title: "Dev"','yaml']]){
 const parsed=F.parseAny(txt);assert.strictEqual(parsed.format,fmt,txt);assert(parsed.rows.length>=1,fmt);}
const rows3=[{company:'A',title:'Dev',status:'sent',sentAt:'2026-12-19'}];
for(const fmt of ['csv','tsv','markdown','yaml','xml','html','ndjson','json']){const out=F.exportAs(rows3,fmt);assert(out.text.includes('A'),fmt);}
assert.strictEqual(F.parseAny(F.exportAs(rows3,'yaml').text).rows[0].company,'A');
assert.strictEqual(F.parseAny(F.exportAs(rows3,'ndjson').text).rows[0].title,'Dev');
// agent platform files + SDK examples + schemas exist
const rootDir=path.join(__dirname,'..');
for(const f of ['agents/AGENTS.md','agents/CLAUDE.md','agents/GEMINI.md','agents/CHATGPT.md','agents/GROK.md','agents/COPILOT.md','agents/CURSOR.md','agents/cursor-rules.mdc','agents/ollama-Modelfile','agents/mcp-claude-desktop.json','agents/mcp-vscode.json','schemas/openai-tools.json','schemas/anthropic-tools.json','schemas/gemini-tools.json','schemas/openapi.json','manifest.webmanifest','sw.js','i18n.js','pro.js','formats.js'])
 assert(fs.existsSync(path.join(rootDir,f)),f);
const sdk=fs.readdirSync(path.join(rootDir,'examples')).filter(f=>f!=='README.md');
assert(sdk.length>=17,sdk.join(','));
console.log('All tests passed (v3): 24 UI languages,',P.SOURCE_DIRECTORY.length,'sources,',countries.size,'countries,',sdk.length,'SDK examples');
