"use strict";
const $=id=>document.getElementById(id);
const byId=new Map(topics.map(t=>[t.id,t]));
const groupMap=new Map(groups.map(g=>[g.id,g]));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hash=id=>'#'+encodeURIComponent(id);
const state={id:'home',open:new Set(['grammar'])};
const icons={clock:'◷',branch:'⌘',layers:'▤',message:'◫',book:'Aa',check:'✓'};
function nav(){ $('nav').innerHTML='<a class="nav-home '+(state.id==='home'?'active':'')+'" href="#home" '+(state.id==='home'?'aria-current="page"':'')+'>⌂ &nbsp; Обзор</a>'+groups.map(g=>{
const ts=topics.filter(t=>t.group===g.id);const active=state.open.has(g.id);
return '<div><button class="nav-group" data-group="'+g.id+'" aria-expanded="'+active+'">'+esc(g.title)+'<span class="chevron">⌄</span></button><div class="nav-links" '+(!active?'hidden':'')+'><a class="nav-link '+(state.id===g.id?'active':'')+'" href="'+hash(g.id)+'">Все темы</a>'+ts.map(t=>'<a class="nav-link '+(state.id===t.id?'active':'')+'" href="'+hash(t.id)+'" '+(state.id===t.id?'aria-current="page"':'')+'>'+esc(t.title)+'</a>').join('')+'</div></div>';
}).join('');
$('nav').querySelectorAll('button[data-group]').forEach(b=>b.onclick=()=>{const id=b.dataset.group;state.open.has(id)?state.open.delete(id):state.open.add(id);nav();$('nav').querySelector('[data-group="'+id+'"]').focus()});
}
function listLink(t){return '<a class="quick-link" href="'+hash(t.id)+'"><span>'+esc(t.title)+'<small>'+esc(t.meaning)+'</small></span><span class="chevron-next" aria-hidden="true">›</span></a>'}
function section(id,title,inner){return '<section class="section" id="sec-'+id+'"><h2>'+esc(title)+'</h2>'+inner+'</section>'}
function crumbs(group,title=''){return '<div class="breadcrumb"><a href="#home">Справочник</a><span> / </span>'+(group?(title?'<a href="'+hash(group.id)+'">'+esc(group.title)+'</a><span> / </span>':esc(group.title)):'')+esc(title)+'</div>'}
function pluralTopics(n){return n%100>=11&&n%100<=14?'тем':n%10===1?'тема':n%10>=2&&n%10<=4?'темы':'тем'}
function showHome(){
$('article').innerHTML='<div class="hero"><h1>Испанский A0–A2</h1><p class="subtitle">Справочник по пройденным темам: правила, короткие примеры с переводом и разбор ошибок. Найди нужную конструкцию и освежи знания.</p></div>'+
section('groups','Разделы','<div class="group-grid">'+groups.map(g=>'<a class="group-card" href="'+hash(g.id)+'"><div class="group-icon" aria-hidden="true">'+icons[g.icon]+'</div><h3>'+esc(g.title)+'</h3><p>'+esc(g.description)+'</p><small>'+topics.filter(t=>t.group===g.id).length+' '+pluralTopics(topics.filter(t=>t.group===g.id).length)+'</small></a>').join('')+'</div>')+
section('review','Стоит повторить','<div class="quick-list">'+['ser-estar-hay','possessives','reflexive-verbs','la-hora','prepositions','ir-a-infinitive','acordarse-de','study-mistakes'].map(id=>listLink(byId.get(id))).join('')+'</div>');
}
function verbRows(list){return list.map(({t,n})=>'<tr><td class="verb-num">'+n+'</td><th scope="row" class="verb-name"><a href="'+hash(t.id)+'" lang="es">'+esc(t.title)+'</a><small>'+esc(t.meaning)+'</small></th>'+t.table.slice(1).map(row=>'<td lang="es">'+esc(row[1])+'</td>').join('')+'</tr>').join('')}
function showVerbs(g){
 const verbs=topics.filter(t=>t.group===g.id&&t.tableTitle==='Спряжение'&&t.table.length===7).map((t,i)=>({t,n:i+1,index:normalize([t.title,t.meaning,...t.table.slice(1).map(x=>x[1])].join(' '))}));
 $('article').innerHTML=crumbs(g)+'<h1>'+esc(g.title)+'</h1><p class="subtitle">Все формы изученных глаголов в настоящем времени.</p>'+
 '<a class="verb-rule" href="#present">Правила спряжения -ar, -er, -ir</a>'+
 section('topics','Все глаголы','<div class="verb-search"><label for="verbQuery">Быстрый поиск</label><div class="verb-search-input"><span class="search-icon" aria-hidden="true"></span><input id="verbQuery" type="search" placeholder="Например: estar, находиться, estoy…" autocomplete="off"></div><span class="verb-count" id="verbCount" role="status" aria-live="polite"></span></div><div class="table-wrap verb-scroll" role="region" aria-label="Таблица спряжения глаголов" tabindex="0"><table class="forms verb-table"><thead><tr><th scope="col" class="verb-num">№</th><th scope="col" class="verb-name">Глагол / перевод</th>'+persons.map(p=>'<th scope="col">'+esc(p)+'</th>').join('')+'</tr></thead><tbody id="verbRows"></tbody></table></div>');
 const filter=()=>{const q=normalize($('verbQuery').value);const terms=q.split(' ').filter(Boolean);const rows=verbs.filter(v=>terms.every(term=>v.index.includes(term)));$('verbRows').innerHTML=rows.length?verbRows(rows):'<tr><td colspan="8" class="verb-empty">Ничего не найдено</td></tr>';$('verbCount').textContent=rows.length+' из '+verbs.length};
 $('verbQuery').addEventListener('input',filter);filter();
}
function showGroup(g){if(g.id==='verbs'){showVerbs(g);return;} $('article').innerHTML=crumbs(g)+'<h1>'+esc(g.title)+'</h1><p class="subtitle">'+esc(g.description)+'</p>'+section('topics','Все темы','<div class="topic-list">'+topics.filter(t=>t.group===g.id).map(listLink).join('')+'</div>')}
function makeTable(t){if(!t.table||!t.table.length)return '';return section('table',t.tableTitle||'Таблица','<div class="table-wrap"><table class="forms"><thead><tr>'+t.table[0].map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+t.table.slice(1).map(row=>'<tr>'+row.map((x,i)=>i===0?'<th scope="row">'+esc(x)+'</th>':'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>')}
function showTopic(t){
const g=groupMap.get(t.group),i=topics.indexOf(t);
$('article').innerHTML=crumbs(g,t.title)+'<h1>'+esc(t.title)+'</h1><p class="subtitle">'+esc(t.meaning)+'</p><div class="formula" id="sec-formula"><span class="formula-label">Формула</span><code>'+esc(t.rule)+'</code></div>'+
section('usage','Когда использовать','<ul class="notes">'+t.notes.map(n=>'<li>'+esc(n)+'</li>').join('')+'</ul>')+
makeTable(t)+section('examples','Примеры','<div class="example-list">'+t.examples.map(([en,ru])=>'<div class="example"><div class="example-en" lang="es">'+esc(en)+'</div><div class="example-ru">'+esc(ru)+'</div></div>').join('')+'</div>')+
(t.mistake?section('mistakes','На что обратить внимание','<div class="mistake"><strong>Ошибка / различие</strong><p>'+esc(t.mistake)+'</p></div>'):'')+
(t.related.length?section('related','Связанные темы','<div class="related">'+t.related.map(id=>byId.get(id)).filter(Boolean).map(r=>'<a href="'+hash(r.id)+'">'+esc(r.title)+'</a>').join('')+'</div>'):'')+
'<div class="article-pager">'+(i>0?'<a href="'+hash(topics[i-1].id)+'"><small>Предыдущая тема</small>'+esc(topics[i-1].title)+'</a>':'<span></span>')+(i<topics.length-1?'<a href="'+hash(topics[i+1].id)+'"><small>Следующая тема</small>'+esc(topics[i+1].title)+'</a>':'<a href="#home"><small>Все разделы</small>Обзор</a>')+'</div>';
}
function setToc(){const sections=Array.from($('article').querySelectorAll('[id^="sec-"]'));$('toc').innerHTML=sections.length?'<strong>На этой странице</strong>'+sections.map(s=>'<a href="#" data-section="'+s.id+'">'+esc(s.querySelector('h2,.formula-label').textContent)+'</a>').join(''):'';$('toc').querySelectorAll('[data-section]').forEach(a=>a.onclick=e=>{e.preventDefault();$(a.dataset.section).scrollIntoView({block:'start'})})}
function closeMenu(){ $('sidebar').classList.remove('open');$('overlay').hidden=true;$('menuToggle').setAttribute('aria-expanded','false')}
function route(){let id;try{id=decodeURIComponent(location.hash.slice(1))||'home'}catch{id='home'};if(!byId.has(id)&&!groupMap.has(id))id='home';state.id=id;document.documentElement.dataset.page=id;
if(byId.has(id)){const t=byId.get(id);state.open.add(t.group);showTopic(t);document.title=t.title+' — Spanish Handbook'}else if(groupMap.has(id)){state.open.add(id);showGroup(groupMap.get(id));document.title=groupMap.get(id).title+' — Spanish Handbook'}else{showHome();document.title='Spanish Handbook — A0–A2'}
nav();setToc();closeMenu();window.scrollTo(0,0);
const active=$('nav').querySelector('.nav-link.active');if(active){const sb=$('sidebar');if(active.offsetTop<sb.scrollTop||active.offsetTop>sb.scrollTop+sb.clientHeight-45)sb.scrollTop=Math.max(0,active.offsetTop-130)}
}
const normalize=s=>String(s??'').toLowerCase().replace(/ё/g,'е').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘]/g,"'").replace(/[^a-zа-я0-9'\s]/g,' ').replace(/\s+/g,' ').trim();
const words=s=>normalize(s).split(' ').filter(Boolean);
const stopWords=new Set('я ты он она оно мы вы они меня тебя его ее нас вас их мой моя мои твой наш ваш это этот эта эти тот та те той того такой как что кто чем к с со в во на по у от до за из для о об при через и или а но же ли бы не ни be am is are was were the a an of in on at for and or to i you he she we they it my your our their'.split(' '));
const commonPrefix=(a,b)=>{let i=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;return i};
function tokenWeight(term,token){
 if(term===token)return 1;
 if(term.length>=3&&token.startsWith(term))return .88;
 if(/^[а-я]+$/.test(term)&&/^[а-я]+$/.test(token)){
   const shared=commonPrefix(term,token);
   if(shared>=5&&shared>=Math.ceil(Math.min(term.length,token.length)*.60))return .75;
 }
 return 0;
}
const index=topics.map(t=>{
 const primary=normalize(t.title+' '+t.meaning), detail=normalize([t.rule,...t.notes,...t.examples.flat(),...(t.table||[]).flat(),t.mistake,groupMap.get(t.group).title].join(' '));
 return {t,title:normalize(t.title),primary,detail,pWords:words(primary),dWords:words(detail)};
});
function rankTopics(raw){
 const q=normalize(raw);if(!q)return [];
 const all=words(q),significant=[...new Set(all.filter(w=>!stopWords.has(w)))];
 const terms=significant.length?significant:all;
 return index.map(({t,title,primary,detail,pWords,dWords})=>{
   let score=0, matched=0;
   for(const term of terms){
     let p=0,d=0;
     for(const token of pWords)p=Math.max(p,tokenWeight(term,token));
     for(const token of dWords)d=Math.max(d,tokenWeight(term,token));
     if(p||d){matched++;score+=p?18*p:4*d}
   }
   if(title===q)score+=100;
   else if(title.includes(q))score+=35;
   if(primary.includes(q))score+=28;
   else if((' '+detail+' ').includes(' '+q+' '))score+=15;
   if(!significant.length&&!primary.includes(q)&&!detail.includes(q))return null;
   if(!matched&&!score)return null;
   // For multiword queries, prefer relevant lexical matches without requiring every word in one article.
   score+=matched/terms.length*6;
   return {t,score,matched};
 }).filter(Boolean).sort((a,b)=>b.score-a.score||b.matched-a.matched).slice(0,24);
}
function search(){
const q=normalize($('query').value);if(!q){$('results').innerHTML='<p class="empty">Введи слово или фразу. Например: <b>ser</b>, <b>гулять</b>, <b>во сколько</b>.</p>';return}
const matches=rankTopics(q);
$('results').innerHTML=matches.length?matches.map(({t})=>'<a class="result" href="'+hash(t.id)+'"><b>'+esc(t.title)+'</b><small>'+esc(t.meaning)+' · '+esc(groupMap.get(t.group).title)+'</small></a>').join(''):'<p class="empty">Ничего не найдено. Попробуй другое слово или более короткую фразу.</p>';
}
function openSearch(){if(!$('searchDialog').open)$('searchDialog').showModal();$('query').focus();search()}
$('searchTrigger').addEventListener('click',openSearch);$('closeSearch').onclick=()=>$('searchDialog').close();$('query').oninput=search;
$('results').onclick=e=>{if(e.target.closest('a'))$('searchDialog').close()};
$('query').onkeydown=e=>{if(e.key==='Enter'){const a=$('results').querySelector('a');if(a){e.preventDefault();a.click()}}else if(e.key==='ArrowDown'){const a=$('results').querySelector('a');if(a){e.preventDefault();a.focus()}}};
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}else if(e.key==='Escape')closeMenu()});
$('searchDialog').addEventListener('click',e=>{if(e.target===$('searchDialog'))$('searchDialog').close()});
$('menuToggle').onclick=()=>{const open=!$('sidebar').classList.contains('open');if(open){$('sidebar').classList.add('open');$('overlay').hidden=false;$('menuToggle').setAttribute('aria-expanded','true')}else closeMenu()};$('overlay').onclick=closeMenu;
function setTheme(theme){document.documentElement.dataset.theme=theme;$('theme').setAttribute('aria-label',theme==='dark'?'Включить светлую тему':'Включить тёмную тему');try{localStorage.setItem('spanish-handbook-theme',theme)}catch{}}
let saved;try{saved=localStorage.getItem('spanish-handbook-theme')}catch{}setTheme(saved==='dark'||saved==='light'?saved:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');$('theme').onclick=()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
window.addEventListener('hashchange',route);route();
