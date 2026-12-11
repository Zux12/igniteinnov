// The guide calls show() after its same-origin module frame has loaded.
(() => {
  'use strict';
  if (window === window.parent || new URLSearchParams(location.search).get('present') !== '1') return;
  const root = document.documentElement;
  root.classList.add('clear-chapter');
  const byId = id => document.getElementById(id);
  const presentation = {};
  const forecast = document.querySelector('.forecast-panel');

  if (forecast) {
    // Retain the module's own forecast figures and give them a common 0–100 scale.
    forecast.id = 'chapterForecast';
    forecast.querySelector('h4').textContent = 'Illustrative forecast · 15 December';
    const roles = {
      'Target-Date Forecast': ['pace', 'At the current pace'],
      'Desired Target': ['goal', 'Readiness target'],
      'Projected Gap': ['gap', 'Projected shortfall']
    };
    for (const row of forecast.querySelectorAll('.fp-row')) {
      const label = row.querySelector('small');
      const entry = roles[label.textContent];
      if (!entry) { row.hidden = true; continue; }
      const [role, title] = entry;
      row.dataset.series = role;
      label.textContent = title;
      if (role !== 'gap') {
        const value = parseFloat(row.querySelector('strong').textContent);
        row.style.setProperty('--portion', value + '%');
      }
    }

    const simulator = byId('fs').closest('.card');
    simulator.id = 'chapterScenario';
    const sliders = ['fs', 'ms', 'ps', 'us'].map(byId);
    const panel = byId('sf').closest('.insight');
    const scale = document.createElement('div');
    scale.className = 'chapter-scale';
    scale.setAttribute('aria-hidden', 'true');
    scale.innerHTML = '<span></span><i></i>';
    byId('sf').after(scale);
    const target = document.createElement('div');
    target.className = 'chapter-target';
    target.textContent = 'Target 90%';
    scale.after(target);

    function displayResult() {
      const score = parseFloat(byId('sf').textContent);
      scale.style.setProperty('--portion', score + '%');
      panel.classList.toggle('reached', score >= 90);
      byId('st').textContent = score >= 90 ? 'Target reached in this scenario.' :
        (90 - score) + ' points below the target.';
    }
    for (const slider of sliders) {
      slider.setAttribute('aria-label', slider.previousElementSibling.querySelector('span').textContent);
      slider.addEventListener('input', displayResult);
    }
    function setScenario(recover) {
      // The three evidence controls contribute 5, 3 and 4 points respectively.
      // Leave the faculty control at zero and use the actual remaining inventory.
      for (const slider of sliders) {
        slider.value = recover && slider.id !== 'fs' ? slider.max : slider.min;
      }
      window.scenario();
      displayResult();
      return simulator;
    }
    presentation.forecast = () => { setScenario(false); return forecast; };
    presentation.scenario = () => setScenario(false);
    presentation.recovery = () => setScenario(true);
  } else {
    const card = document.querySelector('[data-report="executive"]').closest('.report-card');
    card.id = 'chapterReport';
    const output = byId('output');
    const empty = output.innerHTML;
    function focusBrief() {
      if (byId('chapterBrief')) return byId('chapterBrief');
      const strip = output.querySelector('.summary-strip');
      const summary = document.createElement('section');
      summary.id = 'chapterBrief';
      summary.setAttribute('aria-label', 'Management Executive Brief');
      // Spotlight the header and the actual generated totals. Keep the detailed
      // findings below this section so the full brief remains in the document.
      for (const part of Array.from(output.children)) {
        summary.appendChild(part);
        if (part === strip) break;
      }
      const stats = window.ClearLegacy.stats;
      summary.querySelector('p').textContent =
        stats.available + ' of ' + stats.total + ' evidence items approved. ' +
        stats.gaps + ' gaps remain.';
      strip.children[2].querySelector('small').textContent = 'Evidence approved';
      strip.children[3].querySelector('small').textContent = 'Open gaps';
      const status = document.createElement('p');
      status.className = 'chapter-status';
      status.textContent = 'MBA · Closing-the-Loop Evidence · ' + window.ClearLegacy.loop().stageText;
      summary.appendChild(status);
      output.prepend(summary);
      return summary;
    }
    presentation.report = () => {
      currentReport = '';
      output.innerHTML = empty;
      return card;
    };
    presentation.brief = () => {
      window.generate('executive');
      return focusBrief();
    };
    window.ClearLegacy.subscribe(() => {
      if (currentReport === 'executive' && root.dataset.chapter === 'brief') focusBrief();
    });
  }

  window.ClearChapter = Object.freeze({
    show(scene) {
      if (!Object.prototype.hasOwnProperty.call(presentation, scene)) return null;
      root.dataset.chapter = scene;
      window.ClearLegacy.refresh();
      return presentation[scene]();
    }
  });
})();
