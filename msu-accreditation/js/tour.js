(()=>{
'use strict';

if(document.documentElement.classList.contains('ct-scene'))return;
const byId=id=>document.getElementById(id);
const chapters=['University overview','Assigning the request','Lecturer submission','Review and approval','Updated results','Forecast and reporting'];
const labels={registrar:'Registrar',focal:'Faculty Focal',lecturer:'Lecturer',approver:'Dean / QA Approver',intelligence:'CLEAR AI',report:'Reports'};
const row='[data-row="mba:loop"]';
const steps=[
 [0,'registrar',0,'.cs-metrics','How much work is complete?','Across five exercises, teams have submitted 42 of 50 requirements. Reviewers have approved 30. The difference tells the Registrar how much work is still in review.'],
 [0,'registrar',0,'[data-jump="mba"]','Compare faculty progress','The MBA team has submitted 20 of 24 items. Only 15 have been approved. This row links the Registrar to the people and evidence behind those figures.'],
 [0,'registrar',0,'.cs-stat.cs-red','Find overdue work','Five requirements have passed their deadlines. The Registrar can open this count to see where follow-up is needed.'],
 [0,'registrar',0,'.cs-darkpane','Check the MBA evidence file','The MBA has 15 approved items out of 24. That puts evidence readiness at 63%. Nine items still need attention.'],
 [0,'registrar',0,'.cs-spotbody','Choose one gap to follow','MBA students scored 78% in Analytical Decision-Making against an 80% target. The faculty needs to document how it will help students improve.'],
 [1,'focal',0,row,'The request reaches the faculty','Dr Farah Aziz sees an unassigned Standard 5 requirement on her faculty checklist. She can track each contributor, deadline and review decision here.'],
 [1,'focal',0,'.cs-fields','Choose the lecturer and deadline','Dr Farah assigns the case to Dr Aina Rahman and sets a submission date ahead of the programme review.',{drawer:true}],
 [1,'focal',0,'#note','Explain what the lecturer needs to provide','The request calls for the assessment result, an improvement plan and a date to check progress. Next sends this request to the lecturer.',{drawer:true}],
 [2,'lecturer',1,row,'A task arrives for Dr Aina','The lecturer sees the new assignment alongside her other tasks. She can see what is due and when, without searching a faculty-wide checklist.'],
 [2,'lecturer',1,'.cs-request','Read the faculty’s instructions','The original request stays with the evidence. Dr Aina can check exactly what the reviewer expects before she submits.',{drawer:true}],
 [2,'lecturer',1,'#note','Document the improvement plan','Dr Aina records the 78% result, proposes a worked case with feedback, and schedules a reassessment. CLEAR has filled in this example for you.',{drawer:true,fill:true}],
 [2,'lecturer',1,'.cs-upload','A document is missing','The summary is ready, but the action plan is missing. We’ll submit this first version without the file so you can see how the faculty handles a correction.',{drawer:true,fill:true}],
 [3,'focal',2,'.cs-sub','Review the first submission','The summary reached Dr Farah. CLEAR flags the missing attachment and blocks verification. The evidence count stays at 15 approved items.',{drawer:true}],
 [3,'focal',2,'#note','Return it with a clear request','Dr Farah asks for the improvement plan and reassessment date. Her comment travels back with the original submission.',{drawer:true}],
 [3,'lecturer',3,'.cs-alert','See what needs correcting','Dr Aina can read the reviewer’s comment and reuse her summary. She only needs to add the supporting document.',{drawer:true}],
 [3,'lecturer',3,'.cs-upload','Attach the plan and resubmit','The sample plan is now attached. The revised submission becomes version 2, while the first version remains available for review.',{drawer:true,fill:true,attach:true}],
 [3,'focal',4,'.cs-sub','Verify the corrected evidence','Dr Farah checks the revised summary and supporting plan. She verifies the record and forwards it to the authorised approver.',{drawer:true}],
 [3,'approver',5,'[data-act="do:approve"]','Make the approval decision','Prof Sara Lim can review both versions, return the evidence again or approve it. Next records the approval and returns to the Registrar.',{drawer:true}],
 [4,'registrar',6,'.cs-darkpane','One more item is approved','The MBA evidence file now has 16 approved items and eight outstanding. Learning attainment stays at 78% until the next assessment.',{compare:['63%','67%','MBA evidence readiness']}],
 [4,'registrar',6,'.cs-stat.cs-green','See the university total change','The Registrar now sees 31 of 50 items approved across the five exercises. The approval also appears in the activity history.',{compare:['60%','62%','University approval rate']}],
 [5,'intelligence',6,'forecast','Will the team meet the target?','In this illustrative forecast, the current pace leads to 78% readiness by the review date. The target is 90%, leaving a 12-point gap.'],
 [5,'intelligence',6,'scenario','Test a recovery plan','The simulator starts at the 78% forecast. Management can test how different actions might affect readiness without changing any approved records.'],
 [5,'intelligence',6,'recovery','Which actions close the gap?','Complete two missing items, secure three approvals and update three records. In this example, those actions bring projected readiness to 90%.',{compare:['78%','90%','Simulated forecast']}],
 [5,'report',6,'report','Prepare a management brief','The Registrar selects the Management Executive Brief to bring together faculty data, evidence gaps and recommended actions. Next generates the report.'],
 [5,'report',6,'brief','Take the results into the meeting','The brief shows 67% MBA evidence readiness and eight outstanding items. The 90% scenario is a forecast. The report uses the actual approvals from this demonstration.']
].map(([chapter,role,stage,target,title,body,opts={}])=>({chapter,role,stage,target,title,body,...opts}));
const paths={
 play:'M6 4v16l14-8z',pause:'M8 5v14M16 5v14',restart:'M3 4v6h6M4 9a9 9 0 1 1 1 9',
 full:'M9 3H3v6m12-6h6v6M9 21H3v-6m12 6h6v-6',small:'M3 9h6V3m12 6h-6V3M3 15h6v6m12-6h-6v6',close:'M5 5l14 14M5 19 19 5',back:'M20 12H4m7-7-7 7 7 7',next:'M4 12h16m-7-7 7 7-7 7',down:'m6 9 6 6 6-6',check:'m4 12 5 5L20 6',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 building:'M2 8 12 2l10 6H2zm3 4v6m5-6v6m4-6v6m5-6v6M2 22h20',
 assign:'M8 4H5v17h14V4h-3M8 2h8v5H8zM8 12h8m-8 4h5',
 seal:'m12 2 8 3v7q0 6-8 10-8-4-8-10V5zM8.5 11l2.5 2.5 5-5',cursor:'m4 3 6 17 3-7 7-3L4 3zm9 10 7 7',
 lines:'M4 5h16M4 12h16M4 19h16',spark:'M10 3q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9Zm9-2v6m-3-3h6'
};
const icon=(name,n=17)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const pad=n=>String(n).padStart(2,'0');
const button=(a,label,ic='',cls='',after=false)=>`<button type="button" data-ct="${a}" class="ct-btn ${cls}">${ic&&!after?icon(ic):''}<span>${label}</span>${ic&&after?icon(ic):''}</button>`;
const control=(a,label,ic,cls='')=>`<button data-ct="${a}" type="button" class="ct-tool ${cls}" aria-label="${label}" title="${label}">${icon(ic,17)}<span>${label}</span></button>`;
const firstKey='msu-clear-intro-v2';
const host=document.createElement('div');
host.id='ct-host';host.hidden=true;host.setAttribute('role','dialog');host.setAttribute('aria-modal','true');
document.body.appendChild(host);
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let frames={},current=-1,run=0,returnFocus=null,mode='off',entryScroll=0,pending=false,selectedFrame=null,selectedTarget=null,overlay='',ownsFull=false,resizeFrame=0;
const active=()=>!host.hidden;
function openShell(title){
 if(!active()){
  returnFocus=document.activeElement;entryScroll=window.scrollY;
  if(byId('drawer')?.open)byId('drawer').close();
  byId('clearApp').inert=true;host.hidden=false;
  document.documentElement.classList.add('ct-locked');
 }
 host.setAttribute('aria-label',title);
}
function releaseFrames(){
 run++;pending=false;selectedTarget=null;selectedFrame=null;frames={};overlay='';delete window.ClearTourState;
 cancelAnimationFrame(resizeFrame);host.replaceChildren();
}
function clearRoute(){
 if(['#demo','#presentation','#practice'].includes(location.hash))history.replaceState(null,'',location.pathname+location.search);
}
function stopFull(){
 if(ownsFull&&document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(()=>{});
 else if(ownsFull&&document.webkitFullscreenElement)document.webkitExitFullscreen?.();
 ownsFull=false;
}
function exit(){
 stopFull();clearRoute();releaseFrames();mode='off';host.hidden=true;
 byId('clearApp').inert=false;document.documentElement.classList.remove('ct-locked');
 window.scrollTo(0,entryScroll);
 const el=returnFocus?.isConnected&&returnFocus!==document.body?returnFocus:document.querySelector('.cs-guide-toggle');
 el?.focus({preventScroll:true});
}
function practice(){
 exit();window.ClearHandsOn();
}
function seen(){try{localStorage.setItem(firstKey,'1')}catch{}}
function welcome(){
 openShell('Welcome to MSU CLEAR');releaseFrames();mode='welcome';seen();
 host.innerHTML=`<div class="ct-veil"><section class="ct-box ct-intro">
 <div class="ct-welcome-bar"><div class="ct-mark">MSU <b>CLEAR</b></div><span class="ct-dot">Interactive demo</span>${control('exit','Close','close','ct-square')}</div>
 <div class="ct-intro-body"><h1>Welcome to MSU CLEAR</h1>
 <p>Follow one accreditation request from the Registrar’s desk to a lecturer and back. See how a missing document is corrected, approved and reflected in the university dashboard.</p>
 <div class="ct-route">${[['building','Registrar'],['assign','Faculty Focal'],['book','Lecturer'],['seal','Approver']].map(([i,r])=>`<div><span>${icon(i,24)}</span><strong>${r}</strong></div>`).join('')}</div>
 <div class="ct-choices">${button('start','Start guided presentation','play','ct-red')}${button('practice','Hands-on simulation','cursor','ct-light')}</div>
 <div class="ct-time">25 steps &nbsp;·&nbsp; About 5 minutes &nbsp;·&nbsp; Sample data</div>
 </div><div class="ct-bottom">${button('exit','Go directly to dashboard','next','ct-text',true)}</div>
 </section></div>`;
 focusAction('start');
}
function focusAction(a){(overlay?byId('ct-panel'):host)?.querySelector(`[data-ct="${a}"]`)?.focus({preventScroll:true})}
function setPanel(html,name,primary){
 const panel=byId('ct-panel');panel.hidden=false;panel.innerHTML=`<section class="ct-box ct-panelbox" aria-label="${name}">${html}</section>`;
 byId('ct-player').inert=true;overlay=name;focusAction(primary);
}
function closePanel(){
 const panel=byId('ct-panel');if(!panel)return;
 panel.hidden=true;panel.replaceChildren();byId('ct-player').inert=false;overlay='';
 requestLayout();focusAction('next');
}
function pause(){
 setPanel(`<div class="ct-minihead">Presentation paused</div><h2>${steps[current].title}</h2><p>Step ${current+1} of ${steps.length} · ${chapters[steps[current].chapter]}</p>
 <div class="ct-stack">${button('resume','Resume presentation','play','ct-red')}${button('restart','Restart from the beginning','restart','ct-light')}${button('exit','Exit to dashboard','','ct-text')}</div>`,'Paused','resume');
}
function chaptersMenu(){
 setPanel(`<div class="ct-line"><h2>Jump to a chapter</h2>${control('resume','Close','close','ct-square')}</div>
 <div class="ct-chapters">${chapters.map((name,i)=>`<button type="button" class="${i===steps[current].chapter?'ct-active':''}" data-ct="chapter-${i}"><span>${pad(i+1)}</span>${name}${icon('next',16)}</button>`).join('')}</div>`,'Chapters','chapter-'+steps[current].chapter);
}
function finish(){
 setPanel(`<div class="ct-minihead">Presentation complete</div><h2>One request, four roles</h2>
 <p>The faculty corrected a missing attachment. Approval moved MBA evidence readiness from 63% to 67%, with eight items left to address.</p>
 <div class="ct-wrapup"><span>University approvals<b>31 of 50</b></span><span>MBA approvals<b>16 of 24</b></span></div>
 <p>Your hands-on workspace is unchanged.</p>
 <div class="ct-stack">${button('practice','Try the hands-on simulation','cursor','ct-red')}${button('restart','Replay presentation','restart','ct-light')}${button('exit','Return to dashboard','next','ct-text',true)}</div>`,'Presentation complete','exit');
}


function start(i=0){
 openShell('MSU CLEAR guided presentation');seen();releaseFrames();mode='play';current=-1;
 host.innerHTML=`<div id="ct-player">
 <header class="ct-bar"><div class="ct-mark">MSU <b>CLEAR</b></div><div class="ct-break"></div>
 <button type="button" id="ct-jump" data-ct="chapters" aria-label="Choose a chapter"><span id="ct-count"></span><strong id="ct-chapter"></strong>${icon('down',15)}</button>
 <div class="ct-tools">${control('pause','Pause','pause')}${control('restart','Restart','restart')}${control('full','Full screen','full')}${control('exit','Exit','close','ct-leave')}</div>
 <div class="ct-meter"><div id="ct-fill"></div></div></header>
 <div id="ct-stage">
 <div id="ct-frames" aria-hidden="true" inert></div>
 <div id="ct-mask" hidden></div>
 <section id="ct-card" role="group" aria-label="Current step" hidden></section>
 <div id="ct-loading" role="status"><span class="ct-spinner"></span> Opening the presentation…</div>
 </div></div><div id="ct-panel" class="ct-veil" hidden></div>`;
 syncFull();show(i);
}
function ensureFrame(name){
 if(frames[name])return frames[name];
 const url={desk:'index.html',ai:'ai-assistant.html',report:'reports.html'}[name];
 const el=document.createElement('iframe');
 el.className='ct-frame';el.setAttribute('title','MSU CLEAR presentation · '+name);el.tabIndex=-1;
 const promise=new Promise((resolve,reject)=>{
  const fail=()=>reject(new Error('Unable to load the '+name+' view.'));
  const timer=setTimeout(fail,25000);
  el.addEventListener('load',()=>{
    clearTimeout(timer);
    try{
      const app=el.contentWindow;
      if(name==='desk'?!app.ClearReplay:!app.ClearChapter)return fail();
      resolve(el);
    }catch{fail()}
  },{once:true});
  el.addEventListener('error',()=>{clearTimeout(timer);fail()},{once:true});
 });
 frames[name]=promise;
 el.src=url+'?present=1';
 byId('ct-frames').appendChild(el);
 return promise;
}
const tick=()=>new Promise(resolve=>requestAnimationFrame(resolve));
function renderCard(s){
 const card=byId('ct-card'),last=current===steps.length-1;
 byId('ct-count').textContent=`${pad(s.chapter+1)} / ${pad(chapters.length)}`;
 byId('ct-chapter').textContent=chapters[s.chapter];byId('ct-fill').style.width=((current+1)/steps.length*100)+'%';
 card.innerHTML=`<div class="ct-info" aria-live="polite" aria-atomic="true">
 <div class="ct-line ct-index"><span>${labels[s.role]}</span><small>Step ${current+1} of ${steps.length}</small></div>
 <h2>${s.title}</h2><p>${s.body}</p>
 ${s.compare?`<div class="ct-compare"><span>${s.compare[2]}</span><b>${s.compare[0]}</b>${icon('next',17)}<strong>${s.compare[1]}</strong></div>`:''}
 </div><div class="ct-controls"><button type="button" data-ct="back" class="ct-btn ct-text" ${current===0?'disabled':''}>${icon('back',16)}<span>Previous</span></button>${button('next',last?'Finish':'Next',last?'check':'next','ct-red',true)}</div>`;
 card.hidden=false;
}
async function show(i){
 if(mode!=='play'||pending||i<0||i>=steps.length)return;
 pending=true;const seq=++run;const last=current;current=i;
 const s=steps[i],name=s.role==='intelligence'?'ai':s.role==='report'?'report':'desk';
 const loading=byId('ct-loading'),card=byId('ct-card'),mask=byId('ct-mask');
 const valid=()=>seq===run&&mode==='play';
 const later=setTimeout(()=>{if(valid()&&pending){loading.innerHTML='<span class="ct-spinner"></span> Opening '+chapters[s.chapter].toLowerCase()+'…';loading.hidden=false}},220);
 try{
  const dashboard=await ensureFrame('desk');
  if(!valid())return;
  if(name!=='desk'){
    window.ClearTourState=dashboard.contentWindow.ClearDemo.replay.restore(6);
  }
  const frame=await ensureFrame(name);
  if(!valid())return;
  const doc=frame.contentDocument,frameApp=frame.contentWindow;
  if(name==='desk'){
   window.ClearTourState=frameApp.ClearReplay.show(s);
   selectedTarget=doc.querySelector(s.target);
  }else{
   frameApp.ClearLegacy?.refresh();
   selectedTarget=frameApp.ClearChapter.show(s.target);
  }
  if(!selectedTarget)throw Error('The highlighted area is not available.');
  if(selectedFrame!==frame){
    selectedFrame?.classList.remove('ct-show');
    selectedFrame=frame;frame.classList.add('ct-show');
  }
  renderCard(s);mask.hidden=false;
  if(!valid())return;
  place();
  if(last<0){card.classList.add('ct-first');mask.classList.add('ct-first')}
  clearTimeout(later);pending=false;loading.hidden=true;
  if(!overlay)focusAction('next');
  if(!reduce.matches){
    card.querySelector('.ct-info').animate?.([{opacity:.3,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],{duration:200,easing:'ease-out'});
    if(i===18||i===19||i===22){
     card.querySelector('.ct-compare strong')?.animate?.([{opacity:0,transform:'translateX(-9px)'},{opacity:1,transform:'translateX(0)'}],{duration:460,fill:'backwards',delay:160});
    }
    if(i===18){
     const n=selectedTarget.querySelector('.cs-ring strong');
     const clock=performance.now();
     const grow=t=>{if(!valid()||!n)return;const f=Math.max(0,Math.min(1,(t-clock)/720));const val=63+Math.round(f*4);n.textContent=val+'%';n.parentNode.style.setProperty('--val',val+'%');if(f<1)requestAnimationFrame(grow)};
     requestAnimationFrame(grow);
    }
  }
  await tick();if(!valid())return;
  card.classList.remove('ct-first');mask.classList.remove('ct-first');
  if(i===18&&!frames.ai){
    // Prepare the final chapter without touching the underlying practice exercise.
    ensureFrame('ai').catch(()=>{});
    ensureFrame('report').catch(()=>{});
  }
 }catch(err){
  if(!valid())return;
  clearTimeout(later);pending=false;loading.hidden=true;
  setPanel(`<div class="ct-minihead">Step ${i+1} of ${steps.length}</div><h2>This view couldn’t load</h2><p>Please check the connection and retry this step. Your practice work is saved separately.</p><div class="ct-stack">${button('retry','Retry step','restart','ct-red')}${button('exit','Exit presentation','','ct-light')}</div>`,'View unavailable','retry');
 }
}
function box(node){return node.getBoundingClientRect()}
function clamp(x,a,b){return Math.min(Math.max(x,a),Math.max(a,b))}
function px(n){return Math.round(n)+'px'}
function place(){
 if(mode!=='play'||!selectedTarget?.isConnected||!selectedFrame)return;
 const stage=byId('ct-stage'),card=byId('ct-card'),mask=byId('ct-mask');
 if(!card||card.hidden)return;
 const W=stage.clientWidth,H=stage.clientHeight;
 if(W<1||H<1)return;
 const target=selectedTarget,d=selectedFrame.contentDocument,win=selectedFrame.contentWindow;
 const drawer=target.closest('#drawer'),sticky=target.closest('.cs-dfoot');
 const nav=drawer?drawer.querySelector('.cs-dhead'):d.querySelector('.topbar');
 const inset=Math.round((nav?box(nav).height:0))+12;
 const foot=drawer&&!sticky?(drawer.querySelector('.cs-dfoot')?.offsetHeight||0):0;
 const margin=W<530?10:18,gap=W<530?16:21,pad=W<530?5:7;
 // The wide faculty and checklist tables can scroll independently.
 for(let n=target.parentElement;n&&n!==d.body;n=n.parentElement){
   if(n.scrollWidth>n.clientWidth+2&&/auto|scroll/.test(win.getComputedStyle(n).overflowX)){
     const a=box(n),t=box(target);
     if(t.width>a.width)n.scrollLeft=0;
     else if(t.left<a.left||t.right>a.right)n.scrollLeft+=(t.left+t.right-a.left-a.right)/2;
   }
 }
 card.style.maxHeight='';card.classList.toggle('ct-tight',H<570);
 const cW=card.offsetWidth;
 let t=box(target);
 if(!t.width||!t.height)throw Error('Target has no visible area');
 const leftRoom=t.left-cW-gap-pad-margin,rightRoom=W-t.right-cW-gap-pad-margin;
 let side=W>=670&&Math.max(leftRoom,rightRoom)>=0?(leftRoom>=rightRoom?'left':'right'):'';
 const toTop=y=>{
   const dy=box(target).top-y;
   if(Math.abs(dy)<1)return;
   if(drawer){if(!sticky)drawer.scrollTop+=dy}
   else win.scrollBy({top:dy,behavior:'instant'});
 };
 const minY=Math.min(inset,H*.3);
 let cH=card.offsetHeight;
 const lower=H-foot-margin-pad;
 if(side){
   if(t.top<minY||t.bottom>lower)toTop(Math.max(minY,(minY+lower-t.height)/2));
 }else{
   const limit=H-margin*2-pad*2-gap;
   // Prefer a full-size card. On short displays keep the controls visible and
   // let its text scroll independently from the highlighted dashboard.
   const cardLimit=Math.max(128,Math.min(H-margin*2,limit-Math.min(t.height,H*.49)));
   if(cH>cardLimit){card.style.maxHeight=px(cardLimit);cH=card.offsetHeight}
   const topRoom=t.top-pad-gap-margin;
   const bottomRoom=H-t.bottom-gap-pad-margin;
   if(sticky||topRoom>=cH&&bottomRoom<cH)side='above';
   else if(bottomRoom>=cH)side='below';
   else {
    const aboveY=Math.max(minY,cH+gap+pad+margin+3);
    const belowY=Math.max(minY,H-cH-gap-pad-margin-t.height-3);
    if(aboveY+t.height<=lower&&t.top>H*.46)side='above';
    else side='below';
    toTop(side==='above'?aboveY:belowY);
   }
   t=box(target);
   if(side==='above'&&t.top<pad+gap+margin+cH-1&&!sticky)side='below';
   if(side==='below'&&H-t.bottom<pad+gap+margin+cH-1&&t.top>=pad+gap+margin+cH)side='above';
   if(!sticky&&side==='below'&&(t.top<minY-1||t.bottom>H-cH-gap-pad-margin+1)){
    toTop(Math.max(minY,Math.min(H-cH-gap-pad-margin-t.height-3,(H-cH-t.height)/2)));
   }
   if(side==='above'&&!sticky&&t.bottom>lower)toTop(Math.max(cH+gap+pad+margin+2,lower-t.height));
 }
 t=box(target);
 let L=Math.max(4,t.left-pad),R=Math.min(W-4,t.right+pad),T=Math.max(3,t.top-pad),B=Math.min(H-3,t.bottom+pad);
 if(!sticky)T=Math.max(T,Math.min(inset-10,H*.3));
 if(!sticky&&drawer)B=Math.min(B,H-foot-2);
 if(side==='above'||side==='below'){
   const room=side==='above'?T-gap-margin:H-B-gap-margin;
   if(room<cH&&room>=128){card.style.maxHeight=px(room);cH=card.offsetHeight}
   if(room<128){
     if(side==='below')B=Math.min(B,H-margin-gap-cH);
     else T=Math.max(T,gap+cH+margin);
   }
 }
 if(B-T<10){T=clamp(T,4,H-54);B=T+48}
 let x,y;
 if(side==='left'||side==='right'){
   x=side==='left'?L-cW-gap:R+gap;
   y=clamp((T+B-cH)/2,margin,H-cH-margin);
 }else{
   x=clamp((L+R-cW)/2,margin,W-cW-margin);
   y=side==='above'?T-gap-cH:B+gap;
 }
 x=clamp(x,margin,W-cW-margin);y=clamp(y,margin,H-cH-margin);
 Object.assign(mask.style,{left:px(L),top:px(T),width:px(R-L),height:px(B-T)});
 Object.assign(card.style,{left:px(x),top:px(y)});
 card.dataset.placement=side;
 const ay=clamp((T+B)/2-y,24,cH-24),ax=clamp((L+R)/2-x,24,cW-24);
 card.style.setProperty('--ct-pin',px((side==='left'||side==='right')?ay:ax));
}
function requestLayout(){
 cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(()=>{if(!pending)place()});
}


function syncFull(){
 const tool=host.querySelector('[data-ct="full"]');if(!tool)return;
 const full=!!(document.fullscreenElement||document.webkitFullscreenElement);
 if(!full)ownsFull=false;
 if(!document.documentElement.requestFullscreen&&!document.documentElement.webkitRequestFullscreen){tool.hidden=true;return}
 const txt=full?'Exit full screen':'Full screen';
 tool.innerHTML=icon(full?'small':'full')+`<span>${txt}</span>`;tool.setAttribute('aria-label',txt);tool.title=txt;requestLayout();
}
async function fullscreen(){
 try{
  const el=document.documentElement;
  if(document.fullscreenElement||document.webkitFullscreenElement){
   if(document.exitFullscreen)await document.exitFullscreen();else document.webkitExitFullscreen();
   ownsFull=false;
  }else{
   if(el.requestFullscreen)await el.requestFullscreen();else el.webkitRequestFullscreen();
   ownsFull=true;
  }
 }catch{
  if(mode==='play')setPanel(`<h2>Full screen is unavailable</h2><p>Use the full-screen option in the browser’s View menu, or continue at the current size.</p><div class="ct-stack">${button('resume','Continue','play','ct-red')}</div>`,'Full screen unavailable','resume');
 }
 syncFull();
}
function act(name){
 if(name==='exit')return exit();
 if(name==='start'||name==='restart')return start();
 if(name==='retry')return start(current);
 if(name==='practice')return practice();
 if(name==='full')return fullscreen();
 if(mode!=='play'||pending)return;
 if(name==='resume')return closePanel();
 if(name==='pause')return pause();
 if(name==='chapters')return chaptersMenu();
 if(name.startsWith('chapter-')){
    const chapter=Number(name.slice(8));
    closePanel();return show(steps.findIndex(s=>s.chapter===chapter));
 }
 if(name==='back')return show(current-1);
 if(name==='next')return current===steps.length-1?finish():show(current+1);
}
host.addEventListener('click',ev=>{
 const btn=ev.target.closest('[data-ct]');if(!btn||btn.disabled)return;
 ev.preventDefault();ev.stopPropagation();act(btn.dataset.ct);
});
document.addEventListener('keydown',ev=>{
 if(!active()||ev.altKey||ev.metaKey||ev.ctrlKey)return;
 const key=ev.key;
 if(key==='Tab'){
  const controls=[...host.querySelectorAll('button:not([disabled])')].filter(b=>!b.closest('[inert]')&&b.getClientRects().length);
  const i=controls.indexOf(document.activeElement);
  if(i<0||ev.shiftKey&&i===0||!ev.shiftKey&&i===controls.length-1){
    ev.preventDefault();controls[ev.shiftKey?controls.length-1:0]?.focus();
  }
  return;
 }
 if(key==='Escape'){
   if(document.fullscreenElement||document.webkitFullscreenElement)return;
   ev.preventDefault();ev.stopImmediatePropagation();
   if(overlay&&overlay!=='View unavailable')closePanel();else exit();return;
 }
 if(overlay||mode!=='play'||ev.repeat)return;
 const name={ArrowLeft:'back',ArrowRight:'next',PageDown:'next',PageUp:'back',p:'pause',P:'pause',f:'full',F:'full'}[key];
 if(name){ev.preventDefault();ev.stopImmediatePropagation();act(name)}
},true);
window.addEventListener('resize',requestLayout);
window.visualViewport?.addEventListener('resize',requestLayout);
document.addEventListener('fullscreenchange',syncFull);
document.addEventListener('webkitfullscreenchange',syncFull);
window.ClearTour=Object.freeze({open:welcome,start:()=>start(0)});
function launch(hash){
 if(hash==='#presentation')start();
 else if(hash==='#demo')welcome();
 else if(hash==='#practice'){
  seen();
  if(active())practice();
  else{clearRoute();window.ClearHandsOn()}
 }
 else if(active())exit();
}
window.addEventListener('hashchange',()=>launch(location.hash));
const entry=window.clearEntryHash||location.hash;
if(entry)launch(entry);
else{
 let visited=false;try{visited=!!localStorage.getItem(firstKey)}catch{}
 if(!visited&&!byId('drawer').open&&!document.querySelector('.cs-tour'))welcome();
}

})();
