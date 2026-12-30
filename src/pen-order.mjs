// Assign every ink pixel to its nearest Great Vibes pen segment, including
// hairlines and accents outside the measured stroke radius.
export function order(ink,w,h,paths){
 const events=[]
 const columns=Array.from({length:w},()=>[])
 for(const path of paths){
  for(let i=1;i<path.length;i++){
   const [x,y,t]=path[i-1],[u,v,end]=path[i]
   const dx=u-x,dy=v-y
   const segment={left:Math.min(x,u),right:Math.max(x,u),top:Math.min(y,v),bottom:Math.max(y,v),x,y,t,dx,dy,dt:end-t,len:dx*dx+dy*dy||1}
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
   const ex=Math.max(0,s.left-x-.5,x+.5-s.right),ey=Math.max(0,s.top-y-.5,y+.5-s.bottom)
   if(ex*ex+ey*ey>=best)continue
   const a=x+.5-s.x,b=y+.5-s.y
   const p=Math.max(0,Math.min(1,(a*s.dx+b*s.dy)/s.len))
   const d=(a-p*s.dx)**2+(b-p*s.dy)**2
   if(d<best){best=d;time=s.t+p*s.dt}
  }
  events.push({time,i})
 }
 events.sort((a,b)=>a.time-b.time)

 const indices=new Uint32Array(events.length),times=new Float64Array(events.length)
 for(let j=0;j<events.length;j++){
  indices[j]=events[j].i
  times[j]=events[j].time
 }
 return {indices,times}
}
