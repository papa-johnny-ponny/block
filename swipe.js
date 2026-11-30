/* BLOCK. swipe actions in the Library: swipe a card left for Pin (any exercise) and
   Delete (saved clips only). Pinned exercises are offered as add-ons in the next
   session (log.js tipsFor), two at a time, and used up once added. */
(function(){
const css=`
/* resting rows cost nothing extra: no clipping, no layers, buttons not painted. Only the row
   being swiped (.act) gets them; 300 layered cards crashed Safari on iPhone. */
.swr{position:relative;margin-bottom:11px;border-radius:18px}
.swr.act{overflow:hidden}
.swr>.card{margin:0;position:relative;z-index:1;touch-action:pan-y}
.swa{position:absolute;top:0;right:0;bottom:0;display:flex;visibility:hidden}
.swr.act .swa{visibility:visible}
.swa button{width:78px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;border:0;font:inherit;font-size:13px;font-weight:700}
.swa button>span{display:flex;flex-direction:column;align-items:center;gap:5px;transition:transform 140ms ease-out}
.swa button:active>span{transform:scale(.94)}
.swa svg{width:20px;height:20px}
.swa .swpin{background:var(--accent);color:#000}
.swa .swdel{background:#ff453a;color:#fff}
.pinmk{flex:0 0 auto;display:grid;place-items:center;width:22px;height:22px;color:var(--accent)}
.pinmk svg{width:15px;height:15px}
`;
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
  a.innerHTML=`<button type="button" class="swpin" tabindex="-1"><span>${PIN}${pinned(id)?'Unpin':'Pin'}</span></button>${isClip(id)?`<button type="button" class="swdel" tabindex="-1"><span>${BIN}Delete</span></button>`:''}`;}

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
const width=w=>w.querySelector('.swa').offsetWidth||1;
const EASE='cubic-bezier(.32,.72,0,1)';   /* iOS sheet curve: quick start, long soft landing */
/* one frame of the row at card offset x: the buttons trail in from the right and grow with the reveal */
function paint(w,x,ms){const card=w.querySelector('.card'),a=w.querySelector('.swa');
  clearTimeout(w._rest);w.classList.add('act');
  const W=width(w),p=Math.max(0,Math.min(1,-x/W)),t=ms?`transform ${ms}ms ${EASE}`:'none';
  card.style.transition=t;card.style.transform=`translateX(${x}px)`;
  a.style.transition=t;a.style.transform=`translateX(${Math.round((1-p)*W*.45)}px)`;
  a.querySelectorAll('button>span').forEach((s,i)=>{const q=Math.max(0,Math.min(1,p*1.25-i*.12));
    s.style.transition=ms?`transform ${ms}ms ${EASE}, opacity ${ms}ms ease`:'none';s.style.transform=`scale(${.6+.4*q})`;s.style.opacity=String(q);});
  /* back at rest: drop every inline style so the row is a plain card again */
  if(!x&&!(drag&&drag.w===w))w._rest=setTimeout(()=>{if(open===w||(drag&&drag.w===w))return;w.classList.remove('act');
    card.style.transition=card.style.transform=a.style.transition=a.style.transform='';
    a.querySelectorAll('button>span').forEach(s=>{s.style.transition=s.style.transform=s.style.opacity='';});},(ms||0)+40);}
/* release speed carries into the settle: a fast flick lands quicker */
const settle=(dist,v)=>RM()?0:Math.round(Math.max(260,Math.min(520,Math.abs(dist)/Math.max(.4,Math.abs(v||0))*2.2)));
function openRow(w,v,dist){if(open&&open!==w)closeRow(open);open=w;const W=width(w);paint(w,-W,settle(dist==null?W:dist,v));
  const a=w.querySelector('.swa');a.removeAttribute('aria-hidden');a.querySelectorAll('button').forEach(b=>b.tabIndex=0);}
function closeRow(w,v,dist){if(!w)return;paint(w,0,settle(dist==null?width(w):dist,v));
  const a=w.querySelector('.swa');a.setAttribute('aria-hidden','true');a.querySelectorAll('button').forEach(b=>b.tabIndex=-1);if(open===w)open=null;}

document.addEventListener('pointerdown',e=>{
  const w=e.target.closest('#libList .swr'),onAct=e.target.closest('.swa');
  if(open&&w!==open)closeRow(open);
  if(!w||onAct||e.button>0)return;
  const base=open===w?-width(w):0;
  drag={w,card:w.querySelector('.card'),id:e.pointerId,x0:e.clientX,y0:e.clientY,base,mode:null,x:base,pts:[[performance.now(),e.clientX]]};},true);
document.addEventListener('pointermove',e=>{const d=drag;if(!d||e.pointerId!==d.id)return;
  const dx=e.clientX-d.x0,dy=e.clientY-d.y0;
  if(!d.mode){if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)*1.2){d.mode='h';d.x0=e.clientX;try{d.card.setPointerCapture(d.id);}catch(x){}}
    else if(Math.abs(dy)>8){drag=null;return;}else return;}
  const W=width(d.w);let x=d.base+(e.clientX-d.x0);
  /* rubber band past either end: the further you pull, the less it follows */
  if(x>0)x=W*.25*(1-1/(x/(W*.25)+1));else if(x<-W){const o=-W-x;x=-W-W*.3*(1-1/(o/(W*.3)+1));}
  d.x=x;paint(d.w,x);
  const now=performance.now();d.pts.push([now,e.clientX]);while(d.pts.length>2&&now-d.pts[0][0]>90)d.pts.shift();});
function end(e){const d=drag;if(!d||e.pointerId!==d.id)return;drag=null;if(d.mode!=='h')return;
  swallow=d.card;setTimeout(()=>{if(swallow===d.card)swallow=null;},400);
  /* speed over the last ~90 ms, not the whole drag, so a late flick counts */
  const W=width(d.w),a=d.pts[0],b=d.pts[d.pts.length-1],v=(b[1]-a[1])/Math.max(16,b[0]-a[0]);
  if(e.type!=='pointercancel'&&(v<-.3||(v<.3&&d.x<-W*.4)))openRow(d.w,v,Math.abs(W+d.x));else closeRow(d.w,v,Math.abs(d.x));}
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
    /* the button label is swapped only once the row has closed, so the close animation is not cut short */
    const relabel=()=>{if(w.isConnected&&open!==w)acts(w,id);};
    const flip=()=>{S.pins=S.pins||{};if(S.pins[id])delete S.pins[id];else S.pins[id]=Date.now();save();
      if(w.isConnected)mark(card,id);};
    const was=!!S.pins[id];flip();closeRow(w);setTimeout(relabel,560);
    T&&T(was?`Unpinned · ${name}`:'Pinned · offered in your next session','Undo',()=>{flip();relabel();});return;}
  if(b.classList.contains('swdel')&&isClip(id)){const keep=S.clips[id],pin=S.pins&&S.pins[id];
    delete S.clips[id];delete EX[id];if(pin)delete S.pins[id];save();if(open===w)open=null;
    /* slide the card the rest of the way out, then close the gap */
    const W=w.offsetWidth,h=w.offsetHeight,a=w.querySelector('.swa');
    const gone=()=>{if(w.isConnected)w.remove();};
    if(RM()){gone();}
    else{card.style.transition=`transform 260ms ${EASE}`;card.style.transform=`translate3d(${-W}px,0,0)`;
      a.style.transition='opacity 200ms ease';a.style.opacity='0';
      setTimeout(()=>{const an=w.animate([{height:h+'px',marginBottom:getComputedStyle(w).marginBottom},{height:'0px',marginBottom:'0px'}],
        {duration:240,easing:'cubic-bezier(.77,0,.175,1)',fill:'forwards'});an.onfinish=gone;setTimeout(gone,400);},220);}
    T&&T(`Deleted · ${keep.n}`,'Undo',()=>{S.clips[id]=keep;EX[id]=keep;if(pin)(S.pins=S.pins||{})[id]=pin;save();renderLibrary();});}});

window.blockPins={pinned,toggle:id=>{S.pins=S.pins||{};S.pins[id]?delete S.pins[id]:S.pins[id]=Date.now();save();}};
})();
