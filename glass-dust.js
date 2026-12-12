// One sample of the original glass per grain. The corresponding cell in
// the cutout mask is open only while that grain is away from the letter.
(() => {
  'use strict';
  const title = document.querySelector('.intro h1');
  const glass = title.querySelector('img');
  const canvas = title.querySelector('canvas');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const width = 576, height = 215;
  const ctx = canvas.getContext('2d');
  const mask = document.createElement('canvas');
  mask.width = width;
  mask.height = height;
  const paint = mask.getContext('2d', {willReadFrequently:true});
  const grains = [], moving = [], colours = [];
  const step = 1 / 120;
  let cuts, pending = 0, lastTime = 0, elapsed = 0;
  let pointer = null, held = false, inside = false, segments = [];
  let leftEdge, rightEdge, topEdge, bottomEdge;

  function prepare() {
    if (!glass.naturalWidth) return;
    title.classList.add('ready');
    if (reduce.matches || cuts || !ctx || !paint) return;
    paint.drawImage(glass, 0, 0, width, height);
    const pixels = paint.getImageData(0, 0, width, height).data;
    cuts = paint.createImageData(width, height);
    const bins = new Map();
    let seed = 8191;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let k = 3; k < pixels.length; k += 4) {
      if (pixels[k] < 20) continue;
      const x = (k >> 2) % width, y = Math.floor((k >> 2) / width);
      const colour = (pixels[k-3] >> 5) * 64 + (pixels[k-2] >> 5) * 8 + (pixels[k-1] >> 5);
      if (!bins.has(colour)) {
        const rgb = [pixels[k-3],pixels[k-2],pixels[k-1]];
        const bin = {ink:'rgb('+rgb.join(',')+')', list:[]};
        bins.set(colour,bin);
        colours.push(bin);
      }
      const seedX = random(), seedY = random();
      const u = x + seedX, v = y + seedY;
      // Correlated fracture lines loosen nearby clusters at different forces.
      const seam = Math.sin(.12*x + .08*y) * Math.cos(.18*y - .055*x);
      grains.push({
        u, v, x:u, y:v, vx:0, vy:0, k, bin:bins.get(colour),
        mass:.56 + random()*.96, size:.53 + random()*.98,
        slip:seedX*2-1, lift:seedY*2-1, fault:.72 + .29*seam + .32*random(),
        free:0, active:false
      });
    }
    resize();
  }

  function resize() {
    if (!cuts) return;
    // Fade only loose grains. The first clipping boundary can be the viewport,
    // the hero's overflow clip or the overscan canvas, depending on layout.
    const rect=title.getBoundingClientRect();
    const hero=title.closest('.intro');
    const clip=hero.getBoundingClientRect();
    const margin=parseFloat(getComputedStyle(hero).overflowClipMargin)||0;
    const sx=width/rect.width, sy=height/rect.height;
    leftEdge=Math.max(-width/4,(Math.max(0,clip.left-margin)-rect.left)*sx);
    rightEdge=Math.min(width*1.25,(Math.min(document.documentElement.clientWidth,clip.right+margin)-rect.left)*sx);
    topEdge=Math.max(-height/2,(clip.top-margin-rect.top)*sy);
    bottomEdge=Math.min(height*1.5,(clip.bottom+margin-rect.top)*sy);
    const scale = Math.min(2.4,canvas.clientWidth * Math.max(2,devicePixelRatio) / (width*1.5));
    canvas.width = Math.round(width*1.5*scale);
    canvas.height = Math.round(height*2*scale);
    ctx.setTransform(canvas.width/(width*1.5),0,0,canvas.height/(height*2),canvas.width/6,canvas.height/4);
    if (moving.length) draw();
  }

  // Sweep the entire path between events. Momentum is tangential to the
  // stroke, including on reversal. A stationary touch only loosens the glass.
  function brush(a,b) {
    const dx=b.x-a.x, dy=b.y-a.y;
    const length=Math.hypot(dx,dy);
    const dt=Math.max(.004,(b.time-a.time)/1000);
    const speed=1900*Math.tanh(length/dt/1900);
    const ux=length?dx/length:0, uy=length?dy/length:0;
    const fx=ux*speed, fy=uy*speed;
    const reach=54 + Math.min(28,speed*.022);
    const left=Math.min(a.x,b.x)-reach*1.65, right=Math.max(a.x,b.x)+reach*1.65;
    const top=Math.min(a.y,b.y)-reach, bottom=Math.max(a.y,b.y)+reach;
    for (const p of grains) {
      const overOrigin=p.u>=left && p.u<=right && p.v>=top && p.v<=bottom;
      if (!overOrigin && !p.active) continue;
      // Measure against both the source and the free grain so a return
      // stroke can catch dust already travelling across the word.
      let distance=Infinity;
      const passes=p.active?2:1;
      for (let j=0;j<passes;j++) {
        const x=(j?p.x:p.u)-a.x, y=(j?p.y:p.v)-a.y;
        const t=length?Math.max(0,Math.min(1,(x*dx+y*dy)/(length*length))):0;
        const rx=x-t*dx, ry=y-t*dy;
        distance=Math.min(distance,Math.abs(rx)*.58+Math.abs(ry+rx*.18));
      }
      const contact=1-distance/(reach*p.fault);
      if (contact<=0) continue;
      const fresh=!p.active;
      if (fresh) {
        p.active=true;
        moving.push(p);
        // Small curling eddies give slow hovers a drifting, splintered edge.
        p.vx=(p.slip*142+44*Math.sin(p.v*.14))*contact/p.mass;
        p.vy=(p.lift*134-88+43*Math.sin(p.u*.095))*contact/p.mass;
      }
      if (length>0) {
        const coupling=1-Math.exp(-(length*.072+(fresh?1:0))*contact/p.mass);
        const stream=.42+.43*p.fault+.16*p.slip;
        const cross=(p.lift*.24+.14*Math.sin(p.u*.077+p.v*.062))*speed;
        p.vx+=coupling*(fx*stream-uy*cross-p.vx);
        p.vy+=coupling*(fy*stream+ux*cross-p.vy);
      }
      p.free=Math.max(p.free,.11+contact*(.23+.11*p.slip+speed*.0001));
    }
  }

  // Fixed substeps keep air resistance, gravity and spring return independent
  // of the display refresh rate. No motion is computed for intact lettering.
  function simulate(dt) {
    for (let i=moving.length-1;i>=0;i--) {
      const p=moving[i];
      const dx=p.x-p.u, dy=p.y-p.v;
      p.free-=dt;
      let ax, ay;
      if (p.free>0) {
        const drag=4.1/p.mass;
        ax=-drag*p.vx;
        ay=210-drag*p.vy;
      } else {
        // The glass regains cohesion after a short flight.
        const omega=12/Math.sqrt(p.mass);
        const pull=omega*omega;
        const damping=1.76*omega;
        let ox=0,oy=0;
        if (inside && pointer) {
          const rx=p.u-pointer.x, ry=p.v-pointer.y;
          const strength=Math.max(0,1-(Math.abs(rx)*.58+Math.abs(ry+.18*rx))/(55*p.fault));
          ox=(38*p.slip+15*Math.sin(p.v*.13))*strength;
          oy=(38*p.lift-18+15*Math.cos(p.u*.11))*strength;
        }
        ax=(ox-dx)*pull-damping*p.vx;
        ay=(oy-dy)*pull-damping*p.vy;
        if (dx*dx+dy*dy<.018 && p.vx*p.vx+p.vy*p.vy<1 && !ox && !oy) {
          p.active=false;
          p.x=p.u; p.y=p.v; p.vx=p.vy=0;
          cuts.data[p.k]=0;
          moving[i]=moving[moving.length-1];
          moving.pop();
          continue;
        }
      }
      p.vx+=ax*dt; p.vy+=ay*dt;
      p.x+=p.vx*dt; p.y+=p.vy*dt;
    }
  }

  function draw() {
    for (const p of moving) {
      const dx=p.x-p.u,dy=p.y-p.v;
      const blend=Math.min(1,(dx*dx+dy*dy)*.11);
      cuts.data[p.k]=255*blend;
      if (blend>.05) p.bin.list.push(p);
    }
    paint.putImageData(cuts,0,0);
    ctx.clearRect(-width/4,-height/2,width*1.5,height*2);
    ctx.drawImage(glass,0,0,width,height);
    ctx.globalCompositeOperation='destination-out';
    ctx.drawImage(mask,0,0,width,height);
    ctx.globalCompositeOperation='source-over';
    for (const bin of colours) {
      if (!bin.list.length) continue;
      ctx.fillStyle=bin.ink;
      for (const p of bin.list) {
        const gap=Math.min(p.x-leftEdge,rightEdge-p.x,p.y-topEdge,bottomEdge-p.y);
        if (gap<=2) continue;
        const t=Math.min(1,(gap-2)/(58+16*p.slip));
        const s=p.size*cuts.data[p.k]/255*t*t*(3-2*t);
        ctx.fillRect(p.x-s*.5,p.y-s*.5,s,s);
      }
      bin.list.length=0;
    }
    title.classList.add('breaking');
  }

  function wake() {
    if (!pending && !reduce.matches && !document.hidden) pending=requestAnimationFrame(frame);
  }
  function frame(now) {
    pending=0;
    for (const [a,b] of segments) brush(a,b);
    segments=[];
    elapsed+=lastTime?Math.max(0,Math.min(.05,(now-lastTime)/1000)):1/60;
    lastTime=now;
    while (elapsed>=step) {simulate(step);elapsed-=step}
    if (!moving.length) {
      title.classList.remove('breaking');
      lastTime=0;
      return;
    }
    draw();
    if (!inside || moving.some(p=>p.free>0 || p.vx*p.vx+p.vy*p.vy>.13)) wake();
    else lastTime=0;
  }

  function trace(event) {
    if (!cuts || reduce.matches || !event.isPrimary) return;
    const box=title.getBoundingClientRect();
    const sample={x:(event.clientX-box.left)*width/box.width,
      y:(event.clientY-box.top)*height/box.height,time:event.timeStamp};
    const previous=pointer || sample;
    if (sample.time-previous.time>95 && pointer) previous.time=sample.time-48;
    // Keep turns in a fast brush stroke without processing every hardware sample.
    const tail=segments[segments.length-1];
    if (tail && segments.length>=2 && tail[1]===previous &&
        (previous.x-tail[0].x)*(sample.x-previous.x)+(previous.y-tail[0].y)*(sample.y-previous.y)>=0) {
      tail[1]=sample;
    } else segments.push([previous,sample]);
    pointer=sample;
    inside=true;
    wake();
  }
  function release() {inside=false;held=false;pointer=null;wake()}
  function reset() {
    cancelAnimationFrame(pending);
    pending=lastTime=elapsed=0;
    for (const p of moving) {
      cuts.data[p.k]=0;
      p.active=false;p.free=0;p.x=p.u;p.y=p.v;p.vx=p.vy=0;
    }
    pointer=null;inside=held=false;segments=[];moving.length=0;
    title.classList.remove('breaking');
  }
  title.addEventListener('pointerenter',trace);
  title.addEventListener('pointerdown',e=>{
    if (!e.isPrimary || reduce.matches) return;
    held=true;
    title.setPointerCapture(e.pointerId);
    trace(e);
  });
  title.addEventListener('pointermove',trace);
  title.addEventListener('pointerleave',()=>{if(!held)release()});
  for (const name of ['pointerup','pointercancel','lostpointercapture']) title.addEventListener(name,release);
  window.addEventListener('blur',release);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()});
  new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)reset()}).observe(title);
  new ResizeObserver(resize).observe(title);
  window.addEventListener('resize',resize);
  reduce.addEventListener('change',()=>{reset();prepare()});
  if (glass.complete) prepare();
  else glass.addEventListener('load',prepare,{once:true});
})();
