'use strict';
if(mode==='shop'){
  const cart=[0,0,0],goods=['Expense register','Board meeting kit','Monthly close'],prices=[300,550,400],dialog=$('dialog');
  function render(){
    const count=cart.reduce((a,b)=>a+b);
    write('.between .primary','Basket ('+count+')');
    $('section').replaceChildren();
    cart.forEach((n,i)=>{
      if(!n)return;
      const line=add($('section'),'div','','item between');
      add(line,'b',goods[i]+' × '+n);
      const controls=add(line,'div','','buttons');
      [-1,1].forEach(d=>action(controls,d===1?'+':'−',()=>{cart[i]+=d;render()}).setAttribute('aria-label',(d===1?'Add ':'Remove ')+goods[i]));
    });
    $('dialog .primary').disabled=!count;
    write('[role=status]',count?'Total '+money(cart.reduce((sum,n,i)=>sum+n*prices[i],0)):'Your basket is empty.');
  }
  goods.forEach((name,i)=>{
    const product=add($('.three'),'article',''),cover=add(product,'div','','book');
    add(cover,'b','EB');add(cover,'h2',name);add(cover,'small','Executive Board');
    const controls=add(product,'div','','between');
    add(controls,'strong',money(prices[i]));
    action(controls,'Add to basket',()=>{cart[i]++;render();dialog.showModal()});
  });
  $('.between .primary').onclick=()=>{render();dialog.showModal()};
  $('dialog .between button').onclick=()=>dialog.close();
  $('dialog .primary').onclick=()=>{cart.fill(0);render();write('[role=status]','Demo order complete. No payment taken.')};
}
if(mode==='market'){
  const offers=[['Northline','Books','Migrate your chart of accounts',8500],['Oak Desk','Operations','Set up tasks and goal owners',4000],['Pebble','AI','Run your first board review',7000],['Capstone','Books','Configure invoice numbering',2500],['Fieldwork','Operations','Organise company documents',5000],['Quartz','AI','Design a CFO review routine',6000]];
  const saved=new Set();let skill,only=false;
  function render(){
    const list=$('section');list.replaceChildren();
    offers.forEach(([name,service,offer,rate],i)=>{
      if((only&&!saved.has(i))||(skill!=='All'&&service!==skill)||![name,offer,service].join(' ').toLowerCase().includes($('input').value.trim().toLowerCase()))return;
      const card=add(list,'article','');
      add(card,'strong',name);add(card,'p',offer);add(card,'h3',money(rate));
      action(card,saved.has(i)?'Remove':'Save',()=>{if(saved.has(i))saved.delete(i);else saved.add(i);render()});
    });
    if(!list.children.length)add(list,'p','No matching offers. Try another filter.');
    write('#saved','Saved ('+saved.size+')');$('#saved').setAttribute('aria-pressed',only);
  }
  choices('.buttons button',(_,b)=>{skill=b.textContent;render()});
  $('input').oninput=render;$('#saved').onclick=()=>{only=!only;render()};
}
if(mode==='bundle'){
  const enabled=new Set([0,2]);
  function render(){
    $('#modules').replaceChildren();
    all('button').forEach((b,i)=>{
      b.setAttribute('aria-pressed',enabled.has(i));
      if(!enabled.has(i))return;
      const item=add($('#modules'),'div','');
      add(item,'small',b.textContent);add(item,'h3',['3 overdue','14 files','8 open','4 advisors'][i]);reveal(item);
    });
    write('[role=status]',enabled.size+1+' active modules including Ledger');
  }
  all('button').forEach((b,i)=>b.onclick=()=>{if(enabled.has(i))enabled.delete(i);else enabled.add(i);render()});render();
}
if(mode==='member'){
  const list=new Set();
  choices('.buttons button',tier=>{
    $('section').replaceChildren();
    ['Post an expense','Set a quarterly goal','Review a hiring decision'].forEach((name,i)=>{
      const item=add($('section'),'details',''),locked=!tier&&i;
      add(item,'summary',name+(locked?'   / Members only':''));
      add(item,'p',locked?'Select Member to preview this workshop.':['Record the amount, date and expense account. Check the balancing cash entry before posting.','Define a measurable result, name its owner and assign the first task with a due date.','Ask the CFO to check runway and the COO to check capacity. Review The Crown’s recommendation before approving a hire.'][i]);
      if(!locked){
        const save=action(item,'',()=>{if(list.has(name))list.delete(name);else list.add(name);update()});
        function update(){save.textContent=list.has(name)?'Remove from list':'Save to list';write('[role=status]',list.size?'Reading list · '+[...list].join(', '):'Your reading list is empty.')}
        update();
      }
    });
  });
}
if(mode==='fund'){
  let amount,total=34500;
  const pledges=[],buttons=all('.buttons:last-of-type button');
  choices('p[role] + .buttons button',i=>amount=[500,1000,2500][i]);
  function render(){
    write('h2',money(total)+' raised');write('[role=status]',Math.round(total/500)+'% of ₹50,000');
    $('.track div').style.width=total/500+'%';buttons[0].disabled=total>=50000;buttons[1].disabled=!pledges.length;
  }
  buttons[0].onclick=()=>{pledges.push(amount);total+=amount;render()};
  buttons[1].onclick=()=>{total-=pledges.pop();render()};render();
}
