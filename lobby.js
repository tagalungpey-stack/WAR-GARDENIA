'use strict';
/* WAR GARDENIA - lobby (beranda gaya MOBA) */
(function(){
const $=id=>document.getElementById(id);
const KEY='wg_profile';
const DEF={name:'Pemain',coins:300,gems:20,frame:'',owned:[],daily:'',seen:0};
let P=load();

function load(){ try{ return Object.assign({},DEF,JSON.parse(localStorage.getItem(KEY)||'{}')); }catch(e){ return Object.assign({},DEF); } }
function save(){ try{ localStorage.setItem(KEY,JSON.stringify(P)); }catch(e){} }
function rankData(){ try{ return Object.assign({p:0,w:0,l:0},JSON.parse(localStorage.getItem('wg_rank')||'{}')); }catch(e){ return {p:0,w:0,l:0}; } }
function rankOf(p){ const R=[{n:'Warrior',i:'🌱',min:0},{n:'Elite',i:'🌿',min:120},{n:'Master',i:'🍀',min:280},{n:'Grandmaster',i:'🌺',min:480},{n:'Mythic',i:'🌸',min:720}];
  let r=R[0]; for(const x of R) if(p>=x.min) r=x; return r; }
function lvl(){ return 1+Math.floor(rankData().w/2); }

const FRAMES=[
  {id:'',n:'Tanpa bingkai',c:'#7dffb8',price:0},
  {id:'perak',n:'Bingkai Perak',c:'#cfe8db',price:400},
  {id:'emas',n:'Bingkai Emas',c:'#ffd86b',price:900},
  {id:'kelopak',n:'Bingkai Kelopak',c:'#ff9ecb',price:1500}
];

function frameColor(){ const f=FRAMES.find(x=>x.id===P.frame); return f?f.c:'#7dffb8'; }

function sync(){
  const r=rankData(), rk=rankOf(r.p);
  $('pName').textContent=P.name||'Pemain';
  $('pLv').textContent=lvl();
  $('pAvatar').textContent=(P.name||'P').trim().charAt(0).toUpperCase();
  $('pAvatar').style.borderColor=frameColor();
  $('pAvatar').style.boxShadow='0 0 12px '+frameColor()+'55';
  $('cCoin').textContent=P.coins;
  $('cGem').textContent=P.gems;
  const rs=$('rankSub'); if(rs) rs.textContent=rk.i+' '+rk.n+' · '+r.p+' poin';
}

/* ---------- daftar online ---------- */
const BOTS=[['bungaasya111','V'],['.henceuut.','IV'],['Htet','IV'],['ujangkatol','II'],['Rannz','LEGEND'],
            ['sasa_kelopak','III'],['dimas99','IV'],['putri.ayu','V'],['rio_garden','II'],['nandaX','III']];
function renderFriends(){
  const list=$('frList'); if(!list) return;
  const n=5+Math.floor(Math.random()*2);
  const pick=[...BOTS].sort(()=>Math.random()-0.5).slice(0,n);
  list.innerHTML=pick.map(b=>'<div class="frRow"><span class="frDot"></span><span class="nm">'+b[0]+'</span><span class="lv">'+b[1]+'</span></div>').join('');
  $('frCount').textContent=n+'/24';
}

/* ---------- chat ---------- */
const CHATS=[['Rannz','3 rank legend'],['bungaasya111','mabar klasik yuk'],['Htet','room baru dibuka'],
             ['ujangkatol','rank makin susah'],['sasa_kelopak','Veri Op op banget'],['dimas99','party 5 orang?']];
let ci=0;
function rotateChat(){ const c=CHATS[ci++%CHATS.length]; const b=$('chatBox'); if(!b) return;
  b.innerHTML='<b>'+c[0]+'</b><span id="chatTxt">'+c[1]+'</span>'; }

/* ---------- sheet ---------- */
function openSheet(title,html){
  $('sheetTitle').textContent=title;
  $('sheetBody').innerHTML=html;
  $('sheet').classList.remove('hidden');
}
function closeSheet(){ $('sheet').classList.add('hidden'); }

function buyFrame(id){
  const f=FRAMES.find(x=>x.id===id); if(!f) return;
  if(P.owned.includes(id)){ P.frame=id; save(); sync(); sheets.shop(); return; }
  if(P.coins<f.price){ toast('Coin belum cukup'); return; }
  P.coins-=f.price; P.owned.push(id); P.frame=id; save(); sync(); sheets.shop();
}
function toast(msg){
  const t=document.createElement('div');
  t.textContent=msg;
  t.style.cssText='position:absolute;left:50%;bottom:120px;transform:translateX(-50%);z-index:40;padding:9px 16px;border-radius:999px;background:rgba(8,24,17,.95);border:1px solid rgba(140,255,200,.3);color:#eafff2;font-size:11px;letter-spacing:.4px';
  document.getElementById('app').appendChild(t);
  setTimeout(()=>t.remove(),1600);
}

const sheets={
  shop(){
    const rows=FRAMES.filter(f=>f.id).map(f=>{
      const owned=P.owned.includes(f.id);
      const on=P.frame===f.id;
      return '<div class="sheetRow"><div class="g" style="background:linear-gradient(160deg,'+f.c+'66,#0b2a1d);border:2px solid '+f.c+'">'+'◈'+'</div>'+
        '<div class="txt"><b>'+f.n+'</b><span>'+(owned?'Sudah dimiliki':'Harga '+f.price+' coin')+'</span></div>'+
        '<button data-buy="'+f.id+'" '+(owned&&on?'disabled':'')+'>'+(on?'DIPAKAI':owned?'PAKAI':'BELI')+'</button></div>';
    }).join('');
    openSheet('TOKO',rows+'<p class="sheetNote">Coin didapat dari setiap pertandingan: menang <b>+150</b>, kalah <b>+50</b>. Bingkai tampil di foto profil lobby.</p>');
    $('sheetBody').querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>buyFrame(b.dataset.buy));
  },
  daily(){
    const today=new Date().toDateString();
    const done=P.daily===today;
    openSheet('DAILY', '<div class="sheetRow"><div class="g" style="background:linear-gradient(160deg,#ffd86b66,#0b2a1d)">🎁</div>'+
      '<div class="txt"><b>Hadiah harian</b><span>+120 coin setiap hari</span></div>'+
      '<button id="btnClaim" '+(done?'disabled':'')+'>'+(done?'SUDAH':'AMBIL')+'</button></div>'+
      '<p class="sheetNote">Masuk setiap hari untuk mengumpulkan coin dan membeli bingkai di Toko.</p>');
    const b=$('btnClaim'); if(b&&!done) b.onclick=()=>{ P.coins+=120; P.daily=today; save(); sync(); sheets.daily(); toast('+120 coin'); };
  },
  heroes(){
    const H=window.WG_HEROES||[];
    const rows=H.map(h=>'<div class="sheetRow"><div class="g" style="background:linear-gradient(160deg,'+h.col+'66,#0b2a1d)">'+h.glyph+'</div>'+
      '<div class="txt"><b>'+h.name+' · '+h.role+'</b><span>'+h.skills.map(s=>s.n).join(' · ')+'</span></div></div>').join('');
    openSheet('HEROES',rows+'<p class="sheetNote">Pilih karakter di room sebelum bertanding.</p>');
  },
  ach(){
    const r=rankData(), rk=rankOf(r.p);
    openSheet('PENCAPAIAN',
      '<div class="sheetRow"><div class="g" style="background:linear-gradient(160deg,#ffd86b66,#0b2a1d)">🏆</div><div class="txt"><b>'+rk.i+' '+rk.n+'</b><span>'+r.p+' poin rank</span></div></div>'+
      '<div class="sheetRow"><div class="g" style="background:linear-gradient(160deg,#5ce89a66,#0b2a1d)">✔</div><div class="txt"><b>'+r.w+' kemenangan</b><span>Total match menang</span></div></div>'+
      '<div class="sheetRow"><div class="g" style="background:linear-gradient(160deg,#ff6fa866,#0b2a1d)">✖</div><div class="txt"><b>'+r.l+' kekalahan</b><span>Total match kalah</span></div></div>'+
      '<div class="sheetRow"><div class="g" style="background:linear-gradient(160deg,#7ce0ff66,#0b2a1d)">★</div><div class="txt"><b>Level '+lvl()+'</b><span>Naik tiap 2 kemenangan</span></div></div>');
  },
  inv(){
    const owned=FRAMES.filter(f=>f.id&&P.owned.includes(f.id));
    const rows=owned.length?owned.map(f=>'<div class="sheetRow"><div class="g" style="background:linear-gradient(160deg,'+f.c+'66,#0b2a1d);border:2px solid '+f.c+'">◈</div>'+
      '<div class="txt"><b>'+f.n+'</b><span>'+(P.frame===f.id?'Sedang dipakai':'Tersimpan')+'</span></div>'+
      '<button data-use="'+f.id+'" '+(P.frame===f.id?'disabled':'')+'>'+(P.frame===f.id?'DIPAKAI':'PAKAI')+'</button></div>').join('')
      : '<p class="sheetNote">Belum ada item. Beli bingkai di Toko.</p>';
    openSheet('INVENTORY',rows+'<p class="sheetNote">Coin: <b>'+P.coins+'</b> · Diamond: <b>'+P.gems+'</b></p>');
    $('sheetBody').querySelectorAll('[data-use]').forEach(b=>b.onclick=()=>{ P.frame=b.dataset.use; save(); sync(); sheets.inv(); });
  },
  event(){
    openSheet('EVENT','<div class="sheetRow"><div class="g" style="background:linear-gradient(160deg,#5ce89a66,#0b2a1d)">⚔</div>'+
      '<div class="txt"><b>Festival Kelopak</b><span>Menang 3 match klasik: +300 coin</span></div></div>'+
      '<div class="sheetRow"><div class="g" style="background:linear-gradient(160deg,#c46bff66,#0b2a1d)">🏆</div>'+
      '<div class="txt"><b>Panen Rank</b><span>Naik 1 tingkat rank: bingkai Kelopak gratis</span></div></div>'+
      '<p class="sheetNote">Event berjalan otomatis saat kamu bertanding di mode Klasik atau Rank.</p>');
  },
  starlight(){
    openSheet('STARLIGHT','<p class="sheetNote">Starlight adalah kartu langganan bulanan berisi bingkai eksklusif dan diamond.<br><br>Belum aktif di versi offline ini. Semua bingkai bisa dibeli dengan coin hasil bertanding.</p>');
  },
  diskon(){
    openSheet('DISKON','<div class="sheetRow"><div class="g" style="background:linear-gradient(160deg,#ffd86b66,#0b2a1d)">%</div>'+
      '<div class="txt"><b>Bingkai Emas -40%</b><span>900 coin menjadi 540 coin</span></div>'+
      '<button id="btnDisc">BELI</button></div><p class="sheetNote">Diskon harian, stok satu kali.</p>');
    const b=$('btnDisc'); if(b) b.onclick=()=>{
      if(P.owned.includes('emas')){ toast('Sudah dimiliki'); return; }
      if(P.coins<540){ toast('Coin belum cukup'); return; }
      P.coins-=540; P.owned.push('emas'); P.frame='emas'; save(); sync(); closeSheet(); toast('Bingkai Emas terpasang');
    };
  },
  esports(){
    openSheet('ESPORTS','<p class="sheetNote">Turnamen WAR GARDENIA belum dibuka.<br><br>Untuk sementara, uji kemampuanmu di mode <b>Rank</b> dan kumpulkan poin sampai tingkat <b>Mythic</b>.</p>');
  },
  mail(){
    openSheet('SURAT','<div class="sheetRow"><div class="g" style="background:linear-gradient(160deg,#7ce0ff66,#0b2a1d)">✉</div>'+
      '<div class="txt"><b>Selamat datang</b><span>Terima kasih sudah memainkan WAR GARDENIA</span></div></div>'+
      '<div class="sheetRow"><div class="g" style="background:linear-gradient(160deg,#ffd86b66,#0b2a1d)">🎁</div>'+
      '<div class="txt"><b>Bonus pemain baru</b><span>Klaim 300 coin di menu Daily</span></div></div>');
  },
  gear(){
    openSheet('PENGATURAN',
      '<div class="sheetRow"><div class="g" style="background:linear-gradient(160deg,#5ce89a66,#0b2a1d)">✎</div>'+
      '<div class="txt"><b>Nama pemain</b><span id="curName">'+(P.name||'Pemain')+'</span></div><button id="btnName">GANTI</button></div>'+
      '<div class="sheetRow"><div class="g" style="background:linear-gradient(160deg,#ff6fa866,#0b2a1d)">↺</div>'+
      '<div class="txt"><b>Reset rank</b><span>Kembali ke Warrior 0 poin</span></div><button id="btnReset">RESET</button></div>'+
      '<div class="sheetRow"><div class="g" style="background:linear-gradient(160deg,#7ce0ff66,#0b2a1d)">⤓</div>'+
      '<div class="txt"><b>Unduh APK</b><span>Versi Android offline</span></div><button id="btnApk">BUKA</button></div>'+
      '<p class="sheetNote">WAR GARDENIA v1.0 · game offline, tanpa izin internet.</p>');
    const bn=$('btnName'); if(bn) bn.onclick=()=>{
      const v=prompt('Nama pemain:',P.name||'Pemain');
      if(v&&v.trim()){ P.name=v.trim().slice(0,14); save(); sync(); sheets.gear(); }
    };
    const br=$('btnReset'); if(br) br.onclick=()=>{
      try{ localStorage.setItem('wg_rank',JSON.stringify({p:0,w:0,l:0})); }catch(e){}
      if(window.WG&&window.WG.refreshHome) window.WG.refreshHome();
      sync(); sheets.gear(); toast('Rank direset');
    };
    const ba=$('btnApk'); if(ba) ba.onclick=()=>{ location.href='unduh/'; };
  },
  profile(){
    const r=rankData(), rk=rankOf(r.p);
    openSheet('PROFIL',
      '<div class="sheetRow"><div class="g" style="background:linear-gradient(160deg,'+frameColor()+'66,#0b2a1d);border:2px solid '+frameColor()+'">'+(P.name||'P').charAt(0).toUpperCase()+'</div>'+
      '<div class="txt"><b>'+(P.name||'Pemain')+'</b><span>Level '+lvl()+' · '+rk.i+' '+rk.n+'</span></div><button id="btnEditName">UBAH</button></div>'+
      '<div class="sheetRow"><div class="g" style="background:linear-gradient(160deg,#ffd86b66,#0b2a1d)">◆</div><div class="txt"><b>'+P.coins+' coin</b><span>Dari pertandingan dan hadiah harian</span></div></div>'+
      '<div class="sheetRow"><div class="g" style="background:linear-gradient(160deg,#7ce0ff66,#0b2a1d)">✦</div><div class="txt"><b>'+P.gems+' diamond</b><span>Bonus awal pemain baru</span></div></div>');
    const b=$('btnEditName'); if(b) b.onclick=()=>{
      const v=prompt('Nama pemain:',P.name||'Pemain');
      if(v&&v.trim()){ P.name=v.trim().slice(0,14); save(); sync(); sheets.profile(); }
    };
  }
};

/* ---------- reward dari pertandingan ---------- */
window.WG=window.WG||{};
window.WG.reward=function(win){
  P.coins+=win?150:50;
  save(); sync();
};
window.WG.sync=sync;

function boot(){
  document.querySelectorAll('[data-sheet]').forEach(b=>{
    b.onclick=()=>{ const k=b.dataset.sheet; if(sheets[k]) sheets[k](); };
  });
  const prep=document.querySelector('[data-act="room"]');
  if(prep) prep.onclick=()=>{ if(window.WG&&window.WG.openRoom) window.WG.openRoom('klasik'); };
  const mc=$('modeClassic'); if(mc) mc.onclick=()=>{ if(window.WG&&window.WG.openRoom) window.WG.openRoom('klasik'); };
  const mr=$('modeRank'); if(mr) mr.onclick=()=>{ if(window.WG&&window.WG.openRoom) window.WG.openRoom('rank'); };
  const pb=$('profBtn'); if(pb) pb.onclick=()=>sheets.profile();
  const bm=$('btnMail'); if(bm) bm.onclick=()=>sheets.mail();
  const bg=$('btnGear'); if(bg) bg.onclick=()=>sheets.gear();
  const bs=$('btnSnd'); if(bs) bs.onclick=()=>{ try{ Promise.resolve(window.__WAR_SNDTEST&&window.__WAR_SNDTEST()).then(r=>toast(r||'Suara siap')).catch(()=>toast('Suara gagal')); }catch(e){ toast('Suara gagal'); } };
  const sc=$('sheetClose'); if(sc) sc.onclick=closeSheet;
  const sh=$('sheet'); if(sh) sh.onclick=e=>{ if(e.target===sh) closeSheet(); };

  sync(); renderFriends(); rotateChat();
  setInterval(()=>{ if(!$('home').classList.contains('hidden')) { renderFriends(); } },45000);
  setInterval(()=>{ if(!$('home').classList.contains('hidden')) rotateChat(); },11000);
  var bd=document.getElementById('boot'); if(bd) bd.parentNode.removeChild(bd);
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot);
else boot();
})();
