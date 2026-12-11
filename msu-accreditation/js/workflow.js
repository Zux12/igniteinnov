(function model(){
'use strict';
const KEY='msu-clear-demo-v1';
const presenting = ClearLegacy.presenting;
const walkthrough = Object.freeze({
  instructions:'Summarise the case-analysis results, describe the intervention and attach the improvement plan with a reassessment date.',
  summary:'MBA case analysis reached 78% against the 80% target. We will introduce a worked case and rubric-based feedback, then reassess Analytical Decision-Making on 15 March 2027.',
  correction:'Please attach the improvement plan, including the action and reassessment date.',
  verification:'The revised plan includes the intervention and the reassessment date.',
  approval:'Accepted for the evidence file. Reassess Analytical Decision-Making on 15 March 2027.'
});
// The replay has its own clock. Its six events fall after all seeded activity.
const replayEnd = presenting ? Date.now() : 0;
let replayClock = replayEnd;
const now = () => presenting ? replayClock : Date.now();
const roles={registrar:'Registrar',focal:'Faculty Focal',lecturer:'Lecturer',approver:'Dean / QA Approver'};
const faculties=[
  ['Business Management & Professional Studies','FBMP','Dr Farah Aziz','Dr Aina Rahman','Dr Kumar Lee','Dr Johan Tan','Prof Sara Lim'],
  ['Health & Life Sciences','FHLS','Dr Liyana Tan','Dr Maya Aziz','Dr Idris Omar','Dr Grace Lee','Prof Hanif Yusof'],
  ['School of Pharmacy','SPH','Dr Salma Yusof','Dr David Wong','Dr Nadia Lee','Dr Kamal Amir','Prof Dina Noor'],
  ['International Medical School','IMS','Dr Harith Lim','Dr Sarah Ali','Dr Tan Wei','Dr Kumar Shah','Prof Aaron Lee'],
  ['Information Sciences & Engineering','FISE','Dr Amir Hamid','Dr Daniel Yap','Dr Shanti Lee','Dr Farid Musa','Prof Siti Amin']
].map(([name,short,focal,a,b,c,approver],i)=>({id:i,name,short,focal,people:[a,b,c,'Academic Office · '+short],approver}));
const templates={
 'AACSB':[['Strategic objectives and results','Standard 1'],['Faculty qualification evidence','Standard 3'],['Programme curriculum map','Standard 4'],['Assessment results and rubrics','Standard 5'],['Improvement actions and follow-up','Standard 5'],['Research and impact summary','Standard 8']],
 'MQA':[['Programme design and learning outcomes','Area 1'],['Assessment plan and sample rubrics','Area 2'],['Student support records','Area 3'],['Academic staff qualifications','Area 4'],['Learning resources inventory','Area 5'],['Programme management minutes','Area 6'],['Programme monitoring and improvement','Area 7']],
 'Internal review':[['Review objectives and scope','Planning'],['Teaching workload summary','Staffing'],['Learning outcomes and assessment results','Assessment'],['Improvement register','Follow-up'],['Review meeting minutes','Governance']]
};
const today=()=>{const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kuala_Lumpur',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const p=Object.fromEntries(parts.map(x=>[x.type,x.value]));return `${p.year}-${p.month}-${p.day}`};
function offset(days,base=today()){const d=new Date(base+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10)}
const date=s=>s?new Date(s+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'No deadline';
const time=ts=>new Date(ts).toLocaleString('en-GB',{timeZone:'Asia/Kuala_Lumpur',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const actor=(role,e,t)=>({registrar:'Registrar',focal:faculties[e.faculty].focal,lecturer:t?.owner,approver:faculties[e.faculty].approver})[role];
const names={unassigned:'Unassigned',assigned:'Assigned',submitted:'In review',returned:'Returned',verified:'Awaiting approval',approved:'Approved'};
function log(t,role,e,action,note='',past=0){
  t.history.unshift({role,actor:actor(role,e,t),action,note,ts:now()-past,version:t.version});
}
const task=(id,title,standard,due,description)=>({id,title,standard,due,description:description||'Provide a short summary for this review period and attach the supporting record for '+title.toLowerCase()+'.',status:'unassigned',version:0,owner:'',history:[],submissions:[],instructions:'',comment:'',draft:null});
function exercise(id,faculty,framework,programme,due,by){
  const tasks=templates[framework].map(([title,std],i)=>task('t'+(i+1),title,std,due));
  return {id,faculty,framework,programme,due,by,created:now(),tasks};
}
function seedTask(t,e,status,i){
  const f=faculties[e.faculty];t.status=status;
  if(status==='unassigned')return;
  t.owner=f.people[i%4];t.instructions='Include the reporting period and the supporting record for review.';
  log(t,'focal',e,'Assigned to '+t.owner,t.instructions,(18+i)*86400000);
  if(status==='assigned')return;
  t.version=1;
  const sub={version:1,ts:now()-(10+i)*3600000,owner:t.owner,notes:`The ${e.programme} team has collated the ${t.title.toLowerCase()} for the current review. Please see the attached sample record.`,file:ClearFiles.sample(t)};
  t.submissions.push(sub);log(t,'lecturer',e,'Evidence submitted',sub.notes,(10+i)*3600000);
  if(status==='submitted')return;
  if(status==='returned'){t.comment='Please include the reporting period and an updated, dated copy of the supporting document.';log(t,'focal',e,'Returned for correction',t.comment,(8+i)*3600000);return}
  log(t,'focal',e,'Verified and sent for approval','Supporting record reviewed.',(5+i)*3600000);
  if(status==='approved')log(t,'approver',e,'Evidence approved','Accepted for the review file.',(1+i)*3600000);
}
function seed(){
  const mba=exercise('mba',0,'AACSB','MBA',offset(24),'registrar');
  mba.tasks=ClearLegacy.base.map((row,i)=>{
    const isLoop=row.id===14;
    const t=task(isLoop?'loop':'ev'+row.id,row.title,'Standard '+row.standard,offset(isLoop?5:([10,24].includes(row.id)?-2:9+i%10)),isLoop?'MBA · Analytical Decision-Making reached 78% against an 80% target. Document the improvement action, supporting evidence and reassessment date.':undefined);
    t.evidenceId=row.id;t.unit=row.owner;
    const status=row.status==='Available'?'approved':row.status==='Pending Approval'?'verified':({5:'submitted',6:'returned',10:'assigned',14:'unassigned',19:'submitted',24:'assigned'})[row.id]||'assigned';
    seedTask(t,mba,status,i);
    return t;
  });
  const more=[
    ['health',1,'MQA','Biomedical Science',32,['approved','approved','approved','approved','verified','approved','submitted']],
    ['pharm',2,'MQA','Pharmacy',12,['approved','returned','submitted','assigned','approved','unassigned','verified']],
    ['med',3,'Internal review','Medicine',41,['approved','approved','approved','verified','approved']],
    ['tech',4,'MQA','Information Technology',28,['approved','verified','approved','submitted','assigned','approved','approved']]
  ].map(([id,f,fw,p,d,ss])=>{
    const e=exercise(id,f,fw,p,offset(d),'focal');
    e.tasks.forEach((t,i)=>{t.due=offset(id==='pharm'&&[1,3,5].includes(i)?-1-i:Math.min(d,8+i));seedTask(t,e,ss[i],i)});
    return e;
  });
  return {exercises:[mba,...more],created:now(),revision:0};
}
const read=()=>{if(presenting)return null;try{const x=JSON.parse(localStorage.getItem(KEY));if(x?.exercises?.some(e=>e.id==='mba'))return x}catch{}return null};
let state=read()||seed();
let durable=true;
function save(){
  state.revision++;
  if(presenting)return;
  try{localStorage.setItem(KEY,JSON.stringify(state));durable=true}catch{durable=false}
}
if(!presenting&&!read())save();
const overdue=t=>t.status!=='approved'&&t.due<today();
function match(t,filter){
  if(!filter||filter==='all')return true;
  if(filter==='overdue')return overdue(t);
  if(filter==='sent')return ['submitted','verified','approved'].includes(t.status);
  if(filter==='open')return t.status!=='approved';
  if(filter==='todo')return ['returned','assigned','unassigned'].includes(t.status);
  return t.status===filter;
}
function stats(tasks){const result={total:tasks.length};for(const k of [...Object.keys(names),'sent','overdue','open','todo'])result[k]=tasks.filter(t=>match(t,k)).length;return result}
const allowed={assign:['focal','unassigned','assigned'],submit:['lecturer','assigned','returned'],draft:['lecturer','assigned','returned'],verify:['focal','submitted'],return:['focal','submitted'],approve:['approver','verified'],reject:['approver','verified'],remind:['focal','assigned','returned'],escalate:['focal','assigned','returned','submitted','verified'],follow:['registrar','unassigned','assigned','returned','submitted','verified']};
function checkFresh(){const current=read();if(durable&&current&&(current.created!==state.created||current.revision!==state.revision))throw Error('This exercise changed in another tab. Reopen the task to use the latest version.')}
function change(e,t,role,action,v={}){
  checkFresh();
  const a=allowed[action];
  if(!a||a[0]!==role||!a.slice(1).includes(t.status)||!e.tasks.includes(t)||!state.exercises.includes(e))throw Error('This action is unavailable at the current stage.');
  const reason=(v.note||'').trim();
  if(['return','reject'].includes(action)&&!reason)throw Error('Please explain what needs to be corrected.');
  switch(action){
    case 'assign':{
      if(!faculties[e.faculty].people.includes(v.owner)||!v.due||v.due>e.due||v.due<today()||!reason)throw Error('Select a contributor, a valid deadline and instructions.');
      if(t.owner!==v.owner)t.draft=null;
      t.due=v.due;t.owner=v.owner;t.instructions=reason;t.status='assigned';log(t,role,e,'Assigned to '+t.owner,`${reason} · Due ${date(t.due)}`);break;
    }
    case 'draft':
      t.draft={notes:reason,file:v.file||null};log(t,role,e,'Draft saved');break;
    case 'submit':{
      if(!reason)throw Error('Enter a summary of the evidence.');
      if(t.status==='returned'&&!v.file)throw Error('Attach the corrected evidence before resubmitting.');
      t.version++;
      t.submissions.push({version:t.version,ts:now(),owner:t.owner,notes:reason,file:v.file||null});
      t.status='submitted';t.comment='';t.draft=null;
      log(t,role,e,t.version===1?'Evidence submitted':'Evidence resubmitted',v.file?.name||'Summary only · attachment outstanding');break;
    }
    case 'verify':
      if(!t.submissions.at(-1)?.file)throw Error('Return the submission for its missing attachment.');
      t.status='verified';log(t,role,e,'Verified and sent for approval',reason);break;
    case 'return':case 'reject':
      t.status='returned';t.comment=reason;t.draft=null;log(t,role,e,'Returned for correction',reason);break;
    case 'approve':
      if(!t.submissions.at(-1)?.file)throw Error('The supporting evidence is missing.');
      t.status='approved';log(t,role,e,'Evidence approved',reason);break;
    case 'remind':log(t,role,e,'Reminder for '+t.owner,reason||'Please review the task and submit by '+date(t.due)+'.');break;
    case 'follow':log(t,role,e,'Follow-up requested from faculty focal',reason||'Please confirm progress and the planned completion date.');break;
    case 'escalate':log(t,role,e,'Escalated to Registrar',reason||'Faculty requests assistance with this item.');break;
  }
  save();
}
function create(faculty,framework,programme,due,by){
  checkFresh();
  if(!faculties[faculty]||!templates[framework]||!programme.trim()||due<today()||!['registrar','focal'].includes(by))throw Error('Complete the exercise details.');
  const e=exercise('ex'+Date.now().toString(36),faculty,framework,programme.trim(),due,by);
  for(const t of e.tasks)log(t,by,e,'Exercise opened',`Checklist issued to ${faculties[faculty].focal}`);
  state.exercises.unshift(e);save();return e;
}
// Build all steps with the same validation and actions as the hands-on exercise.
// Keep the snapshots private so going back never edits a later step.
function makeReplay() {
  const copy = value => JSON.parse(JSON.stringify(value));
  const exercise = state.exercises.find(e => e.id === 'mba');
  const t = exercise.tasks.find(t => t.id === 'loop');
  const snapshots = [copy(state)];
  const sample = ClearFiles.sample({...t, owner:faculties[exercise.faculty].people[0]});
  const steps = [
    ['focal', 'assign', {owner:faculties[exercise.faculty].people[0], due:t.due, note:walkthrough.instructions}],
    ['lecturer', 'submit', {note:walkthrough.summary}],
    ['focal', 'return', {note:walkthrough.correction}],
    ['lecturer', 'submit', {note:walkthrough.summary, file:sample}],
    ['focal', 'verify', {note:walkthrough.verification}],
    ['approver', 'approve', {note:walkthrough.approval}]
  ];
  steps.forEach(([role, action, values], index) => {
    replayClock = replayEnd - (steps.length - index - 1) * 5 * 60000;
    change(exercise, t, role, action, values);
    snapshots.push(copy(state));
  });
  function restore(stage) {
    if (!Number.isInteger(stage) || !snapshots[stage]) throw new RangeError('Unknown presentation stage.');
    state = copy(snapshots[stage]);
    return state;
  }
  restore(0);
  return Object.freeze({restore, sample: Object.freeze(sample)});
}
const replay = presenting ? makeReplay() : null;
window.ClearDemo={KEY,roles,names,faculties,templates,date,time,today,offset,actor,stats,match,overdue,change,create,presenting,replay,walkthrough,
  get state(){return state},get durable(){return durable},reset(){state=seed();save()},refresh(){const r=read();if(r)state=r}};
})();
