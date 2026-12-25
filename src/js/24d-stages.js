/* ---------- 通過後的兩個階段：待確認（還沒排面談，滿 2 天鈴鐺提醒）→ 面談結果 ---------- */
const CFM_DAYS=2;
const passAt=c=>c.review?.decidedAt||c.timeline.find(x=>/審核通過/.test(x.text))?.t||c.review?.sentAt||c.createdAt||0;
const cfmList=()=>S.cands.filter(c=>c.stage==='interview'&&!c.interview?.at).sort((a,b)=>passAt(a)-passAt(b));
const cfmMine=c=>isMgr()||c.owner===me.id||c.callAppt?.hr===me.id;
const cfmDue=c=>Date.now()>=Math.max(passAt(c),c.cfmAt||0)+CFM_DAYS*D;
const bellList=()=>cfmList().filter(c=>cfmMine(c)&&cfmDue(c));
const days=t=>{const n=Math.floor((Date.now()-t)/D);return n<1?'今天':n+' 天前'};
const bellBtn=()=>{if(!isMgr()&&!isHR())return '';const n=bellList().length;return `<a class="bell ${n?'on':''}" href="#confirm" aria-label="${n?n+' 位通過後滿 2 天還沒安排面談':'沒有待確認提醒'}" title="${n?n+' 位通過後滿 2 天還沒安排面談':'沒有待確認提醒'}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/></svg>${n?`<b>${n}</b>`:''}</a>`};
function cfmRow(c){const o=S.offers.find(x=>x.id===c.slotOffer),due=cfmDue(c),mg=isMgr(),st=o?o.answeredAt&&!o.chosen?['對方說時間不方便，要重新提供','r']:['已給時段，等對方選','a']:['還沒提供面談時段','o'];
  return `<article class="card cfr ${due?'due':''}"><div class="row"><a href="#${mg&&c.review?'card':'cand'}-${c.id}"><b class="nm">${esc(c.name)}</b></a>${locPick(c)}<span class="pill ${st[1]}">${st[0]}</span><span class="sp"></span><span class="small mute">${days(passAt(c))}通過｜負責 ${esc(UN(c.owner))}</span></div>
  ${due?`<div class="banner r" style="margin:10px 0 0"><b>已滿 ${CFM_DAYS} 天：</b>請確認面談有沒有安排。</div>`:''}${o?.reply?`<p class="small" style="margin:8px 0 0"><span class="mute">對方留言：</span>${esc(o.reply)}</p>`:''}
  ${mg?`<div class="ivw row" style="margin-top:10px">${geoSel(locOf(c).county,c.interview?.store||locOf(c).store,{id:'f-ivs-'+c.id})}<input type="datetime-local" id="f-iv-${c.id}" step="1800" aria-label="面談時間" value="${toLocalInput(at(1,10))}"><button class="p" data-a="msched" data-id="${c.id}">已安排，存面談時間</button></div>`:''}
  <div class="acts"><button data-a="cfmlater" data-id="${c.id}">還沒，2 天後再提醒</button>${mg?`<button data-a="offnew" data-id="${c.id}">${o?'重新提供時段':'提供時段讓對方選'}</button>${o?`<button data-a="offcopy" data-id="${c.id}">複製通知訊息</button>`:''}<button data-a="ivno" data-id="${c.id}">不安排了</button>`:''}</div></article>`}
function confirmPage(){const A=cfmList().filter(cfmMine),L=A.filter(locHit).sort((a,b)=>cfmDue(b)-cfmDue(a)||passAt(a)-passAt(b));
  return shell('confirm',`<div class="hdr"><h1>待確認</h1><span class="sp"></span><span class="small mute">主管已通過、還沒排定面談。滿 ${CFM_DAYS} 天會用鈴鐺提醒。</span></div>${locBar(A,L.length)}<div class="stack">${L.map(cfmRow).join('')||'<p class="mute">目前沒有待確認的人選。</p>'}</div>`)}
/* 面談結果 */
const resOf=c=>c.mg?.result||ivResult(c);
const resAll=()=>S.cands.filter(c=>c.interview?.at&&(['interview','offer','onboard'].includes(c.stage)||c.stage==='reject'&&['interview','offer','onboard'].includes(c.prevStage)));
const resTodo=()=>resAll().filter(c=>!resOf(c)&&c.interview.at<=Date.now());
function resultPage(){const A=resAll(),now=Date.now(),G={todo:A.filter(c=>!resOf(c)&&c.interview.at<=now),soon:A.filter(c=>!resOf(c)&&c.interview.at>now),done:A.filter(resOf)},tab=G[view.rst]?view.rst:'todo';
  const L=G[tab].filter(locHit).sort((a,b)=>tab==='done'?b.interview.at-a.interview.at:a.interview.at-b.interview.at);
  const row=c=>{const r=resOf(c),why=c.reject?.hrCat||c.reject?.reason||'',s=c.mg?.start||c.onboard?.start||c.offer?.start;return `<article class="card cfr"><div class="row"><a href="#cand-${c.id}"><b class="nm">${esc(c.name)}</b></a>${locPick(c)}${r?`<span class="pill ${r==='錄取'?'gr':'r'}">${esc(r)}</span>`:''}<span class="sp"></span><span class="small"><b>${fmt(c.interview.at)}</b>｜${esc(c.interview.store||'門市未填')}</span></div>
   ${r?`<p class="small" style="margin:8px 0 0">${r==='錄取'?`預計報到 ${s?fmtD(s):'未填'}${c.mg?.actual||c.onboard?.doneAt?`｜實際到職 ${fmtD(c.mg?.actual||c.onboard.doneAt)}`:''}`:esc([why,c.reject?.note].filter(Boolean).join('｜')||'沒有填原因')}</p>`:`<div class="acts"><button class="p" data-a="ivyes" data-id="${c.id}">錄取</button><button data-a="ivno" data-id="${c.id}">不錄取</button><button data-a="ivmove" data-id="${c.id}">改期／沒到</button></div>`}</article>`};
  return shell('result',`<div class="hdr"><h1>面談結果</h1><span class="sp"></span><span class="small mute">面談時間過了請填結果</span></div><div class="seg" style="margin-bottom:10px">${[['todo','待填結果'],['soon','還沒面談'],['done','已有結果']].map(([k,l])=>`<button data-a="rstab" data-v="${k}" class="${tab===k?'on':''}">${l} ${G[k].length}</button>`).join('')}</div>${locBar(G[tab],L.length)}<div class="stack">${L.map(row).join('')||'<p class="mute">這個分類目前沒有人。</p>'}</div>`)}
