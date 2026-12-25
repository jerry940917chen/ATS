/* ---------- 制式化圖卡：篩選標準、工作條件、推薦點／疑慮點／備註 ---------- */
/* 沒改過的欄位即時由電訪回答帶出；AI 整理的與人改過的存在 c.kc：v 內容、m 判斷、pros／cons／memo、ed 人改過的欄位（AI 重跑不會蓋掉） */
const KC_CRIT=[['exp','業務銷售／服務消費者經驗','直接面對消費者，了解需求並建議商品或方案（含打工、兼職）'],['mode','工作型態經驗','外勤、到府服務、業績制、輪班'],['heart','服務熱忱',''],['field','可否外勤、體力負荷',''],['drive','業績企圖心',''],['car','自備交通工具',''],['shift','可否配合輪班',''],['diy','DIY 經驗','自己修繕、組裝家具、居家設計'],['talk','溝通能力順暢','']];
const KC_INFO=[['area','可配合的地區'],['payNow','目前／上一份工作薪資'],['payWant','期待薪資'],['payBase','底薪範圍'],['start','最快可到職日期']];
const KC_M={yes:['符合','gr'],ask:['待確認','a'],no:['不符','r']};
const KC_NAME=Object.fromEntries(KC_CRIT.concat(KC_INFO).map(x=>[x[0],x[1]]).concat([['pros','推薦點'],['cons','疑慮點'],['memo','備註']]));
function pcAns(c,id){const a=c.call?.answers?.[id];return a?[a.pick,a.text].filter(Boolean).join('｜').replace(/\n+/g,' '):''}
const kcHas=c=>Object.values(c.call?.answers||{}).some(a=>a.text||a.pick);
function kcAuto(c){const A=id=>pcAns(c,id),J=(...x)=>x.filter(Boolean).join('；');
  const mode=(A('q2')+'，'+A('q3')).split(/[，。；,;\n]/).filter(x=>/外勤|到府|跑外|業績|目標|輪班|晚班|早班|排班/.test(x)).map(x=>x.trim()).join('，');
  const pay=A('q12'),want=A('q13'),bp=/底薪(?:[^，。；,;\n]|,(?=\d{3}))*/,base=(want.match(bp)||pay.match(bp)||[''])[0];
  const v={exp:J(A('q3'),A('q2')),mode,heart:'',field:A('q6'),drive:A('q8'),car:A('q7'),shift:A('q9'),diy:A('q10'),talk:A('q19'),area:A('q11'),payNow:pay,payWant:want,payBase:base,start:A('q14')};
  const no=/^(沒有|無|否|不)|無法|不能|不行|不接受|沒辦法|不願|沒有(車|機車|汽車|經驗)|不清楚|不佳/,maybe=/考慮|看情況|不確定|再確認|希望|擔心|但/,m={};
  const car=/(^|[^沒])有(自己的|自備)?(機車|汽車|車)|騎(機)?車|自己開車/;
  KC_CRIT.forEach(([k])=>{const t=String(v[k]||'').trim();m[k]=!t?'ask':k==='car'&&car.test(t)?'yes':no.test(t)?(maybe.test(t)?'ask':'no'):'yes'});
  const e=evalPC0(c);return {v,m,pros:e.pros,cons:e.cons,memo:c.review?.note||''}}
const kcOf=c=>{const a=kcAuto(c),k=c.kc||{};return {v:{...a.v,...k.v},m:{...a.m,...k.m},pros:k.pros||a.pros,cons:k.cons||a.cons,memo:k.memo??a.memo}};
const kcCan=c=>isMgr()||(isHR()&&!rvLocked(c));
const kcTa=(c,k,val,rows=1,ph='電訪沒有提到')=>`<textarea data-kc="${k}" data-kid="${c.id}" rows="${rows}" aria-label="${KC_NAME[k]}" placeholder="${ph}">${esc(val)}</textarea>`;
/* 圖卡本體：姓名電話＋篩選標準＋工作條件。ed＝可編輯 */
function kcBody(c,ed){const d=kcOf(c),l=locOf(c),none='<span class="mute">電訪沒有提到</span>',cnt=k=>KC_CRIT.filter(([x])=>d.m[x]===k).length;
  const row=([k,t,s],crit)=>{const j=d.m[k];return `<div class="fcr ${crit?'':'nf'}"><div class="fcl"><b>${t}</b>${s?`<span class="small mute">${s}</span>`:''}</div>${crit?`<div class="fcj">${ed?`<select data-kc="m_${k}" data-kid="${c.id}" class="j-${j}" aria-label="${t}：判斷">${Object.entries(KC_M).map(([a,[b]])=>`<option value="${a}" ${a===j?'selected':''}>${b}</option>`).join('')}</select>`:`<span class="pill ${KC_M[j][1]}">${KC_M[j][0]}</span>`}</div>`:''}<div class="fct">${ed?kcTa(c,k,d.v[k]):d.v[k]?esc(d.v[k]):none}</div></div>`};
  return `<div class="fc"><div class="fch"><div><span class="fck">特力屋管家｜制式化圖卡</span><h3>${esc(c.name)}</h3></div><dl><div><dt>電話</dt><dd>${ed&&isHR()?`<input data-kc="phone" data-kid="${c.id}" value="${esc(c.phone)}" inputmode="tel" aria-label="電話" placeholder="未填">`:esc(c.phone||'未填')}</dd></div><div><dt>地區／門市</dt><dd>${esc(locTxt(l)||'未確認')}</dd></div></dl></div>
  <h4>篩選標準 <span class="small mute">符合 ${cnt('yes')}｜待確認 ${cnt('ask')}｜不符 ${cnt('no')}</span></h4>${KC_CRIT.map(x=>row(x,true)).join('')}<h4>地區、薪資與到職</h4>${KC_INFO.map(x=>row(x,false)).join('')}</div>`}
/* 推薦點、疑慮點、備註 */
function kcPts(c,ed){const d=kcOf(c),busy=aiBusy.has('kc'+c.id),on=aiInfo.ok&&aiInfo.configured!==false,k=c.kc||{},ul=(a,cl)=>a.length?`<ul class="${cl}">${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<span class="mute small">—</span>';
  const src=k.ed?.pros||k.ed?.cons?`<span class="small mute">${esc(k.by||'')} 改過</span>`:k.aiAt||c.summary?.pros?AI_TAG:'<span class="small mute">依電訪回答帶出</span>';
  return `<div class="fcp"><div class="row"><span class="small mute">一行一點，可以直接改。</span>${src}<span class="sp"></span>${ed?`<button class="s" data-a="kcai" data-id="${c.id}" ${busy||!on?'disabled':''}>${busy?'AI 思考中…':'AI 重新思考'}</button>`:''}</div>
  <div class="fcp2"><div class="g"><h4>推薦點</h4>${ed?kcTa(c,'pros',d.pros.join('\n'),5,'一行一點'):ul(d.pros,'pp')}</div><div class="w"><h4>疑慮點</h4>${ed?kcTa(c,'cons',d.cons.join('\n'),5,'一行一點'):ul(d.cons,'pq')}</div></div>
  <h4>備註</h4>${ed?kcTa(c,'memo',d.memo,3,'選填'):`<p style="margin:0;white-space:pre-wrap">${esc(d.memo)||'<span class="mute">—</span>'}</p>`}</div>`}
/* 電訪頁：題目填好後在下方出現，實習生判斷後送主管 */
function kcPanel(c){if(!isHR()||rvLocked(c))return '';const has=kcHas(c),busy=aiBusy.has('kc'+c.id),on=aiInfo.ok&&aiInfo.configured!==false;
  return `<section class="card" id="kcp" data-kid="${c.id}" style="margin-top:14px"><div class="row"><h2>制式化圖卡</h2><span class="sp"></span>${has?`<button class="s" data-a="kcfill" data-id="${c.id}" ${busy||!on?'disabled':''}>${busy?'AI 整理中…':'AI 整理圖卡'}</button>`:''}</div>
  ${recOf(c)?`<details class="zd"><summary><b>電訪紀錄</b></summary>${recView(c)}</details>`:''}${has?`<p class="small mute" style="margin:4px 0 10px">由電訪紀錄和上面的回答帶出，請逐項判斷並修正，主管看到的就是這張。${on?'':'目前沒有連上 AI，內容是依回答直接帶出。'}</p>${kcBody(c,true)}${fitWhy(c)}<h3 style="margin:16px 0 0">推薦點與疑慮點</h3>${kcPts(c,true)}
  ${c.review?'<p class="small mute" style="margin:10px 0 0">改好後，在下方「重點摘要」寫補問回覆並重新送審。</p>':judgeBox(c)+'<div class="row" style="margin-top:12px"><span class="sp"></span><button class="p" data-a="sendmgr">確認送出給主管</button></div>'}`:'<p class="mute" style="margin:6px 0 0">上面的題目填好後，圖卡會出現在這裡。</p>'}</section>`}
function kcRefresh(c){const p=document.getElementById('kcp');if(p&&p.dataset.kid===c.id&&!p.contains(document.activeElement))p.outerHTML=kcPanel(c)}
/* AI：依回答、逐字稿、履歷整理圖卡。只補沒有人改過的欄位；only='pc' 只重想推薦點與疑慮點 */
const kcTr={};
/* 電訪紀錄：逐字稿太長就分段給 AI，再依主題合併。存在 c.call.rec */
const recOf=c=>c.call?.rec&&c.call.rec.items?.length?c.call.rec:null;
function recCut(t){const out=[];let s='';for(let l of t.split('\n')){while(l.length>8000){if(s){out.push(s);s=''}out.push(l.slice(0,8000));l=l.slice(8000)}if(s.length+l.length>8000){out.push(s);s=''}s+=(s?'\n':'')+l}if(s.trim())out.push(s);return out.filter(x=>x.trim().length>=20)}
async function recRun(id){const c=byId(id),t=String(c?.call?.tr||kcTr[id]||'').split(c?.name||'\n\n').join('對方');if(!c||t.trim().length<20)return;const P=recCut(t),out=[];
  for(let i=0;i<P.length;i+=3)out.push(...await Promise.all(P.slice(i,i+3).map(x=>aiCall('/api/ai/record',{transcript:x}))));
  const k=byId(id),items=out.flatMap(r=>r.items||[]);if(!k)return;if(!items.length)throw new Error('逐字稿整理不出電訪紀錄');k.call.rec={at:Date.now(),items};log(k,`AI 整理電訪紀錄（${items.length} 條）`,'AI');save()}
function recView(c){const r=recOf(c);if(!r)return '';const K=[...new Set(r.items.map(x=>x.k))];
  return `<div class="recv"><div class="row"><b>電訪紀錄</b>${AI_TAG}<span class="small mute">依逐字稿整理，灰字是對方原話</span></div>${K.map(k=>`<h4>${esc(k)}</h4><ul>${r.items.filter(x=>x.k===k).map(x=>`<li>${esc(x.t)}${x.s?`<span class="small mute">「${esc(x.s)}」</span>`:''}</li>`).join('')}</ul>`).join('')}</div>`}
async function kcAI(id,o={}){const c=byId(id);if(!c)return;const un=t=>String(t||'').split(c.name).join(''),A=c.call?.answers||{},rec=recOf(c);
  const answers=script(c).map(q=>({key:q.ai?q.q:q.key,text:un(A[q.id]?.text),pick:A[q.id]?.pick||''})).filter(x=>x.text||x.pick),d=kcOf(c);
  /* 圖卡只依電訪得出：AI 整理的電訪紀錄＋電訪人員填的回答 */
  const src=(rec?rec.items.map(x=>({k:x.k,t:x.t,s:x.s})):[]).concat(answers.length?answers.map(x=>({k:x.key,t:[x.pick,x.text].filter(Boolean).join('｜')})):rec?[]:(c.summary?.points||[]).map(x=>({k:'電訪重點',t:x}))).slice(0,120);
  if(!src.length)throw new Error('還沒有電訪回答或逐字稿');
  const r=await aiCall('/api/ai/card',{std:rb().pt,facts:src.map(x=>({k:x.k,t:un(x.t)})),...(o.only==='pc'?{card:KC_CRIT.map(([k,t])=>({項目:t,判斷:KC_M[d.m[k]][0],內容:un(d.v[k])}))}:{})});
  const k=byId(id);if(!k)return;const q=k.kc||(k.kc={}),ed=q.ed||(q.ed={});
  if(o.only!=='pc'){q.v={...q.v};q.m={...q.m};KC_CRIT.concat(KC_INFO).forEach(([x])=>{if(!ed[x]&&r.v[x])q.v[x]=r.v[x];if(!ed['m_'+x]&&r.m[x]&&(r.v[x]||!d.v[x]))q.m[x]=r.m[x]})}
  if(o.only!=='pc'&&r.r)q.r=Object.fromEntries(Object.entries(r.r).map(([x,L])=>[x,L.map(i=>src[i]).filter(Boolean).map(y=>({t:y.t,s:y.s||''}))]));
  for(const x of ['pros','cons'])if((o.force||!ed[x])&&r[x].length){q[x]=r[x];delete ed[x]}
  q.aiAt=Date.now();log(k,o.only==='pc'?'AI 重新整理推薦點與疑慮點':'AI 整理制式化圖卡','AI');save()}
/* 改了某題回答：由那題帶出的圖卡欄位改回跟著新的回答，人改過的欄位不動 */
const KC_Q={q2:['exp','mode'],q3:['exp','mode'],q6:['field'],q7:['car'],q8:['drive'],q9:['shift'],q10:['diy'],q11:['area'],q12:['payNow','payBase'],q13:['payWant','payBase'],q14:['start'],q19:['talk']};
function kcDrop(c,id){const k=c.kc;if(!k)return;for(const x of KC_Q[id]||[]){if(k.v&&!k.ed?.[x])delete k.v[x];if(k.r)delete k.r[x];if(k.m&&!k.ed?.['m_'+x])delete k.m[x]}}
document.addEventListener('change',e=>{const t=e.target,k=t.dataset.kc;
  if(!k){if(t.dataset.ans||t.dataset.pick){const c=cur();if(c){kcDrop(c,t.dataset.ans||t.dataset.pick);setTimeout(()=>kcRefresh(c),0)}}return}
  const c=byId(t.dataset.kid);if(!c||!kcCan(c))return;
  if(k==='phone'){c.phone=t.value.trim();save();return}
  const q=c.kc||(c.kc={});(q.ed||(q.ed={}))[k]=1;q.by=me.name;q.at=Date.now();
  if(k.startsWith('m_')){q.m={...q.m,[k.slice(2)]:t.value};t.className='j-'+t.value}else if(k==='pros'||k==='cons')q[k]=t.value.split('\n').map(x=>x.trim()).filter(Boolean);else if(k==='memo')q.memo=t.value;else q.v={...q.v,[k]:t.value.trim()};
  if(isMgr()){const s='主管修改圖卡：'+KC_NAME[k.replace(/^m_/,'')];if(c.timeline[0]?.text!==s)log(c,s)}save()});
/* 電訪逐題回答 */
/* 電訪紀錄：逐題回答直接攤開；有存逐字稿的可以展開看全文 */
const qaAll=c=>{const L=script(c).filter(q=>pcAns(c,q.id)),t=c.call?.tr,rec=recOf(c),busy=aiBusy.has('kc'+c.id),qa=(L.length?`<dl class="qal">${L.map(q=>`<div><dt>${q.ai?AI_TAG+' ':''}${esc(q.ai?q.q:q.key)}</dt><dd>${esc(pcAns(c,q.id))}</dd></div>`).join('')}</dl>`:'<p class="mute" style="margin:12px 0 0">沒有逐題回答。</p>');
  return (rec?recView(c)+`<details class="zd"><summary><b>逐題回答</b></summary>${qa}</details>`:`${t&&aiInfo.ok?`<p style="margin:12px 0 0"><button class="s" data-a="recai" data-id="${c.id}" ${busy?'disabled':''}>${busy?'AI 整理中…':'AI 整理電訪紀錄'}</button></p>`:''}${qa}`)+(t?`<details class="zd"><summary><b>逐字稿全文</b></summary><div class="rst">${esc(t)}</div></details>`:'')};
/* 主管看的三區 */
function resZone(c){return `<div class="row" style="gap:8px;margin-top:8px">${resumeLink(c)}</div>${resFile(c)}${c.resumeText?`<div class="rst" tabindex="0">${esc(c.resumeText)}</div>`:`<p class="mute small" style="margin:10px 0 0">${resHas(c)?'沒有存履歷文字，請下載上面的檔案。':'還沒有抓到履歷。在 104 打開他的履歷頁按書籤，就會自動存進來。'}</p>`}${chatOnly(c)}<details class="zd"><summary><b>AI 履歷預審</b>${scrOf(c)?.score==null?'':`（${scrOf(c).score} 分）`}</summary>${screenCard(c)}</details>`}
function rvZones(c){const r=c.review,s=c.summary||{},g=grade(c),mg=isMgr(),ed=mg&&view.kcEd===c.id,st={pending:['待審核','a'],pass:['已通過','gr'],fail:['不通過','r'],followup:['補問中','o']}[r.state];
  return `<section class="card rvh"><div class="row"><span class="gb g${g}" title="評級 ${g}">${g}</span><h1>${esc(c.name)}</h1><span class="pill ${st[1]}">${st[0]}</span>${askTag(c)}${r.state==='pending'?`<span class="nw">${light(c)} <span class="small mute">${waitTxt(c)}</span></span>${escTxt(c)}`:''}<span class="small mute">${esc(c.jobType)}｜負責 ${esc(UN(c.owner))}｜目前 ${SL[c.stage]}</span></div>
   <div class="locrow"><b class="small">工作地區／門市</b>${geoSel(locOf(c).sure?locOf(c).county:'',locOf(c).sure?locOf(c).store:'',{cid:c.id,id:'f-geo'})}<span class="small mute">${locOf(c).sure?'已確認':'還沒確認，請選縣市'}</span></div>
   <div class="row small" style="margin-top:8px"><span>匹配度 <b>${fitOf(c)}</b></span>${fitNote(c)}<span class="pill ${recCls(s.rec)}">初判：${esc(s.rec||'待確認')}</span><span>${esc(s.comment||'')}</span></div>${fitWhy(c)}
   ${r.ask&&r.reply?`<p class="small" style="margin:8px 0 0"><span class="mute">先前補問：</span>${esc(r.ask)}<br><span class="mute">實習生回覆：</span>${esc(r.reply)}</p>`:''}${r.state==='followup'?`<p class="small" style="margin:8px 0 0"><span class="mute">已退回補問：</span>${esc(r.ask)}</p>`:''}</section>
  <div class="zones"><section class="card z1"><h2><i>1</i>履歷</h2>${resZone(c)}</section><section class="card"><h2><i>2</i>電訪紀錄</h2>${audCard(c,true)}${qaAll(c)}</section><section class="card"><div class="row"><h2><i>3</i>制式化圖卡</h2><span class="sp"></span>${mg?`<button class="s" data-a="kced" data-id="${c.id}">${ed?'完成編輯':'編輯圖卡'}</button>`:''}</div>${kcBody(c,ed)}</section>
  <section class="card"><h2><i>4</i>推薦點與疑慮點</h2>${kcPts(c,mg)}${ivCard(c)?`<details class="zd"><summary><b>面試題建議</b></summary>${ivCard(c)}</details>`:''}</section></div>`}
const pdfBar=c=>`<section class="card"><div class="row"><b>兩份 PDF</b><span class="small mute">${c.resumeText||resHas(c)?'':'沒有履歷原檔也沒有文字，只能產生圖卡'}</span><span class="sp"></span>${resHas(c)||c.resumeText?`<button class="s" data-a="pdfres" data-id="${c.id}">下載履歷 PDF</button>`:''}<button class="s" data-a="pdfcard" data-id="${c.id}">下載完整圖卡 PDF</button></div></section>`;
function cardPage(){const k=byId(location.hash.slice(6));if(!k||!k.review)return shell('pending','<p class="mute">找不到這張圖卡。</p><p><a href="#pending">回待審核</a></p>');
  const p=k.review.state,back=p==='pending'?['pending','待審核']:p==='pass'?(k.stage==='interview'&&!k.interview?.at?['confirm','待確認']:['result','面談結果']):['review','已完成電訪'];
  return shell(back[0],`<p style="margin:0 0 8px"><a class="btn" href="#${back[0]}">← ${back[1]}</a></p><div class="stack">${rvZones(k)}${p==='pass'?pdfBar(k):''}</div>${p==='pending'?`<div class="dbtn"><button data-a="m-fail" data-id="${k.id}">不通過</button><button data-a="m-ask" data-id="${k.id}">補問</button><button class="p" data-a="m-pass" data-id="${k.id}">通過</button></div>`:`<section class="card" style="margin-top:14px"><div class="row"><b>${{pass:'已通過',fail:'不通過',followup:'已退回補問'}[p]||''}</b><span class="small mute">點錯了可以改回來，電訪、圖卡和你改過的內容都會留著。</span><span class="sp"></span>${k.offer?'<span class="small mute">已錄取，不能改回待審核</span>':`<button data-a="rvback" data-id="${k.id}">改回待審核</button>`}</div></section><p><a href="#cand-${k.id}">看完整進度與面談欄位</a></p>`}`)}
