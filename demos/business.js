'use strict';
const enquiry=(subject,text)=>'mailto:rehannadaf@executiveboard.in?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(text);
if(mode==='agency'){
  choices('.services button',(i,b)=>{
    $('img').src='../assets/'+['desk','papers','city'][i]+'.webp';
    write('p',['Build a launch site, a hiring portal or a dashboard for your clients.','Route invoices for approval and prepare reminders for overdue accounts.','Give each advisor a clear role and keep the final call with a person.'][i]);
    $('.btn').href=enquiry('EB Development · '+b.textContent,'Hi Rehan, I’m interested in '+b.textContent.toLowerCase()+'. My project is ');
    if(!reduced.matches)$('img').animate([{clipPath:'inset(0 100% 0 0)',scale:1.1},{clipPath:'inset(0)',scale:1}],{duration:540});
  });
  const link=$('.btn');
  link.onpointermove=e=>{
    if(reduced.matches||e.pointerType!=='mouse')return;
    const r=link.getBoundingClientRect();
    link.style.transform='translate('+((e.clientX-r.left-r.width/2)*.13)+'px,'+((e.clientY-r.top-r.height/2)*.24)+'px)';
  };
  link.onpointerleave=()=>link.style.transform='';
}
if(mode==='company'){
  const sections=[
    [['Shriram V Reddy','Founder · Company direction, investors and partnerships.'],['Rehan Nadaf','Co-founder · Technology, product and client development.'],['Rohit Singampalli','Head of Sales & Operations · Plans, onboarding and trials.']],
    [['Traceable books','Correct an entry with a reversal so the original record stays visible.'],['Shared context','All four AI specialists work from the same business records.'],['Founder approval','The Crown combines their advice. The founder decides whether to act.']]
  ];
  choices('button',i=>{
    $('section').replaceChildren();
    sections[i].forEach(([title,text])=>{
      const a=add($('section'),'article','');
      add(a,'h3',title);add(a,'p',text);
    });reveal($('section'));
  });
}
if(mode==='plans'){
  let annual;
  function render(){
    const n=Number($('input').value);
    write('output',n);
    $('section').replaceChildren();
    ['Books','Operations','Board'].forEach((name,i)=>{
      const a=add($('section'),'article','','panel');
      add(a,'h3',name);
      add(a,'h2',money([250,500,750][i]*n*(annual?9.6:1)));
      add(a,'small','per '+(annual?'year':'month')+' for '+n+(n===1?' user':' users'));
      add(a,'p',['Double-entry ledger, invoices and expense posting.','Books plus goals, task assignments and document storage.','Operations plus the four executive agents and The Crown.'][i]);
      const l=add(a,'a','Ask about '+name+' ↗');
      l.href=enquiry('EB plan enquiry','Please share current options for '+n+' users. I tried the '+name+' concept.');
    });
  }
  choices('button',i=>{annual=i;render();reveal($('section'))});
  $('input').oninput=render;
}
if(mode==='booking'){
  let day,time;
  const now=new Date(),format=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'short',month:'short',day:'numeric'});
  for(let i=1;i<=4;i++)add($('#days'),'button',format.format(new Date(now.getTime()+i*86400000)));
  const reset=()=>write('[role=status]','');
  choices('#days button',(_,b)=>{day=b.textContent;reset()});
  choices('#days + div button',(_,b)=>{time=b.textContent;reset()});
  $('select').onchange=reset;
  $('.primary').onclick=()=>{write('[role=status]','Sample confirmation · '+$('select').value+' on '+day+' at '+time+' IST. No invitation was sent.');reveal($('[role=status]'))};
}
if(mode==='quote'){
  const prompts=[['What should we build?','Website','Automation','AI advisor'],['What’s the priority?','Win more enquiries','Save team time','Improve reporting'],['When do you need it?','Within a month','This quarter','Flexible']];
  let step=0;
  const picked=[0,0,0],back=$('.between button'),next=$('.primary'),link=$('.btn');
  function render(){
    const current=prompts[step],options=$('#options');
    write('#step',current?'Step '+(step+1)+' / 3':'Ready to review');
    write('h2',current?current[0]:'Your project brief');
    options.replaceChildren();back.disabled=!step;next.hidden=!current;link.hidden=!!current;
    if(current){
      current.slice(1).forEach(s=>add(options,'button',s));
      choices('#options button',i=>picked[step]=i,picked[step]);
    }else{
      const brief=prompts.map((p,i)=>p[picked[i]+1]);
      add(options,'p',brief.join(' · '));
      link.href=enquiry('EB project · '+brief[0],'Hi Rehan, here’s what we have in mind.\n\n'+brief.join('\n')+'\n\n');
    }
    reveal(options);
  }
  back.onclick=()=>{step--;render()};next.onclick=()=>{step++;render()};render();
}
