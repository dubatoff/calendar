import {trace,penFrames} from './soon-pen.mjs'
import glyphs from './letter-strokes.json'
const cache=new Map()
async function prepare(n){
 const css=getComputedStyle(n),size=parseFloat(css.fontSize),scale=size/1000
 const c=document.createElement('canvas'),ctx=c.getContext('2d',{willReadFrequently:true})
 const probe=document.createElement('span')
 probe.style.cssText='display:inline-block;width:0;height:0;vertical-align:baseline'
 n.append(probe)
 const baseline=probe.offsetTop
 probe.remove()
 const w=n.offsetWidth+2*size,h=n.offsetHeight+2*size
 c.width=Math.ceil(w*2);c.height=Math.ceil(h*2)
 ctx.save()
 ctx.scale(2,2);ctx.translate(size,size+baseline)
 ctx.font=size+'px "Great Vibes"'

 const text=n.textContent
 ctx.fillStyle=css.color
 ctx.fillText(text,0,0)
 const paths=[]
 let prefix='',i=0
 for(const ch of text){
  prefix+=ch
  const x=ctx.measureText(prefix).width-ctx.measureText(ch).width
  paths.push(...trace(glyphs[ch]??[],2*(size+x),2*(size+baseline),scale*2,i,i+.96))
  i++
 }
 // penFrames clears and deposits ink in device pixels, not baseline coordinates.
 ctx.restore()
 const paint=await penFrames(ctx,paths)
 c.style.cssText='position:absolute;visibility:visible;pointer-events:none;left:-'+size+'px;top:-'+size+'px;width:'+w+'px;height:'+h+'px'

 return {paint,c,i}
}
export function prime(n){
 if(!n?.textContent||cache.has(n))return
 const item={}
 cache.set(n,item)
 return prepare(n).then(state=>{
  if(cache.get(n)===item)Object.assign(item,state)
 }).catch(()=>{item.failed=true})
}
export function draw(n,p){
 prime(n)
 const {paint,c,i,failed}=cache.get(n)
 if(failed){n.style.clipPath='none';return}
 if(!paint)return
 if(!c.parentNode){
  n.style.clipPath='none'
  n.style.visibility='hidden'
  n.append(c)
  let next=n.nextElementSibling
  while(next&&!next.textContent)next=next.nextElementSibling
  if(next)requestAnimationFrame(()=>{if(cache.has(n))prime(next)})
 }
 paint(p*i)
}
export function stop(n){
 for(const [line,{c}] of cache)if(!n||line===n){
 c?.remove();line.style.visibility='';cache.delete(line)
 }
}
