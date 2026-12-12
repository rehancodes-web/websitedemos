'use strict';
if(mode==='forum'){
  const topics=[
    ['Who reviews an AI recommendation?',8,'The founder reviews The Crown’s summary and chooses which actions to approve.'],
    ['How do you track overdue invoices?',19,'I assign the oldest unpaid invoice to one person as a task with a follow-up date.'],
    ['What happens when an entry is wrong?',12,'Reverse the original entry and post the correction so the history stays intact.']
  ].map(([title,n,text],index)=>({title,n,index,replies:[text],voted:false}));
  choices('.buttons button',i=>{
    $('section').replaceChildren();
    topics.sort((a,b)=>i?b.index-a.index:b.n-a.n).forEach(t=>{
      const row=add($('section'),'article','','item');
      const vote=action(row,'',()=>{t.voted=!t.voted;t.n+=t.voted?1:-1;update()});
      function update(){vote.textContent='↑ '+t.n;vote.setAttribute('aria-label','Upvote '+t.title+' ('+t.n+')');vote.setAttribute('aria-pressed',t.voted)}
      update();
      const d=add(row,'details','');
      add(d,'summary',t.title);
      const replies=add(d,'div','');
      t.replies.forEach(text=>add(replies,'p',text));
      const field=add(d,'input','');field.setAttribute('aria-label','Reply');field.placeholder='Write a reply';field.maxLength=400;
      const send=action(d,'Post reply',()=>{
        if(!field.value.trim())return;
        t.replies.push(field.value.trim());add(replies,'p',field.value.trim());field.value='';send.disabled=true;
      });
      send.disabled=true;field.oninput=()=>send.disabled=!field.value.trim();
    });
  });
}
if(mode==='tasks'){
  const tasks=['Check overdue invoices','Review unposted expenses','Assign collection calls','Prepare the board brief','Collect receipts','Match payments'];
  const state=[0,1,0,1,2,2];
  function render(focus){
    $('.three').replaceChildren();
    const done=state.filter(s=>s===2).length;
    $('progress').value=done;write('output',done+' of 6 complete');
    ['To do','In progress','Done'].forEach((title,i)=>{
      const lane=add($('.three'),'section','');
      add(lane,'h3',title);
      lane.ondragover=e=>e.preventDefault();
      lane.ondrop=e=>{
        e.preventDefault();
        const id=e.dataTransfer.getData('application/eb-task');
        if(/^[0-5]$/.test(id)){state[id]=i;render(id)}
      };
      tasks.forEach((task,j)=>{
        if(state[j]!==i)return;
        const card=add(lane,'article','');card.draggable=true;card.tabIndex=-1;
        card.ondragstart=e=>e.dataTransfer.setData('application/eb-task',j);
        add(card,'b',task);
        const controls=add(card,'div','','between');
        ['Back','Move ahead'].forEach((name,k)=>{
          const target=i+(k?1:-1);
          if(target>=0&&target<=2)action(controls,name,()=>{state[j]=target;render(j)}).setAttribute('aria-label',name+' · '+task);
        });
        if(String(j)===String(focus))card.focus();
      });
    });
  }
  render();
}
if(mode==='report'){
  const revenue=[76,92,88,118,102,120],cost=[57,61,62,66,75,72];
  choices('.buttons button',(i,b)=>{
    const series=[revenue,cost,revenue.map((v,j)=>v-cost[j])][i];
    write('h2',money(series.reduce((a,v)=>a+v)*1000)+' total '+b.textContent.toLowerCase());
    $('.columns').replaceChildren();
    series.forEach((v,j)=>{
      const month=['Jan','Feb','Mar','Apr','May','Jun'][j];
      const bar=add($('.columns'),'button','');
      const fill=add(bar,'span',v+'k');fill.style.height=v/1.2+'%';add(bar,'b',month);
      bar.setAttribute('aria-label',month+' '+money(v*1000));
    });
    choices('.columns button',j=>{
      write('[role=status]',$('.columns').children[j].lastChild.textContent+' · '+money(series[j]*1000)+(j?' ('+money(Math.abs(series[j]-series[j-1])*1000)+(series[j]>series[j-1]?' higher':' lower')+' than last month)':''));
    },5);
  });
}
if(mode==='vault'){
  const files=[
    ['June accounts','Reports','Revenue  ₹1,20,000\nExpenses  ₹72,000\nProfit  ₹48,000'],
    ['Hiring review','Minutes','The COO proposed a four-week pilot. The CFO requested updated cash figures. Founder approval is pending.'],
    ['Overdue invoices','Reports','EB-1042  ₹38,000\nOverdue by 8 days\nNext action   Confirm the payment date.'],
    ['Operations review','Minutes','The team assigned the monthly close to finance. Operations will check open tasks on Friday.']
  ];
  choices('.buttons button',(i,b)=>{
    $('nav').replaceChildren();
    const rows=files.filter(f=>!i||f[1]===b.textContent);
    rows.forEach(f=>add($('nav'),'button',f[0]));
    choices('nav button',j=>{
      const [name,,body]=rows[j];
      write('h2',name);write('article p',body);reveal($('article'));
      $('.primary').onclick=()=>download(name+'.txt','Executive Board · Sample document\n'+name+'\n\n'+body);
    });
  });
}
if(mode==='quiz'){
  const roles=[["CFO","Finance","Measures cash flow, costs and runway against posted entries.","How much cash stays available if the payment arrives next month?"],["CMO","Marketing","Looks for the customers most likely to benefit from an offer.","Which customer segment is already asking for this feature?"],["COO","Operations","Checks capacity, owners and deadlines against the proposed plan.","Who will handle onboarding if signups double?"],["CSO","Strategy","Weighs a decision against longer-term goals and competing priorities.","What would we have to put on hold to make this work?"]];
  const questions=[
    ['What’s on your desk?','A budget','A product launch','A hiring plan','An expansion proposal'],
    ['What worries you most?','Cash running out','Finding buyers','Missing deadlines','Losing focus'],
    ['Which figure would help?','Runway','Cost per lead','Team capacity','Market share']
  ];
  const answers=[];
  function render(){
    const i=answers.length,q=questions[i];
    $('#answers').replaceChildren();$('progress').value=i;$('#back').hidden=!i;
    if(q){
      write('h2',q[0]);write('[role=status]','Question '+(i+1)+' of 3');
      q.slice(1).forEach((s,j)=>action($('#answers'),s,()=>{answers.push(j);render()}));
      write('.wheel','EB');
    }else{
      const score=roles.map((_,j)=>answers.filter(x=>x===j).length);
      const best=Math.max(...score),j=best===1?answers[0]:score.indexOf(best);
      write('h2','Start with the '+roles[j][0]);write('.wheel',roles[j][0]);
      add($('#answers'),'p',roles[j][3]);write('[role=status]',best===1?'Three different needs. Start with your first decision.':best+' of your 3 answers point to '+roles[j][1].toLowerCase()+'.');
    }
    reveal($('#question'));
  }
  $('#back').onclick=()=>{answers.length=0;render()};render();
}
