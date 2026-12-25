/* ---------- 可打字的下拉：篩選用的 select 畫好後換成輸入框＋清單，選了再回寫 select 並觸發 change ---------- */
/* 要讓新的下拉可以打字，把 id 加進來即可。option 加 data-zero＝平常不列、打字才找得到 */
const CBX=['f-lc','f-ls','f-scope','f-ch','f-type','f-src','f-fst','f-ftag','f-fany','f-lwho','f-rgsel'];
const cbTxt=o=>o.textContent.replace(/（[^）]*）$/,'').trim();
function cbInit(){for(const id of CBX){const s=document.getElementById(id);if(!s||s.tagName!=='SELECT'||s.nextElementSibling?.classList.contains('cbx'))continue;
  const O=[...s.options],i=s.selectedIndex,cur=i>0?cbTxt(O[i]):'',lab=s.getAttribute('aria-label')||cbTxt(O[0]),len=Math.max(...O.filter(o=>!('zero' in o.dataset)).map(o=>[...cbTxt(o)].reduce((a,c)=>a+(c<'\u2000'?.6:1),0))),w=document.createElement('span');
  w.className='cbx';w.style.width=Math.min(230,Math.max(120,len*16+50))+'px';
  w.innerHTML=`<input id="${id}q" type="text" role="combobox" aria-expanded="false" aria-controls="${id}l" aria-autocomplete="list" aria-label="${esc(lab)}，可輸入" autocomplete="off" enterkeyhint="done" placeholder="${esc(cbTxt(O[0]))}" value="${esc(cur)}" data-cur="${esc(cur)}" data-cb="${id}"><ul id="${id}l" role="listbox" aria-label="${esc(lab)}" hidden>${O.map((o,k)=>`<li role="option" id="${id}o${k}" data-i="${k}" aria-selected="${k===i}" ${'zero' in o.dataset?'data-zero':''}>${esc(o.textContent.trim())}</li>`).join('')}<li class="mute" data-none hidden>沒有符合的選項</li></ul>`;
  s.classList.add('cbs');s.after(w)}}
const cbOf=e=>e.target.dataset?.cb?e.target:null,cbUl=i=>document.getElementById(i.dataset.cb+'l');
function cbShow(i,q){const u=cbUl(i),n=x=>tw2(x).toLowerCase(),k=n(q).trim();let m=0;
  u.querySelectorAll('[data-i]').forEach(o=>{o.hidden=k?!n(o.textContent).includes(k):'zero' in o.dataset;o.classList.remove('on');if(!o.hidden)m++});
  u.querySelector('[data-none]').hidden=m>0;u.hidden=false;u.classList.remove('rt');if(u.getBoundingClientRect().right>innerWidth-8)u.classList.add('rt');i.setAttribute('aria-expanded','true');i.removeAttribute('aria-activedescendant');if(k&&m)cbOn(i,u.querySelector('[data-i]:not([hidden])'))}
function cbOn(i,o){o.parentNode.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));o.classList.add('on');o.scrollIntoView({block:'nearest'});i.setAttribute('aria-activedescendant',o.id)}
function cbHide(i){const u=cbUl(i);if(!u)return;u.hidden=true;i.setAttribute('aria-expanded','false');i.removeAttribute('aria-activedescendant');i.value=i.dataset.cur}
function cbSet(i,k){const s=document.getElementById(i.dataset.cb),same=s.selectedIndex===k;i.dataset.cur=k>0?cbTxt(s.options[k]):'';i.blur();if(same)return;s.selectedIndex=k;s.dispatchEvent(new Event('change',{bubbles:true}))}
document.addEventListener('focusin',e=>{const i=cbOf(e);if(i){i.select();cbShow(i,'')}});
document.addEventListener('focusout',e=>{const i=cbOf(e);if(i)cbHide(i)});
document.addEventListener('input',e=>{const i=cbOf(e);if(i&&!e.isComposing)cbShow(i,i.value)});
document.addEventListener('compositionend',e=>{const i=cbOf(e);if(i)cbShow(i,i.value)});
/* 按住選項時不讓輸入框失焦，否則清單會先關掉 */
document.addEventListener('mousedown',e=>{if(e.target.closest?.('.cbx ul'))e.preventDefault()});
document.addEventListener('click',e=>{const o=e.target.closest?.('.cbx [data-i]'),i=cbOf(e);if(o)cbSet(o.closest('.cbx').querySelector('input'),+o.dataset.i);else if(i&&cbUl(i).hidden)cbShow(i,'')});
document.addEventListener('keydown',e=>{const i=cbOf(e);if(!i||e.isComposing||e.keyCode===229)return;const u=cbUl(i),L=[...u.querySelectorAll('[data-i]:not([hidden])')],k=L.findIndex(x=>x.classList.contains('on'));
  if(/^Arrow(Up|Down)$/.test(e.key)){e.preventDefault();if(u.hidden)return cbShow(i,'');if(L.length)cbOn(i,L[e.key==='ArrowDown'?(k+1)%L.length:(k<1?L.length:k)-1])}
  else if(e.key==='Enter'){e.preventDefault();if(!u.hidden&&L[k])cbSet(i,+L[k].dataset.i);else if(!i.value.trim())cbSet(i,0)}
  else if(e.key==='Escape')i.blur()});
