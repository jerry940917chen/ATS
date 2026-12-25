/* ---------- calendar ---------- */
function calendar(){const today=dayStart(Date.now());const wd=(new Date(today).getDay()+6)%7;const mon=today-wd*D+weekOff*7*D;const days=[...Array(7)].map((_,i)=>mon+i*D);const hours=[...Array(10)].map((_,i)=>10+i);
  const ev=S.cands.filter(c=>c.interview?.at&&c.stage!=='reject');const wk='一二三四五六日';
  const cell=(d,h)=>ev.filter(c=>{const t=c.interview.at;return t>=d+h*H&&t<d+(h+1)*H}).map(c=>`<a class="ev ${c.stage==='interview'?'':'x'}" href="#cand-${c.id}">${fmt(c.interview.at).slice(6)} ${esc(c.name)}${c.interview.store?'｜'+esc(c.interview.store):''}</a>`).join('');
  const out=ev.filter(c=>{const t=c.interview.at;const hh=new Date(t).getHours();return t>=mon&&t<mon+7*D&&(hh<10||hh>=20)});
  const wait=S.cands.filter(c=>c.stage==='interview'&&!c.interview?.at);
  return shell('calendar',`<div class="hdr"><h1>面試行事曆｜${STORE}</h1><span class="sp"></span><span class="seg"><button data-a="wk" data-v="-1">← 上週</button><button data-a="wk" data-v="0">本週</button><button data-a="wk" data-v="1">下週 →</button></span></div>
  <p class="small mute">${fmtD(mon)} – ${fmtD(mon+6*D)}</p>
  ${wait.length?`<p class="banner">還有 ${wait.length} 位已通過、還沒排面談。<a href="#confirm">到「待確認」安排</a></p>`:''}
  ${weekGrid(mon,hours,cell,today,null,d=>ev.filter(c=>dayStart(c.interview.at)===d).length)}
  ${out.length?`<p class="small">營業時段外：${out.map(c=>`<a href="#cand-${c.id}">${esc(c.name)} ${fmt(c.interview.at)}</a>`).join('、')}</p>`:''}`)}

