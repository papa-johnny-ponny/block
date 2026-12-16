/* BLOCK. book tabs: a program tab whose html is <div class="bk"> with <section class="bkch"
   data-id data-t data-s> chapters becomes a chapter list, and each chapter opens in a
   full-screen reader with next / previous. Read chapters are remembered per program.
   The chapters themselves come with the program (packs), nothing book-specific lives here. */
(function(){
const KEY='block-book-read';
const rd=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}');}catch(e){return{};}};
const wr=o=>{try{localStorage.setItem(KEY,JSON.stringify(o));}catch(e){}};
const css=`
.bkhead{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin:6px 2px 14px}
.bkhead b{font-size:20px;font-weight:800;color:#fff;letter-spacing:-.01em}
.bkhead span{font-size:13px;font-weight:600;color:var(--dim-2)}
.bkgo{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;padding:16px 18px;margin:0 0 18px;border-radius:18px;background:#fff;color:#000;text-align:left;transition:transform 140ms ease-out}
.bkgo:active{transform:scale(.98)}
.bkgo small{display:block;font-size:12px;font-weight:700;color:#55555a;margin-bottom:2px}
.bkgo b{display:block;font-size:17px;font-weight:700;line-height:1.25}
.bkgo i{font-style:normal;font-size:22px}
.bklist{display:flex;flex-direction:column;background:var(--surface);border-radius:18px;padding:0 16px}
.bkrow{display:flex;align-items:center;gap:14px;width:100%;padding:16px 0;text-align:left;transition:transform 140ms ease-out}
.bkrow+.bkrow{border-top:1px solid var(--line)}
.bkrow:active{transform:scale(.98)}
.bkrow .no{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:var(--surface-2);color:var(--dim);font-size:13px;font-weight:700;font-variant-numeric:tabular-nums}
.bkrow.read .no{background:rgba(207,230,78,.16);color:var(--accent)}
.bkrow .tx{flex:1;min-width:0}
.bkrow .tx b{display:block;font-size:16px;font-weight:700;line-height:1.3;color:#fff}
.bkrow .tx small{display:block;margin-top:3px;font-size:13px;line-height:1.35;color:var(--dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bkrow .mn{flex:none;font-size:12px;font-weight:600;color:var(--dim-2)}
.bkr{position:fixed;inset:0;z-index:120;background:#000;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;
  transform:translateX(100%);transition:transform 300ms cubic-bezier(.32,.72,0,1)}
.bkr.on{transform:none}
@media (prefers-reduced-motion:reduce){.bkr{transition:none}}
.bkrtop{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:10px;
  padding:calc(env(safe-area-inset-top,0px) + 10px) 20px 10px;background:rgba(0,0,0,.86);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
.bkrtop button{font-size:16px;font-weight:600;color:var(--dim);padding:8px 0;min-height:44px}
.bkrtop span{font-size:13px;font-weight:600;color:var(--dim-2);font-variant-numeric:tabular-nums}
.bkbar{position:absolute;left:0;right:0;bottom:0;height:2px;background:transparent}
.bkbar i{display:block;height:100%;width:0;background:var(--accent)}
.bkbody{max-width:640px;margin:0 auto;padding:18px 22px calc(env(safe-area-inset-bottom,0px) + 40px)}
.bkbody .ey{font-size:13px;font-weight:700;color:var(--accent);margin:0 0 8px}
.bkbody h1{font-size:30px;line-height:1.12;font-weight:800;letter-spacing:-.02em;color:#fff;margin:0 0 10px}
.bkbody .lede{font-size:16px;line-height:1.45;color:var(--dim);margin:0 0 26px}
.bkbody h3{font-size:19px;line-height:1.3;font-weight:700;color:#fff;margin:34px 0 10px;letter-spacing:-.01em}
.bkbody h3:first-of-type{margin-top:8px}
.bkbody p,.bkbody li{font-size:16.5px;line-height:1.62;color:#d6d6d9}
.bkbody p{margin:0 0 14px}
.bkbody ul,.bkbody ol{margin:0 0 16px;padding-left:20px}
.bkbody li{margin:0 0 8px}
.bkbody li::marker{color:var(--dim-2)}
.bkbody b{color:#fff;font-weight:700}
.bknav{display:flex;flex-direction:column;gap:10px;margin:40px 0 0;padding-top:24px;border-top:1px solid var(--line)}
.bknav .nx{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;padding:16px 18px;border-radius:16px;background:#fff;color:#000;text-align:left}
.bknav .nx small{display:block;font-size:12px;font-weight:700;color:#55555a}
.bknav .nx b{display:block;font-size:17px;font-weight:700;line-height:1.25}
.bknav .pv{align-self:flex-start;font-size:15px;font-weight:600;color:var(--dim);padding:10px 2px;min-height:44px}
.bknav .nx:active,.bkgo:active{transform:scale(.98)}
body.bkopen{overflow:hidden}
body.bkopen .tabbar,body.bkopen .aibub{visibility:hidden}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

const mins=html=>Math.max(1,Math.round(String(html).replace(/<[^>]+>/g,' ').split(/\s+/).filter(Boolean).length/200));
let R=null;/* {pid, list, i} */

function readSet(pid){return rd()[pid]||{};}
function markRead(pid,id){const o=rd();o[pid]=o[pid]||{};if(o[pid][id])return;o[pid][id]=1;wr(o);}

function listHTML(pid,list){const done=readSet(pid),n=list.filter(c=>done[c.id]).length;
  const next=list.find(c=>!done[c.id]);
  return `<div class="bkhead"><b>Book</b><span>${list.length} chapters${n?` · ${n} read`:''}</span></div>
    ${next?`<button class="bkgo" data-ch="${next.id}"><span><small>${n?'Continue':'Start reading'}</small><b>${esc(next.t)}</b></span><i aria-hidden="true">→</i></button>`:''}
    <div class="bklist">${list.map((c,i)=>`<button class="bkrow ${done[c.id]?'read':''}" data-ch="${c.id}"><span class="no">${done[c.id]?'✓':String(i+1).padStart(2,'0')}</span>
      <span class="tx"><b>${esc(c.t)}</b>${c.s?`<small>${esc(c.s)}</small>`:''}</span><span class="mn">${mins(c.html)} min</span></button>`).join('')}</div>`;}

function mount(tc,pid){const bk=tc.querySelector('.bk');if(!bk||bk.dataset.on)return;
  const list=[...bk.querySelectorAll('section.bkch')].map(s=>({id:s.dataset.id,t:s.dataset.t||'Chapter',s:s.dataset.s||'',html:s.innerHTML}));
  if(!list.length)return;
  const box=document.createElement('div');box.className='bk';box.dataset.on='1';
  const paint=()=>{box.innerHTML=listHTML(pid,list);box.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>open(pid,list,list.findIndex(c=>c.id===b.dataset.ch),paint));};
  paint();bk.replaceWith(box);
  const info=box.closest('.info');if(info)info.style.padding='0';}

let host=null;
function open(pid,list,i,onClose){if(i<0)return;R={pid,list,i,onClose};
  if(!host){host=document.createElement('div');host.className='bkr';host.setAttribute('role','dialog');host.setAttribute('aria-modal','true');document.body.appendChild(host);
    host.addEventListener('scroll',()=>{const bar=host.querySelector('.bkbar i');if(!bar)return;const max=host.scrollHeight-host.clientHeight;
      const p=max>0?host.scrollTop/max:1;bar.style.width=Math.round(p*100)+'%';if(p>.97&&R)markRead(R.pid,R.list[R.i].id);},{passive:true});}
  paintReader();document.body.classList.add('bkopen');
  requestAnimationFrame(()=>requestAnimationFrame(()=>host.classList.add('on')));}
function paintReader(){const {list,i}=R,c=list[i],nx=list[i+1],pv=list[i-1];
  host.innerHTML=`<div class="bkrtop"><button data-a="x">‹ Book</button><span>${i+1} / ${list.length}</span><div class="bkbar"><i></i></div></div>
    <article class="bkbody"><p class="ey">Chapter ${i+1}</p><h1>${esc(c.t)}</h1>${c.s?`<p class="lede">${esc(c.s)}</p>`:''}${c.html}
    <nav class="bknav">${nx?`<button class="nx" data-a="n"><span><small>Next chapter</small><b>${esc(nx.t)}</b></span><span aria-hidden="true">→</span></button>`:`<button class="nx" data-a="x"><span><small>You reached the end</small><b>Back to the program</b></span><span aria-hidden="true">✓</span></button>`}
    ${pv?`<button class="pv" data-a="p">‹ ${esc(pv.t)}</button>`:''}</nav></article>`;
  host.scrollTop=0;
  host.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=b.dataset.a;
    if(a==='n'){markRead(R.pid,c.id);R.i++;paintReader();}
    else if(a==='p'){R.i--;paintReader();}
    else{if(!nx)markRead(R.pid,c.id);close();}});
  if(host.scrollHeight<=host.clientHeight+4)markRead(R.pid,c.id);}
function close(){if(!host)return;host.classList.remove('on');document.body.classList.remove('bkopen');
  const cb=R&&R.onClose;R=null;if(cb)cb();}
document.addEventListener('keydown',e=>{if(!R)return;if(e.key==='Escape')close();
  else if(e.key==='ArrowRight'&&R.i<R.list.length-1){markRead(R.pid,R.list[R.i].id);R.i++;paintReader();}
  else if(e.key==='ArrowLeft'&&R.i>0){R.i--;paintReader();}});

const _rp=renderProgram;
renderProgram=function(){_rp.apply(this,arguments);const tc=document.getElementById('tabContent');if(tc&&!tc.classList.contains('hide'))mount(tc,S.prog);};
window.blockBook={open:(pid,id)=>{const P=progById(pid);const t=P&&(P.tabs||[]).find(x=>/class="bk"/.test(String(x.html||'')));if(!t)return false;
  const d=document.createElement('div');d.innerHTML=t.html;const list=[...d.querySelectorAll('section.bkch')].map(s=>({id:s.dataset.id,t:s.dataset.t||'Chapter',s:s.dataset.s||'',html:s.innerHTML}));
  const i=Math.max(0,list.findIndex(c=>c.id===id));open(pid,list,i,()=>{if(S.prog===pid&&progTab===t.id)renderProgram();});return true;}};
})();
