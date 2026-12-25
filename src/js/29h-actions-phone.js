/* 動作表（電訪頁流程）：由 29z-actions-dispatch.js 合併 */
ACT_PARTS.push(({b,c})=>({
   rcai(){const id=b.dataset.id;if(c)readAnswers(c);const p=rcRun(id);render();p.then(()=>toast('圖卡已依履歷整理')).catch(e=>toast('AI 失敗：'+e.message)).finally(render)},
   refok(){const q=b.dataset.q,t=document.querySelector(`[data-ans="${q}"]`);if(!c||!t)return;readAnswers(c);c.call.answers[q]={text:t.value,pick:c.call.answers[q]?.pick||''};kcDrop(c,q);save();render()},
   answas(){const a=c?.call.answers[b.dataset.q];if(!a||a.was==null)return;readAnswers(c);a.text=a.was;delete a.was;delete a.conf;kcDrop(c,b.dataset.q);save();render()},
}));
