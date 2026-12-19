(function(root){
const C=(typeof module!=='undefined'&&typeof require!=='undefined')?require('./core.js'):root.JobCore;
const norm=C.norm;
// ---------- Precise adaptive questionnaire ----------
const QUESTIONNAIRE=[
 {id:'titles',group:'target',q:'Exact job titles wanted (and synonyms)?',type:'list',weight:10},
 {id:'seniority',group:'target',q:'Seniority: intern/junior/mid/senior/lead/executive?',type:'text',weight:6},
 {id:'sectors',group:'target',q:'Sectors/industries wanted?',type:'list',weight:6},
 {id:'skills',group:'skills',q:'Core skills/tools, with years each?',type:'list',weight:10},
 {id:'mustSkills',group:'skills',q:'Must-have skills in the job (deal-breaker if absent)?',type:'list',weight:8},
 {id:'languages',group:'skills',q:'Spoken languages + level (A1-C2/native)?',type:'list',weight:6},
 {id:'achievements',group:'proof',q:'Achievements with numbers (results, % , €, time saved)?',type:'list',weight:10},
 {id:'portfolio',group:'proof',q:'Portfolio / GitHub / work samples URL?',type:'text',weight:5},
 {id:'education',group:'proof',q:'Education & certifications?',type:'text',weight:4},
 {id:'countries',group:'place',q:'Countries/cities you can work in?',type:'list',weight:8},
 {id:'workAuth',group:'place',q:'Work authorisation / visa status per country?',type:'text',weight:8},
 {id:'remoteMode',group:'place',q:'Remote / hybrid (days) / on-site?',type:'text',weight:7},
 {id:'commuteKm',group:'place',q:'Max commute (km/minutes)?',type:'number',weight:4},
 {id:'timezone',group:'place',q:'Timezone + overlap hours you accept?',type:'text',weight:4},
 {id:'contract',group:'terms',q:'Contract: CDI/CDD/freelance/stage/alternance/part-time?',type:'text',weight:7},
 {id:'salaryMin',group:'terms',q:'Minimum salary + currency + gross/net?',type:'number',weight:7},
 {id:'dayRate',group:'terms',q:'Freelance day/hour rate if relevant?',type:'number',weight:3},
 {id:'benefits',group:'terms',q:'Benefits wanted (health, RTT, bonus, equity, training)?',type:'list',weight:4},
 {id:'schedule',group:'terms',q:'Schedule constraints (nights/weekends/shifts)?',type:'text',weight:4},
 {id:'travel',group:'terms',q:'Travel % accepted?',type:'text',weight:3},
 {id:'companySize',group:'company',q:'Company size: startup/SME/large/public?',type:'text',weight:5},
 {id:'companyType',group:'company',q:'Company type: agency/product/NGO/public/retail…?',type:'text',weight:5},
 {id:'targetCompanies',group:'company',q:'Dream companies (boost)?',type:'list',weight:5},
 {id:'blockCompanies',group:'company',q:'Companies to never show?',type:'list',weight:6},
 {id:'values',group:'company',q:'Values/mission that matter (climate, health, education…)?',type:'list',weight:4},
 {id:'dealbreakers',group:'filters',q:'Absolute deal-breakers?',type:'list',weight:8},
 {id:'exclude',group:'filters',q:'Exclude keywords?',type:'list',weight:5},
 {id:'availability',group:'timing',q:'Available from / notice period?',type:'text',weight:5},
 {id:'urgency',group:'timing',q:'Urgency: this week / month / exploring?',type:'text',weight:3},
 {id:'letterTone',group:'letter',q:'Email tone: formal/warm/bold/short?',type:'text',weight:3},
 {id:'letterLang',group:'letter',q:'Email language (auto = job language)?',type:'text',weight:3}
];
function profileCompleteness(p){let got=0,total=0;const missing=[];
 for(const q of QUESTIONNAIRE){total+=q.weight;const v=p[q.id];const has=Array.isArray(v)?v.length>0:(v!==undefined&&v!==''&&v!==0&&v!==null);
  if(has)got+=q.weight;else missing.push(q);}
 return {score:Math.round(100*got/total),missing:missing.sort((a,b)=>b.weight-a.weight),answered:QUESTIONNAIRE.length-missing.length,total:QUESTIONNAIRE.length};}
function adaptiveQuestions(p){const out=[];const t=norm(JSON.stringify(p||{}));
 const add=(id,q,why)=>out.push({id,q,why});
 if(!p.titles||!p.titles.length)add('titles','Which exact job title should I optimise for first?','Ranking needs a primary target');
 if(!p.achievements||!p.achievements.length)add('achievements','Give 3 achievements with numbers (result, %, time, money).','Letters with proof get replies');
 if(/remote|teletravail/.test(t)&&!p.timezone)add('timezone','Your timezone and minimum overlap hours with the team?','Remote jobs filter on overlap');
 if(/freelance|contractor/.test(t)&&!p.dayRate)add('dayRate','Your day rate / hourly rate and minimum mission length?','Freelance matching needs a rate');
 if(/junior|intern|stage|alternance|apprentice/.test(t))add('school','School/programme, rhythm (days in company vs class), start date?','Alternance/stage offers filter on rhythm');
 if(!p.workAuth)add('workAuth','In which countries are you authorised to work without sponsorship?','Avoids impossible applications');
 if(!p.languages||!p.languages.length)add('languages','Languages spoken with levels (e.g. French native, English B2)?','Many offers require a language level');
 if(!p.salaryMin&&!p.dayRate)add('salaryMin','Salary floor (amount, currency, gross/net) below which I hide offers?','Prevents wasted applications');
 if(!p.dealbreakers||!p.dealbreakers.length)add('dealbreakers','Any absolute deal-breakers (sector, schedule, on-site, travel)?','Exact matching needs hard filters');
 if(!p.availability)add('availability','Earliest start date / notice period?','Recruiters ask immediately');
 if(!p.portfolio)add('portfolio','Portfolio/GitHub/samples link to include as proof?','Proof beats claims in the email');
 return out;}
// ---------- Multilingual job language + synonyms ----------
const LANG_STOP={en:['the','and','with','experience','team','you','will','job','work','skills'],fr:['le','la','les','avec','experience','equipe','vous','poste','travail','competences'],es:['el','la','los','con','experiencia','equipo','puesto','trabajo','habilidades'],de:['der','die','das','mit','erfahrung','team','stelle','arbeit','kenntnisse'],it:['il','la','con','esperienza','squadra','lavoro','competenze','ruolo'],pt:['o','a','com','experiencia','equipe','trabalho','habilidades','vaga'],nl:['de','het','met','ervaring','team','functie','werk','vaardigheden'],pl:['i','z','doswiadczenie','zespol','praca','umiejetnosci','stanowisko']};
function detectLanguage(text){const s=String(text||'');
 if(/[\u3040-\u30ff]/.test(s))return'ja';if(/[\uac00-\ud7a3]/.test(s))return'ko';
 if(/[\u4e00-\u9fff]/.test(s))return'zh';if(/[\u0600-\u06ff]/.test(s))return'ar';
 if(/[\u0400-\u04ff]/.test(s))return/[іїєґ]/i.test(s)?'uk':'ru';
 if(/[\u0900-\u097f]/.test(s))return'hi';if(/[\u0370-\u03ff]/.test(s))return'el';
 const w=new Set(C.words(s));let best='en',bs=-1;
 for(const [l,stops]of Object.entries(LANG_STOP)){const sc=stops.filter(x=>w.has(x)).length;if(sc>bs){bs=sc;best=l;}}
 return best;}
const SYNONYMS={developer:['developpeur','desarrollador','entwickler','sviluppatore','desenvolvedor','programmeur'],editor:['monteur','editor de video','cutter','montatore'],designer:['graphiste','disenador','gestalter','grafico'],sales:['vente','ventas','vertrieb','vendite','vendas'],manager:['responsable','gerente','leiter','responsabile'],remote:['teletravail','remoto','fernarbeit','da remoto','a distancia'],internship:['stage','practicas','praktikum','tirocinio','estagio'],apprenticeship:['alternance','aprendizaje','ausbildung','apprendistato'],nurse:['infirmier','enfermero','krankenpfleger','infermiere'],teacher:['enseignant','profesor','lehrer','insegnante','professor'],cook:['cuisinier','cocinero','koch','cuoco','cozinheiro'],driver:['chauffeur','conductor','fahrer','autista','motorista']};
function expandTerms(terms){const out=new Set();for(const t of terms||[]){out.add(norm(t));
 for(const [canon,vars]of Object.entries(SYNONYMS)){if(norm(t).includes(canon)||vars.some(v=>norm(t).includes(v))){out.add(canon);vars.forEach(v=>out.add(v));}}}
 return [...out];}
// ---------- Source directory: countries, sectors, small ads ----------
const S=(name,country,kind,url,note)=>({name,country,kind,url,note:note||''});
const SOURCE_DIRECTORY=[
 // global / remote / aggregators (search links, official sites)
 S('LinkedIn Jobs','global','network','https://www.linkedin.com/jobs/search/?keywords={q}&location={loc}','Official search + alerts; no scraping'),
 S('Indeed','global','aggregator','https://www.indeed.com/jobs?q={q}&l={loc}'),
 S('Glassdoor','global','aggregator','https://www.glassdoor.com/Job/jobs.htm?sc.keyword={q}'),
 S('Google Jobs','global','aggregator','https://www.google.com/search?q={q}+jobs+{loc}&ibp=htl;jobs'),
 S('Remote OK','global','remote','https://remoteok.com/remote-{q}-jobs','Free API feed in app'),
 S('Remotive','global','remote','https://remotive.com/remote-jobs/search?query={q}','Free API feed in app'),
 S('We Work Remotely','global','remote','https://weworkremotely.com/remote-jobs/search?term={q}'),
 S('Jobicy','global','remote','https://jobicy.com/jobs?search_keywords={q}','Free API feed in app'),
 S('Arbeitnow','EU','aggregator','https://www.arbeitnow.com/jobs?search={q}','Free API feed in app'),
 S('EURES','EU','public','https://eures.europa.eu/jobseekers/find-job_en','EU public employment mobility'),
 S('Wellfound','global','startup','https://wellfound.com/jobs?query={q}'),
 S('Y Combinator Jobs','global','startup','https://www.ycombinator.com/jobs?query={q}'),
 S('Hacker News Who is hiring','global','tech','https://hn.algolia.com/?q=who+is+hiring+{q}'),
 S('GitHub Jobs discussions','global','tech','https://github.com/search?q={q}+hiring&type=discussions'),
 S('Stack Overflow Jobs archive','global','tech','https://stackoverflow.com/jobs?searchTerm={q}'),
 S('Dribbble Jobs','global','design','https://dribbble.com/jobs?search={q}'),
 S('Behance Jobs','global','design','https://www.behance.net/joblist?search={q}'),
 S('Malt','EU','freelance','https://www.malt.fr/s?q={q}'),
 S('Upwork','global','freelance','https://www.upwork.com/nx/search/jobs/?q={q}'),
 S('Fiverr','global','freelance','https://www.fiverr.com/search/gigs?query={q}'),
 // France + francophone
 S('France Travail','FR','public','https://candidat.francetravail.fr/offres/recherche?motsCles={q}&lieux={loc}','Free API with account'),
 S('APEC','FR','public','https://www.apec.fr/candidat/recherche-emploi.html/emploi?motsCles={q}'),
 S('HelloWork','FR','aggregator','https://www.hellowork.com/fr-fr/emploi/recherche.html?k={q}&l={loc}'),
 S('Welcome to the Jungle','FR','startup','https://www.welcometothejungle.com/fr/jobs?query={q}'),
 S('Leboncoin Emploi','FR','small-ads','https://www.leboncoin.fr/recherche?category=33&text={q}'),
 S('Indeed France','FR','aggregator','https://fr.indeed.com/jobs?q={q}&l={loc}'),
 S('Cadremploi','FR','aggregator','https://www.cadremploi.fr/emploi/liste_offres.html?motscles={q}'),
 S('Jobijoba','FR','aggregator','https://www.jobijoba.com/fr/emploi/{q}'),
 S('Actiris','BE','public','https://www.actiris.brussels/fr/citoyens/offres-demploi/'),
 S('VDAB','BE','public','https://www.vdab.be/vindeenjob/vacatures?zoekterm={q}'),
 S('jobs.ch','CH','aggregator','https://www.jobs.ch/en/vacancies/?term={q}'),
 S('Jobup','CH','aggregator','https://www.jobup.ch/en/jobs/?term={q}'),
 S('Guichet Emploi Luxembourg','LU','public','https://adem.public.lu/fr/demandeurs-emploi.html'),
 S('Job Bank Canada','CA','public','https://www.jobbank.gc.ca/jobsearch/jobsearch?searchstring={q}'),
 S('Emploi Québec','CA','public','https://placement.emploiquebec.gouv.qc.ca/'),
 // English-speaking
 S('USAJOBS','US','public','https://www.usajobs.gov/Search/Results?k={q}'),
 S('Craigslist Jobs','US','small-ads','https://www.craigslist.org/search/jjj?query={q}'),
 S('Dice','US','tech','https://www.dice.com/jobs?q={q}'),
 S('ZipRecruiter','US','aggregator','https://www.ziprecruiter.com/jobs-search?search={q}'),
 S('GOV.UK Find a job','UK','public','https://findajob.dwp.gov.uk/search?q={q}'),
 S('Reed','UK','aggregator','https://www.reed.co.uk/jobs/{q}-jobs'),
 S('Totaljobs','UK','aggregator','https://www.totaljobs.com/jobs/{q}'),
 S('Gumtree Jobs','UK','small-ads','https://www.gumtree.com/search?search_category=jobs&q={q}'),
 S('IrishJobs','IE','aggregator','https://www.irishjobs.ie/Jobs/{q}'),
 S('SEEK','AU','aggregator','https://www.seek.com.au/{q}-jobs'),
 S('Gumtree Australia','AU','small-ads','https://www.gumtree.com.au/s-jobs/{q}/k0c9302'),
 S('SEEK NZ','NZ','aggregator','https://www.seek.co.nz/{q}-jobs'),
 S('Kijiji Jobs','CA','small-ads','https://www.kijiji.ca/b-jobs/canada/{q}/k0c45l0'),
 // Europe
 S('Bundesagentur für Arbeit','DE','public','https://www.arbeitsagentur.de/jobsuche/suche?angebotsart=1&was={q}'),
 S('StepStone DE','DE','aggregator','https://www.stepstone.de/jobs/{q}'),
 S('Kleinanzeigen Jobs','DE','small-ads','https://www.kleinanzeigen.de/s-jobs/{q}/k0c102'),
 S('InfoJobs','ES','aggregator','https://www.infojobs.net/ofertas-trabajo/{q}'),
 S('SEPE Empléate','ES','public','https://www.empleate.gob.es/empleo/#/ofertas'),
 S('Milanuncios Empleo','ES','small-ads','https://www.milanuncios.com/ofertas-de-empleo/?s={q}'),
 S('InfoJobs Italia','IT','aggregator','https://www.infojobs.it/offerte-lavoro/{q}'),
 S('Subito Lavoro','IT','small-ads','https://www.subito.it/annunci-italia/vendita/offerte-lavoro/?q={q}'),
 S('Net-Empregos','PT','aggregator','https://www.net-empregos.com/pesquisa-empregos.asp?chaves={q}'),
 S('OLX Emprego PT','PT','small-ads','https://www.olx.pt/emprego/q-{q}/'),
 S('Nationale Vacaturebank','NL','aggregator','https://www.nationalevacaturebank.nl/vacature/zoeken?query={q}'),
 S('Marktplaats Vacatures','NL','small-ads','https://www.marktplaats.nl/l/vacatures/#q:{q}'),
 S('Pracuj.pl','PL','aggregator','https://www.pracuj.pl/praca/{q};kw'),
 S('OLX Praca','PL','small-ads','https://www.olx.pl/praca/q-{q}/'),
 S('Arbetsförmedlingen','SE','public','https://arbetsformedlingen.se/platsbanken/annonser?q={q}'),
 S('Jobindex','DK','aggregator','https://www.jobindex.dk/jobsoegning?q={q}'),
 S('Duunitori','FI','aggregator','https://duunitori.fi/tyopaikat?search={q}'),
 S('Jobs.cz','CZ','aggregator','https://www.jobs.cz/prace/?q%5B%5D={q}'),
 S('Kariera.gr','GR','aggregator','https://www.kariera.gr/jobs?keywords={q}'),
 // World
 S('Naukri','IN','aggregator','https://www.naukri.com/{q}-jobs'),
 S('OLX Jobs IN','IN','small-ads','https://www.olx.in/jobs/q-{q}'),
 S('JobStreet SG','SG','aggregator','https://www.jobstreet.com.sg/{q}-jobs'),
 S('MyCareersFuture','SG','public','https://www.mycareersfuture.gov.sg/search?search={q}'),
 S('Indeed Japan','JP','aggregator','https://jp.indeed.com/jobs?q={q}'),
 S('Gupy','BR','aggregator','https://portal.gupy.io/job-search/term={q}'),
 S('OLX Vagas BR','BR','small-ads','https://www.olx.com.br/vagas-de-emprego?q={q}'),
 S('OCC Mundial','MX','aggregator','https://www.occ.com.mx/empleos/de-{q}/'),
 S('Bayt','AE','aggregator','https://www.bayt.com/en/jobs/{q}-jobs/'),
 S('Dubizzle Jobs','AE','small-ads','https://dubai.dubizzle.com/jobs/?keywords={q}'),
 // Sectors
 S('GitHub (tech hiring)','global','tech','https://github.com/search?q={q}+hiring&type=repositories'),
 S('Product Hunt Jobs','global','startup','https://www.producthunt.com/jobs?query={q}'),
 S('Idealist (NGO)','global','ngo','https://www.idealist.org/en/jobs?q={q}'),
 S('UN Careers','global','public','https://careers.un.org/jobSearchResult.aspx?Keywords={q}'),
 S('EURAXESS (research)','EU','research','https://euraxess.ec.europa.eu/jobs/search?keywords={q}'),
 S('Academic Positions','global','research','https://academicpositions.com/find-jobs?keywords={q}'),
 S('Health eCareers','US','health','https://www.healthecareers.com/search-jobs/?q={q}'),
 S('TES Jobs (education)','UK','education','https://www.tes.com/jobs/search?keywords={q}'),
 S('Caterer (hospitality)','UK','hospitality','https://www.caterer.com/jobs/{q}'),
 S('Construction Jobs','UK','construction','https://www.constructionjobs.co.uk/jobs/{q}'),
 S('eFinancialCareers','global','finance','https://www.efinancialcareers.com/jobs/{q}'),
 S('Sales Jobs','global','sales','https://www.salesjobs.com/search?keywords={q}'),
 S('Marketing Week Jobs','UK','marketing','https://jobs.marketingweek.com/jobs/{q}'),
 S('Adecco','global','agency','https://www.adecco.com/en-us/job-search?q={q}'),
 S('Manpower','global','agency','https://www.manpower.com/en/search?search={q}'),
 S('Randstad','global','agency','https://www.randstad.com/jobs/search/?q={q}')
];
function targetedSearchLinks(profile,opts){
 const o=opts||{};const q=encodeURIComponent([ (profile.titles||[])[0]||'', (profile.skills||[]).slice(0,2).join(' ')].join(' ').trim()||'jobs');
 const loc=encodeURIComponent(profile.location||(profile.countries||[])[0]||'');
 const countries=new Set([...(profile.countries||[]).map(x=>String(x).toUpperCase()),'GLOBAL','EU']);
 return SOURCE_DIRECTORY.filter(s=>{
   if(o.country&&s.country!==o.country&&s.country!=='global')return false;
   if(o.kind&&s.kind!==o.kind)return false;
   if(o.onlyRelevant&&!(countries.has(s.country.toUpperCase())||s.country==='global'||s.country==='EU'))return false;
   return true;})
  .map(s=>({...s,searchUrl:s.url.replace('{q}',q).replace('{loc}',loc)}));}
// ---------- Exact ranking ----------
function rankJobs(profile,jobs){
 const blocked=(profile.blockCompanies||[]).map(norm),targets=(profile.targetCompanies||[]).map(norm);
 const must=expandTerms(profile.mustSkills||[]),deal=expandTerms(profile.dealbreakers||[]);
 const values=(profile.values||[]).map(norm),benefits=(profile.benefits||[]).map(norm);
 const sectors=(profile.sectors||[]).map(norm),langs=(profile.languages||[]).map(x=>norm(String(x).split(/[\s(]/)[0]));
 return (jobs||[]).map(j=>{
  const base=C.scoreJob(profile,j);let score=base.score;const reasons=[...base.reasons],gaps=[...base.gaps];
  const text=norm([j.title,j.company,j.location,j.description,(j.tags||[]).join(' ')].join(' '));
  let hard=false;
  if(blocked.some(b=>b&&norm(j.company).includes(b))){hard=true;gaps.push('Blocked company');}
  const db=deal.filter(d=>d&&text.includes(d));if(db.length){hard=true;gaps.push('Deal-breaker: '+db.join(', '));}
  const mustHit=must.filter(m=>text.includes(m));
  if(must.length){if(mustHit.length===must.length){score+=10;reasons.push('All must-haves present');}
   else{gaps.push('Missing must-have: '+must.filter(m=>!mustHit.includes(m)).join(', '));score-=8;}}
  if(targets.some(t=>t&&norm(j.company).includes(t))){score+=12;reasons.push('Target company');}
  const vHit=values.filter(v=>v&&text.includes(v));if(vHit.length){score+=Math.min(8,3*vHit.length);reasons.push('Values: '+vHit.join(', '));}
  const bHit=benefits.filter(b=>b&&text.includes(b));if(bHit.length){score+=Math.min(6,2*bHit.length);reasons.push('Benefits: '+bHit.join(', '));}
  const sHit=sectors.filter(s=>s&&text.includes(s));if(sHit.length){score+=6;reasons.push('Sector: '+sHit.join(', '));}
  if(profile.seniority&&text.includes(norm(profile.seniority))){score+=5;reasons.push('Seniority matches');}
  if(profile.companySize&&text.includes(norm(profile.companySize))){score+=4;reasons.push('Company size matches');}
  const jobLang=detectLanguage((j.title||'')+' '+(j.description||''));
  if(langs.length&&langs.some(l=>l.startsWith(jobLang)||jobLang.startsWith(l.slice(0,2)))){score+=4;reasons.push('Job language: '+jobLang);}
  else if(langs.length)gaps.push('Job language detected: '+jobLang+' (check your level)');
  if(hard)score=Math.min(score,5);
  return {...j,score:Math.max(0,Math.min(100,Math.round(score))),reasons,gaps,hardFiltered:hard,jobLang};
 }).sort((a,b)=>b.score-a.score);}
// ---------- Company research (public links + signals, no scraping) ----------
function companyResearch(profile,job){
 const company=job.company||'';const text=String(job.description||'');const t=norm(text);
 const email=(text.match(/[\w.+-]+@([\w-]+\.[\w.]+)/)||[])[1]||'';
 const domain=email&&!/gmail|yahoo|hotmail|outlook/.test(email)?email:'';
 const q=encodeURIComponent(company);
 const signals=[];
 const sig=(re,label)=>{if(re.test(t))signals.push(label);};
 sig(/startup|scale-up|seed|series [abc]|funding|levee de fonds/,'startup/funded signals');
 sig(/remote|teletravail|hybrid|hybride/,'remote/hybrid mentioned');
 sig(/equity|bspce|stock options|bonus|13e mois|rtt|mutuelle/,'benefits/equity mentioned');
 sig(/fast[- ]paced|dynamic|exigeant/,'fast-paced wording');
 sig(/inclusive|diversity|diversite|egalite/,'inclusion wording');
 sig(/sustainable|climate|climat|impact|mission/,'mission/impact wording');
 const stack=['react','python','java','node','aws','docker','figma','premiere','excel','salesforce','hubspot','wordpress','shopify','sql'].filter(s=>t.includes(s));
 const hooks=[];
 if(signals.length)hooks.push('Mention: '+signals[0]);
 if(stack.length)hooks.push('Mirror their stack/tools: '+stack.slice(0,4).join(', '));
 hooks.push('Name one concrete thing about '+company+' (product, client, recent news) found via the links below — never invent it.');
 return {company,domain,signals,stack,hooks,
  links:[
   {label:'Official website search',url:'https://www.google.com/search?q='+q+'+official+site'},
   ...(domain?[{label:'Company domain',url:'https://'+domain}]:[]),
   {label:'Wikipedia',url:'https://en.wikipedia.org/w/index.php?search='+q},
   {label:'Wikidata',url:'https://www.wikidata.org/w/index.php?search='+q},
   {label:'LinkedIn company search',url:'https://www.linkedin.com/search/results/companies/?keywords='+q},
   {label:'News',url:'https://www.google.com/search?q='+q+'&tbm=nws'},
   {label:'Reviews (Glassdoor search)',url:'https://www.glassdoor.com/Search/results.htm?keyword='+q},
   {label:'France: Societe.com',url:'https://www.societe.com/cgi-bin/search?champs='+q},
   {label:'France: Pappers',url:'https://www.pappers.fr/recherche?q='+q},
   {label:'UK: Companies House',url:'https://find-and-update.company-information.service.gov.uk/search?q='+q},
   {label:'US: SEC EDGAR',url:'https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&company='+q},
   {label:'Crunchbase search',url:'https://www.crunchbase.com/textsearch?q='+q}
  ],
  questionsToAsk:['What does success look like in 3 months?','Why is this role open now?','Team size and who I would work with daily?','Next steps and timeline?'],
  note:'Public links only — open them yourself; this tool does not scrape company sites or LinkedIn.'};}
// ---------- Ultra-personalised masterclass letter ----------
const LETTER_I18N={
 en:{hello:c=>'Hello'+(c?' '+c+' team':'')+',',apply:(t,c)=>'I am applying for the '+t+' role at '+c+'.',proof:'Proof, not promises:',fit:'Why this fits:',cta:'I would welcome a 20-minute call this week to show concrete examples.',regards:'Kind regards',subject:(t,c,n)=>t+' at '+c+' — '+(n||'application'),ps:'Work samples: '},
 fr:{hello:c=>'Bonjour'+(c?' à toute l’équipe '+c:'')+',',apply:(t,c)=>'Je candidate au poste de '+t+' chez '+c+'.',proof:'Des preuves, pas des promesses :',fit:'Pourquoi ça correspond :',cta:'Je serais ravi d’un échange de 20 minutes cette semaine pour vous montrer des exemples concrets.',regards:'Cordialement',subject:(t,c,n)=>t+' chez '+c+' — '+(n||'candidature'),ps:'Exemples de travail : '},
 es:{hello:c=>'Hola'+(c?' equipo de '+c:'')+',',apply:(t,c)=>'Me postulo al puesto de '+t+' en '+c+'.',proof:'Pruebas, no promesas:',fit:'Por qué encaja:',cta:'Me encantaría una llamada de 20 minutos esta semana para mostrar ejemplos concretos.',regards:'Un saludo',subject:(t,c,n)=>t+' en '+c+' — '+(n||'candidatura'),ps:'Ejemplos de trabajo: '},
 de:{hello:c=>'Hallo'+(c?' Team '+c:'')+',',apply:(t,c)=>'Ich bewerbe mich als '+t+' bei '+c+'.',proof:'Belege statt Versprechen:',fit:'Warum es passt:',cta:'Gerne zeige ich in einem 20-minütigen Gespräch konkrete Beispiele.',regards:'Mit freundlichen Grüßen',subject:(t,c,n)=>t+' bei '+c+' — '+(n||'Bewerbung'),ps:'Arbeitsproben: '},
 it:{hello:c=>'Buongiorno'+(c?' team '+c:'')+',',apply:(t,c)=>'Mi candido per il ruolo di '+t+' presso '+c+'.',proof:'Prove, non promesse:',fit:'Perché è adatto:',cta:'Sarei felice di una chiamata di 20 minuti per mostrare esempi concreti.',regards:'Cordiali saluti',subject:(t,c,n)=>t+' presso '+c+' — '+(n||'candidatura'),ps:'Esempi di lavoro: '},
 pt:{hello:c=>'Olá'+(c?' equipe '+c:'')+',',apply:(t,c)=>'Candidato-me à vaga de '+t+' na '+c+'.',proof:'Provas, não promessas:',fit:'Por que combina:',cta:'Adoraria uma chamada de 20 minutos para mostrar exemplos concretos.',regards:'Atenciosamente',subject:(t,c,n)=>t+' na '+c+' — '+(n||'candidatura'),ps:'Exemplos de trabalho: '},
 nl:{hello:c=>'Hallo'+(c?' team '+c:'')+',',apply:(t,c)=>'Ik solliciteer naar de functie '+t+' bij '+c+'.',proof:'Bewijs, geen beloftes:',fit:'Waarom dit past:',cta:'Graag toon ik in een gesprek van 20 minuten concrete voorbeelden.',regards:'Met vriendelijke groet',subject:(t,c,n)=>t+' bij '+c+' — '+(n||'sollicitatie'),ps:'Werkvoorbeelden: '}
};
function requirementEvidence(profile,job){
 const text=norm([job.title,job.description,(job.tags||[]).join(' ')].join(' '));
 const skills=(profile.skills||[]).filter(s=>text.includes(norm(s))||expandTerms([s]).some(v=>text.includes(v)));
 const achievements=(profile.achievements||[]).filter(a=>norm(a).split(/\W+/).some(w=>w.length>4&&text.includes(w)));
 return {matchedSkills:skills,matchedAchievements:achievements.length?achievements:(profile.achievements||[]).slice(0,3)};}
function masterclassLetter(profile,job,opts){
 const o=opts||{};const research=companyResearch(profile,job);
 const lang=(o.lang&&LETTER_I18N[o.lang])?o.lang:((profile.letterLang&&LETTER_I18N[profile.letterLang])?profile.letterLang:(LETTER_I18N[detectLanguage((job.title||'')+' '+(job.description||''))]?detectLanguage((job.title||'')+' '+(job.description||'')):'en'));
 const L=LETTER_I18N[lang];const ev=requirementEvidence(profile,job);
 const tone=o.tone||profile.letterTone||'warm';
 const proofLines=[...ev.matchedAchievements.slice(0,3).map(a=>'• '+a),
   ...(ev.matchedSkills.length?['• '+(lang==='fr'?'Compétences directement utiles : ':'Directly relevant skills: ')+ev.matchedSkills.slice(0,6).join(', ')]:[])];
 const hook=research.signals.length?('\n'+(lang==='fr'?'Votre annonce mentionne ':'Your posting mentions ')+research.signals[0]+(lang==='fr'?' — c’est exactement le contexte où je donne le meilleur.':' — exactly the context where I do my best work.')):'';
 const body=[L.hello(job.company),'',L.apply(job.title,job.company)+(profile.summary?' '+profile.summary:'')+hook,'',
  L.proof,...(proofLines.length?proofLines:['• '+(profile.experience||profile.summary||'—')]),'',
  L.fit+' '+(ev.matchedSkills.slice(0,4).join(', ')||(profile.skills||[]).slice(0,4).join(', '))+(profile.availability?(' · '+(lang==='fr'?'Disponible : ':'Available: ')+profile.availability):''),'',
  L.cta,'',L.regards+',',profile.name||'',profile.email||'',profile.linkedin||'',
  ...(profile.portfolio?['',L.ps+profile.portfolio]:[])].filter(x=>x!==undefined).join('\n');
 const subjects=[L.subject(job.title,job.company,profile.name),
  (lang==='fr'?'Candidature — ':'Application — ')+job.title+' · '+job.company,
  job.title+' · '+(ev.matchedSkills.slice(0,2).join(' + ')||profile.name||'')];
 const quality={hasProof:proofLines.length>0,hasNumbers:/\d/.test(body),hasHook:!!hook,hasCTA:true,hasPortfolio:!!profile.portfolio,
  score:0,warnings:[]};
 quality.score=(quality.hasProof?30:0)+(quality.hasNumbers?25:0)+(quality.hasHook?20:0)+(quality.hasPortfolio?15:0)+10;
 if(!quality.hasNumbers)quality.warnings.push('Add an achievement with a number — proof beats adjectives.');
 if(!profile.portfolio)quality.warnings.push('Add a portfolio/samples link.');
 if(!quality.hasHook)quality.warnings.push('Open a company-research link and add one true, specific sentence about the company.');
 return {subject:subjects[0],subjects,body,to:job.contactEmail||'',lang,tone,evidence:ev,research,quality,
  checklist:['Read every line — only true facts, no invented metrics','Check recipient email and attachment (CV)','Validate the exact text before opening mail/Gmail','Nothing is sent automatically']};}

const api={QUESTIONNAIRE,profileCompleteness,adaptiveQuestions,detectLanguage,SYNONYMS,expandTerms,SOURCE_DIRECTORY,targetedSearchLinks,rankJobs,companyResearch,requirementEvidence,masterclassLetter,LETTER_I18N};
if(typeof module!=='undefined')module.exports=api;root.JobPro=api;
})(typeof window!=='undefined'?window:globalThis);
