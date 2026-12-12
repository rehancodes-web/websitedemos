// Position a cloud of points inside the two-line Archivo distance field.
// Coordinates stay in wordmark units, including the margin for drifting dust.
(() => {
  const title = document.querySelector('h1');
  const canvas = title.querySelector('canvas');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const poster = new Image();
  poster.alt = '';
  poster.onload = () => {
    title.prepend(poster);
    title.classList.add('has-poster');
  };
  poster.src = 'assets/dust-title.webp';

  const W = 2248, H = 1019;
  function sample(mask) {
    const map = document.createElement('canvas');
    map.width = 2048;
    map.height = 763;
    const ctx = map.getContext('2d');
    ctx.drawImage(mask, 0, 0);
    const alpha = ctx.getImageData(0, 0, map.width, map.height).data;
    let seed = 2609;
    const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const points = [];
    for (let y = 0; y < 763; y += 3) {
      for (let x = 0; x < 2048; x += 3) {
        const u = x + rand() * 3, v = y + rand() * 3;
        const d = alpha[4 * ((v|0) * 2048 + (u|0))] - 128;
        if (!(d > 0)) continue;
        const edge = d < 20;
        const loose = rand() < (edge ? .32 : .085);
        const depth = rand() * 2 - 1;
        const radius = loose ? 3 + 95 * Math.pow(rand(), 2) : 0;
        points.push(u + 100, v + 128, depth, radius, rand(), rand(), rand(), rand());
      }
    }
    return new Float32Array(points);
  }

  function initialise(mask) {
    const gl = canvas.getContext('webgl2', {
      alpha:true, antialias:false, preserveDrawingBuffer:true, premultipliedAlpha:true
    });
    if (!gl) return;
    const program = gl.createProgram();
    function compile(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return false;
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
      return true;
    }
    if (!compile(gl.VERTEX_SHADER, `#version 300 es
      precision highp float;
      layout(location=0) in vec4 point;
      layout(location=1) in vec4 seed;
      uniform vec2 resolution;
      uniform vec3 cursor;
      uniform float t;
      uniform float build;
      out vec4 ink;
      void main() {
        bool orange = point.y > 510.;
        float z = point.z;
        vec2 p = point.xy;
        float a = seed.x * 6.2831853;
        vec2 dir = vec2(cos(a),sin(a));
        float loose = point.w / 98.;
        float wave = sin(t * 1.75 + p.x * .009 + p.y * .02 + z);
        float wind = sin(.014*p.x + .021*p.y + 2.*z);
        vec2 drift = vec2(.42 + .24*wave, -.62 + .33*wind);
        p += point.w * (drift + dir * .74);
        p += dir * (1.4 + 2.*seed.w) * wave;
        p += vec2(3.,1.7) * z;
        float gather = 1. - smoothstep(0.,1.,build * 1.65 - point.x / 4600. - seed.z * .13);
        p += gather * (dir * (45. + 220.*seed.w) + vec2(52.,-92.) * seed.z);
        // The cursor pushes the front and back layers by different amounts.
        vec2 delta = p - cursor.xy;
        float dist = length(delta);
        float force = cursor.z * (1. - smoothstep(5., 244., dist));
        vec2 radial = delta / max(1.,dist);
        vec2 tangent = vec2(-radial.y,radial.x);
        p += force * (radial * (74. + 65.*seed.z) + tangent * (z*52.+21.) + dir * 96.*seed.w);
        p += z * force * vec2(29., -35.);
        gl_Position = vec4((p/vec2(2248.,1019.)-.5)*vec2(2.,-2.),0.,1.);
        float scale = resolution.x/2248.;
        float r = (3.1 + 3.62 * seed.y + z * .66) * (1. - .30*loose);
        gl_PointSize = max(1.5,r * scale);
        float flash = pow(max(0., sin(2.65*t + a + wave*2.)), 14.) * seed.w;
        vec3 tone = orange ? mix(vec3(.43,.065,.012),vec3(.98,.27,.035),seed.z)
                           : mix(vec3(.008,.008,.008),vec3(.19,.18,.175),seed.z);
        vec3 glow = orange ? vec3(1.,.68,.23) : vec3(.73,.71,.68);
        tone = mix(tone,glow,flash*.56);
        float density = (1.-.60*loose) * (1.-.33*gather);
        ink = vec4(tone, density);
      }`)) return;
    if (!compile(gl.FRAGMENT_SHADER, `#version 300 es
      precision mediump float;
      in vec4 ink;
      out vec4 pixel;
      void main() {
        float falloff = 1. - smoothstep(.26,.5,length(gl_PointCoord-.5));
        float alpha = ink.a * falloff;
        pixel = vec4(ink.rgb*alpha,alpha);
      }`)) return;
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return;
    gl.useProgram(program);
    const points = sample(mask);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW);
    for (let i=0;i<2;i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,16*i);
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    const loc = name => gl.getUniformLocation(program,name);
    const time=loc('t'), cursor=loc('cursor'), build=loc('build'), size=loc('resolution');
    let x=0,y=0,tx=0,ty=0,force=0,pressed=0,frame=0,start=0,last=0,until=0;
    let visible=false;
    function active() {
      return visible && !document.hidden && !reduced.matches && !gl.isContextLost();
    }
    function wake() {
      if (!frame && active()) frame=requestAnimationFrame(render);
    }
    function render(now) {
      frame=0;
      if (!active()) return;
      if (!start) {start=now; until=now+4000}
      const dt=Math.min(50,now-last);
      last=now;
      x+=(tx-x)*(1-Math.exp(-dt/40));
      y+=(ty-y)*(1-Math.exp(-dt/40));
      force+=(pressed-force)*(1-Math.exp(-dt/(pressed>force?65:160)));
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(time,(now-start)*.001);
      gl.uniform1f(build,Math.min(1,(now-start)/1100));
      gl.uniform3f(cursor,x,y,force);
      gl.drawArrays(gl.POINTS,0,points.length/8);
      title.classList.add('lit');
      if (now<until || Math.abs(force-pressed)>.002) wake();
    }
    function resize() {
      const width=Math.min(W,Math.ceil(canvas.clientWidth*Math.max(2,devicePixelRatio)));
      if (!width) return;
      canvas.width=width;
      canvas.height=Math.round(width*H/W);
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.uniform2f(size,canvas.width,canvas.height);
      wake();
    }
    function move(e) {
      if (reduced.matches) return;
      const rect=canvas.getBoundingClientRect();
      tx=(e.clientX-rect.left)*W/rect.width;
      ty=(e.clientY-rect.top)*H/rect.height;
      if (!pressed) {x=tx;y=ty}
      pressed=e.buttons?1.28:1;
      until=performance.now()+1700;
      wake();
    }
    function leave() {
      pressed=0;
      until=performance.now()+1100;
      wake();
    }
    title.addEventListener('pointermove',move);
    title.addEventListener('pointerdown',e=>{
      move(e);
      force=Math.max(force,.75);
    });
    for (const name of ['pointerleave','pointercancel','pointerup']) title.addEventListener(name,leave);
    new ResizeObserver(resize).observe(canvas);
    new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if(!visible) force=pressed=0;
      wake();
    }).observe(title);
    reduced.addEventListener('change',()=>{
      title.classList.remove('lit');force=pressed=0;wake();
    });
    canvas.addEventListener('webglcontextlost',()=>title.classList.remove('lit'));
    document.addEventListener('visibilitychange',wake);
  }
  const mask=new Image();
  mask.onload=()=>initialise(mask);
  function load(){if(!reduced.matches && !mask.src) mask.src='assets/wordmark.png'}
  reduced.addEventListener('change',load);
  load();
})();
