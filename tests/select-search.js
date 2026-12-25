// 可打字搜尋的下拉選單（src/js/05c-select-search.js）：桌機與手機各測登入選人、列表篩選、彈窗內操作。
const {spawn}=require('child_process');const path=require('path');
const {chromium}=require('playwright');
const PORT=process.env.TEST_PORT2||'8792',URL='http://localhost:'+PORT+'/';
(async()=>{
  const srv=spawn('node',[path.join(__dirname,'../dev/mock-server.js')],{env:{...process.env,PORT},stdio:'ignore'});
  let bad=0;
  const run=async(b,phone)=>{
    const p=await (await b.newContext(phone?{viewport:{width:430,height:932},isMobile:true,hasTouch:true}:{viewport:{width:1300,height:900}})).newPage(),errs=[];
    p.setDefaultTimeout(10000);p.on('pageerror',e=>errs.push(e.message));
    const chk=(name,ok)=>{if(!ok)errs.push(name)},hit=s=>phone?p.tap(s):p.click(s),box='.ssp input';
    const text=s=>p.locator(s).evaluate(x=>x.options[x.selectedIndex].text.trim());
    // 登入：打名字找人，按 Enter 選取
    await p.goto(URL);await p.waitForSelector('#f-who');
    const who=(await p.locator('#f-who option[value="msg1@dev.local"]').innerText()).split('（')[0];
    await hit('#f-who');await p.fill(box,who);chk('登入篩選',await p.locator('.sso').count()===1);
    await p.press(box,'Enter');chk('登入選人',(await text('#f-who')).startsWith(who)&&!await p.locator('.ssp').count());
    await p.fill('#f-pw','ats2026');await p.click('[data-a=dologin]');
    await p.waitForFunction(()=>!document.querySelector('#f-pw')&&!!document.querySelector('main'));
    // 列表：選取後要觸發原本的篩選；找不到時有提示；Esc 收起
    await p.evaluate(()=>{location.hash='list'});await p.waitForSelector('main select:visible');
    const id=await p.locator('main select[id]:visible').first().getAttribute('id'),F='#'+id;
    await hit(F);const want=(await p.locator('.sso').nth(1).innerText()).trim();await p.fill(box,want);await hit('.sso >> nth=0');
    await p.waitForTimeout(200);chk('列表篩選',await text(F)===want);
    await hit(F);await p.fill(box,'zzz');chk('找不到的提示',await p.locator('.ssn').isVisible());
    await p.press(box,'Escape');chk('Esc 收起',!await p.locator('.ssp').count());
    // 彈窗：Esc、Enter 只作用在選單，不會關掉或送出彈窗
    const opened=()=>p.evaluate(()=>document.getElementById('dlg').open),D='#dlg select:visible >> nth=0';
    await p.locator('[data-a=newcand]:visible').first().click();await p.waitForSelector('#dlg[open]');
    await hit(D);await p.press(box,'Escape');chk('Esc 不關彈窗',await opened());
    await hit(D);const last=(await p.locator('.sso').last().innerText()).trim();await p.fill(box,last);await p.press(box,'Enter');
    chk('彈窗內選取',await text(D)===last&&await opened());
    if(errs.length)bad++;console.log((errs.length?'FAIL ':'PASS ')+'下拉選單打字搜尋'+(phone?'（手機）':'')+' '+errs.join('、'));
  };
  try{
    for(let i=0;i<50;i++){try{const r=await fetch(URL);if(r.ok)break}catch(e){}await new Promise(r=>setTimeout(r,200))}
    const b=await chromium.launch({args:['--no-sandbox']});
    await Promise.all([run(b,false),run(b,true)]);await b.close();
  }catch(e){bad++;console.log('FAIL 下拉選單打字搜尋 '+e.message)}finally{srv.kill()}
  process.exit(bad?1:0);
})();
