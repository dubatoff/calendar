// Dear Darling: original pixel drawings. No images, SVGs or external assets.
const W=134,H=87;
const C={ink:'#10291d',deep:'#163b25',pine:'#235334',fern:'#367044',moss:'#527841',
 steel:'#adbfdc',ice:'#d7e5fa',snow:'#f6f9ff',shadow:'#8da7cf',
 inkRed:'#35162b',dark:'#541b30',wine:'#782739',brick:'#9e333d',red:'#c64e4c',rose:'#a95459'};
function rand(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
}
function bitmap(){
 const canvas=document.createElement('canvas');
 canvas.width=W;canvas.height=H;
 return [canvas,canvas.getContext('2d')];
}
function rect(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h);}
function poly(c,col,coords){
 c.fillStyle=col;c.beginPath();c.moveTo(coords[0],coords[1]);
 for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);
 c.closePath();c.fill();
}
const branch=(c,cx,y,l,r,drop,seed)=>{
 const rnd=rand(seed);
 for(const dir of [-1,1]){
  const n=dir<0?l:r;
  for(let i=0;i<n;i++){
   const x=cx+dir*i,dist=i/n,step=dir>0?1:0;
   const top=y+Math.floor(drop*dist+(dir<0?1:-1)*dist)+(dist>.34?Math.floor(rnd()*3)-1:0);
   const length=Math.max(1,Math.floor((1-dist)*6)+1+(rnd()>.7?1:0));
   rect(c,C.ink,x,top+2+step,1,length+2);
   rect(c,dist>.65?C.deep:C.pine,x,top+1,1,length);
   if(i%3!==1&&length>2)rect(c,rnd()>.56?C.fern:C.moss,x,top+1,1,1+(i%4===0));
   if(dist>.17&&dist<.87&&i%11!==8){
    const snowY=top+(dist>.68?1:0);
    rect(c,C.steel,x,snowY+1,1,Math.max(1,Math.floor(length*.65)));
    rect(c,i%5===1?C.ice:C.snow,x,snowY,1,Math.max(1,Math.floor(length*.46)));
   }
   if(dist>.5&&i%4===2){rect(c,C.deep,x,top+length+1,1,2);rect(c,C.fern,x+dir,top+1,1,1);}
  }
 }
};
const bulbs=[
 [29,14,0],[34,23,1],[22,27,2],[36,32,2],[27,38,0],[16,42,1],[41,43,0],
 [30,47,2],[18,51,0],[37,53,1],[47,55,2],[12,59,2],[26,61,1],[40,64,0],
 [50,67,0],[7,72,1],[19,70,2],[32,75,0],[43,77,2],[53,77,1],[13,79,0],[23,81,1]
];
const windows=[
 {x:66,y:44,w:8,h:13,f:2,arch:true}, // side gable
 {x:105,y:32,w:9,h:11,f:2,arch:true}, // tall right gable
 {x:112,y:48,w:11,h:10,f:2,arch:false}, // recessed upper bay
 {x:64,y:73,w:7,h:11,f:1,arch:false},
 {x:82,y:63,w:10,h:14,f:1,arch:true},
 {x:97,y:62,w:8,h:13,f:1,arch:true}
];
const lightColors=[['#6d4b28','#ffc04d','#fff6c1'],['#62252a','#f94d4f','#ffc1b4'],['#263856','#71a4ff','#dcf2ff']];
function tree(c){
 rect(c,'#382822',28,5,4,82);rect(c,'#68523b',30,65,2,22);
 poly(c,C.ink,[29,1,31,5,34,11,34,20,40,30,40,36,47,45,47,52,54,60,55,70,60,80,40,83,30,85,12,83,2,81,12,69,11,65,17,56,17,51,14,53,23,39,19,40,25,30,24,23,21,24,26,15,27,6]);
 for(const [x,y,l,r,d,k] of [[30,73,28,30,6,18],[29,65,25,29,7,57],[31,57,23,24,8,66],[28,50,21,24,7,11],[30,43,19,20,6,32],[30,35,17,18,6,42],[29,27,13,16,6,43],[30,21,11,12,5,58],[29,15,8,10,5,61],[30,9,5,6,4,48]])branch(c,x,y,l,r,d,k);
 // Uneven snow pillows on individual branches, over the finer needles.
 for(const [x,y,w,flip] of [[22,15,7,0],[32,24,8,1],[19,32,12,0],[33,39,11,1],[13,48,13,0],[38,54,10,1],[10,64,15,0],[30,67,13,1],[42,72,11,1],[8,77,13,0]]){
  c.save();
  c.translate(flip?x+w:x,y); if(flip)c.scale(-1,1);
  poly(c,C.steel,[0,4,3,2,5,1,w-2,0,w,2,w-1,4,w-4,5,3,6,0,6]);
  poly(c,C.ice,[0,4,3,2,7,1,w-2,0,w,2,w-4,4,4,5,1,5]);
  poly(c,C.snow,[2,4,4,2,7,1,w-2,0,w-2,2,w-5,3,5,4]);
  c.restore();
 }
 rect(c,C.fern,29,2,2,6);rect(c,C.ice,28,8,3,2);
 for(const [x,y,col] of bulbs)rect(c,lightColors[col][0],x,y,1,1);
}
function wallDetail(c,col,segments){for(const [x,y,w] of segments)rect(c,col,x,y,w,1);}
function windowFrame(c,o){
 const {x,y,w,h,arch}=o;
 if(arch){
  poly(c,C.shadow,[x-2,y+2,x+1,y-2,x+w-2,y-2,x+w+2,y+2,x+w+2,y+h+1,x-2,y+h+1]);
  poly(c,'#9b8d9f',[x-1,y+2,x+2,y-1,x+w-2,y-1,x+w+1,y+2,x+w+1,y+h,x-1,y+h]);
 }else rect(c,C.shadow,x-2,y-2,w+4,h+3);
 rect(c,'#3b2536',x,y,w,h);
 if(arch){rect(c,C.ice,x,y,w,1);rect(c,'#3b2536',x+2,y+1,w-4,2);}
 rect(c,'#251e30',x+1,y+3,w-2,h-4);
 rect(c,'#674d58',x+Math.floor(w/2),y+3,1,h-3);
 rect(c,C.ice,x-2,y+h,w+4,1);rect(c,C.steel,x-2,y+h+1,w+4,1);
}
function house(c){
 // Main body, left wing, tall red gable and central facade. Integer-grid shapes.
 poly(c,C.inkRed,[59,84,59,57,63,41,70,25,95,24,99,16,108,14,120,28,126,40,126,57,130,61,130,83,126,86,60,86]);
 poly(c,C.brick,[62,62,69,58,87,58,89,85,61,85]);
 poly(c,C.red,[62,70,84,70,92,82,87,86,62,86]);
 poly(c,C.wine,[97,41,110,24,125,43,125,72,102,77,94,58]);
 poly(c,C.dark,[119,44,125,44,125,72,130,70,130,85,122,85,118,78]);
 poly(c,C.wine,[73,69,74,55,86,39,98,52,106,65,103,84,73,84]);
 poly(c,C.brick,[76,63,86,45,98,56,103,74,100,84,75,84]);
 poly(c,C.wine,[61,53,64,40,70,34,81,50,81,60,65,62]);
 // Brick texture kept in a few coherent patches, not scattered noise.
 wallDetail(c,C.rose,[[67,54,3],[71,57,5],[64,78,4],[73,80,5],[81,75,5],[84,53,4],[87,49,3],[92,57,4],[110,27,3],[108,29,3],[118,45,4],[122,61,3]]);
 wallDetail(c,C.dark,[[65,69,4],[75,82,7],[79,60,5],[83,55,3],[88,51,4],[94,60,4],[102,28,4],[116,33,3],[122,60,2],[125,79,4],[122,82,5]]);
 // Main roof laid back in perspective, stacked snow shelves.
 poly(c,C.shadow,[65,42,77,30,89,27,94,14,110,12,106,19,99,27,95,40,88,44,79,55,69,57,62,55]);
 poly(c,C.steel,[65,41,77,31,87,31,94,15,110,12,103,21,96,24,93,35,85,43,77,52,67,54,63,51]);
 poly(c,C.snow,[64,40,69,41,78,30,87,29,90,25,90,21,94,15,106,15,109,12,113,12,111,15,103,17,98,22,96,24,96,28,91,36,87,38,81,44,77,51,70,55,62,56,61,54,68,51,70,47]);
 poly(c,C.ice,[72,45,83,35,90,33,86,41,83,42,76,51,68,52]);
 // Tall right gable and chimney.
 poly(c,C.dark,[95,36,99,29,110,15,125,34,129,42,120,41,110,26,101,39,96,41]);
 poly(c,C.steel,[108,14,111,12,126,30,128,36,131,39,130,42,126,42,121,34,117,30,110,20,107,21]);
 poly(c,C.snow,[99,25,109,12,112,12,117,19,120,22,123,28,127,33,130,38,128,39,125,36,124,33,119,29,118,25,114,21,110,16,105,22,101,29,98,30]);
 rect(c,C.dark,92,14,8,11);rect(c,C.brick,92,14,5,10);rect(c,C.rose,93,16,3,2);
 rect(c,C.ice,91,12,10,2);rect(c,C.snow,91,12,8,1);
 // Left dormer, projecting central gable and lower snowy lean-to.
 poly(c,C.brick,[63,52,64,39,69,35,77,46,74,58,68,59,64,57]);
 poly(c,C.snow,[61,48,62,43,66,34,70,33,75,39,77,44,76,46,73,44,69,37,65,43,64,49]);
 poly(c,C.wine,[74,61,78,52,86,42,90,43,99,53,106,64,101,66,87,51,78,63]);
 poly(c,C.ice,[72,59,78,51,84,42,87,40,90,41,94,47,99,52,105,59,111,62,112,65,105,65,101,61,96,56,91,51,87,45,84,48,80,55,75,61,71,62]);
 poly(c,C.snow,[72,59,76,54,81,47,85,41,88,40,91,43,94,48,99,53,104,59,111,62,109,64,104,62,100,58,96,54,90,49,87,44,84,48,80,55,76,59]);
 poly(c,C.shadow,[106,42,121,42,126,45,124,48,108,47,105,45]);
 poly(c,C.snow,[105,41,121,41,124,43,127,43,127,45,110,45,106,44]);
 for(const o of windows)windowFrame(c,o);
 // The porch is deliberately unlit; the lighter stripes are woodwork, not lamps.
 poly(c,C.inkRed,[104,83,103,76,111,67,123,68,129,75,129,85,126,87,104,87]);
 poly(c,C.brick,[104,76,111,67,121,67,126,75,126,86,104,86]);
 rect(c,C.inkRed,108,76,15,11);rect(c,'#271722',111,77,10,10);
 poly(c,C.steel,[101,75,111,65,120,65,130,73,131,76,126,76,120,70,114,68,106,77,101,77]);
 poly(c,C.snow,[101,74,110,64,119,63,122,65,130,72,131,74,128,74,120,67,113,67,106,75,101,76]);
 for(const x of [104,125]){rect(c,'#b56360',x,76,2,11);for(let y=77;y<87;y+=3)rect(c,'#f1bdab',x,y,2,1);}
 poly(c,C.snow,[57,68,64,65,67,62,74,61,77,62,73,66,68,67,63,71,58,71]);
 rect(c,C.steel,106,86,20,1);
}
function glowWindow(c,o,a){
 if(!a)return;
 const {x,y,w,h,arch}=o;
 c.globalAlpha=a;
 rect(c,'#d58c64',x,y+1,w,h-1);
 rect(c,'#ffb366',x+1,y+2,w-2,h-3);
 rect(c,'#ffdb8d',x+2,y+4,Math.max(2,w-4),h-6);
 rect(c,'#fff0b0',x+2,y+h-4,Math.max(2,w-5),2);
 rect(c,'#af675f',x+Math.floor(w/2),y+1,1,h-1);
 if(arch){rect(c,'#bc7972',x,y+1,1,2);rect(c,'#bc7972',x+w-1,y+1,1,2);}
 c.globalAlpha=1;
}
const ramp=(t,s)=>{const a=Math.max(0,Math.min(1,(t-s)/.42));return a*a*(3-2*a);};
export function winterVillageLights(elapsed){
 return {first:ramp(elapsed,3),second:ramp(elapsed,7),garland:ramp(elapsed,7)};
}
export function winterVillageLayout(width,height){
 const scale=Math.min(3.2,(width-24)/W,height*.255/H);
 const size=Math.max(0,scale);
 return {x:Math.round((width-W*size)/2),y:Math.round(height-6-H*size),width:W*size,height:H*size};
}
export function createWinterVillage({showTree=true}={}){
 const [base,b]=bitmap(),[sprite,d]=bitmap();
 if(showTree){tree(b);house(b);}
 else{b.save();b.translate(-30,0);house(b);b.restore();}
 // Quantize the path edges to the same grid as the hand-placed square details.
 const px=b.getImageData(0,0,W,H);
 for(let i=3;i<px.data.length;i+=4)px.data[i]=px.data[i]>=100?255:0;
 b.putImageData(px,0,0);
 return {
  draw(c,width,height,elapsed,reduced=false){
   const area=winterVillageLayout(width,height);
   if(area.width<1)return;
   const {first,second,garland}=winterVillageLights(elapsed);
   d.clearRect(0,0,W,H);d.drawImage(base,0,0);
   if(!showTree){d.save();d.translate(-30,0);}
   for(const o of windows)glowWindow(d,o,o.f===1?first:second);
   if(!showTree)d.restore();
   if(showTree&&garland>0)bulbs.forEach(([x,y,col],i)=>{
    const pulse=reduced?.83:.71+.25*Math.sin(elapsed*(1.55+i%5*.24)+i*2.39);
    const [,,core]=lightColors[col];
    d.globalAlpha=garland*pulse*.37;
    rect(d,lightColors[col][1],x-1,y,3,1);rect(d,lightColors[col][1],x,y-1,1,3);
    d.globalAlpha=garland*pulse;
    rect(d,lightColors[col][1],x,y,2,2);rect(d,core,x,y,1,1);
   });
   d.globalAlpha=1;
   c.save();c.imageSmoothingEnabled=false;
   c.drawImage(sprite,area.x,area.y,area.width,area.height);
   c.restore();
  }
 };
}
