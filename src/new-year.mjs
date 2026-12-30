import {winterVillageLayout} from './winter-village.mjs';
import {localDateKey} from './daily-message.mjs';
import './new-year.css';

import {newYearMode} from './new-year-dates.mjs';

/** One production overlay, no demo dates or calendar remount. */
export function mountNewYear({now=()=>new Date(),onDateChange=()=>{}}={}) {
 const abort=new AbortController(), {signal}=abort;
 const wrapper=document.createElement('div');
 wrapper.innerHTML='<div id="holiday" hidden><canvas id="fireworks" aria-hidden="true"></canvas><div id="soon"></div><section id="newyear" hidden aria-label="Новогоднее послание"><button type="button" id="scroll-trigger" aria-label="Открыть тайное письмо"><span class="envelope-closed"><span class="envelope-back"></span><span class="envelope-inner"></span><span class="envelope-front"></span><span class="envelope-flap"></span><span class="wax-heart"><svg viewBox="0 0 64 58" aria-hidden="true"><defs><linearGradient id="waxTone" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#9b4053"/><stop offset=".45" stop-color="#64182e"/><stop offset="1" stop-color="#3b0d1b"/></linearGradient></defs><path d="M32 55C27 51 3 35 3 18 2 3 20-2 31 12 41-2 61 2 61 18c0 16-23 34-29 37Z" fill="url(#waxTone)" stroke="#ae5967" stroke-width=".8"/><path d="M32 47C27 43 12 31 12 20c0-9 12-13 20-3 8-10 20-6 20 3 0 11-15 23-20 27Z" fill="#64192f" stroke="#a34256" stroke-width="1.25"/><path d="M10 15C13 8 21 5 27 12" fill="none" stroke="#e6919b" stroke-opacity=".46" stroke-linecap="round" stroke-width="1.5"/></svg></span></span></button><div id="letter" inert><div class="paper"><button id="close-scroll" aria-label="Закрыть письмо">×</button><div class="paper-date">1 января 2027 год</div><div class="ink-scroll" id="ink-scroll"><div class="ink" id="ink"></div></div><button id="skip-ink" hidden>Показать весь текст</button><div id="letter-credit" hidden></div></div></div></section></div>';
 const holiday=wrapper.firstElementChild;
 document.body.append(holiday);
 const $=id=>holiday.querySelector('#'+id);
 let day=null,active=false,destroyed=false;
 document.body.classList.add('mode-envelope');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const janRecord={text:"Любимая, поздравляю тебя с наступившим\n\nНовым Годом!\n2026 год был безумно тяжелым, местами острым,\nсложным, а порой и вовсе похожим на игру на выживание.\nНо в мой день рождения он подарил мне встречу,\n\nза которую я никогда не перестану благодарить судьбу.\n\nЯ готова прожить этот год со всеми его испытаниями еще раз,\nесли буду знать, что в конечном счете каждая из дорог\nприведет меня к тебе…\nВ 2026-м мне так и не удалось сказать тебе этого лично.\nИ, пожалуй, одно из моих самых заветных желаний\n\nна 2027 год это оказаться рядом с тобой,\n\nпосмотреть в твои прелестные голубые глаза\n\nи произнести вслух то, что сегодня я доверяю этому письму...\n\nя тебя люблю.",sources:[]};const inkText=janRecord.text;
let penFrame=0;
function showSoon(){
 $('soon').innerHTML='<div class="soon-ink"><svg viewBox="0 0 320 90" aria-label="soon..."><text x="18" y="82">soon...</text></svg></div>';
 const svg=$('soon').querySelector('svg');
 if(reduced.matches)return;
 svg.style.visibility='hidden';
 document.fonts.load('150px "Great Vibes"','soon...').then(()=>{
  if(!svg.isConnected)return;
  // Rasterize the actual font once. Each pixel is deposited at most once.
  const sheet=document.createElement('canvas');
  sheet.width=640;sheet.height=180;
  sheet.style.cssText='position:absolute;inset:0;width:100%;height:auto';
  sheet.setAttribute('aria-hidden','true');
  const out=sheet.getContext('2d');
  out.font='300px "Great Vibes"';out.fillStyle='#f4a8c5';
  out.fillText('soon...',36,164);
  const glyph=out.getImageData(0,0,640,180);
  const written=out.createImageData(640,180);
  out.clearRect(0,0,640,180);
  svg.parentNode.append(sheet);
  function deposit(x,y,r){
   const left=Math.max(0,Math.floor(x-r)),right=Math.min(640,Math.ceil(x+r));
   const top=Math.max(0,Math.floor(y-r)),bottom=Math.min(180,Math.ceil(y+r));
   for(let j=top;j<bottom;j++)for(let i=left;i<right;i++){
    if((i+.5-x)**2+(j+.5-y)**2>r*r)continue;
    const k=4*(j*640+i);
    if(!glyph.data[k+3])continue;
    written.data.set(glyph.data.subarray(k,k+4),k);
    glyph.data[k+3]=0;
   }
   out.putImageData(written,0,0,left,top,right-left,bottom-top);
  }
  const oval=x=>`M${x+35} 32 C${x+21} 19 ${x-4} 77 ${x+10} 81 C${x+26} 87 ${x+50} 28 ${x+33} 31 M${x+31} 51 Q${x+35} 83 ${x+54} 58`;
  const strokes=[
   [144,780,'M45 26 Q50 23 54 25 C44 19 39 34 46 49 C58 75 29 92 20 76 Q22 55 27 72 Q41 96 66 57'],
   [780,1550,oval(65)],
   [1550,2260,oval(116)],
   [2260,3000,'M187 32 Q177 46 159 82 Q185 42 207 36 C198 54 177 89 202 80 Q211 76 219 54']
  ];
  const marks=[];
  for(const [start,end,curve] of strokes){
   const path=document.createElementNS(svg.namespaceURI,'path');
   path.setAttribute('d',curve);
   const len=path.getTotalLength();
   for(let i=0;i<=Math.ceil(len*2);i++){
    const u=i/Math.ceil(len*2),{x,y}=path.getPointAtLength(u*len);
    marks.push([start+(end-start)*u,x,y,10]);
   }
  }
  for(let i=0;i<3;i++)for(let j=1;j<=24;j++)
   marks.push([3000+i*220+j*10,227+i*30.7,77,8*j/24]);
  // Cover the fine entry stroke of the s as the pen climbs to its loop.
  for(let i=0;i<=90;i++)marks.push([i*1.6,22+i*.25,66-i*.44,3]);
  marks.sort((a,b)=>a[0]-b[0]);
  const start=performance.now();
  let index=0;
  function write(ms){
   const elapsed=ms-start;
   while(index<marks.length&&marks[index][0]<=elapsed){
    const [,x,y,r]=marks[index++];
    deposit(2*x,2*y,2*r);
   }
   if(elapsed>=3830||reduced.matches){
    sheet.remove();svg.style.visibility='';return;
   }
   penFrame=requestAnimationFrame(write);
  }
  write(start);
 }).catch(()=>{svg.style.visibility=''});
}
let frame=0,particles=[],rockets=[],last=0,next=1.2,clock=0,W=0,H=0,dpr=1;
const canvas=$('fireworks'),ctx=canvas.getContext('2d');
const palette=['#ffdbab','#fff2db','#ee9abb','#f4bdcc','#ffd074','#d5d9ff'];
function resize(){W=innerWidth;H=innerHeight;dpr=Math.min(1,Math.sqrt(1000000/(W*H)));canvas.width=Math.ceil(W*dpr);canvas.height=Math.ceil(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)}
function launch(){const a=winterVillageLayout(W,H);const side=Math.random()>.5?1:-1;const spread=Math.min(W*.33,a.width*.59);const x=W*.5+side*(opened&&W>800?Math.min(W*.39,390)+Math.random()*35:spread*.53+Math.random()*spread*.42);const targetY=Math.max(H*.51,a.y-Math.max(52,H*.12)-Math.random()*H*.06);const sx=W*.5+side*(a.width*.34);rockets.push({x:sx,y:a.y+12,oldX:sx,oldY:a.y+12,sx,sy:a.y+12,tx:x,ty:targetY,t:0,d:.7+Math.random()*.32,color:palette[Math.floor(Math.random()*palette.length)]})}
function burst(x,y,color){let radius=Math.min(W*.18,H*.15,120);let n=42+Math.floor(Math.random()*15),rotation=Math.random()*Math.PI*2;for(let i=0;i<n;i++){let a=rotation+i/n*Math.PI*2+(Math.random()-.5)*.11;let speed=radius*(i%4===0?.37+Math.random()*.32:.76+Math.random()*.24)*1.95;particles.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,color,life:1.2+Math.random()*.6,age:0,size:1+Math.random()*1.4,trail:[]})}}
function loop(ms){frame=requestAnimationFrame(loop);if(!active||document.hidden||reduced.matches)return;if(last&&ms-last<30)return;let dt=last?Math.min(.08,(ms-last)/1000):1/30;last=ms;clock+=dt;ctx.clearRect(0,0,W,H);const a=winterVillageLayout(W,H);if(clock>next){launch();next=clock+(day==='2026-12-30'?2.1:1.4)+Math.random()*.7;}ctx.save();ctx.globalCompositeOperation='lighter';
for(const r of rockets){r.t+=dt/r.d;let t=Math.min(1,r.t);r.oldX=r.x;r.oldY=r.y;r.x=r.sx+(r.tx-r.sx)*t;r.y=r.sy+(r.ty-r.sy)*(1-(1-t)*(1-t));ctx.strokeStyle=r.color;ctx.globalAlpha=.72;ctx.beginPath();ctx.moveTo(r.oldX,r.oldY+6);ctx.lineTo(r.x,r.y);ctx.lineWidth=1.2;ctx.stroke();ctx.fillStyle='#fff4d9';ctx.fillRect(r.x-1,r.y-1,2,2);if(r.t>=1)burst(r.tx,r.ty,r.color)}
rockets=rockets.filter(x=>x.t<1);
for(const p of particles){p.age+=dt;p.trail.unshift([p.x,p.y]);p.trail.length=Math.min(8,p.trail.length);p.vx*=Math.exp(-dt*1.28);p.vy=p.vy*Math.exp(-dt*1.28)+dt*36;p.x+=p.vx*dt;p.y+=p.vy*dt;const alpha=Math.max(0,1-p.age/p.life);ctx.globalAlpha=alpha*.86;ctx.strokeStyle=p.color;ctx.lineWidth=1.15;ctx.beginPath();ctx.moveTo(p.x,p.y);for(const q of p.trail)ctx.lineTo(q[0],q[1]);ctx.stroke();ctx.globalAlpha=alpha;ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.size*1.25,0,6.283);ctx.fill();if(Math.sin(p.age*25)>0&&alpha<.58){ctx.globalAlpha=alpha*.9;ctx.fillStyle='#ffffff';ctx.fillRect(p.x-.5,p.y-.5,1,1)}}particles=particles.filter(p=>p.age<p.life&&p.y<a.y+3);ctx.restore()}
let inkFrame=0,inkTimeout=0,opened=false,inkDone=false,lineNodes=[],unfoldHandler=null;
function clearInk(){cancelAnimationFrame(inkFrame);clearTimeout(inkTimeout);if(unfoldHandler){$('letter').removeEventListener('transitionend',unfoldHandler);unfoldHandler=null}$('ink').replaceChildren();$('letter-credit').hidden=true;lineNodes=[];inkDone=false}
function layoutInk(){
 const ink=$('ink'),measure=document.createElement('canvas').getContext('2d'),css=getComputedStyle(ink);
 measure.font=css.fontSize+' "Great Vibes"';const max=ink.clientWidth-12;
 const lines=[];
 for(const [group,para] of inkText.split('\n').entries()){
   const words=para.split(' ');let row='';
   for(let i=0;i<words.length;i++){
     let word=words[i];
     if(/^(?:[авикосу]|во|на|за|по|от|до|из|со|об|не)$/i.test(word)&&i<words.length-1)word+=' '+words[++i];
     const attempt=row?row+' '+word:word;
     if(row&&measure.measureText(attempt).width>max){lines.push({text:row,group});row=word}else row=attempt;
   }
   lines.push({text:row,group});
 }
 ink.replaceChildren();$('ink-scroll').scrollTop=0;
 lineNodes=lines.map(({text,group})=>{const e=document.createElement('span');e.className='ink-line'+(!text?' ink-gap':'');e.dataset.group=group;e.textContent=text;ink.append(e);return e});
 $('skip-ink').hidden=true
}
function finishInk(){cancelAnimationFrame(inkFrame);clearTimeout(inkTimeout);if(!lineNodes.length)layoutInk();for(const n of lineNodes){n.classList.add('finished');n.style.clipPath='none'}inkDone=true;$('skip-ink').hidden=true;const c=$('letter-credit');c.textContent=(janRecord.sources??[]).map(x=>x.credit).join(' · ');c.hidden=!c.textContent}
function animateInk(){if(!opened)return;if(!lineNodes.length)layoutInk();if(reduced.matches){finishInk();return}$('skip-ink').hidden=false;let start=performance.now(),durations=lineNodes.map(n=>n.textContent?Math.max(1500,n.textContent.length*145):650),total=durations.reduce((a,b)=>a+b+420,0),lastPaint=0;function tick(ms){if(!opened)return;if(ms-lastPaint<29){inkFrame=requestAnimationFrame(tick);return}lastPaint=ms;let time=ms-start,offset=0;for(let i=0;i<lineNodes.length;i++){let n=lineNodes[i],p=Math.max(0,Math.min(1,(time-offset)/durations[i]));if(p>0&&p<1){const paper=$('ink-scroll'),nr=n.getBoundingClientRect(),pr=paper.getBoundingClientRect();if(nr.bottom>pr.bottom-22)paper.scrollTop+=nr.bottom-pr.bottom+35;}if(p>=1){if(!n.classList.contains('finished')){n.classList.add('finished');n.style.clipPath='none'}}else if(p>0){n.style.clipPath='inset(-10px '+(100-p*100)+'% -12px -8px)'}offset+=durations[i]+420}if(time<total)inkFrame=requestAnimationFrame(tick);else finishInk()}inkFrame=requestAnimationFrame(tick)}
function openScroll(){if(opened||day!=='2027-01-01')return;opened=true;layoutInk();$('newyear').classList.add('open');$('letter').inert=false;$('scroll-trigger').disabled=true;$('close-scroll').focus({preventScroll:true});if(reduced.matches){finishInk();return}
let queued=false;const queue=()=>{if(queued||!opened)return;queued=true;clearTimeout(inkTimeout);if(unfoldHandler){$('letter').removeEventListener('transitionend',unfoldHandler);unfoldHandler=null}inkTimeout=setTimeout(animateInk,1800)};
unfoldHandler=e=>{if(e.target===$('letter')&&e.propertyName==='transform')queue()};$('letter').addEventListener('transitionend',unfoldHandler);inkTimeout=setTimeout(queue,1900)}
function closeScroll(){opened=false;$('newyear').classList.remove('open');$('letter').inert=true;$('scroll-trigger').disabled=false;clearInk();$('skip-ink').hidden=true}
$('scroll-trigger').onclick=openScroll;$('close-scroll').onclick=()=>{closeScroll();$('scroll-trigger').focus()};$('skip-ink').onclick=()=>{finishInk();$('ink-scroll').scrollTop=0};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&opened){closeScroll();$('scroll-trigger').focus()}},{signal});

function refresh() {
 if(destroyed)return;
 const key=localDateKey(now());if(key===day)return;
 day=key;onDateChange();closeScroll();
 const current=newYearMode(now()),jan=current==='letter';
 active=current!==null;
 document.body.classList.toggle('jan-combined',jan);
 holiday.hidden=!active;$('newyear').hidden=!jan;$('soon').hidden=current!=='soon';canvas.hidden=!active;
 cancelAnimationFrame(frame);frame=0;particles=[];rockets=[];clock=0;next=.9;last=0;
 cancelAnimationFrame(penFrame);
 if(current==='soon')showSoon();else $('soon').replaceChildren();
 if(active){resize();frame=requestAnimationFrame(loop)}
}
function onResize(){
 if(!active)return;
 resize();
 if(opened&&lineNodes.length){if(inkDone){layoutInk();finishInk()}else if(!$('skip-ink').hidden){layoutInk();finishInk()}}
}
window.addEventListener('resize',onResize,{signal});
window.addEventListener('focus',refresh,{signal});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){last=0;refresh()}},{signal});
const timer=setInterval(refresh,1000);
refresh();
return {refresh,destroy(){destroyed=true;clearInterval(timer);cancelAnimationFrame(frame);cancelAnimationFrame(penFrame);clearInk();abort.abort();holiday.remove();document.body.classList.remove('jan-combined','mode-envelope')}};
}
