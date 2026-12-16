/* BLOCK. several programs at once ("Your plan").
   S.active stays the main program; S.mix.ids are the programs running next to it.
   For every program you tick which kinds of sessions you want (pull, push, legs, cardio …).
   Home picks the next session across the plan: the kind you trained longest ago, never the
   same muscles two days in a row, the program that has waited longest. The plan sheet adds
   up a normal week and suggests a balanced mix with a short reason for each choice. */
(function(){
const KINDS={pull:'Pull',push:'Push',legs:'Legs',upper:'Upper body',full:'Full body',cardio:'Cardio',core:'Core',mobility:'Mobility',skill:'Skill',test:'Tests'};
const ORDER=['pull','push','upper','legs','full','cardio','core','mobility','skill','test'];
/* the same muscles need about two days; cardio, core and mobility can follow anything */
const HEAVY=new Set(['pull','push','upper','legs','full']);
const OVER={pull:['pull','upper','full'],push:['push','upper','full'],legs:['legs','full'],upper:['pull','push','upper','full'],full:['pull','push','upper','legs','full']};
const CAP={pull:3,push:3,legs:3,upper:3,full:3,cardio:3,core:3,mobility:7,skill:3,test:1};

function M(){S.mix=S.mix||{};S.mix.ids=(S.mix.ids||[]).filter(id=>id!==S.active&&progById(id));S.mix.off=S.mix.off||{};
  if(!S.mix.per)S.mix.per=5;return S.mix;}
function ids(){const m=M();return S.active&&progById(S.active)?[S.active,...m.ids]:[];}
const on=()=>ids().length>1;

/* ---------- what kind of session is this ---------- */
const RX={pull:/pull-?ups?|chin|\brows?\b|pulldown|muscle-?up|face pull|curl|lat |hang\b|deadhang|front lever/i,
  push:/push-?ups?|press|dips?\b|bench|handstand|pike|planche|fly|triceps/i,
  legs:/squat|lunge|deadlift|\brdl\b|leg |hinge|step-?up|thrust|bridge|calf|pistol|split|jump|nordic|swing/i,
  cardio:/\brun|jog|sprint|bike|cycl|interval|row(ing)? (erg|machine)|erg\b|elliptical|stairs|rope|skipping|swim|zone|cardio|mile|400 ?m|walk\b/i,
  core:/core|plank|sit-?up|crunch|hollow|leg raise|v-up|twist|ab wheel|rollout|l-sit/i,
  mobility:/mobility|stretch|yoga|warm-?up routine|recovery|rest-day/i};
const TITLE=[[/\bpull\b/i,'pull'],[/\bpush\b/i,'push'],[/\blegs?\b|\blower\b/i,'legs'],[/\bupper\b/i,'upper'],[/full[- ]?body/i,'full'],
  [/cardio|run|sprint|conditioning|interval/i,'cardio'],[/\bcore\b|\babs\b/i,'core'],[/mobility|stretch|recovery|\brest\b/i,'mobility'],[/\btest\b|\bmax\b|record attempt/i,'test']];
const memo=new Map();
function kindOf(pid,d){const ck=pid+'|'+d.key;if(memo.has(ck))return memo.get(ck);
  const title=`${d.n||''} ${d.eyebrow||''}`;let hits=TITLE.filter(([r])=>r.test(title)).map(x=>x[1]);
  let k=null;
  if(hits.includes('test'))k='test';
  else if(hits.length===1)k=hits[0];
  else if(hits.length>1){const h=hits.filter(x=>HEAVY.has(x));k=h.length>1?(h.every(x=>x==='pull'||x==='push')?'upper':'full'):(h[0]||hits[0]);}
  if(!k){const c={};let n=0;
    try{realItems(sessionOf(pid,d.key).items).forEach(x=>{const nm=exFor(x.item,logKey(pid,d.key,x.idx)).n||'';
      for(const key of ['cardio','core','mobility','pull','push','legs'])if(RX[key].test(nm)){c[key]=(c[key]||0)+1;n++;break;}});}catch(e){}
    const top=Object.entries(c).sort((a,b)=>b[1]-a[1]);
    if(!top.length)k='skill';
    else if(top[1]&&top[1][1]>=top[0][1]*.6&&HEAVY.has(top[0][0])&&HEAVY.has(top[1][0]))k=(top[0][0]+top[1][0]).match(/^(pullpush|pushpull)$/)?'upper':'full';
    else k=top[0][0];}
  memo.set(ck,k);return k;}

/* sessions per week a program asks for: from "Week N" labels, else assume three */
function weeks(P){const w=new Set();(P.days||[]).forEach(d=>{const m=`${d.eyebrow||''} ${d.sec||''}`.match(/week\s*(\d+)/i);if(m)w.add(+m[1]);});if(w.size)return w.size;
  const n=(P.days||[]).length,f=String(P.sub||'').match(/(\d+)(?:[–-](\d+))?\s*(?:days|sessions|x)\s*(?:a|per|\/)\s*week/i);
  if(f)return Math.max(1,n/((+f[1]+(+f[2]||+f[1]))/2));
  const weekly=n>=6&&n<=7||(n<=7&&(P.days||[]).some(d=>/\brest\b/i.test(d.n||'')));return weekly?1:Math.max(1,n/3);}
function profile(pid){const P=progById(pid);if(!P||P.shape!=='days')return null;
  const by={};(P.days||[]).forEach(d=>{const k=kindOf(pid,d);if(k==='test')return;by[k]=(by[k]||0)+1;});
  const wk=weeks(P),per={};Object.keys(by).forEach(k=>{per[k]=by[k]/wk;});
  const mins=(()=>{const xs=(P.days||[]).slice(0,12).map(d=>{try{return estMinutes(pid,d.key)||0;}catch(e){return 0;}}).filter(Boolean);return xs.length?Math.round(xs.reduce((a,b)=>a+b,0)/xs.length):40;})();
  return {P,per,mins};}
const offOf=pid=>new Set(M().off[pid]||[]);
function week(){let total=0,mins=0;const per={};
  ids().forEach(pid=>{const pr=profile(pid);if(!pr)return;const off=offOf(pid);
    Object.entries(pr.per).forEach(([k,v])=>{if(off.has(k))return;per[k]=(per[k]||0)+v;total+=v;mins+=v*pr.mins;});});
  return {total,mins,per};}

/* ---------- picking the next session ---------- */
function nextIn(pid){const P=progById(pid);if(!P)return null;
  if(P.shape!=='days'){const k=nextOf(pid);return k?{pid,key:k,kind:'full'}:null;}
  const off=offOf(pid);
  for(const d of P.days){let r;try{r=realItems(sessionOf(pid,d.key).items);}catch(e){continue;}
    if(!r.length||sessDone(pid,d.key))continue;const k=kindOf(pid,d);if(off.has(k)&&k!=='test')continue;return {pid,key:d.key,kind:k};}
  return null;}
function lastKinds(){const out={},prog={};const now=Date.now();
  (S.sessions||[]).forEach(s=>{if(!s||!s.start||s.start>now||!liveSess(s))return;const P=progById(s.prog);if(!P)return;
    prog[s.prog]=Math.max(prog[s.prog]||0,s.start);
    const d=P.shape==='days'?(P.days||[]).find(x=>x.key===s.key):null;const k=d?kindOf(s.prog,d):'full';
    out[k]=Math.max(out[k]||0,s.start);});
  return {kind:out,prog};}
function pick(){const L=lastKinds(),now=Date.now(),H=36e5;
  const c=ids().map(nextIn).filter(Boolean);if(!c.length)return {best:null,alts:[]};
  const sc=x=>{const since=k=>{const ts=Math.max(0,...(OVER[k]||[k]).map(z=>L.kind[z]||0));return ts?(now-ts)/H:999;};
    let s=Math.min(since(x.kind),120);
    if(HEAVY.has(x.kind)&&since(x.kind)<40)s-=200;
    const pt=L.prog[x.pid];s+=Math.min(pt?(now-pt)/H:200,200)*.4;
    if(x.kind==='test')s+=30;
    return s;};
  const r=c.map(x=>({...x,score:sc(x),rest:HEAVY.has(x.kind)&&sc(x)<-50})).sort((a,b)=>b.score-a.score);
  return {best:r[0],alts:r.slice(1)};}

/* ---------- a suggestion: who does what ---------- */
function suggest(){const list=ids(),pr={};list.forEach(pid=>{pr[pid]=profile(pid);});
  const per=M().per,off={},why=[];list.forEach(pid=>{off[pid]=new Set();});
  const kinds=[...new Set(list.flatMap(pid=>pr[pid]?Object.keys(pr[pid].per):[]))].sort((a,b)=>ORDER.indexOf(a)-ORDER.indexOf(b));
  /* each kind goes to the program that is most about it; the others keep it only if there is room */
  kinds.forEach(k=>{const has=list.filter(pid=>pr[pid]&&pr[pid].per[k]);if(!has.length)return;
    const share=pid=>{const p=pr[pid].per,t=Object.values(p).reduce((a,b)=>a+b,0)||1;return p[k]/t;};
    const w8=pid=>share(pid)+(pid===list[0]?.5:0);/* the main program keeps what it is built on */
    has.sort((a,b)=>w8(b)-w8(a)||list.indexOf(a)-list.indexOf(b));
    let sum=0;const keep=[];
    has.forEach((pid,i)=>{const v=pr[pid].per[k],only=Object.keys(pr[pid].per).every(z=>z===k||off[pid].has(z));if(i===0||only||sum+v<=CAP[k]+.01){keep.push(pid);sum+=v;}else off[pid].add(k);});
    const dropped=has.filter(pid=>!keep.includes(pid));
    if(dropped.length)why.push(`<b>${KINDS[k]}</b> from ${keep.map(pid=>esc(pr[pid].P.n)).join(' and ')} (${fmt(sum)} a week). Off in ${dropped.map(pid=>esc(pr[pid].P.n)).join(', ')}, ${HEAVY.has(k)?'so the same muscles get time to recover':'so you don\'t do it twice'}.`);});
  /* then fit the week: drop what the main program is least about, from the extra programs first */
  const total=()=>list.reduce((a,pid)=>a+(pr[pid]?Object.entries(pr[pid].per).filter(([k])=>!off[pid].has(k)).reduce((x,[,v])=>x+v,0):0),0);
  let guard=0;
  while(total()>per+.5&&guard++<40){let worst=null;
    [...list].reverse().forEach(pid=>{if(!pr[pid])return;const onK=Object.keys(pr[pid].per).filter(z=>!off[pid].has(z));if(onK.length<2)return;
      const tot=onK.reduce((a,z)=>a+pr[pid].per[z],0)||1;
      Object.entries(pr[pid].per).forEach(([k,v])=>{if(off[pid].has(k))return;
      if(k==='pull'||k==='push')return;/* the balance core stays */
      if(pid===list[0]&&HEAVY.has(k))return;/* so does the main program's strength work */
      const left=list.some(o=>o!==pid&&pr[o]&&pr[o].per[k]&&!off[o].has(k));
      const cost=(pid===list[0]?2:0)+(left?0:1.5)+v/tot*2+(HEAVY.has(k)?.3:0);
      if(!worst||cost<worst.cost)worst={pid,k,v,cost};});});
    if(!worst)break;off[worst.pid].add(worst.k);
    why.push(`<b>${KINDS[worst.k]}</b> off in ${esc(pr[worst.pid].P.n)} to fit ${per} training days.`);}
  const t=total();if(t>per+.5)why.push(`Still about ${fmt(t)} sessions a week, more than ${per} days. Remove a program, or pick more days.`);
  if(!why.length)why.push('The programs fit together as they are. Nothing needs to be turned off.');
  return {off,why,total:total()};}
const fmt=v=>{const r=Math.round(v*2)/2;return (r%1?r.toFixed(1):String(r)).replace('.0','');};

/* ---------- the plan sheet ---------- */
const css=`
.mxw{display:flex;gap:8px;margin:2px 0 14px;flex-wrap:wrap}
.mxw div{flex:1;min-width:84px;padding:12px;border-radius:14px;background:var(--surface-2)}
.mxw b{display:block;font-size:22px;font-weight:800;color:#fff;line-height:1.1;font-variant-numeric:tabular-nums}
.mxw span{font-size:12px;font-weight:600;color:var(--dim)}
.mxbal{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 18px}
.mxbal span{padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.07);font-size:12.5px;font-weight:600;color:#d6d6d9}
.mxbal span.hi{background:rgba(255,138,128,.16);color:#ff8a80}
.mxtip{margin:0 0 16px;padding:14px 16px;border-radius:16px;background:rgba(207,230,78,.08);border:1px solid rgba(207,230,78,.22)}
.mxtip h4{margin:0 0 8px;font-size:14px;font-weight:700;color:var(--accent)}
.mxtip ul{margin:0 0 12px;padding-left:18px}
.mxtip li{font-size:14px;line-height:1.45;color:#d6d6d9;margin:0 0 6px}
.mxtip li b{color:#fff}
.mxtip .btn-s{width:100%}
.mxp{padding:14px 0;border-top:1px solid var(--line)}
.mxph{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin:0 0 10px}
.mxph b{font-size:16px;font-weight:700;color:#fff}
.mxph em{font-style:normal;font-size:12px;font-weight:700;color:var(--accent);margin-left:6px}
.mxph button{font-size:13px;font-weight:600;color:var(--dim);padding:6px 0;min-height:36px}
.mxk{display:flex;flex-wrap:wrap;gap:8px}
.mxk button{display:inline-flex;align-items:center;gap:6px;padding:8px 12px;border-radius:999px;border:1px solid var(--line);font-size:13.5px;font-weight:600;color:var(--dim);min-height:38px;transition:transform 140ms ease-out}
.mxk button.on{background:#fff;border-color:#fff;color:#000}
.mxk button:active{transform:scale(.97)}
.mxk button small{font-size:12px;font-weight:600;opacity:.7}
.mxper{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:4px 0 16px}
.mxper span{font-size:14px;font-weight:600;color:var(--dim)}
.mxper div{display:flex;gap:4px;padding:3px;border-radius:12px;background:var(--surface-2)}
.mxper div button{min-width:38px;height:34px;border-radius:9px;font-size:14px;font-weight:700;color:var(--dim)}
.mxper div button.on{background:#fff;color:#000}
.mxadd{width:100%;margin-top:14px}
.mxpick{display:flex;flex-direction:column;max-height:46vh;overflow:auto;margin:6px 0 0}
.mxpick button{display:flex;justify-content:space-between;gap:10px;padding:12px 2px;border-top:1px solid var(--line);text-align:left;font-size:15px;font-weight:600;color:#fff}
.mxpick button small{color:var(--dim);font-weight:500}
.nextc .mxline{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:14px 0 0;padding-top:12px;border-top:1px solid var(--line);width:100%;text-align:left}
.nextc .mxline span{font-size:13px;font-weight:600;color:var(--dim);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.nextc .mxline b{flex:none;font-size:13px;font-weight:700;color:#fff}
.nextc .mxalt{display:block;margin:10px 0 0;font-size:13px;font-weight:600;color:var(--dim);text-align:left;padding:4px 0}
.nextc .mxalt b{color:#fff}
.nextc .mxwhy{margin:6px 0 0;font-size:13px;color:var(--dim)}
#progMix.on{background:var(--surface-2);color:#fff}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

let adding=false;
function planHTML(){const list=ids(),w=week(),m=M(),sg=list.length>1?suggest():null;
  const same=sg&&list.every(pid=>{const a=[...offOf(pid)].sort().join(),b=[...sg.off[pid]].sort().join();return a===b;});
  const bal=ORDER.filter(k=>w.per[k]>=.25).map(k=>`<span class="${w.per[k]>CAP[k]+.01?'hi':''}">${KINDS[k]} ${fmt(w.per[k])}</span>`).join('');
  let h=`<h3>Your plan</h3><p class="sub">Run several programs at once. Tick what you want from each one; the next session on Home is picked from what is on.</p>`;
  if(list.length){
    h+=`<div class="mxw"><div><b>${fmt(w.total)}</b><span>sessions a week</span></div><div><b>${Math.round(w.mins/5)*5}</b><span>min a week</span></div><div><b>${list.length}</b><span>programs</span></div></div>
      ${bal?`<div class="mxbal">${bal}</div>`:''}
      <div class="mxper"><span>Training days a week</span><div>${[3,4,5,6].map(n=>`<button data-per="${n}" class="${m.per===n?'on':''}">${n}</button>`).join('')}</div></div>`;
    if(sg)h+=`<div class="mxtip"><h4>${same?'Your plan follows the suggestion':'Suggestion'}</h4><ul>${sg.why.map(x=>`<li>${x}</li>`).join('')}</ul>
      ${same?'':`<button class="btn-s on" data-sug>Use the suggestion · ${fmt(sg.total)} a week</button>`}</div>`;
    list.forEach((pid,i)=>{const pr=profile(pid),P=progById(pid),off=offOf(pid);
      h+=`<div class="mxp"><div class="mxph"><span><b>${esc(P.n)}</b>${i===0?'<em>Main</em>':''}</span><button data-rm="${pid}">${i===0&&list.length>1?'Make another main':'Remove'}</button></div>`;
      if(pr){const ks=ORDER.filter(k=>pr.per[k]);
        h+=`<div class="mxk">${ks.map(k=>`<button data-p="${pid}" data-k="${k}" class="${off.has(k)?'':'on'}" aria-pressed="${!off.has(k)}">${off.has(k)?'':'✓ '}${KINDS[k]} <small>${fmt(pr.per[k])}/wk</small></button>`).join('')}</div>`;}
      else h+=`<p class="sub" style="margin:0">Runs week by week; it is always on.</p>`;
      h+=`</div>`;});}
  else h+=`<p class="sub">Set a program as current first, then add more from any program page or here.</p>`;
  if(adding){const have=new Set(list);
    h+=`<div class="mxpick">${PROGRAMS.filter(P=>P.id!=='custom'&&!have.has(P.id)&&P.shape==='days').map(P=>`<button data-add="${P.id}"><span>${esc(P.n)}</span><small>${progTotal(P)} sessions</small></button>`).join('')}</div>`;}
  else h+=`<button class="btn-s mxadd" data-adding>+ Add a program</button>`;
  return h;}
function openPlan(){adding=false;window.blockSheet.open(planHTML(),wirePlan);}
function repaint(){const sh=document.querySelector('.tsheet.on')||document.querySelector('[data-close]')&&document.querySelector('[data-close]').parentElement;
  if(!sh)return openPlan();const y=sh.scrollTop;sh.innerHTML=`<div class="grab"></div>${planHTML()}<button class="btn-s tsclose" data-close>Close</button>`;
  sh.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>window.blockSheet.close());wirePlan(sh);sh.scrollTop=y;}
function changed(){save();repaint();refresh();}
function wirePlan(box){const m=M();
  box.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const pid=b.dataset.p,k=b.dataset.k,o=new Set(m.off[pid]||[]);o.has(k)?o.delete(k):o.add(k);m.off[pid]=[...o];changed();});
  box.querySelectorAll('[data-per]').forEach(b=>b.onclick=()=>{m.per=+b.dataset.per;changed();});
  const sg=box.querySelector('[data-sug]');if(sg)sg.onclick=()=>{const s=suggest();Object.keys(s.off).forEach(pid=>{m.off[pid]=[...s.off[pid]];});changed();};
  box.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{const pid=b.dataset.rm;
    if(pid===S.active){const nx=m.ids[0];if(nx){S.active=nx;m.ids=m.ids.slice(1).concat([pid]);}else S.active=null;}
    else m.ids=m.ids.filter(x=>x!==pid);
    if(pid!==S.active)delete m.off[pid];changed();});
  const ad=box.querySelector('[data-adding]');if(ad)ad.onclick=()=>{adding=true;repaint();};
  box.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{add(b.dataset.add);adding=false;repaint();});}
function add(pid){const m=M();if(!S.active){S.active=pid;}else if(pid!==S.active&&!m.ids.includes(pid))m.ids.push(pid);save();refresh();}
function refresh(){try{if(document.getElementById('v-home')&&!document.getElementById('v-home').classList.contains('hide'))renderHome();}catch(e){}
  try{if(document.getElementById('v-program')&&!document.getElementById('v-program').classList.contains('hide'))renderProgram();}catch(e){}}

/* ---------- home: the next session across the plan ---------- */
const _rn=renderNext;
renderNext=function(){_rn.apply(this,arguments);if(!on())return;
  const box=document.getElementById('homeNext'),card=box&&box.querySelector('.nextc');if(!card)return;
  const {best,alts}=pick(),names=ids().map(pid=>progById(pid).n);
  const line=`<button class="mxline" id="mxPlan"><span>Your plan · ${esc(names.join(' + '))}</span><b>Edit</b></button>`;
  if(!best){card.innerHTML=`<p class="nlab">Your plan</p><h3>All sessions done</h3><p>Everything that is on in your plan is done. Add a program or turn more on.</p>${line}`;}
  else{const P=progById(best.pid),s=sessionOf(best.pid,best.key),mn=estMinutes(best.pid,best.key),open=findOpen(best.pid,best.key),items=realItems(s.items);
    const alt=alts.find(a=>!a.rest&&a.pid!==best.pid)||alts.find(a=>!a.rest);
    const why=best.rest?'Every option trains muscles you used in the last two days. Go easy, or take a rest day.':
      `${KINDS[best.kind]||'Session'} is next: ${best.kind&&HEAVY.has(best.kind)?'those muscles have had time to recover':'it fits between the harder days'}.`;
    card.innerHTML=`<p class="nlab">Next · ${esc(P.n)}</p><h3>${esc(s.title)}</h3>
      <p>${esc(s.eyebrow||'')}${mn?` · ~${mn} min`:''} · ${items.length} exercises</p><p class="mxwhy">${esc(why)}</p>
      ${window.blockThumb?`<div class="hthumbs">${items.slice(0,5).map(x=>blockThumb(exFor(x.item,logKey(best.pid,best.key,x.idx)),44)).join('')}${items.length>5?`<span class="more">+${items.length-5}</span>`:''}</div>`:''}
      <div class="pacts"><button class="pgo" id="mxStart">${open&&liveSess(open)?'Resume':'Start'}</button><button class="btn-s" id="mxOpen">Program</button></div>
      ${alt?`<button class="mxalt" id="mxAlt">Or · <b>${esc(sessionOf(alt.pid,alt.key).title)}</b> from ${esc(progById(alt.pid).n)}</button>`:''}${line}`;
    const go=(x)=>{const Px=progById(x.pid);S.prog=x.pid;if(Px.shape==='weeks'){const mm=x.key.match(/^w(\d+)d(\d+)$/);if(mm){S.week=+mm[1];S.day=+mm[2];}}else S.sess=x.key;save();playOpen(x.pid,x.key,'home');};
    card.querySelector('#mxStart').onclick=()=>go(best);
    card.querySelector('#mxOpen').onclick=()=>{S.prog=best.pid;progTab='sessions';save();show('program');renderProgram();};
    const a=card.querySelector('#mxAlt');if(a)a.onclick=()=>go(alt);}
  card.querySelector('#mxPlan').onclick=openPlan;};

/* ---------- program page: add to the plan ---------- */
const _rp=renderProgram;
renderProgram=function(){_rp.apply(this,arguments);const cur=document.getElementById('progCurrent');if(!cur)return;
  let b=document.getElementById('progMix');
  if(!b){b=document.createElement('button');b.id='progMix';b.className='btn-s';b.style.flex='0 0 auto';cur.after(b);
    b.onclick=()=>{const m=M(),pid=S.prog;
      if(pid===S.active||!S.active){openPlan();return;}
      if(m.ids.includes(pid)){m.ids=m.ids.filter(x=>x!==pid);delete m.off[pid];save();renderProgram();return;}
      m.ids.push(pid);save();renderProgram();openPlan();};}
  {const acts=cur.parentElement;if(acts){acts.style.flexWrap='wrap';acts.style.gap='8px';}}
  const P=progById(S.prog),m=M();
  const show=S.prog!=='custom'&&P&&P.shape==='days'&&S.active;
  b.classList.toggle('hide',!show);if(!show)return;
  if(S.prog===S.active){b.textContent=on()?`Your plan · ${ids().length} programs`:'+ Combine with another';b.classList.toggle('on',false);}
  else if(m.ids.includes(S.prog)){b.innerHTML=`In your plan ${typeof ICON==='object'&&ICON.check?ICON.check:'✓'}`;b.classList.add('on');}
  else{b.textContent='+ Add to your plan';b.classList.remove('on');}
  const acts=cur.parentElement;if(acts){acts.style.flexWrap='wrap';acts.style.gap='8px';}};

/* when the current program changes on the program page, the old one stays in the plan if it was there */
window.blockPlan={open:openPlan,ids,pick,suggest,kindOf,week};
})();
