/* ---------- 電訪只有負責的人能改：其他實習生只能看（主管不受影響） ---------- */
/* 負責人＝電訪撥打人；之後有交班或接手，以接手的人為準；還沒預約的電訪看負責人 */
const callHr=c=>{const a=c.callAppt,h=c.handoff;return a?(h&&h.to===c.owner&&h.t>(a.t||0)?c.owner:a.hr):c.stage==='phone'?c.owner:''};
const ro=c=>{if(!c||!isHR())return false;const h=callHr(c);return !!h&&h!==me.id};
const roMsg=c=>`這是 ${UN(callHr(c))} 的電訪，你只能看`;
/* 履歷：還沒有原檔時誰都能補（訊息班用書籤帶入），人上傳的原檔只有負責人能換 */
const roRes=c=>!!c.resumeFile&&!c.resumeFile.auto;
const RO_A=new Set(['callres','setcb','clrcb','called','noans','savesum','toMgr','sendmgr','aifill','aisum','gensum','kcai','kcfill','recai','aiscreen','handoff','setlater','reject','delcand','offer','to-phone','to-onboard','done','setstart','laterback','rcset','rcdone','resdel','liveuse']);
/* 改約、改派、取消是訊息班的工作，訊息班仍可做 */
const RO_B=new Set(['editappt','rebook','apconfirm','apcancel','book']);
const roAct=(c,a)=>ro(c)&&(RO_A.has(a)||RO_B.has(a)&&!isMsg()||a==='resumeadd'&&!!c.resumeText);
const RO_F='[data-f],[data-fd],[data-pick],[data-ans],[data-judge],[data-ok],[data-doc],[data-kc],[data-gcid],[data-lpk],#f-status,#f-pts,#f-fit,#f-rec,#f-cmt,#f-todo,#f-reply,#f-start';
const roBar=c=>ro(c)?`<div class="banner" id="robar" style="margin-bottom:12px"><div class="row"><span><b>${esc(UN(callHr(c)))} 的電訪，你只能看。</b>要修改請由負責的人處理，或先接手。</span><span class="sp"></span>${!rvLocked(c)&&c.stage==='phone'?`<button class="s" data-a="takecall" data-id="${c.id}">改由我接手</button>`:''}</div></div>`:'';
/* 畫面畫好後，把別人的電訪欄位鎖住、收掉會改內容的按鈕 */
let roHash='';
function roApply(){roHash=location.hash;const c=cur();if(!ro(c))return;const r=document.querySelector('#app .det,#app .phr');if(!r)return;
  r.querySelectorAll(RO_F).forEach(x=>{if(x.tagName==='TEXTAREA')x.readOnly=true;else x.disabled=true;x.classList.add('rof')});
  r.querySelector('#f-tr')?.closest('.aibox')?.remove();r.querySelector('#f-cb')?.closest('section')?.remove();
  r.querySelectorAll('[data-aud]').forEach(x=>x.closest('label').remove());if(roRes(c))r.querySelectorAll('[data-res]').forEach(x=>x.closest('label').remove());
  r.querySelectorAll('[data-a]').forEach(x=>{if(roAct(c,x.dataset.a))x.remove()})}
/* 不只鎖畫面：寫入前再擋一次（例如畫面還沒更新就被改派） */
const roId=t=>{const d=t.dataset||{};return d.kid||d.gcid||d.lpk||d.aud||d.res};
const roOf=t=>{const id=roId(t);return id?byId(id):t.matches?.(RO_F)?cur():null};
for(const ev of ['change','input'])document.addEventListener(ev,e=>{if(!me)return;
  /* 換頁當下，上一個人的欄位才觸發 change：這時網址已是下一個人，不能寫進去 */
  if(location.hash!==roHash&&e.target.matches?.(RO_F)&&!roId(e.target)){e.stopImmediatePropagation();return}
  const c=roOf(e.target);if(!ro(c)||e.target.dataset.res&&!roRes(c))return;e.stopImmediatePropagation();if(e.target.type==='file')e.target.value='';toast(roMsg(c));if(ev==='change')render()},true);
function takeCall(id){const c=byId(id);if(!ro(c)||rvLocked(c))return;const a=c.callAppt,from=callHr(c);
  const x=a&&!a.done&&S.cands.find(o=>o!==c&&o.callAppt&&!o.callAppt.done&&o.callAppt.hr===me.id&&Math.abs(o.callAppt.at-a.at)<15*60e3);
  if(x)return toast(`你在 ${fmt(x.callAppt.at)} 已有電訪（${x.name}），請先錯開`);
  modal('接手電訪｜'+c.name,`<p style="margin:0">之後由你負責，${esc(UN(from))} 就只能看。會記在這個人的紀錄裡。</p>`,()=>{if(a&&!a.done){a.hr=me.id;a.auto=false}c.owner=me.id;c.handoff={from,to:me.id,note:'接手電訪',t:Date.now(),ack:true};log(c,`接手 ${UN(from)} 的電訪`);toast('已接手，可以修改了')},'接手')}
