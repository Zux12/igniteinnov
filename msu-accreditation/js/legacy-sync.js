// Shared MBA inventory. Each page reads it afresh, including after back navigation.
(() => {
  'use strict';
  const key = 'msu-clear-demo-v1';
  const presenting = window.parent !== window && new URLSearchParams(location.search).get('present') === '1';
  const base = [
    {"id": 1, "standard": 1, "title": "Strategic Plan 2026-2030", "owner": "Dean's Office", "year": "2025/2026", "status": "Available", "version": "1.0", "action": "No immediate action required."},
    {"id": 2, "standard": 1, "title": "Strategic KPI Monitoring Report", "owner": "Dean's Office", "year": "2025/2026", "status": "Available", "version": "1.0", "action": "No immediate action required."},
    {"id": 3, "standard": 1, "title": "Continuous Improvement Action Register", "owner": "Quality Unit", "year": "2025/2026", "status": "Pending Approval", "version": "0.9", "action": "Obtain final approval before accreditation review."},
    {"id": 4, "standard": 2, "title": "Annual Resource Allocation Report", "owner": "Administration", "year": "2025/2026", "status": "Available", "version": "1.0", "action": "No immediate action required."},
    {"id": 5, "standard": 2, "title": "Digital and Learning Resources Inventory", "owner": "Administration", "year": "2025/2026", "status": "Requires Update", "version": "0.8", "action": "Update current digital-resource inventory."},
    {"id": 6, "standard": 3, "title": "Faculty Sufficiency and Qualification Summary", "owner": "AACSB Unit", "year": "2025/2026", "status": "Requires Update", "version": "1.0", "action": "Validate faculty classifications and records requiring review."},
    {"id": 7, "standard": 3, "title": "Faculty CV Repository", "owner": "Faculty Affairs", "year": "2025/2026", "status": "Available", "version": "2.1", "action": "No immediate action required."},
    {"id": 8, "standard": 3, "title": "Academic Qualification Evidence", "owner": "Faculty Affairs", "year": "2025/2026", "status": "Available", "version": "1.4", "action": "No immediate action required."},
    {"id": 9, "standard": 3, "title": "Teaching Load Report", "owner": "Academic Office", "year": "2025/2026", "status": "Available", "version": "1.0", "action": "No immediate action required."},
    {"id": 10, "standard": 3, "title": "Professional Engagement Supporting Evidence", "owner": "Faculty Affairs", "year": "2025/2026", "status": "Missing", "version": "-", "action": "Assign owner and compile professional-engagement evidence."},
    {"id": 11, "standard": 4, "title": "Programme Curriculum Map", "owner": "Academic Office", "year": "2025/2026", "status": "Available", "version": "1.3", "action": "No immediate action required."},
    {"id": 12, "standard": 4, "title": "Curriculum Review Committee Minutes", "owner": "Academic Office", "year": "2025/2026", "status": "Available", "version": "1.0", "action": "No immediate action required."},
    {"id": 13, "standard": 5, "title": "AoL Assessment Plan", "owner": "AoL Committee", "year": "2025/2026", "status": "Available", "version": "1.1", "action": "No immediate action required."},
    {"id": 14, "standard": 5, "title": "Closing-the-Loop Evidence", "owner": "Programme Coordinators", "year": "2025/2026", "status": "Requires Update", "version": "0.7", "action": "Update improvement actions and supporting evidence."},
    {"id": 15, "standard": 5, "title": "Assessment Results and Rubrics", "owner": "AoL Committee", "year": "2025/2026", "status": "Available", "version": "1.0", "action": "No immediate action required."},
    {"id": 16, "standard": 6, "title": "Student Progression and Completion Report", "owner": "Academic Office", "year": "2025/2026", "status": "Available", "version": "1.0", "action": "No immediate action required."},
    {"id": 17, "standard": 6, "title": "Graduate Outcome Summary", "owner": "Alumni / Industry Engagement", "year": "2025/2026", "status": "Pending Approval", "version": "0.9", "action": "Complete review and approve latest outcome summary."},
    {"id": 18, "standard": 7, "title": "Teaching Evaluation Summary", "owner": "Academic Office", "year": "2025/2026", "status": "Available", "version": "1.0", "action": "No immediate action required."},
    {"id": 19, "standard": 7, "title": "Teaching Innovation Evidence", "owner": "Faculty Affairs", "year": "2025/2026", "status": "Requires Update", "version": "0.8", "action": "Add latest teaching innovation activities."},
    {"id": 20, "standard": 8, "title": "Publication and Citation Summary", "owner": "Research Unit", "year": "2025/2026", "status": "Available", "version": "1.0", "action": "No immediate action required."},
    {"id": 21, "standard": 8, "title": "Research Grants and Consultancy Evidence", "owner": "Research Unit", "year": "2025/2026", "status": "Available", "version": "1.0", "action": "No immediate action required."},
    {"id": 22, "standard": 9, "title": "Industry Engagement Portfolio", "owner": "Industry Engagement", "year": "2025/2026", "status": "Available", "version": "1.1", "action": "No immediate action required."},
    {"id": 23, "standard": 9, "title": "Internationalisation Evidence", "owner": "International Office", "year": "2025/2026", "status": "Pending Approval", "version": "0.9", "action": "Approve latest internationalisation evidence."},
    {"id": 24, "standard": 9, "title": "Societal Impact / SDG Evidence", "owner": "Industry Engagement", "year": "2025/2026", "status": "Missing", "version": "-", "action": "Compile and map societal-impact evidence to relevant initiatives."}
  ];
  const items = [];
  const stats = {};
  const subscribers = new Set();
  const steps = {
    unassigned: ['Unassigned', 'The faculty focal assigns the evidence request to a contributor.'],
    assigned: ['Assigned', 'The contributor prepares and submits the requested evidence.'],
    submitted: ['Submitted', 'The faculty focal reviews the submission and verifies it or requests corrections.'],
    returned: ['Returned', 'The contributor addresses the review comments and resubmits the evidence.'],
    verified: ['Verified', 'The evidence is awaiting final approval.'],
    approved: ['Approved', 'The approved evidence counts towards the available inventory.']
  };
  function project(record, task) {
    const original = record.status === 'Available' ? 'approved' :
      record.status === 'Pending Approval' ? 'verified' : 'unassigned';
    const stage = Object.hasOwn(steps, task?.status) ? task.status : original;
    const status = stage === 'approved' ? 'Available' :
      stage === 'verified' ? 'Pending Approval' :
      record.status === 'Missing' ? 'Missing' : 'Requires Update';
    const version = Number.isSafeInteger(task?.version) && task.version > 0 ? task.version : 0;
    const taskId = record.id === 14 ? 'loop' : 'ev' + record.id;
    return {
      ...record, status, stage, revision: version,
      stageText: steps[stage][0],
      next: steps[stage][1],
      url: 'index.html#mba/' + taskId
    };
  }
  function refresh() {
    let tasks;
    try {
      const session = presenting ? window.parent.ClearTourState : JSON.parse(localStorage.getItem(key));
      tasks = session?.exercises?.find(exercise => exercise.id === 'mba')?.tasks;
    } catch { /* Fall back to the sample inventory when storage is unavailable. */ }
    const byId = new Map();
    if (Array.isArray(tasks)) {
      for (const task of tasks) {
        if (!task) continue;
        const id = task.id === 'loop' ? 14 : task.evidenceId;
        if (Number.isInteger(id)) byId.set(id, task);
      }
    }
    const current = base.map(record => project(record, byId.get(record.id)));
    if (items.length && items.every((old,i) => old.stage === current[i].stage &&
      old.revision === current[i].revision && old.url === current[i].url)) return;
    items.splice(0, items.length, ...current);
    const count = status => items.filter(item => item.status === status).length;
    const total = items.length, available = count('Available');
    Object.assign(stats, {
      total, available, update: count('Requires Update'), pending: count('Pending Approval'),
      missing: count('Missing'), gaps: total - available, percent: Math.round(available / total * 100)
    });
    for (const render of subscribers) render();
  }
  function subscribe(render) {
    subscribers.add(render);
    render();
  }
  function standard(number) {
    const list = items.filter(item => item.standard === number);
    const available = list.filter(item => item.status === 'Available').length;
    return { list, available, total: list.length, gaps: list.length - available };
  }
  function loop() { return items.find(item => item.id === 14); }
  function loopSummary() {
    const item = loop();
    return 'MBA · Standard 5 · Closing-the-Loop Evidence — ' + item.stageText +
      (item.revision ? ' · v' + item.revision : '') + ' · ' + item.status;
  }

  window.ClearLegacy = {base, items, stats, loop, standard, loopSummary, subscribe, refresh, presenting};
  refresh();
  window.addEventListener('pageshow', refresh);
  if (!presenting) window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) refresh();
  });

  // This marker is present on the five MBA detail pages only.
  const summary = document.getElementById('mbaWorkflow');
  if (summary) subscribe(() => {
    const item = loop();
    summary.innerHTML = '<div style="flex:1 1 290px"><strong style="font-size:13px">' +
      loopSummary() + '</strong><p style="font-size:12px;line-height:1.5;margin-top:4px;color:#505762">' +
      (item.stage === 'approved' ? 'Reassess analytical decision-making in the next cycle. The latest result remains 78% against an 80% target.' : item.next) +
      '</p></div><a class="btn secondary" style="text-decoration:none" href="index.html#mba/loop">Open MBA task ↗</a>';
  });
})();
