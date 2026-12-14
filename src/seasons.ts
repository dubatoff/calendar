export type Season = "winter" | "spring" | "summer" | "autumn";
type Particle = { x:number;y:number;vx:number;vy:number;size:number;phase:number;rot:number;vr:number;rest?:boolean };

export function seasonForDate(date: Date): Season {
  const month=date.getMonth()+1;
  if(month===12||month<=2)return "winter";
  if(month<=5)return "spring";
  if(month<=8)return "summer";
  return "autumn";
}

export function createSeasons(canvas:HTMLCanvasElement,getDate:()=>Date){
  const ctx=canvas.getContext("2d")!; let w=1,h=1,dpr=1,frame=0,last=performance.now(),season:Season=seasonForDate(getDate());
  let particles:Particle[]=[]; let pointer={x:-999,y:-999,vx:0,vy:0}; const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const density=()=>Math.min(1,innerWidth<700?.5:1)*(reduced?.35:1);
  function make(s:Season){particles=[];const counts={winter:100,spring:36,summer:22,autumn:42};for(let i=0;i<counts[s]*density();i++)particles.push({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.25,vy:.15+Math.random()*.55,size:1+Math.random()*(s==="summer"?2.3:s==="autumn"?8:3.2),phase:Math.random()*6.28,rot:Math.random()*6.28,vr:(Math.random()-.5)*.02});}
  function resize(){w=innerWidth;h=innerHeight;dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=w*dpr;canvas.height=h*dpr;canvas.style.width=`${w}px`;canvas.style.height=`${h}px`;ctx.setTransform(dpr,0,0,dpr,0,0);make(season);}
  function move(e:PointerEvent){const vx=e.clientX-pointer.x,vy=e.clientY-pointer.y;pointer={x:e.clientX,y:e.clientY,vx:Math.max(-45,Math.min(45,vx)),vy:Math.max(-45,Math.min(45,vy))};}
  function quiet(x:number,y:number){const dx=(x-w/2)/(w*.3),dy=(y-h*.47)/(h*.28);return Math.min(1,.22+Math.sqrt(dx*dx+dy*dy));}
  function winter(p:Particle,t:number){const dx=p.x-pointer.x,dy=p.y-pointer.y,d=Math.hypot(dx,dy);if(d<115){const k=(115-d)/115;p.vx+=dx/(d||1)*k*(Math.abs(pointer.vx)>.8?.24:.07);p.vy+=dy/(d||1)*k*.05;}p.vx*=.985;p.x+=p.vx+Math.sin(t*.0005+p.phase)*.18;p.y+=p.vy;const a=quiet(p.x,p.y)*(.35+Math.sin(t*.003+p.phase)*.16);ctx.fillStyle=`rgba(244,246,250,${a})`;ctx.shadowColor=Math.sin(p.phase*3)>0?"#ffb3d5":"#fff";ctx.shadowBlur=p.size*2;ctx.beginPath();ctx.arc(p.x,p.y,p.size*.55,0,6.28);ctx.fill();}
  function petal(p:Particle,t:number,autumn=false){const dx=p.x-pointer.x,dy=p.y-pointer.y,d=Math.hypot(dx,dy);if(d<135&&!p.rest){const k=(135-d)/135;p.vx+=(-pointer.vy*.012+dx/(d||1)*.08)*k;p.vy+=(pointer.vx*.008+dy/(d||1)*.05)*k;}if(!p.rest){p.x+=p.vx+Math.sin(t*.0008+p.phase)*.35;p.y+=p.vy;p.rot+=p.vr;if(p.y>h-8-Math.random()*22){p.rest=true;p.y=h-5-Math.random()*(autumn?42:16);}}ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.globalAlpha=quiet(p.x,p.y)*.65;ctx.fillStyle=autumn?(p.phase>3?"#7b243a":"#b76a3d"):(p.phase>3?"#7e2348":"#c8869d");ctx.beginPath();ctx.ellipse(0,0,p.size*(autumn?1.15:1),p.size*.52,0,0,6.28);ctx.fill();ctx.restore();}
  function summer(p:Particle,t:number){const edge=Math.min(p.x,w-p.x);if(edge>w*.28)p.vx+=(p.x<w/2?-1:1)*.002;const dx=p.x-pointer.x,dy=p.y-pointer.y,d=Math.hypot(dx,dy);if(d<150){p.vx+=-dy/(d||1)*.012;p.vy+=dx/(d||1)*.012;}p.x+=p.vx+Math.sin(t*.0007+p.phase)*.12;p.y+=p.vy+Math.cos(t*.0006+p.phase)*.1;const a=.08+Math.pow(Math.max(0,Math.sin(t*.0018+p.phase)),5)*.82;ctx.fillStyle=`rgba(255,190,92,${a*quiet(p.x,p.y)})`;ctx.shadowColor="#ffbd68";ctx.shadowBlur=10;ctx.beginPath();ctx.arc(p.x,p.y,p.size*.45,0,6.28);ctx.fill();}
  function rain(t:number){ctx.lineCap="round";for(const p of particles){const dx=p.x-pointer.x,dy=p.y-pointer.y,d=Math.hypot(dx,dy);if(d<95)p.vx+=pointer.vx*.002*(1-d/95);p.x+=p.vx;p.y+=p.vy*.45+Math.sin(t*.001+p.phase)*.05;if(p.y>h+20){p.y=-20;p.x=Math.random()*w;}ctx.strokeStyle=`rgba(${p.phase>5?"255,193,142":"220,224,230"},${quiet(p.x,p.y)*.18})`;ctx.lineWidth=Math.max(.7,p.size*.24);ctx.shadowColor="#fff";ctx.shadowBlur=2;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+p.vx*2,p.y+5+p.size);ctx.stroke();}}
  function snowbanks(){const g=ctx.createLinearGradient(0,h-80,0,h);g.addColorStop(0,"rgba(255,255,255,0)");g.addColorStop(.5,"rgba(245,245,247,.16)");g.addColorStop(1,"rgba(255,255,255,.52)");ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,h);ctx.lineTo(0,h-38);ctx.bezierCurveTo(w*.14,h-72,w*.28,h-18,w*.42,h-20);ctx.bezierCurveTo(w*.62,h-8,w*.78,h-65,w,h-34);ctx.lineTo(w,h);ctx.fill();}
  function draw(now:number){frame=requestAnimationFrame(draw);const next=seasonForDate(getDate());if(next!==season){season=next;make(season);}document.body.dataset.season=season;const dt=Math.min(32,now-last);last=now;void dt;ctx.clearRect(0,0,w,h);ctx.save();if(season==="winter"){for(const p of particles)winter(p,now);snowbanks();}else if(season==="spring")for(const p of particles)petal(p,now);else if(season==="summer")for(const p of particles)summer(p,now);else{rain(now);for(const p of particles.slice(0,Math.floor(particles.length*.34)))petal(p,now,true);}ctx.restore();pointer.vx*=.86;pointer.vy*=.86;}
  addEventListener("resize",resize,{passive:true});addEventListener("pointermove",move,{passive:true});resize();draw(performance.now());
  return{refresh(){season=seasonForDate(getDate());make(season)},destroy(){cancelAnimationFrame(frame);removeEventListener("resize",resize);removeEventListener("pointermove",move)}};
}
