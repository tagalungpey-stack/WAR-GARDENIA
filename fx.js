'use strict';
/* WAR GARDENIA - efek visual skill (canvas, offline) */
(function(){
const TAU=Math.PI*2;
let list=[];
const rnd=(a,b)=>a+Math.random()*(b-a);
const ease=t=>1-Math.pow(1-t,3);

function add(e){ if(list.length>110) list.shift(); e.t=0; list.push(e); return e; }

const FX={
  clear(){ list=[]; },
  count(){ return list.length; },
  kinds(){ return list.map(e=>e.k); },
  update(dt){ for(let i=list.length-1;i>=0;i--){ const e=list[i]; e.t+=dt; if(e.t>=e.dur) list.splice(i,1); } },

  /* ledakan area: cincin ganda + kelopak berputar */
  burst(x,y,r,col,style){ add({k:'burst',x,y,r,col,dur:0.65,style:style||'petal',seed:Math.random()*TAU}); },
  /* tebasan bulan sabit searah hadap */
  slash(x,y,face,r,col){ add({k:'slash',x,y,face,r,col,dur:0.36}); },
  /* sinar lurus */
  beam(x,y,face,len,w,col){ add({k:'beam',x,y,face,len,w,col,dur:0.42}); },
  /* garis dash dengan bayangan */
  dash(x1,y1,x2,y2,col){ add({k:'dash',x1,y1,x2,y2,col,dur:0.4}); },
  /* kubah perisai */
  dome(x,y,r,col){ add({k:'dome',x,y,r,col,dur:0.9}); },
  /* kolom penyembuhan naik */
  heal(x,y,col){ add({k:'heal',x,y,col,dur:0.8,seed:Math.random()*TAU}); },
  /* gelombang retak tanah */
  quake(x,y,r,col){ add({k:'quake',x,y,r,col,dur:0.8,seed:Math.random()*TAU}); },
  /* petir dari atas */
  strike(x,y,col){ add({k:'strike',x,y,col,dur:0.34}); },
  /* jebakan/ikat */
  bind(x,y,col){ add({k:'bind',x,y,col,dur:0.9}); },
  /* kilau teleport */
  blink(x,y,col){ add({k:'blink',x,y,col,dur:0.5}); },

  /* ---- efek serangan dasar ---- */
  /* tebasan ringan (melee) */
  atkSlash(x,y,face,col,r){ add({k:'atkSlash',x,y,face,col,r:r||40,dur:0.22}); },
  /* percikan saat pukulan mengenai sasaran */
  atkHit(x,y,col,big){ add({k:'atkHit',x,y,col,dur:big?0.34:0.24,big:!!big,seed:Math.random()*TAU}); },
  /* garis luncur proyektil dasar */
  atkTrail(x,y,col){ add({k:'atkTrail',x,y,col,dur:0.16}); },
  /* cincin sihir saat skill dilepas */
  cast(x,y,col){ add({k:'cast',x,y,col,dur:0.5}); },

  draw(ctx){
    for(const e of list){
      const p=Math.min(1,e.t/e.dur), a=1-p;
      ctx.save();
      switch(e.k){
        case 'burst':{
          const R=e.r*ease(p);
          const g=ctx.createRadialGradient(e.x,e.y,R*0.1,e.x,e.y,R);
          g.addColorStop(0,hexA(e.col,0.0)); g.addColorStop(0.7,hexA(e.col,0.22*a)); g.addColorStop(1,hexA(e.col,0.55*a));
          ctx.fillStyle=g; ctx.beginPath(); ctx.arc(e.x,e.y,R,0,TAU); ctx.fill();
          ctx.strokeStyle=hexA(e.col,0.95*a); ctx.lineWidth=4*a+1;
          ctx.beginPath(); ctx.arc(e.x,e.y,R,0,TAU); ctx.stroke();
          ctx.strokeStyle=hexA('#ffffff',0.7*a); ctx.lineWidth=2;
          ctx.beginPath(); ctx.arc(e.x,e.y,R*0.62,0,TAU); ctx.stroke();
          const n=e.style==='petal'?10:7;
          for(let i=0;i<n;i++){
            const ang=e.seed+i/n*TAU+p*3.2, d=R*(0.35+0.6*p);
            const px=e.x+Math.cos(ang)*d, py=e.y+Math.sin(ang)*d;
            ctx.save(); ctx.translate(px,py); ctx.rotate(ang+p*4); ctx.fillStyle=hexA(e.col,0.9*a);
            if(e.style==='petal'){ ctx.beginPath(); ctx.ellipse(0,0,8*a+2,3.2*a+1,0,0,TAU); ctx.fill(); }
            else { ctx.fillRect(-2,-2,4*a+1,4*a+1); }
            ctx.restore();
          }
          break;}
        case 'slash':{
          const R=e.r*(0.55+0.55*ease(p)), f=e.face;
          ctx.translate(e.x,e.y);
          ctx.strokeStyle=hexA(e.col,0.95*a); ctx.lineWidth=14*a+2; ctx.lineCap='round';
          ctx.shadowBlur=18; ctx.shadowColor=e.col;
          const s=-1.15+p*0.5, en=1.15+p*0.5;
          ctx.beginPath(); ctx.arc(0,0,R,f>0?s:Math.PI-en,f>0?en:Math.PI-s); ctx.stroke();
          ctx.strokeStyle=hexA('#ffffff',0.9*a); ctx.lineWidth=4*a+1;
          ctx.beginPath(); ctx.arc(0,0,R,f>0?s:Math.PI-en,f>0?en:Math.PI-s); ctx.stroke();
          break;}
        case 'atkSlash':{
          const f=e.face, R=e.r*(0.7+0.5*ease(p));
          ctx.translate(e.x,e.y); ctx.scale(1,0.8);
          const a0=f>0?-1.0:Math.PI-(-1.0), a1=f>0?1.0:Math.PI-1.0;
          ctx.strokeStyle=hexA('#ffffff',0.9*a); ctx.lineWidth=9*a+1; ctx.lineCap='round';
          ctx.shadowBlur=12; ctx.shadowColor=e.col;
          ctx.beginPath(); ctx.arc(0,0,R,Math.min(a0,a1),Math.max(a0,a1)); ctx.stroke();
          ctx.strokeStyle=hexA(e.col,0.95*a); ctx.lineWidth=4*a+1;
          ctx.beginPath(); ctx.arc(0,0,R*0.86,Math.min(a0,a1),Math.max(a0,a1)); ctx.stroke();
          break;}
        case 'atkHit':{
          const R=(e.big?26:16)*(0.4+0.9*ease(p));
          ctx.translate(e.x,e.y); ctx.scale(1,0.82);
          ctx.fillStyle=hexA('#ffffff',0.85*a);
          ctx.beginPath(); ctx.arc(0,0,R*0.34,0,TAU); ctx.fill();
          ctx.strokeStyle=hexA(e.col,0.9*a); ctx.lineWidth=3*a+1;
          ctx.beginPath(); ctx.arc(0,0,R,0,TAU); ctx.stroke();
          for(let i=0;i<6;i++){
            const ang=e.seed+i/6*TAU+p*1.4, d=R*(0.7+0.8*p);
            ctx.save(); ctx.translate(Math.cos(ang)*d,Math.sin(ang)*d); ctx.rotate(ang);
            ctx.fillStyle=hexA(e.col,0.85*a); ctx.fillRect(-3*a,-1.2,6*a+1,2.4*a+1); ctx.restore();
          }
          break;}
        case 'atkTrail':{
          const R=9*(1-p*0.5);
          const g=ctx.createRadialGradient(e.x,e.y,0,e.x,e.y,R*2.2);
          g.addColorStop(0,hexA(e.col,0.55*a)); g.addColorStop(1,hexA(e.col,0));
          ctx.fillStyle=g; ctx.beginPath(); ctx.arc(e.x,e.y,R*2.2,0,TAU); ctx.fill();
          break;}
        case 'cast':{
          const R=44*ease(p)+10, a2=Math.max(0,1-p);
          ctx.translate(e.x,e.y); ctx.scale(1,0.5);
          ctx.strokeStyle=hexA(e.col,0.9*a2); ctx.lineWidth=3*a2+1;
          ctx.beginPath(); ctx.arc(0,0,R,0,TAU); ctx.stroke();
          ctx.strokeStyle=hexA('#ffffff',0.7*a2); ctx.lineWidth=1.5;
          ctx.beginPath(); ctx.arc(0,0,R*0.68,0,TAU); ctx.stroke();
          for(let i=0;i<6;i++){
            const ang=i/6*TAU+p*2;
            ctx.fillStyle=hexA(e.col,0.85*a2);
            ctx.fillRect(Math.cos(ang)*R-2,Math.sin(ang)*R-2,4,4);
          }
          break;}
        case 'beam':{
          const L=e.len*ease(Math.min(1,p*2.2)), f=e.face, w=e.w*(0.35+0.65*a);
          ctx.translate(e.x,e.y);
          const g=ctx.createLinearGradient(0,0,f*L,0);
          g.addColorStop(0,hexA('#ffffff',0.95*a)); g.addColorStop(0.35,hexA(e.col,0.85*a)); g.addColorStop(1,hexA(e.col,0));
          ctx.fillStyle=g; ctx.shadowBlur=22; ctx.shadowColor=e.col;
          ctx.beginPath(); ctx.moveTo(0,-w*0.25); ctx.lineTo(f*L,-w*0.5); ctx.lineTo(f*L,w*0.5); ctx.lineTo(0,w*0.25); ctx.closePath(); ctx.fill();
          ctx.fillStyle=hexA('#ffffff',0.9*a); ctx.fillRect(Math.min(0,f*L),-2.5*a-0.5,Math.abs(L),5*a+1);
          break;}
        case 'dash':{
          for(let i=0;i<6;i++){
            const k=i/6, x=e.x1+(e.x2-e.x1)*k, y=e.y1+(e.y2-e.y1)*k;
            ctx.globalAlpha=Math.max(0,(0.55-k*0.45)*a*1.6);
            ctx.fillStyle=e.col; ctx.beginPath(); ctx.ellipse(x,y,14*(1-k*0.4),8*(1-k*0.4),0,0,TAU); ctx.fill();
          }
          ctx.globalAlpha=0.9*a; ctx.strokeStyle='#fff'; ctx.lineWidth=3*a+1;
          ctx.beginPath(); ctx.moveTo(e.x1,e.y1); ctx.lineTo(e.x2,e.y2); ctx.stroke();
          break;}
        case 'dome':{
          const R=e.r*ease(Math.min(1,p*3));
          const pulse=0.75+0.25*Math.sin(e.t*14);
          const g=ctx.createRadialGradient(e.x,e.y,R*0.4,e.x,e.y,R);
          g.addColorStop(0,hexA(e.col,0.04)); g.addColorStop(1,hexA(e.col,0.42*a*pulse+0.08*(1-p)));
          ctx.fillStyle=g; ctx.beginPath(); ctx.arc(e.x,e.y,R,0,TAU); ctx.fill();
          ctx.strokeStyle=hexA(e.col,0.95*(1-p*0.7)); ctx.lineWidth=3;
          ctx.beginPath(); ctx.arc(e.x,e.y,R,0,TAU); ctx.stroke();
          for(let i=0;i<6;i++){ const ang=i/6*TAU+e.t*2; ctx.beginPath(); ctx.arc(e.x+Math.cos(ang)*R,e.y+Math.sin(ang)*R,3,0,TAU); ctx.fillStyle='#fff'; ctx.fill(); }
          break;}
        case 'heal':{
          for(let i=0;i<9;i++){
            const ang=e.seed+i/9*TAU, rr=16+6*Math.sin(e.t*6+i), yy=-p*58-((i*13)%22);
            ctx.globalAlpha=Math.max(0,a*0.95); ctx.fillStyle=e.col;
            const px=e.x+Math.cos(ang+p*5)*rr, py=e.y+yy*0.55+Math.sin(ang)*5;
            ctx.fillRect(px-1,py-4,2,8); ctx.fillRect(px-4,py-1,8,2);
          }
          ctx.globalAlpha=0.5*a; ctx.strokeStyle=e.col; ctx.lineWidth=3;
          ctx.beginPath(); ctx.ellipse(e.x,e.y+6,26*ease(p)+6,10*ease(p)+2,0,0,TAU); ctx.stroke();
          break;}
        case 'quake':{
          const R=e.r*ease(p);
          ctx.strokeStyle=hexA(e.col,0.9*a); ctx.lineWidth=6*a+1;
          ctx.beginPath(); ctx.arc(e.x,e.y,R,0,TAU); ctx.stroke();
          ctx.strokeStyle=hexA('#3a2a1a',0.9*a); ctx.lineWidth=2.4;
          for(let i=0;i<12;i++){
            const ang=e.seed+i/12*TAU, r1=R*0.15, r2=R*(0.7+0.3*((i*37)%10)/10);
            ctx.beginPath(); ctx.moveTo(e.x+Math.cos(ang)*r1,e.y+Math.sin(ang)*r1);
            const mx=e.x+Math.cos(ang+0.18)*(r1+r2)/2, my=e.y+Math.sin(ang+0.18)*(r1+r2)/2;
            ctx.lineTo(mx,my); ctx.lineTo(e.x+Math.cos(ang)*r2,e.y+Math.sin(ang)*r2); ctx.stroke();
          }
          for(let i=0;i<10;i++){ const ang=e.seed+i*0.7, d=R*(0.3+0.65*p); ctx.fillStyle=hexA(e.col,a);
            ctx.fillRect(e.x+Math.cos(ang)*d-2,e.y+Math.sin(ang)*d-p*40*a-2,4,4); }
          break;}
        case 'strike':{
          const fl=a>0.6?1:a/0.6;
          ctx.strokeStyle=hexA('#ffffff',fl); ctx.lineWidth=4*fl+1; ctx.shadowBlur=20; ctx.shadowColor=e.col;
          ctx.beginPath(); let x=e.x+rnd(-4,4), y=e.y-230; ctx.moveTo(x,y);
          for(let i=0;i<7;i++){ x+=rnd(-14,14); y+=34; ctx.lineTo(x,y); } ctx.lineTo(e.x,e.y); ctx.stroke();
          ctx.fillStyle=hexA(e.col,0.55*a); ctx.beginPath(); ctx.ellipse(e.x,e.y,30*(1-a*0.4)+8,12*(1-a*0.4)+3,0,0,TAU); ctx.fill();
          break;}
        case 'bind':{
          for(let i=0;i<3;i++){
            const rr=28-i*6+Math.sin(e.t*8+i)*2;
            ctx.strokeStyle=hexA(e.col,0.9*Math.min(1,a*1.6)); ctx.lineWidth=3;
            ctx.beginPath(); ctx.ellipse(e.x,e.y+6-i*7,rr,rr*0.4,e.t*2*(i%2?-1:1),0,TAU); ctx.stroke();
          }
          break;}
        case 'blink':{
          const R=44*ease(p);
          ctx.strokeStyle=hexA(e.col,0.95*a); ctx.lineWidth=4*a+1;
          ctx.beginPath(); ctx.arc(e.x,e.y,R,0,TAU); ctx.stroke();
          for(let i=0;i<8;i++){ const ang=i/8*TAU; ctx.strokeStyle=hexA('#fff',0.85*a); ctx.lineWidth=2;
            ctx.beginPath(); ctx.moveTo(e.x+Math.cos(ang)*R*0.4,e.y+Math.sin(ang)*R*0.4); ctx.lineTo(e.x+Math.cos(ang)*R*1.2,e.y+Math.sin(ang)*R*1.2); ctx.stroke(); }
          break;}
      }
      ctx.restore();
    }
  }
};
function hexA(hex,a){
  if(hex[0]!=='#') return hex;
  let h=hex.slice(1); if(h.length===3) h=h.split('').map(c=>c+c).join('');
  const n=parseInt(h,16); return 'rgba('+(n>>16)+','+((n>>8)&255)+','+(n&255)+','+Math.max(0,Math.min(1,a))+')';
}
window.WG_FX=FX;
})();
