// Cross-sections of a trefoil, transported along its tangent.
(() => {
  const canvas=document.querySelector('.art canvas'),ctx=canvas.getContext('2d');
  if(!ctx) return;
  const tau=Math.PI*2, cos=Math.cos,sin=Math.sin;
  const unit=v=>{const n=Math.hypot(...v);return v.map(x=>x/n)};
  const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
  const rings=[];
  for(let i=0;i<212;i++){
    const t=i*tau/212;
    const center=[sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-1.2*sin(3*t)];
    const tangent=unit([cos(t)+4*cos(2*t),-sin(t)+4*sin(2*t),-3.6*cos(3*t)]);
    const u=unit(cross(tangent,[0,0,1])),v=cross(tangent,u);
    const points=Array.from({length:50},(_,j)=>center.map((x,k)=>x+.76*(cos(j*tau/50)*u[k]+sin(j*tau/50)*v[k])));
    rings.push({center,points});
  }
  let angle=0,target=0,raf=0;
  function draw(){
    const w=canvas.clientWidth,h=canvas.clientHeight,s=Math.min(w/8.15,h/8.25);
    if(!w||!h)return;
    const d=Math.min(2,devicePixelRatio||1);
    canvas.width=w*d;canvas.height=h*d;ctx.scale(d,d);ctx.translate(w*.5,h*.51);
    const a=.38+angle,b=.41+angle*.38;
    function rotate([x,y,z]){
      const X=x*cos(a)+z*sin(a),Z=z*cos(a)-x*sin(a);
      const Y=y*cos(b)-Z*sin(b);
      return [(X*.91+Y*.41)*s,(Y*.91-X*.41)*s,Z*cos(b)+y*sin(b)];
    }
    const sorted=rings.map(r=>[rotate(r.center)[2],r]).sort((a,b)=>a[0]-b[0]);
    for(const [z,r] of sorted){
      ctx.beginPath();
      for(const point of r.points){const [x,y]=rotate(point);ctx.lineTo(x,y)}
      ctx.closePath();ctx.fillStyle='#fafaf8';ctx.fill();
      ctx.strokeStyle='hsl('+(15+z*2)+' 98% '+(46+z*4)+'%)';
      ctx.lineWidth=Math.max(.82,s*.028);ctx.stroke();
    }
  }
  function tick(){
    angle+=(target-angle)*.09;draw();
    raf=Math.abs(angle-target)>.002?requestAnimationFrame(tick):0;
  }
  function move(n){
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    target=n;if(!raf)raf=requestAnimationFrame(tick);
  }
  canvas.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')move((e.offsetX/canvas.clientWidth-.5)*1.6)});
  canvas.addEventListener('pointerleave',()=>move(0));
  new ResizeObserver(draw).observe(canvas);draw();
})();
