// Assign every ink pixel to its nearest Great Vibes pen segment, including
// hairlines and accents outside the measured stroke radius.
export function penFrames(ctx,paths){
 const {width:w,height:h}=ctx.canvas
 const image=ctx.getImageData(0,0,w,h)
 const ink=new Uint32Array(image.data.buffer)
 const frame=ctx.createImageData(w,h)
 const pixels=new Uint32Array(frame.data.buffer)
 const events=[]
 const columns=Array.from({length:w},()=>[])
 for(const path of paths){
  for(let i=1;i<path.length;i++){
   const [x,y,t]=path[i-1],[u,v,end]=path[i]
   const dx=u-x,dy=v-y
   const segment={x,y,t,dx,dy,dt:end-t,len:dx*dx+dy*dy||1}
   const margin=Math.ceil(h/4)
   for(let j=Math.max(0,Math.floor(Math.min(x,u))-margin);j<=Math.min(w-1,Math.ceil(Math.max(x,u))+margin);j++)
    columns[j].push(segment)
  }
 }
 for(let i=0;i<ink.length;i++){
  if(!ink[i])continue
  const x=i%w,y=Math.floor(i/w)
  let best=Infinity,time=0
  for(const s of columns[x]){
   const a=x+.5-s.x,b=y+.5-s.y
   const p=Math.max(0,Math.min(1,(a*s.dx+b*s.dy)/s.len))
   const d=(a-p*s.dx)**2+(b-p*s.dy)**2
   if(d<best){best=d;time=s.t+p*s.dt}
  }
  events.push({time,i})
 }
 events.sort((a,b)=>a.time-b.time)
 ctx.clearRect(0,0,w,h)
 let cursor=0
 return time=>{
  while(cursor<events.length&&events[cursor].time<=time){
   const i=events[cursor++].i
   pixels[i]=ink[i]
  }
  ctx.putImageData(frame,0,0)
 }
}

export function trace(strokes,x,y,scale,start,end){
 let length=0
 const paths=strokes.map(points=>points.map(([a,b],i)=>{
  if(i)length+=Math.hypot(a-points[i-1][0],b-points[i-1][1])
  return [x+a*scale,y+b*scale,length]
 }))
 for(const path of paths)for(const p of path)p[2]=start+(end-start)*p[2]/(length||1)
 return paths
}
