/* BLOCK. search — a magnifier in the bottom bar opens a drawer from below with the search
   field at the bottom, by the thumb. Results update on every letter, grouped in clear
   sections: exercises, programs, calculators, approaches, progression, formats, reference,
   settings and pages. Matching ignores case, accents and hyphens, takes the start of words
   first, forgives one typo in longer words and understands a few Swedish words. */
(function(){
const $=id=>document.getElementById(id);
const RM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const COARSE=()=>matchMedia('(pointer:coarse)').matches;
const svg=(d,w=22)=>`<svg class="ic" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC={
  search:svg('<circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.6 15.6 4.4 4.4"/>',24),
  ex:svg('<path d="M6.5 7v10M17.5 7v10M3.8 9.5v5M20.2 9.5v5M6.5 12h11"/>'),
  prog:svg('<rect x="4" y="5" width="16" height="15.5" rx="3"/><path d="M8.5 3v4M15.5 3v4M4 10h16M8 14h3.5M8 17.2h7"/>'),
  calc:svg('<rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 15.8h.01M12 15.8h.01M15.5 15.8h.01"/>'),
  appr:svg('<circle cx="12" cy="12" r="8.5"/><path d="m15.2 8.8-2 4.4-4.4 2 2-4.4z"/>'),
  prg:svg('<path d="M4 18.5 9.5 13l3.5 3.5L20 9.5"/><path d="M15 9.5h5v5"/>'),
  fmt:svg('<rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/>'),
  ref:svg('<path d="M5 4.5h9.5a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h9.5"/>'),
  set:svg('<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M6 18l1.6-1.6M16.4 7.6 18 6"/>'),
  page:svg('<path d="M9 5l7 7-7 7"/>'),
  recent:svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  x:svg('<path d="M7 7l10 10M17 7 7 17"/>',16)};

/* ---------- styles ---------- */
const st=document.createElement('style');st.textContent=`
.tbsrch{flex:0 0 auto;width:58px;height:58px;border-radius:50%;border:1px solid rgba(255,255,255,.08);background:rgba(28,28,31,.88);color:#fff;display:grid;place-items:center;pointer-events:auto;
  -webkit-backdrop-filter:blur(18px) saturate(1.4);backdrop-filter:blur(18px) saturate(1.4);transition:transform 140ms ease-out}
.tbsrch:active{transform:scale(.95)}
/* room for the magnifier: the round buttons and the pill get a little slimmer */
.tabin{gap:6px}
.tbplus{width:58px;height:58px}
.tbp{padding:4px}
.tbp button{height:48px;gap:2px;font-size:10.5px;letter-spacing:-.01em}
.sqscrim{position:fixed;inset:0;z-index:94;background:rgba(0,0,0,.6);opacity:0;pointer-events:none;transition:opacity 240ms ease}
.sqscrim.on{opacity:1;pointer-events:auto}
.sq{position:fixed;left:0;right:0;bottom:var(--kb,0px);top:calc(env(safe-area-inset-top,0px) + 48px);z-index:95;max-width:620px;margin:0 auto;display:flex;flex-direction:column;
  background:#121214;border-radius:24px 24px 0 0;border:1px solid var(--line);border-bottom:0;transform:translateY(105%);visibility:hidden;
  transition:transform 320ms cubic-bezier(.32,.72,0,1),visibility 0s linear 320ms}
.sq.on{transform:none;visibility:visible;transition:transform 320ms cubic-bezier(.32,.72,0,1)}
.sq.drag{transition:none}
@media (prefers-reduced-motion:reduce){.sq,.sq.on,.sqscrim{transition:none}}
.sqhead{flex:none;height:30px;display:grid;place-items:center;touch-action:none;cursor:grab}
.sqhead i{width:38px;height:5px;border-radius:3px;background:#48484c}
.sqres{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:0 18px 12px}
.sqsec{margin:0 0 22px}
.sqsec:first-child{margin-top:6px}
.sqsh{display:flex;align-items:baseline;gap:8px;margin:0 0 4px;padding:0 2px}
.sqsh b{font-size:13px;font-weight:700;color:var(--dim);letter-spacing:0}
.sqsh small{font-size:12px;color:var(--dim-2);font-variant-numeric:tabular-nums}
.sqlist{background:rgba(255,255,255,.04);border-radius:16px;padding:0 12px}
.sqr{width:100%;display:flex;align-items:center;gap:12px;padding:11px 0;background:none;border:0;color:#fff;font:inherit;text-align:left;transition:transform 140ms ease-out}
.sqr+.sqr{border-top:1px solid rgba(255,255,255,.06)}
.sqr:active{transform:scale(.985)}
.sqr.act{background:rgba(255,255,255,.05);border-radius:10px;margin:0 -8px;padding:11px 8px;width:calc(100% + 16px)}
.sqr .sqi{flex:0 0 36px;height:36px;border-radius:11px;background:var(--surface-2);display:grid;place-items:center;color:var(--accent)}
.sqr .sqt{flex:1;min-width:0}
.sqr .sqt b{display:block;font-size:16px;font-weight:600;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sqr .sqt small{display:block;font-size:13px;color:var(--dim);margin-top:2px;line-height:1.35;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sqr mark{background:none;color:var(--accent);font-weight:700}
.sqr .chev{flex:none;color:var(--dim-2);font-size:20px}
.sqmore{width:100%;min-height:44px;background:none;border:0;border-top:1px solid rgba(255,255,255,.06);color:var(--dim);font:inherit;font-size:14px;font-weight:600;text-align:left;padding:0}
.sqempty{color:var(--dim);font-size:15px;line-height:1.5;margin:14px 2px 0}
.sqempty b{color:#fff}
.sqchips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 22px}
.sqchips button{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line);background:none;color:#fff;font:inherit;font-size:14px;font-weight:600;transition:transform 140ms ease-out}
.sqchips button:active{transform:scale(.96)}
.sqbar{flex:none;display:flex;align-items:center;gap:10px;padding:10px 14px calc(env(safe-area-inset-bottom,0px) + 12px);border-top:1px solid var(--line);background:#121214}
.sq.kb .sqbar{padding-bottom:10px}
.sqf{flex:1;min-width:0;position:relative;display:flex;align-items:center}
.sqf .ic{position:absolute;left:13px;color:var(--dim);pointer-events:none}
.sqf input{width:100%;height:50px;border-radius:14px;border:1px solid #3a3a3f;background:#0b0b0d;color:#fff;font:inherit;font-size:17px;padding:0 44px 0 44px;outline:none;-webkit-appearance:none;appearance:none;transition:border-color 160ms ease}
.sqf input:focus{border-color:#fff}
.sqf input::placeholder{color:var(--dim-2)}
.sqf input::-webkit-search-cancel-button{display:none}
.sqclr{position:absolute;right:6px;width:38px;height:38px;border-radius:50%;border:0;background:none;color:var(--dim);display:grid;place-items:center;padding:0}
.sqclr[hidden]{display:none}
.sqx{flex:none;min-height:44px;padding:0 4px;border:0;background:none;color:#fff;font:inherit;font-size:16px;font-weight:600}
@media (hover:hover) and (pointer:fine){.sqr:hover{background:rgba(255,255,255,.05);border-radius:10px;margin:0 -8px;padding:11px 8px;width:calc(100% + 16px)}
  .sqchips button:hover,.sqmore:hover{color:#fff;border-color:#fff}}
body.sqopen .aibub{opacity:0;pointer-events:none}
.sqgo{width:100%;min-height:52px;margin-top:14px;border:0;border-radius:999px;background:#fff;color:#000;font:inherit;font-size:16px;font-weight:700;text-align:center;transition:transform 140ms ease-out}
.sqgo:active{transform:scale(.98)}`;
document.head.appendChild(st);

/* ---------- matching ---------- */
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const strip=h=>String(h||'').replace(/<[^>]+>/g,' ').replace(/&[a-z#0-9]+;/gi,' ');
/* a few Swedish words, so "knäböj" finds squats */
const SV={knaboj:'squat',boj:'squat',marklyft:'deadlift',bank:'bench',bankpress:'bench press',axelpress:'overhead press',militarpress:'overhead press',
  armhavning:'push up',armhavningar:'push up',chins:'chin up',pullups:'pull up',rodd:'row',utfall:'lunge',utfallsteg:'lunge',hoftlyft:'hip thrust',
  lopning:'run',springa:'run',sprint:'sprint',hopprep:'jump rope',rorlighet:'mobility',stretch:'mobility',uppvarmning:'warm up',mage:'core',bal:'core',
  ben:'legs',rygg:'back',brost:'chest',axlar:'shoulder',biceps:'curl',triceps:'triceps',grepp:'grip',nacke:'neck',kalkylator:'calculator',raknare:'calculator',
  installningar:'settings',schema:'program',program:'program',upplagg:'approach',traningslogg:'training log',logg:'log',maxlyft:'max',vikt:'weight',
  kalorier:'calories',protein:'protein',fett:'fat',kettlebell:'kettlebell',hantel:'dumbbell',hantlar:'dumbbell',skivstang:'barbell',ringar:'rings',
  gummiband:'band',band:'band',sandsack:'sandbag',klubba:'mace',nyheter:'news',profil:'profile',bibliotek:'library',ovningar:'library',ovning:'exercise'};
/* one typo (swap, extra, missing or wrong letter) between a and b */
function near(a,b){if(a===b)return true;const la=a.length,lb=b.length;if(Math.abs(la-lb)>1)return false;
  let i=0;while(i<la&&i<lb&&a[i]===b[i])i++;
  if(la===lb){if(a.slice(i+1)===b.slice(i+1))return true;return a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2);}
  return la>lb?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1);}
/* how well one query word t matches a normalised field f (0 = no match) */
function hit(t,f,words,compact){if(!f)return 0;
  if(f.startsWith(t))return 100;
  if(words.some(w=>w.startsWith(t)))return 80;
  if(t.length>=3&&compact.includes(t.replace(/ /g,'')))return 55;
  if(t.length>=5&&words.some(w=>near(t,w.slice(0,t.length))||near(t,w)))return 34;
  return 0;}
function prep(fields){return fields.filter(f=>f&&f[0]).map(([text,w])=>{const n=norm(text);return{n,w,words:n.split(' '),c:n.replace(/ /g,'')};});}
function scoreOf(it,toks){let total=0;
  for(const tk of toks){let best=0;
    for(const alt of tk){const ws=alt.split(' ');
      for(const f of it.f){let s=0;
        if(ws.length>1){s=f.n.includes(alt)?90:ws.every(w=>hit(w,f.n,f.words,f.c))?60:0;}
        else s=hit(alt,f.n,f.words,f.c);
        if(f.w<1&&alt.length<3)s=0;
        s*=f.w*(alt===tk[0]?1:.92);if(s>best)best=s;}}
    if(!best)return 0;total+=best;}
  const nm=it.f[0],ph=toks.map(t=>t[0]).join(' ');if(nm&&nm.n===ph)total+=60;
  /* the words in the same order inside the name ("1-10" in "The 1-10 Method") beat scattered hits */
  else if(nm&&toks.length>1&&(' '+nm.n+' ').includes(' '+ph+' '))total+=60;
  return total-Math.min(20,(it.n||'').length*.15)+(it.boost||0);}
function tokens(q){const n=norm(q);if(!n)return[];return n.split(' ').map(w=>{const a=[w];if(SV[w]&&SV[w]!==w)a.push(SV[w]);
  if(w.length>3&&/[^s]s$/.test(w))a.push(w.slice(0,-1));return a;});}
/* mark the matched part of a name */
function mark(name,toks){const s=String(name);const low=s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
  const spans=[];toks.forEach(tk=>tk.forEach(alt=>{alt.split(' ').forEach(w=>{if(w.length<2&&toks.length>1)return;
    const re=new RegExp('(^|[^a-z0-9])('+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','g');let m;
    while((m=re.exec(low))){const at=m.index+m[1].length;spans.push([at,at+w.length]);if(!m[0].length)re.lastIndex++;}});}));
  if(!spans.length)return esc(s);spans.sort((a,b)=>a[0]-b[0]);const merged=[];
  spans.forEach(sp=>{const l=merged[merged.length-1];if(l&&sp[0]<=l[1])l[1]=Math.max(l[1],sp[1]);else merged.push([...sp]);});
  let out='',i=0;merged.forEach(([a,b])=>{out+=esc(s.slice(i,a))+'<mark>'+esc(s.slice(a,b))+'</mark>';i=b;});return out+esc(s.slice(i));}

/* ---------- what can be found ---------- */
const SEC=[['page','Pages','page'],['ex','Exercises','ex'],['prog','Programs','prog'],['calc','Calculators','calc'],['appr','Approaches','appr'],
  ['prg','Progression','prg'],['fmt','Formats and splits','fmt'],['ref','Reference','ref'],['set','Settings','set']];
const SECN=Object.fromEntries(SEC.map(s=>[s[0],s]));
const go=t=>window.blockGo&&blockGo(t);
/* settings are re-rendered when opened, so find the heading by its text afterwards */
const openSettingsAt=name=>{show('settings');try{renderSettings();}catch(e){}
  const el=name&&[...document.querySelectorAll('#v-settings .grp')].find(x=>x.textContent.trim()===name);
  if(el){const y=()=>{const r=el.getBoundingClientRect();window.scrollTo(0,window.scrollY+r.top-70);};setTimeout(y,60);setTimeout(y,200);}};
function logPast(){go('home');try{CAL.day=ymd(Date.now());CAL.form=true;renderHome();}catch(e){}
  const w=document.querySelector('#v-home .hmod[data-mod="cal"]');if(w){w.hidden=false;setTimeout(()=>w.scrollIntoView({block:'start',behavior:RM()?'auto':'smooth'}),80);}}
const PAGES=[['home','Home','Next session, this week, news','start overview',()=>go('home')],
  ['programs','Programs','Every program, by creator','plans schedules',()=>go('programs')],
  ['library','Exercise library','Every exercise with video and cues','exercises moves',()=>go('library')],
  ['profile','Profile','Sessions, training time, maxes','me account stats',()=>go('profile')],
  ['tlog','Training log','Every session you have done, and a summary','history log sessions done',()=>go('tlog')],
  ['news','News','What is new in the app','updates changelog',()=>go('news')],
  ['calc','Calculators','1RM, plates, RPE, points, calories','calculator tools',()=>go('calc')],
  ['maxes','Maxes','Your 1RMs and training maxes','1rm one rep max pr records',()=>openSettingsAt('Maxes')],
  ['settings','Settings','Sync, AI coach, sound, program packs','preferences options',()=>openSettingsAt(null)],
  ['gen','Generate a session','Pick time, focus and equipment','new workout create ai',()=>go('gen')],
  ['build','Build it yourself','Choose exercises from the library','custom own session',()=>{try{buildOpen(null);}catch(e){}}],
  ['run','Run or sprints','An easy run, tempo, intervals or sprints','running cardio',()=>go('run')],
  ['past','Log a past session','Add training you did without the app','retro add',logPast]];
function sheetWith(title,by,body,btn,fn){if(!window.blockSheet)return;
  blockSheet.open(`<h3>${esc(title)}</h3>${by?`<p class="sub">${esc(by)}</p>`:''}<p style="color:#d6d6d9;line-height:1.55;margin:0 0 6px">${esc(body)}</p>
    ${btn?`<button class="sqgo" id="sqGo">${esc(btn)}</button>`:''}`,
    box=>{const b=box.querySelector('#sqGo');if(b)b.onclick=()=>{blockSheet.close();fn();};});}
let IDX=null;
function build(){const L=[];const add=(k,id,n,sub,fields,run,boost)=>L.push({k,id,n,sub,f:prep([[n,1],...fields]),run,boost:boost||0});
  PAGES.forEach(([id,n,sub,kw,fn])=>add('page',id,n,sub,[[sub,.5],[kw,.6]],fn,8));
  try{Object.keys(EX).forEach(id=>{const e=EX[id];if(!e||!e.n)return;const cat=(CAT[e.c]||[])[0]||'';
    add('ex',id,e.n,cat?cat[0]+cat.slice(1).toLowerCase():'',[[cat,.4],[e.k||'',.5]],()=>{const x=exOf({id});if(window.exOpen)exOpen(x);else openSheet(x,null);});});}catch(e){}
  try{PROGRAMS.forEach(P=>{if(!P||!P.id||P.id==='custom')return;const by=P.group||P.by||'';
    add('prog',P.id,P.n,[by,P.sub].filter(Boolean).join(' · '),[[by,.7],[P.sub,.5],[(P.type||[]).join(' '),.5],[strip(INFO[P.id]).slice(0,4000),.22]],()=>go('p:'+P.id),(S.prog===P.id?6:0));});}catch(e){}
  (window.BLOCK_CALCS||[]).forEach(c=>add('calc',c.id,c.n,c.sub,[[c.sub,.5],[c.grp,.4],[c.id==='orm'?'one rep max 1rm':'',.6]],()=>window.blockCalc&&blockCalc(c.id),6));
  const G=window.BLOCK_GEN_INFO?BLOCK_GEN_INFO():{appr:[],prog:[],fmt:[],split:[]};
  G.appr.forEach(a=>add('appr',a.id,a.n,a.by,[[a.by,.7],[a.short,.4],[a.details,.25],['approach',.5]],
    ()=>sheetWith(a.n,a.by,a.details||a.short||'','Generate a session with it',()=>window.blockGenFrom&&blockGenFrom({appr:a.id}))));
  G.prog.forEach(([id,n,s])=>add('prg',id,n,s||'',[[s,.5],['progression progress overload',.55]],
    ()=>sheetWith(n,'Progression in the generator',(s?s[0].toUpperCase()+s.slice(1)+'. ':'')+'Pick it when you make a program in the generator.','Open the generator',()=>go('gen'))));
  G.fmt.forEach(([id,n,s])=>add('fmt',id,n,s||'Session format',[[s,.5],['format',.5]],
    ()=>sheetWith(n,'Session format',(s?s[0].toUpperCase()+s.slice(1)+'. ':'')+'The generator can build a session in this format.','Generate a session like this',()=>window.blockGenFrom&&blockGenFrom({fmt:id}))));
  G.split.forEach(([id,n,s])=>{if(id==='auto')return;add('fmt','split_'+id,n,s?`Split · ${s}`:'Split',[[s,.5],['split',.6]],
    ()=>sheetWith(n,'Program split','A way to spread the week when the generator makes a program.','Open the generator',()=>go('gen')));});
  try{Object.keys(GLOBAL_INFO).forEach(id=>{const h=String(GLOBAL_INFO[id]),t=(h.match(/<h2[^>]*>([^<]+)/)||[])[1]||id,by=(h.match(/class="by">([^<]+)/)||[])[1]||'';
    add('ref',id,t,by,[[by,.5],[strip(h).slice(0,3000),.25]],()=>openInfo(id));});}catch(e){}
  if(!document.querySelector('#v-settings .grp')&&typeof renderSettings==='function'){try{renderSettings();}catch(e){}}
  document.querySelectorAll('#v-settings .grp').forEach((h,i)=>{const t=h.textContent.trim();if(!t)return;
    let rows='',n=h.nextElementSibling,c=0;while(n&&!n.classList.contains('grp')&&c<12){rows+=' '+n.textContent;n=n.nextElementSibling;c++;}
    add('set','s'+i,t,'Settings',[[rows.slice(0,600),.3]],()=>openSettingsAt(t));});
  return L;}

/* ---------- recent ---------- */
const RK='block-search-recent';
const recent=()=>{try{return JSON.parse(localStorage.getItem(RK)||'[]');}catch(e){return[];}};
function remember(it){try{const r=recent().filter(x=>!(x.k===it.k&&x.id===it.id));r.unshift({k:it.k,id:it.id});localStorage.setItem(RK,JSON.stringify(r.slice(0,6)));}catch(e){}}

/* ---------- the drawer ---------- */
const scrim=document.createElement('div');scrim.className='sqscrim';
const dr=document.createElement('div');dr.className='sq';dr.setAttribute('role','dialog');dr.setAttribute('aria-modal','true');dr.setAttribute('aria-label','Search');
dr.innerHTML=`<div class="sqhead" aria-hidden="true"><i></i></div><div class="sqres" id="sqRes" role="listbox" aria-label="Results"></div>
  <div class="sqbar"><label class="sqf">${IC.search}<input id="sqIn" type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"
    placeholder="Search everything" aria-label="Search" aria-controls="sqRes"><button class="sqclr" id="sqClr" aria-label="Clear" hidden>${IC.x}</button></label>
    <button class="sqx" id="sqX">Cancel</button></div>`;
document.body.append(scrim,dr);
const inp=$('sqIn'),res=$('sqRes'),clr=$('sqClr');
let shown=[],act=-1,openK={},back=null;

function rowHTML(it,toks,i){return`<button class="sqr" role="option" data-i="${i}"><span class="sqi">${IC[SECN[it.k][2]]}</span><span class="sqt"><b>${toks?mark(it.n,toks):esc(it.n)}</b>${it.sub?`<small>${esc(it.sub)}</small>`:''}</span><span class="chev">›</span></button>`;}
function render(){const q=inp.value,toks=tokens(q);clr.hidden=!q;act=-1;shown=[];
  if(!IDX)IDX=build();
  if(!toks.length){const R=recent().map(r=>IDX.find(x=>x.k===r.k&&x.id===r.id)).filter(Boolean);
    const chips=[['calc','Calculators'],['library','Library'],['tlog','Training log'],['gen','Generate'],['maxes','Maxes'],['settings','Settings']];
    let h=`<p class="sqempty" style="margin:6px 2px 14px">Search everything in BLOCK.: exercises, programs, calculators, approaches, progression and settings.</p>
      <div class="sqchips">${chips.map(([id,l])=>`<button data-page="${id}">${l}</button>`).join('')}</div>`;
    if(R.length){h+=`<div class="sqsec"><div class="sqsh"><b>Recent</b></div><div class="sqlist">${R.map(it=>{shown.push(it);return rowHTML(it,null,shown.length-1);}).join('')}</div></div>`;}
    res.innerHTML=h;wire();return;}
  /* weak matches (a word deep in a program's notes) only show when nothing better does */
  const all=[];IDX.forEach(it=>{const s=scoreOf(it,toks);if(s>0)all.push([s,it]);});
  const top=all.reduce((m,x)=>Math.max(m,x[0]),0),cut=Math.max(12,Math.min(top,100)*.3),by={};
  all.forEach(x=>{if(x[0]>=cut)(by[x[1].k]=by[x[1].k]||[]).push(x);});
  const order=Object.keys(by).map(k=>{by[k].sort((a,b)=>b[0]-a[0]);return[k,by[k][0][0]];}).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  if(!order.length){res.innerHTML=`<p class="sqempty">Nothing matches <b>${esc(q.trim())}</b>. Try fewer letters, or another word for it.</p>`;return;}
  const LIM={ex:6,prog:5};
  res.innerHTML=order.map(k=>{const list=by[k],lim=openK[k]?list.length:(LIM[k]||4),more=list.length-lim;
    return`<div class="sqsec"><div class="sqsh"><b>${SECN[k][1]}</b><small>${list.length}</small></div><div class="sqlist">${list.slice(0,lim).map(([,it])=>{shown.push(it);return rowHTML(it,toks,shown.length-1);}).join('')}
      ${more>0?`<button class="sqmore" data-more="${k}">Show all ${list.length}</button>`:''}</div></div>`;}).join('');
  res.scrollTop=0;wire();}
function wire(){res.querySelectorAll('.sqr').forEach(b=>b.onclick=()=>pick(shown[+b.dataset.i]));
  res.querySelectorAll('[data-more]').forEach(b=>b.onclick=()=>{const y=res.scrollTop;openK[b.dataset.more]=true;render();res.scrollTop=y;});
  res.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>pick(IDX.find(x=>x.k==='page'&&x.id===b.dataset.page)));}
function pick(it){if(!it)return;remember(it);close(true);setTimeout(()=>{try{it.run();}catch(e){console.warn('[search]',e);}},0);}
function setAct(i){const rows=[...res.querySelectorAll('.sqr')];if(!rows.length)return;act=(i+rows.length)%rows.length;
  rows.forEach((r,j)=>{r.classList.toggle('act',j===act);r.setAttribute('aria-selected',j===act);});rows[act].scrollIntoView({block:'nearest'});}

/* the keyboard pushes the drawer up so the field stays by the thumb */
const vv=window.visualViewport;
function fitKb(){if(!vv)return;const kb=Math.max(0,Math.round(innerHeight-vv.height-vv.offsetTop));dr.style.setProperty('--kb',kb+'px');dr.classList.toggle('kb',kb>60);}
if(vv){vv.addEventListener('resize',fitKb);vv.addEventListener('scroll',fitKb);}

let isOpen=false;
function open(){if(isOpen){inp.focus();return;}isOpen=true;back=document.activeElement;IDX=null;openK={};
  document.body.classList.add('sqopen');document.documentElement.style.overflow='hidden';
  scrim.classList.add('on');dr.classList.add('on');
  /* focus inside the tap, so the phone opens the keyboard */
  inp.focus({preventScroll:true});if(inp.value)inp.select();render();fitKb();}
function close(quick){if(!isOpen)return;isOpen=false;inp.blur();
  document.body.classList.remove('sqopen');document.documentElement.style.overflow='';
  if(quick&&!RM()){dr.style.transition='transform 200ms cubic-bezier(.32,.72,0,1),visibility 0s linear 200ms';setTimeout(()=>{dr.style.transition='';},220);}
  scrim.classList.remove('on');dr.classList.remove('on');dr.style.setProperty('--kb','0px');
  if(!quick&&back&&back.focus)back.focus({preventScroll:true});}
window.blockSearch={open,close};

inp.addEventListener('input',()=>{openK={};render();});
inp.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'){e.preventDefault();setAct(act+1);}
  else if(e.key==='ArrowUp'){e.preventDefault();setAct(act-1);}
  else if(e.key==='Enter'){e.preventDefault();
    if(COARSE()&&act<0){inp.blur();return;}
    pick(shown[act<0?0:act]);}});
clr.onclick=e=>{e.preventDefault();inp.value='';openK={};render();inp.focus();};
$('sqX').onclick=()=>close();
scrim.onclick=()=>close();
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&isOpen){e.preventDefault();e.stopPropagation();close();return;}
  const typing=/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||'')||(document.activeElement||{}).isContentEditable;
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();isOpen?close():open();}
  else if(e.key==='/'&&!typing&&!isOpen){e.preventDefault();open();}},true);
/* scrolling the results puts the keyboard away so you can see them all */
res.addEventListener('touchmove',()=>{if(document.activeElement===inp)inp.blur();},{passive:true});

/* pull the handle down to close */
{const h=dr.querySelector('.sqhead');let y0=null,dy=0,t0=0;
  h.addEventListener('pointerdown',e=>{y0=e.clientY;dy=0;t0=Date.now();dr.classList.add('drag');try{h.setPointerCapture(e.pointerId);}catch(x){}});
  h.addEventListener('pointermove',e=>{if(y0==null)return;dy=Math.max(0,e.clientY-y0);dr.style.transform=`translateY(${dy}px)`;});
  const end=()=>{if(y0==null)return;y0=null;dr.classList.remove('drag');dr.style.transform='';
    if(dy>120||(dy>30&&dy/(Date.now()-t0)>.5))close();dy=0;};
  h.addEventListener('pointerup',end);h.addEventListener('pointercancel',end);}

/* the magnifier, between the tabs and + */
function addButton(){const plus=$('tbPlus');if(!plus||$('tbSearch'))return;
  const b=document.createElement('button');b.className='tbsrch';b.id='tbSearch';b.setAttribute('aria-label','Search');b.innerHTML=IC.search;
  b.onclick=open;plus.before(b);}
addButton();
})();
