'use strict';
/* WAR GARDENIA - sprite hero digambar lewat canvas (offline, tanpa aset) */
(function(){
const TAU=Math.PI*2;

/* palet tiap hero: kulit, rambut, baju, aksen, senjata */
const LOOK={
 veriop:{skin:'#f1c9a5',hair:'#6b2fb3',cloth:'#7a3fd0',trim:'#e9c9ff',acc:'#ff7ae0',wpn:'staff',hat:'hood'},
 aming:{skin:'#e8b890',hair:'#1a1a1f',cloth:'#2a2a33',trim:'#ff5c5c',acc:'#ff7a5c',wpn:'dagger',hat:'mask'},
 bihun:{skin:'#e3b48a',hair:'#3a2a1a',cloth:'#3a86b8',trim:'#bfe9ff',acc:'#5cc9ff',wpn:'shield',hat:'helm'},
 iman:{skin:'#d9a67a',hair:'#f2f2f2',cloth:'#e9f6ea',trim:'#9dff6b',acc:'#9dff6b',wpn:'orb',hat:'halo'},
 vian:{skin:'#f0c9a0',hair:'#c98a1a',cloth:'#2f6b3a',trim:'#ffd86b',acc:'#ffd86b',wpn:'bow',hat:'cap'},
 dadang:{skin:'#d7a073',hair:'#2a1a10',cloth:'#a8501c',trim:'#ffd0a0',acc:'#ff9f4a',wpn:'axe',hat:'band'},
 ahong:{skin:'#f3d3b0',hair:'#d92b5a',cloth:'#b3123f',trim:'#ffd86b',acc:'#ff5c8a',wpn:'fan',hat:'horn'},
 mail:{skin:'#e8bd98',hair:'#1b4a5c',cloth:'#2b7f99',trim:'#bff4ff',acc:'#7ce0ff',wpn:'bomb',hat:'goggle'},
 iwa:{skin:'#c99a74',hair:'#55606e',cloth:'#6c7a99',trim:'#d6e0ff',acc:'#a0b4ff',wpn:'hammer',hat:'rock'},
 uwa:{skin:'#f1d6c0',hair:'#3a2a6b',cloth:'#4b3a8a',trim:'#f0dcff',acc:'#d9a6ff',wpn:'crescent',hat:'veil'}
};

function rr(c,x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }

function weapon(c,L,f,swing,t){
  c.save();
  c.translate(13*f,-1);
  c.rotate(f*(0.25+swing));
  const a=L.acc;
  switch(L.wpn){
    case 'staff':
      c.strokeStyle='#5a3a1a'; c.lineWidth=3; c.beginPath(); c.moveTo(0,10); c.lineTo(0,-24); c.stroke();
      c.fillStyle=a; c.shadowBlur=12; c.shadowColor=a; c.beginPath(); c.arc(0,-27,5.5+Math.sin(t*5)*0.8,0,TAU); c.fill(); break;
    case 'dagger':
      c.fillStyle='#d9e2ea'; c.beginPath(); c.moveTo(0,-20); c.lineTo(3,0); c.lineTo(-3,0); c.closePath(); c.fill();
      c.fillStyle='#552'; c.fillRect(-2.5,0,5,6); break;
    case 'shield':
      c.fillStyle=L.cloth; c.strokeStyle=L.trim; c.lineWidth=2;
      c.beginPath(); c.moveTo(-9,-12); c.lineTo(9,-12); c.lineTo(9,4); c.lineTo(0,14); c.lineTo(-9,4); c.closePath(); c.fill(); c.stroke();
      c.fillStyle=a; c.beginPath(); c.arc(0,-2,3.2,0,TAU); c.fill(); break;
    case 'orb':
      c.fillStyle='#fff7d6'; c.shadowBlur=14; c.shadowColor=a;
      c.beginPath(); c.arc(0,-8,6.5,0,TAU); c.fill();
      c.strokeStyle=a; c.lineWidth=1.5; c.beginPath(); c.arc(0,-8,9+Math.sin(t*4),0,TAU); c.stroke(); break;
    case 'bow':
      c.strokeStyle='#8a5a22'; c.lineWidth=3; c.beginPath(); c.arc(0,-6,17,-1.15,1.15); c.stroke();
      c.strokeStyle='#eee'; c.lineWidth=1; c.beginPath(); c.moveTo(Math.cos(-1.15)*17,-6+Math.sin(-1.15)*17); c.lineTo(Math.cos(1.15)*17,-6+Math.sin(1.15)*17); c.stroke(); break;
    case 'axe':
      c.strokeStyle='#5a3a1a'; c.lineWidth=3.5; c.beginPath(); c.moveTo(0,12); c.lineTo(0,-18); c.stroke();
      c.fillStyle='#cfd6dd'; c.beginPath(); c.moveTo(0,-20); c.quadraticCurveTo(14,-18,12,-4); c.lineTo(0,-8); c.closePath(); c.fill(); break;
    case 'fan':
      c.fillStyle=a; c.strokeStyle=L.trim; c.lineWidth=1.5;
      for(let i=-2;i<=2;i++){ c.save(); c.rotate(i*0.32); c.beginPath(); c.moveTo(0,4); c.lineTo(-3.5,-20); c.lineTo(3.5,-20); c.closePath(); c.fill(); c.stroke(); c.restore(); } break;
    case 'bomb':
      c.fillStyle='#2a3340'; c.beginPath(); c.arc(0,-6,8,0,TAU); c.fill();
      c.strokeStyle=a; c.lineWidth=2; c.beginPath(); c.moveTo(4,-12); c.quadraticCurveTo(10,-18,8,-22); c.stroke();
      c.fillStyle='#ffd86b'; c.beginPath(); c.arc(8,-23,2.4+Math.sin(t*14)*0.8,0,TAU); c.fill(); break;
    case 'hammer':
      c.strokeStyle='#5a4a3a'; c.lineWidth=4; c.beginPath(); c.moveTo(0,12); c.lineTo(0,-16); c.stroke();
      c.fillStyle='#8f9bb5'; rr(c,-11,-26,22,13,3); c.fill(); c.strokeStyle=a; c.lineWidth=1.5; c.stroke(); break;
    case 'crescent':
      c.strokeStyle='#e6d5ff'; c.lineWidth=3; c.shadowBlur=12; c.shadowColor=a;
      c.beginPath(); c.arc(0,-10,10,0.6,TAU-0.6); c.stroke(); break;
  }
  c.restore();
}

function hat(c,L,t){
  const y=-17;
  c.save();
  switch(L.hat){
    case 'hood': c.fillStyle=L.cloth; c.beginPath(); c.arc(0,y,10.5,Math.PI,TAU); c.lineTo(10.5,y+4); c.lineTo(-10.5,y+4); c.closePath(); c.fill(); break;
    case 'mask': c.fillStyle='#14141a'; c.fillRect(-9,y-1,18,5); c.fillStyle=L.trim; c.fillRect(-5,y+0.5,3,1.6); c.fillRect(2,y+0.5,3,1.6); break;
    case 'helm': c.fillStyle='#9fb6c9'; c.beginPath(); c.arc(0,y-1,10,Math.PI,TAU); c.fill(); c.fillStyle=L.trim; c.fillRect(-1.2,y-11,2.4,6); break;
    case 'halo': c.strokeStyle='#ffe58a'; c.lineWidth=2; c.shadowBlur=10; c.shadowColor='#ffe58a'; c.beginPath(); c.ellipse(0,y-11,8,2.6,0,0,TAU); c.stroke(); break;
    case 'cap': c.fillStyle=L.cloth; c.beginPath(); c.arc(0,y-1,10,Math.PI,TAU); c.fill(); c.fillRect(-12,y-1,24,2.5); c.fillStyle=L.trim; c.fillRect(6,y-9,2,7); break;
    case 'band': c.fillStyle='#d83a2a'; c.fillRect(-10,y-3,20,3.4); break;
    case 'horn': c.fillStyle=L.trim; c.beginPath(); c.moveTo(-8,y-6); c.lineTo(-12,y-17); c.lineTo(-4,y-9); c.fill(); c.beginPath(); c.moveTo(8,y-6); c.lineTo(12,y-17); c.lineTo(4,y-9); c.fill(); break;
    case 'goggle': c.fillStyle='#223'; c.fillRect(-10,y-3,20,5); c.fillStyle=L.acc; c.beginPath(); c.arc(-4.5,y-0.5,2.6,0,TAU); c.arc(4.5,y-0.5,2.6,0,TAU); c.fill(); break;
    case 'rock': c.fillStyle='#7d8aa5'; c.beginPath(); c.moveTo(-10,y); c.lineTo(-6,y-9); c.lineTo(0,y-6); c.lineTo(6,y-10); c.lineTo(10,y); c.closePath(); c.fill(); break;
    case 'veil': c.fillStyle='rgba(224,200,255,0.75)'; c.beginPath(); c.arc(0,y-1,10.5,Math.PI,TAU); c.lineTo(11,y+9); c.lineTo(-11,y+9); c.closePath(); c.fill(); break;
  }
  c.restore();
}

/* gambar satu hero (titik kaki di 0,0). state: {face,moving,t,atk} */
function drawHeroSprite(c,id,st){
  const L=LOOK[id]||LOOK.veriop;
  const f=st.face||1, t=st.t||0;
  const step=st.moving?Math.sin(t*14):0;
  const bob=st.moving?Math.abs(Math.sin(t*14))*-2:Math.sin(t*3)*0.8;
  const swing=st.atk>0?-Math.sin(clamp01(st.atk)*Math.PI)*1.3:0;
  c.save();
  c.translate(0,bob);

  // kaki
  c.fillStyle='#222831';
  rr(c,-6.5,8+step*0.8,5.5,11,2.4); c.fill();
  rr(c,1,8-step*0.8,5.5,11,2.4); c.fill();
  // jubah / badan
  const g=c.createLinearGradient(0,-10,0,12);
  g.addColorStop(0,L.cloth); g.addColorStop(1,shade(L.cloth,-0.35));
  c.fillStyle=g; rr(c,-10.5,-9,21,21,6); c.fill();
  c.strokeStyle=L.trim; c.lineWidth=1.6; c.stroke();
  // sabuk dan aksen dada
  c.fillStyle=L.trim; c.fillRect(-10,3,20,2.4);
  c.fillStyle=L.acc; c.beginPath(); c.arc(0,-2,2.6,0,TAU); c.fill();
  // tangan belakang
  c.fillStyle=L.skin; c.beginPath(); c.arc(-11*f,1,3.4,0,TAU); c.fill();
  // kepala
  c.fillStyle=L.skin; c.beginPath(); c.arc(0,-17,8.6,0,TAU); c.fill();
  // rambut
  c.fillStyle=L.hair;
  c.beginPath(); c.arc(0,-19,9,Math.PI*1.02,TAU*0.995); c.lineTo(8.6,-14); c.lineTo(-8.6,-14); c.closePath(); c.fill();
  // mata
  c.fillStyle='#111'; c.beginPath(); c.arc(3.2*f,-17,1.3,0,TAU); c.arc(-1.2*f,-17,1.3,0,TAU); c.fill();
  hat(c,L,t);
  // senjata + tangan depan
  weapon(c,L,f,swing,t);
  c.fillStyle=L.skin; c.beginPath(); c.arc(12*f,0,3.4,0,TAU); c.fill();
  c.restore();
}
function shade(hex,p){
  const n=parseInt(hex.slice(1),16); let r=n>>16,g=(n>>8)&255,b=n&255;
  const k=p<0?0:255, a=Math.abs(p);
  r=Math.round((k-r)*a+r); g=Math.round((k-g)*a+g); b=Math.round((k-b)*a+b);
  return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1);
}
function clamp01(v){ return v<0?0:v>1?1:v; }

window.WG_SPRITES={draw:drawHeroSprite,LOOK:LOOK};
})();
