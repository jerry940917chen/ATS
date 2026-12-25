/* ---------- 通過後的兩個階段：待確認（還沒排面談，滿 2 天鈴鐺提醒）→ 面談結果 ---------- */
const CFM_DAYS=2;
const passAt=c=>c.review?.decidedAt||c.timeline.find(x=>/審核通過/.test(x.text))?.t||c.review?.sentAt||c.createdAt||0;
const cfmList=()=>S.cands.filter(c=>c.stage==='interview'&&!c.interview?.at).sort((a,b)=>passAt(a)-passAt(b));
const cfmMine=c=>isMgr()||c.owner===me.id||c.callAppt?.hr===me.id;
const cfmDue=c=>Date.now()>=Math.max(passAt(c),c.cfmAt||0)+CFM_DAYS*D;
const bellList=()=>cfmList().filter(c=>cfmMine(c)&&cfmDue(c));
const days=t=>{const n=Math.floor((Date.now()-t)/D);return n<1?'今天':n+' 天前'};
function cfmRow(c){const o=S.offers.find(x=>x.id===c.slotOffer),due=cfmDue(c),mg=isMgr(),pl=mg?phoneLoc(c):null,st=o?o.answeredAt&&!o.chosen?['對方說時間不方便，要重新提供','r']:['已給時段，等對方選','a']:['還沒提供面談時段','o'];
  return `<article class="card cfr ${due?'due':''}"><div class="row"><a href="#${mg&&c.review?'card':'cand'}-${c.id}"><b class="nm">${esc(c.name)}</b></a>${locPick(c)}<span class="pill ${st[1]}">${st[0]}</span><span class="sp"></span><span class="small mute">${days(passAt(c))}通過｜負責 ${esc(UN(c.owner))}</span></div>
  ${due?`<div class="banner r" style="margin:10px 0 0"><b>已滿 ${CFM_DAYS} 天：</b>請確認面談進度。${mg?'<a href="#result-todo">到「面談結果」選結果</a>':''}</div>`:''}${o?.reply?`<p class="small" style="margin:8px 0 0"><span class="mute">對方留言：</span>${esc(o.reply)}</p>`:''}
  ${mg?`<div class="ivw row" style="margin-top:10px">${geoSel(pl.county,c.interview?.store||pl.store,{id:'f-ivs-'+c.id})}<input type="datetime-local" id="f-iv-${c.id}" step="1800" aria-label="面談時間" value="${toLocalInput(at(1,10))}"><button class="p" data-a="msched" data-id="${c.id}">已安排，存面談時間</button></div>${pl.src?`<p class="small mute" style="margin:6px 0 0">電訪回答：${esc(pl.src.length>60?pl.src.slice(0,60)+'…':pl.src)}</p>`:''}`:''}
  <div class="acts"><button data-a="cfmlater" data-id="${c.id}">還沒，2 天後再提醒</button>${mg?`<button data-a="offnew" data-id="${c.id}">${o?'重新提供時段':'提供時段讓對方選'}</button>${o?`<button data-a="offcopy" data-id="${c.id}">複製通知訊息</button>`:''}<button data-a="ivno" data-id="${c.id}">不安排了</button>`:''}</div></article>`}
function confirmPage(){const A=cfmList().filter(cfmMine),L=A.filter(locHit).sort((a,b)=>cfmDue(b)-cfmDue(a)||passAt(a)-passAt(b));
  return shell('confirm',`<div class="hdr"><h1>待確認</h1><span class="sp"></span><span class="small mute">主管已通過、還沒排定面談。滿 ${CFM_DAYS} 天會用鈴鐺提醒。</span></div>${locBar(A,L.length)}<div class="stack">${L.map(cfmRow).join('')||'<p class="mute">目前沒有待確認的人選。</p>'}</div>`)}
/* 面談結果 */
const resOf=c=>c.mg?.result||ivResult(c);
const resAll=()=>S.cands.filter(c=>(['interview','offer','onboard'].includes(c.stage)||c.stage==='reject'&&['interview','offer','onboard'].includes(c.prevStage)));
const resDue=c=>c.interview?.at?c.interview.at<=Date.now():cfmDue(c);
const resTodo=()=>resAll().filter(c=>!resOf(c)&&resDue(c));
const resT=c=>c.interview?.at||passAt(c);
function resultPage(){const A=resAll(),G={todo:A.filter(c=>!resOf(c)&&resDue(c)),soon:A.filter(c=>!resOf(c)&&!resDue(c)),done:A.filter(resOf)},tab=G[view.rst]?view.rst:'todo';
  const L=G[tab].filter(locHit).sort((a,b)=>tab==='done'?resT(b)-resT(a):resT(a)-resT(b));
  const row=c=>{const r=resOf(c),why=c.reject?.hrCat||c.reject?.reason||'',s=c.mg?.start||c.onboard?.start||c.offer?.start;return `<article class="card cfr"><div class="row"><a href="#cand-${c.id}"><b class="nm">${esc(c.name)}</b></a>${locPick(c)}${r?`<span class="pill ${r==='錄取'?'gr':'r'}">${esc(r)}</span>`:''}<span class="sp"></span><span class="small"><b>${c.interview?.at?fmt(c.interview.at):r?'沒有填面談時間':days(passAt(c))+'通過'}</b>｜${esc(c.interview?.store||'門市未填')}</span></div>
   ${r?`<p class="small" style="margin:8px 0 0">${r==='錄取'?`預計報到 ${s?fmtD(s):'未填'}${c.mg?.actual||c.onboard?.doneAt?`｜實際到職 ${fmtD(c.mg?.actual||c.onboard.doneAt)}`:''}`:esc([why,c.reject?.note].filter(Boolean).join('｜')||'沒有填原因')}</p>`:`<div class="acts"><button class="p" data-a="ivyes" data-id="${c.id}">錄取</button><button data-a="ivno" data-r="1" data-id="${c.id}">不錄取</button>${c.interview?.at?'':`<button data-a="cfmlater" data-id="${c.id}">還沒面談，2 天後再提醒</button>`}<button data-a="ivmove" data-id="${c.id}">${c.interview?.at?'改期／沒到':'填面談時間'}</button></div>`}</article>`};
  return shell('result',`<div class="hdr"><h1>面談結果</h1><span class="sp"></span><span class="small mute">通過滿 ${CFM_DAYS} 天或面談時間過了會提醒，也可以隨時先選結果</span></div><div class="seg" style="margin-bottom:10px">${[['todo','待填結果'],['soon','還沒到提醒'],['done','已有結果']].map(([k,l])=>`<button data-a="rstab" data-v="${k}" class="${tab===k?'on':''}">${l} ${G[k].length}</button>`).join('')}</div>${locBar(G[tab],L.length)}<div class="stack">${L.map(row).join('')||'<p class="mute">這個分類目前沒有人。</p>'}</div>`)}
