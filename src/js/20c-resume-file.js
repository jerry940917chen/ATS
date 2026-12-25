/* ---------- 履歷原檔：104 下載的 PDF 或照片，存在 Supabase 私有空間 resume-files（規則見 resume.sql） ---------- */
const RES_B='resume-files',RES_MAX=20*1024*1024,RES_T={pdf:'application/pdf',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png'};
let resUpId='';
const resHas=c=>!!c.resumeFile?.path,resCan=()=>isHR()||isMgr();
const resErr=m=>/bucket not found|schema cache/i.test(m)?'資料庫還沒開履歷空間，請管理者在 Supabase 執行 resume.sql':/row-level security|not authorized|unauthorized/i.test(m)?'沒有權限，請確認已執行 resume.sql，或重新登入':/exceeded|too large|maximum/i.test(m)?'檔案超過大小上限':/mime/i.test(m)?'只能上傳 PDF、JPG、PNG':/not found/i.test(m)?'找不到檔案，可能已刪除':m;
function resFile(c){if(!resCan())return '';const f=c.resumeFile,busy=resUpId===c.id;
  return `<div class="audc resf"><div class="row"><b>履歷檔案</b><span class="sp"></span>${resHas(c)||c.resumeText?`<button class="p" data-a="pdfres" data-id="${c.id}">下載履歷</button>`:''}${resHas(c)?`<button class="s" data-a="resopen" data-id="${c.id}">開啟</button>`:''}<label class="btn fbtn ${busy?'off':''}">${busy?'上傳中…':resHas(c)||c.resumeText?'換成 104 原檔':'上傳履歷 PDF'}<input type="file" data-res="${c.id}" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" ${busy?'disabled':''}></label>${resHas(c)?`<button class="s" data-a="resdel" data-id="${c.id}">刪除</button>`:''}</div><p class="small mute" style="margin:6px 0 0">${resHas(c)?`${esc(f.name)}（${audSize(f.size)}）｜${f.auto?`約好電訪後自動存檔，${fmt(f.at)}，由 104 帶入的履歷內容產生`:`${esc(UN(f.by))} 於 ${fmt(f.at)} 上傳`}`:c.resumeText?'由 104 帶入的履歷內容產生。':(c.resume?'只有履歷連結，還沒抓到內容。請按「看履歷」打開 104，在履歷頁按一次書籤就會存檔。':'約好電訪時會自動存檔，這位還沒有抓到履歷。')+'也可以自己上傳 PDF、JPG、PNG，20 MB 以內。'}</p></div>`}
async function resRemove(p){if(!p||!sb)return;try{await sb.storage.from(RES_B).remove([p])}catch(e){console.warn('resume',e.message)}}
async function resUp(id,f){if(!f)return;if(resUpId)return toast('另一份履歷還在上傳，請稍候');const ext=(f.name.match(/\.([a-z0-9]+)$/i)||[])[1]?.toLowerCase();
  if(!RES_T[ext])return toast('只能上傳 PDF、JPG、PNG');if(f.size>RES_MAX)return toast(`檔案 ${audSize(f.size)}，超過 20 MB`);
  const h=new Uint8Array(await f.slice(0,1024).arrayBuffer()),sig=ext==='pdf'?new TextDecoder('latin1').decode(h).includes('%PDF-'):ext==='png'?h[0]===137&&h[1]===80:h[0]===255&&h[1]===216;if(!sig)return toast('這個檔案打不開，內容和副檔名不符，請重新下載');
  resUpId=id;render();
  try{const path=`${id}/${uid('r')}.${ext}`,{error}=await sb.storage.from(RES_B).upload(path,new File([f],'r.'+ext,{type:RES_T[ext]}),{contentType:RES_T[ext],cacheControl:'0'});if(error)throw error;
    const k=byId(id);if(!k){await resRemove(path);throw new Error('這位候選人已被刪除')}const old=k.resumeFile?.path;k.resumeFile={path,name:f.name,size:f.size,at:Date.now(),by:me.id};log(k,(old?'更換':'上傳')+'履歷原檔');save();toast('履歷原檔已上傳');resRemove(old)}
  catch(e){toast('履歷上傳失敗：'+resErr(e.message||String(e)))}finally{resUpId='';laterRender()}}
/* 約好電訪就把 104 帶入的履歷存成 PDF。人上傳的原檔不會被蓋掉；一次存一份，避免同時佔用 */
let resQ=Promise.resolve();
const resAutoOk=c=>!!(c?.callAppt&&c.resumeText&&!c.del&&(!c.resumeFile?.path||c.resumeFile.auto&&c.resumeFile.n!==c.resumeText.length));
const resAuto=id=>resQ=resQ.then(async()=>{const c=byId(id);if(!sb||!resAutoOk(c))return;const n=c.resumeText.length,b=await pdfResText(c),path=`${id}/${uid('r')}.pdf`;
  const {error}=await sb.storage.from(RES_B).upload(path,new File([b],'r.pdf',{type:'application/pdf'}),{contentType:'application/pdf',cacheControl:'0'});if(error)throw error;
  const k=byId(id);if(!k||!resAutoOk(k))return resRemove(path);const old=k.resumeFile?.path;k.resumeFile={path,name:pdfFile(k,'履歷'),size:b.size,at:Date.now(),by:me?.id,auto:true,n};log(k,'約好電訪，自動存下履歷檔案');save();resRemove(old);laterRender()}).catch(e=>console.warn('resume',e.message));
async function resBlob(c){const {data,error}=await sb.storage.from(RES_B).download(c.resumeFile.path);if(error)throw new Error(resErr(error.message||'讀取失敗'));return data}
/* 先開分頁再取檔，手機瀏覽器才不會擋 */
async function resOpen(c){const w=window.open('','_blank');try{const b=await resBlob(c),ext=c.resumeFile.path.split('.').pop(),u=URL.createObjectURL(new Blob([b],{type:RES_T[ext]||'application/pdf'}));if(w)w.location=u;else dlBlob(c.resumeFile.name,b);setTimeout(()=>URL.revokeObjectURL(u),6e4)}catch(e){w?.close();toast('打不開履歷：'+e.message)}}
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.res){const f=t.files[0];t.value='';resUp(t.dataset.res,f)}});
