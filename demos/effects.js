'use strict';
// Each exhibit runs in its own frame. Draw only when input or physics changes.
function loop(draw){
  let frame=0,then=0;
  function tick(now){
    frame=0;
    const dt=Math.min((now-then)/1000,.033);then=now;
    if(draw(dt,now))request();
  }
  function request(){if(!frame)frame=requestAnimationFrame(tick)}
  return request;
}
function fitCanvas(canvas,resize){
  const ctx=canvas.getContext('2d');
  new ResizeObserver(()=>{
    const w=canvas.clientWidth,h=canvas.clientHeight,scale=Math.min(2,devicePixelRatio);
    if(!w||!h)return;
    canvas.width=w*scale;canvas.height=h*scale;
    ctx.setTransform(scale,0,0,scale,0,0);
    resize(w,h,ctx);
  }).observe(canvas);
}
const wrap=(n,m)=>((n%m)+m)%m;
if(mode==='spiral'){
  const steps=[
    ['Capture','Upload a receipt for ₹12,500. EB pairs the amount with the expense category.'],
    ['Check','This claim exceeds the sample ₹10,000 limit. A second reviewer needs to see it.'],
    ['Route','The manager checks the receipt and sends the expense to finance.'],
    ['Approve','A finance reviewer can approve the expense or return it with a question.'],
    ['Record','After approval, the expense and its balancing entry go into the company ledger.']
  ];
  const canvas=$('canvas');
  let w,h,c,pos=0,target=0,active=-1,start;
  const draw=loop(()=>{
    if(!c)return;
    const diff=target-pos;
    pos=reduced.matches||Math.abs(diff)<.001?target:pos+diff*.125;
    const i=wrap(Math.round(target),5);
    if(i!==active){
      active=i;write('h2',steps[i][0]);write('.step p',steps[i][1]);reveal($('.step h2'));
    }
    c.clearRect(0,0,w,h);
    const size=Math.min(w,h);
    c.save();c.translate(w/2,h/2);
    for(let k=0;k<96;k++){
      const a=wrap(k-pos*19.2,96)/96;
      const angle=14.5*a-1.9,r=size*(.047+.33*a*a);
      const width=size*(.05+.19*a*a),height=width*.61;
      c.save();c.rotate(angle);c.translate(r,0);c.rotate(.46);
      c.beginPath();c.roundRect(-width*.51,-height/2,width,height,width*.054);
      c.fillStyle=k%19===0?'#21241e':'hsl('+(12+12*a)+' 95% '+(42+14*a)+'%)';
      c.fill();c.lineWidth=Math.max(1,width*.011);c.strokeStyle='#f5f2e9';c.stroke();
      c.fillStyle='#fff';c.font='bold '+width*.16+'px Arial';c.fillText('EB',-width*.41,-height*.14);
      c.fillRect(-width*.41,height*.18,width*.6,width*.015);
      c.fillRect(-width*.41,height*.26,width*.48,width*.015);
      c.restore();
    }
    c.restore();return pos!==target;
  });
  fitCanvas(canvas,(x,y,ctx)=>{w=x;h=y;c=ctx;draw()});
  const move=n=>{target=Math.round(target)+n;draw()};
  all('button').forEach((b,i)=>b.onclick=()=>move(i?1:-1));
  let lastWheel=-Infinity;
  canvas.onwheel=e=>{
    if(e.ctrlKey)return;
    e.preventDefault();
    if(e.timeStamp-lastWheel>265){move(Math.sign(e.deltaY));lastWheel=e.timeStamp}
  };
  canvas.onpointerdown=e=>{start=[e.clientX,e.clientY,target];canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{
    if(!start)return;
    target=start[2]+(e.clientY-start[1]+e.clientX-start[0])/100;draw();
  };
  canvas.onlostpointercapture=()=>{start=null;move(0)};
}
if(mode==='hand'){
  const replies=[
    'CFO   Check how much runway remains after salary, benefits and hiring costs.',
    'CMO   Count the qualified leads that currently go without a follow-up.',
    'COO   Check whether the backlog comes from staffing or the handoff process.',
    'CSO   Compare the hire with the other ways we could retain our largest accounts.'
  ];
  const hand=$('.palm'),buttons=all('button');
  let selected=0;
  function point(i){
    const y=buttons[i].offsetTop+buttons[i].offsetHeight/2-hand.getBoundingClientRect().width*.18;
    hand.style.transform='translateY('+y+'px) rotate('+(1.5-i)*6+'deg)';
  }
  choices('button',i=>{
    selected=i;point(i);write('.answer',replies[i]);reveal($('.answer'));
    if(!reduced.matches)hand.animate([{translate:'0'},{translate:'-6% 0',scale:'.97 1.04'},{translate:'0'}],{duration:320});
  });
  buttons.forEach((b,i)=>{b.onpointerenter=b.onfocus=()=>point(i)});
  $('.choices').onpointerleave=()=>point(selected);
  new ResizeObserver(()=>point(selected)).observe($('.choices'));
}
if(mode==='infinite'){
  const projects=[['board','EB platform'],['careers','Careers'],['shop','Founder workbooks'],['journal','Founder Review'],['event','Open Boardroom'],['ledger','Finance'],['company','Leadership'],['cfo','Cash planning'],['stack','AI board'],['booking','Walkthrough'],['layers','Founder story'],['report','Monthly report']];
  const wall=$('.wall'),tiles=$('.tiles');
  let width,height,dx=0,dy=0,goalX=0,goalY=0,drag,block=false;
  const pool=Array.from({length:49},()=>{
    const b=add(tiles,'button','');b.tabIndex=-1;
    const img=add(b,'img','');img.alt='';img.draggable=false;
    b.onclick=()=>{if(!block)top.location.href=new URL('../#demo/'+b.dataset.id,location.href).href};
    return b;
  });
  function place(){
    const W=wall.clientWidth,H=wall.clientHeight;
    width=Math.max(195,W*.31,H*.26);height=width*.667;
    const cx=Math.round(-dx),cy=Math.round(-dy);
    let k=0;
    for(let row=cy-3;row<=cy+3;row++)for(let col=cx-3;col<=cx+3;col++){
      const x=(col+dx)*width+W*.5,y=(row+dy)*height+H*.5;
      const b=pool[k++],on=col===cx&&row===cy;
      b.hidden=x<-.5*width||x>W+width*.5||y<-.5*height||y>H+height*.5;
      if(b.hidden)continue;
      const [id,name]=projects[wrap(col+row*4,projects.length)];
      if(b.dataset.id!==id){
        b.dataset.id=id;b.firstChild.src='../previews/'+id+'.jpg';b.setAttribute('aria-label',name);
      }
      b.classList.toggle('selected',on);
      b.style.width=width-16+'px';b.style.height=height-16+'px';
      b.style.transform='translate3d('+(x-width*.5+8)+'px,'+(y-height*.5+8)+'px,0)';
      if(on&&$('#open').hash!=='#demo/'+id){$('#open').href='../#demo/'+id;write('#open','Open '+name+' ↗')}
    }
  }
  const draw=loop(()=>{
    const done=reduced.matches||Math.abs(goalX-dx)+Math.abs(goalY-dy)<.002;
    dx=done?goalX:dx+(goalX-dx)*.17;dy=done?goalY:dy+(goalY-dy)*.17;
    place();return !done;
  });
  new ResizeObserver(place).observe(wall);
  function step(x,y){goalX=Math.round(goalX)+x;goalY=Math.round(goalY)+y;draw()}
  all('.buttons button').forEach((b,i)=>b.onclick=()=>step(i?-1:1,0));
  wall.onkeydown=e=>{
    const delta={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
    if(delta){e.preventDefault();step(...delta)}
    if(e.key==='Enter'){e.preventDefault();$('#open').click()}
  };
  wall.onpointerdown=e=>{
    block=false;goalX=dx;goalY=dy;
    drag={x:e.clientX,y:e.clientY,dx,dy,vx:0,vy:0};
  };
  wall.onpointermove=e=>{
    if(!drag)return;
    const x=e.clientX-drag.x,y=e.clientY-drag.y;
    if(!block&&Math.hypot(x,y)<6)return;
    block=true;wall.setPointerCapture(e.pointerId);
    drag.vx=e.movementX;drag.vy=e.movementY;dx=goalX=drag.dx+x/width;dy=goalY=drag.dy+y/height;place();
  };
  wall.onpointerup=wall.onpointercancel=wall.onlostpointercapture=()=>{
    if(!drag)return;
    goalX=Math.round(dx+(reduced.matches?0:Math.max(-2,Math.min(2,drag.vx*9/width))));
    goalY=Math.round(dy+(reduced.matches?0:Math.max(-2,Math.min(2,drag.vy*9/height))));
    drag=null;draw();
  };
  wall.onpointerleave=()=>{if(!block)drag=null};
}
if(mode==='gravity'){
  const box=$('.field'),[gravity,reset,pause]=all('.buttons button');
  let W,H,fall=false,paused=reduced.matches;
  const balls=[
    ['Books','#ffc883','Posted debits and credits balance in the company ledger.'],
    ['Goals','#e3ffa2','Assign an owner, deadline and measurable outcome.'],
    ['CFO','#e9d5ff','Check expenses and cash runway with the finance advisor.'],
    ['Invoices','#fff8ef','Create a numbered invoice with taxes and line items.'],
    ['Tasks','#ffab92','Turn an approved decision into work for the team.'],
    ['CMO','#b0eded','Explore audience segments and plan a launch.'],
    ['Files','#f7ccec','Organise company documents alongside financial records.']
  ].map(([title,color,note],i)=>{
    const el=action(box,title,()=>write('.reading',title+' · '+note));
    el.style.setProperty('--ball',color);
    const b={el,i};
    el.onpointerdown=e=>{b.held=true;b.last=e.timeStamp;el.setPointerCapture(e.pointerId)};
    el.onpointermove=e=>{
      if(!b.held)return;
      const r=box.getBoundingClientRect(),dt=Math.max(e.timeStamp-b.last,10)/1000;
      b.last=e.timeStamp;
      const x=e.clientX-r.left,y=e.clientY-r.top;
      b.vx=Math.min(780,Math.max(-780,(x-b.x)/dt));b.vy=Math.min(780,Math.max(-780,(y-b.y)/dt));b.x=x;b.y=y;tick();
    };
    el.onlostpointercapture=()=>{b.held=false;tick()};
    return b;
  });
  function resetPositions(){
    W=box.clientWidth;H=box.clientHeight;
    balls.forEach((b,i)=>{
      b.r=Math.min(W/9,H/5,115)*[.96,.84,.78,1,.85,.76,.8][i];
      b.el.style.width=2*b.r+'px';
      b.x=W*((i%4+(i<4?.5:1))/4);b.y=H*(i<4?.27:.72);
      b.vx=Math.cos(i*2+performance.now()*.001)*94;b.vy=Math.sin(i*3+performance.now()*.001)*83;
    });tick();
  }
  const tick=loop(dt=>{
    if(!W)return;
    if(!paused){
      balls.forEach(b=>{
        if(b.held)return;
        b.x+=b.vx*dt;b.y+=b.vy*dt;if(fall)b.vy+=880*dt;
      });
      balls.forEach((a,i)=>balls.slice(i+1).forEach(b=>{
        const x=b.x-a.x,y=b.y-a.y,d=Math.hypot(x,y)||.01,gap=a.r+b.r-d;
        if(gap<=0)return;
        const nx=x/d,ny=y/d,impulse=Math.min(0,(b.vx-a.vx)*nx+(b.vy-a.vy)*ny);
        if(!a.held){a.x-=nx*gap*.5;a.y-=ny*gap*.5;a.vx+=impulse*nx;a.vy+=impulse*ny}
        if(!b.held){b.x+=nx*gap*.5;b.y+=ny*gap*.5;b.vx-=impulse*nx;b.vy-=impulse*ny}
      }));
    }
    balls.forEach(b=>{
      if(b.x<b.r||b.x>W-b.r)b.vx*=-1;
      if(b.y<b.r||b.y>H-b.r){b.vy*=fall?-.66:-1;if(fall)b.vx*=.94}
      b.x=Math.max(b.r,Math.min(W-b.r,b.x));b.y=Math.max(b.r,Math.min(H-b.r,b.y));
      b.el.style.transform='translate3d('+(b.x-b.r)+'px,'+(b.y-b.r)+'px,0)';
    });
    return !paused;
  });
  new ResizeObserver(resetPositions).observe(box);
  function buttonState(){pause.textContent=paused?'Resume':'Pause';gravity.textContent=fall?'Turn gravity off':'Turn gravity on';tick()}
  gravity.onclick=()=>{fall=!fall;if(!fall)balls.forEach((b,i)=>b.vy=-120-i*20);paused=false;buttonState()};
  reset.onclick=()=>{if(paused)balls.push(balls.shift());resetPositions()};
  pause.onclick=()=>{paused=!paused;buttonState()};
  buttonState();
}
if(mode==='dust'){
  const canvas=$('canvas'),mask=document.createElement('canvas');
  mask.width=800;mask.height=340;
  const pen=mask.getContext('2d',{willReadFrequently:true});
  const stars=Array.from({length:9800},()=>({x:0,y:0,z:Math.random()-.5,s:Math.random(),vx:0,vy:0}));
  let w,h,c,pointer,word='EB',angle=0,settle=0;
  const draw=loop((dt,time)=>{
    if(!w)return;
    c.clearRect(0,0,w,h);c.globalCompositeOperation='lighter';
    const turn=pointer?(pointer.x/w-.5)*.57:0;
    angle+=(turn-angle)*.065;
    const cos=Math.cos(angle),sin=Math.sin(angle);
    for(const p of stars){
      const z=p.z*.16,scale=1/(1+(z*cos-p.tx*sin)*.55);
      const x=w*.5+(p.tx*cos+z*sin)*scale*w,y=h*.397+p.ty*scale*w;
      if(reduced.matches){p.x=x;p.y=y}
      else{
        const dx=pointer?p.x-pointer.x:300,dy=pointer?p.y-pointer.y:300;
        const d2=dx*dx+dy*dy;
        if(d2<6400){p.vx+=dx*.08*(1-d2/6400);p.vy+=dy*.08*(1-d2/6400)}
        p.vx=(p.vx+(x-p.x)*.042)*.84;p.vy=(p.vy+(y-p.y)*.042)*.84;
        p.x+=p.vx;p.y+=p.vy;
      }
      const r=(.46+p.s*1.45)*Math.min(1.3,Math.max(.68,w/960));
      c.fillStyle=p.s>.83?'#ffd9ba':p.z>0?'#ff692b':'#ed330a';
      c.globalAlpha=.45+p.s*.48;c.fillRect(p.x,p.y,r,r);
      if(p.s>.9){c.globalAlpha=.045;c.fillRect(p.x-3,p.y-3,r+6,r+6)}
    }
    return !reduced.matches&&(!!pointer||--settle>0);
  });
  function form(){
    if(!w)return;
    pen.clearRect(0,0,800,340);
    pen.font='bold 315px Arial';pen.textBaseline='middle';pen.textAlign='center';pen.fillText(word,400,193,770);
    const alpha=pen.getImageData(0,0,800,340).data,points=[];
    for(let i=0;i<alpha.length;i+=4)if(alpha[i+3]>127)points.push(i/4);
    const size=Math.min(w*.98,h*1.14)/w;
    stars.forEach((p,i)=>{
      const j=points[Math.floor(Math.random()*points.length)];
      const jitter=i%8===0?.16:.007;
      p.tx=((j%800-400)/800+(Math.random()-.5)*jitter)*size;
      p.ty=((Math.floor(j/800)-170)/800+(Math.random()-.5)*jitter)*size;
      if(!p.x){p.x=(p.tx+.5)*w;p.y=h*.397+p.ty*w}
    });
    settle=95;draw();
  }
  fitCanvas(canvas,(x,y,ctx)=>{w=x;h=y;c=ctx;form()});
  choices('.buttons button',(i,b)=>{
    word=b.textContent;form();
    write('p',['Move through the cloud or choose an advisor.','Finance · Can our cash cover another hire?','Marketing · Who needs this product most?','Operations · Can the team handle more orders?','Strategy · Which market should we enter next?'][i]);
  });
  canvas.onpointermove=e=>{if(!reduced.matches){pointer={x:e.offsetX,y:e.offsetY};draw()}};
  canvas.onpointerleave=canvas.onpointerup=()=>{pointer=null;settle=90;draw()};
  $('#scatter').onclick=()=>{
    if(reduced.matches){form();return}
    stars.forEach(p=>{p.vx=(Math.random()-.5)*w*.3;p.vy=(Math.random()-.5)*h*.36});
    settle=95;draw();
  };
}
if(mode==='room'){
  const views=['Accounts show ₹38,000 overdue. That amount is still unavailable for payroll.','The CFO checks cash. The COO compares the cost of a pilot with a permanent hire.','The Crown suggests a four-week pilot. The founder reviews the proposal before anyone acts.'];
  let station=-1;
  function visit(i){
    station=i;write('p',views[i]||'Drag to look around, or select a station.');
    all('.buttons button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    if(window.visitRoom)window.visitRoom(i);
    else $('#scene').style.backgroundImage='url(../assets/'+(['papers','city','team'][i]||'boardroom')+'.webp)';
  }
  all('.buttons button').forEach((b,i)=>b.onclick=()=>visit(i));
  $('#reset').onclick=()=>visit(-1);
  const module=add(document.head,'script','');
  module.src='boardroom.js';module.onload=module.onerror=()=>visit(station);
}
