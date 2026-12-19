(function(root){
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const words=s=>norm(s).split(/[^a-z0-9+#.]+/).filter(w=>w.length>2);
function scoreJob(profile,job){
 const text=norm([job.title,job.company,job.location,job.description,(job.tags||[]).join(' ')].join(' '));
 let score=0;const reasons=[],gaps=[];
 const skills=(profile.skills||[]).map(norm).filter(Boolean);
 const hit=skills.filter(s=>text.includes(s));
 if(skills.length){score+=Math.round(45*hit.length/skills.length); if(hit.length)reasons.push('Skills: '+hit.join(', ')); const miss=skills.filter(s=>!hit.includes(s)); if(miss.length)gaps.push('Not mentioned: '+miss.slice(0,4).join(', '));}
 const titles=(profile.titles||[]).map(norm).filter(Boolean);
 if(titles.some(t=>norm(job.title).includes(t)||t.split(' ').some(w=>w.length>3&&norm(job.title).includes(w)))){score+=20;reasons.push('Title matches target');}
 if(profile.remote&&/remote|teletravail|anywhere/.test(text)){score+=10;reasons.push('Remote');}
 if(profile.location&&text.includes(norm(profile.location))){score+=10;reasons.push('Location matches');}
 if(profile.contract&&text.includes(norm(profile.contract))){score+=5;reasons.push('Contract matches');}
 const excl=(profile.exclude||[]).map(norm).filter(Boolean);
 const bad=excl.filter(x=>text.includes(x));
 if(bad.length){score-=30;gaps.push('Excluded: '+bad.join(', '));}
 const sal=job.salaryMin?{min:job.salaryMin,max:job.salaryMax||job.salaryMin}:parseSalary(job.description||'');if(sal&&profile.salaryMin){if(sal.max>=profile.salaryMin){score+=10;reasons.push('Salary in range ('+sal.min+'-'+sal.max+')');}else gaps.push('Salary below target ('+sal.max+')');}
 return {score:Math.max(0,Math.min(100,score)),reasons,gaps};
}
function linkedinUrl(p){
 const q=encodeURIComponent((p.titles||[])[0]||p.keywords||'');
 const loc=encodeURIComponent(p.location||'');
 return `https://www.linkedin.com/jobs/search/?keywords=${q}&location=${loc}&f_TPR=r604800&sortBy=DD`;
}
function mailDraft(profile,job){
 const subject=`Application — ${job.title} at ${job.company}`;
 const skills=(profile.skills||[]).slice(0,5).join(', ');
 const body=`Hello,\n\nI am applying for the ${job.title} role at ${job.company}. ${profile.summary||''}\nMy relevant skills include ${skills}. ${profile.experience?('Experience: '+profile.experience+'.'):''}\nI would welcome a conversation about how I can contribute.\n\nKind regards,\n${profile.name||''}\n${profile.email||''}\n${profile.linkedin||''}`;
 return {subject,body,to:job.contactEmail||''};
}
function mailto(d){return `mailto:${encodeURIComponent(d.to||'')}?subject=${encodeURIComponent(d.subject)}&body=${encodeURIComponent(d.body)}`;}
function gmailUrl(d){return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(d.to||'')}&su=${encodeURIComponent(d.subject)}&body=${encodeURIComponent(d.body)}`;}
function parseCSV(text){
 const lines=String(text||'').trim().split(/\r?\n/).filter(Boolean); if(lines.length<2)return[];
 const head=lines[0].split(/[,;]/).map(h=>norm(h).trim());
 return lines.slice(1).map(line=>{
  const cells=line.split(/[,;]/).map(c=>c.trim().replace(/^"|"$/g,''));
  const o={};head.forEach((h,i)=>o[h]=cells[i]||'');return o;
 });
}
function eveningRecap(apps,dateStr){
 const today=dateStr||new Date().toISOString().slice(0,10);
 const sent=apps.filter(a=>a.sentAt&&a.sentAt.slice(0,10)===today);
 const replies=apps.filter(a=>a.replyAt&&a.replyAt.slice(0,10)===today);
 const waiting=apps.filter(a=>a.status==='sent'&&!a.replyAt);
 const interviews=apps.filter(a=>a.status==='interview');
 let md=`# Evening recap — ${today}\n\n- Sent today: ${sent.length}\n- Replies today: ${replies.length}\n- Waiting for reply: ${waiting.length}\n- Interviews: ${interviews.length}\n`;
 if(replies.length){md+='\n## Replies\n'+replies.map(a=>`- ${a.company} — ${a.title}: ${a.replyNote||a.status}`).join('\n')+'\n';}
 if(waiting.length){md+='\n## Waiting (oldest first)\n'+waiting.slice().sort((a,b)=>String(a.sentAt).localeCompare(String(b.sentAt))).map(a=>`- ${a.company} — ${a.title} (sent ${String(a.sentAt||'').slice(0,10)})`).join('\n')+'\n';}
 md+='\n## Tomorrow\n- Review new matches, approve or reject each proposal.\n- Follow up applications waiting 7+ days.\n';
 return md;
}
function normalizeRemoteOK(rows){return (rows||[]).slice(1).map(j=>({id:'remoteok-'+j.id,title:j.position,company:j.company,location:j.location||'Remote',description:String(j.description||'').replace(/<[^>]+>/g,' '),tags:j.tags||[],url:j.url,source:'Remote OK',salaryMin:j.salary_min||0,contactEmail:''}));}
function normalizeArbeitnow(data){return ((data&&data.data)||[]).map(j=>({id:'arbeitnow-'+j.slug,title:j.title,company:j.company_name,location:j.location+(j.remote?' Remote':''),description:String(j.description||'').replace(/<[^>]+>/g,' '),tags:j.tags||[],url:j.url,source:'Arbeitnow',salaryMin:0,contactEmail:''}));}
function normalizeRemotive(data){return ((data&&data.jobs)||[]).map(j=>({id:'remotive-'+j.id,title:j.title,company:j.company_name,location:j.candidate_required_location||'Remote',description:String(j.description||'').replace(/<[^>]+>/g,' '),tags:j.tags||[],url:j.url,source:'Remotive',salaryMin:0,contactEmail:''}));}

// --- v2 ---
const SKILL_DICT=['javascript','typescript','python','java','react','node','sql','excel','premiere','after effects','photoshop','illustrator','figma','tiktok','seo','marketing','sales','vente','comptabilite','accounting','gestion','management','anglais','english','francais','communication','service client','customer service','logistique','warehouse','cuisine','cooking','sante','nursing','electricite','mecanique','data','machine learning','ai','cloud','aws','docker','git','wordpress','shopify','crm','hubspot','salesforce','video','montage','design','redaction','copywriting','support','helpdesk'];
function analyzeCV(text){const t=norm(text);const skills=SKILL_DICT.filter(k=>new RegExp('(^|[^a-z0-9])'+norm(k).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'([^a-z0-9]|$)').test(t));
 const email=(String(text).match(/[\w.+-]+@[\w-]+\.[\w.]+/)||[])[0]||'';
 const phone=(String(text).match(/(?:\+?\d[\s.-]?){8,15}\d/)||[])[0]||'';
 const years=[...String(text).matchAll(/(\d+)\s*(?:ans|years|annees)/gi)].map(m=>+m[1]);
 const wordsCount=words(text).length;
 return {skills,email,phone,maxYearsMentioned:years.length?Math.max(...years):0,words:wordsCount,hasSummary:wordsCount>40,tips:[skills.length<5?'Add more concrete skills/tools':'',!email?'Add an email':'',wordsCount<80?'CV text is short — add achievements with numbers':''].filter(Boolean)};}
function extractPdfTextFallback(arrayBufferText){ // browser: naive Tj string extraction, honest fallback
 const s=String(arrayBufferText||'');const out=[...s.matchAll(/\(([^()]{2,})\)\s*Tj/g)].map(m=>m[1]);
 return out.join(' ').replace(/\\([()\\])/g,'$1');}
function parseSalary(text){const t=norm(text).replace(/\s/g,'');let m=t.match(/(\d{2,3})k?\s*[-–a]\s*(\d{2,3})k/);if(m)return{min:+m[1]*1000,max:+m[2]*1000};
 m=t.match(/(\d{4,6})(?:€|eur|euros)?\s*(?:\/|par)?\s*(?:an|year|annuel)/);if(m)return{min:+m[1],max:+m[1]};
 m=t.match(/(\d{3,5})\s*(?:€|eur)\s*(?:\/|par)?\s*mois/);if(m)return{min:+m[1]*12,max:+m[1]*12};
 m=t.match(/(\d{2,3})k\b/);if(m)return{min:+m[1]*1000,max:+m[1]*1000};return null;}
function dedupeJobs(jobs){const seen=new Map();for(const j of jobs){const key=norm(j.company)+'|'+norm(j.title).replace(/[^a-z0-9]/g,'').slice(0,60);
 if(!seen.has(key))seen.set(key,{...j,sources:[j.source]});else{const e=seen.get(key);if(!e.sources.includes(j.source))e.sources.push(j.source);if((j.description||'').length>(e.description||'').length)e.description=j.description;}}
 return [...seen.values()];}
function newAlerts(profile,jobs,seenIds,minScore){const seen=new Set(seenIds||[]);return dedupeJobs(jobs).filter(j=>!seen.has(j.id)).map(j=>({...j,...scoreJob(profile,j)})).filter(j=>j.score>=(minScore||60)).sort((a,b)=>b.score-a.score);}
function letterVariants(profile,job){const base=mailDraft(profile,job);const skills=(profile.skills||[]).slice(0,4).join(', ');
 return {short:{subject:base.subject,body:`Hello,\n\nI am applying for ${job.title} at ${job.company}. Relevant skills: ${skills}. ${profile.summary||''}\nAvailable for a call this week.\n\n${profile.name||''}`},
 formal:base,
 creative:{subject:`${job.title} — why ${profile.name||'I'} fit ${job.company}`,body:`Hello ${job.company} team,\n\nYour ${job.title} opening matches exactly what I do: ${skills}. ${profile.experience?('Background: '+profile.experience+'.'):''} ${profile.summary||''}\nI would love to show concrete examples in a short call.\n\nKind regards,\n${profile.name||''}\n${profile.linkedin||''}`}};}
function interviewPrep(profile,job){const s=scoreJob(profile,job);return {company:job.company,title:job.title,
 pitch:`I am applying for ${job.title} at ${job.company}. My strengths: ${(profile.skills||[]).slice(0,5).join(', ')}. ${profile.summary||''}`,
 likelyQuestions:[`Why ${job.company}?`,`Tell us about your experience relevant to ${job.title}.`,'What is your biggest achievement?','How do you handle tight deadlines?','What are your salary expectations?','When can you start?'],
 gapsToPrepare:s.gaps,checklist:['Research the company and recent news','Prepare 3 examples with numbers (STAR)','Prepare 3 questions to ask them','Test camera/mic or plan the route','Bring CV and ID if on site']};}
function followUpsDue(apps,today,days){const t=new Date(today||Date.now());return apps.filter(a=>a.status==='sent'&&!a.replyAt&&a.sentAt&&(t-new Date(a.sentAt))/864e5>=(days||7))
 .map(a=>({...a,daysWaiting:Math.floor((t-new Date(a.sentAt))/864e5),draft:`Hello,\n\nI applied for ${a.title} on ${String(a.sentAt).slice(0,10)} and wanted to follow up politely. I remain very interested and available for a conversation.\n\nKind regards`}));}
function toICS(events){const esc=s=>String(s||'').replace(/[,;\\]/g,' ');const dt=d=>new Date(d).toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//JobHuntAgent//EN',...events.flatMap(e=>['BEGIN:VEVENT','UID:'+(e.uid||Math.random().toString(36).slice(2))+'@jobhunt','DTSTART:'+dt(e.start),'SUMMARY:'+esc(e.title),'DESCRIPTION:'+esc(e.description||''),'END:VEVENT']),'END:VCALENDAR'].join('\r\n');}
function classifyReply(text){const t=norm(text);
 if(/entretien|interview|rendez-vous|call|visio|meet/.test(t))return{type:'interview',next:'Confirm date/time, prepare with interview prep'};
 if(/offre|offer|contrat|contract|embauche|welcome aboard/.test(t))return{type:'offer',next:'Read terms carefully before signing'};
 if(/malheureusement|unfortunately|refus|rejected|not selected|autre candidat|ne correspond/.test(t))return{type:'rejected',next:'Thank them, ask feedback, keep door open'};
 if(/test|exercice|assessment|mission|cas pratique/.test(t))return{type:'test',next:'Note deadline, do the test, reply before due date'};
 if(/cv|portfolio|document|piece|informations complementaires/.test(t))return{type:'info_request',next:'Send requested documents promptly'};
 return{type:'reply',next:'Read and reply within 24h'};}
function dashboardStats(apps){const by={};apps.forEach(a=>by[a.status]=(by[a.status]||0)+1);
 const sent=apps.filter(a=>a.sentAt).length,replies=apps.filter(a=>a.replyAt).length;
 const waits=apps.filter(a=>a.sentAt&&a.replyAt).map(a=>(new Date(a.replyAt)-new Date(a.sentAt))/864e5);
 return {total:apps.length,byStatus:by,sent,replies,replyRate:sent?Math.round(100*replies/sent):0,
 avgReplyDays:waits.length?+(waits.reduce((x,y)=>x+y,0)/waits.length).toFixed(1):null,
 interviews:by.interview||0,offers:by.offer||0};}
function parseLinkedInExport(files){ // official data export CSVs: Positions.csv, Skills.csv, Profile.csv
 const out={positions:[],skills:[],profile:{}};
 for(const [name,text] of Object.entries(files||{})){const rows=parseCSV(text);const n=norm(name);
  if(n.includes('position'))out.positions=rows.map(r=>({title:r.title||'',company:r['company name']||r.company||'',started:r['started on']||'',description:r.description||''}));
  else if(n.includes('skill'))out.skills=rows.map(r=>r.name||r.skill||Object.values(r)[0]).filter(Boolean);
  else if(n.includes('profile')&&rows[0])out.profile={name:((rows[0]['first name']||'')+' '+(rows[0]['last name']||'')).trim(),headline:rows[0].headline||'',summary:rows[0].summary||''};}
 return out;}
function normalizeJobicy(data){return ((data&&data.jobs)||[]).map(j=>({id:'jobicy-'+j.id,title:j.jobTitle,company:j.companyName,location:j.jobGeo||'Remote',description:String(j.jobDescription||j.jobExcerpt||'').replace(/<[^>]+>/g,' '),tags:j.jobIndustry||[],url:j.url,source:'Jobicy',salaryMin:j.annualSalaryMin||0,contactEmail:''}));}
function normalizeTheMuse(data){return ((data&&data.results)||[]).map(j=>({id:'themuse-'+j.id,title:j.name,company:(j.company||{}).name||'',location:((j.locations||[])[0]||{}).name||'',description:String(j.contents||'').replace(/<[^>]+>/g,' '),tags:(j.categories||[]).map(c=>c.name),url:(j.refs||{}).landing_page||'',source:'The Muse',salaryMin:0,contactEmail:''}));}
function normalizeAdzuna(data){return ((data&&data.results)||[]).map(j=>({id:'adzuna-'+j.id,title:j.title,company:(j.company||{}).display_name||'',location:(j.location||{}).display_name||'',description:j.description||'',tags:[(j.category||{}).label].filter(Boolean),url:j.redirect_url,source:'Adzuna',salaryMin:j.salary_min||0,contactEmail:''}));}
function normalizeFranceTravail(data){return ((data&&data.resultats)||[]).map(j=>({id:'ft-'+j.id,title:j.intitule,company:(j.entreprise||{}).nom||'',location:(j.lieuTravail||{}).libelle||'',description:j.description||'',tags:[j.typeContrat,j.experienceLibelle].filter(Boolean),url:j.origineOffre&&j.origineOffre.urlOrigine||'',source:'France Travail',salaryMin:0,contactEmail:(j.contact||{}).courriel||''}));}

const api={analyzeCV,extractPdfTextFallback,parseSalary,dedupeJobs,newAlerts,letterVariants,interviewPrep,followUpsDue,toICS,classifyReply,dashboardStats,parseLinkedInExport,normalizeJobicy,normalizeTheMuse,normalizeAdzuna,normalizeFranceTravail,scoreJob,linkedinUrl,mailDraft,mailto,gmailUrl,parseCSV,eveningRecap,normalizeRemoteOK,normalizeArbeitnow,normalizeRemotive,norm,words};
if(typeof module!=='undefined')module.exports=api; root.JobCore=api;
})(typeof window!=='undefined'?window:globalThis);
