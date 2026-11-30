/* BLOCK. swipe actions in the Library: swipe a card left for Pin (any exercise) and
   Delete (saved clips only). Pinned exercises are offered as add-ons in the next
   session (log.js tipsFor), two at a time, and used up once added. */
(function(){
const css=`
.swr{position:relative;margin-bottom:11px;border-radius:18px;overflow:hidden}
.swr>.card{margin:0;position:relative;z-index:1;touch-action:pan-y;transition:transform 240ms cubic-bezier(.23,1,.32,1)}
.swa{position:absolute;top:0;right:0;bottom:0;display:flex}
.swa button{width:78px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;border:0;font:inherit;font-size:13px;font-weight:700;
  transition:transform 140ms ease-out}
.swa button:active{transform:scale(.96)}
.swa svg{width:20px;height:20px}
.swa .swpin{background:var(--accent);color:#000}
.swa .swdel{background:#ff453a;color:#fff}
.pinmk{flex:0 0 auto;display:grid;place-items:center;width:22px;height:22px;color:var(--accent)}
.pinmk svg{width:15px;height:15px}
.swr.gone{opacity:0;transform:translateX(-24px);transition:opacity 200ms ease-out,transform 200ms ease-out}
@media (prefers-reduced-motion:reduce){.swr>.card,.swr.gone{transition:opacity 150ms}.swr.gone{transform:none}}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

const PIN='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14.6 2.6l6.8 6.8-2.3.6-3.9 3.9.9 4.9-1.9 1.9-3.9-3.9-5.6 5.6-1.4-1.4 5.6-5.6L4.1 9.5 6 7.6l4.9.9 3.9-3.9z"/></svg>';
const BIN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>';
const pinned=id=>!!(S.pins&&S.pins[id]);
const isClip=id=>!!(S.clips&&S.clips[id]);
const RM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

function mark(card,id){let m=card.querySelector('.pinmk');
  if(pinned(id)&&!m){m=document.createElement('span');m.className='pinmk';m.setAttribute('aria-label','Pinned');m.innerHTML=PIN;
    const chev=card.querySelector('.chev');chev?chev.before(m):card.append(m);}
  else if(!pinned(id)&&m)m.remove();}
function acts(w,id){const a=w.querySelector('.swa');
  a.innerHTML=`<button type="button" class="swpin" tabindex="-1">${PIN}${pinned(id)?'Unpin':'Pin'}</button>${isClip(id)?`<button type="button" class="swdel" tabindex="-1">${BIN}Delete</button>`:''}`;}

/* wrap every Library card once the list is built (after the filter and clip wrappers) */
function wrapAll(){document.querySelectorAll('#libList .card[data-id]').forEach(card=>{
  if(card.parentElement.classList.contains('swr'))return;const id=card.dataset.id;
  const w=document.createElement('div');w.className='swr'+(card.classList.contains('hide')?' hide':'');w.dataset.id=id;
  card.before(w);w.innerHTML='<div class="swa" aria-hidden="true"></div>';w.append(card);acts(w,id);mark(card,id);});
  open=null;}
const _rl=renderLibrary;
renderLibrary=function(){_rl();wrapAll();};

/* ----- the gesture ----- */
let open=null,drag=null,swallow=null;
const width=w=>w.querySelector('.swa').offsetWidth;
function setX(card,x,anim){card.style.transition=anim?'':'none';card.style.transform=x?`translateX(${x}px)`:'';}
function openRow(w){if(open&&open!==w)closeRow(open);open=w;setX(w.querySelector('.card'),-width(w),true);
  const a=w.querySelector('.swa');a.removeAttribute('aria-hidden');a.querySelectorAll('button').forEach(b=>b.tabIndex=0);}
function closeRow(w){if(!w)return;setX(w.querySelector('.card'),0,true);
  const a=w.querySelector('.swa');a.setAttribute('aria-hidden','true');a.querySelectorAll('button').forEach(b=>b.tabIndex=-1);if(open===w)open=null;}

document.addEventListener('pointerdown',e=>{
  const w=e.target.closest('#libList .swr'),onAct=e.target.closest('.swa');
  if(open&&w!==open)closeRow(open);
  if(!w||onAct||e.button>0)return;
  drag={w,card:w.querySelector('.card'),id:e.pointerId,x0:e.clientX,y0:e.clientY,t0:performance.now(),base:open===w?-width(w):0,mode:null,x:0};},true);
document.addEventListener('pointermove',e=>{const d=drag;if(!d||e.pointerId!==d.id)return;
  const dx=e.clientX-d.x0,dy=e.clientY-d.y0;
  if(!d.mode){if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)*1.2){d.mode='h';try{d.card.setPointerCapture(d.id);}catch(x){}}
    else if(Math.abs(dy)>8){drag=null;return;}else return;}
  const W=width(d.w);let x=d.base+dx;
  if(x>0)x*=.2;else if(x<-W)x=-W+(x+W)*.3;   /* friction past either end */
  d.x=x;setX(d.card,x,false);});
function end(e){const d=drag;if(!d||e.pointerId!==d.id)return;drag=null;if(d.mode!=='h')return;
  swallow=d.card;setTimeout(()=>{if(swallow===d.card)swallow=null;},400);
  const W=width(d.w),v=(e.clientX-d.x0)/Math.max(1,performance.now()-d.t0);
  if(e.type!=='pointercancel'&&(v<-.35||(v<.35&&d.x<-W/2)))openRow(d.w);else closeRow(d.w);}
document.addEventListener('pointerup',end,true);
document.addEventListener('pointercancel',end,true);
/* a swipe is not a tap */
document.addEventListener('click',e=>{const c=e.target.closest('#libList .swr>.card');if(!c)return;
  if(c===swallow){e.preventDefault();e.stopImmediatePropagation();swallow=null;return;}
  if(open&&open.contains(c)){e.preventDefault();e.stopImmediatePropagation();closeRow(open);}},true);

/* ----- the buttons ----- */
document.addEventListener('click',e=>{const b=e.target.closest('#libList .swa button');if(!b)return;
  const w=b.closest('.swr'),id=w.dataset.id,card=w.querySelector('.card'),T=window.blockToast,name=(EX[id]||{}).n||'Exercise';
  if(b.classList.contains('swpin')){S.pins=S.pins||{};
    const flip=()=>{S.pins=S.pins||{};if(S.pins[id])delete S.pins[id];else S.pins[id]=Date.now();save();
      if(w.isConnected){mark(card,id);acts(w,id);}};
    const was=!!S.pins[id];flip();closeRow(w);setTimeout(()=>{if(w.isConnected)acts(w,id);},260);
    T&&T(was?`Unpinned · ${name}`:'Pinned · offered in your next session','Undo',flip);return;}
  if(b.classList.contains('swdel')&&isClip(id)){const keep=S.clips[id],pin=S.pins&&S.pins[id];
    delete S.clips[id];delete EX[id];if(pin)delete S.pins[id];save();
    w.classList.add('gone');setTimeout(()=>{w.remove();open=null;},RM()?0:200);
    T&&T(`Deleted · ${keep.n}`,'Undo',()=>{S.clips[id]=keep;EX[id]=keep;if(pin)(S.pins=S.pins||{})[id]=pin;save();renderLibrary();});}});

window.blockPins={pinned,toggle:id=>{S.pins=S.pins||{};S.pins[id]?delete S.pins[id]:S.pins[id]=Date.now();save();}};
})();
