export const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
export const mix=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,n)=>{const u=clamp((n-a)/(b-a));return u*u*(3-2*u)};
export const TAU=Math.PI*2;
export function seeded(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)|0)>>>0)/4294967296;}
export function surface(w,h){
 const canvas=document.createElement('canvas');
 canvas.width=w;canvas.height=h;
 return [canvas,canvas.getContext('2d')];
}
function contour(c,rx,ry,phase,detail){
 const n=68;c.beginPath();
 for(let i=0;i<=n;i++){
  const a=i/n*TAU,r=1+Math.sin(a*3+phase)*.11+Math.sin(a*5-phase*.6)*.075+Math.sin(a*8+phase*.85)*.035+Math.sin(a*19+phase)*.012*detail;
  const x=Math.cos(a)*rx*r,y=Math.sin(a)*ry*r;
  i?c.lineTo(x,y):c.moveTo(x,y);
 }
 c.closePath();
}
export function leopardTexture(w,h,dpr=1){
 const [canvas,c]=surface(Math.ceil(w*dpr),Math.ceil(h*dpr));
 c.scale(dpr,dpr);
 const rnd=seeded(901751);
 c.fillStyle='#09080a';c.fillRect(0,0,w,h);
 // Wide satin light, not a bright outline around each spot.
 for(const g of [[.10,.24,.46,.115],[.79,.15,.61,.06],[.55,.68,.39,.069],[.86,.87,.40,.056]]){
  const [u,v,s,l]=g,x=w*u,y=h*v,r=Math.max(w,h)*s;
  const glow=c.createRadialGradient(x,y,0,x,y,r);glow.addColorStop(0,'rgba(188,174,191,'+l+')');glow.addColorStop(1,'rgba(188,174,191,0)');
  c.fillStyle=glow;c.fillRect(0,0,w,h);
 }
 const gap=clamp(w/4.6,84,171),rows=Math.ceil(h/(gap*.77))+3,cols=Math.ceil(w/gap)+3;
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const x=(i-1)*gap+(j%2)*gap*.48+(rnd()-.5)*gap*.53;
  const y=(j-1)*gap*.78+(rnd()-.5)*gap*.56;
  const rx=gap*(.29+rnd()*.21),ry=gap*(.20+rnd()*.17),ang=-.69+(rnd()-.5)*1.25,phase=rnd()*TAU;
  c.save();c.translate(x,y);c.rotate(ang);
  const shaded=c.createLinearGradient(-rx,-ry,rx,ry);
  shaded.addColorStop(0,'#030304');shaded.addColorStop(.52,'#080709');shaded.addColorStop(1,'#0c0a0d');
  contour(c,rx,ry,phase,1);c.fillStyle=shaded;c.fill();
  if(rnd()<.77){
   c.fillStyle='rgba(2,2,3,.80)';c.save();c.translate(-rx*.12,ry*.08);contour(c,rx*.74,ry*.71,phase+1.4,.8);c.fill();c.restore();
  }
  if(rnd()<.48){
   // Nonuniform, disconnected glints on a few bevels.
   const band=c.createLinearGradient(-rx,0,rx,0);
   band.addColorStop(0,'rgba(140,126,150,0)');
   band.addColorStop(.33,'rgba(133,124,145,.08)');
   band.addColorStop(.55,'rgba(192,182,201,.24)');
   band.addColorStop(.73,'rgba(164,156,182,.07)');
   band.addColorStop(1,'rgba(134,126,145,0)');
   c.strokeStyle=band;c.lineWidth=clamp(rx*.035,1,3.8);c.shadowBlur=rx*.13;c.shadowColor='rgba(188,175,207,.20)';
   c.beginPath();c.moveTo(-rx*.83,ry*.58);c.bezierCurveTo(-rx*.41,ry*.97,rx*.10,ry*.80,rx*.77,ry*.63);c.stroke();
  }
  c.restore();
 }
 const v=c.createRadialGradient(w*.49,h*.46,0,w*.5,h*.47,Math.hypot(w,h)*.61);
 v.addColorStop(0,'rgba(0,0,0,.03)');v.addColorStop(.62,'rgba(0,0,0,.12)');v.addColorStop(1,'rgba(0,0,0,.75)');
 c.fillStyle=v;c.fillRect(0,0,w,h);
 return canvas;
}
// Live port of the wake in 01-original-hover.mp4: the wake modulates the
// existing leopard highlights. It is not a set of painted circles or a line.
function mouseLacquer(c,base,w,h,p,t){
 const tail=p.trail;
 if(!tail?.length)return;
 const scale=clamp(Math.min(w,h)/576,.69,1.52),r0=52*scale;
 const head=tail[tail.length-1], parts=[];
 let l=w,top=h,right=0,bottom=0;
 const add=(x,y,time,energy)=>{
  const age=Math.max(0,t-time);
  if(age>=.57)return;
  const r=r0*(1-.46*age/.57);
  const a=(1-age/.57)**1.56*(.48+.52*energy);
  if(a<.006)return;
  parts.push({x,y,r,a});
  l=Math.min(l,x-r);top=Math.min(top,y-r);right=Math.max(right,x+r);bottom=Math.max(bottom,y+r);
 };
 for(let i=0;i<tail.length;i++){
  const q=tail[i];
  add(q.x,q.y,q.t,q.e);
  if(!i)continue;
  const a=tail[i-1],gap=Math.hypot(q.x-a.x,q.y-a.y);
  if(gap>13*scale&&gap<r0*1.65&&q.t-a.t<.095){
   const n=p.holidayFast?Math.min(2,Math.ceil(gap/(20*scale))):Math.min(5,Math.ceil(gap/(15*scale)));
   for(let j=1;j<n;j++){
    const u=j/n;
    add(mix(a.x,q.x,u),mix(a.y,q.y,u),mix(a.t,q.t,u),mix(a.e,q.e,u));
   }
  }
 }
 if(!parts.length)return;
 l=Math.max(0,Math.floor(l-20));top=Math.max(0,Math.floor(top-20));
 right=Math.min(w,Math.ceil(right+20));bottom=Math.min(h,Math.ceil(bottom+20));
 const bw=right-l,bh=bottom-top;
 if(bw<2||bh<2)return;
 const k=Math.min(1,Math.sqrt((p.holidayFast?18000:100000)/(bw*bh)));
 const pw=Math.max(2,Math.round(bw*k)),ph=Math.max(2,Math.round(bh*k)),sx=pw/bw,sy=ph/bh;
 let state=p.hoverSurface;
 // Reuse storage between frames; avoid resizing a canvas for every pointer move.
 if(!state||pw>state.canvas.width||ph>state.canvas.height){
  const canvas=document.createElement('canvas');
  canvas.width=Math.max(state?.canvas.width??0,Math.ceil(pw/64)*64);
  canvas.height=Math.max(state?.canvas.height??0,Math.ceil(ph/64)*64);
  p.hoverSurface=state={canvas,ctx:canvas.getContext('2d',{willReadFrequently:true})};
 }
 if(state.light?.length<pw*ph||!state.light)state.light=new Float32Array(pw*ph);
 const light=state.light;
 light.fill(0,0,pw*ph);
 for(const q of parts){
  const x0=(q.x-l)*sx,y0=(q.y-top)*sy,rx=q.r*sx,ry=q.r*sy;
  const lo=Math.max(0,Math.floor(x0-rx)),hi=Math.min(pw-1,Math.ceil(x0+rx));
  const lt=Math.max(0,Math.floor(y0-ry)),lb=Math.min(ph-1,Math.ceil(y0+ry));
  for(let y=lt;y<=lb;y++){
   const dy=((y-y0)/ry)**2;
   for(let x=lo;x<=hi;x++){
    const d=1-dy-((x-x0)/rx)**2;
    if(d<=0)continue;
    const i=y*pw+x,e=d**2.1*q.a;
    if(e>light[i])light[i]=e;
   }
  }
 }
 const {canvas,ctx}=state;
 ctx.clearRect(0,0,pw,ph);
 ctx.drawImage(base,-l*sx,-top*sy,w*sx,h*sy);
 const im=ctx.getImageData(0,0,pw,ph),pixels=im.data;
 const source=new Uint8ClampedArray(pixels);
 const speed=Math.hypot(p.vx,p.vy),ux=speed?p.vx/speed:0,uy=speed?p.vy/speed:0;
 const tug=15*scale*smooth(22,165,speed)*(1-smooth(.015,.16,t-head.t));
 const rr=76*scale;
 for(let y=0;y<ph;y++)for(let x=0;x<pw;x++){
  const i=y*pw+x,j=i*4,e=light[i];
  if(e<.006){pixels[j+3]=0;continue;}
  const radius=Math.hypot(l+x/sx-p.x,top+y/sy-p.y),pull=tug*Math.max(0,1-radius/rr)**2;
  const nx=clamp(Math.round(x-ux*pull*sx),0,pw-1);
  const ny=clamp(Math.round(y-uy*pull*sy),0,ph-1);
  const q=(ny*pw+nx)*4,v=source[q];
  const dx=Math.abs(source[(ny*pw+Math.min(pw-1,nx+1))*4]-source[(ny*pw+Math.max(0,nx-1))*4]);
  const dy=Math.abs(source[(Math.min(ph-1,ny+1)*pw+nx)*4]-source[(Math.max(0,ny-1)*pw+nx)*4]);
  const tex=clamp(v/66*.6+(dx*.92+dy*.48)/16);
  const shine=17+Math.sqrt(tex)*113+tex*60;
  const alpha=clamp(e*1.35);
  const gain=e/alpha*shine;
  pixels[j]=v+gain;pixels[j+1]=source[q+1]+gain*.48;pixels[j+2]=source[q+2]+gain*.73;
  pixels[j+3]=Math.round(source[q+3]*alpha);
 }
 ctx.putImageData(im,0,0);
 c.drawImage(canvas,0,0,pw,ph,l,top,bw,bh);
}
export function drawLacquer(c,base,mask,w,h,p,dt,dpr,gloss=1,t=0,paintCover){
 c.clearRect(0,0,w,h);
 c.drawImage(base,0,0,w,h);
 const mag=Math.hypot(p.vx,p.vy), amount=p.energy*gloss;
 if(gloss&&p.mouse)mouseLacquer(c,base,w,h,p,t);
 if(!p.mouse&&amount>.015&&Number.isFinite(p.x)){
  const r=clamp(w*.088,47,98),ux=mag>0?p.vx/mag:0,uy=mag>0?p.vy/mag:0;
  // A local displacement under a feathered clipping mask; no persistent painted trail.
  const [patch,ctx]=p.patch;
  const s=patch.width, k=s/(2*r);
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,s,s);
  const x=p.x-r,y=p.y-r;
  const tug=Math.min(19,mag*.030)*amount;
  ctx.drawImage(base,-(x+ux*tug)*k,-(y+uy*tug)*k,w*k,h*k);
  ctx.globalCompositeOperation='destination-in';
  const mg=ctx.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);
  mg.addColorStop(0,'#000');mg.addColorStop(.40,'rgba(0,0,0,.72)');mg.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=mg;ctx.fillRect(0,0,s,s);ctx.globalCompositeOperation='source-over';
  c.drawImage(patch,x,y,2*r,2*r);
  const light=c.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
  light.addColorStop(0,'rgba(227,149,189,'+(amount*.15)+')');
  light.addColorStop(.23,'rgba(206,162,200,'+(amount*.105)+')');
  light.addColorStop(1,'rgba(187,121,161,0)');
  c.save();c.globalCompositeOperation='screen';c.fillStyle=light;c.fillRect(x,y,2*r,2*r);c.restore();
 }
 paintCover?.(c);
 if(mask){c.globalCompositeOperation='destination-out';c.drawImage(mask,0,0,w,h);c.globalCompositeOperation='source-over';}
}
export function spark(c,x,y,size,alpha){
 c.save();c.translate(x,y);c.globalAlpha=clamp(alpha);c.fillStyle='#ffd2e6';c.beginPath();
 for(let i=0;i<8;i++){const a=i*TAU/8,r=i%2?size*.22:size;const xx=Math.cos(a)*r*.80,yy=Math.sin(a)*r;i?c.lineTo(xx,yy):c.moveTo(xx,yy);}
 c.closePath();c.fill();c.restore();
}
/** Use the exact left reference texture wherever it has no baked lettering.
 * The two lettered rectangles are filled with nearby texture in live canvas.
 * The several actual UI labels are HTML, not embedded pixels. */
export function referenceTexture(image,w,h,dpr=1){
 const [clean,cc]=surface(694,1059);
 cc.drawImage(image,12,11,694,1059,0,0,694,1059);
 for(const [x,y,ww,hh,sx,sy] of [[200,0,298,98,204,107],[11,402,672,183,12,590]]){
  const [tile,tt]=surface(ww,hh);
  tt.drawImage(image,12+sx,11+sy,ww,hh,0,0,ww,hh);
  tt.globalCompositeOperation='destination-in';
  const [fade,fc]=surface(ww,hh);
  const a=fc.createLinearGradient(0,0,0,hh);
  a.addColorStop(0,'rgba(0,0,0,0)');a.addColorStop(.095,'#000');a.addColorStop(.91,'#000');a.addColorStop(1,'rgba(0,0,0,0)');
  fc.fillStyle=a;fc.fillRect(0,0,ww,hh);
  fc.globalCompositeOperation='destination-in';
  const b=fc.createLinearGradient(0,0,ww,0);
  b.addColorStop(0,'rgba(0,0,0,0)');b.addColorStop(.04,'#000');b.addColorStop(.96,'#000');b.addColorStop(1,'rgba(0,0,0,0)');
  fc.fillStyle=b;fc.fillRect(0,0,ww,hh);
  tt.drawImage(fade,0,0);cc.drawImage(tile,x,y);
 }
 const [base,c]=surface(Math.ceil(w*dpr),Math.ceil(h*dpr));
 c.scale(dpr,dpr);
 const ar=w/h,ir=694/1059;
 if(ar<=ir*1.14){
  const sw=Math.min(694,1059*ar),sh=Math.min(1059,694/ar);
  c.drawImage(clean,(694-sw)/2,(1059-sh)*.44,sw,sh,0,0,w,h);
 }else{
  // Preserve the portrait texture's scale on wide screens; do not stretch the copy.
  let tw=h*ir*1.20;
  const n=Math.max(2,Math.ceil(w/tw));tw=w/n;
  const step=Math.ceil(tw),ov=32;
  for(let i=0;i<n;i++){
   const ww=step+ov,[tile,tt]=surface(ww,Math.ceil(h));
   const cropY=[28,158,66,119][i%4], cropX=[0,37,8,51][i%4];
   tt.save();if(i%3===2){tt.translate(ww,0);tt.scale(-1,1);}
   tt.drawImage(clean,cropX,cropY,634,884,0,0,ww,h);tt.restore();
   if(i){const g=tt.createLinearGradient(0,0,ov,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'#000');tt.globalCompositeOperation='destination-in';tt.fillStyle=g;tt.fillRect(0,0,ww,h);}
   c.drawImage(tile,i*tw-(i?ov:0),0,ww,h);
  }
 }
 return base;
}
