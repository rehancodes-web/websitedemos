'use strict';
const roles=[["CFO","Finance","Measures cash flow, costs and runway against posted entries.","How much cash stays available if the payment arrives next month?"],["CMO","Marketing","Looks for the customers most likely to benefit from an offer.","Which customer segment is already asking for this feature?"],["COO","Operations","Checks capacity, owners and deadlines against the proposed plan.","Who will handle onboarding if signups double?"],["CSO","Strategy","Weighs a decision against longer-term goals and competing priorities.","What would we have to put on hold to make this work?"]];
if(mode==='orbit'){
  const canvas=$('canvas'), ctx=canvas.getContext('2d');
  let angle=.42, focus=0, last, velocity=0, frame;
  function draw(){
    ctx.clearRect(0,0,1100,1100);
    ctx.save();ctx.translate(550,550);
    function point(a,t){
      const z=Math.cos(t)*Math.sin(a);
      return [450*Math.cos(t)*Math.cos(a),430*(.84*Math.sin(t)+z*.47),z];
    }
    for(let i=0;i<56;i++){
      ctx.beginPath();
      for(let j=0;j<=100;j++){
        const [x,y]=point(i<28?angle+i*Math.PI/14:j*.063,i<28?j*.063:i*.11);
        ctx.lineTo(x,y);
      }
      ctx.strokeStyle='#8affdb44';ctx.lineWidth=1.5;ctx.stroke();
    }
    const light=ctx.createRadialGradient(-55,-70,0,0,0,172);
    light.addColorStop(0,'#eaffae');light.addColorStop(.6,'#60f9be');light.addColorStop(1,'#0ea394');
    ctx.beginPath();ctx.arc(0,0,172,0,7);ctx.fillStyle=light;ctx.fill();
    ctx.textAlign='center';ctx.fillStyle='#0a201e';ctx.font='bold 46px Arial';ctx.fillText('The Crown',0,14);
    roles.forEach(([role],i)=>{
      const [x,y,z]=point(angle+i*Math.PI/2,0);
      ctx.save();ctx.translate(x,y);ctx.scale(1+z*.1,1+z*.1);
      ctx.fillStyle=i===focus?'#ceffad':'#12362e';ctx.strokeStyle='#a6ffda';ctx.beginPath();ctx.arc(0,0,83,0,7);ctx.fill();ctx.stroke();
      ctx.font='bold 40px Arial';ctx.fillStyle=i===focus?'#16372b':'white';ctx.fillText(role,0,13);ctx.restore();
    });
    ctx.restore();
  }
  const select=choices('.buttons button',i=>{
    focus=i;angle=.42-i*Math.PI/2;
    write('#brief',roles[i][1]+' · '+roles[i][3]);draw();
  });
  canvas.onpointerdown=e=>{cancelAnimationFrame(frame);last=e.clientX;velocity=0;canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{
    if(last==null)return;
    velocity=(e.clientX-last)*.012;angle+=velocity;last=e.clientX;draw();
  };
  canvas.onlostpointercapture=()=>{
    last=null;
    function coast(){angle+=velocity*=.92;draw();if(Math.abs(velocity)>.001)frame=requestAnimationFrame(coast)}
    if(!reduced.matches)coast();
  };
  canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();select(focus+(e.key==='ArrowLeft'?-1:1))}};
}
if(mode==='compare'){
  $('input').oninput=e=>{
    const v=e.target.value;
    $('.window').style.setProperty('--split',v+'%');
    e.target.setAttribute('aria-valuetext',v+'% ledger');
  };
}
if(mode==='portfolio'){
  const projects=[['board','EB platform','A product homepage for founders exploring ERP, financial reporting and AI advisors.'],['expenses','Expense review','A sample claim travels from submission to a human reviewer.'],['crown','The Crown','An interactive decision brief combines advice from the four executives.']];
  let index=0,x;
  function show(i){
    index=(i+3)%3;
    const [id,title,copy]=projects[index];
    write('#count','Executive Board Development');write('h2',title);write('p',copy);
    $('.btn').href='../#demo/'+id;$('img').src='../previews/'+id+'.jpg';reveal($('.slide'));
  }
  all('button').forEach((b,i)=>b.onclick=()=>show(index+(i?1:-1)));
  $('.slide').ontouchstart=e=>x=e.touches[0].clientX;
  $('.slide').ontouchend=e=>{const dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>50)show(index-Math.sign(dx))};
  show(0);
}
if(mode==='network'){
  choices('.nodes button',i=>{write('#brief',['Posted invoices and expenses supply the numbers for a review.','A measurable target gives the board a reason to recommend one option over another.','The Crown brings four recommendations together for the founder to review.','Finance, marketing, operations and strategy assess the same proposal.','After approval, give the next task an owner and a deadline.'][i]);reveal($('#brief'))},2);
  let zoom=100;
  all('.zoom button').forEach((b,i)=>b.onclick=()=>{
    zoom=i===1?100:Math.min(200,Math.max(100,zoom+(i===0?-25:25)));
    $('.diagram').style.width=zoom+'%';$('.diagram').style.height=zoom*.4+'svh';
    $('.map').scrollTo(($('.diagram').clientWidth-$('.map').clientWidth)/2,0);
  });
}
if(mode==='sound'){
  const ctx=$('canvas').getContext('2d'),active=[true,true,false,false];
  let audio,timer,frame,count=0;
  function paint(t=0){
    ctx.clearRect(0,0,1200,260);
    active.forEach((on,i)=>{
      if(!on)return;
      ctx.fillStyle=['#ffbc6e','#bca7fa','#e993d7','#7cf4bf'][i];
      for(let x=0;x<1200;x+=10){
        const y=130+Math.sin(x*.008*(i+1)+t*.003)*Math.sin(x*.00262)*110;
        ctx.fillRect(x,y-9,5,18);
      }
    });
    if(timer&&!reduced.matches)frame=requestAnimationFrame(paint);
  }
  all('.buttons button').forEach((b,i)=>{
    b.setAttribute('aria-pressed',active[i]);
    b.onclick=()=>{active[i]=!active[i];b.setAttribute('aria-pressed',active[i]);cancelAnimationFrame(frame);paint()};
  });
  function play(){
    const t=audio.currentTime;
    active.forEach((on,i)=>{
      if(!on)return;
      const o=audio.createOscillator(),g=audio.createGain();
      o.frequency.value=[110,[330,440,494,660,554,440,330,294][count%8],220,277][i];
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.055,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+(i===2?.1:.65));
      o.connect(g).connect(audio.destination);o.start();o.stop(t+.7);
    });count++;
  }
  $('.primary').onclick=()=>{
    if(timer){clearInterval(timer);timer=null;cancelAnimationFrame(frame);write('.primary','Play mix ▷');write('p','Mix paused.');return}
    audio??=new AudioContext();audio.resume();play();timer=setInterval(play,350);paint();write('.primary','Pause Ⅱ');write('p','Playing · Toggle any voice to change the mix.');
  };
  paint();
}
