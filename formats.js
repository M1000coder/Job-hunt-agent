(function(root){
const C=(typeof module!=='undefined'&&typeof require!=='undefined')?require('./core.js'):root.JobCore;
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function detectFormat(text){const s=String(text||'').trim();
 if(!s)return'empty';if(s.startsWith('{')||s.startsWith('[')){try{JSON.parse(s);return'json';}catch(e){}}
 if(s.split(/\r?\n/).filter(Boolean).every(l=>{try{JSON.parse(l);return true}catch(e){return false}})&&s.includes('\n'))return'ndjson';
 if(/<rss|<feed|<channel|<item>|<entry>/i.test(s))return'rss-atom';
 if(s.startsWith('<'))return'xml';
 if(/^\|.*\|/m.test(s)&&/^\|[\s:|-]+\|/m.test(s))return'markdown-table';
 if(/^-\s+[A-Za-z0-9_-]+:\s/m.test(s)||(/^[A-Za-z0-9_-]+:\s/m.test(s)&&/^- /m.test(s)))return'yaml';
 if(s.includes('\t'))return'tsv';return'csv';}
function rowsFromObjects(arr){return Array.isArray(arr)?arr:[];}
function parseAny(text){
 const fmt=detectFormat(text);const s=String(text||'').trim();
 if(fmt==='json'){const d=JSON.parse(s);return {format:fmt,rows:rowsFromObjects(Array.isArray(d)?d:(d.apps||d.jobs||d.applications||[d]))};}
 if(fmt==='ndjson')return {format:fmt,rows:s.split(/\r?\n/).filter(Boolean).map(l=>JSON.parse(l))};
 if(fmt==='csv'||fmt==='tsv')return {format:fmt,rows:C.parseCSV(s.replace(/\t/g,','))};
 if(fmt==='markdown-table'){const lines=s.split(/\r?\n/).filter(l=>l.trim().startsWith('|'));
  const head=lines[0].split('|').map(x=>x.trim()).filter(Boolean);
  const rows=lines.slice(2).map(l=>{const cells=l.split('|').map(x=>x.trim()).filter((x,i,a)=>!(i===0&&x==='')&&!(i===a.length-1&&x===''));
   const o={};head.forEach((h,i)=>o[C.norm(h)]=cells[i]||'');return o;});return {format:fmt,rows};}
 if(fmt==='rss-atom'||fmt==='xml'){const items=[...s.matchAll(/<(?:item|entry)>([\s\S]*?)<\/(?:item|entry)>/gi)].map(m=>m[1]);
  const tag=(x,n)=>{const m=x.match(new RegExp('<'+n+'[^>]*>([\\s\\S]*?)</'+n+'>','i'))||x.match(new RegExp('<'+n+'[^>]*href="([^"]+)"','i'));return m?m[1].replace(/<!\[CDATA\[|\]\]>/g,'').replace(/<[^>]+>/g,' ').trim():'';};
  return {format:fmt,rows:items.map(x=>({title:tag(x,'title'),company:tag(x,'author')||tag(x,'dc:creator'),url:tag(x,'link'),description:tag(x,'description')||tag(x,'summary'),published:tag(x,'pubDate')||tag(x,'updated')}))};}
 if(fmt==='yaml'){const rows=[];let cur=null;
  for(const line of s.split(/\r?\n/)){const item=line.match(/^\s*-\s*([A-Za-z0-9_-]+):\s*(.*)$/);const kv=line.match(/^\s+([A-Za-z0-9_-]+):\s*(.*)$/);
   if(item){cur={};rows.push(cur);cur[C.norm(item[1])]=item[2].replace(/^"|"$/g,'');}
   else if(kv&&cur)cur[C.norm(kv[1])]=kv[2].replace(/^"|"$/g,'');}
  return {format:fmt,rows};}
 return {format:fmt,rows:[]};}
const COLS=['company','title','status','sentAt','replyAt','replyNote','url'];
function toCSV(rows,sep){sep=sep||',';const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
 return [COLS.join(sep),...(rows||[]).map(r=>COLS.map(c=>q(r[c]??r[C.norm(c)]??'')).join(sep))].join('\n');}
function toMarkdown(rows){return ['| '+COLS.join(' | ')+' |','| '+COLS.map(()=>'---').join(' | ')+' |',
 ...(rows||[]).map(r=>'| '+COLS.map(c=>String(r[c]??'').replace(/\|/g,'/')).join(' | ')+' |')].join('\n');}
function toYAML(rows){return (rows||[]).map(r=>COLS.map((c,i)=>(i? '  ':'- ')+c+': '+JSON.stringify(String(r[c]??''))).join('\n')).join('\n');}
function toXML(rows){return '<?xml version="1.0" encoding="UTF-8"?>\n<applications>\n'+(rows||[]).map(r=>'  <application>'+COLS.map(c=>'<'+c+'>'+esc(r[c]??'')+'</'+c+'>').join('')+'</application>').join('\n')+'\n</applications>';}
function toHTML(rows,title){return '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>'+esc(title||'Job Hunt Agent export')+'</title><style>body{font-family:system-ui}table{border-collapse:collapse}td,th{border:1px solid #ccc;padding:6px}</style></head><body><h1>'+esc(title||'Applications')+'</h1><table><tr>'+COLS.map(c=>'<th>'+c+'</th>').join('')+'</tr>'+(rows||[]).map(r=>'<tr>'+COLS.map(c=>'<td>'+esc(r[c]??'')+'</td>').join('')+'</tr>').join('')+'</table></body></html>';}
function toNDJSON(rows){return (rows||[]).map(r=>JSON.stringify(r)).join('\n');}
function exportAs(rows,format){switch(String(format).toLowerCase()){
 case 'csv':return{ext:'csv',mime:'text/csv',text:toCSV(rows)};
 case 'tsv':return{ext:'tsv',mime:'text/tab-separated-values',text:toCSV(rows,'\t')};
 case 'md':case 'markdown':return{ext:'md',mime:'text/markdown',text:toMarkdown(rows)};
 case 'yaml':case 'yml':return{ext:'yaml',mime:'text/yaml',text:toYAML(rows)};
 case 'xml':return{ext:'xml',mime:'application/xml',text:toXML(rows)};
 case 'html':return{ext:'html',mime:'text/html',text:toHTML(rows)};
 case 'ndjson':case 'jsonl':return{ext:'ndjson',mime:'application/x-ndjson',text:toNDJSON(rows)};
 default:return{ext:'json',mime:'application/json',text:JSON.stringify(rows,null,2)};}}
const FORMATS=['json','csv','tsv','markdown','yaml','xml','html','ndjson','ics'];
const api={detectFormat,parseAny,toCSV,toMarkdown,toYAML,toXML,toHTML,toNDJSON,exportAs,FORMATS,COLS};
if(typeof module!=='undefined')module.exports=api;root.JobFormats=api;
})(typeof window!=='undefined'?window:globalThis);
