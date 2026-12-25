/* 重畫時，同一頁使用者展開或收起的區塊維持原樣 */
let detHash='';
const detMap=()=>{const n={};return [...document.querySelectorAll('main details:not([id])')].map(d=>{const t=(d.querySelector('summary')?.textContent||'').replace(/[\d（(].*$/s,'').trim();n[t]=(n[t]||0)+1;return [t+'#'+n[t],d]})};
function render(){if(/^#offer=/.test(location.hash))return;const app=document.getElementById('app');
  if(!me){app.innerHTML=login();return}
  let h=location.hash.slice(1)||'home';const route=h.split('-')[0];
  const allow=isAdm()?['admin']:isDir()?['dash']:isMgr()?['pending','confirm','result','review','calendar','calls','list','cand','card','msgs','roster','log',...(isAdm()?['admin']:[])]:isMsg()?['home','helper','calls','sent','roster','list','cand']:isMgr()?['review','calendar','list','cand']:['home','list','calls','roster','phone','cand'];
  allow.push('region','mlog','find');if(isHR()||isMgr())allow.push('hist','trash','confirm','rubric');if(isHR())allow.push('perf');if(isHR())allow.push('import','tools');
  if(!allow.includes(route)){h=land();history.replaceState(null,'','#'+h)}
  let html;
  if(h.startsWith('cand-'))html=detail(h.slice(5));
  else if(h==='list')html=list();
  else if(h==='sent'&&isMsg())html=sent();
  else if(h==='roster'&&(isHR()||isMgr()))html=roster();
  else if(h==='calendar')html=calendar();
  else if(h==='calls'&&(isHR()||isMgr()))html=calls();
  else if(h.startsWith('phone')&&isHR()&&!isMsg())html=phonePage(h.slice(6));
  else if((h==='perf'||h.startsWith('perf-'))&&isHR())html=perfPage(h);
  else if(h==='mlog')html=mlogPage();
  else if(h==='find')html=findPage();
  else if(h==='hist')html=histPage();
  else if(h==='trash')html=trashPage();
  else if(h==='confirm')html=confirmPage();
  else if(h==='result'&&isMgr())html=resultPage();
  else if(h==='review')html=review();
  else if(h==='import'&&isHR())html=importPage();
  else if(route==='card'&&isMgr())html=cardPage();
  else if(route==='region')html=regionPage();
  else if(h==='tools'&&isMsg())html=importPage(true);
  else if(h==='helper'&&isMsg())html=helperPage();
  else if(h==='dash'&&isDir())html=dash();
  else if(h==='pending'&&isMgr())html=pendingPage();
  else if(h==='log'&&isMgr())html=logPage();
  else if(h==='admin'&&isAdm())html=adminPage();
  else if(h==='msgs'&&isMgr())html=msgsPage();
  else if(h==='rubric'&&(isMgr()||isHR()))html=rubricPage();
  else html=isHR()?homeX():home();
  const det=detHash===location.hash?new Map(detMap().map(([k,d])=>[k,d.open])):null;detHash=location.hash;
  app.innerHTML=html;if(det)detMap().forEach(([k,d])=>{if(det.has(k))d.open=det.get(k)});enhance();
  const set=(id,v)=>{const e=document.getElementById(id);if(e)e.value=v};
  set('f-scope',view.scope);set('f-ch',view.ch);set('f-type',view.type);set('f-src',view.src||'');cbInit();}
addEventListener('hashchange',()=>{closeSheet();render();scrollTo(0,0)});

