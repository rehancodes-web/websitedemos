// A signed-distance extrusion of the two Archivo lines. The cursor shifts the
// viewing angle, studio reflections and scan line independently of the page.
(()=>{
  const title=document.querySelector('h1'), canvas=title.querySelector('canvas');
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  function fallback(){
    const image=new Image();
    image.onload=()=>{title.classList.remove('lit');title.classList.add('still')};
    image.src='assets/glass.webp';
  }
  if(still.matches){fallback();return}
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:false,preserveDrawingBuffer:true});
  if(!gl){fallback();return}
  const program=gl.createProgram();
  function shader(type,source){
    const s=gl.createShader(type);
    gl.shaderSource(s,source);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program,s);gl.deleteShader(s);
  }
  shader(gl.VERTEX_SHADER,`#version 300 es
  out vec2 uv;
  void main(){
    vec2 p=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
    uv=vec2(p.x,1.-p.y);
    gl_Position=vec4(2.*p-1.,0.,1.);
  }`);
  shader(gl.FRAGMENT_SHADER,`#version 300 es
  precision highp float;
  in vec2 uv;
  out vec4 color;
  uniform vec2 view;
  uniform sampler2D mask;
  uniform float sweep;
  const vec2 size=vec2(2048.,763.);
  float field(vec2 p){return (texture(mask,p/size).r*255.-128.)*.5;}
  float gloss(float v,float center,float width){
    float a=(v-center)/width;return exp(-a*a);
  }
  void main(){
    vec2 p=uv*size;
    bool upper=p.y<386.;
    vec3 tint=upper?vec3(.078,.074,.071):vec3(.691,.172,.032);
    vec2 extrusion=vec2(5.,12.)+view*vec2(11.,7.);
    p+=view*vec2(12.,7.);
    float front=field(p);
    float rear=field(p-extrusion);
    float edge=max(front,rear);
    if(edge < -3.){color=vec4(0.);return;}
    float bevel=upper?22.:14.;
    float radius=clamp(1.-front/bevel,0.,1.);
    vec2 g=vec2(field(p+vec2(4,0))-field(p-vec2(4,0)),field(p+vec2(0,4))-field(p-vec2(0,4)));
    vec2 dir=-g/max(length(g),.1);
    vec3 n=normalize(vec3(dir*radius+vec2(.04*sin(p.x/82.),.075*sin(p.y/56.)),sqrt(max(.001,1.-radius*radius))));
    vec3 r=reflect(normalize(vec3(view*-.24,-1.)),n);
    float s=r.y+.19*r.x+.08*sin(p.x*.009);
    float stripe=gloss(s,-.54,.13)+.48*gloss(s,.54,.055)+.76*gloss(r.x+.27*r.y,.77,.14);
    float band=gloss(uv.x+uv.y*.145,sweep,.075);
    float rim=pow(1.-n.z,2.);
    vec3 body=tint*(.8+.27*(1.-s)+.06*sin(p.x*.026));
    body+=vec3(.12,.115,.11)*gloss(s,-.20,.13);
    body+=vec3(.9,.97,1.)*(stripe*.55+.45*rim+.12*band);
    body+=vec3(1.,.92,.81)*gloss(front,2.,1.55)*.43;
    body+=tint*(.38*gloss(front,bevel*.48,4.)+.14*band);
    body+=vec3(.95,.94,.92)*gloss(uv.x+uv.y*.145,sweep,.009)*.28;
    vec3 side=tint*(.5+.32*dir.x)+vec3(.18*gloss(rear,4.,2.));
    vec3 rgb=mix(side,body,smoothstep(-.7,1.3,front));
    float aa=max(.95,fwidth(edge)*.65);
    color=vec4(rgb,smoothstep(-aa,aa,edge));
  }`);
  gl.linkProgram(program);gl.useProgram(program);
  const view=gl.getUniformLocation(program,'view'),sweep=gl.getUniformLocation(program,'sweep');
  const img=new Image();
  img.onload=()=>{
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    for(const dir of [gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_S])gl.texParameteri(gl.TEXTURE_2D,dir,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
    let x=0,y=0,u=0,v=0,light=-.2,frame=0;
    const draw=()=>{
      frame=0;
      x+=(u-x)*.14;y+=(v-y)*.14;
      gl.uniform2f(view,x,y);gl.uniform1f(sweep,light);
      gl.drawArrays(gl.TRIANGLES,0,3);
      if(light<1.4&&!still.matches)light+=.018;
      if(!still.matches&&(Math.abs(u-x)+Math.abs(v-y)>.001||light<1.4))requestDraw();
    };
    function requestDraw(){if(!frame)frame=requestAnimationFrame(draw)}
    const resize=()=>{
      canvas.width=Math.min(2048,Math.round(canvas.clientWidth*Math.max(2,devicePixelRatio)));
      canvas.height=Math.round(canvas.width*763/2048);
      gl.viewport(0,0,canvas.width,canvas.height);requestDraw();
    };
    new ResizeObserver(resize).observe(canvas);
    resize();
    title.classList.add('lit');
    title.onpointermove=e=>{
      if(still.matches)return;
      const b=title.getBoundingClientRect();
      u=(e.clientX-b.left)/b.width*2-1;v=(e.clientY-b.top)/b.height*2-1;
      requestDraw();
    };
    title.onpointerenter=()=>{if(!still.matches){light=-.2;requestDraw()}};
    title.onpointerleave=()=>{u=v=0;requestDraw()};
    canvas.onwebglcontextlost=fallback;
  };
  img.onerror=fallback;
  img.src='assets/wordmark.png';
})();
