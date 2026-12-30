import {order} from './pen-order.mjs'

let worker,idleTimer,serial=0
const waiting=new Map()
function schedule(ink,w,h,paths){
 if(typeof Worker==='undefined')return order(ink,w,h,paths)
 try{
  clearTimeout(idleTimer)
  if(!worker){
   worker=new Worker(new URL('./pen-worker.mjs',import.meta.url),{type:'module'})
   worker.onmessage=({data})=>{
    waiting.get(data.id)?.resolve(data)
    waiting.delete(data.id)
    if(!waiting.size)idleTimer=setTimeout(()=>{
     if(!waiting.size){worker?.terminate();worker=null}
    },15000)
   }
   worker.onerror=()=>{
    worker?.terminate();worker=null
    for(const job of waiting.values())job.fallback()
    waiting.clear()
   }
  }
  const id=++serial
  worker.postMessage({id,ink,w,h,paths})
  return new Promise(resolve=>waiting.set(id,{resolve,fallback:()=>resolve(order(ink,w,h,paths))}))
 }catch{return order(ink,w,h,paths)}
}

export async function penFrames(ctx,paths){
 const {width:w,height:h}=ctx.canvas
 const image=ctx.getImageData(0,0,w,h)
 const ink=new Uint32Array(image.data.buffer)
 const frame=ctx.createImageData(w,h)
 const pixels=new Uint32Array(frame.data.buffer)
 const {indices,times}=await schedule(ink,w,h,paths)
 ctx.clearRect(0,0,w,h)
 let cursor=0
 return time=>{
  let left=w,right=-1,top=h,bottom=-1
  while(cursor<times.length&&times[cursor]<=time){
   const i=indices[cursor++]
   const x=i%w,y=Math.floor(i/w)
   left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y)
   pixels[i]=ink[i]
  }
  if(right>=left)ctx.putImageData(frame,0,0,left,top,right-left+1,bottom-top+1)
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
