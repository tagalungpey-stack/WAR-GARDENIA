'use strict';
/* WAR GARDENIA - offline 5v5 lane battle */
(function(){
const $=id=>document.getElementById(id);
const cv=$('cv'), ctx=cv.getContext('2d');
let W=0,H=0,DPR=1;

const WORLD={w:2600,h:1500};
const LANES=[400,750,1100];
const CORE_POS=[{x:250,y:750},{x:2350,y:750}];
const TEAM_COL=[['#8ef0b0','#2fbf7a','#0d3a26'],['#ff9ecb','#e0569b','#3a0d26']];

const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const rnd=(a,b)=>a+Math.random()*(b-a);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const lerp=(a,b,t)=>a+(b-a)*t;
const TAU=Math.PI*2;
const SPRITE_SCALE=2.5;

/* ---------------- HEROES ---------------- */
const HEROES=[
 {id:'veriop',name:'Veri Op',role:'Mage',glyph:'VO',col:'#c46bff',hp:880,dmg:56,range:250,speed:208,atkInt:1.0,mana:340,
  desc:'Ledakan kelopak super.',
  skills:[{n:'Petal Nova',cd:7,cost:60,type:'aoe',radius:205,dmg:130,grow:9,slow:1.5},
          {n:'Veri Shield',cd:13,cost:70,type:'shieldAll',radius:420,amount:220,dur:4},
          {n:'Supernova',cd:40,cost:120,type:'aoe',radius:320,dmg:360,grow:22,stun:0.8}]},
 {id:'aming',name:'Aming',role:'Assassin',glyph:'AM',col:'#ff7a5c',hp:980,dmg:72,range:120,speed:230,atkInt:0.85,mana:260,
  desc:'Tebasan senyap, bunuh cepat.',
  skills:[{n:'Dash Kill',cd:6,cost:40,type:'dash',dist:320,dmg:150,grow:12,radius:110},
          {n:'Silent Cut',cd:10,cost:60,type:'cone',radius:235,dmg:200,grow:14,slow:2},
          {n:'Assassinate',cd:38,cost:100,type:'execute',range:340,dmg:330,grow:20,bonus:260}]},
 {id:'bihun',name:'Bihun',role:'Tank',glyph:'BH',col:'#5cc9ff',hp:1450,dmg:44,range:120,speed:188,atkInt:1.2,mana:300,
  desc:'Tembok mie, tahan lama.',
  skills:[{n:'Bihun Wall',cd:12,cost:50,type:'selfBuff',dmgCut:0.6,dur:4},
          {n:'Noodle Slam',cd:11,cost:60,type:'aoe',atSelf:true,radius:235,dmg:90,grow:7,stun:1.1},
          {n:'Fortress',cd:40,cost:110,type:'shieldAll',radius:450,amount:280,dur:5}]},
 {id:'iman',name:'Iman',role:'Support',glyph:'IM',col:'#9dff6b',hp:910,dmg:48,range:224,speed:206,atkInt:1.0,mana:360,
  desc:'Penyembuh dan pengikat.',
  skills:[{n:'Mend',cd:7,cost:55,type:'healOne',range:520,amount:260,grow:16},
          {n:'Faith Bind',cd:12,cost:70,type:'target',range:420,dmg:90,grow:6,root:1.7},
          {n:'Miracle',cd:45,cost:120,type:'healAll',radius:600,amount:300,grow:18,shield:150}]},
 {id:'vian',name:'Vian',role:'Marksman',glyph:'VN',col:'#ffd86b',hp:820,dmg:66,range:275,speed:212,atkInt:0.78,mana:280,
  desc:'Panah cepat jarak jauh.',
  skills:[{n:'Triple Arrow',cd:8,cost:45,type:'fan',count:3,spread:0.22,dmg:115,grow:9},
          {n:'Piercing Bolt',cd:9,cost:55,type:'line',len:720,width:70,dmg:250,grow:16},
          {n:'Rain of Arrows',cd:40,cost:110,type:'multi',count:9,radius:250,burst:80,dmg:100,grow:8}]},
 {id:'dadang',name:'Dadang',role:'Fighter',glyph:'DD',col:'#ff9f4a',hp:1200,dmg:58,range:140,speed:205,atkInt:0.95,mana:300,
  desc:'Petarung jarak dekat.',
  skills:[{n:'Dadang Smash',cd:8,cost:50,type:'cone',radius:210,dmg:160,grow:12,slow:1.5},
          {n:'Iron Body',cd:14,cost:60,type:'selfBuff',dmgCut:0.45,dur:3,heal:120},
          {n:'Rampage',cd:38,cost:100,type:'aoe',atSelf:true,radius:280,dmg:280,grow:18,slow:2}]},
 {id:'ahong',name:'Ahong',role:'Mage',glyph:'AH',col:'#ff5c8a',hp:880,dmg:52,range:240,speed:204,atkInt:1.0,mana:330,
  desc:'Kendali area dan asap.',
  skills:[{n:'Flame Lotus',cd:7,cost:55,type:'aoe',radius:210,dmg:140,grow:10},
          {n:'Smoke Screen',cd:13,cost:65,type:'aoe',radius:265,dmg:60,grow:5,slow:3},
          {n:'Dragon Breath',cd:40,cost:115,type:'line',len:760,width:110,dmg:320,grow:20}]},
 {id:'mail',name:'Mail',role:'Trapper',glyph:'ML',col:'#7ce0ff',hp:870,dmg:60,range:240,speed:214,atkInt:0.9,mana:300,
  desc:'Bom dan jebakan.',
  skills:[{n:'Mail Bomb',cd:8,cost:50,type:'aoe',radius:190,dmg:170,grow:12},
          {n:'Trap Wire',cd:11,cost:55,type:'target',range:440,dmg:110,grow:7,root:1.4},
          {n:'Airstrike',cd:40,cost:105,type:'multi',count:6,radius:230,burst:120,dmg:130,grow:10}]},
 {id:'iwa',name:'Iwa',role:'Tank',glyph:'IW',col:'#a0b4ff',hp:1300,dmg:50,range:150,speed:196,atkInt:1.1,mana:310,
  desc:'Batu dan gempa.',
  skills:[{n:'Earth Shard',cd:8,cost:50,type:'line',len:420,width:90,dmg:150,grow:11,slow:2},
          {n:'Stone Skin',cd:14,cost:60,type:'shieldSelf',amount:320,dur:5},
          {n:'Quake',cd:40,cost:110,type:'aoe',atSelf:true,radius:310,dmg:260,grow:17,stun:1.2}]},
 {id:'uwa',name:'Uwa',role:'Support',glyph:'UW',col:'#d9a6ff',hp:900,dmg:54,range:230,speed:208,atkInt:1.0,mana:340,
  desc:'Berkah bulan.',
  skills:[{n:'Moon Beam',cd:8,cost:50,type:'line',len:620,width:80,dmg:180,grow:13},
          {n:'Moon Blessing',cd:14,cost:65,type:'healAll',radius:520,amount:200,grow:14,shield:100},
          {n:'Eclipse',cd:42,cost:115,type:'aoe',radius:300,dmg:300,grow:19,slow:2.5}]}
];

const heroById=id=>HEROES.find(h=>h.id===id);



/* ---------------- SUARA ANNOUNCER (mp3 offline) ---------------- */
const ANN_FILES={firstblood:'audio/firstblood.mp3',kill:'audio/kill.mp3',double:'audio/double.mp3',
  triple:'audio/triple.mp3',maniac:'audio/maniac.mp3',savage:'audio/savage.mp3'};
const ANN={}; let ANN_BOOT=false, ANN_CUR=null, ANN_ON=true, ANN_LOCK=null;
function annUnlock(){
  if(ANN_BOOT) return;
  ANN_BOOT=true;
  for(const k in ANN_FILES){
    try{ const a=new Audio(ANN_FILES[k]); a.preload='auto'; a.volume=0.8; ANN[k]=a; }catch(e){}
  }
  try{ kvUnlock(); }catch(e){}
  try{ welcomePlay(); }catch(e){}
}
/* ---------------- SUARA SELAMAT DATANG ---------------- */
let WELCOME_DONE=false, WELCOME_BUSY=false;
function welcomePlay(){
  if(WELCOME_DONE||WELCOME_BUSY) return null;
  WELCOME_BUSY=true;
  try{
    const a=new Audio('audio/welcome.mp3');
    a.preload='auto'; a.volume=1;
    const p=a.play();
    if(p&&p.then){
      p.then(()=>{ WELCOME_DONE=true; WELCOME_BUSY=false; })
       .catch(()=>{ WELCOME_BUSY=false; });
    }else{ WELCOME_DONE=true; WELCOME_BUSY=false; }
    return p;
  }catch(e){ WELCOME_BUSY=false; return null; }
}
function welcomeRetryBind(){
  const h=()=>{
    if(WELCOME_DONE){
      document.removeEventListener('pointerdown',h);
      document.removeEventListener('click',h);
      document.removeEventListener('touchstart',h);
      return;
    }
    welcomePlay();
  };
  document.addEventListener('pointerdown',h);
  document.addEventListener('click',h);
  document.addEventListener('touchstart',h);
}
function sndTest(){
  try{
    const a=new Audio('audio/welcome.mp3'); a.volume=1;
    const p=a.play();
    if(p&&p.then) return p.then(()=>'Suara aktif').catch(e=>'Suara diblokir: '+((e&&e.name)||'error'));
    return Promise.resolve('Suara diputar');
  }catch(e){ return Promise.resolve('Suara gagal: '+e.message); }
}
/* ---------------- SUARA NAMA SAAT MEMBUNUH ---------------- */
const KV={}; let KV_BOOT=false, KV_A=null, KV_T=null; const KV_LOG=[];
const HERO_IDS=['veriop','aming','bihun','iman','vian','dadang','ahong','mail','iwa','uwa'];
function kvUnlock(){
  if(KV_BOOT) return;
  KV_BOOT=true;
  try{
    HERO_IDS.forEach(id=>{ const a=new Audio('audio/name_'+id+'.mp3'); a.preload='auto'; a.volume=0.95; KV['n_'+id]=a; });
    KV.kamu=new Audio('audio/kill_kamu.mp3'); KV.kamu.preload='auto'; KV.kamu.volume=0.95;
    KV.verb=new Audio('audio/verb_membunuh.mp3'); KV.verb.preload='auto'; KV.verb.volume=0.95;
    KV.mkamu=new Audio('audio/membunuh_kamu.mp3'); KV.mkamu.preload='auto'; KV.mkamu.volume=0.95;
  }catch(e){}
}
function kvStop(){
  if(KV_T){ clearTimeout(KV_T); KV_T=null; }
  if(KV_A){ try{ KV_A.onended=null; KV_A.pause(); KV_A.currentTime=0; }catch(e){} KV_A=null; }
}
function kvPlay(list){
  kvStop();
  let i=0;
  const step=()=>{
    if(i>=list.length){ KV_A=null; return; }
    const a=list[i++];
    if(!a) return step();
    KV_A=a; KV_LOG.push(a.src.split('/').pop());
    try{ a.currentTime=0; const pr=a.play(); if(pr&&pr.catch) pr.catch(()=>{}); }catch(e){}
    const dur=(isFinite(a.duration)&&a.duration>0)?a.duration*1000:900;
    a.onended=()=>{ if(KV_A===a){ KV_A=null; KV_T=null; step(); } };
    KV_T=setTimeout(()=>{ if(KV_A===a){ KV_A=null; step(); } }, dur+90);
  };
  step();
}
function sayKill(killer,victim){
  if(!ANN_ON||!killer||!victim||killer.kind!=='hero') return;
  kvUnlock();
  const kp=!!killer.isPlayer, vp=!!victim.isPlayer;
  let list;
  if(kp) list=[KV.kamu, vp?null:KV['n_'+victim.heroId]];
  else if(vp) list=[KV['n_'+killer.heroId], KV.mkamu];
  else list=[KV['n_'+killer.heroId], KV.verb, KV['n_'+victim.heroId]];
  list=list.filter(Boolean);
  if(!list.length) return;
  // beri jeda agar suara KILL/DOUBLE KILL selesai dulu
  if(KV_T){ clearTimeout(KV_T); KV_T=null; }
  KV_T=setTimeout(()=>{ KV_T=null; kvPlay(list); }, 850);
}

function announce(name){
  if(!ANN_ON) return;
  annUnlock();
  const a=ANN[name];
  if(!a){ sfx.kill(); return; }
  try{
    if(ANN_CUR&&ANN_CUR!==a&&!ANN_CUR.paused){ ANN_CUR.pause(); ANN_CUR.currentTime=0; }
    ANN_CUR=a; a.currentTime=0;
    const pr=a.play();
    if(pr&&pr.catch) pr.catch(()=>{});
  }catch(e){ sfx.kill(); }
}
function annToggle(on){ ANN_ON=!!on; if(!ANN_ON&&ANN_CUR){ try{ANN_CUR.pause();}catch(e){} } }

/* ---------------- POTRET HERO ---------------- */
const PORT={};
function portrait(id,size){
  const key=id+'_'+size;
  if(PORT[key]) return PORT[key];
  const c=document.createElement('canvas'); c.width=c.height=size*2;
  const g=c.getContext('2d');
  const h=heroById(id);
  const bg=g.createRadialGradient(size,size*0.8,4,size,size,size*1.3);
  bg.addColorStop(0,h.col+'aa'); bg.addColorStop(1,'#0b2a1d');
  g.fillStyle=bg; g.fillRect(0,0,size*2,size*2);
  g.save(); g.translate(size,size*1.35); const k=size/22; g.scale(k,k);
  if(window.WG_SPRITES) window.WG_SPRITES.draw(g,id,{face:1,t:0,moving:false,atk:0});
  g.restore();
  return PORT[key]=c.toDataURL('image/png');
}

/* ---------------- AUDIO (synth, offline) ---------------- */
let AC=null;
function beep(freq,dur,type,vol){
  try{
    if(!AC) AC=new (window.AudioContext||window.webkitAudioContext)();
    if(AC.state==='suspended') AC.resume();
    const o=AC.createOscillator(), g=AC.createGain();
    o.type=type||'sine'; o.frequency.value=freq;
    g.gain.value=vol||0.05;
    g.gain.exponentialRampToValueAtTime(0.0001,AC.currentTime+dur);
    o.connect(g); g.connect(AC.destination);
    o.start(); o.stop(AC.currentTime+dur);
  }catch(e){}
}
const sfx={
  hit(){beep(rnd(320,420),0.05,'square',0.025)},
  kill(){beep(180,0.18,'sawtooth',0.05)},
  skill(){beep(rnd(520,700),0.14,'triangle',0.05)},
  death(){beep(120,0.35,'sawtooth',0.06)},
  win(){[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,0.25,'triangle',0.06),i*130))},
  lose(){[440,370,294,220].forEach((f,i)=>setTimeout(()=>beep(f,0.3,'sawtooth',0.05),i*150))},
  announce:announce
};

/* ---------------- STATE ---------------- */
let G=null;
const input={joy:{on:false,id:null,ox:0,oy:0,dx:0,dy:0},keys:{}};

function newUnit(o){
  return Object.assign({
    kind:'minion',team:0,x:0,y:0,r:15,hp:100,maxHp:100,dmg:10,range:90,speed:90,
    atkInt:1.2,atkTimer:0,stun:0,slow:0,dead:false,face:1,anim:rnd(0,TAU),
    shield:0,shieldT:0,dmgCut:0,dmgCutT:0,target:null,level:1,xp:0
  },o);
}

function startGame(heroId,playerTeam,mode,room){
  const pick=heroById(heroId);
  playerTeam=playerTeam||0;
  G={units:[],projs:[],parts:[],texts:[],t:0,wave:0,nextWave:5,over:false,winner:-1,
     score:[0,0],paused:false,cam:{x:0,y:0},zoom:1,tilt:0.66,player:null,
     mode:mode||'klasik',room:room||'------',team:playerTeam};
  G.decor=makeDecor();

  for(let team=0;team<2;team++){
    const c=CORE_POS[team];
    G.units.push(newUnit({kind:'core',team,x:c.x,y:c.y,r:52,hp:3000,maxHp:3000,dmg:70,range:340,atkInt:1.3,speed:0}));
    for(let li=0;li<3;li++){
      const y=LANES[li];
      const outerX=team===0?900:1700, innerX=team===0?540:2060;
      [innerX,outerX].forEach(tx=>{
        G.units.push(newUnit({kind:'tower',team,x:tx,y:y+(li-1)*6,r:30,hp:1900,maxHp:1900,dmg:58,range:290,atkInt:1.15,speed:0}));
      });
    }
  }

  const others=HEROES.filter(h=>h.id!==pick.id);
  const enemyLine=others.slice(4,9).map(h=>h.id);

  const mkHero=(hid,team,lane,isPlayer)=>{
    const h=heroById(hid);
    return newUnit({kind:'hero',team,x:CORE_POS[team].x+(team===0?rnd(-40,60):rnd(-60,40)),
      y:LANES[lane]+rnd(-50,50),r:20,hp:h.hp,maxHp:h.hp,dmg:h.dmg,range:h.range,
      speed:h.speed,atkInt:h.atkInt,heroId:h.id,heroName:h.name,glyph:h.glyph,col:h.col,
      lane,mana:h.mana,maxMana:h.mana,level:1,xp:0,baseHp:h.hp,baseDmg:h.dmg,
      respawn:0,kills:0,deaths:0,cd:[0,0,0],isPlayer:!!isPlayer,aiTimer:rnd(0,1.2),gold:0,
      sp:{recall:0,regen:0,flick:0},recallT:0,regenT:0});
  };

  G.player=mkHero(pick.id,playerTeam,1,true);
  G.player.name=profileName();
  G.units.push(G.player);
  for(let i=0;i<4;i++) G.units.push(mkHero(others[i].id,playerTeam,(i+2)%3,false));
  for(let i=0;i<5;i++) G.units.push(mkHero(enemyLine[i],1-playerTeam,i%3,false));

  if(window.WG_FX) WG_FX.clear();
  G.streak=0; G.firstBlood=false; G.lastKillT=null; G.banner=null;
  hideAllScreens();
  $('hud').classList.remove('hidden');
  $('portrait').textContent='';
  $('portrait').style.background='url('+portrait(pick.id,34)+') center/cover';
  for(let i=0;i<3;i++){
    const btn=$('sk'+(i+1));
    btn.querySelector('.nm').textContent=pick.skills[i].n;
  }
  $('feed').innerHTML='';
  feed('Room '+G.room+' · '+(G.mode==='rank'?'MODE RANK':'MODE KLASIK'),'neutral');
  resize();
}

/* ---------------- WAVES ---------------- */
function spawnWave(){
  G.wave++;
  const sc=1+0.14*(G.wave-1);
  for(let team=0;team<2;team++){
    for(let li=0;li<3;li++){
      const count=G.units.filter(u=>u.kind==='minion'&&u.team===team&&u.lane===li).length;
      if(count>10) continue;
      const y=LANES[li];
      const bx=CORE_POS[team].x + (team===0?70:-70);
      for(let k=0;k<4;k++){
        const ranged=k>=3;
        G.units.push(newUnit({
          kind:'minion',team,lane:li,ranged,
          x:bx+rnd(-26,26), y:y+rnd(-70,70),
          r:ranged?11:13, hp:Math.round((ranged?105:150)*sc), maxHp:Math.round((ranged?105:150)*sc),
          dmg:Math.round((ranged?19:14)*sc), range:ranged?195:78, speed:ranged?92:104, atkInt:ranged?1.3:1.05
        }));
      }
    }
  }
  feed('Gelombang minion '+G.wave, 'neutral');
}

function feed(text,cls){
  const el=document.createElement('div');
  el.className='fitem'; el.textContent=text;
  el.style.color = cls==='a'?'#8ef0b0' : cls==='b'?'#ff9ecb' : '#c9e8d8';
  $('feed').prepend(el);
  setTimeout(()=>el.remove(),4200);
  while($('feed').children.length>5) $('feed').lastChild.remove();
}

/* ---------------- COMBAT ---------------- */
function enemiesOf(u){
  return G.units.filter(o=>!o.dead&&o.team!==u.team);
}
function nearestEnemy(u,maxD,filterKind){
  let best=null,bd=maxD;
  for(const o of G.units){
    if(o.dead||o.team===u.team) continue;
    if(filterKind&&o.kind!==filterKind) continue;
    const d=dist(u,o);
    if(d<bd){bd=d;best=o;}
  }
  return best;
}
function aliveAllies(u){
  return G.units.filter(o=>!o.dead&&o.team===u.team);
}

function dealDamage(target,amount,source,opts){
  if(target.dead) return;
  let dmg=amount;
  if(source&&source.kind==='minion'&&(target.kind==='tower'||target.kind==='core')) dmg*=1.4;
  if(target.dmgCutT>0) dmg*=(1-target.dmgCut);
  if(target.shield>0){
    const abs=Math.min(target.shield,dmg);
    target.shield-=abs; dmg-=abs;
  }
  target.hp-=dmg;
  if(target.recallT>0){ target.recallT=0; }
  floatText(target.x,target.y-18,Math.round(dmg),source&&source.team===0?'#b6ffd4':'#ffb8cf');
  for(let i=0;i<3;i++) addPart(target.x+rnd(-8,8),target.y+rnd(-8,8),rnd(-40,40),rnd(-70,-20),'#ffd6e8',0.35,3);
  if(source&&source.kind==='hero'){ sfx.hit(); if(dmg>=40&&window.WG_FX) WG_FX.atkHit(target.x,target.y-8,source.col||'#ffffff',dmg>=90); }
  if(target.hp<=0) killUnit(target,source);
}

function killUnit(u,source){
  if(u.dead) return;
  u.dead=true;
  const killer = source && source.kind==='hero' ? source : null;
  if(u.kind==='minion'){
    addGoldXp(killer,20,26);
  } else if(u.kind==='tower'){
    addGoldXp(killer,120,90);
    feed((u.team===0?'Menara tim hijau':'Menara tim pink')+' hancur', u.team===0?'b':'a');
    boom(u.x,u.y,'#ffe9a0',26);
  } else if(u.kind==='core'){
    boom(u.x,u.y,'#ffffff',50);
    endGame(u.team===0?1:0);
  } else if(u.kind==='hero'){
    u.deaths++; u.respawn=6+u.level*1.4;
    if(killer){killer.kills++; G.score[killer.team]++; registerKillStreak(killer,u);}
    else G.score[u.team===0?1:0]++;
    addGoldXp(killer,180,140);
    feed((killer?killer.heroName:'Menara')+' membunuh '+u.heroName, (killer?killer.team:0)===0?'a':'b');
    boom(u.x,u.y,u.team===0?'#8ef0b0':'#ff9ecb',22);
    if(u.isPlayer) sfx.death();
  }
}

function addGoldXp(hero,gold,xp){
  if(!hero) return;
  G.gold=(G.gold||0);
  hero.gold=(hero.gold||0)+gold;
  if(hero.isPlayer) G.player.gold=hero.gold;
  hero.xp+=xp;
  const need=()=>110+ (hero.level-1)*95;
  while(hero.xp>=need()&&hero.level<15){
    hero.xp-=need(); hero.level++;
    hero.maxHp=Math.round(hero.baseHp*(1+0.1*(hero.level-1)));
    hero.dmg=Math.round(hero.baseDmg*(1+0.08*(hero.level-1)));
    hero.hp=Math.min(hero.maxHp,hero.hp+hero.maxHp*0.25);
    hero.maxMana+=12; hero.mana=hero.maxMana;
    if(hero.isPlayer){floatText(hero.x,hero.y-46,'LEVEL '+hero.level,'#ffd86b');}
  }
}

function attack(u,target){
  u.atkTimer=u.atkInt; u.atkFlash=1;
  u.face=target.x<u.x?-1:1;
  if(u.kind==='hero'&&u.range<150){ // melee slash
    const hc=u.col||'#b6ffd4';
    if(window.WG_FX) WG_FX.atkSlash(u.x+u.face*24,u.y-8,u.face,hc,46);
    dealDamage(target,u.dmg,u);
    if(window.WG_FX) WG_FX.atkHit(target.x,target.y-10,hc,false);
    for(let i=0;i<5;i++) addPart(u.x+u.face*22,u.y+rnd(-12,12),u.face*rnd(80,170),rnd(-50,50),'#ffffff',0.28,2.5);
  } else {
    G.projs.push({src:u,x:u.x,y:u.y-10,tx:target.x,ty:target.y,target,team:u.team,dmg:u.dmg,
      speed:u.kind==='tower'||u.kind==='core'?760:620,col:u.kind==='hero'?u.col:(u.team===0?'#a8ffd0':'#ffb8dc'),
      r:u.kind==='hero'?5:4});
  }
}

function addPart(x,y,vx,vy,col,life,size,rot){
  if(G.parts.length>420) return;
  G.parts.push({x,y,vx,vy,col,life,max:life,size:size||3,rot:rot||rnd(0,TAU)});
}
function boom(x,y,col,n){
  for(let i=0;i<n;i++){
    const a=rnd(0,TAU),s=rnd(60,320);
    addPart(x,y,Math.cos(a)*s,Math.sin(a)*s,col,rnd(0.35,0.9),rnd(2,6),rnd(0,TAU));
  }
}
function floatText(x,y,txt,col){
  if(G.texts.length>90) return;
  G.texts.push({x,y,txt:String(txt),col:col||'#fff',life:0.85,max:0.85});
}

/* ---------------- SKILLS ---------------- */
function castSkill(u,idx){
  if(!u||u.dead||u.stun>0) return false;
  const h=heroById(u.heroId), sk=h.skills[idx];
  if(!sk||u.cd[idx]>0||u.mana<sk.cost) return false;
  u.cd[idx]=sk.cd; u.mana-=sk.cost; sfx.skill();
  if(window.WG_FX) WG_FX.cast(u.x,u.y,u.col||'#9df7ff');
  const lv=u.level, R=sk.range||620;
  const tgt=nearestEnemy(u,R);
  const heroT=nearestEnemy(u,R,'hero');
  const aim=tgt?{x:tgt.x,y:tgt.y}:{x:u.x+u.face*220,y:u.y};
  const dmg=sk.dmg?(sk.dmg+lv*(sk.grow||10)):0;

  switch(sk.type){
    case 'aoe':{
      const px=sk.atSelf?u.x:aim.x, py=sk.atSelf?u.y:aim.y;
      aoe(px,py,sk.radius,u,dmg,h.col,{slow:sk.slow,stun:sk.stun,root:sk.root});
      if(window.WG_FX){
        if(u.heroId==='iwa'||u.heroId==='bihun'||u.heroId==='dadang') WG_FX.quake(px,py,sk.radius,h.col);
        else WG_FX.burst(px,py,sk.radius,h.col,u.heroId==='ahong'||u.heroId==='mail'?'spark':'petal');
      }
      break;}
    case 'healAll':{
      for(const a of aliveAllies(u)){
        if(a.kind!=='hero') continue;
        if(Math.hypot(a.x-u.x,a.y-u.y)>(sk.radius||520)) continue;
        const amt=sk.amount+lv*(sk.grow||14);
        a.hp=Math.min(a.maxHp,a.hp+amt);
        if(sk.shield){ a.shield=sk.shield+lv*6; a.shieldT=5; }
        floatText(a.x,a.y-30,'+'+Math.round(amt),'#9dff6b');
        ring(a.x,a.y,46,'#9dff6b');
        if(window.WG_FX) WG_FX.heal(a.x,a.y,h.col);
      }
      break;}
    case 'healOne':{
      let best=null,bp=1.01;
      for(const a of aliveAllies(u)){
        if(a.kind!=='hero') continue;
        const p=a.hp/a.maxHp;
        if(p<bp&&dist(u,a)<(sk.range||520)){bp=p;best=a;}
      }
      const t=best||u;
      const amt=sk.amount+lv*(sk.grow||16);
      t.hp=Math.min(t.maxHp,t.hp+amt);
      floatText(t.x,t.y-30,'+'+Math.round(amt),'#9dff6b');
      ring(t.x,t.y,50,'#9dff6b');
      if(window.WG_FX) WG_FX.heal(t.x,t.y,h.col);
      break;}
    case 'shieldAll':{
      for(const a of aliveAllies(u)){
        if(a.kind!=='hero') continue;
        if(Math.hypot(a.x-u.x,a.y-u.y)>(sk.radius||430)) continue;
        a.shield=sk.amount+lv*8; a.shieldT=sk.dur||4;
        ring(a.x,a.y,44,'#9fe6ff');
        if(window.WG_FX) WG_FX.dome(a.x,a.y,46,h.col);
      }
      break;}
    case 'shieldSelf':{
      u.shield=sk.amount+lv*10; u.shieldT=sk.dur||5;
      ring(u.x,u.y,50,'#a0b4ff');
      if(window.WG_FX) WG_FX.dome(u.x,u.y,54,h.col);
      break;}
    case 'selfBuff':{
      u.dmgCut=sk.dmgCut||0.45; u.dmgCutT=sk.dur||3;
      if(sk.heal){ u.hp=Math.min(u.maxHp,u.hp+sk.heal+lv*8); floatText(u.x,u.y-32,'+'+Math.round(sk.heal+lv*8),'#9dff6b'); }
      ring(u.x,u.y,60,'#ffd86b');
      if(window.WG_FX) WG_FX.dome(u.x,u.y,50,h.col);
      break;}
    case 'dash':{
      const sx=u.x, sy=u.y;
      moveToward(u,sx+u.face*(sk.dist||300),sy,1500,0.35);
      for(const e of G.units){
        if(e.dead||e.team===u.team) continue;
        if(dist({x:sx,y:sy},e)<(sk.radius||110)+200||dist(u,e)<(sk.radius||110))
          dealDamage(e,dmg,u);
      }
      for(let i=0;i<10;i++) addPart(lerp(sx,u.x,Math.random()),lerp(sy,u.y,Math.random())+rnd(-14,14),rnd(-30,30),rnd(-30,30),h.col,0.3,3);
      if(window.WG_FX){ WG_FX.dash(sx,sy,u.x,u.y,h.col); WG_FX.blink(u.x,u.y,h.col); }
      break;}
    case 'cone':{
      for(const e of G.units){
        if(e.dead||e.team===u.team) continue;
        const d=dist(u,e);
        if(d<(sk.radius||230)&&(e.x-u.x)*u.face>-25){
          dealDamage(e,dmg,u);
          if(sk.slow) e.slow=Math.max(e.slow,sk.slow);
          if(sk.stun) e.stun=Math.max(e.stun,sk.stun);
        }
      }
      slashArc(u,sk.radius||230,h.col);
      if(window.WG_FX) WG_FX.slash(u.x,u.y,u.face,sk.radius||230,h.col);
      break;}
    case 'line':{
      const L=sk.len||600, Wd=sk.width||70;
      for(const e of G.units){
        if(e.dead||e.team===u.team) continue;
        const dx=(e.x-u.x)*u.face;
        if(dx>-30&&dx<L&&Math.abs(e.y-u.y)<Wd){
          dealDamage(e,dmg,u);
          if(sk.slow) e.slow=Math.max(e.slow,sk.slow);
        }
      }
      for(let i=0;i<16;i++) addPart(u.x+u.face*i*(L/16),u.y+rnd(-Wd/3,Wd/3),u.face*80,rnd(-14,14),h.col,0.32,4);
      if(window.WG_FX) WG_FX.beam(u.x,u.y,u.face,L,Wd*1.5,h.col);
      break;}
    case 'fan':{
      const t=nearestEnemy(u,560);
      if(t){
        const base=Math.atan2(t.y-u.y,t.x-u.x);
        const n=sk.count||3, sp=sk.spread||0.2;
        for(let i=0;i<n;i++){
          const ang=base+(i-(n-1)/2)*sp;
          shoot(u,u.x,u.y,u.x+Math.cos(ang)*460,u.y+Math.sin(ang)*460,dmg,h.col);
        }
      }
      break;}
    case 'target':{
      if(tgt){
        dealDamage(tgt,dmg,u);
        if(sk.root) tgt.stun=Math.max(tgt.stun,sk.root);
        if(sk.slow) tgt.slow=Math.max(tgt.slow,sk.slow);
        ring(tgt.x,tgt.y,60,h.col);
        if(window.WG_FX) WG_FX.bind(tgt.x,tgt.y,h.col);
      }
      break;}
    case 'execute':{
      if(tgt){
        const bonus=tgt.hp/tgt.maxHp<0.4?(sk.bonus||0):0;
        dealDamage(tgt,dmg+bonus,u);
        boom(tgt.x,tgt.y,h.col,16);
        if(window.WG_FX){ WG_FX.strike(tgt.x,tgt.y,h.col); WG_FX.slash(tgt.x,tgt.y,u.face,70,h.col); }
      }
      break;}
    case 'multi':{
      const c=tgt?{x:tgt.x,y:tgt.y}:aim;
      const n=sk.count||6, rad=sk.radius||240;
      for(let i=0;i<n;i++){
        const a=rnd(0,TAU), r=rnd(0,rad);
        G.projs.push({src:u,x:c.x+Math.cos(a)*r,y:c.y+Math.sin(a)*r-160,tx:c.x+Math.cos(a)*r,ty:c.y+Math.sin(a)*r,
          target:null,team:u.team,dmg:dmg,speed:900,col:h.col,r:5,delay:0.15+i*(sk.burst||90)/1000,burst:true});
      }
      break;}
  }
  return true;
}

function aoe(x,y,radius,src,dmg,col,opt){
  opt=opt||{};
  ring(x,y,radius,col);
  for(const e of G.units){
    if(e.dead||e.team===src.team) continue;
    if(Math.hypot(e.x-x,e.y-y)<radius+e.r){
      dealDamage(e,dmg,src);
      if(opt.slow) e.slow=Math.max(e.slow,opt.slow);
      if(opt.stun) e.stun=Math.max(e.stun,opt.stun);
      if(opt.root) e.stun=Math.max(e.stun,opt.root);
    }
  }
  for(let i=0;i<14;i++){
    const a=rnd(0,TAU),r=rnd(0,radius);
    addPart(x+Math.cos(a)*r,y+Math.sin(a)*r,Math.cos(a)*60,Math.sin(a)*60,col,0.5,4);
  }
}
function healArea(src,radius,amount){
  for(const a of aliveAllies(src)){
    if(a.kind!=='hero') continue;
    if(Math.hypot(a.x-src.x,a.y-src.y)<radius){
      a.hp=Math.min(a.maxHp,a.hp+amount);
      floatText(a.x,a.y-28,'+'+Math.round(amount),'#9dff6b');
      ring(a.x,a.y,40,'#9dff6b');
    }
  }
}
function ring(x,y,r,col){ G.parts.push({ring:true,x,y,r,col,life:0.45,max:0.45}); }
function slashArc(u,r,col){
  for(let i=-3;i<=3;i++){
    const a=Math.atan2(0,u.face)+i*0.28;
    addPart(u.x+Math.cos(a)*r*0.6,u.y+Math.sin(a)*r*0.6,u.face*80,Math.sin(a)*80,col,0.3,5);
  }
}
function shoot(src,x,y,tx,ty,dmg,col){
  G.projs.push({src,x,y,tx,ty,target:null,team:src.team,dmg,speed:720,col,r:5});
}


/* ---------------- BATTLE SPELLS (Recall / Regen / Flicker) ---------------- */
const SPELL_CD={recall:0,regen:35,flick:60};
function castSpell(u,kind){
  if(!u||u.dead||u.stun>0||G.over) return false;
  if(kind==='recall'){
    if(u.recallT>0){ u.recallT=0; floatText(u.x,u.y-40,'BATAL','#ffb8cf'); return true; }
    u.recallT=4; floatText(u.x,u.y-40,'RECALL...','#7ce0ff'); ring(u.x,u.y,60,'#7ce0ff');
    if(window.WG_FX) WG_FX.dome(u.x,u.y,40,'#7ce0ff'); return true;
  }
  if(kind==='regen'){
    if(u.sp.regen>0) return false;
    u.sp.regen=SPELL_CD.regen; u.regenT=4;
    floatText(u.x,u.y-40,'REGEN','#9dff6b'); ring(u.x,u.y,60,'#9dff6b');
    if(window.WG_FX) WG_FX.heal(u.x,u.y,'#9dff6b'); return true;
  }
  if(kind==='flick'){
    if(u.sp.flick>0) return false;
    u.sp.flick=SPELL_CD.flick;
    let dx=input.joy.dx, dy=input.joy.dy;
    if(Math.hypot(dx,dy)<0.2){ dx=u.face; dy=0; }
    const m=Math.hypot(dx,dy)||1;
    const fx0=u.x,fy0=u.y;
    for(let i=0;i<10;i++) addPart(u.x+rnd(-8,8),u.y+rnd(-8,8),rnd(-60,60),rnd(-60,60),'#ffd86b',0.4,4);
    u.x=clamp(u.x+dx/m*260,60,WORLD.w-60); u.y=clamp(u.y+dy/m*260,60,WORLD.h-60);
    if(window.WG_FX){ WG_FX.blink(fx0,fy0,'#ffd86b'); WG_FX.blink(u.x,u.y,'#ffd86b'); }
    for(let i=0;i<10;i++) addPart(u.x+rnd(-8,8),u.y+rnd(-8,8),rnd(-60,60),rnd(-60,60),'#ffd86b',0.4,4);
    ring(u.x,u.y,70,'#ffd86b'); return true;
  }
  return false;
}
function tickSpells(u,dt){
  for(const k in u.sp) if(u.sp[k]>0) u.sp[k]=Math.max(0,u.sp[k]-dt);
  if(u.regenT>0){ u.regenT-=dt; u.hp=Math.min(u.maxHp,u.hp+u.maxHp*0.07*dt); }
  if(u.recallT>0){
    u.recallT-=dt;
    if(Math.random()<dt*10) addPart(u.x+rnd(-14,14),u.y+rnd(-10,10),0,rnd(-60,-20),'#7ce0ff',0.5,3);
    if(u.recallT<=0){
      const c=CORE_POS[u.team];
      u.x=c.x+(u.team===0?90:-90); u.y=c.y+rnd(-50,50);
      u.hp=Math.min(u.maxHp,u.hp+u.maxHp*0.25);
      ring(u.x,u.y,80,'#7ce0ff'); floatText(u.x,u.y-40,'KEMBALI','#7ce0ff');
    }
  }
}

/* ---------------- AI + CONTROL ---------------- */
function moveToward(u,tx,ty,spd,dt){
  const dx=tx-u.x,dy=ty-u.y,d=Math.hypot(dx,dy);
  if(d<1) return;
  const nx=dx/d,ny=dy/d;
  u.mv=0.12;
  const step=Math.min(spd*dt,d);
  u.x+=nx*step; u.y+=ny*step;
  if(Math.abs(nx)>0.15) u.face=nx>0?1:-1;
  u.x=clamp(u.x,60,WORLD.w-60); u.y=clamp(u.y,60,WORLD.h-60);
}

function pushPoint(u){
  const tgt=CORE_POS[1-u.team];
  if(Math.abs(u.x-tgt.x)<340) return tgt;
  return {x:tgt.x,y:LANES[u.lane]};
}

function minionAct(m,dt,spd){
  m.atkTimer-=dt;
  const t=nearestEnemy(m,m.range+30);
  if(!t){
    const pp=pushPoint(m);
    moveToward(m,pp.x,pp.y,spd,dt);
  } else if(dist(m,t)>m.range*0.9){
    moveToward(m,t.x,t.y,spd,dt);
  } else if(m.atkTimer<=0){ attack(m,t); }
}

function towerAct(u,dt){
  u.atkTimer-=dt;
  if(u.atkTimer>0) return;
  const t=nearestEnemy(u,u.range);
  if(t) attack(u,t);
}

function heroAI(h,dt,spd){
  h.atkTimer-=dt;
  const core=G.units.find(o=>o.kind==='core'&&o.team===h.team&&!o.dead);
  if(h.hp<h.maxHp*0.45&&h.sp&&h.sp.regen<=0&&h.regenT<=0) castSpell(h,'regen');
  if(h.hp<h.maxHp*0.3&&core){
    moveToward(h,core.x,core.y,spd*1.15,dt);
    if(dist(h,core)<250) h.hp=Math.min(h.maxHp,h.hp+h.maxHp*0.18*dt);
    return;
  }
  let t=nearestEnemy(h,430,'hero');
  if(!t){
    let best=null,bd=1e9;
    for(const o of G.units){
      if(o.dead||o.team===h.team) continue;
      const d=dist(h,o);
      const w=(o.kind==='core'||o.kind==='tower')?d*0.55:d;
      if(d<620&&w<bd){bd=w;best=o;}
    }
    t=best;
  }
  if(!t){ const pp=pushPoint(h); moveToward(h,pp.x,pp.y,spd,dt); return; }
  h.aiTimer-=dt;
  if(h.aiTimer<=0){
    h.aiTimer=rnd(0.7,1.8);
    if(dist(h,t)<430){
      if(h.cd[2]<=0&&(t.kind==='hero'||Math.random()<0.35)) castSkill(h,2);
      else if(h.cd[0]<=0&&Math.random()<0.7) castSkill(h,0);
      else if(h.cd[1]<=0&&Math.random()<0.5) castSkill(h,1);
    }
  }
  if(dist(h,t)>h.range*0.88) moveToward(h,t.x,t.y,spd,dt);
  else if(h.atkTimer<=0) attack(h,t);
}

function playerAct(p,dt,spd){
  p.atkTimer-=dt;
  if(window.__WAR_AUTO){ heroAI(p,dt,spd); return; }
  let vx=0,vy=0;
  if(input.joy.on){ vx=input.joy.dx; vy=input.joy.dy; }
  const k=input.keys;
  if(k['a']||k['arrowleft'])vx-=1; if(k['d']||k['arrowright'])vx+=1;
  if(k['w']||k['arrowup'])vy-=1; if(k['s']||k['arrowdown'])vy+=1;
  const mag=Math.hypot(vx,vy);
  if(mag>0.15){ if(p.recallT>0) p.recallT=0; moveToward(p,p.x+vx/mag*100,p.y+vy/mag*100,spd*Math.min(1,mag),dt); }
  const t=nearestEnemy(p,p.range);
  if(t&&p.atkTimer<=0) attack(p,t);
}

/* ---------------- UPDATE ---------------- */
function update(dt){
  G.t+=dt;
  if(G.t>=G.nextWave){ spawnWave(); G.nextWave+=20; }

  for(const u of G.units){
    if(u.dead) continue;
    u.anim+=dt;
    if(u.atkFlash>0) u.atkFlash=Math.max(0,u.atkFlash-dt*3.2);
    if(u.mv>0) u.mv-=dt;
    if(u.stun>0){ u.stun-=dt; continue; }
    if(u.slow>0) u.slow-=dt;
    if(u.dmgCutT>0) u.dmgCutT-=dt;
    if(u.shieldT>0){ u.shieldT-=dt; if(u.shieldT<=0) u.shield=0; }
    const spd=u.speed*(u.slow>0?0.68:1);

    if(u.kind==='tower'||u.kind==='core'){ towerAct(u,dt); continue; }
    if(u.kind==='minion'){ minionAct(u,dt,spd); continue; }
    if(u.kind==='hero'){
      for(let i=0;i<3;i++) if(u.cd[i]>0) u.cd[i]=Math.max(0,u.cd[i]-dt);
      tickSpells(u,dt);
      u.mana=Math.min(u.maxMana,u.mana+(7+u.level*1.1)*dt);
      if(u.isPlayer) playerAct(u,dt,spd); else heroAI(u,dt,spd);
      const core=G.units.find(o=>o.kind==='core'&&o.team===u.team&&!o.dead);
      if(core&&dist(u,core)<235){ u.hp=Math.min(u.maxHp,u.hp+u.maxHp*0.1*dt); }
    }
  }
  separate();

  // respawn
  for(const u of G.units){
    if(u.kind==='hero'&&u.dead){
      u.respawn-=dt;
      if(u.respawn<=0&&!G.over){
        const c=CORE_POS[u.team];
        u.dead=false; u.hp=u.maxHp; u.mana=u.maxMana;
        u.x=c.x+ (u.team===0?70:-70); u.y=c.y+rnd(-70,70);
        u.stun=0; u.slow=0; u.cd=[0,0,0];
        if(u.isPlayer) floatText(u.x,u.y-50,'RESPAWN','#b6ffd4');
      }
    }
  }

  // projectiles
  for(let i=G.projs.length-1;i>=0;i--){
    const p=G.projs[i];
    if(p.delay>0){ p.delay-=dt; continue; }
    let tx=p.tx,ty=p.ty;
    if(p.target&&!p.target.dead){ tx=p.target.x; ty=p.target.y; }
    const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy);
    if(d<14){
      if(p.burst){
        for(const e of G.units){
          if(e.dead||e.team===p.team) continue;
          if(Math.hypot(e.x-tx,e.y-ty)<90) dealDamage(e,p.dmg,p.src||{team:p.team,kind:'minion'});
        }
        ring(tx,ty,90,p.col);
        if(window.WG_FX) WG_FX.strike(tx,ty,p.col);
        G.projs.splice(i,1); continue;
      }
      if(p.target&&!p.target.dead) dealDamage(p.target,p.dmg,p.src||{team:p.team,kind:'minion'});
      else if(!p.target){
        for(const e of G.units){
          if(e.dead||e.team===p.team) continue;
          if(Math.hypot(e.x-tx,e.y-ty)<e.r+18){ dealDamage(e,p.dmg,p.src||{team:p.team,kind:'minion'}); break; }
        }
      }
      addPart(tx,ty,rnd(-20,20),rnd(-20,20),p.col,0.3,4);
      if(window.WG_FX&&((p.src&&p.src.kind==='hero')||p.r>=5)) WG_FX.atkHit(tx,ty-6,p.col,p.r>=5);
      G.projs.splice(i,1); continue;
    }
    p.x+=dx/d*p.speed*dt; p.y+=dy/d*p.speed*dt;
    if(window.WG_FX&&p.src&&p.src.kind==='hero'&&Math.random()<0.55) WG_FX.atkTrail(p.x,p.y-8,p.col);
  }

  if(window.WG_FX) WG_FX.update(dt);
  // particles
  for(let i=G.parts.length-1;i>=0;i--){
    const q=G.parts[i];
    q.life-=dt;
    if(q.life<=0){ G.parts.splice(i,1); continue; }
    if(!q.ring){ q.x+=q.vx*dt; q.y+=q.vy*dt; q.vx*=0.94; q.vy*=0.94; q.rot+=dt*3; }
  }
  for(let i=G.texts.length-1;i>=0;i--){
    const t=G.texts[i]; t.life-=dt; t.y-=42*dt;
    if(t.life<=0) G.texts.splice(i,1);
  }

  // cleanup
  G.units=G.units.filter(u=>!(u.dead&&u.kind!=='hero'));

  updateCam();
  updateHUD();
}

function separate(){
  const us=G.units;
  for(let i=0;i<us.length;i++){
    const a=us[i]; if(a.dead||a.speed<=0) continue;
    for(let j=i+1;j<us.length;j++){
      const b=us[j]; if(b.dead) continue;
      const dx=b.x-a.x,dy=b.y-a.y;
      const d=Math.hypot(dx,dy)||0.01;
      const min=(a.r+b.r)*0.82;
      if(d<min){
        const push=(min-d)/2, nx=dx/d, ny=dy/d;
        if(a.speed>0){a.x-=nx*push;a.y-=ny*push;}
        if(b.speed>0){b.x+=nx*push;b.y+=ny*push;}
      }
    }
  }
}

function updateCam(){
  const z=G.zoom, T=G.tilt, vw=W/z, vh=H/(z*T);
  const p=G.player;
  let cx=(p?p.x:WORLD.w/2)-vw/2, cy=(p?p.y:WORLD.h/2)-vh/2;
  cx = vw>=WORLD.w ? (WORLD.w-vw)/2 : clamp(cx,0,WORLD.w-vw);
  cy = vh>=WORLD.h ? (WORLD.h-vh)/2 : clamp(cy,0,WORLD.h-vh);
  G.cam.x=lerp(G.cam.x,cx,0.2); G.cam.y=lerp(G.cam.y,cy,0.2);
}

/* ---------------- RENDER ---------------- */
let groundPat=null;
function buildGround(){
  const c=document.createElement('canvas'); c.width=c.height=240;
  const g=c.getContext('2d');
  g.fillStyle='#0c2318'; g.fillRect(0,0,240,240);
  for(let i=0;i<44;i++){
    const x=Math.random()*240,y=Math.random()*240,r=Math.random()*44+14;
    const grd=g.createRadialGradient(x,y,0,x,y,r);
    grd.addColorStop(0,'rgba(32,86,58,0.55)'); grd.addColorStop(1,'rgba(32,86,58,0)');
    g.fillStyle=grd; g.beginPath(); g.arc(x,y,r,0,TAU); g.fill();
  }
  for(let i=0;i<130;i++){
    g.strokeStyle='rgba(96,200,140,0.16)'; g.lineWidth=1;
    const x=Math.random()*240,y=Math.random()*240;
    g.beginPath(); g.moveTo(x,y); g.lineTo(x+Math.random()*4-2,y-4-Math.random()*6); g.stroke();
  }
  const fl=['rgba(200,107,255,0.55)','rgba(255,216,107,0.45)','rgba(255,158,203,0.45)'];
  for(let i=0;i<30;i++){
    g.fillStyle=fl[i%3];
    g.beginPath(); g.arc(Math.random()*240,Math.random()*240,1.8,0,TAU); g.fill();
  }
  groundPat=ctx.createPattern(c,'repeat');
}



/* ---------------- DEKORASI: rumput, batu, semak ---------------- */
let DECOR_SEED=null;
function makeDecor(){
  if(DECOR_SEED) return DECOR_SEED;
  const out=[];
  let r=90210;
  const rnd2=()=>{ r=(r*16807)%2147483647; return r/2147483647; };
  const laneY=LANES;
  const nearLane=(y,pad)=>laneY.some(ly=>Math.abs(y-ly)<pad);
  // rumput
  for(let i=0;i<340;i++){
    const x=60+rnd2()*(WORLD.w-120), y=50+rnd2()*(WORLD.h-100);
    if(nearLane(y,34)&&rnd2()<0.55) continue;
    out.push({kind:'grass',x,y,s:0.6+rnd2()*1.15,seed:rnd2()*6.283,n:3+Math.floor(rnd2()*4)});
  }
  // rumpun rumput tinggi di pinggir arena
  for(let i=0;i<70;i++){
    const edge=rnd2();
    const x=40+rnd2()*(WORLD.w-80);
    const y=edge<0.5?42+rnd2()*70:WORLD.h-42-rnd2()*70;
    out.push({kind:'grass',x,y,s:1.1+rnd2()*0.9,seed:rnd2()*6.283,n:5+Math.floor(rnd2()*4)});
  }
  // batu
  for(let i=0;i<58;i++){
    const x=90+rnd2()*(WORLD.w-180), y=80+rnd2()*(WORLD.h-160);
    if(nearLane(y,26)) continue;
    out.push({kind:'rock',x,y,s:0.55+rnd2()*1.25,seed:rnd2()*6.283});
  }
  // semak bunga
  for(let i=0;i<44;i++){
    const x=80+rnd2()*(WORLD.w-160), y=70+rnd2()*(WORLD.h-140);
    if(nearLane(y,30)) continue;
    out.push({kind:'bush',x,y,s:0.6+rnd2()*0.9,seed:rnd2()*6.283});
  }
  DECOR_SEED=out.sort((a,b)=>a.y-b.y);
  return DECOR_SEED;
}
function drawGrass(d){
  const sway=Math.sin(G.t*1.3+d.seed)*2.2*d.s;
  ctx.save();
  ctx.translate(d.x,d.y);
  ctx.scale(1,1/G.tilt*0.55);
  ctx.strokeStyle='rgba(60,140,95,0.85)';
  for(let i=0;i<d.n;i++){
    const off=(i-(d.n-1)/2)*3.4*d.s;
    const hgt=(10+((i*7)%9))*d.s;
    ctx.lineWidth=1.6*d.s;
    ctx.strokeStyle=i%2?'rgba(84,196,132,0.9)':'rgba(56,132,92,0.9)';
    ctx.beginPath();
    ctx.moveTo(off,0);
    ctx.quadraticCurveTo(off+sway*0.5,-hgt*0.6,off+sway,-hgt);
    ctx.stroke();
  }
  ctx.restore();
}
function drawRock(d){
  const s=d.s;
  ctx.save();
  ctx.translate(d.x,d.y);
  ctx.scale(1,1/G.tilt*0.8);
  // bayangan
  ctx.fillStyle='rgba(0,0,0,0.32)';
  ctx.beginPath(); ctx.ellipse(0,2,13*s,5*s,0,0,TAU); ctx.fill();
  // badan batu
  const g=ctx.createLinearGradient(0,-16*s,0,3*s);
  g.addColorStop(0,'#9fb3ad'); g.addColorStop(0.55,'#6d827d'); g.addColorStop(1,'#41524e');
  ctx.fillStyle=g;
  ctx.beginPath();
  ctx.moveTo(-12*s,2);
  ctx.lineTo(-9*s,-9*s);
  ctx.lineTo(-2*s,-14*s);
  ctx.lineTo(6*s,-11*s);
  ctx.lineTo(11*s,-3*s);
  ctx.lineTo(9*s,2);
  ctx.closePath(); ctx.fill();
  // sisi terang
  ctx.fillStyle='rgba(226,255,246,0.35)';
  ctx.beginPath();
  ctx.moveTo(-9*s,-9*s); ctx.lineTo(-2*s,-14*s); ctx.lineTo(2*s,-8*s); ctx.lineTo(-6*s,-4*s);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle='rgba(12,26,22,0.6)'; ctx.lineWidth=1.2; ctx.stroke();
  // lumut
  ctx.fillStyle='rgba(92,190,130,0.35)';
  ctx.beginPath(); ctx.ellipse(3*s,-2*s,5*s,2.4*s,0.2,0,TAU); ctx.fill();
  ctx.restore();
}
function drawBush(d){
  const s=d.s, sway=Math.sin(G.t*0.9+d.seed)*1.4;
  ctx.save();
  ctx.translate(d.x,d.y);
  ctx.scale(1,1/G.tilt*0.7);
  ctx.fillStyle='rgba(0,0,0,0.28)';
  ctx.beginPath(); ctx.ellipse(0,2,12*s,4.4*s,0,0,TAU); ctx.fill();
  const g=ctx.createRadialGradient(-3*s,-10*s,1,0,-6*s,16*s);
  g.addColorStop(0,'#7fe3ab'); g.addColorStop(1,'#1f5c3d');
  ctx.fillStyle=g;
  ctx.beginPath(); ctx.arc(-5*s+sway,-5*s,7*s,0,TAU); ctx.arc(4*s+sway,-7*s,8*s,0,TAU); ctx.arc(sway,-2*s,7.5*s,0,TAU); ctx.fill();
  // bunga kecil
  ctx.fillStyle='rgba(255,196,224,0.95)';
  ctx.beginPath(); ctx.arc(-3*s+sway,-11*s,1.9*s,0,TAU); ctx.arc(6*s+sway,-4*s,1.7*s,0,TAU); ctx.fill();
  ctx.restore();
}
function drawDecorItem(d){
  if(d.kind==='grass') drawGrass(d);
  else if(d.kind==='rock') drawRock(d);
  else drawBush(d);
}

let BG_SEED=null;
const GRAD={};
function drawFarLayer(){
  if(!BG_SEED){
    BG_SEED=[];
    let r=1337;
    const rnd2=()=>{ r=(r*16807)%2147483647; return r/2147483647; };
    for(let i=0;i<70;i++){
      BG_SEED.push({x:rnd2()*WORLD.w, y:-40+rnd2()*230, s:0.5+rnd2()*1.4, f:rnd2()});
    }
  }
  ctx.save();
  // parallax: lapisan jauh bergerak lebih lambat dari kamera
  ctx.translate(G.cam.x*0.42, G.cam.y*0.42);
  // bukit samar
  const g=ctx.createLinearGradient(0,-80,0,190);
  g.addColorStop(0,'rgba(10,40,28,0.95)'); g.addColorStop(1,'rgba(10,40,28,0)');
  ctx.fillStyle=g;
  ctx.beginPath(); ctx.moveTo(-200,-80);
  for(let x=-200;x<=WORLD.w+200;x+=140){
    const hgt=90+Math.sin(x*0.004)*46+Math.cos(x*0.011)*26;
    ctx.lineTo(x, hgt-70);
  }
  ctx.lineTo(WORLD.w+200,-80); ctx.closePath(); ctx.fill();
  // bunga jauh
  for(const b of BG_SEED){
    const s=b.s;
    ctx.globalAlpha=0.35+0.3*Math.sin(G.t*0.8+b.f*6)*0.5+0.15;
    ctx.fillStyle=b.f>0.5?'rgba(255,180,215,0.55)':'rgba(160,255,200,0.5)';
    ctx.beginPath(); ctx.arc(b.x,b.y,2.2*s,0,TAU); ctx.fill();
    ctx.strokeStyle='rgba(120,200,160,0.35)'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(b.x,b.y); ctx.lineTo(b.x,b.y+7*s); ctx.stroke();
  }
  ctx.globalAlpha=1;
  ctx.restore();
}

function drawLane(y){
  ctx.save();
  ctx.lineCap='round';
  ctx.strokeStyle='rgba(150,255,200,0.055)'; ctx.lineWidth=170;
  ctx.beginPath(); ctx.moveTo(200,y); ctx.lineTo(WORLD.w-200,y); ctx.stroke();
  ctx.strokeStyle='rgba(190,255,220,0.13)'; ctx.lineWidth=2; ctx.setLineDash([16,24]);
  ctx.beginPath(); ctx.moveTo(210,y); ctx.lineTo(WORLD.w-210,y); ctx.stroke();
  ctx.restore();
}

function hpBar(u,w,yoff){
  const pct=clamp(u.hp/u.maxHp,0,1);
  const w2=w, x=u.x-w2/2, y=u.y-yoff;
  ctx.fillStyle='rgba(0,0,0,0.62)';
  ctx.fillRect(x-1,y-1,w2+2,7);
  ctx.fillStyle = u.team===0?'#5ce89a':'#ff6fa8';
  ctx.fillRect(x,y,w2*pct,5);
  if(u.shield>0){ ctx.fillStyle='rgba(160,220,255,0.75)'; ctx.fillRect(x,y,w2*clamp(u.shield/u.maxHp,0,1),5); }
}

function upright(u,fn){
  ctx.save();
  ctx.translate(u.x,u.y);
  ctx.scale(1,1/G.tilt);
  ctx.translate(-u.x,-u.y);
  // skala kedalaman: makin jauh dari kamera, makin kecil (kesan 3D)
  const cy=G.cam.y+H/(2*G.zoom*G.tilt);
  const dep=(u.y-cy)/2400;
  const sc=clamp(1-dep*0.30,0.84,1.12);
  if(Math.abs(sc-1)>0.002){
    const baseY=u.y+(u.kind==='tower'||u.kind==='core'?36:12);
    ctx.translate(u.x,baseY); ctx.scale(sc,sc); ctx.translate(-u.x,-baseY);
  }
  fn();
  ctx.restore();
}
function drawHero(u){ upright(u,()=>drawHeroBody(u)); }

const MULTI={kill:'KILL',firstblood:'FIRST BLOOD',double:'DOUBLE KILL',triple:'TRIPLE KILL',maniac:'MANIAC',savage:'SAVAGE'};
function registerKillStreak(killer,victim){
  if(!G||!killer||killer.kind!=='hero') return;
  const now=G.t||0;
  if(killer.lastKillT==null||now-killer.lastKillT>6) killer.streak=0;
  killer.streak=(killer.streak||0)+1; killer.lastKillT=now;
  const n=killer.streak;
  let name;
  if(n>=5) name='savage';
  else if(n===4) name='maniac';
  else if(n===3) name='triple';
  else if(n===2) name='double';
  else { name = G.firstBlood?'kill':'firstblood'; G.firstBlood=true; }
  sfx.announce(name);
  G.banner={txt:MULTI[name],name:(killer.heroName||'HERO').toUpperCase(),
    team:killer.team,self:!!killer.isPlayer,t:0,dur:name==='kill'?1.2:1.8};
  sayKill(killer,victim);
}
function drawBanner(){
  if(!G||!G.banner) return;
  const b=G.banner, p=b.t/b.dur;
  const a=p>0.78?(1-(p-0.78)/0.22):1;
  const sc=1+0.3*Math.max(0,(0.16-p))/0.16;
  ctx.save();
  ctx.globalAlpha=Math.max(0,Math.min(1,a));
  ctx.translate(W/2,H*0.19);
  ctx.scale(sc,sc);
  ctx.textAlign='center'; ctx.textBaseline='middle';
  const size=Math.round(Math.min(W*0.085,46));
  const tc=b.team===1?'#ff9ecb':'#8ef0b0';
  // nama hero pelaku
  const ns=Math.round(size*0.46);
  ctx.font='800 '+ns+'px system-ui,sans-serif';
  ctx.lineWidth=6; ctx.strokeStyle='rgba(0,0,0,0.7)';
  const nm=(b.self?'KAMU · ':'')+(b.name||'');
  ctx.strokeText(nm,0,-size*0.78); 
  ctx.fillStyle=tc; ctx.fillText(nm,0,-size*0.78);
  // teks multi kill
  ctx.font='900 '+size+'px system-ui,sans-serif';
  const g=ctx.createLinearGradient(0,-size*0.7,0,size*0.5);
  g.addColorStop(0,'#ffffff'); g.addColorStop(0.45,'#ffe9a0'); g.addColorStop(1,'#ff9f43');
  ctx.lineWidth=9; ctx.strokeStyle='rgba(0,0,0,0.7)'; ctx.strokeText(b.txt,0,0);
  ctx.shadowBlur=24; ctx.shadowColor='rgba(255,190,90,0.85)';
  ctx.fillStyle=g; ctx.fillText(b.txt,0,0);
  ctx.restore();
}

function drawHeroBody(u){
  const t=G.t;
  const bob=Math.sin(u.anim*3)*1.6;
  // shadow
  ctx.fillStyle='rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(u.x,u.y+u.r*0.8,u.r*0.9,u.r*0.35,0,0,TAU); ctx.fill();
  // penanda tim: garis tipis di tanah (bukan lingkaran besar)
  ctx.strokeStyle=TEAM_COL[u.team][0]; ctx.lineWidth=1.8; ctx.globalAlpha=0.75;
  ctx.beginPath(); ctx.ellipse(u.x,u.y+u.r*0.75,u.r*0.95,u.r*0.38,0,0,TAU); ctx.stroke();
  ctx.globalAlpha=1;
  // body (sprite unik per hero, diperbesar)
  ctx.save();
  ctx.translate(u.x,u.y+u.r*0.7+bob);
  const k=SPRITE_SCALE;
  ctx.scale(k,k);
  const moving=u.isPlayer?(Math.hypot(input.joy.dx,input.joy.dy)>0.15):(u.mv>0);
  if(window.WG_SPRITES) window.WG_SPRITES.draw(ctx,u.heroId,{face:u.face,moving:moving,t:u.anim,atk:u.atkFlash||0});
  ctx.restore();
  // stun stars
  if(u.stun>0){
    for(let i=0;i<3;i++){
      const a=t*4+i*2.1;
      ctx.fillStyle='#ffd86b';
      ctx.beginPath(); ctx.arc(u.x+Math.cos(a)*16,u.y-26+Math.sin(a)*5,2.6,0,TAU); ctx.fill();
    }
  }
  if(u.shield>0){
    ctx.strokeStyle='rgba(160,220,255,0.85)'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(u.x,u.y+bob,u.r+9,0,TAU); ctx.stroke();
  }
  if(u.dmgCutT>0){
    ctx.strokeStyle='rgba(92,201,255,0.9)'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.arc(u.x,u.y+bob,u.r+13,0,TAU); ctx.stroke();
  }
  hpBar(u,64,u.r+74);
  // nama di atas karakter
  const nm=u.name||u.heroName||'';
  if(nm){
    ctx.save();
    ctx.translate(u.x,u.y-88);
    ctx.scale(1,G.tilt);
    ctx.textAlign='center';
    ctx.font='bold 13px system-ui,-apple-system,sans-serif';
    ctx.lineWidth=3.6; ctx.lineJoin='round';
    ctx.strokeStyle='rgba(0,0,0,0.85)';
    ctx.strokeText(nm,0,0);
    ctx.fillStyle=u.isPlayer?'#ffe07a':(u.team===G.player.team?'#9dffc4':'#ff9dc0');
    ctx.fillText(nm,0,0);
    if(u.isPlayer){
      ctx.font='bold 9px system-ui,sans-serif';
      ctx.lineWidth=3; ctx.strokeStyle='rgba(0,0,0,0.8)';
      ctx.strokeText('KAMU',0,-12);
      ctx.fillStyle='#ffd257'; ctx.fillText('KAMU',0,-12);
    }
    ctx.restore();
  }
  // level badge
  ctx.fillStyle=TEAM_COL[u.team][2]; ctx.strokeStyle=TEAM_COL[u.team][0]; ctx.lineWidth=1.5;
  ctx.beginPath(); ctx.arc(u.x-42,u.y-u.r-71,9.5,0,TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle='#eafff2'; ctx.font='bold 10px system-ui,sans-serif';
  ctx.fillText(u.level,u.x-42,u.y-u.r-70);
  if(u.isPlayer){
    ctx.fillStyle='#b6ffd4'; ctx.font='bold 9px system-ui,sans-serif';
    ctx.fillText('KAMU',u.x,u.y-u.r-74);
    // facing arrow
    ctx.fillStyle='rgba(182,255,212,0.9)';
    ctx.beginPath();
    ctx.moveTo(u.x+u.face*(u.r*1.25+10),u.y+u.r*0.75);
    ctx.lineTo(u.x+u.face*(u.r*1.25),u.y+u.r*0.75-6);
    ctx.lineTo(u.x+u.face*(u.r*1.25),u.y+u.r*0.75+6);
    ctx.closePath(); ctx.fill();
  }
}

function drawMinion(m){ upright(m,()=>drawMinionBody(m)); }
function drawMinionBody(m){
  const col=m.team===0?'#7fe3ab':'#ff8fc0';
  ctx.fillStyle='rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(m.x,m.y+m.r*0.8,m.r*0.85,m.r*0.3,0,0,TAU); ctx.fill();
  ctx.fillStyle=col;
  if(m.ranged){
    ctx.beginPath();
    ctx.moveTo(m.x,m.y-m.r); ctx.lineTo(m.x+m.r,m.y+m.r*0.7); ctx.lineTo(m.x-m.r,m.y+m.r*0.7);
    ctx.closePath(); ctx.fill();
  } else {
    // prajurit: badan teardrop + helm + mata
    ctx.beginPath();
    ctx.moveTo(m.x,m.y-m.r*1.35);
    ctx.quadraticCurveTo(m.x+m.r*1.05,m.y-m.r*0.2,m.x+m.r*0.72,m.y+m.r*0.75);
    ctx.lineTo(m.x-m.r*0.72,m.y+m.r*0.75);
    ctx.quadraticCurveTo(m.x-m.r*1.05,m.y-m.r*0.2,m.x,m.y-m.r*1.35);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle='rgba(0,0,0,0.45)';
    ctx.beginPath(); ctx.arc(m.x-m.r*0.28,m.y-m.r*0.25,m.r*0.16,0,TAU);
    ctx.arc(m.x+m.r*0.28,m.y-m.r*0.25,m.r*0.16,0,TAU); ctx.fill();
  }
  ctx.strokeStyle='rgba(0,0,0,0.4)'; ctx.lineWidth=1; ctx.stroke();
  hpBar(m,m.r*2.6,m.r+11);
}

function drawTower(u){ upright(u,()=>drawTowerBody(u)); }
function drawTowerBody(u){
  const col=TEAM_COL[u.team], x=u.x, y=u.y, t=G.t;
  const glow=0.65+0.35*Math.sin(t*2.4+x*0.01);
  const crys=u.team===0?'#6dffb0':'#ff5c8a';

  // cincin jangkauan tipis + 4 ujung emas (seperti ML)
  const R=u.range*0.62;
  ctx.save();
  ctx.strokeStyle='rgba(255,226,140,0.28)'; ctx.lineWidth=1.6;
  ctx.beginPath(); ctx.ellipse(x,y+18,R,R*0.42,0,0,TAU); ctx.stroke();
  ctx.fillStyle='rgba(255,226,140,0.7)';
  for(let i=0;i<4;i++){
    const a=i/4*TAU+Math.PI/4, px=x+Math.cos(a)*R, py=y+18+Math.sin(a)*R*0.42;
    ctx.save(); ctx.translate(px,py); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(8,0); ctx.lineTo(0,-2.4); ctx.lineTo(-8,0); ctx.lineTo(0,2.4); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  ctx.restore();

  // bayangan + kolam dasar
  ctx.fillStyle='rgba(0,0,0,0.38)';
  ctx.beginPath(); ctx.ellipse(x,y+20,38,13,0,0,TAU); ctx.fill();
  ctx.fillStyle='#6f7b72';
  ctx.beginPath(); ctx.ellipse(x,y+17,30,10,0,0,TAU); ctx.fill();
  ctx.strokeStyle=col[1]; ctx.lineWidth=2;
  ctx.beginPath(); ctx.ellipse(x,y+17,30,10,0,0,TAU); ctx.stroke();

  // badan bertingkat: bawah, tengah, atas (putih krem)
  function tier(cy,w,h,top){
    const g=ctx.createLinearGradient(x-w,0,x+w,0);
    g.addColorStop(0,'#9aa09a'); g.addColorStop(0.45,'#f1ead6'); g.addColorStop(1,'#b9b29c');
    ctx.fillStyle=g;
    ctx.beginPath();
    ctx.moveTo(x-w,cy); ctx.lineTo(x-w*top,cy-h); ctx.lineTo(x+w*top,cy-h); ctx.lineTo(x+w,cy);
    ctx.quadraticCurveTo(x,cy+h*0.35,x-w,cy); ctx.closePath(); ctx.fill();
    ctx.strokeStyle='rgba(60,50,30,0.55)'; ctx.lineWidth=1.3; ctx.stroke();
  }
  tier(y+12,20,24,0.78);          // bawah
  tier(y-10,16,22,0.8);           // tengah
  tier(y-30,13,18,0.75);          // atas

  // jendela kristal (menyala sesuai tim) di tiap tingkat
  function gem(cy,sz){
    ctx.save(); ctx.shadowBlur=14*glow; ctx.shadowColor=crys;
    ctx.fillStyle=crys; ctx.globalAlpha=0.55+0.45*glow;
    ctx.beginPath(); ctx.moveTo(x,cy-sz); ctx.lineTo(x+sz*0.8,cy); ctx.lineTo(x,cy+sz); ctx.lineTo(x-sz*0.8,cy); ctx.closePath(); ctx.fill();
    ctx.globalAlpha=0.9; ctx.fillStyle='#ffffff';
    ctx.beginPath(); ctx.arc(x-sz*0.2,cy-sz*0.3,sz*0.22,0,TAU); ctx.fill();
    ctx.restore();
  }
  gem(y+3,5.5); gem(y-18,5); 

  // kristal puncak melayang
  const fy=y-58+Math.sin(t*2+x)*2.5;
  ctx.save(); ctx.shadowBlur=20*glow; ctx.shadowColor=crys;
  const cg=ctx.createLinearGradient(x,fy-14,x,fy+14);
  cg.addColorStop(0,'#ffffff'); cg.addColorStop(0.5,crys); cg.addColorStop(1,col[1]);
  ctx.fillStyle=cg;
  ctx.beginPath(); ctx.moveTo(x,fy-15); ctx.lineTo(x+8,fy); ctx.lineTo(x,fy+13); ctx.lineTo(x-8,fy); ctx.closePath(); ctx.fill();
  ctx.restore();

  // sirip emas melengkung (kiri besar, kanan kecil)
  const gold=ctx.createLinearGradient(x-30,y-50,x-10,y+10);
  gold.addColorStop(0,'#fff3b0'); gold.addColorStop(0.5,'#e8b840'); gold.addColorStop(1,'#a8741a');
  ctx.fillStyle=gold; ctx.strokeStyle='#7a5410'; ctx.lineWidth=1.2;
  ctx.beginPath();
  ctx.moveTo(x-8,y-46);
  ctx.quadraticCurveTo(x-34,y-26,x-26,y+10);
  ctx.quadraticCurveTo(x-17,y-12,x-8,y-40);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x+9,y-50);
  ctx.quadraticCurveTo(x+24,y-38,x+17,y-14);
  ctx.quadraticCurveTo(x+14,y-32,x+9,y-44);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // bar HP gaya ML: ikon tim + bar panjang
  const pct=clamp(u.hp/u.maxHp,0,1), bw=74, bx=x-bw/2+8, by=y-84;
  ctx.fillStyle='rgba(0,0,0,0.65)'; ctx.fillRect(bx-1,by-1,bw+2,9);
  ctx.fillStyle='#e8c24a'; ctx.fillRect(bx,by,bw*pct,7);
  ctx.fillStyle='rgba(255,255,255,0.35)'; ctx.fillRect(bx,by,bw*pct,2.5);
  if(u.shield>0){ ctx.fillStyle='rgba(160,220,255,0.75)'; ctx.fillRect(bx,by,bw*clamp(u.shield/u.maxHp,0,1),7); }
  ctx.fillStyle=col[1]; ctx.strokeStyle='#f6e7a8'; ctx.lineWidth=1.5;
  ctx.beginPath(); ctx.arc(bx-9,by+3.5,9,0,TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle='#ffffff';
  ctx.beginPath(); ctx.moveTo(bx-9,by-2); ctx.lineTo(bx-5,by+5); ctx.lineTo(bx-13,by+5); ctx.closePath(); ctx.fill();
}

function drawCore(u){ upright(u,()=>drawCoreBody(u)); }
function drawCoreBody(u){
  const col=TEAM_COL[u.team];
  const pulse=1+Math.sin(G.t*2.2)*0.04;
  ctx.save();
  ctx.translate(u.x,u.y);
  ctx.fillStyle='rgba(0,0,0,0.42)';
  ctx.beginPath(); ctx.ellipse(0,26,64,22,0,0,TAU); ctx.fill();
  // petals
  for(let i=0;i<8;i++){
    const a=G.t*0.35+i/8*TAU;
    ctx.save(); ctx.rotate(a);
    ctx.fillStyle=col[1]+'aa';
    ctx.beginPath(); ctx.ellipse(0,-44*pulse,17,34,0,0,TAU); ctx.fill();
    ctx.restore();
  }
  const grd=ctx.createRadialGradient(-12,-16,4,0,0,46);
  grd.addColorStop(0,'#ffffff'); grd.addColorStop(0.4,col[0]); grd.addColorStop(1,col[2]);
  ctx.fillStyle=grd;
  ctx.beginPath(); ctx.arc(0,0,40*pulse,0,TAU); ctx.fill();
  ctx.strokeStyle=col[0]; ctx.lineWidth=2.5; ctx.stroke();
  ctx.restore();
  hpBar(u,110,86);
}

function render(){
  ctx.setTransform(DPR,0,0,DPR,0,0);
  ctx.fillStyle='#050e09'; ctx.fillRect(0,0,W,H);
  if(!G) return;
  const z=G.zoom;
  ctx.save();
  ctx.scale(z,z*G.tilt);
  ctx.translate(-G.cam.x,-G.cam.y);

  // lantai bergradasi (gradasi di-cache agar hemat di HP)
  if(!GRAD.floor){
    GRAD.floor=ctx.createLinearGradient(0,0,0,WORLD.h);
    GRAD.floor.addColorStop(0,'#08170f'); GRAD.floor.addColorStop(0.45,'#0d2a1c'); GRAD.floor.addColorStop(1,'#123a27');
    GRAD.fog=ctx.createLinearGradient(0,0,0,WORLD.h*0.6);
    GRAD.fog.addColorStop(0,'rgba(4,16,11,0.86)'); GRAD.fog.addColorStop(0.55,'rgba(4,16,11,0.30)'); GRAD.fog.addColorStop(1,'rgba(4,16,11,0)');
  }
  ctx.fillStyle=GRAD.floor; ctx.fillRect(0,0,WORLD.w,WORLD.h);

  // grid perspektif: garis menyatu ke titik hilang
  ctx.save();
  ctx.strokeStyle='rgba(150,255,200,0.055)'; ctx.lineWidth=1.2;
  const vx=WORLD.w/2;
  for(let i=-8;i<=8;i++){
    const bx=vx+i*(WORLD.w/16);
    ctx.beginPath(); ctx.moveTo(bx,WORLD.h); ctx.lineTo(vx+(bx-vx)*0.12,0); ctx.stroke();
  }
  let gy=WORLD.h, gap=110;
  let guard=0;
  while(gy>0&&gap>7&&guard++<40){ ctx.beginPath(); ctx.moveTo(0,gy); ctx.lineTo(WORLD.w,gy); ctx.stroke(); gap*=0.84; gy-=gap; }
  ctx.restore();

  for(const y of LANES) drawLane(y);
  drawFarLayer();

  // kabut kejauhan
  ctx.fillStyle=GRAD.fog; ctx.fillRect(0,0,WORLD.w,WORLD.h*0.6);

  // base glows
  for(let t=0;t<2;t++){
    const c=CORE_POS[t];
    const grd=ctx.createRadialGradient(c.x,c.y,10,c.x,c.y,320);
    grd.addColorStop(0,TEAM_COL[t][1]+'44'); grd.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=grd; ctx.beginPath(); ctx.arc(c.x,c.y,320,0,TAU); ctx.fill();
  }

  // tepi arena: dinding rendah berkesan 3D
  ctx.save();
  const bw=30;
  ctx.fillStyle='rgba(10,30,22,0.95)'; ctx.fillRect(bw-8,bw-8,WORLD.w-2*bw+16,WORLD.h-2*bw+16);
  ctx.fillStyle='#17402c'; ctx.fillRect(bw,bw,WORLD.w-2*bw,WORLD.h-2*bw);
  ctx.strokeStyle='rgba(150,255,200,0.30)'; ctx.lineWidth=3; ctx.strokeRect(bw,bw,WORLD.w-2*bw,WORLD.h-2*bw);
  ctx.strokeStyle='rgba(220,255,235,0.14)'; ctx.lineWidth=1.2; ctx.strokeRect(bw+3,bw+3,WORLD.w-2*bw-6,WORLD.h-2*bw-6);
  ctx.restore();

  // lingkaran jangkauan + garis bidik pemain
  const pl=G.player;
  if(pl&&!pl.dead){
    ctx.save();
    ctx.strokeStyle='rgba(255,226,120,0.55)'; ctx.lineWidth=2.2; ctx.setLineDash([10,8]);
    ctx.beginPath(); ctx.arc(pl.x,pl.y,pl.range,0,TAU); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle='rgba(255,226,120,0.05)'; ctx.beginPath(); ctx.arc(pl.x,pl.y,pl.range,0,TAU); ctx.fill();
    const tg=nearestEnemy(pl,Math.max(pl.range,360),'hero')||nearestEnemy(pl,Math.max(pl.range,360));
    if(tg){
      ctx.strokeStyle='rgba(255,90,90,0.8)'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.moveTo(pl.x,pl.y); ctx.lineTo(tg.x,tg.y); ctx.stroke();
      ctx.strokeStyle='rgba(255,90,90,0.9)'; ctx.lineWidth=2.5;
      ctx.beginPath(); ctx.arc(tg.x,tg.y,tg.r+8,0,TAU); ctx.stroke();
    }
    ctx.restore();
  }
  // dekorasi + unit diurutkan berdasarkan kedalaman (y) agar saling menutup benar
  const view={x0:G.cam.x-80,y0:G.cam.y-80,x1:G.cam.x+W/G.zoom+80,y1:G.cam.y+H/(G.zoom*G.tilt)+80};
  const dec=(G.decor||[]).filter(d=>d.x>view.x0&&d.x<view.x1&&d.y>view.y0&&d.y<view.y1);
  const list=G.units.filter(u=>!u.dead).concat(dec).sort((a,b)=>a.y-b.y);
  for(const u of list){
    if(u.kind==='core') drawCore(u);
    else if(u.kind==='tower') drawTower(u);
    else if(u.kind==='minion') drawMinion(u);
    else if(u.kind==='grass'||u.kind==='rock'||u.kind==='bush') drawDecorItem(u);
    else drawHero(u);
  }

  // projectiles
  for(const p of G.projs){
    ctx.save();
    const pr=p.r;
    ctx.shadowBlur=16; ctx.shadowColor=p.col;
    const pg=ctx.createRadialGradient(p.x,p.y-8,0,p.x,p.y-8,pr*2.4);
    pg.addColorStop(0,'#ffffff'); pg.addColorStop(0.45,p.col); pg.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=pg;
    ctx.beginPath(); ctx.ellipse(p.x,p.y-8,pr*2.4,pr*2.4/G.tilt,0,0,TAU); ctx.fill();
    ctx.fillStyle=p.col;
    ctx.beginPath(); ctx.ellipse(p.x,p.y-8,pr,pr/G.tilt,0,0,TAU); ctx.fill();
    ctx.restore();
  }

  // efek skill
  if(window.WG_FX) WG_FX.draw(ctx);

  // particles
  for(const q of G.parts){
    const a=Math.max(0,q.life/q.max);
    if(q.ring){
      ctx.strokeStyle=q.col; ctx.globalAlpha=a*0.85; ctx.lineWidth=4*a+1;
      ctx.beginPath(); ctx.arc(q.x,q.y,q.r*(1.15-a*0.15),0,TAU); ctx.stroke();
      ctx.globalAlpha=1;
    } else {
      ctx.save(); ctx.globalAlpha=a; ctx.translate(q.x,q.y); ctx.rotate(q.rot);
      ctx.fillStyle=q.col; ctx.fillRect(-q.size/2,-q.size/2,q.size,q.size*1.6);
      ctx.restore();
    }
  }

  // floating text
  ctx.textAlign='center'; ctx.textBaseline='middle';
  for(const t of G.texts){
    const a=Math.max(0,t.life/t.max);
    ctx.globalAlpha=a;
    ctx.fillStyle=t.col; ctx.font='bold 15px system-ui,sans-serif';
    ctx.strokeStyle='rgba(0,0,0,0.7)'; ctx.lineWidth=3;
    ctx.save(); ctx.translate(t.x,t.y); ctx.scale(1,1/G.tilt);
    ctx.strokeText(t.txt,0,0); ctx.fillText(t.txt,0,0); ctx.restore();
  }
  ctx.globalAlpha=1;
  ctx.restore();

  drawMinimap();
  drawBanner();
  // vignette layar (gradasi di-cache)
  if(!GRAD.vig||GRAD.vigW!==W||GRAD.vigH!==H){
    GRAD.vig=ctx.createRadialGradient(W/2,H*0.52,Math.min(W,H)*0.32,W/2,H*0.52,Math.max(W,H)*0.78);
    GRAD.vig.addColorStop(0,'rgba(0,0,0,0)'); GRAD.vig.addColorStop(1,'rgba(0,0,0,0.42)');
    GRAD.vigW=W; GRAD.vigH=H;
  }
  ctx.fillStyle=GRAD.vig; ctx.fillRect(0,0,W,H);
}

function drawMinimap(){
  const mw=150,mh=86, x=8, y=(window.__mmTop||46), pad=6;
  ctx.save();
  ctx.fillStyle='rgba(6,20,14,0.8)';
  ctx.strokeStyle='rgba(140,255,200,0.2)'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.roundRect?ctx.roundRect(x,y,mw,mh,10):ctx.rect(x,y,mw,mh);
  ctx.fill(); ctx.stroke();
  const sx=(mw-pad*2)/WORLD.w, sy=(mh-pad*2)/WORLD.h;
  for(const u of G.units){
    if(u.dead) continue;
    const px=x+pad+u.x*sx, py=y+pad+u.y*sy;
    if(u.kind==='core'){ ctx.fillStyle=TEAM_COL[u.team][0]; ctx.fillRect(px-3,py-3,6,6); }
    else if(u.kind==='tower'){ ctx.fillStyle=TEAM_COL[u.team][1]; ctx.fillRect(px-2,py-2,4,4); }
    else if(u.kind==='hero'){ ctx.fillStyle=u.isPlayer?'#ffffff':TEAM_COL[u.team][0]; ctx.beginPath(); ctx.arc(px,py,u.isPlayer?2.6:2,0,TAU); ctx.fill(); }
    else { ctx.fillStyle=TEAM_COL[u.team][2]; ctx.fillRect(px-1,py-1,2,2); }
  }
  // camera box
  const z=G.zoom;
  ctx.strokeStyle='rgba(255,255,255,0.25)';
  ctx.strokeRect(x+pad+G.cam.x*sx, y+pad+G.cam.y*sy, (W/z)*sx, (H/(z*G.tilt))*sy);
  ctx.restore();
}

/* ---------------- HUD ---------------- */
function updateHUD(){
  const p=G.player; if(!p) return;
  $('hpfill').style.width=(100*clamp(p.hp/p.maxHp,0,1))+'%';
  $('hptext').textContent=Math.max(0,Math.round(p.hp))+'/'+p.maxHp;
  $('mfill').style.width=(100*clamp(p.mana/p.maxMana,0,1))+'%';
  $('lvl').textContent=p.level;
  $('gold').textContent=p.gold||0;
  $('scoreA').textContent=G.score[0];
  $('scoreB').textContent=G.score[1];
  const mm=Math.floor(G.t/60), ss=Math.floor(G.t%60);
  $('clock').textContent=String(mm).padStart(2,'0')+':'+String(ss).padStart(2,'0');
  const h=heroById(p.heroId);
  for(let i=0;i<3;i++){
    const btn=$('sk'+(i+1)); if(!btn) continue;
    const sk=h.skills[i], cd=p.cd[i];
    btn.querySelector('.cdmask').style.height=(100*clamp(cd/sk.cd,0,1))+'%';
    btn.style.opacity = (p.mana>=sk.cost&&!p.dead)?'1':'0.5';
    let num=btn.querySelector('.cdnum');
    if(cd>0.06){
      if(!num){ num=document.createElement('span'); num.className='cdnum'; btn.appendChild(num); }
      num.textContent=Math.ceil(cd);
    } else if(num) num.remove();
  }
  const spMap={skRecall:['recall',4],skHeal:['regen',SPELL_CD.regen],skFlick:['flick',SPELL_CD.flick]};
  for(const id in spMap){
    const btn=$(id); if(!btn) continue;
    const k=spMap[id][0], mx=spMap[id][1], cd=p.sp[k];
    const mask=btn.querySelector('.cdmask');
    mask.style.height=(mx>0?100*clamp(cd/mx,0,1):0)+'%';
    let num=btn.querySelector('.cdnum');
    if(cd>0.06){ if(!num){ num=document.createElement('span'); num.className='cdnum'; btn.appendChild(num); } num.textContent=Math.ceil(cd); }
    else if(num) num.remove();
    if(k==='recall') btn.style.outline=p.recallT>0?'2px solid #7ce0ff':'none';
  }
  const rm=$('respawnMsg');
  if(p.dead&&!G.over){ rm.classList.remove('hidden'); $('respT').textContent=Math.ceil(Math.max(0,p.respawn)); }
  else rm.classList.add('hidden');
}

/* ---------------- SCREENS ---------------- */
function hideAllScreens(){
  ['home','room','result','pause','sheet'].forEach(id=>{ const el=$(id); if(el) el.classList.add('hidden'); });
}
const RANKS=[{n:'Warrior',i:'🌱',min:0},{n:'Elite',i:'🌿',min:120},{n:'Master',i:'🍀',min:280},{n:'Grandmaster',i:'🌺',min:480},{n:'Mythic',i:'🌸',min:720}];
function profileName(){
  try{ const p=JSON.parse(localStorage.getItem('wg_profile')||'{}'); return (p.name||'Pemain').slice(0,14); }catch(e){ return 'Pemain'; }
}
function loadRank(){ try{ return Object.assign({p:0,w:0,l:0},JSON.parse(localStorage.getItem('wg_rank')||'{}')); }catch(e){ return {p:0,w:0,l:0}; } }
function saveRank(r){ try{ localStorage.setItem('wg_rank',JSON.stringify(r)); }catch(e){} }
function rankOf(p){ let r=RANKS[0]; for(const x of RANKS) if(p>=x.min) r=x; return r; }

function refreshHome(){
  const r=loadRank(), rk=rankOf(r.p);
  const rs=$('rankSub');
  if(rs) rs.textContent=rk.i+' '+rk.n+' · '+r.p+' poin';
  if(window.WG&&window.WG.sync) window.WG.sync();
}

const RS={mode:'klasik',team:0,hero:'veriop',code:'------'};
function makeCode(){
  const s='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c='';
  for(let i=0;i<6;i++) c+=s[Math.floor(Math.random()*s.length)];
  return c;
}
function buildHeroCards(){
  const wrap=$('heroCards'); wrap.innerHTML='';
  HEROES.forEach(h=>{
    const d=document.createElement('div');
    d.className='hcard'+(h.id===RS.hero?' sel':'');
    d.dataset.id=h.id;
    d.innerHTML='<div class="av"><img src="'+portrait(h.id,44)+'" alt=""></div><div class="nm">'+h.name+'</div><div class="rl">'+h.role+'</div>';
    d.onclick=()=>{ RS.hero=h.id; buildHeroCards(); renderRoom(); };
    wrap.appendChild(d);
  });
}
function renderRoom(){
  const pick=heroById(RS.hero);
  const others=HEROES.filter(h=>h.id!==pick.id);
  const allyLine=[pick].concat(others.slice(0,4));
  const enemyLine=others.slice(4,9);
  const fill=(el,team)=>{
    el.innerHTML='';
    const line=team===RS.team?allyLine:enemyLine;
    for(let i=0;i<5;i++){
      const h=line[i%line.length];
      const isMe=(team===RS.team&&i===0);
      const d=document.createElement('div');
      d.className='slot'+(isMe?' me':'');
      d.innerHTML='<div class="sg"><img src="'+portrait(h.id,24)+'" alt=""></div>'+
        '<div class="sn">'+(isMe?'KAMU · '+h.name:(team===RS.team?h.name:'BOT · '+h.name))+'</div>';
      el.appendChild(d);
    }
  };
  fill($('slotsA'),0); fill($('slotsB'),1);
  $('roomCode').textContent=RS.code;
  const rm=$('roomMode');
  rm.textContent = RS.mode==='rank'?'MODE RANK':'MODE KLASIK';
  rm.className = 'rmode'+(RS.mode==='rank'?' rank':'');
}
function openRoom(mode){
  RS.mode=mode; RS.code=makeCode();
  hideAllScreens();
  $('room').classList.remove('hidden');
  buildHeroCards(); renderRoom();
  beep(660,0.08,'triangle',0.04);
}
function endGame(w){
  if(G.over) return;
  G.over=true; G.winner=w;
  const win=w===G.player.team;
  win?sfx.win():sfx.lose();
  setTimeout(()=>showResult(win),1500);
}
function showResult(win){
  const p=G.player;
  $('resultTitle').textContent=win?'VICTORY':'DEFEAT';
  $('result').classList.toggle('lose',!win);
  $('resultSub').textContent=(G.mode==='rank'?'MODE RANK':'MODE KLASIK')+' · '+(win?'Inti musuh hancur':'Inti kita hancur');
  $('stats').innerHTML=
    '<div><b>'+p.kills+'</b><span>Bunuh</span></div>'+
    '<div><b>'+p.deaths+'</b><span>Mati</span></div>'+
    '<div><b>'+Math.floor(G.t/60)+'m '+Math.floor(G.t%60)+'s</b><span>Durasi</span></div>';
  const rd=$('rankDelta');
  if(G.mode==='rank'){
    const r=loadRank();
    const delta=win?12:-8;
    r.p=Math.max(0,r.p+delta);
    if(win) r.w++; else r.l++;
    saveRank(r);
    const rk=rankOf(r.p);
    rd.classList.remove('hidden');
    rd.classList.toggle('down',!win);
    rd.textContent=(delta>0?'+':'')+delta+' poin · '+rk.i+' '+rk.n+' ('+r.p+')';
  } else {
    rd.classList.add('hidden');
  }
  if(window.WG&&window.WG.reward) window.WG.reward(win);
  hideAllScreens();
  $('hud').classList.add('hidden');
  $('result').classList.remove('hidden');
  refreshHome();
}

/* ---------------- INPUT ---------------- */
function bindInput(){
  const joy=$('joybase'), knob=$('joyknob');
  const R=64;
  function startJoy(x,y){
    input.joy.on=true; input.joy.ox=x; input.joy.oy=y;
    joy.style.opacity='1'; joy.style.left=x+'px'; joy.style.top=y+'px';
    knob.style.transform='translate(-50%,-50%)';
    input.joy.dx=0; input.joy.dy=0;
    if(navigator.vibrate) try{ navigator.vibrate(8); }catch(e){}
  }
  function moveJoy(x,y){
    if(!input.joy.on) return;
    let dx=x-input.joy.ox, dy=y-input.joy.oy;
    const d=Math.hypot(dx,dy);
    const cl=Math.min(d,R);
    if(d>0){ dx=dx/d*cl; dy=dy/d*cl; }
    knob.style.transform='translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px))';
    const m=Math.min(1,d/R);
    input.joy.dx=(dx/R); input.joy.dy=(dy/R);
    if(m<0.08){ input.joy.dx=0; input.joy.dy=0; }
  }
  function endJoy(){
    input.joy.on=false; input.joy.dx=0; input.joy.dy=0;
    joy.style.opacity='0';
  }
  cv.addEventListener('pointerdown',e=>{
    if(!G||G.paused||G.over) return;
    if(e.clientX<W*0.5) startJoy(e.clientX,e.clientY);
  });
  cv.addEventListener('pointermove',e=>{ if(input.joy.on) moveJoy(e.clientX,e.clientY); });
  cv.addEventListener('pointerup',endJoy);
  cv.addEventListener('pointercancel',endJoy);
  cv.addEventListener('pointerleave',e=>{ if(input.joy.on) endJoy(); });

  [1,2,3].forEach(i=>{
    const b=$('sk'+i);
    b.addEventListener('pointerdown',e=>{
      e.preventDefault();
      if(!G||G.paused||G.over) return;
      castSkill(G.player,i-1);
    });
  });
  [['skRecall','recall'],['skHeal','regen'],['skFlick','flick']].forEach(([id,k])=>{
    const b=$(id); if(!b) return;
    b.addEventListener('pointerdown',e=>{
      e.preventDefault();
      if(!G||G.paused||G.over) return;
      castSpell(G.player,k);
    });
  });
  $('skAtk').addEventListener('pointerdown',e=>{
    e.preventDefault();
    if(!G||G.paused||G.over) return;
    const p=G.player;
    const t=nearestEnemy(p,520,'hero')||nearestEnemy(p,520);
    if(t){
      if(dist(p,t)>p.range) moveToward(p,t.x,t.y,p.speed,0.35);
      if(p.atkTimer<=0) attack(p,t);
    }
  });

  window.addEventListener('keydown',e=>{
    const k=e.key.toLowerCase();
    input.keys[k]=true;
    if(!G||G.over) return;
    if(k==='q'||k==='1') castSkill(G.player,0);
    if(k==='w'||k==='2') castSkill(G.player,1);
    if(k==='r'||k==='3') castSkill(G.player,2);
    if(k==='b') castSpell(G.player,'recall');
    if(k==='f') castSpell(G.player,'flick');
    if(k==='h') castSpell(G.player,'regen');
    if(k===' ') { e.preventDefault(); const t=nearestEnemy(G.player,520); if(t&&G.player.atkTimer<=0) attack(G.player,t); }
  });
  window.addEventListener('keyup',e=>{ input.keys[e.key.toLowerCase()]=false; });

  $('btnPause').onclick=()=>{
    if(!G||G.over) return;
    G.paused=true; $('pause').classList.remove('hidden');
    $('pauseInfo').textContent='Room '+G.room+' · '+(G.mode==='rank'?'MODE RANK':'MODE KLASIK');
  };
  $('btnResume').onclick=()=>{ G.paused=false; $('pause').classList.add('hidden'); };
  $('btnQuit').onclick=()=>{ G=null; $('hud').classList.add('hidden'); $('pause').classList.add('hidden'); openRoom(RS.mode); };

  const bc=$('btnClassic'); if(bc) bc.onclick=()=>openRoom('klasik');
  const br=$('btnRank'); if(br) br.onclick=()=>openRoom('rank');
  $('btnTeam').onclick=()=>{ RS.team=1-RS.team; renderRoom(); };
  $('btnPlay').onclick=()=>{ annUnlock(); startGame(RS.hero,RS.team,RS.mode,RS.code); };
  $('btnBack').onclick=()=>{ hideAllScreens(); $('home').classList.remove('hidden'); refreshHome(); };
  $('btnAgain').onclick=()=>{ G=null; openRoom(RS.mode); };
  $('btnHome').onclick=()=>{ G=null; $('hud').classList.add('hidden'); hideAllScreens(); $('home').classList.remove('hidden'); refreshHome(); };
}

/* ---------------- LOOP ---------------- */
function resize(){
  DPR=Math.min(window.devicePixelRatio||1,2);
  W=window.innerWidth; H=window.innerHeight;
  cv.width=Math.floor(W*DPR); cv.height=Math.floor(H*DPR);
  cv.style.width=W+'px'; cv.style.height=H+'px';
  if(G) G.zoom=clamp(Math.max(W,H)/1150,0.55,1.25);
  window.__mmTop = 46;
}
window.addEventListener('resize',()=>{ resize(); });

let last=0;
function loop(ts){
  const dt=Math.min(0.05,(ts-last)/1000||0); last=ts;
  if(G&&!G.paused) update(dt);
  render();
  requestAnimationFrame(loop);
}

function boot(){
  resize(); buildGround(); bindInput(); refreshHome();
  hideAllScreens(); $('home').classList.remove('hidden');
  requestAnimationFrame(loop);
  window.WG=Object.assign(window.WG||{},{openRoom,startGame,refreshHome});
  window.WG_HEROES=HEROES;
  window.__WAR_READY__=true;
  window.__WAR_DEBUG=()=>G?({units:G.units.length,t:+G.t.toFixed(1),hp:Math.round(G.player.hp),
    mana:Math.round(G.player.mana),lvl:G.player.level,over:G.over,score:G.score,
    enemies:G.units.filter(u=>!u.dead&&u.team!==G.player.team).length,parts:G.parts.length,
    minions:G.units.filter(u=>u.kind==='minion').length,
    towersA:G.units.filter(u=>u.kind==='tower'&&u.team===0&&!u.dead).length,
    towersB:G.units.filter(u=>u.kind==='tower'&&u.team===1&&!u.dead).length,
    coreA:Math.round((G.units.find(u=>u.kind==='core'&&u.team===0)||{hp:0}).hp),
    coreB:Math.round((G.units.find(u=>u.kind==='core'&&u.team===1)||{hp:0}).hp)}):null;
  window.__WAR_HEROES=()=>G?G.units.filter(u=>u.kind==='hero').map(u=>({n:u.heroName,t:u.team,x:Math.round(u.x),y:Math.round(u.y),hp:Math.round(u.hp),dead:u.dead,lane:u.lane})):null;
  document.addEventListener('pointerdown',annUnlock,{once:true});
  document.addEventListener('touchstart',annUnlock,{once:true});
  document.addEventListener('click',annUnlock,{once:true});
  window.__WAR_FREEZE_BANNER=()=>{ if(G&&G.banner){ G.banner.dur=1e9; G.banner.t=3e8; } };
  window.__WAR_TOWERCAM=()=>{ const t=G.units.find(u=>u.kind==='tower'&&u.team===1); if(!t) return; G.player.x=t.x-230; G.player.y=t.y+40; G.cam.x=Math.max(0,t.x-W/(2*G.zoom)); G.cam.y=Math.max(0,t.y-H/(2*G.zoom*G.tilt)); G.__lockCam=true; };
  window.__WAR_REALKILL=()=>{
    const pl=G.player; const foe=G.units.find(u=>u.kind==='hero'&&u.team!==pl.team&&!u.dead);
    if(!foe) return 'nofoe';
    foe.x=pl.x+30; foe.y=pl.y; foe.hp=1; foe.shield=0;
    dealDamage(foe,50,pl);
    return JSON.stringify({dead:!!foe.dead,streak:G.streak,banner:G.banner?G.banner.txt:null,kills:pl.kills,audio:ANN_CUR?ANN_CUR.src.split('/').pop():null});
  };
  window.__WAR_ENEMYKILL=()=>{
    const foe=G.units.find(u=>u.kind==='hero'&&u.team===1&&!u.dead);
    const ally=G.units.find(u=>u.kind==='hero'&&u.team===0&&!u.dead&&u!==G.player)||G.player;
    if(!foe||!ally) return 'skip';
    foe.x=ally.x+30; foe.y=ally.y; ally.hp=1; ally.shield=0;
    dealDamage(ally,50,foe);
    return JSON.stringify({banner:G.banner?G.banner.txt:null,name:G.banner?G.banner.name:null,team:G.banner?G.banner.team:null,audio:ANN_CUR?ANN_CUR.src.split('/').pop():null});
  };
  window.__WAR_PNAME=()=>((G&&G.player&&G.player.name)||'?');
  window.__WAR_DECOR=()=>((G&&G.decor)?G.decor.length:-1);
  window.__WAR_RENDER=()=>render();
  window.__WAR_FXN=()=>({n:window.WG_FX?WG_FX.count():-1,k:window.WG_FX?WG_FX.kinds().slice(-6):[]});
  window.__WAR_ATKSHOT=()=>{
    const pl=G.player; const foe=G.units.find(u=>u.kind==='hero'&&u.team!==pl.team&&!u.dead);
    if(!foe) return;
    pl.x=foe.x-70; pl.y=foe.y+10; G.cam.x=Math.max(0,foe.x-W/(2*G.zoom)); G.cam.y=Math.max(0,foe.y-H/(2*G.zoom*G.tilt));
    pl.atkTimer=0; attack(pl,foe);
    if(window.WG_FX){ WG_FX.cast(pl.x,pl.y,pl.col); WG_FX.atkHit(foe.x,foe.y-8,pl.col,true); }
  };
  window.__WAR_STATS=()=>({t:Math.round(G.t),over:!!G.over,score:G.score,towers:G.units.filter(u=>u.kind==='tower'&&!u.dead).length,minions:G.units.filter(u=>u.kind==='minion'&&!u.dead).length,heroes:G.units.filter(u=>u.kind==='hero'&&!u.dead).length,coreHp:G.units.filter(u=>u.kind==='core').map(u=>Math.round(u.hp))});
  window.__WAR_LASTAUDIO=()=>{ const a=ANN_CUR; return a?({src:a.src.split('/').pop(),ready:a.readyState,paused:a.paused,time:a.currentTime,dur:a.duration}):null; };
  window.__WAR_KILLTEST=()=>{ const pl=G.player; registerKillStreak(pl,{isPlayer:false}); return G.streak+':'+(G.banner?G.banner.txt:'-'); };
  window.__WAR_ANN=announce; window.__WAR_ANN_ON=annToggle;
  try{ welcomePlay(); welcomeRetryBind(); }catch(e){}
  window.__WAR_SNDTEST=sndTest;
  window.__WAR_KV=()=>({boot:KV_BOOT,cur:KV_A?KV_A.src.split('/').pop():null,log:KV_LOG.slice(-6),keys:Object.keys(KV).length});
  window.__WAR_GEO=()=>G?({px:G.player.x,py:G.player.y,camx:G.cam.x,camy:G.cam.y,z:G.zoom,t:G.tilt,W:W,H:H,r:G.player.r,hero:G.player.heroId}):null;
  window.__WAR_CAST=(i)=>{ const pl=G.player; pl.cd=[0,0,0]; pl.mana=pl.maxMana; return castSkill(pl,i); };
  window.__WAR_BACK=()=>{ G=null; $('hud').classList.add('hidden'); hideAllScreens(); $('home').classList.remove('hidden'); };
  window.__WAR_SIM=(sec)=>{ if(!G) return null; const n=Math.floor(sec*60);
    for(let i=0;i<n;i++){ update(1/60); if(G.over) break; }
    return window.__WAR_DEBUG(); };
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot);
else boot();
})();
