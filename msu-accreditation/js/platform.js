
const facultyData = Array.isArray(window.SURIA_FACULTY_DATA) ? window.SURIA_FACULTY_DATA : [];

function esc(value){
  return String(value ?? "").replace(/[&<>"']/g, m => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[m]));
}

function pct(n,d){ return d ? (n/d*100) : 0; }

function getFacultyStats(){
  const total = facultyData.length;
  const female = facultyData.filter(r => r.gender === "Female").length;
  const male = facultyData.filter(r => r.gender === "Male").length;
  const phd = facultyData.filter(r => String(r.highestDegree || "").trim().toLowerCase() === "phd").length;
  const mt = facultyData.filter(r => r.mastersTeaching === "MT").length;
  const validTeaching = facultyData.map(r => Number(r.teachingTime)).filter(Number.isFinite);
  const avgTeaching = validTeaching.length ? validTeaching.reduce((a,b)=>a+b,0)/validTeaching.length : 0;
  const validYear = facultyData.filter(r => Number.isFinite(Number(r.degreeYear)) && r.degreeYear !== null && r.degreeYear !== "").length;
  const disciplines = {};
  const ranks = {1:0,2:0,3:0};
  facultyData.forEach(r => {
    const d = String(r.discipline || "Unspecified").trim();
    disciplines[d] = (disciplines[d] || 0) + 1;
    const rc = Number(r.rankCode);
    if (ranks[rc] !== undefined) ranks[rc]++;
  });
  return {total,female,male,phd,mt,avgTeaching,validYear,reviewYear:total-validYear,disciplines,ranks};
}

function renderDashboardFromData(){
  if(!facultyData.length) return;
  const s = getFacultyStats();
  const set = (id,val) => { const el=document.getElementById(id); if(el) el.textContent=val; };

  set("facultyCount", s.total);
  set("disciplineCount", Object.keys(s.disciplines).length);
  set("phdPct", pct(s.phd,s.total).toFixed(0)+"%");
  set("phdSub", s.phd+" of "+s.total+" records in sample dataset");
  set("mtCount", s.mt);
  set("avgTeaching", s.avgTeaching.toFixed(0));
  set("genderTotal", s.total);
  set("femaleCount", s.female);
  set("maleCount", s.male);
  set("femalePct", pct(s.female,s.total).toFixed(1)+"%");
  set("rank1Count", s.ranks[1]);
  set("rank2Count", s.ranks[2]);
  set("rank3Count", s.ranks[3]);
  set("loadedCount", s.total+" / "+s.total);
  set("degreeComplete", s.phd+" / "+s.total);
  set("validYearCount", s.validYear+" / "+s.total);
  set("reviewYearCount", s.reviewYear);

  const disciplineBars = document.getElementById("disciplineBars");
  if(disciplineBars){
    const sorted = Object.entries(s.disciplines).sort((a,b)=>b[1]-a[1]);
    const max = sorted.length ? sorted[0][1] : 1;
    disciplineBars.innerHTML = sorted.map(([name,count]) => `
      <div class="bar-row">
        <div class="bar-label" title="${esc(name)}">${esc(name)}</div>
        <div class="bar-track"><div class="bar-fill" style="width:${(count/max*100).toFixed(0)}%"></div></div>
        <div class="bar-value">${count}</div>
      </div>
    `).join("");
  }

  const donut = document.querySelector("#dashboard .donut");
  if(donut){
    const fp = pct(s.female,s.total);
    donut.style.background = `conic-gradient(var(--purple) 0 ${fp}%, #dedede ${fp}% 100%)`;
  }

  renderFacultyRows("dashboardFacultyBody", facultyData.slice(0,5), true);
}

function facultyStatus(r){
  return Number.isFinite(Number(r.degreeYear)) && r.degreeYear !== null && r.degreeYear !== "" ? "Validated" : "Review";
}

function renderFacultyRows(targetId, rows, compact=false){
  const body = document.getElementById(targetId);
  if(!body) return;

  if(compact){
    body.innerHTML = rows.map(r => {
      const st = facultyStatus(r);
      return `<tr>
        <td>${String(r.dummyName).padStart(4,"0")}</td>
        <td>${esc(r.gender)}</td>
        <td>${esc(r.designation)}</td>
        <td>${esc(r.teachingTime)}</td>
        <td>${r.mastersTeaching === "MT" ? "MT" : "—"}</td>
        <td>${esc(r.discipline)}</td>
        <td>${esc(r.highestDegree)}</td>
        <td>${r.degreeYear ?? "Requires Review"}</td>
        <td><span class="badge ${st==="Validated" ? "good":"review"}">${st.toUpperCase()}</span></td>
      </tr>`;
    }).join("");
  } else {
    body.innerHTML = rows.map((r,i) => `<tr>
      <td>${String(r.dummyName).padStart(4,"0")}</td>
      <td>${esc(r.gender)}</td>
      <td>${esc(r.designation)}</td>
      <td>${esc(r.teachingTime)}</td>
      <td>${esc(r.discipline)}</td>
      <td>${esc(r.highestDegree)}</td>
      <td>${r.degreeYear ?? "Review"}</td>
      <td><button class="btn secondary viewFacultyDynamic" data-index="${facultyData.indexOf(r)}">View</button></td>
    </tr>`).join("");

    body.querySelectorAll(".viewFacultyDynamic").forEach(btn => btn.addEventListener("click", () => {
      const r = facultyData[Number(btn.dataset.index)];
      openModal("Faculty Profile", `
        <strong>Sample Faculty ID:</strong> ${String(r.dummyName).padStart(4,"0")}<br>
        <strong>Reference ID:</strong> ${esc(r.referenceId)}<br>
        <strong>Gender:</strong> ${esc(r.gender)}<br>
        <strong>Designation:</strong> ${esc(r.designation)}<br>
        <strong>Rank:</strong> ${esc(r.rank)}<br>
        <strong>Teaching Time:</strong> ${esc(r.teachingTime)}<br>
        <strong>Master's Teaching:</strong> ${r.mastersTeaching || "—"}<br>
        <strong>Doctoral Teaching/Mentoring:</strong> ${r.doctoralTeachingMentoring || "—"}<br>
        <strong>Discipline:</strong> ${esc(r.discipline)}<br>
        <strong>Sub-discipline:</strong> ${esc(r.subDiscipline)}<br>
        <strong>Highest Degree:</strong> ${esc(r.highestDegree)}<br>
        <strong>Degree Year:</strong> ${r.degreeYear ?? "Requires Review"}
      `);
    }));
  }
}

function renderFullFacultyRegistry(filter=""){
  const q = filter.trim().toLowerCase();
  const rows = !q ? facultyData : facultyData.filter(r =>
    Object.values(r).some(v => String(v ?? "").toLowerCase().includes(q))
  );
  renderFacultyRows("facultyRegistryBody", rows, false);
}

if (!document.getElementById("clearApp")) {
const titles={
dashboard:"MSU CLEAR Executive Dashboard",faculty:"Faculty & Academic",sufficiency:"Faculty Sufficiency",
aol:"AoL & Curriculum",aacsb:"AACSB Readiness",evidence:"Evidence Repository",research:"Research & Impact",
reports:"Reports",ai:"CLEAR AI",data:"Data Centre",admin:"Administration"
};

const navItems=[...document.querySelectorAll(".nav-item[data-page]")];
const pages=[...document.querySelectorAll(".page")];
const topTitle=document.getElementById("topTitle");

function showPage(id){
pages.forEach(p=>p.classList.toggle("active",p.id===id));
navItems.forEach(n=>n.classList.toggle("active",n.dataset.page===id));
topTitle.textContent=titles[id]||"MSU CLEAR";
window.scrollTo({top:0,behavior:"smooth"});
}
navItems.forEach(n=>n.addEventListener("click",()=>showPage(n.dataset.page)));

const modalBackdrop=document.getElementById("modalBackdrop");
const modalTitle=document.getElementById("modalTitle");
const modalBody=document.getElementById("modalBody");
function openModal(title,body){modalTitle.textContent=title;modalBody.innerHTML=body;modalBackdrop.classList.add("show")}
function closeModal(){modalBackdrop.classList.remove("show")}
document.getElementById("closeModal").addEventListener("click",closeModal);
modalBackdrop.addEventListener("click",e=>{if(e.target===modalBackdrop)closeModal()});

const toast=document.getElementById("toast");
function showToast(msg){toast.textContent=msg;toast.classList.add("show");setTimeout(()=>toast.classList.remove("show"),2200)}



const stdBodies={
1:"Illustrative readiness view for strategic planning evidence, goals, monitoring and continuous improvement.",
2:"Illustrative readiness view for physical, virtual and financial resource evidence.",
3:"This prototype highlights faculty-related attention items. The sample dataset contains 98 faculty records, with 13 degree-year records requiring review. Final faculty sufficiency and qualification calculations require MSU rule validation.",
4:"Illustrative curriculum mapping and programme management readiness.",
5:"Illustrative Assurance of Learning readiness, including assessment completion and closing-the-loop evidence.",
6:"Illustrative learner progression and success readiness view.",
7:"Illustrative teaching effectiveness readiness view.",
8:"Illustrative scholarship and research-impact readiness view.",
9:"Illustrative engagement, societal impact and external impact readiness view."
};
document.querySelectorAll(".standard-card").forEach(card=>card.addEventListener("click",()=>{
const s=card.dataset.standard;
openModal("AACSB Standard "+s,stdBodies[s]+"<br><br><strong>Prototype note:</strong> readiness percentages are demo values and are not compliance determinations.");
}));

document.querySelectorAll(".demoAction").forEach(b=>b.addEventListener("click",()=>showToast("Prototype action opened successfully.")));
document.getElementById("uploadEvidence").addEventListener("click",()=>openModal("Add Evidence","In the production system, authorised users could upload or link evidence, assign an owner, map it to an accreditation standard, record review dates and maintain an audit trail."));

document.querySelectorAll(".generateReport").forEach(btn=>btn.addEventListener("click",()=>{
const name=btn.dataset.report;
document.getElementById("reportOutput").innerHTML="<strong>"+name+"</strong><br><br>Demonstration report generated by MSU CLEAR from sample data. In production this output can be configured for PDF/Excel export and MSU-approved reporting templates.";
showToast(name+" generated");
}));

document.getElementById("askAI").addEventListener("click",askAI);
document.getElementById("aiInput").addEventListener("keydown",e=>{if(e.key==="Enter")askAI()});
function askAI(){
const input=document.getElementById("aiInput");
const q=input.value.trim(); if(!q)return;
const box=document.getElementById("chatBox");
const u=document.createElement("div");u.className="message user";u.textContent=q;box.appendChild(u);
const b=document.createElement("div");b.className="message bot";
let answer="Based on this prototype, management should first review data-quality exceptions and then validate the accreditation rule set before relying on calculated readiness scores.";
if(q.toLowerCase().includes("faculty"))answer="The prototype currently contains 98 sample faculty records. All show PhD as the highest degree, while 13 records require degree-year review. Faculty sufficiency classifications remain illustrative until MSU rules are confirmed.";
if(q.toLowerCase().includes("evidence"))answer="The evidence repository prototype is designed to identify available, outdated and missing evidence by accreditation standard and responsible owner.";
if(q.toLowerCase().includes("standard 3"))answer="Standard 3 is intentionally shown as an attention area in the demo. The current sample-data issue is the 13 degree-year records requiring review; all other readiness scoring is illustrative.";
b.textContent=answer;box.appendChild(b);box.scrollTop=box.scrollHeight;input.value="";
}

document.getElementById("simulateImport").addEventListener("click",()=>{
const f=document.getElementById("fileInput").files[0];
const s=document.getElementById("importStatus");s.style.display="block";
s.textContent=f?("Simulated import complete for "+f.name+". Production CLEAR would validate, map and reconcile the file before updating dashboards."):"Select a file first.";
});

document.getElementById("createUser").addEventListener("click",()=>{
const name=document.getElementById("adminName").value.trim();
showToast(name?("Prototype user "+name+" created."):"Enter a user name first.");
});


const facultySearchEl = document.getElementById("facultySearch");
if(facultySearchEl){
  facultySearchEl.addEventListener("input", e => renderFullFacultyRegistry(e.target.value));
}

}
renderDashboardFromData();
renderFullFacultyRegistry();
