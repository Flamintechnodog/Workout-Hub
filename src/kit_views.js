function tabbar(){
  const T=[['plan','Plan','<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'],['hist','History','<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>'],['body','Body','<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>']];
  return `<nav class="tabbar" aria-label="Sections"><div>${T.map(([k,l,p])=>`<button data-tab="${k}" aria-pressed="${S.tab===k}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>${l}</button>`).join('')}</div></nav>`;
}
function home(){
  const c=S.cur,all=list();
  const wk=new Date();wk.setDate(wk.getDate()-((wk.getDay()+6)%7));
  const title={plan:'Workouts',hist:'History',body:'Body'}[S.tab];
  let h=`<div class="top">${DOG?`<img class="dog" src="${DOG}" alt="">`:''}<div><small>Week of ${esc(fmtShort(wk))}</small><h1>${title}</h1></div></div>`;
  if(S.tab==='plan'){
    const wc=weekCount();
    h+=`<div class="week"><div><b>${wc}</b><span>${wc===1?'workout':'workouts'} this week</span></div><div><b>${streak()}</b><span>day creatine streak</span></div></div><div class="stripe"></div>`;
    const tk=B.cre[dkey()];
    h+=`<div class="cre ${creDue()?'due':''}"><div><b>${creDue()?'Creatine not taken yet':'Creatine'}</b><small>Reminder ${esc(fmtClock(B.ctime))}</small></div>${tk?`<button class="taken" data-act="cre">${IC.check} Taken ${esc(fmtClock(tk))}</button>`:`<button class="btn dark sm" data-act="cre">Mark taken</button>`}</div>`;
    if(c){const w=byId[c.wid];h+=`<div class="resume"><div><b>${esc(w.name)}</b><br><small>In progress, ${Object.keys(c.log).length} sets logged</small></div><button class="btn sm" data-act="resume">Resume</button></div>`}
    for(const[g,label]of GROUPS){
      h+=`<div class="sec">${label}</div>`;
      for(const w of W.filter(w=>w.g===g)){
        const last=all.find(s=>s.wid===w.id);
        h+=`<button class="wrow ${g}" data-start="${w.id}"><span class="tile">${fig(w,0)}</span><span class="tx"><span class="kind">${g==='kb'?'Kettlebell':'Gym'}</span><b>${esc(w.name)}</b><small>${w.moves.length} moves \u00b7 ${esc(w.fmt)}</small></span><span class="ld">${last?esc(fmtShort(last.start)):'New'}</span></button>`;
      }
    }
  }else if(S.tab==='hist'){
    h+=`<div class="week"><div><b>${all.length}</b><span>workouts logged</span></div><div><b>${weekCount()}</b><span>this week</span></div></div><div class="stripe"></div>`;
    if(!all.length)h+=`<p class="empty">No workouts logged yet. Finish one and it shows up here.</p>`;
    for(const s of all){
      const w=byId[s.wid]||{name:s.name||'Workout',g:'kb'};
      const dn=(s.sets||[]).filter(x=>x.reps!=='');
      const mins=s.end?Math.round((s.end-s.start)/60000):0;
      const rows={};dn.forEach(x=>{(rows[x.move]=rows[x.move]||[]).push(x)});
      h+=`<details class="card hist ${w.g}"><summary><div><span class="kind">${w.g==='kb'?'Kettlebell':'Gym'}</span><h3>${esc(w.name)}</h3><small>${esc(fmtDate(s.start))} \u00b7 ${esc(fmtTime(s.start))} \u00b7 ${mins} min</small></div><span class="ct">${dn.length}<small>sets</small></span></summary><div class="body"><table>${Object.entries(rows).map(([m,xs])=>`<tr><td>${esc(m)}</td><td>${xs.map(setTxt).join(', ')}</td></tr>`).join('')||'<tr><td>No sets logged</td><td></td></tr>'}</table><button class="del" data-del="${esc(s.id)}">Delete workout</button></div></details>`;
    }
    h+=`<div class="sec">Backup</div><section class="card panel"><p class="hint" style="margin:0">Copies your workouts, body weight and creatine log. Paste it into Restore on another phone or app</p><div class="row" style="margin-top:12px;gap:8px"><button class="btn ghost sm" data-act="copy">Copy backup</button><button class="btn ghost sm" data-act="restore">Restore</button></div><div id="rs" hidden style="margin-top:12px"><label for="rsx" class="hint" style="display:block;margin:0 0 8px">Paste a backup here</label><textarea id="rsx" rows="4"></textarea><button class="btn wide" data-act="restorego" style="margin-top:8px">Add these workouts</button></div><p class="hint" id="bmsg" aria-live="polite"></p></section>`;
  }else h+=bodyTab();
  h+=`<p class="note">Muscle groups are a general guide, not from the original videos. ${esc(syncMsg)}</p>`;
  $('#app').innerHTML=h+tabbar();
}
function setup(){
  const w=byId[S.setup.wid],p=S.setup,cd=CARDS?.[w.id]||{fmt:[],body:'',lead:''};
  let h=`<div class="${w.g}"><button class="back" data-act="home">${IC.back}All workouts</button>`;
  h+=`<div class="kicker"><b>${w.g==='kb'?'Kettlebell':'Gym'}</b><span>From @${esc(w.src)}</span></div><h1 class="title">${esc(w.name)}</h1>`;
  if(cd.fmt.length)h+=`<div class="fmt">${cd.fmt.map(([a,b])=>`<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('')}</div>`;
  if(cd.lead)h+=`<p class="lead">${esc(cd.lead)}</p>`;
  h+=`<div class="stripe"></div>`;
  if(cd.body)h+=`<div class="sec" style="margin-top:0">Muscles worked</div><section class="card panel"><div class="map" style="margin:0">${cd.body}${legend(w)}</div></section>`;
  h+=`<div class="sec">Today</div><section class="card panel" style="padding-block:8px">`;
  h+=fieldStep('rounds',w.mode==='sets'?'Sets each':'Rounds',p.rounds,1);
  if(w.work)h+=fieldStep('work','Work (sec)',p.work,5);
  h+=fieldStep('rest',w.mode==='sets'?'Rest per set (sec)':'Rest per move (sec)',p.rest,5);
  if(w.mode==='circuit')h+=fieldStep('roundRest','Rest per round (sec)',p.roundRest,15);
  if(w.restNote)h+=`<p class="hint" style="margin-bottom:8px">${esc(w.restNote)}. Change it above</p>`;
  h+=`</section><div class="sec">The moves<small>${w.moves.length}</small></div><div>`;
  w.moves.forEach((m,mi)=>{const c=card(w,mi);h+=`<div class="mv"><div class="tile">${c.svg}<span class="n">${String(mi+1).padStart(2,'0')}</span></div><div class="tx"><div class="hd"><h3>${esc(m[0])}</h3><span class="r">${esc(m[1].replace(' s','s'))}</span></div><p>${esc(c.tip)}</p>${chips(c)}</div></div>`});
  h+=`</div></div><div class="dock ${w.g}"><div><button class="btn wide trim" data-act="go">Start workout</button></div></div>`;
  $('#app').innerHTML=h;
}
function fieldStep(k,label,val,inc){
  return `<div class="field"><label for="f-${k}">${label}</label><div class="step"><button data-inc="${k}" data-by="-${inc}" aria-label="Less">\u2212</button><input id="f-${k}" data-k="${k}" type="number" inputmode="numeric" min="0" value="${val}"><button data-inc="${k}" data-by="${inc}" aria-label="More">+</button></div></div>`;
}
function run(){
  const c=S.cur,w=byId[c.wid],steps=stepsFor(c);c.i=Math.min(c.i,steps.length-1);
  const i=c.i,st=steps[i],m=w.moves[st.mi],cd=card(w,st.mi);
  c.open=c.open||[];
  const open=c.open.includes(st.mi);
  const key=st.mi+'-'+st.s,logged=c.log[key];
  const doneN=Object.keys(c.log).length;
  const last=lastFor(m[0],c.id);
  const lastSet=last&&(last.sets.find(x=>x.set===st.s)||last.sets[last.sets.length-1]);
  const here=Object.entries(c.log).filter(([k])=>k.startsWith(st.mi+'-')).map(([,v])=>v);
  const prevHere=here[here.length-1];
  const src=logged||prevHere||lastSet;
  const reps=src?src.reps:(timed(m[1])?'':firstNum(m[1]));
  const wt=src&&src.wt!==''?conv(+src.wt,src.unit||S.unit,S.unit):'';
  const unitWord=w.mode==='sets'?'Set':'Round';
  const tgt=timed(m[1])?`${esc(m[1].replace(' s','s'))} work`:`target ${esc(m[1])} reps`;
  const step=S.unit==='kg'?2.5:5;
  let h=`<div class="${w.g}"><div class="bar"><button class="back" data-act="home">${IC.back}${esc(w.name)}</button><span class="count">${doneN} of ${steps.length} sets</span></div>`;
  h+=`<div class="prog" aria-hidden="true"><i style="transform:scaleX(${(doneN/steps.length).toFixed(3)})"></i></div>`;
  h+=`<button class="exh" data-act="form" aria-expanded="${open}" aria-controls="form"><span class="tx"><span class="num">${String(st.mi+1).padStart(2,'0')}<small>/${String(w.moves.length).padStart(2,'0')}</small></span><h2>${esc(m[0])}</h2><span class="sub">${unitWord} ${st.s} of ${c.rounds} \u00b7 ${tgt}</span><span class="ftog">${open?'Hide form':'Show form'}${IC.down}</span></span>${open?'':`<span class="tile">${cd.svg}</span>`}</button>`;
  if(open)h+=`<div class="form" id="form"><div class="figbig">${cd.svg}</div><p class="tip">${esc(cd.tip)}</p>${chips(cd)}</div>`;
  if(c.work)h+=`<div class="card timer"><div><small>Work timer</small><b id="wt">${mmss(c.workEnd?(c.workEnd-Date.now())/1000:c.work)}</b></div><button class="btn" data-act="work">${c.workEnd?'Stop':'Start '+c.work+'s'}</button></div>`;
  h+=`<div class="inputs"><div class="card box"><label for="in-reps">Reps</label><div class="step"><button data-bump="in-reps" data-by="-1" aria-label="One fewer rep">\u2212</button><input id="in-reps" type="number" inputmode="numeric" min="0" value="${esc(reps)}" placeholder="0"><button data-bump="in-reps" data-by="1" aria-label="One more rep">+</button></div></div>`;
  h+=`<div class="card box"><label for="in-wt"><span>Weight</span>${unitSeg('run')}</label><div class="step"><button data-bump="in-wt" data-by="-${step}" aria-label="Less weight">\u2212</button><input id="in-wt" type="number" inputmode="decimal" min="0" step="0.5" value="${esc(wt)}" placeholder="0"><button data-bump="in-wt" data-by="${step}" aria-label="More weight">+</button></div></div></div>`;
  if(last)h+=`<p class="prev">Last time, ${esc(fmtShort(last.s.start))}: <b>${last.sets.map(setTxt).join(', ')}</b></p>`;
  h+=`<div class="nav"><button class="btn ghost" data-act="prev" ${i===0?'disabled':''} aria-label="Previous set">${IC.back}</button><button class="btn trim" data-act="log">${logged?'Update and next':(i===steps.length-1?'Log and finish':'Log set')}</button><button class="btn ghost" data-act="skip" ${i===steps.length-1?'disabled':''} aria-label="Skip to next set">${IC.next}</button></div>`;
  h+=`<ol class="steps">`;
  let prevS=0;
  steps.forEach((x,j)=>{
    const lg=c.log[x.mi+'-'+x.s];
    if(w.mode==='circuit'&&x.s!==prevS){h+=`<li class="rh">Round ${x.s}</li>`;prevS=x.s}
    if(w.mode==='sets'&&x.s===1)h+=`<li class="rh" style="font-size:18px">${esc(w.moves[x.mi][0])}</li>`;
    const label=w.mode==='sets'?`Set ${x.s}`:esc(w.moves[x.mi][0]);
    h+=`<li><button data-jump="${j}" aria-current="${j===i}"><span class="tile">${fig(w,x.mi)}</span><span class="nm">${label}</span><span class="rs${lg?' ok':''}">${lg?setTxt(lg)+' '+IC.check:'\u2013'}</span></button></li>`;
  });
  h+=`</ol><div style="margin-top:24px"><button class="btn ghost wide" data-act="finish">Finish workout</button></div></div>`;
  $('#app').innerHTML=h;
  if(c.workEnd||c.restEnd)startTick();
  drawRest();
}
function done(){
  const s=sessions[S.lastDone],w=byId[s.wid];
  const n=(s.sets||[]).filter(x=>x.reps!=='').length;
  const tot=(s.sets||[]).reduce((a,x)=>a+(+x.reps||0),0);
  $('#app').innerHTML=`<div class="${w.g} done"><div class="kicker"><b>${w.g==='kb'?'Kettlebell':'Gym'}</b></div><h1>${esc(w.name)} done</h1><div class="nums"><div><b>${n}</b><span>sets</span></div><div><b>${tot}</b><span>reps</span></div><div><b>${Math.max(1,Math.round((s.end-s.start)/60000))}</b><span>minutes</span></div></div><div class="stripe"></div><p class="note" style="margin:0">${esc(syncMsg)}</p><div class="row" style="margin-top:24px"><button class="btn trim" data-act="hist">See history</button><button class="btn ghost" data-act="home">Done</button></div></div>`;
}

