type Point = { x: number; y: number; px: number; py: number; life: number; speed: number };

export function createLacquer(canvas: HTMLCanvasElement, mask: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  const image = new Image(); image.src = "/images/dark-leopard-hq.png";
  let w = 1, h = 1, dpr = 1, frame = 0, trail: Point[] = [];
  function resize() {
    w = innerWidth; h = innerHeight; dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`; canvas.style.height = `${h}px`; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function coverImage() {
    const iw = image.naturalWidth || 736, ih = image.naturalHeight || 414, scale = Math.max(w / iw, h / ih);
    ctx.drawImage(image, (w - iw * scale) / 2, (h - ih * scale) / 2, iw * scale, ih * scale);
  }
  function move(e: PointerEvent) {
    const last = trail.at(-1), speed = last ? Math.min(42, Math.hypot(e.clientX - last.x, e.clientY - last.y)) : 0;
    trail.push({ x: e.clientX, y: e.clientY, px: last?.x ?? e.clientX, py: last?.y ?? e.clientY, life: 1, speed });
    if (trail.length > 34) trail.shift();
  }
  function draw() {
    frame = requestAnimationFrame(draw); if (document.hidden || !image.complete) return;
    ctx.clearRect(0, 0, w, h); ctx.fillStyle="#000"; ctx.fillRect(0,0,w,h); ctx.save(); ctx.globalAlpha = .29; coverImage(); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = "screen";
    for (const p of trail) {
      p.life -= .027; const dx = p.x-p.px, dy = p.y-p.py, length = Math.max(1, Math.hypot(dx,dy)), nx=-dy/length, ny=dx/length;
      const g=ctx.createLinearGradient(p.px+nx*20,p.py+ny*20,p.px-nx*20,p.py-ny*20);
      g.addColorStop(0,"rgba(255,132,194,0)"); g.addColorStop(.42,`rgba(255,176,216,${p.life*.12})`); g.addColorStop(.55,`rgba(238,241,247,${p.life*.22})`); g.addColorStop(1,"rgba(255,132,194,0)");
      ctx.strokeStyle=g; ctx.lineWidth=18+Math.min(16,p.speed*.35); ctx.lineCap="round"; ctx.beginPath(); ctx.moveTo(p.px,p.py); ctx.quadraticCurveTo((p.px+p.x)/2+nx*5,(p.py+p.y)/2+ny*5,p.x,p.y); ctx.stroke();
      if(p.speed>5&&Math.random()<.08){const r=.7+Math.random()*1.4;ctx.fillStyle=`rgba(255,245,251,${p.life*.85})`;ctx.shadowColor=Math.random()>.5?"#ff9bca":"#fff";ctx.shadowBlur=7;ctx.beginPath();ctx.arc(p.x+(Math.random()-.5)*38,p.y+(Math.random()-.5)*24,r,0,Math.PI*2);ctx.fill();}
    }
    ctx.restore(); trail=trail.filter(p=>p.life>0);
    ctx.save(); ctx.globalCompositeOperation="destination-in"; ctx.drawImage(mask,0,0,w,h); ctx.restore();
  }
  addEventListener("resize",resize,{passive:true}); mask.addEventListener("pointermove",move,{passive:true}); resize(); draw();
  return { destroy(){cancelAnimationFrame(frame);mask.removeEventListener("pointermove",move);removeEventListener("resize",resize);} };
}
