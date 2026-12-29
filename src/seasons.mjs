import {clamp,smooth,mix,seeded,TAU,spark} from './texture.mjs';
import {createWinterVillage} from './winter-village.mjs';
const sm=smooth,clip=clamp;
const camelliaColors=[
 ['#40101f','#77304a','#bd6d89','#e3a9ba'],
 ['#4e2034','#8a495e','#c483a1','#efb6c8'],
 ['#55242f','#9a4f5c','#d08a99','#f1b6c4'],
 ['#290d24','#66304e','#a56483','#d896b6'],
 ['#551d34','#92506a','#be7a91','#e5b3c5']
];
function camelliaShape(c,v){
 c.beginPath();c.moveTo(.04,1.05);
 c.bezierCurveTo(-.34,.83,-.90,.34,-.99,-.20);
 c.bezierCurveTo(-1.10,-.58,-.91,-.97,-.57,-1.04+v);
 c.bezierCurveTo(-.39,-1.11,-.22,-1.08,-.09,-1.00);
 c.bezierCurveTo(.12,-1.18,.44,-1.11,.66,-.91-v);
 c.bezierCurveTo(.92,-.73,1.0,-.43,.88,-.10);
 c.bezierCurveTo(.78,.32,.49,.79,.04,1.05);c.closePath();
}
function petal(c,f,t,W,H){
 const quiet=1-.92*Math.exp(-(((f.y-H*.48)/Math.max(52,H*.075))**4))*smooth(17,58,f.x)*(1-smooth(W-58,W-17,f.x));
 const edgeFade=smooth(-15,33,f.y)*(1-smooth(H-29,H+18,f.y));
 const fl=Math.sin(t*f.roll+f.p), light=.52+.48*Math.cos(t*.43+f.p), flip=.24+.76*Math.abs(fl);
 if(quiet*edgeFade<.015) return;
 c.save();c.translate(f.x,f.y);c.rotate(f.a+.22*Math.sin(t*.76+f.p));
 const s=f.d*.61;c.scale(s*flip*(fl<0?-1:1),s*.88);
 c.globalAlpha=edgeFade*quiet*f.depth;
 const g=c.createLinearGradient(-.64,.76,.58,-.91);
 g.addColorStop(0,f.colors[0]);g.addColorStop(.38,f.colors[1]);g.addColorStop(.79,f.colors[2]);g.addColorStop(1,f.colors[3]);
 camelliaShape(c,.09*Math.sin(f.p));c.fillStyle=g;c.fill();
 c.save();c.clip();
 const sheen=c.createRadialGradient(.21,-.78,0,.21,-.78,1.45);
 sheen.addColorStop(0,'rgba(249,202,217,'+(light*.18+f.edge*.23)+')');sheen.addColorStop(1,'rgba(249,202,217,0)');
 c.fillStyle=sheen;c.fillRect(-1.25,-1.3,2.5,2.7);
 for(let i=0;i<5;i++){
  const q=(i-2)/2;c.strokeStyle=i===2?'rgba(246,189,207,.23)':'rgba(248,191,209,.145)';c.lineWidth=.039;
  c.beginPath();c.moveTo(.035,.94);c.bezierCurveTo(-.10+q*.17,.56,q*.40,.12,q*.71,-.68-Math.abs(q)*.12);c.stroke();
 }
 c.restore();
 const catchlight=Math.max(0,1-Math.abs(fl-.42)*3);
 c.strokeStyle='rgba(255,230,238,'+Math.min(.86,.11+catchlight*.42+f.edge*.34)+')';c.lineWidth=.063;
 c.beginPath();c.moveTo(-.86,-.57);c.bezierCurveTo(-.69,-1.08,-.30,-1.14,-.10,-1.00);c.bezierCurveTo(.12,-1.18,.39,-1.07,.53,-.99);c.stroke();
 c.restore();
}
const leaves=[
 ['#3b1715','#92412c','#c97643','#e4a06a'],['#492217','#a96434','#d28c55','#e9b879'],
 ['#311720','#6f3440','#a85351','#d7826a'],['#442419','#96603c','#af794a','#e8af78'],
 ['#3b251b','#734030','#b9633d','#d49870']
];
function leafShape(c,variant){
 if(variant%3===0){c.beginPath();c.moveTo(0,1.08);c.bezierCurveTo(-.49,.78,-.91,.54,-.84,.13);c.bezierCurveTo(-.77,-.32,-.35,-.67,.04,-1.12);c.bezierCurveTo(.29,-.70,.96,-.44,.90,.10);c.bezierCurveTo(.82,.58,.33,.79,0,1.08);c.closePath();return;}
 const a=[[0,1.03],[-.37,.68],[-.62,.76],[-.59,.48],[-.96,.28],[-.83,.07],[-1.02,-.30],[-.59,-.34],[-.60,-.65],[-.27,-.54],[-.20,-.94],[.03,-.83],[.20,-1.15],[.34,-.81],[.56,-.88],[.55,-.56],[.88,-.62],[.77,-.30],[1.04,-.22],[.81,.06],[.96,.27],[.58,.44],[.67,.64],[.37,.63],[0,1.03]];
 c.beginPath();c.moveTo(...a[0]);for(const pt of a.slice(1))c.lineTo(...pt);c.closePath();
}
function outline(c,r,h,bend){
 c.beginPath();c.moveTo(-.06*r-bend,-h*.98);
 c.bezierCurveTo(-.49*r-bend,-h*.94,-1.02*r,-h*.29,-.99*r,h*.16);
 c.bezierCurveTo(-1.04*r,h*.64,-.64*r,h*.95,-.10*r,h);
 c.bezierCurveTo(.59*r,1.08*h,1.00*r,.68*h,1.02*r,.13*h);
 c.bezierCurveTo(.96*r,-.37*h,.52*r-bend,-.85*h,-.06*r-bend,-h*.98);c.closePath();
}
function renderDrop(c,plate,d,t,W,H){
 const {x,y,r}=d;
 const safe=1-sm(H*.35,H*.39,y)*(1-sm(H*.56,H*.61,y))*sm(35,90,x)*(1-sm(W-90,W-35,x));
 if(safe<.03)return;
 const elong=.99+Math.min(.62,d.v*.011)+.38*d.peak+.23*d.merger;
 const h=r*elong, bend=d.dx*r*.014;
 const amber= Math.max(Math.exp(-(((y-H*.27)/38)**2))*.73,Math.exp(-(((y-H*.73)/42)**2))*.87)*(.50+.50*Math.sin(t*.8+d.j)**2);
 if(d.trail.length>2 && r>5.0){
  c.save();
  for(let i=1;i<d.trail.length;i++){
   const a=d.trail[i-1],b=d.trail[i],alpha=(i/d.trail.length)**1.5*safe*.15;
   c.strokeStyle='rgba(153,177,200,'+alpha+')';c.lineWidth=Math.max(.65,r*.15);c.lineCap='round';
   c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();
  }
  c.restore();
 }
 c.save();c.translate(x,y);
 c.globalAlpha=safe*(.51+Math.min(1,r/13)*.38);
 outline(c,r,h,bend);c.fillStyle='rgba(6,7,10,.78)';c.shadowColor='#080509';c.shadowBlur=3;c.fill();c.shadowBlur=0;
 c.save();c.clip();
 const sx=Math.max(0,Math.min(W-50,x-25)),sy=Math.max(0,Math.min(H-58,y-17));
 if(plate){const px=plate.width/W,py=plate.height/H;c.drawImage(plate,sx*px,sy*py,50*px,58*py,-r,-h,2.02*r,h*2.1);}
 const body=c.createLinearGradient(-r,-h,r,h);
 body.addColorStop(0,'rgba(201,215,231,.05)');body.addColorStop(.28,'rgba(107,128,154,.41)');body.addColorStop(.53,'rgba(20,25,36,.57)');body.addColorStop(.81,'rgba(5,6,9,.65)');body.addColorStop(1,'rgba(155,185,208,.46)');
 c.fillStyle=body;c.fillRect(-r*1.35,-h*1.2,r*2.7,h*2.45);
 if(amber>.10){
  const q=c.createRadialGradient(r*.21,h*.44,0,r*.21,h*.44,r*.88);
  q.addColorStop(0,'rgba(252,180,112,'+(.88*amber)+')');q.addColorStop(.32,'rgba(182,97,55,'+(.50*amber)+')');q.addColorStop(1,'rgba(184,104,57,0)');
  c.fillStyle=q;c.fillRect(-r,-h,r*2,h*2);
 }
 c.restore();
 c.strokeStyle='rgba(177,195,219,.33)';c.lineWidth=Math.max(.55,r*.069);c.lineJoin='round';outline(c,r,h,bend);c.stroke();
 c.lineCap='round';c.strokeStyle='rgba(223,234,244,'+(.65+.27*d.glint)+')';c.lineWidth=Math.max(.71,r*.109);
 c.beginPath();c.moveTo(-r*.64,-h*.33);c.quadraticCurveTo(-r*.48-bend,-h*.76,-r*.15-bend,-h*.79);c.stroke();
 c.strokeStyle='rgba(153,171,192,.65)';c.lineWidth=Math.max(.55,r*.060);
 c.beginPath();c.moveTo(r*.21,h*.80);c.quadraticCurveTo(r*.71,h*.68,r*.84,h*.24);c.stroke();
 if(amber>.23){c.fillStyle='rgba(255,220,172,'+amber*.88+')';c.beginPath();c.ellipse(r*.37,h*.60,r*.16,h*.074,-.5,0,Math.PI*2);c.fill();}
 c.restore();
}
function fly(c,b,g,t){
 const [mx,my]=[g.x,g.y];
 let x=b.x+(16+3*b.s)*Math.sin(t*.81+b.p)+7*Math.cos(t*1.52+b.p),y=b.y+17*Math.cos(t*.69+b.p)+9*Math.sin(t*.37+b.p*2);
 let age=t-b.fired;
 if(g.active&&Math.hypot(x-mx,y-my)<73&&age>2.65){b.fired=t;b.kick={dir:g.vx<0?-1:1,up:g.vy>0?1:-1};age=0;}
 let reaction=0;
 if(b.kick&&age<1.6){
  const u=age/1.6, swing=Math.sin(Math.PI*u), turn=TAU*u;
  x+=b.kick.dir*(1-Math.cos(turn))*26*swing;y+=b.kick.up*Math.sin(turn)*23*swing-10*swing;
  reaction=swing;
 }
 const beat=(.5+.5*Math.sin(t*(1.27+.11*b.j)+b.p))**2.25;
 const L=clip(.12+.82*beat+.54*reaction)*b.s;
 const r=(14+18*beat+12*reaction)*b.s;
 const glow=c.createRadialGradient(x,y,0,x,y,r);
 glow.addColorStop(0,'rgba(255,215,132,'+Math.min(.92,L*.75)+')');
 glow.addColorStop(.14,'rgba(245,174,79,'+(L*.33)+')');glow.addColorStop(.43,'rgba(226,112,39,'+(L*.11)+')');glow.addColorStop(1,'rgba(226,112,39,0)');
 c.fillStyle=glow;c.fillRect(x-r,y-r,2*r,2*r);
 c.save();c.translate(x,y);c.rotate(Math.sin(t*1.4+b.p)*.73);c.fillStyle='rgba(255,228,167,'+Math.min(.97,L*1.02)+')';
 c.beginPath();c.ellipse(0,0,1.55+1.6*L,.98+.67*L,0,0,TAU);c.fill();
 if(L>.65){c.fillStyle='rgba(255,247,211,'+(L*.68)+')';c.beginPath();c.arc(-.43,-.29,1,0,TAU);c.fill();}
 c.restore();
}
export function pickSeason(date=new Date()){
 const m=date.getMonth();
 return m>=2&&m<=4?'spring':m<=7&&m>=5?'summer':m<=10&&m>=8?'autumn':'winter';
}
const allowed=['winter','spring','summer','autumn'];
const budgets={
 winter:{rate:17,maxAir:138,cap:51,heap:1.55,spread:6},
 spring:{rate:2.5,maxAir:27,cap:22,heap:3.3,spread:3},
 summer:{rate:0,maxAir:0,cap:0,heap:0,spread:1},
 autumn:{rate:3.0,maxAir:32,cap:42,heap:4.7,spread:4}
};
export function createSeasonLayer({width:W,height:H,season='winter',seed=71026, reduced=false,villageMode='full',holidayFast=false}){
 if(!allowed.includes(season))throw new Error('Unknown season: '+season);
 const rng=seeded(seed),cfg=season==='winter'&&holidayFast?{...budgets.winter,rate:13,maxAir:106}:budgets[season], snow=season==='winter',
       pitch=6, cols=Math.ceil(W/pitch)+1, height=new Float32Array(cols),
       air=[], land=[], droplets=[], bugs=[];
 const unit=clamp(Math.min(W/576,H/864),.70,1.22), bank=H-2;
 const village=snow&&villageMode!=='none'?createWinterVillage({showTree:villageMode==='full'}):null;
 // A continuous foundation exists before the first flake settles.
 const baseSnow=x=>10+6*(Math.abs(x/W-.5)*2)**2+.75*Math.sin(x/W*Math.PI*4);
 let started=0, spawned=0, deposited=0, reactions=0,merges=0;
 const gauss=()=>rng()+rng()+rng()-1.5;
 const edge=(x)=>.13+.86*Math.min(1,Math.exp(-((x/W-.13)**2)/.058)+.98*Math.exp(-((x/W-.88)**2)/.046));
 const xheight=x=>{
  const j=clamp(x/pitch,0,cols-1),k=Math.floor(j), u=j-k;
  if(!snow)return mix(height[k],height[Math.min(cols-1,k+1)],u);
  const a=i=>{let sum=0,ws=0;for(let s=-6;s<=6;s++){const w=7-Math.abs(s);sum+=height[clamp(i+s,0,cols-1)]*w;ws+=w;}return sum/ws;};
  return Math.max(baseSnow(x),mix(a(k),a(Math.min(cols-1,k+1)),u)*edge(x));
 };
 function spawn(first=false){
  const side=rng()<.5?1:-1;
  let x=rng()<.59? W*.5 + side*W*.34+gauss()*W*.33 : rng()*W;
  x=clamp(x,3,W-3);
  const depth=.56+rng()*.44;
  const r=snow?(.52+rng()**1.3*1.25)*unit:(season==='spring'?(6.8+rng()*6.2):(6.3+rng()*8.0))*unit;
  air.push({x,y:first?rng()*H:-20-rng()*40,r,d:r*1.60,depth,dv:rng()*3,
    v:snow?29+rng()*56:season==='spring'?28+rng()*35:50+rng()*43, vx:0,vy:0,spin:0,w:(rng()-.5)*.51,
    a:rng()*TAU,p:rng()*TAU,roll:.48+rng()*.66,drift:(rng()-.5)*(snow?15:24),edge:0,last:-10,
    pink:rng()<.15,variant:Math.floor(rng()*17),still:rng(),colors:camelliaColors[Math.floor(rng()*camelliaColors.length)]});
 }
 const initial=season==='winter'?(holidayFast?Math.min(100,Math.round(W*H/8000)+24):Math.min(126,Math.round(W*H/6600)+28)):season==='spring'?19:season==='autumn'?18:0;
 if(!reduced)for(let i=0;i<initial;i++)spawn(true);
 if(season==='summer'){
  const anchors=[[.14,.28],[.29,.21],[.81,.17],[.92,.35],[.86,.75],[.18,.78],[.66,.88]];
  anchors.forEach(([x,y],j)=>bugs.push({x:x*W,y:y*H,p:rng()*TAU,s:.78+rng()*.34,j,kick:null,fired:-10}));
 }
 if(season==='autumn'){
  const fixed=[[.18,.13,8.2,22],[.19,.20,9.3,7],[.915,.58,9.4,22],[.91,.64,7.9,6]];
  for(let i=0;i<23;i++){const side=i%2;fixed.push([side?.78+rng()*.20:.02+rng()*.20,rng()*.98,3.0+rng()*5.4,6+rng()*16]);}
  fixed.forEach(([x,y,r,v],j)=>droplets.push({x:x*W,y:y*H,r:r*unit,v,j,dx:0,hit:-10,peak:0,active:true,trail:[],glint:0,merger:0,tf:0}));
 }
 function stepRain(dt,t,p){
  for(const d of droplets){
   if(!d.active)continue;
   d.dx*=Math.exp(-dt*2.54);d.peak*=Math.exp(-dt*2.45);d.glint*=Math.exp(-dt*1.9);d.merger*=Math.exp(-dt*2.7);
   const gap=Math.hypot(d.x-p.x,d.y-p.y);
   if(p.active&&gap<65*unit){
    const q=(1-gap/(65*unit))**2;
    d.dx+=dt*180*q*(p.vx<0?-1:1);d.peak=Math.max(d.peak,q*.8);d.glint=Math.max(d.glint,q);
    if(q>.17&&t-d.hit>.55){d.hit=t;reactions++;}
   }
   d.x=clamp(d.x+(d.dx+Math.cos(t*1.03+d.j)*1.6)*dt,2,W-2);
   d.y+=d.v*dt*(.84+.16*Math.sin(t*1.09+d.j));
   if((d.tf+=dt)>.13){d.trail.push({x:d.x,y:d.y});d.tf=0;}
   while(d.trail.length>18)d.trail.shift();
   if(d.y>H+25){d.y=-21;d.trail=[];d.dx=0;}
  }
  for(const [ia,ib] of [[0,1],[2,3]]){
   const a=droplets[ia],b=droplets[ib];
   if(a.active&&b.active&&Math.hypot(a.x-b.x,a.y-b.y)<(a.r+b.r)*.90){
    const ra=a.r*a.r,rb=b.r*b.r;
    b.x=(ra*a.x+rb*b.x)/(ra+rb);b.y=(ra*a.y+rb*b.y)/(ra+rb);
    b.r=Math.sqrt(ra+rb);b.v=(a.v+b.v)*.82+1.5;b.merger=1;b.trail=a.trail.slice();a.active=false;merges++;
   }
  }
 }
 function update(dt,t,p){
  if(reduced)return;
  if(season==='summer')return;
  if(season==='autumn')stepRain(dt,t,p);
  started+=dt*cfg.rate;
  while(started>=1){started--;if(air.length<cfg.maxAir){spawn();spawned++;}}
  for(let i=air.length-1;i>=0;i--){
   const f=air[i];f.vx*=Math.exp(-dt*(snow?2.7:1.72));f.vy*=Math.exp(-dt*(snow?2.7:1.8));f.spin*=Math.exp(-dt*1.29);f.edge*=Math.exp(-dt*2.35);
   const dx=f.x-p.x,dy=f.y-p.y,d=Math.hypot(dx,dy),radius=(snow?69:87)*unit,q=clamp(1-d/radius);
   if(p.active&&q>0){
    const mag=Math.max(1,Math.hypot(p.vx,p.vy)),ux=p.vx/mag,uy=p.vy/mag;
    const lr=(dx*(-uy)+dy*ux)<0?-1:1,fast=smooth(200,720,mag);
    const acc=(snow?270+fast*1100:435)*q*q*(.72+f.depth*.34);
    const px=dx/Math.max(1,d),py=dy/Math.max(1,d);
    f.vx+=acc*dt*(snow?px*(1-fast*.68)-uy*lr*fast*.65+ux*fast*.25:ux*.55-uy*lr*.72+px*.28);
    f.vy+=acc*dt*(snow?py*(1-fast*.68)+ux*lr*fast*.65+uy*fast*.25:uy*.55+ux*lr*.72+py*.28);
    if(!snow)f.spin+=lr*q*q*13*dt;
    if(q>.22&&t-f.last>.52){f.edge=Math.max(f.edge,q);f.last=t;reactions++;}
   }
   f.x+=(f.drift+9*Math.sin(t*.77+f.p)+f.vx)*dt;f.y+=(f.v+3.8*Math.sin(t*1.12+f.p)+f.vy)*dt;f.a+=(f.w+f.spin)*dt;
   if(f.x>W+22||f.x<-22){f.x=f.x>0?-19:W+19;f.vx*=.2;}
   const b=bank-xheight(f.x),bound=f.r*(snow?1:.45);
   if(f.y+bound>=b){
    deposited++;
    if(!snow){
     land.push({...f,x:clamp(f.x,0,W),y:b-bound*.55,at:t});
     if(land.length>170)land.shift();
    }
    const idx=Math.round(clamp(f.x,0,W)/pitch);
    for(let k=-cfg.spread;k<=cfg.spread;k++){
     const j=idx+k;if(j<0||j>=cols)continue;
     const w=Math.exp(-(k*k)/(cfg.spread*cfg.spread*.46));
     height[j]=Math.min(cfg.cap*unit,height[j]+w*cfg.heap*(.70+f.still*.44)*unit);
    }
    air.splice(i,1);
   }
  }
 }
 function leaf(c,f,t,settled){
  const quiet=settled?1:1-.77*Math.exp(-(((f.y-H*.48)/Math.max(47,H*.062))**4));
  c.save();c.globalAlpha=.87*quiet;c.translate(f.x,f.y);c.rotate(f.a);
  c.scale(f.r*(settled?.72:.3+.7*Math.abs(Math.sin(t*f.roll+f.p))),f.r*(settled?.51:1));
  const [ink,mid,bright,rim]=leaves[f.variant%leaves.length],g=c.createLinearGradient(-.62,.84,.6,-.65);
  g.addColorStop(0,ink);g.addColorStop(.41,mid);g.addColorStop(.84,bright);g.addColorStop(1,rim);
  c.fillStyle=g;leafShape(c,f.variant);c.fill();c.strokeStyle='rgba(233,177,128,.34)';c.lineWidth=.055;c.stroke();
  c.strokeStyle='rgba(255,215,154,.44)';c.lineWidth=.047;c.lineCap='round';c.beginPath();c.moveTo(-.05,1.17);c.quadraticCurveTo(.19,.13,.14,-.88);
  for(let i=0;i<3;i++){const y=.53-i*.34;c.moveTo(.08,y);c.quadraticCurveTo(-.29,y-.04,-.58,y-.34);c.moveTo(.11,y);c.quadraticCurveTo(.38,y-.11,.63,y-.30);}c.stroke();
  c.restore();
 }
 function drawBank(c){
  if(!snow&&deposited<1)return;
  const curve=()=>{
   c.beginPath();c.moveTo(0,H-xheight(0));
   for(let x=pitch;x<=W+pitch;x+=pitch){const a=Math.min(W,x),b=x-pitch;const ya=H-xheight(a),yb=H-xheight(b);c.quadraticCurveTo(b,yb,(a+b)/2,(ya+yb)/2);}
   c.lineTo(W,H-xheight(W));
  };
  if(snow){
   const g=c.createLinearGradient(0,H-cfg.cap*unit,0,H);
   g.addColorStop(0,'#fff');g.addColorStop(.60,'#fbfbfb');g.addColorStop(1,'#e7e8e9');
   curve();c.lineTo(W,H);c.lineTo(0,H);c.closePath();c.fillStyle=g;c.fill();
   c.save();c.clip();
   for(let i=0;i<(holidayFast?90:350);i++){const x=i*97.732%W,y=H-i*23.173%(cfg.cap*unit),r=.24+i%8*.072;c.fillStyle=i%4?'rgba(255,255,255,.62)':'rgba(185,185,185,.21)';c.beginPath();c.arc(x,y,r,0,TAU);c.fill();}
   c.restore();curve();c.strokeStyle='#fff';c.lineWidth=.66;c.stroke();
  }
 }
 function draw(c,t,p,plate,winterElapsed=t){
  // Draw snow over the lowest pixels of the house and trunk, never underneath a gap.
  if(snow){village?.draw(c,W,H,winterElapsed,reduced);drawBank(c);}
  if(reduced)return;
  if(season==='summer'){
   for(const b of bugs){const prior=b.fired;fly(c,b,p,t);if(b.fired!==prior)reactions++;}
   return;
  }
  if(season==='autumn')for(const d of droplets)if(d.active)renderDrop(c,plate,d,t,W,H);
  if(!snow)drawBank(c);
  for(const f of land){
   if(season==='spring'){c.save();c.translate(0,f.y*.48);c.scale(1,.52);petal(c,f,f.at,W,H);c.restore();}
   else leaf(c,f,t,true);
  }
  for(const f of air){
   if(snow){
    const quiet=1-.80*Math.exp(-(((f.y-H*.48)/Math.max(45,H*.064))**4));
    c.globalAlpha=f.depth*quiet*(.87+.13*Math.sin(t*2.2+f.p));c.fillStyle='#f9f8fc';c.beginPath();c.arc(f.x,f.y,f.r,0,TAU);c.fill();c.globalAlpha=1;
    if(f.pink&&f.edge>.10)spark(c,f.x,f.y,2.2+f.edge*4,f.edge*quiet);
   }else if(season==='spring')petal(c,f,t,W,H);
   else leaf(c,f,t,false);
  }
 }
 return {update,draw,stats:()=>({season,deposited,spawned,active:air.length,landed:land.length,reactions,merges,maxBank:Number(Math.max(...height).toFixed(2))})};
}
