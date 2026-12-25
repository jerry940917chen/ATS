/* 動作表（圖卡、PDF、三階段、找人、歷史人選庫）：由 29z-actions-dispatch.js 合併 */
ACT_PARTS.push(({b,a})=>{const k=b.dataset.id?byId(b.dataset.id):null;return {
   kced(){view.kcEd=view.kcEd===k.id?'':k.id;render()},
   kcai(){const go=force=>aiJob('kc'+k.id,async()=>{await kcAI(k.id,{only:'pc',force});toast('已重新整理推薦點與疑慮點')});
     if(k.kc?.ed?.pros||k.kc?.ed?.cons)modal('AI 重新思考','<p>會蓋掉你們改過的推薦點與疑慮點，備註和其他欄位不變。</p>',()=>{setTimeout(()=>go(true),0)},'重新思考');else go(false)},
   kcfill(){readAnswers(k);aiJob('kc'+k.id,async()=>{await kcAI(k.id);toast('圖卡已整理，請逐項確認')})},
   pdfres(){pdfDl(k.id,['res'])},
   pdfcard(){pdfDl(k.id,['card'])},
   resopen(){resOpen(k)},
   resdel(){modal('刪除履歷原檔',`<p>要刪除 ${esc(k.name)} 的履歷原檔嗎？刪除後無法復原，系統存的履歷文字會留著。</p>`,()=>{const p=k.resumeFile?.path;k.resumeFile=null;log(k,'刪除履歷原檔');resRemove(p)},'刪除')},
   cfmlater(){k.cfmAt=Date.now();log(k,'面談還沒安排，2 天後再提醒');save();render();toast('2 天後再提醒')},
   rstab(){view.rst=b.dataset.v;save();render()},
   ivyes(){modal('錄取 '+k.name,reasonBody(OFFER_R,`<label>預計報到日<input type="date" name="start" required value="${toLocalDate(Date.now()+7*D)}"></label>`),f=>{if(!f.start){toast('請選預計報到日');return false}k.offer={reason:f.reason,note:f.note,start:parseDate(f.start)};k.mg=Object.assign({},k.mg,{result:'錄取',start:k.offer.start});setStage(k,'offer');k.status='待報到';log(k,`錄取：${f.reason}${f.note?'｜'+f.note:''}，預計到職 ${fmtD(k.offer.start)}`);toast('已記錄錄取')},'確認錄取')},
   ivno(){const had=!!k.interview?.at;modal((had?'不錄取 ':'不安排面談 ')+k.name,`<label>原因<select name="why">${opts(had?NG_R.concat(HR_DECL):HR_DECL.concat(NG_R),'','（請選擇）')}</select></label><label>備註<textarea name="note" placeholder="選填"></textarea></label><p class="small mute" style="margin:0">會移到歷史人選庫，之後可以再找回來。</p>`,f=>{if(!f.why){toast('請選原因');return false}const theirs=HR_DECL.includes(f.why)&&f.why!=='其他';k.prevStage='interview';k.rejAt=Date.now();k.reject={reason:theirs?'候選人婉拒':had?'面試未通過':'其他',note:f.note,cat:'',hrCat:f.why};if(had)k.mg=Object.assign({},k.mg,{result:'不錄取'});setStage(k,'reject');k.status='已結案';log(k,`${had?'面談結果不錄取':'不安排面談'}，移到歷史人選庫：${f.why}${f.note?'｜'+f.note:''}`);toast('已移到歷史人選庫')},'確定')},
   ivmove(){modal('改期／沒到｜'+k.name,`<label>新的面談時間（還沒約好就留空，會回到「待確認」）<input type="datetime-local" name="t" step="1800"></label><label>原因<input name="why" placeholder="例：對方臨時有事、沒有出現"></label>`,f=>{const st=k.interview?.store||'';if(f.t){if(sched(k,+new Date(f.t),st)===false)return false;if(f.why)log(k,'改期原因：'+f.why)}else{k.interview={at:0,store:st};k.cfmAt=Date.now();k.slotOffer='';k.status='待排面試';log(k,'面談沒有完成，回到待確認'+(f.why?'：'+f.why:''))}toast('已更新')},'儲存')},
   fdq(){view.fq=b.dataset.v;view.fmax=30;save();render()},
   fdclr(){view.fq=view.fst=view.ftag=view.fany=view.lc=view.ls='';save();render()},
   fdmore(){view.fmax=(view.fmax||30)+30;const r=document.getElementById('fres');if(r)r.innerHTML=findRes()},
   hctab(){view.hc=b.dataset.v;view.hmax=40;save();render()},
   histmore(){view.hmax=(view.hmax||40)+40;render()},
   histclr(){view.hq=view.ftag=view.lc=view.ls='';save();render()},
   histback(){modal('重新聯絡｜'+k.name,`<p>會回到「邀約」階段重新開始${isHR()?'，由你負責':''}。先前的電訪、圖卡與審核結果會收在這個人的「前次紀錄」。</p>`,()=>{histBack(k);toast('已回到邀約階段，可以重新聯絡')},'重新聯絡')},
   rgall(){view.rgSel='';render()},
}});
