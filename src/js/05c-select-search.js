/* ---------- 下拉選單改成可打字搜尋 ----------
   畫面上仍是原本的 <select>（name、value、change 事件都不變），只換掉展開的選單，
   所以新增下拉選單時照常寫 <select> 即可，不需要另外設定。 */
(()=>{
let pop=null,sel=null,rows=[],act=-1,tap=null;
const norm=s=>String(s).normalize('NFKC').toLowerCase().replace(/臺/g,'台'),tight=s=>s.replace(/[\s:：\/／()（）\-－,，.、|｜]/g,'');
const usable=t=>t instanceof HTMLSelectElement&&!t.disabled&&!t.multiple&&t.size<2?t:null;
const items=()=>[...sel.options].filter(o=>!o.hidden).map(o=>{const g=o.parentElement.tagName==='OPTGROUP'?o.parentElement:null,k=norm(o.text+(g?' '+g.label:''));return {o,g:g?g.label:'',off:o.disabled||!!g?.disabled,k,t:tight(k)}});
/* 用空白分開的每個字詞都要符合；標點可省略，例如 1430 找得到 14:30 */
const hit=(x,q)=>norm(q).split(/\s+/).filter(Boolean).every(w=>x.k.includes(w)||(tight(w)&&x.t.includes(tight(w))));
function close(back){if(!pop)return;const p=pop,s=sel;pop=sel=null;rows=[];act=-1;s.removeAttribute('data-ssopen');if(back&&s.isConnected)s.focus({preventScroll:true});p.remove()}
function mark(i){const inp=pop.querySelector('input'),L=pop.querySelectorAll('[role=option]');L[act]?.classList.remove('act');act=i;const el=L[i];if(el){el.classList.add('act');el.scrollIntoView({block:'nearest'});inp.setAttribute('aria-activedescendant',el.id)}else inp.removeAttribute('aria-activedescendant')}
function draw(){const q=pop.querySelector('input').value,box=pop.querySelector('.ssl');rows=items().filter(x=>hit(x,q));let g='';
  box.innerHTML=rows.map((x,i)=>{const h=x.g&&x.g!==g?`<div class="ssg" role="presentation">${esc(x.g)}</div>`:'';g=x.g;return h+`<div class="sso${x.off?' off':''}" role="option" id="sso-${i}" data-ss="${i}" aria-selected="${x.o.selected}" ${x.off?'aria-disabled="true"':''}>${esc(x.o.text)||'&nbsp;'}</div>`}).join('')||`<p class="ssn" role="status">找不到「${esc(q.trim())}」</p>`;
  act=-1;const cur=q.trim()?-1:rows.findIndex(x=>x.o.selected);mark(cur>=0?cur:rows.findIndex(x=>!x.off));place()}
function place(){if(!pop)return;if(!sel.isConnected)return close();const r=sel.getBoundingClientRect(),v=window.visualViewport,vt=v?v.offsetTop:0,vh=v?v.height:innerHeight,W=document.documentElement.clientWidth,w=Math.min(Math.max(r.width,240),W-16),below=vt+vh-r.bottom-12,above=r.top-vt-12,up=below<260&&above>below;
  pop.style.width=w+'px';pop.style.left=Math.max(8,Math.min(r.left,W-w-8))+'px';pop.style.maxHeight=Math.max(150,Math.min(380,up?above:below))+'px';
  pop.style.top='0px';const h=pop.offsetHeight;pop.style.top=Math.max(vt+4,Math.min(up?r.top-h-4:r.bottom+4,vt+vh-h-4))+'px'}
function pick(i){const x=rows[i];if(!x||x.off)return;const s=sel;
  if(!s.isConnected||x.o.closest('select')!==s){close();toast('畫面已更新，請再選一次');return}
  const ch=!x.o.selected;if(ch)x.o.selected=true;close(true);
  if(ch){s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}))}}
function open(s){close();sel=s;pop=document.createElement('div');pop.className='ssp';const nm=s.getAttribute('aria-label')||(s.labels?.[0]?[...s.labels[0].childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim():'')||'選項';
  pop.innerHTML=`<input type="text" role="combobox" aria-expanded="true" aria-controls="ssl" aria-autocomplete="list" aria-label="搜尋${esc(nm)}" placeholder="打字搜尋…" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><div class="ssl" id="ssl" role="listbox" aria-label="${esc(nm)}"></div>`;
  /* 彈窗開著時，彈窗以外的東西不能操作，所以選單要放在彈窗裡；popover 讓它不會被彈窗邊緣切掉 */
  (s.closest('dialog')||document.body).appendChild(pop);if(pop.showPopover){pop.popover='manual';pop.showPopover()}
  s.setAttribute('data-ssopen','');const inp=pop.querySelector('input');
  inp.addEventListener('input',e=>{e.stopPropagation();draw()});inp.addEventListener('change',e=>e.stopPropagation());
  inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.isComposing||e.keyCode===229)return;const k=e.key,n=rows.length;
    if(k==='ArrowDown'||k==='ArrowUp'){e.preventDefault();const d=k==='ArrowDown'?1:-1;let i=act;for(let c=0;c<n;c++){i=(i+d+n)%n;if(!rows[i].off){mark(i);break}}}
    else if(k==='Enter'){e.preventDefault();pick(act)}
    else if(k==='Escape'){e.preventDefault();close(true)}
    else if(k==='Tab')close(true)});
  pop.addEventListener('mousedown',e=>{if(e.target!==inp)e.preventDefault()});
  pop.addEventListener('click',e=>{e.stopPropagation();const r=e.target.closest('[data-ss]');if(r)pick(+r.dataset.ss)});
  draw();inp.focus({preventScroll:true})}
const toggle=s=>{if(pop&&sel===s)close(true);else open(s)};
document.addEventListener('mousedown',e=>{const s=usable(e.target);if(s&&e.button===0){e.preventDefault();toggle(s)}else if(pop&&!pop.contains(e.target))close()},true);
/* 手機：攔下點一下（不攔捲動），改開可打字的選單 */
document.addEventListener('touchstart',e=>{const t=e.touches[0];tap=e.touches.length===1&&usable(e.target)?{s:e.target,x:t.clientX,y:t.clientY}:null},{capture:true,passive:true});
document.addEventListener('touchend',e=>{const p=tap,t=e.changedTouches[0];tap=null;if(!p||!e.cancelable||Math.hypot(t.clientX-p.x,t.clientY-p.y)>10)return;e.preventDefault();toggle(p.s)},{capture:true,passive:false});
/* 鍵盤：停在選單上直接打字就開始搜尋 */
document.addEventListener('keydown',e=>{const s=usable(e.target);if(!s||e.ctrlKey||e.metaKey)return;const k=e.key;
  if(k==='Enter'||k===' '||k==='ArrowDown'||k==='ArrowUp'){e.preventDefault();open(s)}else if(!e.altKey&&(k.length===1||k==='Process'||e.keyCode===229))open(s)},true);
document.addEventListener('focusin',e=>{if(pop&&!pop.contains(e.target)&&e.target!==sel)close()});
document.addEventListener('close',()=>close(),true);
document.addEventListener('scroll',e=>{if(pop&&!pop.contains(e.target))place()},true);
addEventListener('hashchange',()=>close());addEventListener('resize',place);window.visualViewport?.addEventListener('resize',place);
})();
