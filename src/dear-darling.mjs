import {createDailyMessageLookup,localDateKey} from './daily-message.mjs';
import {createSeasonLayer,pickSeason} from './seasons.mjs';
import {surface,clamp,spark,leopardTexture,referenceTexture,drawLacquer} from './texture.mjs';

export {pickSeason,createDailyMessageLookup};
const copyUrl=new URL('./messages.json',import.meta.url);
const artUrl=new URL('../reference/liquid-lacquer-mood.png',import.meta.url);
// The same pale, fine-point arrow used in the original hover clip.
const cursorArt='<svg xmlns="http://www.w3.org/2000/svg" width="17" height="19" viewBox="0 0 17 19" aria-hidden="true"><path d="M1 1L2.7 15l3.8-3.2 3.2 5.2 2.1-1.4-3.3-5.1 4.5-.4z" fill="#ffedf7" stroke="#382533" stroke-width="1.15" stroke-linejoin="round"/></svg>';
function make(tag,klass,text){
 const node=document.createElement(tag);node.className=klass;if(text)node.textContent=text;return node;
}
function loadImage(url){
 return new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>resolve(null);im.src=url;});
}
/**
 * Mount into one EMPTY scene container in the existing project.
 * This module does not publish, replace files, or depend on a backend.
 */
export async function mountDearDarling(root, opts={}){
 if(!(root instanceof HTMLElement)||root.childElementCount)throw Error('Use an empty Dear Darling scene container.');
 const fontReady=document.fonts?.load('italic 400 40px "Great Vibes"',opts.intro??"Потри меня, милая").catch(()=>null);
 const [source,photo]=await Promise.all([opts.calendar??fetch(copyUrl).then(r=>{if(!r.ok)throw Error('Calendar unavailable: '+r.status);return r.json();}),
  opts.theme==="procedural"?null:loadImage(opts.textureUrl??artUrl)]);
 const lookup=createDailyMessageLookup(source.messages);
 const now=opts.now??(()=>new Date());
 const festive=()=>Boolean(opts.newYearLayout&&dateKey>='2026-12-30'&&dateKey<='2027-01-01');
 const jan=()=>opts.newYearLayout&&dateKey==='2027-01-01';
 const introY=()=>jan()?.59:opts.introCenter??.48, letterY=()=>jan()?.62:opts.letterCenter??.53;
 const reducedMedia=matchMedia('(prefers-reduced-motion: reduce)');
 const scene=make('section','dd-scene');
 const sheet=make('canvas','dd-lacquer'), fx=make('canvas','dd-fx');
 for(const el of [sheet,fx])el.setAttribute('aria-hidden','true');
 const title=make('h1','dd-title',opts.title??'Dear Darling');
 const intro=make('button','dd-intro',opts.intro??'Потри меня, милая');if(opts.introCenter)intro.style.top=(opts.introCenter*100)+'%';
 intro.type='button';intro.setAttribute('aria-label','Открыть послание. Можно также стереть лак мышью или пальцем.');
 const reveal=make('article','dd-reveal');if(opts.letterCenter)reveal.style.top=(opts.letterCenter*100)+'%';reveal.hidden=true;reveal.inert=true;reveal.tabIndex=-1;
 const cursor=make('span','dd-pointer');cursor.hidden=true;cursor.setAttribute('aria-hidden','true');cursor.innerHTML=cursorArt;
 const announcement=make('span','dd-announcement');announcement.setAttribute('aria-live','polite');
 const writing=make('p','dd-writing');
 const credits=make('p','dd-credits');
 reveal.append(writing,credits);scene.append(reveal,sheet,fx,title,intro,cursor,announcement);root.append(scene);
 const sc=sheet.getContext('2d'),fc=fx.getContext('2d');
 const winterEpoch=performance.now();
 let lastQuietWinterPhase=-1,wasHover=false;
 const coverageImage=document.createElement('canvas');
 coverageImage.width=72;coverageImage.height=40;
 const coverageCtx=coverageImage.getContext('2d',{willReadFrequently:true});
 const [rimCanvas,rc]=surface(176,176);
 let readable=false,introInk=null,introReady=!fontReady;
 let dpr=1,w=0,h=0,base,mask,mc,layer,opened=false,opening=false,activeId=null,eventLast,moveLast,coverage=0,coverageDirty=false,rim=null,stars=[];
 let dateKey=null,override=null,record=null,frame=0,last=0,clock=0,starAt=-10,destroyed=false,staticDirty=true;
 let mouseButtonMask=0,mouseOrigin=null,mouseDragging=false,revealTimer=0,openingAt=0,finishMask=null;
 const pointer={x:-1e4,y:-1e4,vx:0,vy:0,energy:0,at:-10,patch:surface(192,192),active:false,mouse:false,trail:[]};
 const abort=new AbortController(),signal=abort.signal;
 function dateSetup(force=false){
  const d=now(),key=localDateKey(d);
  if(!force&&key===dateKey)return;
  const before=festive();dateKey=key;record=lookup(d);
  intro.style.top=jan()?'59%':opts.introCenter?(opts.introCenter*100)+'%':'';
  reveal.style.top=jan()?'62%':opts.letterCenter?(opts.letterCenter*100)+'%':'';
  pointer.holidayFast=festive();
  if(before!==festive())resize();
  intro.disabled=!record;intro.textContent=record?(opts.intro??'Потри меня, милая'):'На сегодня послания нет';
  clear();loadLetter();measureIntro();
 }
 function clear(){
  clearTimeout(revealTimer);revealTimer=0;finishMask=null;opened=false;opening=false;readable=false;reveal.hidden=true;reveal.inert=true;intro.hidden=false;announcement.textContent='';
  coverage=0;coverageDirty=false;rim=null;stars=[];releasePointer();eventLast=null;
  if(mc)mc.clearRect(0,0,w,h);
  initLayer();staticDirty=true;
  scene.dataset.open='false';scene.dataset.opening='false';
  delete scene.dataset.messageId;
 }
 function initLayer(){
  if(!w||!h)return;
  const currentDate=now(),currentKey=localDateKey(currentDate);
  const season=override??pickSeason(currentDate);
  layer=createSeasonLayer({
   width:w,height:h,season,seed:opts.seed??71026,reduced:reducedMedia.matches,
   holidayFast:festive(),villageMode:currentKey<'2026-12-17'?'none':currentKey<='2027-01-17'?'full':'house'
  });
  scene.dataset.season=season;
 }
 function resize(){
  const rect=scene.getBoundingClientRect();
  const nw=Math.round(rect.width),nh=Math.round(rect.height);
  if(!nw||!nh)return;
  const nd=festive()?Math.min(1.25,window.devicePixelRatio||1,Math.sqrt(1250000/(nw*nh))):Math.min(2,window.devicePixelRatio||1);
  if(nw===w&&nh===h&&nd===dpr)return;
  const prior=mask;
  releasePointer();moveLast=null;
  w=nw;h=nh;dpr=nd;
  const px=Math.ceil(w*dpr),py=Math.ceil(h*dpr);
  for(const [elem,c] of [[sheet,sc],[fx,fc]]){elem.width=px;elem.height=py;c.setTransform(dpr,0,0,dpr,0,0);}
  [mask,mc]=surface(px,py);mc.setTransform(dpr,0,0,dpr,0,0);
  base=photo?referenceTexture(photo,w,h,dpr):leopardTexture(w,h,dpr);
  if(prior)mc.drawImage(opening&&finishMask?finishMask:prior,0,0,w,h);
  if(opening)snapshotMask();
  if(opened)waxOpenMask(1);
  else if(prior)coverageDirty=true;
  rim=null;
  initLayer();measureIntro();staticDirty=true;
 }
 // Ease out the last film underneath the full, unmasked text. Keep the
 // user's strokes; never replace the canvas with a pre-cut hole.
 function waxOpenMask(amount){
  if(!mc||amount<=0)return;
  const x=w*.5, y=h*letterY();
  const rw=Math.min(w*.492,760),rh=Math.min(h*(letterY()>.55?.23:.45),letterY()>.55?220:400);
  const g=mc.createRadialGradient(0,0,.43,0,0,1.05);
  g.addColorStop(0,'#000');g.addColorStop(.74,'#000');g.addColorStop(1,'rgba(0,0,0,0)');
  mc.save();mc.globalAlpha=amount;mc.translate(x,y);mc.scale(rw,rh);
  mc.fillStyle=g;mc.fillRect(-1.06,-1.06,2.12,2.12);mc.restore();
 }
 function measureIntro(){
  const c=getComputedStyle(intro);
  introInk={font:[c.fontStyle,c.fontWeight,c.fontSize,c.fontFamily].join(' '),text:intro.textContent};
  staticDirty=true;
 }
 function paintIntro(c){
  if(!introReady||opened||!introInk?.text)return;
  c.save();
  c.globalAlpha=opening?.61:1-.92*clamp((coverage-.25)/.52,0,1);
  c.font=introInk.font;c.textAlign='center';c.textBaseline='middle';
  c.fillStyle='#ed9aba';c.shadowColor='#eb69a978';c.shadowBlur=10*dpr;
  c.fillText(introInk.text,w*.5,h*introY(),w*.91);c.restore();
 }
 function loadLetter(){
  writing.textContent=record?.text??'';
  credits.replaceChildren();
  for(const ref of record?.sources??[]){
   if(typeof ref.credit!=='string')continue;
   let url;try{url=new URL(ref.url);}catch{}
   if(url?.protocol==='https:'||url?.protocol==='http:'){
    const a=make('a','dd-credit',ref.credit);a.href=url.href;a.target='_blank';a.rel='noopener noreferrer';credits.append(a);
   }else credits.append(make('span','dd-credit',ref.credit));
  }
  credits.hidden=!credits.childNodes.length;
  reveal.hidden=!record;
 }
 function allowReading(){
  if(readable||!record)return;
  readable=true;reveal.inert=false;scene.dataset.messageId=String(record.id);
  announcement.textContent='Послание открыто.';
 }
 function showMessage(focus=false){
  if(opened||!record)return false;
  opened=true;opening=false;scene.dataset.open='true';scene.dataset.opening='false';
  allowReading();
  intro.hidden=true;waxOpenMask(1);finishMask=null;
  staticDirty=true;
  if(focus)reveal.focus({preventScroll:true});
  return true;
 }
 function snapshotMask(){
  if(!mask)return;
  const [canvas,c]=surface(mask.width,mask.height);c.drawImage(mask,0,0);finishMask=canvas;
 }
 function openMessage(focus=false){
  if(opened||opening||!record)return false;
  snapshotMask();opening=true;openingAt=performance.now();releasePointer();scene.dataset.opening='true';staticDirty=true;
  revealTimer=setTimeout(()=>{revealTimer=0;showMessage(focus);},reducedMedia.matches?20:680);
  return true;
 }
 function local(e){
  const r=scene.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};
 }
 const brush=()=>clamp(w*.064,24,52);
 function progressZone(){
  const r=writing.getBoundingClientRect(),s=scene.getBoundingClientRect();
  const left=clamp(r.left-s.left,0,w-1), top=clamp(r.top-s.top,0,h-1);
  return {left,top,width:clamp(r.width,1,w-left),height:clamp(r.height,1,h-top)};
 }
 function readCoverage(){
  coverageDirty=false;
  const z=progressZone(),sw=coverageImage.width,sh=coverageImage.height;
  coverageCtx.clearRect(0,0,sw,sh);
  coverageCtx.drawImage(mask,z.left*dpr,z.top*dpr,z.width*dpr,z.height*dpr,0,0,sw,sh);
  const pixels=coverageCtx.getImageData(0,0,sw,sh).data;
  let cleared=0;
  // Measure the actual brush alpha, not distance, elapsed time or the
  // number of pointermove events. Going back over a cleared pixel adds zero.
  for(let i=3;i<pixels.length;i+=4)if(pixels[i]>=224)cleared++;
  coverage=cleared/(sw*sh);
  // Accessibility only: the letter was already in place under the canvas.
  // Never open a popup or automatically wipe the rest after a mouse stroke.
  if(coverage>=.78)allowReading();
 }
 function stamp(a,b){
  if(!mc||opened||opening)return;
  const r=brush(),dist=Math.hypot(b.x-a.x,b.y-a.y),n=Math.max(1,Math.ceil(dist/(r*.17)));
  // A connected, opaque center remains immediately visible under the cursor.
  // Feather the edges without filling in the rest of the sheet.
  mc.save();mc.strokeStyle='#000';mc.lineWidth=r*1.50;mc.lineCap='round';
  if(dist>=.1){mc.beginPath();mc.moveTo(a.x,a.y);mc.lineTo(b.x,b.y);mc.stroke();}
  for(let j=0;j<=n;j++){
   const k=j/n,x=a.x+(b.x-a.x)*k,y=a.y+(b.y-a.y)*k;
   const g=mc.createRadialGradient(x,y,r*.74,x,y,r);
   g.addColorStop(0,'#000');g.addColorStop(.41,'rgba(0,0,0,.53)');g.addColorStop(1,'rgba(0,0,0,0)');
   mc.fillStyle=g;mc.fillRect(x-r,y-r,r*2,r*2);
  }
  mc.restore();
  if(dist>1)rim={x:b.x,y:b.y,t:clock,r,dx:(b.x-a.x)/dist,dy:(b.y-a.y)/dist};
  coverageDirty=true;staticDirty=true;
 }
 function releasePointer(){
  const id=activeId;
  activeId=null;eventLast=null;mouseButtonMask=0;mouseOrigin=null;mouseDragging=false;
  if(id!==null)try{if(scene.hasPointerCapture(id))scene.releasePointerCapture(id);}catch{}
 }
 function move(e){
  const b=local(e),at=performance.now()/1000;
  pointer.mouse=e.pointerType==='mouse';
  if(pointer.mouse){
   const onScene=b.x>=0&&b.x<w&&b.y>=0&&b.y<h;
   const overLink=Boolean(e.target.closest?.('a.dd-credit'));
   cursor.hidden=!onScene||overLink;
   scene.classList.toggle('dd-has-pointer',onScene&&!overLink);
   cursor.style.transform='translate3d('+(b.x-1)+'px,'+(b.y-1)+'px,0)';
  }else hideCursor();
  if(moveLast){
   const inv=1/Math.max(.011,at-moveLast.at);
   const vx=(b.x-moveLast.x)*inv,vy=(b.y-moveLast.y)*inv,d=Math.hypot(vx,vy);
   if(d>12){
    pointer.vx=clamp(vx,-2200,2200);pointer.vy=clamp(vy,-2200,2200);pointer.energy=clamp(.22+d/420,.22,1);pointer.at=clock;
    if(pointer.mouse&&!reducedMedia.matches){
     const t=pointer.trail.at(-1);
     if(!t||Math.hypot(b.x-t.x,b.y-t.y)>10||clock-t.t>.045){
      pointer.trail.push({x:b.x,y:b.y,t:clock,e:pointer.energy});
      if(pointer.trail.length>17)pointer.trail.shift();
     }
    }
    if(!reducedMedia.matches&&clock-starAt>.19&&d>105){stars.push({x:b.x+Math.sin(clock*20)*16,y:b.y+Math.cos(clock*23)*12,t:clock,s:3+(d>430?1:0)});starAt=clock;}
   }
  }
  pointer.x=b.x;pointer.y=b.y;moveLast={...b,at};
  if(activeId!==e.pointerId)return; // Hover never modifies the mask.
  if(pointer.mouse){
   if(!(e.buttons&mouseButtonMask)){releasePointer();return;}
   if(!mouseDragging){
    if(!mouseOrigin||Math.hypot(b.x-mouseOrigin.x,b.y-mouseOrigin.y)<5)return;
    mouseDragging=true;eventLast=mouseOrigin;
   }
  }
  e.preventDefault();stamp(eventLast??b,b);
  if(activeId===e.pointerId)eventLast=b;
 }
 function start(e){
  if(opened||opening||!record||activeId!==null||!e.isPrimary||e.target.closest?.('a.dd-credit'))return;
  const isMouse=e.pointerType==='mouse';
  if(isMouse&&e.button!==0&&e.button!==2)return; // Either left or right, never the wheel.
  if(e.pointerType==='pen'&&e.button!==0&&e.button!==2)return;
  e.preventDefault();const p=local(e);activeId=e.pointerId;eventLast=p;
  if(isMouse){mouseOrigin=p;mouseButtonMask=e.button===2?2:1;}
  try{scene.setPointerCapture(e.pointerId);}catch{}
  if(!isMouse)stamp(p,p);
 }
 function hideCursor(){cursor.hidden=true;scene.classList.remove('dd-has-pointer');}
 function stop(e){if(activeId===e.pointerId)releasePointer();}
 function listen(n,event,fn,more){n.addEventListener(event,fn,{signal,...more});}
 listen(scene,'pointerdown',start);
 listen(scene,'pointerenter',move);
 fontReady?.then(()=>{introReady=true;if(!destroyed)measureIntro();});
 listen(scene,'pointermove',move,{passive:false});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])listen(scene,type,stop);
 listen(scene,'pointerleave',()=>{moveLast=null;pointer.at=-10;hideCursor();});
 listen(window,'blur',()=>{releasePointer();moveLast=null;pointer.at=-10;hideCursor();});
 listen(scene,'contextmenu',e=>{if(!opened)e.preventDefault();});
 // Keyboard / assistive-technology activation does not require dragging.
 listen(intro,'click',e=>{if(e.detail===0)openMessage(true);});
 listen(document,'visibilitychange',()=>{if(!document.hidden){dateSetup();last=0;}});
 listen(window,'focus',()=>dateSetup());
 listen(reducedMedia,'change',()=>{initLayer();rim=null;stars=[];staticDirty=true;});
 const ro=new ResizeObserver(resize);ro.observe(scene);resize();dateSetup(true);
 const timer=setInterval(dateSetup,12000);
 function drawRim(t){
  if(opened||!rim)return;
  const age=t-rim.t;
  if(age>=.52){rim=null;return;}
  const radius=rim.r*1.54, size=rimCanvas.width, mid=size/2, k=mid/radius;
  const lx=rim.x-radius,ly=rim.y-radius;
  // Highlight the actual mask boundary, not a series of cursor-size arcs.
  // Shift toward the brush tip, subtract the original cut and tint the sliver.
  rc.setTransform(1,0,0,1,0,0);rc.clearRect(0,0,size,size);
  rc.globalCompositeOperation='source-over';
  const dx=rim.dx*3.1,dy=rim.dy*3.1;
  rc.drawImage(mask,(-lx+dx)*k,(-ly+dy)*k,w*k,h*k);
  rc.globalCompositeOperation='destination-out';
  rc.drawImage(mask,-lx*k,-ly*k,w*k,h*k);
  rc.globalCompositeOperation='source-in';
  const shine=rc.createRadialGradient(mid,mid,mid*.58,mid,mid,mid);
  shine.addColorStop(0,'#ffb4d7');shine.addColorStop(.38,'rgba(239,144,191,.72)');
  shine.addColorStop(1,'rgba(208,107,153,0)');
  rc.fillStyle=shine;rc.fillRect(0,0,size,size);rc.globalCompositeOperation='source-over';
  fc.save();fc.globalAlpha=.78*(1-age/.52)**1.35;
  fc.shadowColor='#dd95b5';fc.shadowBlur=4;fc.drawImage(rimCanvas,lx,ly,2*radius,2*radius);fc.restore();
 }
 function loop(ms){
  if(destroyed)return;
  frame=requestAnimationFrame(loop);
  if(!w||!h||document.hidden||!base)return;
  if(festive()&&last&&ms-last<29)return;
  const dt=last?Math.min(festive()?.08:.046,(ms-last)/1000):festive()?1/30:1/60;last=ms;clock+=dt;
  const quiet=reducedMedia.matches;
  pointer.energy*=Math.exp(-dt*9.5);
  pointer.active=!quiet&&clock-pointer.at<.15&&Math.hypot(pointer.vx,pointer.vy)>24;
  if(coverageDirty&&!opening&&!opened)readCoverage();
  const winterElapsed=Math.max(0,(ms-winterEpoch)/1000);
  const isWinter=scene.dataset.season==='winter';
  const winterPhase=winterElapsed>=7?2:winterElapsed>=3?1:0;
  const quietWinterChanged=quiet&&isWinter&&winterPhase!==lastQuietWinterPhase;
  if(quiet&&!staticDirty&&!quietWinterChanged)return;
  if(opening&&finishMask&&!quiet){
   mc.clearRect(0,0,w,h);mc.drawImage(finishMask,0,0,w,h);
   const p=clamp((ms-openingAt-160)/475,0,1);
   waxOpenMask(p*p*(3-2*p));
  }
  pointer.trail=pointer.trail.filter(s=>clock-s.t<.57);
  const hover=!quiet&&!opened&&(pointer.trail.length>0||pointer.energy>.015);
  if(!festive()||staticDirty||opening||hover||wasHover)drawLacquer(sc,base,mask,w,h,pointer,dt,dpr,quiet||opened?0:1,clock,paintIntro);
  wasHover=hover;
  fc.clearRect(0,0,w,h);
  if(!quiet){
   layer?.update(dt,clock,pointer);layer?.draw(fc,clock,pointer,base,winterElapsed);
   drawRim(clock);
   stars=stars.filter(s=>clock-s.t<.40);
   for(const s of stars)spark(fc,s.x,s.y,s.s*(1-(clock-s.t)*.7),.76*(1-(clock-s.t)/.40));
  }
  if(quiet&&isWinter){
   // Respect reduced motion: same deadlines, no fade or repeated twinkle.
   layer?.draw(fc,clock,pointer,base,winterPhase===2?7.5:winterPhase===1?3.5:0);
   lastQuietWinterPhase=winterPhase;
  }
  staticDirty=false;
 }
 frame=requestAnimationFrame(loop);
 return {
  // For a local test preview only. Do not bind these to production query parameters.
  setPreviewSeason(season){if(season!==null&&!['winter','spring','summer','autumn'].includes(season))throw Error('Unknown season');override=season;initLayer();staticDirty=true;},
  refreshDate:()=>dateSetup(),
  diagnostics:()=>({date:dateKey,opened,opening,id:record?.id??null,coverage, ...layer?.stats()}),
  destroy(){if(destroyed)return;destroyed=true;clearTimeout(revealTimer);abort.abort();ro.disconnect();clearInterval(timer);cancelAnimationFrame(frame);scene.remove();}
 };
}
