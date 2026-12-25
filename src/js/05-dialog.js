/* ---------- dialog ---------- */
const dlg=document.getElementById('dlg'),dlgf=document.getElementById('dlgf');let dlgOk=null;
function modal(title,body,ok,okLabel='確定'){dlgf.innerHTML=`<h2>${esc(title)}</h2>${body}<p id="dlgerr" role="alert" style="color:var(--ald);margin:0;font-weight:700"></p><div class="row"><span class="sp"></span>${okLabel==='關閉'?'':'<button value="cancel" formnovalidate>取消</button>'}<button class="p" value="ok" id="dlgok">${esc(okLabel)}</button></div>`;dlgOk=ok;cbInit();cbMute=true;if(!dlg.open)dlg.showModal();setTimeout(()=>{dlgf.querySelector('input,select,textarea')?.focus();cbSync();cbMute=false},30)}
dlgf.addEventListener('submit',e=>{const sv=e.submitter?.value;if(sv==='ok'&&dlgOk){const fd=Object.fromEntries(new FormData(dlgf));const r=dlgOk(fd);if(r===false){e.preventDefault();return}save();render()}});
const reasonBody=(list,extra='')=>`<label>原因<select name="reason" id="f-reason">${list.map(r=>`<option>${esc(r)}</option>`).join('')}</select></label><label>備註<textarea name="note" id="f-note" placeholder="補充說明"></textarea></label>${extra}`;

const shiftSeg=()=>`<div class="seg full" role="group" aria-label="班別"><button data-a="setshift" data-v="phone" class="${isMsg()?'':'on'}">電話班</button><button data-a="setshift" data-v="msg" class="${isMsg()?'on':''}">訊息班</button></div>`;
/* 左下角：帳號與設定。功能設定、備份、登出收在這裡 */
const sideMenu=active=>`<details class="sm"><summary class="${active==='tools'?'on':''}"><span class="sma" aria-hidden="true">${esc(me.name.slice(0,1))}</span><span class="smn"><b>${esc(me.name)}</b><small>${ROLE_N[me.role]}${isHR()&&!isMsg()&&dutyList(Date.now()).includes(me.id)?'｜值班中':''}</small>${isM()?'':`<span id="sync" class="sync ${syncState}" title="${esc(syncErr)}">${syncLabel()}</span>`}</span><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg></summary><div class="smp">${isMsg()?`<a href="#tools">功能設定</a>`:''}<button type="button" data-a="backup">備份</button><button type="button" data-a="logout">登出</button></div></details>`;
document.addEventListener('click',e=>{const d=document.querySelector('.sm[open]');if(d&&(!d.contains(e.target)||e.target.closest('.smp')))d.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const d=document.querySelector('.sm[open]');if(d){d.open=false;d.querySelector('summary').focus()}}});
function shell(active,body){
  if(isDir()||isAdm())return dirShell(body);
  if(isHR()&&active==='home')body=goalBar()+body;
  if(isMsg()&&active==='home')body=rgMini()+body;
  const pend=S.cands.filter(c=>c.review?.state==='pending').length;
  const items=isDir()?[['dash','整體概況']]:isMsg()?[['home','首頁'],['import','104 一鍵帶入'],['calls','電訪行事曆'],['sent','發送登記'],['list','候選人'],['tools','功能設定']]:isHR()?[['home','首頁'],['calls','電訪行事曆'],['phone','電訪頁'],['list','候選人']]:[['pending','待審核',pend],['confirm','待確認',cfmList().length],['result','面談結果',resTodo().length],['review','已完成電訪'],['calls','電訪行事曆'],['calendar','面試行事曆'],['msgs','訊息'],['roster','排班'],['list','候選人'],['log','操作紀錄'],...(isAdm()?[['admin','版本還原']]:[])];
  if(isHR()){const hi=items.findIndex(x=>x[0]==='home');if(hi>=0)items.splice(hi+1,0,['perf','我的招募成效'])}
  {const li=items.findIndex(x=>x[0]==='list');if(li>=0)items.splice(li,0,['region','各地招募'],['mlog','主管訊息紀錄'])}
  {const li=items.findIndex(x=>x[0]==='list');if(li>=0)items.splice(li,1,['find','找人'],['list','候選人'],['hist','歷史人選庫'],['trash','刪除紀錄'])}
  if(isHR()){const i=items.findIndex(x=>x[0]==='calls');items.splice(i+1,0,['roster','排班'])}
  navItems=items;navActive=active;
  return `<div class="app"><aside class="side ${view.sc?'sc':''}"><div class="sdh"><div class="logo">${logoHtml()}</div>${isM()?'':sideBtn()}</div>${isM()?'':`<div class="sdq">${topFind()}${findBtn()}</div>`}${isHR()?shiftSeg():''}
  <nav>${items.filter(x=>x[0]!=='tools').map(([h,l,n])=>`<a href="#${h}" class="${active===h?'on':''}">${l}${n?`<b>${n}</b>`:''}</a>`).join('')}</nav>${isM()?sideMenu(active):`<div class="sdf">${sideMenu(active)}${bellBtn()}</div>`}</aside><div class="mainwrap">${isM()?`<header class="top"><a class="mlogo" href="#${land()}">${logoHtml()}</a>${topFind()}<div class="me"><span id="sync" class="sync ${syncState}" title="${esc(syncErr)}">${syncLabel()}</span><span class="who1">${esc(me.name)}｜${isHR()?`<i class="shn">${isMsg()?'訊息班':'電話班'}</i>`:''}<i class="rln">${ROLE_N[me.role]}</i>${isHR()&&!isMsg()&&dutyList(Date.now()).includes(me.id)?'｜<b>值班中</b>':''}</span>${findBtn()}${bellBtn()}</div></header>`:''}<main>${body}</main></div>${mobNav(items,active)}</div>`}

