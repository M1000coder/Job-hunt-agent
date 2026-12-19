const $=id=>document.getElementById(id);
const store={get(k,d){try{return JSON.parse(localStorage.getItem('jha-'+k))??d}catch(e){return d}},set(k,v){localStorage.setItem('jha-'+k,JSON.stringify(v))}};
let profile=store.get('profile',{}),jobs=store.get('jobs',[]),apps=store.get('apps',[]);
function readProfile(){const v=id=>$(id).value.trim();const lst=id=>v(id).split(',').map(x=>x.trim()).filter(Boolean);profile={name:v('name'),email:v('email'),linkedin:v('linkedin'),titles:v('titles').split(',').map(s=>s.trim()).filter(Boolean),skills:v('skills').split(',').map(s=>s.trim()).filter(Boolean),location:v('location'),remote:$('remote').checked,contract:$('contract').value,salaryMin:+$('salaryMin').value||0,exclude:v('exclude').split(',').map(s=>s.trim()).filter(Boolean),summary:v('summary'),experience:v('experience'),cv:v('cv'),
 seniority:v('seniority'),sectors:lst('sectors'),mustSkills:lst('mustSkills'),languages:lst('languages'),
 achievements:v('achievements').split(/\n|;/).map(x=>x.trim()).filter(Boolean),portfolio:v('portfolio'),education:v('education'),
 countries:lst('countries'),workAuth:v('workAuth'),remoteMode:v('remoteMode'),commuteKm:+$('commuteKm').value||0,timezone:v('timezone'),
 dayRate:+$('dayRate').value||0,benefits:lst('benefits'),schedule:v('schedule'),travel:v('travel'),companySize:v('companySize'),
 companyType:v('companyType'),targetCompanies:lst('targetCompanies'),blockCompanies:lst('blockCompanies'),values:lst('values'),
 dealbreakers:lst('dealbreakers'),availability:v('availability'),urgency:v('urgency'),letterTone:$('letterTone').value,letterLang:$('letterLang').value};store.set('profile',profile);$('linkedinSearch').href=JobCore.linkedinUrl(profile);return profile;}
function fillProfile(){['name','email','linkedin','location','contract','summary','experience','cv'].forEach(id=>{if(profile[id])$(id).value=profile[id]});$('titles').value=(profile.titles||[]).join(', ');$('skills').value=(profile.skills||[]).join(', ');$('exclude').value=(profile.exclude||[]).join(', ');
 ['seniority','portfolio','education','workAuth','remoteMode','timezone','schedule','travel','companySize','companyType','availability','urgency'].forEach(id=>{if(profile[id])$(id).value=profile[id]});
 ['sectors','mustSkills','languages','countries','benefits','targetCompanies','blockCompanies','values','dealbreakers'].forEach(id=>{$(id).value=(profile[id]||[]).join(', ')});
 $('achievements').value=(profile.achievements||[]).join('\n');
 if(profile.commuteKm)$('commuteKm').value=profile.commuteKm;if(profile.dayRate)$('dayRate').value=profile.dayRate;
 if(profile.letterTone)$('letterTone').value=profile.letterTone;if(profile.letterLang)$('letterLang').value=profile.letterLang;$('remote').checked=!!profile.remote;if(profile.salaryMin)$('salaryMin').value=profile.salaryMin;$('linkedinSearch').href=JobCore.linkedinUrl(profile);}
$('saveProfile').onclick=()=>{readProfile();renderJobs();alert('Profile saved locally.');};
async function fetchJobs(){readProfile();$('fetchStatus').textContent='Fetching…';let all=[],notes=[];
 const tries=[['Remote OK','https://remoteok.com/api',d=>JobCore.normalizeRemoteOK(d)],['Arbeitnow','https://www.arbeitnow.com/api/job-board-api',d=>JobCore.normalizeArbeitnow(d)],['Remotive','https://remotive.com/api/remote-jobs?limit=50',d=>JobCore.normalizeRemotive(d)],['Jobicy','https://jobicy.com/api/v2/remote-jobs?count=50',d=>JobCore.normalizeJobicy(d)],['The Muse','https://www.themuse.com/api/public/jobs?page=1',d=>JobCore.normalizeTheMuse(d)]];
 for(const [name,url,fn] of tries){try{const r=await fetch(url);if(!r.ok)throw new Error(r.status);const d=await r.json();const list=fn(d);all=all.concat(list);notes.push(name+': '+list.length);}catch(e){notes.push(name+': blocked/unavailable ('+e.message+')');}}
 const before=all.length;all=JobCore.dedupeJobs(all);jobs=all;store.set('jobs',jobs);notes.push('deduped '+before+'→'+all.length);const alerts=JobCore.newAlerts(profile,all,store.get('seen',[]),60);if(alerts.length)notes.push('🔔 '+alerts.length+' new strong matches');store.set('seen',all.map(j=>j.id));$('fetchStatus').textContent=notes.join(' · ');renderJobs();}
$('fetchJobs').onclick=fetchJobs;
function renderJobs(){readProfileSilent();const scored=JobPro.rankJobs(profile,jobs).slice(0,40);
 $('jobs').innerHTML=scored.length?scored.map((j,i)=>`<article class="job"><h3>${j.score}/100 — ${esc(j.title)} · ${esc(j.company)}</h3>
 <p>${esc(j.location)} · Source: ${esc(j.source)} · <a href="${j.url}" target="_blank" rel="noopener">Original posting ↗</a></p>
 <p>✅ ${j.reasons.join(' · ')||'—'}<br>⚠️ ${j.gaps.join(' · ')||'—'}</p>
 <p>${esc(String(j.description||'').slice(0,300))}…</p>
 <button data-accept="${i}">Accept proposal</button> <button data-reject="${i}">Reject</button>
 <div id="draft-${i}"></div></article>`).join(''):'<p>No jobs yet — fetch sources above.</p>';
 document.querySelectorAll('[data-accept]').forEach(b=>b.onclick=()=>accept(scored[+b.dataset.accept],+b.dataset.accept));
 document.querySelectorAll('[data-reject]').forEach(b=>b.onclick=()=>{jobs=jobs.filter(j=>j.id!==scored[+b.dataset.reject].id);store.set('jobs',jobs);renderJobs();});}
function readProfileSilent(){/* keep saved profile */}
function esc(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function accept(job,i){const variants=JobCore.letterVariants(profile,job);const master=JobPro.masterclassLetter(profile,job);variants.masterclass=master;let d=master;
 $('draft-'+i).innerHTML=`<h4>Validate the exact email before sending</h4><label>Letter style <select id="variant-${i}"><option value="masterclass">Masterclass (proof + company hook)</option><option value="formal">Formal</option><option value="short">Short</option><option value="creative">Creative</option></select></label><button id="prep-${i}">Interview prep</button><pre id="prepOut-${i}"></pre><details><summary>Company research — public links, signals, hooks (no scraping)</summary>
 <p>Signals: ${esc(master.research.signals.join(' · ')||'—')} · Stack: ${esc(master.research.stack.join(', ')||'—')}</p>
 <p>${master.research.links.map(l=>`<a href="${l.url}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join(' · ')}</p>
 <p>Hooks: ${esc(master.research.hooks.join(' '))}</p>
 <p>Letter quality ${master.quality.score}/100 ${master.quality.warnings.length?'— '+esc(master.quality.warnings.join(' ')):''}</p>
 <p>Subjects: ${esc(master.subjects.join(' | '))}</p></details>
 <label>To <input id="to-${i}" value="${esc(d.to)}" placeholder="recruiter@company.com"></label>
 <label>Subject <input id="su-${i}" value="${esc(d.subject)}"></label>
 <label>Body <textarea id="bo-${i}" rows="9">${esc(d.body)}</textarea></label>
 <label><input type="checkbox" id="ok-${i}"> I read and validate this exact text</label><br>
 <button id="send-${i}">Open in my mail app</button> <button id="gmail-${i}">Open in Gmail</button>`;
 const draft=()=>({to:$('to-'+i).value,subject:$('su-'+i).value,body:$('bo-'+i).value});
 $('variant-'+i).onchange=e=>{const v=variants[e.target.value];$('su-'+i).value=v.subject;$('bo-'+i).value=v.body;$('ok-'+i).checked=false;};
 $('prep-'+i).onclick=()=>{const pr=JobCore.interviewPrep(profile,job);$('prepOut-'+i).textContent=pr.pitch+'\n\nLikely questions:\n- '+pr.likelyQuestions.join('\n- ')+'\n\nChecklist:\n- '+pr.checklist.join('\n- ');};
 const guard=()=>{if(!$('ok-'+i).checked){alert('Tick the validation box first — nothing is sent automatically.');return false}return true};
 $('send-'+i).onclick=()=>{if(!guard())return;window.location.href=JobCore.mailto(draft());markSent(job);};
 $('gmail-'+i).onclick=()=>{if(!guard())return;window.open(JobCore.gmailUrl(draft()),'_blank');markSent(job);};}
function markSent(job){apps.push({company:job.company,title:job.title,status:'sent',sentAt:new Date().toISOString(),replyAt:'',replyNote:'',url:job.url});store.set('apps',apps);renderApps();}
function renderApps(){$('apps').innerHTML=apps.length?apps.map((a,i)=>`<div class="app"><b>${esc(a.company)}</b> — ${esc(a.title)} · ${esc(a.status)} · sent ${esc(String(a.sentAt||'').slice(0,10))}
 <select data-status="${i}">${['sent','reply','interview','rejected','offer'].map(s=>`<option ${a.status===s?'selected':''}>${s}</option>`).join('')}</select>
 <input data-note="${i}" placeholder="Reply note" value="${esc(a.replyNote||'')}"></div>`).join(''):'<p>No applications yet.</p>';
 document.querySelectorAll('[data-status]').forEach(s=>s.onchange=()=>{const a=apps[+s.dataset.status];a.status=s.value;if(s.value!=='sent'&&!a.replyAt)a.replyAt=new Date().toISOString();store.set('apps',apps);});
 renderDashboard();document.querySelectorAll('[data-note]').forEach(n=>n.onchange=()=>{apps[+n.dataset.note].replyNote=n.value;store.set('apps',apps);});}
$('importCsv').onclick=()=>{const parsed=JobFormats.parseAny($('csv').value);parsed.rows.forEach(r=>apps.push({company:r.company||'',title:r.title||'',status:r.status||'sent',sentAt:r.sentat||r.sentAt||'',replyAt:r.replyat||r.replyAt||'',replyNote:r.replynote||r.replyNote||r.description||'',url:r.url||''}));store.set('apps',apps);renderApps();alert(parsed.rows.length+' rows imported ('+parsed.format+').');};
$('recapBtn').onclick=()=>{$('recap').textContent=JobCore.eveningRecap(apps);};
$('exportBtn').onclick=()=>{const fmt=$('exportFormat').value;let out;
 if(fmt==='json')out={ext:'json',mime:'application/json',text:JSON.stringify({profile,jobs,apps},null,2)};
 else out=JobFormats.exportAs(apps,fmt);
 const blob=new Blob([out.text],{type:out.mime});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='job-hunt-agent-data.'+out.ext;a.click();};
fillProfile();renderJobs();renderApps();

function renderDashboard(){const st=JobCore.dashboardStats(apps);$('dashboard').innerHTML=`<p><b>${st.total}</b> applications · reply rate <b>${st.replyRate}%</b> · avg reply ${st.avgReplyDays??'—'} days · interviews ${st.interviews} · offers ${st.offers}</p>`;
 const fu=JobCore.followUpsDue(apps);$('followups').innerHTML=fu.length?fu.map(f=>`<div class="app"><b>${esc(f.company)}</b> — ${esc(f.title)} · waiting ${f.daysWaiting} days<details><summary>Follow-up draft (validate before sending)</summary><pre>${esc(f.draft)}</pre></details></div>`).join(''):'<p>None due.</p>';}
$('analyzeCv').onclick=async()=>{let text=$('cv').value;const f=$('cvFile').files[0];
 if(f){if(/pdf$/i.test(f.name)){const buf=await f.arrayBuffer();text=JobCore.extractPdfTextFallback(new TextDecoder('latin1').decode(buf));if(text.length<40){$('cvAnalysis').textContent='PDF text not extractable locally (scanned/compressed) — paste the CV text instead.';return;}}
 else text=await f.text();$('cv').value=text;}
 const r=JobCore.analyzeCV(text);$('cvAnalysis').textContent=`Skills found: ${r.skills.join(', ')||'none'} · ${r.words} words · ${r.tips.join(' · ')}`;
 if(r.skills.length&&!$('skills').value)$('skills').value=r.skills.join(', ');if(r.email&&!$('email').value)$('email').value=r.email;};
$('classifyBtn').onclick=()=>{const r=JobCore.classifyReply($('replyText').value);$('classifyOut').textContent=r.type+' → '+r.next;};
$('linkedinFiles').onchange=async e=>{const files={};for(const f of e.target.files)files[f.name]=await f.text();
 const r=JobCore.parseLinkedInExport(files);if(r.skills.length)$('skills').value=r.skills.join(', ');
 if(r.profile.name&&!$('name').value)$('name').value=r.profile.name;if(r.profile.summary)$('summary').value=r.profile.summary;
 if(r.positions.length)$('experience').value=r.positions.map(p=>p.title+' at '+p.company).join('; ');
 $('linkedinOut').textContent=`Imported: ${r.positions.length} positions, ${r.skills.length} skills (local only).`;};
$('icsBtn').onclick=()=>{const ev=JobCore.followUpsDue(apps).map(f=>({title:'Follow up '+f.company+' — '+f.title,start:new Date(),description:f.draft}));
 apps.filter(x=>x.status==='interview').forEach(x=>ev.push({title:'Interview '+x.company+' — '+x.title,start:x.replyAt||new Date(),description:x.replyNote||''}));
 const blob=new Blob([JobCore.toICS(ev)],{type:'text/calendar'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='job-hunt-calendar.ics';a.click();};
renderDashboard();

// ---- v3: i18n, precise questionnaire, source directory, PWA ----
function applyLang(lang){lang=JobI18n.resolve(lang);store.set('lang',lang);
 document.documentElement.lang=lang;document.documentElement.dir=JobI18n.isRTL(lang)?'rtl':'ltr';
 document.querySelectorAll('[data-i18n]').forEach(el=>{el.textContent=JobI18n.t(lang,el.dataset.i18n);});
 $('uiLang').value=lang;}
(function initLang(){const sel=$('uiLang');
 sel.innerHTML=JobI18n.languages.map(l=>`<option value="${l}">${JobI18n.NAMES[l]}</option>`).join('');
 sel.onchange=()=>applyLang(sel.value);
 applyLang(store.get('lang',navigator.language||'en'));})();
$('checkProfile').onclick=()=>{readProfile();const c=JobPro.profileCompleteness(profile);
 const q=JobPro.adaptiveQuestions(profile);
 $('profileCheck').innerHTML=`<p><b>Completeness ${c.score}/100</b> (${c.answered}/${c.total} precise fields)</p>`+
  (q.length?'<ol>'+q.map(x=>`<li><b>${esc(x.q)}</b><br><small>${esc(x.why)}</small></li>`).join('')+'</ol>':'<p>Profile is precise enough for exact matching.</p>');};
(function initSources(){const countries=[...new Set(JobPro.SOURCE_DIRECTORY.map(s=>s.country))].sort();
 $('sourceCountry').innerHTML='<option value="">Relevant + global</option>'+countries.map(c=>`<option>${c}</option>`).join('');})();
$('sourceLinksBtn').onclick=()=>{readProfile();
 const links=JobPro.targetedSearchLinks(profile,{country:$('sourceCountry').value||undefined,kind:$('sourceKind').value||undefined,onlyRelevant:!$('sourceCountry').value});
 $('sourceLinks').innerHTML=`<p>${links.length} targeted searches — open, set alerts, paste/import offers you like. No scraping.</p><ul>`+
  links.map(l=>`<li><a href="${l.searchUrl}" target="_blank" rel="noopener">${esc(l.name)}</a> <small>${esc(l.country)} · ${esc(l.kind)}${l.note?' · '+esc(l.note):''}</small></li>`).join('')+'</ul>';};
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
