import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const canvas=document.querySelector('#scene canvas');
const gl=canvas.getContext('webgl2',{antialias:true});
if(gl) buildRoom();
function buildRoom(){
  const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.1,90);
  scene.background=new T.Color(0xb9daf0);
  scene.fog=new T.Fog(0xd8e7ef,10,38);
  const light=new T.HemisphereLight(0xf3faff,0xffe3c9,1.8);
  scene.add(light);
  const sun=new T.DirectionalLight(0xfff5df,2.1);
  sun.position.set(-3,6,4);scene.add(sun);
  const materials=new Map(),box=new T.BoxGeometry();
  function material(color){
    if(typeof color!=='number')return color;
    if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.54}));
    return materials.get(color);
  }
  function part(geo,mat,x,y,z,parent=scene){
    const mesh=new T.Mesh(geo,material(mat));
    parent.add(mesh);mesh.position.set(x,y,z);return mesh;
  }
  function block(mat,x,y,z,w,h,d,parent=scene){
    const mesh=part(box,mat,x,y,z,parent);
    mesh.scale.set(w,h,d);return mesh;
  }
  function surface(w,h,paint){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    paint(c.getContext('2d'),w,h);
    const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
    texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
    return texture;
  }
  const dark=0x19222b,wood=0x925634,steel=0x53606a,cream=0xe7ded1;
  const glow=new T.MeshBasicMaterial({color:0xfff5ce});
  const skyline=surface(1024,1024,(c,w,h)=>{
    const sky=c.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#689bc1');sky.addColorStop(.58,'#fff0d1');sky.addColorStop(1,'#96abc3');
    c.fillStyle=sky;c.fillRect(0,0,w,h);
    let seed=32;
    const rand=()=>((seed=seed*48271%2147483647)/2147483647);
    for(let i=0;i<3;i++){
      for(let x=0;x<w;){
        const y=340+i*100+rand()*250,width=28+rand()*84;
        c.fillStyle=['#c5cbd0','#94a6b6','#61768b'][i];c.fillRect(x,y,width,h);
        c.fillStyle='#fff6dd55';c.fillRect(x,y,width*.18,h);
        for(let k=y+8;k<h;k+=13)c.fillRect(x+3,k,width-6,3);
        x+=width+rand()*12;
      }
    }
  });
  const windowMat=new T.MeshBasicMaterial({map:skyline,side:T.DoubleSide});
  block(0x999897,0,-.12,0,16,.2,24);
  block(cream,0,5,0,16,.12,24);
  block(0x384554,0,.006,0,10,.03,10);
  for(let side of [-1,1]){
    const view=part(new T.PlaneGeometry(21,10),windowMat,side*7,2.1,1);
    view.rotation.y=-side*Math.PI/2;
    for(let i=-6;i<12;i+=2)block(dark,side*6.9,2.45,i,.11,5,.09);
    block(dark,side*6.9,1.02,1,.08,.06,19);
    block(steel,side*6.9,.15,1,.2,.3,19);
    block(glow,side*4,4.91,0,.095,.04,20);
  }
  block(0x5b331f,0,2.46,-5.55,14,5,.25);
  for(let i=-39;i<=39;i++)block(wood,i*.176,2.46,-5.36,.116,5,.16);
  block(0x1a2732,0,2.5,-5.18,5.8,5,.22);
  const displays=[
    ['Accounts','₹38,000','Overdue invoice','#c9deda','#10352c'],
    ['Executive Board','EB','Monthly review','#182734','#ff935c'],
    ['Decision','4 weeks','Proposed pilot','#ffddba','#702908']
  ];
  displays.forEach(([title,value,label,bg,fg],i)=>{
    const tex=surface(960,560,(c,w,h)=>{
      c.fillStyle=bg;c.fillRect(0,0,w,h);
      c.fillStyle=fg;c.textAlign='center';c.font='bold 53px Arial';c.fillText(title,480,110);
      c.font='bold '+(i===1?220:155)+'px Arial';c.fillText(value,480,350);
      c.font='46px Arial';c.fillText(label,480,470);
      if(i===1){c.beginPath();c.ellipse(480,267,205,135,-.17,0,Math.PI*2);c.lineWidth=5;c.stroke()}
    });
    const x=(i-1)*4.25,w=i===1?4.28:2.94;
    block(dark,x,2.54,-5,w+.14,w*.583+.14,.14);
    part(new T.PlaneGeometry(w,w*.583),new T.MeshBasicMaterial({map:tex}),x,2.54,-4.92);
  });
  const shade=surface(128,128,c=>{
    const g=c.createRadialGradient(64,64,1,64,64,64);g.addColorStop(0,'#000b');g.addColorStop(1,'#0000');
    c.fillStyle=g;c.fillRect(0,0,128,128);
  });
  const shadow=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false});
  const mat=part(new T.PlaneGeometry(8.6,11),shadow,0,.033,0);mat.rotation.x=-Math.PI/2;
  const chairBack=new RoundedBoxGeometry(1.06,1.15,.22,3,.105);
  const cushion=new RoundedBoxGeometry(1.12,.28,1.02,3,.13);
  const chairMat=new T.MeshStandardMaterial({color:0x263339,roughness:.46});
  const wheel=new T.CylinderGeometry(.43,.47,.07,28);
  for(const side of [-1,1])for(let i=0;i<4;i++){
    const chair=new T.Group();scene.add(chair);chair.position.set(side*2.62,0,-2.75+i*1.88);
    chair.rotation.y=side*Math.PI/2;
    part(cushion,chairMat,0,.69,0,chair);
    part(chairBack,chairMat,0,1.31,.45,chair).rotation.x=.12;
    part(wheel,steel,0,.09,0,chair);block(steel,0,.4,0,.12,.6,.12,chair);
    for(const j of [-1,1]){
      block(steel,.555*j,.95,.18,.06,.44,.07,chair);
      block(dark,.555*j,1.17,.12,.115,.07,.66,chair);
    }
  }
  for(const z of [-2.5,2.5])block(dark,0,.6,z,2,1.12,.44);
  part(new RoundedBoxGeometry(3.88,.21,8.5,4,.10),wood,0,1.17,0);
  block(dark,0,1.28,0,.46,.026,7.8);
  for(const side of [-1,1])for(const z of [-2.72,-.88,.99,2.84]){
    const x=side*1.35;
    block(cream,x,1.301,z,.76,.036,.52);
    block(dark,x,1.33,z+.29,.34,.03,.025);
    part(new T.CylinderGeometry(.093,.085,.25,20),0xabc5c6,x-side*.46,1.41,z-.36);
  }
  for(const z of [-1.97,1.97]){
    for(const x of [-1,1])block(dark,x,4.56,z,.014,.9,.014);
    block(dark,0,4.10,z,3.3,.09,.17);
    block(glow,0,4.04,z,3.24,.04,.16);
  }
  const aim=new T.Vector3(),target=new T.Vector3(),eye=new T.Vector3();
  let raf=0,drag,station=-1;
  function render(){
    raf=0;
    const instant=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t=instant?1:.11;
    camera.position.lerp(eye,t);aim.lerp(target,t);camera.lookAt(aim);
    renderer.render(scene,camera);
    if(camera.position.distanceTo(eye)+aim.distanceTo(target)>.002)redraw();
  }
  function redraw(){if(!raf)raf=requestAnimationFrame(render)}
  window.visitRoom=i=>{
    station=i;
    const tall=camera.aspect<1.12;
    if(i===-1){eye.set(tall?.25:2.15,3.13,tall?9.8:7.75);target.set(0,1.74,-1)}
    else{eye.set((i-1)*3.25,2.6,tall?1.6:-.85);target.set((i-1)*4.25,2.53,-4.85)}
    redraw();
  };
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    camera.aspect=w/h;camera.fov=camera.aspect<1?67:48;camera.updateProjectionMatrix();
    renderer.setSize(w,h,false);window.visitRoom(station);
  }
  resize();camera.position.copy(eye);aim.copy(target);new ResizeObserver(resize).observe(canvas);
  canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,eye.x,eye.y];canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{
    if(!drag)return;
    eye.x=T.MathUtils.clamp(drag[2]+(e.clientX-drag[0])*12/canvas.clientWidth,-5.7,5.7);
    eye.y=T.MathUtils.clamp(drag[3]+(e.clientY-drag[1])*4/canvas.clientHeight,1.75,4.45);
    redraw();
  };
  canvas.onlostpointercapture=()=>drag=null;
  addEventListener('pagehide',()=>renderer.dispose(),{once:true});
}
