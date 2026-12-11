(() => {
  'use strict';
  const presenting = window.parent !== window && new URLSearchParams(location.search).get('present') === '1';
  const replayFiles = new Map();
  const namespace = 'msu-clear:accreditation:demo-files:v1';
  const sampleKey = namespace + ':sample:';
  const samples = new Map();
  const maxSize = 10 * 1024 * 1024;
  const allowed = /\.(pdf|docx|xlsx|png|jpe?g|csv|txt)$/i;
  const missing = 'This attachment is unavailable in this browser. Please attach it again.';
  const uuid = () => Array.from(crypto.getRandomValues(new Uint8Array(16)),
    n => n.toString(16).padStart(2, '0')).join('');

  function filename(name) {
    const clean = String(name || '').split(/[\\/]/).pop()
      .replace(/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069<>:"'&|`?*]/g, '_')
      .replace(/^[. ]+|[. ]+$/g, '');
    if (!allowed.test(clean)) throw new Error('Choose a PDF, DOCX, XLSX, PNG, JPG, CSV or TXT file.');
    return clean.length > 160 ? clean.slice(0, 150) + clean.slice(clean.lastIndexOf('.')) : clean;
  }

  // Open a short-lived connection and report success only after the transaction commits.
  async function useFiles(mode, operation) {
    if (presenting) throw new Error('Presentation files are held in memory.');
    let db;
    try {
      db = await new Promise((resolve, reject) => {
        const request = indexedDB.open(namespace, 1);
        request.onupgradeneeded = () => request.result.createObjectStore('files');
        request.onerror = () => reject(request.error);
        request.onblocked = () => {
          request.onsuccess = () => request.result.close();
          reject(new Error('Storage blocked'));
        };
        request.onsuccess = () => resolve(request.result);
      });
      return await new Promise((resolve, reject) => {
        const transaction = db.transaction('files', mode);
        const request = operation(transaction.objectStore('files'));
        transaction.oncomplete = () => resolve(request.result);
        transaction.onabort = () => reject(transaction.error || request.error);
      });
    } catch (error) {
      if (error && error.name === 'QuotaExceededError') {
        throw new Error('Browser storage is full. Free some space and try again.');
      }
      throw new Error('Local file storage is unavailable. Allow site storage in this browser and try again.');
    } finally {
      if (db) db.close();
    }
  }

  async function add(file) {
    if (!(file instanceof Blob) || !file.size) throw new Error('Choose a non-empty file.');
    if (file.size > maxSize) throw new Error('Choose a file no larger than 10 MiB.');
    const name = filename(file.name);
    const id = 'file-' + uuid();
    const blob = file.slice(0, file.size, 'application/octet-stream');
    if (presenting) replayFiles.set(id, { name, blob });
    else await useFiles('readwrite', store => store.add({ name, blob }, id));
    return { id, name, size: blob.size };
  }

  // Small, generated samples are synchronous. Real uploads only go into IndexedDB.
  function sample(task) {
    if (!task || task.id == null) throw new Error('Select an evidence task first.');
    const loop = task.id === 'loop';
    const ref = String(task.id).replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 60);
    const id = 'sample-' + uuid();
    const name = 'MSU-CLEAR-' + (loop ? 'MBA-LG2-action-plan' : ref) + '.txt';
    const text = [
      'MSU CLEAR | Sample evidence record', 'Demonstration data only', '',
      task.title || 'Accreditation evidence', 'Reference: ' + task.id,
      'Owner: ' + (task.owner || 'Programme coordinator'),
      'Standard: ' + (task.standard || (loop ? '5' : 'For review')),
      task.description || '', '',
      ...(loop ? [
        'MBA | LG2 Analytical Decision-Making | Case analysis',
        'Recorded attainment: 78% against an 80% target. Gap: 2 percentage points.',
        'Intervention: The module lead will run a worked case-analysis exercise.',
        'Students will compare two decisions, justify their choice with data and',
        'receive rubric-based feedback before completing a second case.',
        'Follow-up: 15 March 2027. The programme coordinator will reassess LG2',
        'using the same rubric and compare the new result with the 80% target.',
        'Outcome: Pending reassessment. Recorded attainment remains 78%.'
      ] : [
        'Review note: The owner has prepared this sample for a programme review.',
        'Next step: Check the supporting record against the requirement above,',
        'document any outstanding items and record the reviewer’s decision.',
        'Outcome: Pending review.'
      ]), ''
    ].join('\r\n');
    const record = { name, text };
    if (presenting) samples.set(id, record);
    else {
      try { localStorage.setItem(sampleKey + id, JSON.stringify(record)); }
      catch (_) { samples.set(id, record); }
    }
    return { id, name, size: new Blob([text]).size };
  }

  async function download(meta) {
    const id = meta && meta.id;
    if (typeof id !== 'string' || !/^(file|sample)-[a-f0-9]{32}$/.test(id)) throw new Error(missing);
    let record;
    if (id.startsWith('sample-')) {
      record = samples.get(id);
      if (!record && !presenting) {
        try { record = JSON.parse(localStorage.getItem(sampleKey + id)); }
        catch (_) { throw new Error(missing); }
      }
      if (!record || typeof record.text !== 'string') throw new Error(missing);
      record.blob = new Blob([record.text], { type: 'text/plain;charset=utf-8' });
    } else {
      record = presenting ? replayFiles.get(id) : await useFiles('readonly', store => store.get(id));
    }
    if (!record || !(record.blob instanceof Blob)) throw new Error(missing);
    const link = document.createElement('a');
    link.download = filename(record.name);
    const url = URL.createObjectURL(record.blob);
    try {
      link.href = url;
      document.body.appendChild(link);
      link.click();
    } finally {
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    }
  }

  async function reset() {
    samples.clear();
    if (presenting) { replayFiles.clear(); return; }
    try {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (key && key.startsWith(sampleKey)) localStorage.removeItem(key);
      }
    } catch (_) { /* Samples stay in memory when site storage is disabled. */ }
    await useFiles('readwrite', store => store.clear());
  }

  window.ClearFiles = Object.freeze({ add, download, reset, sample });
})();
