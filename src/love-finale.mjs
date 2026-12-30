let frame,canvas
export function cancelFinale(){
 cancelAnimationFrame(frame)
 canvas?.remove()
 canvas=null
}
export function finale(paper){
 if(canvas)return
 const w=innerWidth,h=innerHeight,m=Math.min(w,h)
 canvas=document.createElement('canvas')
 canvas.id='love-finale'
 canvas.setAttribute('aria-hidden','true')
 canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
 paper.before(canvas)
 const d=Math.min(devicePixelRatio,1,Math.sqrt(1100000/(w*h)))
 canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
 const c=canvas.getContext('2d')
 c.scale(d,d)
 const pink=['#ff3299','#ff6bb7','#ff94c9','#ffd7ef']
 const red=['#ff143d','#ff2856','#ff5366','#ff9791']
 const shots=[]
 function burst(x,y,r,delay,colors,count=64){
  const sparks=[]
  for(let i=0;i<count;i++){
   const angle=(i+Math.random()*.65)*2*Math.PI/count
   const speed=r*(i%4===0?.34:.76+.24*Math.random())
   sparks.push({x:speed*Math.cos(angle),y:speed*Math.sin(angle),life:1.55+Math.random()*1.25,phase:Math.random()*6.28,color:colors[i%4],size:.65+Math.random()*1.15})
  }
  shots.push({x:x*w,y:y*h,r,delay,sparks,colors})
 }
 const narrow=w<h
 const positions=narrow?[[.5,.04],[.04,.21],[.81,.96],[.82,.035],[.97,.56],[.23,.96],[.19,.04],[.025,.69]]:[[.14,.28],[.86,.52],[.48,.055],[.13,.77],[.89,.16],[.58,.95],[.09,.45],[.81,.81]]
 let index=0,next=0
 const start=performance.now()
 let last=-100
 function render(ms){
  const t=(ms-start)/1000
  if(!paper.classList.contains("open")){cancelFinale();return}
  frame=requestAnimationFrame(render)
  if(ms-last<27)return
  last=ms
  while(shots.length&&t-shots[0].delay>=2.8)shots.shift()
  if(t>=next){
   const [x,y]=positions[index%positions.length]
   burst(x,y,m*(index%4===0?.58:.34+Math.random()*.15),t,index%2?red:pink,index%4===0?94:64)
   index++
   next=t+.72+Math.random()*.21
  }
  c.clearRect(0,0,w,h)
  c.globalCompositeOperation='lighter'
  c.lineCap='round'
  for(const s of shots){
   const a=t-s.delay
   if(a<0||a>2.8)continue
   const radius=s.r*(.23+Math.min(.6,a))
   if(a<.82){
    const glow=c.createRadialGradient(s.x,s.y,0,s.x,s.y,radius)
    glow.addColorStop(0,s.colors[3]);glow.addColorStop(.21,s.colors[0]+'96');glow.addColorStop(1,s.colors[0]+'00')
    c.globalAlpha=Math.exp(-a*5);c.fillStyle=glow;c.fillRect(s.x-radius,s.y-radius,radius*2,radius*2)
   }
   for(const p of s.sparks){
    if(a>=p.life)continue
    const fade=Math.min(1,(p.life-a)*1.25)
    const twinkle=.74+.26*Math.cos(p.phase+a*26)
    c.strokeStyle=p.color
    c.lineWidth=p.size
    c.globalAlpha=fade*.72*twinkle
    c.beginPath()
    let x,y
    for(let i=0;i<=4;i++){
     const u=Math.max(0,a-(4-i)*(.048+.025*a)),travel=1-Math.exp(-2.6*u)
     x=s.x+p.x*travel;y=s.y+p.y*travel+m*.089*u*u
     if(i)c.lineTo(x,y);else c.moveTo(x,y)
    }
    c.stroke()
    c.globalAlpha=fade*twinkle
    c.fillStyle=s.colors[2]
    c.fillRect(x-p.size,y-p.size,2*p.size,2*p.size)
   }
  }
 }
 render(start)
}
