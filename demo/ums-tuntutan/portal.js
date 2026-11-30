'use strict';

const drawings = {
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.1"/>',
  book:'<path d="M3 4c3.5-1 6-.1 9 1.8C15 .9 20.5 4 21 4v14c-3.7-1.2-6.3-.5-9 1.5C9.4 17.5 6.5 17 3 18zM12 6v13"/>',
  external:'<path d="M14 4h6v6m0-6L10 14m1-9H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-5"/>',
  list:'<path d="m3 6 1.5 1.5L7 5m3 2h10M3 12l1.5 1.5L7 11m3 2h10M3 18l1.5 1.5L7 17m3 2h10"/>',
  reset:'<path d="M3 4v6h6"/><path d="M4 9a8 8 0 1 1 .8 8"/>',
  user:'<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20c0-3.5 3-6 7.5-6s7.5 2.5 7.5 6"/>',
  home:'<path d="m3 10 9-7 9 7M5 9v11h14V9m-9 11v-7h4v7"/>',
  flask:'<path d="M9 3h6m-5 0v6L4.8 18A2 2 0 0 0 6.5 21h11a2 2 0 0 0 1.7-3L14 9V3m-6.6 11h9.2"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  folder:'<path d="M3 7V5a1 1 0 0 1 1-1h6l2 3h8a1 1 0 0 1 1 1v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/>',
  file:'<path d="M5 3h9l5 5v13H5zM14 3v6h5M8 13h8m-8 4h6"/>',
  receipt:'<path d="M5 3l2 1.5L9.5 3 12 4.5 14.5 3 17 4.5 19 3v18l-2-1.5-2.5 1.5-2.5-1.5L9.5 21 7 19.5 5 21zM8 9h8m-8 4h8m-8 4h5"/>',
  scale:'<path d="M12 3v17m-4 1h8M3 7l9-2 9 2m-16 0-3 7h6L5 7zm14 0-3 7h6l-3-7z"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  checkCircle:'<circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/>',
  alert:'<path d="m10.4 4.7-8 14A1.5 1.5 0 0 0 3.7 21h16.6a1.5 1.5 0 0 0 1.3-2.3l-8-14a1.8 1.8 0 0 0-3.2 0zM12 9v5m0 3v.1"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  chevron:'<path d="m9 5 7 7-7 7"/>',
  x:'<path d="m6 6 12 12M18 6 6 18"/>',
  print:'<path d="M7 7V3h10v4m-10 9H4V9h16v7h-3M7 14h10v7H7zM16 11h1"/>'
};

const refs = {
  manual:'https://www.ums.edu.my/anjungsiswa/images/pdf/spo/MANUAL%20PENGGUNA%20TAP.2026%20docx.pdf',
  check:'https://www.ums.edu.my/anjungsiswa/images/pdf/spo/SENARAI%20SEMAK%20T.A.P%202026.pdf'
};
const receipts = [
  {name:'Kit alat tulis', shop:'Kedai Alat Tulis Bayu', code:'R-0181', quantity:10, unit:800},
  {name:'Cetakan modul', shop:'Cetak Ria', code:'R-0246', quantity:20, unit:200},
  {name:'Bahan aktiviti', shop:'Kedai Kraf Ria', code:'R-0312', quantity:5, unit:600}
];
const documents = [
  {name:'Borang tuntutan', ref:'HEPA-PKPP/2016', summary:'Pemohon menuntut RM150.00 bagi perbelanjaan Program Khidmat Komuniti pada 18 November 2026.'},
  {name:'Surat kelulusan program', ref:'Kelulusan aktiviti', summary:'Contoh program telah mendapat kelulusan dengan peruntukan RM150.00.'},
  {name:'Laporan kewangan', ref:'Pecahan perbelanjaan', summary:'Kit alat tulis RM80.00, cetakan modul RM40.00 dan bahan aktiviti RM30.00. Jumlah perbelanjaan yang direkodkan ialah RM150.00.'},
  {name:'Laporan aktiviti bergambar', ref:'Bukti pelaksanaan', summary:'Contoh laporan merekodkan pelaksanaan program, aktiviti peserta dan lampiran gambar program.'}
];
const originals = [
  'Borang tuntutan lengkap dengan tandatangan pemohon serta perakuan penyelaras.',
  'Surat kelulusan program dan surat pindaan, jika berkaitan.',
  'Laporan kewangan yang memperincikan perbelanjaan.',
  'Resit asal dengan tandatangan dan cop penyelaras pada setiap helaian yang mengandungi resit.',
  'Laporan aktiviti bergambar dan dokumen tambahan yang berkaitan.'
];
const claim = 15000; // Currency is stored as integer sen.
let included = 2;
const byId = id => document.getElementById(id);
const icon = key => '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+drawings[key]+'</svg>';
const value = cents => (cents/100).toFixed(2);
const cash = cents => 'RM'+value(cents);
const receiptTotal = receipt => receipt.unit*receipt.quantity;
const displayedReceipts = () => receipts.slice(0,included);
const sum = () => displayedReceipts().reduce((total,receipt)=>total+receiptTotal(receipt),0);
const listOfOriginals = () => '<ul class="handover-list">'+originals.map(item=>'<li>'+item+'</li>').join('')+'</ul>';
const referenceLinks = () => '<div class="modal-refs"><a href="'+refs.manual+'" target="_blank" rel="noopener noreferrer">Manual pengguna JHEP</a><a href="'+refs.check+'" target="_blank" rel="noopener noreferrer">Senarai semak rasmi</a></div>';
const dlg = byId('detail');
let trigger = null;

document.querySelectorAll('[data-i]').forEach(node=>{
  const attributes=node.className;
  node.outerHTML=icon(node.dataset.i).replace('class="icon"','class="icon '+attributes+'"');
});
document.querySelectorAll('[data-ref]').forEach(node=>{
  node.href=refs[node.dataset.ref];
  node.target='_blank';
  node.rel='noopener noreferrer';
});

function row(name, detail, type, index, amount=''){
  const amt=amount?'<span class="amount">'+amount+'</span>':'';
  return '<li><button type="button" class="doc-row" data-'+type+'="'+index+'"><span class="thumb">'+icon(type==='receipt'?'receipt':'file')+'</span><span class="text"><strong>'+name+'</strong><small>'+detail+'</small></span>'+amt+icon('chevron')+'</button></li>';
}
function render(){
  const total=sum();
  const difference=claim-total;
  const ready=difference===0;
  byId('total').textContent=value(total);
  byId('diff').textContent=value(difference);
  byId('count').textContent=included;
  byId('diff-card').classList.toggle('ready',ready);
  byId('diff-icon').innerHTML=icon(ready?'check':'scale');
  byId('receipts').innerHTML=displayedReceipts().map((r,i)=>row(r.name,r.shop,'receipt',i,cash(receiptTotal(r)))).join('');
  byId('attachments').innerHTML=documents.map((d,i)=>row(d.name,d.ref,'attachment',i)).join('');
  const title=ready?'Sedia diserah':'Perlu pembetulan';
  const guidance=ready?'Semua lampiran contoh tersedia. Jumlah resit sepadan dengan amaun borang.':'Jumlah resit kurang '+cash(difference)+' daripada amaun borang. Tambah resit bahan aktiviti untuk melengkapkan tuntutan.';
  const btn=ready?['handover','list','Buka senarai serahan']:['add','plus','Tambah resit contoh RM30'];
  byId('outcome').innerHTML='<div class="status-panel '+(ready?'success':'')+'"><div class="status-title">'+icon(ready?'checkCircle':'alert')+title+'</div><p>'+guidance+'</p></div><button class="cta" type="button" data-action="'+btn[0]+'">'+icon(btn[1])+btn[2]+'</button>';
  renderPrint();
}
function renderPrint(){
  const ready=sum()===claim;
  byId('print-area').innerHTML='<img src="./assets/ums.png" alt="Universiti Malaysia Sabah"><h1>Ringkasan semakan tuntutan</h1><p>Prototaip demonstrasi · TAP-2026-014</p><h2>Program Khidmat Komuniti</h2><p>18 November 2026</p><p>Amaun borang <b>'+cash(claim)+'</b> · Jumlah resit <b>'+cash(sum())+'</b> · Perbezaan <b>'+cash(claim-sum())+'</b></p><p>Status semakan awal: <b>'+(ready?'Sedia diserah':'Perlu pembetulan')+'</b></p><h2>Resit contoh</h2><ul>'+displayedReceipts().map(r=>'<li>'+r.name+' · '+cash(receiptTotal(r))+'</li>').join('')+'</ul><h2>Dokumen untuk serahan fizikal</h2>'+listOfOriginals()+'<p>Serahkan dokumen asal ke Seksyen Pentadbiran dan Operasi (SPO), JHEP untuk semakan rasmi.</p>';
}
function openDetail(kicker,title,html,opener){
  trigger=opener;
  byId('modal-kicker').textContent=kicker;
  byId('modal-content').innerHTML='<h2 id="modal-title">'+title+'</h2>'+html;
  document.body.classList.add('modal-open');
  dlg.showModal();
  dlg.querySelector('.close').focus({preventScroll:true});
}
function openReceipt(index,opener){
  const r=displayedReceipts()[index];
  if(!r) return;
  const items=[['No. resit',r.code],['Tarikh','18/11/2026'],[r.name,r.quantity+' × '+cash(r.unit)]];
  const lines=items.map(([label,amount])=>'<div class="paper-row"><span>'+label+'</span><span>'+amount+'</span></div>').join('');
  openDetail('PRATONTON RESIT',r.name,'<div class="paper"><div class="paper-mark">'+r.shop+'</div><small>Resit jualan contoh</small><hr>'+lines+'<hr><div class="paper-row paper-total"><span>JUMLAH</span><span>'+cash(receiptTotal(r))+'</span></div></div>',opener);
}
const tabs=[byId('tab-resit'),byId('tab-lampiran')];
function selectTab(selected){
  tabs.forEach(t=>{
    const active=t===selected;
    t.setAttribute('aria-selected',String(active));
    t.tabIndex=active?0:-1;
    byId(t.getAttribute('aria-controls')).hidden=!active;
  });
}
tabs.forEach(t=>{
  t.addEventListener('click',()=>selectTab(t));
  t.addEventListener('keydown',event=>{
    const {key}=event;
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(key)) return;
    event.preventDefault();
    const next=key==='Home'?tabs[0]:key==='End'?tabs[1]:tabs.find(other=>other!==t);
    selectTab(next);
    next.focus();
  });
});

document.addEventListener('click',event=>{
  const btn=event.target.closest('button');
  if(!btn) return;
  if(btn.hasAttribute('data-receipt')){openReceipt(Number(btn.dataset.receipt),btn);return;}
  if(btn.hasAttribute('data-attachment')){
    const d=documents[Number(btn.dataset.attachment)];
    openDetail('LAMPIRAN CONTOH',d.name,'<p class="attachment-copy">'+d.summary+'</p>',btn);
    return;
  }
  switch(btn.dataset.action){
    case 'add':
      if(included===receipts.length) break;
      included=receipts.length;
      selectTab(tabs[0]);
      render();
      byId('announce').textContent='Resit RM30 ditambah. Jumlah resit RM150. Perbezaan RM0. Sedia diserah.';
      byId('outcome').querySelector('button').focus({preventScroll:true});
      break;
    case 'reset':
      included=2;
      selectTab(tabs[0]);
      render();
      byId('announce').textContent='Demo dimulakan semula dengan dua resit. Perbezaan RM30.';
      byId('utama').focus({preventScroll:true});
      window.scrollTo(0,0);
      break;
    case 'reason':
      openDetail('MENGENAI DEMO','Mengapa sistem ini dicadangkan?', '<div class="modal-copy"><section><h3>Amalan semasa</h3><p>Pelajar melengkapkan borang, mendapatkan perakuan penyelaras dan membawa dokumen asal ke JHEP untuk semakan.</p></section><section><h3>Isu yang boleh timbul</h3><p>Resit boleh tertinggal atau jumlahnya boleh berbeza daripada amaun borang. Tuntutan yang tidak lengkap dikembalikan kepada pemohon.</p></section><section><h3>Cara sistem membantu</h3><p>Pelajar boleh membandingkan jumlah resit dengan amaun borang dan menyemak lampiran sebelum ke kaunter. Dalam demo ini, satu resit contoh melengkapkan perbezaan RM30.</p></section></div>'+referenceLinks(),btn);
      break;
    case 'handover':
      if(sum()!==claim) break;
      openDetail('SERAHAN FIZIKAL','Senarai serahan','<p class="handover-note">Bawa dokumen berikut ke <strong>Seksyen Pentadbiran dan Operasi (SPO), JHEP</strong> untuk semakan rasmi.</p>'+listOfOriginals()+referenceLinks()+'<button type="button" class="cta" data-action="print">'+icon('print')+'Cetak ringkasan</button>',btn);
      break;
    case 'print': window.print(); break;
    case 'close': dlg.close(); break;
  }
});
dlg.addEventListener('click',event=>{
  if(event.target!==dlg) return;
  const r=dlg.getBoundingClientRect();
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom) dlg.close();
});
dlg.addEventListener('close',()=>{
  document.body.classList.remove('modal-open');
  if(trigger?.isConnected) trigger.focus({preventScroll:true});
  trigger=null;
});
render();
