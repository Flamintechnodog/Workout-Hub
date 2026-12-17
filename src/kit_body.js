function unitSeg(where){return `<span class="seg" role="group" aria-label="Weight unit">${['kg','lb'].map(u=>`<button type="button" data-unit="${u}" data-where="${where}" aria-pressed="${S.unit===u}">${u}</button>`).join('')}</span>`}
function bodyTab(){
  const today=dkey(),tk=B.cre[today],st=streak();
  let days='';for(let i=13;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=dkey(d);days+=`<i class="${B.cre[k]?'on':''}${i===0?' today':''}" title="${esc(k)}"></i>`}
  let h=`<div class="sec">Creatine<small>Last 14 days</small></div><section class="card panel"><div class="row" style="justify-content:space-between"><div><div class="big">${st}</div><span class="mute" style="font-size:13px">day streak</span></div>${tk?`<button class="taken" data-act="cre">${IC.check} Taken ${esc(fmtClock(tk))}</button>`:`<button class="btn dark sm" data-act="cre">Mark taken today</button>`}</div><div class="days" aria-label="Creatine taken on ${Object.keys(B.cre).length} days">${days}</div><div class="tm"><label for="ctime" style="font-size:15px">Daily reminder time</label><input type="time" id="ctime" value="${esc(B.ctime)}"></div><p class="hint">A reminder shows on the Plan tab once this time passes. For a phone alert, set up the daily automation in the README</p></section>`;
  const ks=Object.keys(B.weights).sort();
  const latest=ks.length?B.weights[ks[ks.length-1]]:null;
  let chg='';
  if(ks.length>1){const lastD=dparse(ks[ks.length-1]);let base=null,bk=null;for(let j=ks.length-2;j>=0;j--){if((lastD-dparse(ks[j]))/864e5>=6){base=B.weights[ks[j]];bk=ks[j];break}}if(base==null){bk=ks[0];base=B.weights[bk]}const bv=conv(base.v,base.u,latest.u);const df=Math.round((latest.v-bv)*10)/10;chg=`${df>0?'+':''}${df} ${esc(latest.u)} vs ${esc(fmtShort(dparse(bk)))}`}
  h+=`<div class="sec">Body weight<small>${ks.length} entries</small></div><section class="card panel">`;
  if(latest)h+=`<div class="big">${esc(latest.v)}<small> ${esc(latest.u)}</small></div><span class="mute" style="font-size:13px">${chg||'First entry, '+esc(fmtShort(dparse(ks[0])))}</span>`;
  h+=`<form class="wform" id="wform"><div class="fld"><label for="wv"><span>Weight</span>${unitSeg('body')}</label><input id="wv" type="number" inputmode="decimal" step="0.1" min="0" placeholder="${latest?esc(conv(latest.v,latest.u,S.unit)):'0.0'}"></div><div class="fld"><label for="wd">Date</label><input id="wd" type="date" value="${today}" max="${today}"></div><button class="btn trim" type="submit">Save weight</button></form>`;
  if(ks.length>1)h+=`<div class="chart">${wchart(ks)}</div>`;
  if(ks.length)h+=`<ul class="wl">${ks.slice().reverse().slice(0,30).map(k=>`<li><span>${esc(fmtDate(dparse(k)))}</span><span><b>${esc(B.weights[k].v)}</b> ${esc(B.weights[k].u)}<button data-wdel="${esc(k)}" aria-label="Delete ${esc(k)}">Delete</button></span></li>`).join('')}</ul>`;
  return h+`</section>`;
}
function wchart(ks){
  const u=B.weights[ks[ks.length-1]].u;
  const pts=ks.slice(-90).map(k=>({t:dparse(k).getTime(),v:conv(+B.weights[k].v,B.weights[k].u,u)})),W2=340,H2=150,pl=36,pr=8,pt=8,pb=20;
  let lo=Math.min(...pts.map(p=>p.v)),hi=Math.max(...pts.map(p=>p.v));if(hi-lo<2){lo-=1;hi+=1}
  const t0=pts[0].t,t1=pts[pts.length-1].t||t0+1;
  const x=t=>pl+(W2-pl-pr)*((t-t0)/((t1-t0)||1)),y=v=>pt+(H2-pt-pb)*(1-(v-lo)/(hi-lo));
  const d=pts.map((p,i)=>(i?'L':'M')+x(p.t).toFixed(1)+' '+y(p.v).toFixed(1)).join(' ');
  const g=[lo,(lo+hi)/2,hi].map(v=>`<line x1="${pl}" x2="${W2-pr}" y1="${y(v)}" y2="${y(v)}" stroke="#E3E6EC"/><text x="${pl-6}" y="${y(v)+4}" text-anchor="end" font-size="11" fill="#5B6374">${Math.round(v*10)/10}</text>`).join('');
  const lp=pts[pts.length-1];
  return `<svg viewBox="0 0 ${W2} ${H2}" role="img" aria-label="Body weight over time, ${u}">${g}<path d="${d}" fill="none" stroke="#1F4FD6" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${x(lp.t)}" cy="${y(lp.v)}" r="4" fill="#1F4FD6" stroke="#F2C230" stroke-width="2"/><text x="${pl}" y="${H2-4}" font-size="11" fill="#5B6374">${esc(fmtShort(t0))}</text><text x="${W2-pr}" y="${H2-4}" text-anchor="end" font-size="11" fill="#5B6374">${esc(fmtShort(t1))}</text></svg>`;
}
