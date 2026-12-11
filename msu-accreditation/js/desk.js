(()=>{
'use strict';

const D=ClearDemo, F=D.faculties, $=id=>document.getElementById(id);
const h=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const icons={
 overview:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 layers:'m12 3 10 5-10 5L2 8z M2 12l10 5 10-5 M2 16l10 5 10-5',users:'M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2 M12 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0 M16 4a3.5 3.5 0 0 1 0 7m1 3q5 1 5 7',
 trend:'M3 3v18h18M6 15l5-6 4 3 6-7m-5 0h5v5',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 check:'m5 12 4 4L20 5',seal:'m12 2 8 3v7q0 6-8 10-8-4-8-10V5z M8.5 11l2.5 2.5 5-5',
 folder:'M2 6q0-2 2-2h5l3 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2z M2 10h20',
 bars:'M4 20V9h3v11z M11 20V3h3v17z M18 20V12h3v8z',
 report:'M5 2h9l5 5v15H5z M14 2v6h5M9 12h6M9 16h6',star:'M11 4q1 9 9 10-8 1-9 9Q10 15 2 14q8-1 9-10z M19 1v6m-3-3h6',
 data:'M4 5a8 3 0 1 0 16 0 8 3 0 1 0-16 0v14a8 3 0 0 0 16 0V5 M4 12a8 3 0 0 0 16 0',
 settings:'M4 6h16M4 12h16M4 18h16M9 4v4m7 2v4m-6 2v4',
 right:'m9 5 7 7-7 7',left:'m15 5-7 7 7 7',down:'m5 9 7 7 7-7',plus:'M12 4v16M4 12h16',
 play:'M7 4v16l13-8z',reset:'M3 5v5h5M4 9a9 9 0 1 1 1 9',close:'M5 5l14 14M5 19 19 5',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 6v6l4 2',inbox:'M3 14 6 4h12l3 10v6H3z M3 14h5l2 3h4l2-3h5',
 alert:'m12 3 10 18H2z M12 9v4m0 3v1',tick:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0m-13 0 3 3 5-6',
 user:'M19 21v-1a7 6 0 0 0-14 0v1 M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 arrow:'M4 12h16m-6-6 6 6-6 6',menu:'M3 5h18M3 12h18M3 19h18',download:'M4 15v5h16v-5M12 3v12m-5-5 5 5 5-5',
 clipboard:'M8 4H5v17h14V4h-3M8 2h8v5H8z M8 12h8m-8 4h5',switch:'M3 7h17l-4-4M21 17H4l4 4'
};
const I=(key,size=17)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[key]||icons.overview}"/></svg>`;
const B=(label,a,cls='',icon='',extra='')=>`<button type="button" class="cs-btn ${cls}" data-act="${h(a)}" ${extra}>${icon?I(icon,16):''}${h(label)}</button>`;
const options=(pairs,value)=>pairs.map(([key,label])=>`<option value="${h(key)}"${String(key)===String(value)?' selected':''}>${h(label)}</option>`).join('');
const count=(x,n)=>n?Math.round(x*100/n):0;
const tag=(msg,kind='')=>`<span class="cs-tag ${kind}">${h(msg)}</span>`;
const stage=t=>tag(D.names[t.status],t.status);
const empty=msg=>`<div class="cs-empty">${I('inbox',24)}<span>${h(msg)}</span></div>`;
const root=$('workspace'),pane=$('drawer'),sessionKey='msu-clear-view-v1';
let view={role:'registrar',eid:'mba',person:'',page:'home',filter:'all',guide:false,scope:'all'};
if(!D.presenting)try{Object.assign(view,JSON.parse(sessionStorage.getItem(sessionKey))||{})}catch{}
let selected=null,timer,chosenFile=null,busy=false;
const all=()=>D.state.exercises;
const findE=id=>all().find(e=>e.id===id);
const mba=()=>findE('mba'), loop=()=>mba().tasks.find(t=>t.id==='loop');
const current=()=>findE(view.eid)||mba();
const get=(eid,tid)=>findE(eid)?.tasks.find(t=>t.id===tid);
const rows=es=>es.flatMap(e=>e.tasks.map(t=>({e,t})));
const scope=()=>view.role==='registrar'?all():all().filter(e=>e.faculty===current().faculty);
const visible=()=>rows(scope()).filter(({t})=>view.role!=='lecturer'||t.owner===view.person);
const who=()=>view.role==='lecturer'?view.person:D.actor(view.role,current());
const remember=()=>{if(D.presenting)return;try{sessionStorage.setItem(sessionKey,JSON.stringify(view))}catch{}};
function notify(msg){clearTimeout(timer);$('flash').textContent=msg;$('flash').hidden=false;timer=setTimeout(()=>$('flash').hidden=true,3400)}
function shell(){
 const r=view.role,reg=r==='registrar',fac=F[current().faculty];
 const nav=(a,icon,label,active=false,href='')=>`<a class="nav-item ${active?'active':''}" ${active?'aria-current="page"':''} href="${href||'#'+a}" ${href?'':`data-act="${a}"`}>${I(icon)}${label}</a>`;
 const modules=[['faculty','users','Faculty & Academic'],['faculty-sufficiency','trend','Faculty Sufficiency'],['aol','book','AoL & Curriculum'],['aacsb','seal','AACSB Readiness'],['evidence','folder','Evidence Repository'],['research','bars','Research & Impact'],['reports','report','Reports'],['ai-assistant','star','CLEAR AI']];
 $('navigation').innerHTML=`<div class="brand"><h1>MSU <b>CLEAR</b></h1><span>Centralised Learning, Evidence &amp; Accreditation Readiness</span></div>
 <div class="nav-title">Workspace</div>${nav('home','overview',reg?'Executive Dashboard':r==='focal'?'Faculty Dashboard':r==='lecturer'?'My Tasks':'Approval Desk',view.page==='home')}
 ${r!=='lecturer'?nav('tasks','clipboard',reg?'All requirements':r==='focal'?'Faculty tasks':'Evidence register',view.page==='tasks'):''}
 ${nav('activity','clock','Activity history',view.page==='activity')}
 ${reg?`<div class="nav-title">Accreditation</div>${nav('academic','layers','Academic overview',view.page==='academic')}${modules.slice(0,5).map(([slug,ic,n])=>nav('',ic,n,false,slug+'.html')).join('')}<div class="nav-title">Intelligence</div>${modules.slice(5).map(([slug,ic,n])=>nav('',ic,n,false,slug+'.html')).join('')}<div class="nav-title">System</div>${nav('','data','Data Centre',false,'data-centre.html')}${nav('','settings','Administration',false,'administration.html')}`:''}
 <div class="cs-bottom">${nav('reset','reset','Reset demo')}<small>Sample data · Simulation only</small></div>`;
 const unit=reg?'Management & Science University':fac.short+'  /  '+who();
 $('header').innerHTML=`<div class="cs-headleft"><button class="cs-mobile" data-act="menu" aria-label="Open navigation">${I('menu',22)}</button><div><div class="cs-context">${h(unit)}</div><div class="cs-kicker"><span></span>Demo environment</div></div></div><div class="cs-actions">
 ${B(view.guide?'Exit tour':'Guided demo','guide','cs-outline cs-guide-toggle',view.guide?'close':'play')}
 <button class="cs-person" data-act="roles" aria-label="Switch user. Current role ${D.roles[r]}"><span class="cs-avatar">${r==='registrar'?'RG':r==='lecturer'?'LE':r==='focal'?'FF':'QA'}</span><span><small>Switch user</small><strong>${h(D.roles[r])}</strong></span>${I('down',15)}</button></div>`;
 $('dashboard').hidden=!(reg&&['home','academic'].includes(view.page));
 $('storageNote').textContent=D.presenting?'Guided presentation · Sample data only':D.durable?'Saved in this browser · Sample data only':'Temporary session · Saving unavailable';
 document.title=`MSU CLEAR · ${D.roles[r]}`;
}
function setRole(r,e=current(),person=''){
 view.role=r;view.eid=e.id;view.page='home';view.filter='all';view.scope='all';
 view.person=F[e.faculty].people.includes(person)?person:F[e.faculty].people[0];
}
function openDialog(title,subtitle,html,compact=false){
 pane.className=compact?'cs-compact':'';
 pane.innerHTML=`<div class="cs-dhead"><div><div class="cs-eyebrow">${h(subtitle)}</div><h2 id="drawerTitle">${h(title)}</h2></div><button type="button" class="cs-x" aria-label="Close" data-act="close">${I('close',19)}</button></div><div class="cs-dbody">${html}<p role="alert" id="formError" hidden></p></div>`;
 if(!pane.open)pane.showModal();pane.scrollTop=0;
}
function closeDialog(){if(pane.open)pane.close();selected=null;chosenFile=null}
function fail(err){const line=$('formError');if(line&&pane.open){line.textContent=err.message||err;line.hidden=false;line.scrollIntoView({block:'nearest'})}else notify(err.message||err)}
function rolePicker(){
 const a=current(),ft=F[a.faculty];
 openDialog('Switch user','Presentation controls',`<p>Choose a simulated user. All four views share the same exercise and evidence history in this browser.</p>
 <label class="cs-field">Faculty or school<select id="switchFac">${options(F.map(f=>[f.id,f.name]),ft.id)}</select></label>
 <label class="cs-field">Lecturer or contributor<select id="switchPerson">${options(ft.people.map(p=>[p,p]),view.person)}</select></label>
 <div id="switchCards">${roleCards(ft)}</div>
 <div class="cs-dfoot">${B('Reset demo','reset','cs-quiet','reset')}${B('Cancel','close','cs-outline')}</div>`,true);
}
function roleCards(f){
 const arr=[['registrar','overview','University-wide progress and follow-up'],['focal','users',f.focal+' · Assign and verify'],['lecturer','book','Complete assigned tasks and add evidence'],['approver','seal',f.approver+' · Authorise or return']];
 return arr.map(([r,i,hint])=>`<button class="cs-option" data-act="as:${r}">${I(i,21)}<span><strong>${D.roles[r]}</strong><small>${h(hint)}</small></span>${I('right',15)}</button>`).join('');
}


function nextStep(){
 const t=loop(),file=t.submissions.at(-1)?.file;
 switch(t.status){
 case 'unassigned':return [1,'focal','Assign the MBA evidence','Standard 5 needs an update. Choose a lecturer and issue the request.'];
 case 'assigned':return [2,'lecturer','Submit the first draft','Use the sample response and leave the attachment empty to demonstrate a correction.'];
 case 'submitted':return file?[5,'focal','Verify the revised evidence','Read the summary and check the attachment, then send the record for approval.']:[3,'focal','Request the missing attachment','Explain which document the lecturer needs to attach and return the submission.'];
 case 'returned':return [4,'lecturer','Correct and resubmit','Read the reviewer’s comment, attach the sample evidence and resubmit.'];
 case 'verified':return [6,'approver','Approve the supporting evidence','Check the latest version and authorise it for the review file.'];
 default:return [7,'registrar','Review the updated dashboard','Check the MBA evidence count and the history of the decision.'];
 }
}
function guideStrip(){
 if(!view.guide)return '';
 const [n,r,title,note]=nextStep();
 return `<div class="cs-tour"><div class="cs-step">${n}<small>/ 7</small></div><div><strong>${h(title)}</strong><p>${h(note)}</p></div>${B(n===7&&view.role==='registrar'?'Finish tour':(r===view.role?'Open task':'Continue as '+D.roles[r]),n===7&&view.role==='registrar'?'guide':'next','cs-dark','arrow')}</div>`;
}
function head(title,subtitle,act='',kicker=''){
 return `<div class="cs-title"><div>${kicker?`<div class="cs-eyebrow">${h(kicker)}</div>`:''}<h1>${h(title)}</h1><p>${h(subtitle)}</p></div><div class="cs-actions">${act}</div></div>`;
}
const stat=(label,val,desc,icon,a,kind='')=>`<button class="cs-stat ${kind}" data-act="${a}"><div>${h(label)}${I(icon,18)}</div><strong>${h(val)}</strong><small>${h(desc)}</small></button>`;
function metrics(list){
 const s=D.stats(list.map(x=>x.t));
 const lect=view.role==='lecturer';
 return `<div class="cs-metrics">${lect?
 stat('My tasks',s.total,'Assigned to you','clipboard','filter:all')+stat('Action needed',s.todo,'Awaiting your input','alert','filter:todo','cs-warn')+stat('Under review',s.submitted+s.verified,'Faculty or QA review','clock','filter:reviewing')+stat('Approved',s.approved,'Accepted submissions','tick','filter:approved','cs-green'):
 stat('Submitted',count(s.sent,s.total)+'%',s.sent+' of '+s.total+' requirements','inbox','filter:sent')+
 stat('Approved',count(s.approved,s.total)+'%',s.approved+' of '+s.total+' requirements','tick','filter:approved','cs-green')+
 stat('Under review',s.submitted+s.verified,`${s.submitted} with faculty · ${s.verified} with QA`,'clock','filter:reviewing','cs-warn')+
 stat('Overdue',s.overdue,'Past the submission deadline','alert','filter:overdue','cs-red')}</div>`;
}
function portfolio(){
 const labels=['Faculty / programme','Submitted','Approved','Overdue','Review date',''];
 const trs=all().map(e=>{
  const f=F[e.faculty],s=D.stats(e.tasks),pct=count(s.sent,s.total);
  return `<tr data-jump="${e.id}"><td><button class="cs-link" data-act="detail:${e.id}">${h(f.name)}</button><small>${h(e.programme)} &nbsp;·&nbsp; ${h(e.framework)}</small></td><td><div class="cs-progress"><span style="width:${pct}%"></span></div><b>${pct}%</b><small>${s.sent} of ${s.total}</small></td><td><b>${s.approved}</b> / ${s.total}</td><td>${s.overdue?tag(s.overdue+' overdue','returned'):tag('On time','approved')}</td><td>${D.date(e.due)}</td><td>${I('right',15)}</td></tr>`;
 }).join('');
 return `<section class="cs-card cs-portfolio"><div class="cs-card-title"><h2>Faculty submissions</h2><span>${all().length} exercises</span></div><div class="cs-scroll"><table class="cs-table"><thead><tr>${labels.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${trs}</tbody></table></div><div class="cs-under">Submitted includes items under review and approved evidence. Returned items need resubmission.</div></section>`;
}
function highlight(){
 const t=loop(),e=mba(),s=D.stats(e.tasks),v=count(s.approved,s.total),done=t.status==='approved';
 return `<section class="cs-card cs-spot">
 <div class="cs-darkpane"><div class="cs-eyebrow">MBA &nbsp;/&nbsp; AACSB</div><h2>Evidence readiness</h2>
 <div class="cs-read"><div class="cs-ring" style="--val:${v}%"><strong>${v}%</strong></div><div><strong>${s.approved} of ${s.total}</strong><small>items approved</small><span>${s.open} outstanding</span></div></div></div>
 <div class="cs-spotbody"><div class="cs-line"><div class="cs-eyebrow">Standard 5</div>${stage(t)}</div><h3>Closing-the-Loop Evidence</h3>
 <p>${done?'Improvement evidence accepted. Reassessment remains open.':'Analytical Decision-Making scored 78% against an 80% target.'}</p>
 <div class="cs-mini-info"><span>${t.owner?'Assigned to':'Faculty focal'}</span><b>${h(t.owner||F[0].focal)}</b></div>
 ${B(done?'View decision':'Open MBA task','task:mba:loop','cs-solid cs-wide',done?'tick':'arrow')}
 </div></section>`;
}
function timeline(list,limit=10){
 const records=list.flatMap(({e,t})=>t.history.filter(x=>x.action!=='Draft saved'||view.role==='lecturer').map(x=>({x,e,t}))).sort((a,b)=>b.x.ts-a.x.ts).slice(0,limit);
 return `<section class="cs-card cs-activity"><div class="cs-card-title"><h2>Activity history</h2>${limit<10?B('View all','activity','cs-quiet','right'):'<span>Malaysia time</span>'}</div>${records.length?records.map(({x,e,t})=>`<button class="cs-entry" data-act="task:${e.id}:${t.id}"><span class="cs-marker">${I(x.role==='approver'?'seal':x.role==='focal'?'users':x.role==='lecturer'?'book':'overview',16)}</span><span><strong>${h(x.action)}</strong><small>${h(e.programme)} · ${h(t.title)}${x.version?' · v'+x.version:''}</small>${x.note?`<small>${h(x.note)}</small>`:''}</span><span><b>${h(x.actor)}</b><small>${h(D.time(x.ts))}</small></span></button>`).join(''):empty('No activity yet for these tasks.')}</section>`;
}
function insight(list){
 const s=D.stats(list.map(x=>x.t)),r=view.role;
 const faculties=new Set(list.filter(x=>D.overdue(x.t)).map(x=>x.e.faculty)).size;
 const wait=s.verified===1?'1 item needs approval.':s.verified+' items need approval.';
 const overdue=s.overdue===0?'All open requirements are on schedule.':s.overdue+' overdue across '+faculties+(faculties===1?' faculty.':' faculties.');
 const note={
  registrar:overdue+' '+wait,
  focal:`${s.unassigned} unassigned · ${s.submitted} ready for review · ${s.returned} returned for correction. Check overdue work first.`,
  lecturer:`${s.returned} returned for correction · ${s.assigned} awaiting your input. Open a task to review the instructions and add supporting material.`,
  approver:wait+' Check the supporting record and previous corrections before deciding.'
 }[r];
 return `<section class="cs-advice">${I('star',21)}<div><strong>CLEAR AI <small>Simulated guidance</small></strong><p>${h(note)}</p></div>${r==='registrar'?B('Review overdue','filter:overdue','cs-quiet','right'):''}</section>`;
}
const actLabel=(t,r)=>r==='focal'?({unassigned:'Assign',assigned:'Manage',submitted:'Review',returned:'Follow up'}[t.status]||'View'):r==='lecturer'?({assigned:'Add evidence',returned:'Correct'}[t.status]||'View'):r==='approver'&&t.status==='verified'?'Review':'View';
function checklist(list){
 const filters=[['all','All statuses'],['todo','Needs input'],['overdue','Overdue'],['reviewing','Under review'],['sent','Submitted or approved'],...Object.entries(D.names)];
 const r=view.role;
 const order=r==='approver'?['verified','submitted','returned','assigned','unassigned','approved']:['unassigned','returned','submitted','assigned','verified','approved'];
 const vs=list.filter(({t})=>view.filter==='reviewing'?['submitted','verified'].includes(t.status):D.match(t,view.filter)).sort((a,b)=>Number(b.t.id==='loop')-Number(a.t.id==='loop')||order.indexOf(a.t.status)-order.indexOf(b.t.status)||a.t.due.localeCompare(b.t.due));
 const tr=vs.map(({e,t})=>`<tr data-row="${e.id}:${t.id}"><td><button class="cs-link" data-act="task:${e.id}:${t.id}">${h(t.title)}</button><small>${h(e.programme)} · ${h(e.framework)} · ${h(t.standard)}${t.version?' · v'+t.version:''}</small>${t.comment?`<small class="cs-danger">${h(t.comment)}</small>`:''}${r==='lecturer'&&t.draft?'<small>Draft saved</small>':''}</td>${r==='lecturer'?'':`<td>${h(t.owner||'Unassigned')}</td>`}<td class="${D.overdue(t)?'cs-danger':''}">${h(D.date(t.due))}${D.overdue(t)?'<small class="cs-danger">Overdue</small>':''}</td><td>${stage(t)}</td><td>${B(actLabel(t,r),`task:${e.id}:${t.id}`,'cs-outline cs-slim')}</td></tr>`).join('');
 return `<section class="cs-card cs-list"><div class="cs-card-title"><h2>${r==='lecturer'?'My accreditation tasks':'Evidence checklist'} <span>${vs.length}</span></h2><div class="cs-actions"><input type="search" id="search" placeholder="Search tasks" aria-label="Search tasks"><select id="filter" aria-label="Filter by status">${options(filters,view.filter)}</select></div></div><div class="cs-scroll"><table class="cs-table"><thead><tr><th>Requirement</th>${r==='lecturer'?'':'<th>Contributor</th>'}<th>Due date</th><th>Status</th><th></th></tr></thead><tbody>${tr}</tbody></table></div><div id="emptySearch" ${tr?'hidden':''}>${empty('No tasks match this view.')}</div></section>`;
}
function render(scroll=false){
 if(view.scope!=='all'&&!findE(view.scope))view.scope='all';
 if(!findE(view.eid)){setRole('registrar',mba());view.guide=false}
 shell();remember();const e=current(),r=view.role,f=F[e.faculty],list=visible();
 const add=B('New exercise','new','cs-solid','plus');
 let content='';
 if(view.page==='academic')content=head('Academic overview','Faculty records, workload and data quality.',B('Executive Dashboard','home','cs-outline','left'));
 else if(view.page==='activity')content=head('Activity history',r==='registrar'?'Decisions, submissions and follow-ups across the university.':f.name,B('Back to dashboard','home','cs-outline','left'))+timeline(list,250);
 else if(r==='registrar'&&view.page==='home')content=head('University overview','Track accreditation evidence across faculties and programmes.',add)+metrics(list)+`<div class="cs-grid">${portfolio()}${highlight()}</div>`+insight(list)+timeline(list,4);
 else{
  const isReg=r==='registrar',focus=view.scope!=='all',subset=focus?list.filter(x=>x.e.id===view.scope):list;
  const titles={registrar:focus?e.programme:'All requirements',focal:'Faculty dashboard',lecturer:'My accreditation tasks',approver:'Approval desk'};
  const action=isReg?B('University overview','home','cs-outline','left')+B('Open as Faculty Focal','openfocal','cs-solid','switch'):r==='focal'?add:'';
  const subtitle=isReg&&focus?`${f.name} · ${e.framework} · Review ${D.date(e.due)}`:isReg?'Evidence across all active exercises':`${f.name} · ${who()}`;
  content=head(titles[r],subtitle,action)+`<div class="cs-selection"><label>Exercise <select id="exercise">${options([['all','All exercises'],...scope().map(z=>[z.id,`${z.programme} · ${z.framework}`])],view.scope)}</select></label>${focus?`<span>Faculty focal &nbsp; <b>${h(f.focal)}</b></span>`:''}${r!=='registrar'?B('Change '+(r==='lecturer'?'contributor':'faculty'),'roles','cs-quiet','switch'):''}</div>`+metrics(subset)+insight(subset)+checklist(subset)+timeline(subset,4);
 }
 root.innerHTML=(D.durable?'':'<div class="cs-alert">Storage unavailable. This demo will reset when you leave the page.</div>')+guideStrip()+content;
 if(scroll)window.scrollTo(0,0);
}
function go(page='home'){closeDialog();view.page=page;view.filter=view.role==='approver'&&page==='home'?'verified':'all';view.scope='all';render(true)}
function pickRole(role,e,person){setRole(role,e,person);go()}
function detail(e){view.page='tasks';view.eid=e.id;view.scope=e.id;view.filter='all';render(true)}
function guide(){
 if(view.guide){view.guide=false;render();return}
 const start=loop().status==='unassigned';
 openDialog('The MBA evidence review','Guided demo · 7 steps',`<p>Follow one record from the Registrar’s dashboard through a correction, resubmission and approval. The same record moves between four simulated users.</p>
 <div class="cs-path">${[['Registrar → Faculty Focal','Identify the gap, select a lecturer and assign the task.'],['Lecturer','Submit a summary without the supporting file.'],['Faculty Focal','Return the record with a correction request.'],['Lecturer','Attach the sample file and resubmit.'],['Faculty Focal','Verify the revised submission and forward it.'],['Dean / QA Approver','Check the evidence and make a decision.'],['Registrar','See the updated count and activity history.']].map(([a,b],i)=>`<div><span>${i+1}</span><div><b>${a}</b><p>${b}</p></div></div>`).join('')}</div>
 <p>Everything stays in this browser. Names, records and notifications are simulated.</p><div class="cs-dfoot">${start?B('Cancel','close','cs-outline'):B('Reset demo','reset','cs-outline','reset')}${B(start?'Start walkthrough':loop().status==='approved'?'View outcome':'Resume walkthrough','start','cs-solid','play')}</div>`,true);
}


const historyBlock=t=>`<details class="cs-history" data-tour="history"><summary>Activity history (${t.history.filter(x=>x.action!=='Draft saved'||view.role==='lecturer').length})</summary>${t.history.filter(x=>x.action!=='Draft saved'||view.role==='lecturer').map(x=>`<div><strong>${h(x.action)}${x.version?' · v'+x.version:''}</strong><small>${h(x.actor)} · ${h(D.time(x.ts))} MYT</small>${x.note?`<p>${h(x.note)}</p>`:''}</div>`).join('')||'<p>Waiting for assignment.</p>'}</details>`;
const fileLink=(file,i)=>file?B(file.name,'download:'+i,'cs-file','download'):'<span class="cs-danger">Supporting attachment missing</span>';
function versionBlock(t){
 return t.submissions.slice().reverse().map((x,i)=>{
  const label=`Version ${x.version} · ${h(x.owner)} · ${D.time(x.ts)}`;
  const html=`<p class="cs-preserve">${h(x.notes)}</p>${fileLink(x.file,x.version)}`;
  return i?`<details class="cs-history" data-tour="previous-version"><summary>${label}</summary>${html}</details>`:`<div class="cs-sub"><h4>${label}</h4>${html}</div>`;
 }).join('');
}
function actionRole(t){
 return ({unassigned:'focal',assigned:'lecturer',submitted:'focal',returned:'lecturer',verified:'approver',approved:'registrar'})[t.status];
}
const nextButton=(t,cls='cs-solid')=>B((t.status==='approved'?'Return to Registrar':'Continue as '+D.roles[actionRole(t)]),'pass',cls,'switch');
function notices(t){
 if(!t.history.length)return '';
 const entry=t.history.find(x=>x.action.startsWith('Reminder for')||x.action.startsWith('Follow-up')||x.action.startsWith('Escalated'));
 return entry&&t.status!=='approved'?`<div class="cs-alert"><b>${h(entry.action)}</b><p>${h(entry.note)}</p></div>`:'';
}
function taskView(e,t){
 if(!e||!t)return;
 selected={e,t};chosenFile=null;
 const f=F[e.faculty],r=view.role,s=t.status,last=t.submissions.at(-1),guided=view.guide&&t.id==='loop';
 const [n,rr,tt,nn]=nextStep();
 let content=`<div class="cs-line">${stage(t)}<span class="${D.overdue(t)?'cs-danger':''}">Due ${D.date(t.due)}</span></div>
 <div class="cs-intro"><p>${h(t.description)}</p>${t.owner?`<div class="cs-small" data-tour="assignee">Contributor &nbsp; <b>${h(t.owner)}</b></div>`:''}
 ${t.instructions?`<div class="cs-request"><b>Faculty instructions</b><p>${h(t.instructions)}</p></div>`:''}</div>
 ${guided&&r===rr&&n!==7?`<div class="cs-guidance">${I('play',15)}<span><b>Step ${n} of 7 · ${h(tt)}</b><p>${h(nn)}</p></span></div>`:''}
 ${t.comment?`<div class="cs-alert" data-tour="correction"><b>Correction requested</b><p>${h(t.comment)}</p></div>`:''}${notices(t)}`;
 let form='',buttons='';
 const noteField=(label,txt='',hint='')=>`<label class="cs-field" data-tour="${label==='Review comments'?'review-note':label==='Evidence summary'?'summary':'instructions'}">${h(label)}<textarea rows="3" id="note" maxlength="2400" placeholder="${h(hint)}">${h(txt)}</textarea></label>`;
 if(r==='focal'&&['unassigned','assigned'].includes(s)){
  const deadline=t.due<D.today()?D.offset(0):t.due;
  const instructions=t.instructions||(t.id==='loop'?D.walkthrough.instructions:'Summarise the reporting period and attach the current supporting record.');
  form=`<div class="cs-fields"><label class="cs-field">Assign to<select id="owner">${options(f.people.map(x=>[x,x]),t.owner||f.people[0])}</select></label><label class="cs-field">Submission deadline<input type="date" id="due" min="${D.today()}" max="${e.due}" value="${deadline}"></label></div>${noteField('Instructions for the contributor',instructions)}`;
  buttons=(s==='assigned'?B('Send reminder','do:remind','cs-outline'):'')+B(s==='assigned'?'Update assignment':'Assign task','do:assign','cs-solid','arrow');
 }else if(r==='lecturer'&&t.owner===view.person&&['assigned','returned'].includes(s)){
  chosenFile=t.draft?t.draft.file:null;
  form=`<div class="cs-line cs-space"><h3>Your submission</h3>${B('Use sample response','sampletext','cs-quiet','star')}</div>
  ${noteField('Evidence summary',t.draft?.notes??last?.notes??'','Describe your findings and next steps.')}
  <div class="cs-upload"><h4>Supporting evidence</h4><p>${D.presenting?'Sample evidence for the guided presentation.':'Sample files only. Up to 10 MB, stored in this browser.'}</p>
  <div class="cs-actions"><label class="cs-btn cs-outline">${I('folder',16)}Choose file<input type="file" id="upload" accept=".pdf,.docx,.xlsx,.png,.jpg,.jpeg,.csv,.txt"></label>${B('Attach sample file','samplefile','cs-outline','plus')}</div>
  <div id="fileStatus" role="status"></div></div>`;
  buttons=B('Save draft','do:draft','cs-outline')+B(s==='returned'?'Resubmit evidence':'Submit evidence','do:submit','cs-solid','arrow');
 }else if((r==='focal'&&s==='submitted')||(r==='approver'&&s==='verified')){
  const back=r==='focal'?'return':'reject';
  const comment=last?.file?'':D.walkthrough.correction;
  form=noteField('Review comments',t.id==='loop'?comment:'','Explain any correction required, or add an approval note.');
  if(!last?.file)form+='<p class="cs-danger">An attachment is required for verification. Return this record for correction.</p>';
  buttons=B('Return for correction','do:'+back,'cs-outline','reset')+B(r==='focal'?'Verify & forward':'Approve evidence','do:'+(r==='focal'?'verify':'approve'),'cs-solid','tick',last?.file?'':'disabled');
 }else{
  if(s==='approved'){
   form=`<div class="cs-ok">${I('tick',20)}<div><b>Approved for the evidence file</b><p>${t.id==='loop'?'The MBA result remains 78%. Reassessment is still outstanding.':'This record is included in the approved total.'}</p></div></div>`;
   buttons=r==='registrar'?B('Back to dashboard','home','cs-solid','overview'):nextButton(t);
  }else{
   form=`<p class="cs-muted">Next action belongs to ${h(D.roles[actionRole(t)])}${actionRole(t)==='lecturer'?' · '+h(t.owner):''}.</p>`;
   if(r==='registrar')buttons+=B('Request follow-up','do:follow','cs-outline');
   if(r==='focal'&&s==='returned')buttons+=B('Send reminder','do:remind','cs-outline');
   buttons+=nextButton(t);
  }
 }
 if(r==='focal'&&['assigned','submitted','returned','verified'].includes(s))form+=`<div class="cs-line cs-space">${B('Escalate to Registrar','do:escalate','cs-quiet','alert')}</div>`;
 const submitting=r==='lecturer'&&['assigned','returned'].includes(s);
 content+=(submitting?'':versionBlock(t))+form+(submitting?versionBlock(t):'')+historyBlock(t)+`<div class="cs-dfoot">${buttons}</div>`;
 openDialog(t.title,`${D.roles[r]}  /  ${f.short} · ${e.programme} · ${t.standard}`,content);
 showFile();
}
function showFile(){
 if($('fileStatus'))$('fileStatus').innerHTML=chosenFile?`<div class="cs-line">${fileLink(chosenFile,'draft')}${B('Remove','removefile','cs-quiet')}</div>`:'<small>No attachment selected</small>';
}
function pass(e,t){
 const previous=view.role;closeDialog();const role=actionRole(t);
 setRole(role,e,t.owner);
 if(role==='approver')view.filter='verified';
 if(role!=='registrar')view.scope=e.id;
 render(true);if(role!=='registrar'&&(!view.guide||t.id!=='loop'||previous===role))taskView(e,t);
}
function success(e,t,action){
 render();
 const messages={assign:'Task assigned',submit:t.version>1?'Evidence resubmitted':'Evidence submitted',draft:'Draft saved',verify:'Sent for approval',approve:'Evidence approved',return:'Returned for correction',reject:'Returned for correction',remind:'Reminder recorded',follow:'Follow-up requested',escalate:'Escalation recorded'};
 const s=D.stats(e.tasks),r=actionRole(t),who=D.actor(r,e,t);
 const msg=action==='draft'?'Your draft is saved in this browser.':action==='approve'?`${s.approved} of ${s.total} evidence items approved (${count(s.approved,s.total)}%).`:
 ['remind','follow','escalate'].includes(action)?'The simulated notification is visible in the task history. No email was sent.':`${who} can now ${r==='lecturer'?'open this task and provide evidence':r==='approver'?'approve or return this record':'review the submission'}.`;
 const handoff=['draft','follow','escalate','remind'].includes(action)?'':nextButton(t);
 openDialog(messages[action],`${e.programme} · ${t.standard}`,`<div class="cs-done">${I('tick',38)}<h3>${h(t.title)}</h3><p>${h(msg)}</p></div>${t.comment?`<div class="cs-alert">${h(t.comment)}</div>`:''}${t.id==='loop'&&action==='approve'?'<p class="cs-muted">The evidence count has changed. The learning outcome remains at 78% until the next assessment.</p>':''}<div class="cs-dfoot">${B('Close','close','cs-outline')}${handoff}</div>`,true);
}
function newExercise(){
 const r=view.role;
 openDialog('New accreditation exercise',D.roles[r]+' · Sample checklist',`<p>Choose a faculty, programme and review date. CLEAR will issue a sample checklist to the faculty focal.</p>
 <label class="cs-field">Faculty or school<select id="newFaculty" ${r==='focal'?'disabled':''}>${options(F.map(f=>[f.id,f.name]),current().faculty)}</select></label>
 <label class="cs-field">Programme or review name<input id="newProgramme" maxlength="80" placeholder="e.g. MBA annual review 2027"></label>
 <div class="cs-fields"><label class="cs-field">Framework<select id="newFramework">${options(Object.keys(D.templates).map(k=>[k,k]),current().faculty?'MQA':'AACSB')}</select></label>
 <label class="cs-field">Review date<input type="date" id="newDate" min="${D.today()}" value="${D.offset(45)}"></label></div>
 <div id="previewList"></div><div class="cs-dfoot">${B('Cancel','close','cs-outline')}${B('Create exercise','create','cs-solid','plus')}</div>`);
 preview();
}
function preview(){
 const items=D.templates[$('newFramework').value];
 $('previewList').innerHTML=`<div class="cs-sub"><h4>Faculty focal · ${h(F[+$('newFaculty').value].focal)}</h4><p>${items.length} illustrative requirements</p><ol>${items.map(([x])=>`<li>${h(x)}</li>`).join('')}</ol></div>`;
}
function resetPrompt(){
 openDialog('Reset this demonstration?','Presentation controls',`<p>This removes your local exercises, drafts, uploads and decisions, and restores the five original sample exercises. Other browsers are unaffected.</p><div class="cs-dfoot">${B('Cancel','close','cs-outline')}${B('Reset demo','resetnow','cs-solid','reset')}</div>`,true);
}


async function handle(a){
 const [op,p,k]=a.split(':'),r=view.role,e=current();
 if(busy)return;
 if(op!=='menu'){$('navigation').classList.remove('cs-open');$('shade').hidden=true}
 if(['home','tasks','academic','activity'].includes(op))return go(op);
 switch(op){
  case 'menu':$('shade').hidden=!$('navigation').classList.toggle('cs-open');break;
  case 'close':closeDialog();break;
  case 'roles':rolePicker();break;
  case 'as':{
    const fac=Number($('switchFac').value);
    const x=e.faculty===fac?e:all().find(z=>z.faculty===fac);
    return pickRole(p,x,$('switchPerson').value);
  }
  case 'guide':if(!view.guide&&window.ClearTour?.open)window.ClearTour.open();else guide();break;
  case 'start':closeDialog();view.guide=true;setRole('registrar',mba());render(true);break;
  case 'next':pass(mba(),loop());break;
  case 'task':taskView(findE(p),get(p,k));break;
  case 'pass':pass(selected.e,selected.t);break;
  case 'detail':detail(findE(p));break;
  case 'openfocal':setRole('focal',e);view.scope=e.id;render(true);break;
  case 'filter':view.filter=p;if(r==='registrar'&&view.page==='home'){view.page='tasks';view.scope='all'}render();root.querySelector('.cs-list')?.scrollIntoView({block:'start'});break;
  case 'reset':resetPrompt();break;
  case 'resetnow':{
    busy=true;let removed=true;
    try{await ClearFiles.reset()}catch{removed=false}
    D.reset();ClearLegacy.refresh();view.guide=false;pickRole('registrar',mba());
    notify(removed?'Demo reset. The MBA walkthrough is ready.':'Demo reset. Browser file storage was unavailable.');busy=false;break;
  }
  case 'new':newExercise();break;
  case 'create':{
    const x=D.create(+$('newFaculty').value,$('newFramework').value,$('newProgramme').value,$('newDate').value,r);
    closeDialog();detail(x);notify(`${x.tasks.length} requirements issued to ${F[x.faculty].focal}.`);break;
  }
  case 'sampletext':{
    const t=selected.t;
    $('note').value=t.id==='loop'?D.walkthrough.summary:`The ${selected.e.programme} team has prepared the ${t.title.toLowerCase()} for the current review. The supporting record documents the findings and follow-up actions.`;
    break;
  }
  case 'samplefile':chosenFile=ClearFiles.sample(selected.t);$('upload').value='';showFile();break;
  case 'removefile':chosenFile=null;$('upload').value='';showFile();break;
  case 'download':await ClearFiles.download(p==='draft'?chosenFile:selected.t.submissions.find(x=>x.version===+p)?.file);break;
  case 'do':{
    const {e:x,t}=selected;
    const v={note:$('note')?.value||'',owner:$('owner')?.value,due:$('due')?.value,file:chosenFile};
    if(['remind','escalate','follow'].includes(p))v.note='';
    D.change(x,t,r,p,v);ClearLegacy.refresh();success(x,t,p);break;
  }
 }
}
document.addEventListener('click',ev=>{
 const el=ev.target.closest('[data-act]'),tr=ev.target.closest('tr[data-jump],tr[data-row]');
 if(!el&&!tr)return;
 ev.preventDefault();
 const a=el?el.dataset.act:tr.dataset.jump?'detail:'+tr.dataset.jump:'task:'+tr.dataset.row;
 handle(a).catch(err=>{busy=false;fail(err)});
});
document.addEventListener('change',async ev=>{
 const el=ev.target;
 switch(el.id){
  case 'newFaculty':if(+el.value&&$('newFramework').value==='AACSB')$('newFramework').value='MQA';preview();break;
  case 'newFramework':preview();break;
  case 'switchFac':{const f=F[+el.value];$('switchPerson').innerHTML=options(f.people.map(p=>[p,p]),f.people[0]);$('switchCards').innerHTML=roleCards(f);break}
  case 'exercise':view.scope=el.value;if(findE(el.value))view.eid=el.value;view.filter='all';render();break;
  case 'filter':view.filter=el.value;render();break;
  case 'upload':{
    if(!el.files[0])return;
    const snapshot=selected;busy=true;
    $('fileStatus').textContent='Adding file…';
    try{const file=await ClearFiles.add(el.files[0]);if(snapshot===selected){chosenFile=file;$('formError').hidden=true}}
    catch(err){el.value='';fail(err)}
    finally{busy=false;showFile()}break;
  }
 }
});
document.addEventListener('input',ev=>{
 if(ev.target.id!=='search')return;
 const needle=ev.target.value.toLowerCase().trim();let n=0;
 root.querySelectorAll('tr[data-row]').forEach(row=>{row.hidden=!row.textContent.toLowerCase().includes(needle);if(!row.hidden)n++});
 $('emptySearch').hidden=n!==0;
});
pane.addEventListener('cancel',ev=>{ev.preventDefault();if(!busy)closeDialog()});
pane.addEventListener('click',ev=>{if(ev.target===pane&&!busy){const b=pane.getBoundingClientRect();if(ev.clientX<b.left||ev.clientX>b.right||ev.clientY<b.top||ev.clientY>b.bottom)closeDialog()}});
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&!$('shade').hidden)handle('menu')});
function route(){
 const [id,tid]=location.hash.slice(1).split('/');
 if(['demo','presentation','practice'].includes(id)){
   // The presentation host owns these hashes. Preserve the user's workspace.
   if(!root.firstElementChild)render();
   return;
 }
 if(location.hash)history.replaceState(null,'',location.pathname+location.search);
 if(id==='approvals'){pickRole('approver',mba());return}
 if(findE(id)){
  const e=findE(id);setRole('registrar',e);detail(e);const t=get(id,tid);if(t)taskView(e,t);return;
 }
 if(id==='registrar'){pickRole('registrar',mba());return}
 if(id==='academic'){setRole('registrar',mba());go('academic');return}
 if(id==='switch'){render();rolePicker();return}
 render();
}

function sync(){
 const old=D.state;D.refresh();const recent=D.state;
 if(old.revision!==recent.revision||old.created!==recent.created){
  closeDialog();render();notify('Exercise updated in another tab.');
 }
}
if (D.presenting) {
  // The host changes slides synchronously. No actions on the preview can
  // navigate into the hands-on app or update another tab's session.
  document.addEventListener('click', ev => {
    ev.preventDefault();
    ev.stopImmediatePropagation();
  }, true);
  window.ClearReplay = Object.freeze({
    show({role='registrar', stage=0, drawer=false, fill=false, attach=false, history=false}={}) {
      if (!Object.hasOwn(D.roles, role)) throw new RangeError('Unknown presentation role.');
      closeDialog();
      D.replay.restore(stage);
      view.guide = false;
      setRole(role, mba(), loop().owner);
      if (role === 'approver') view.filter = 'verified';
      render(true);
      if (drawer) {
        taskView(mba(), loop());
        if (role === 'lecturer' && $('fileStatus')) {
          if (fill) $('note').value = D.walkthrough.summary;
          if (attach) {
            chosenFile = D.replay.sample;
            showFile();
          }
        }
        if (history) pane.querySelector('[data-tour="history"]').open = true;
      }
      return D.state;
    }
  });
  window.ClearReplay.show();
} else {
  window.ClearHandsOn = () => {
    closeDialog();
    view.guide = false;
    render();
    guide();
  };
  window.addEventListener('hashchange',route);
  window.addEventListener('storage',ev=>{if(ev.key===D.KEY)sync()});
  window.addEventListener('pageshow',ev=>{if(ev.persisted)sync()});
  route();
}

})();
