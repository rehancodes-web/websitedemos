'use strict';
const essays=[
 ['Profit won’t pay Friday’s salaries','A profitable month can still leave the bank account short. Start with the invoice that hasn’t been paid.','Imagine your team invoices ₹38,000 on Tuesday. The sale is in the books. The customer has thirty days to pay. On Friday, that ₹38,000 is still in their bank account.','Before committing to a hire, compare your posted income with the cash available today. Ask EB’s CFO what happens if the two largest invoices arrive a month late.','Then bring the question to operations. If the team can cover four weeks with a smaller change in the rota, you have a second option to consider.'],
 ['Who owns the next call?','A collection target only helps when somebody knows which customer to call on Monday.','“Reduce late payments” is easy to agree on. Try making it testable. Pick a date and a target balance for overdue invoices. Record both against a goal in EB.','Give one person the first task. Check the oldest unpaid invoice, verify that the goods were accepted, and agree a follow-up date with the customer.','At the next review, look at the overdue balance alongside the completed tasks. A falling balance tells you more than the number of calls made.'],
 ['The useful disagreement','What to do when your finance and marketing advisors recommend different things.','A marketing lead sees a chance to reach customers before a seasonal rush. Finance sees a short runway. Both can be right.','Ask each specialist which assumption would change their view. Try a smaller trial with a spending limit and an agreed number of qualified leads. Ask operations whether that volume is manageable.','The Crown brings the arguments together. Read the assumptions, decide whether the test is worth running and record who will review it.']
];
if(mode==='journal'){
  let current;
  const reader=$('article');
  function select(i){
    current=i;
    $('.split img').src='../assets/'+['city','team','papers'][i]+'.webp';
    write('.split h2',essays[i][0]);write('.split p',essays[i][1]);
    $('#index').replaceChildren();
    essays.forEach(([title],j)=>{if(i!==j)action($('#index'),title,()=>select(j))});
    reveal($('.split'));
  }
  $('.split button').onclick=()=>{
    $('.split').hidden=true;reader.hidden=false;
    write('article h2',essays[current][0]);$('article div').replaceChildren();
    essays[current].slice(1).forEach(s=>add($('article div'),'p',s));reader.focus();reader.scrollIntoView();
  };
  $('article button').onclick=()=>{reader.hidden=true;$('.split').hidden=false;$('.split button').focus()};select(0);
}
if(mode==='docs'){
  const guides=[
    ['Create an invoice','Choose the company and customer.','Enter line items, quantities and applicable taxes.','Check the total before posting. EB assigns an invoice number.'],
    ['Post an expense','Choose the correct company and expense category.','Check the payment account, date and amount against the receipt.','Post the expense and review the ledger entry.'],
    ['Read monthly profit','Select a company and reporting month.','Review posted revenue and expenses for that period.','Subtract expenses from revenue. Compare the result to the profit shown.'],
    ['Correct an entry','Identify the posted entry and the reason for correction.','Record a reversal to preserve the original audit trail.','Post the replacement and verify the balance.'],
    ['Set a goal','Pick a result you can measure.','Assign a goal owner and due date.','Break the work into tasks and review them with the owner.'],
    ['Ask the AI board','Describe your decision, including your constraints.','Read the CFO, CMO, COO and CSO recommendations.','Check The Crown’s summary and decide which steps to approve.']
  ];
  function find(){
    const result=guides.filter(g=>g.join(' ').toLowerCase().includes($('input').value.trim().toLowerCase()));
    $('nav').replaceChildren();$('article').hidden=!result.length;
    if(!result.length){add($('nav'),'p','No guide found. Try “goal” or “board”.');return}
    result.forEach(([title])=>add($('nav'),'button',title));
    choices('nav button',i=>{
      write('h2',result[i][0]);$('ol').replaceChildren();result[i].slice(1).forEach(t=>add($('ol'),'li',t));reveal($('article'));
    });
  }
  $('input').oninput=find;
  document.addEventListener('keydown',e=>{if(e.key==='/'&&e.target!==$('input')){e.preventDefault();$('input').focus()}});
  find();
}
if(mode==='academy'){
  const lessons=[
    ['Recording a sale','An invoice can record revenue before the customer pays.','Does a new invoice mean cash arrived?',['Yes','No'],1],
    ['Reviewing cash','EB’s CFO reviews spending and runway. The COO checks team capacity.','Who would you ask about runway?',['CFO','COO'],0],
    ['Making the call','The Crown combines advice from four specialists. The founder reviews the proposal.','Who approves the decision?',['The Crown','The founder'],1]
  ];
  let i=0;
  function show(){
    const l=lessons[i];
    all('li').forEach((el,j)=>el.classList.toggle('current',i===j));
    write('h2',l[0]);write('article p',l[1]);write('h3',l[2]);write('[role=status]','');$('#answers').replaceChildren();
    $('.primary').disabled=true;write('.primary',i===2?'Finish course':'Next lesson');
    l[3].forEach((a,j)=>action($('#answers'),a,()=>{
      const pass=j===l[4];$('.primary').disabled=!pass;
      write('[role=status]',pass?'Correct. '+l[1]:'Try again. '+l[1]);
      $('progress').value=i+Number(pass);
    }));reveal($('article'));
  }
  $('.primary').onclick=()=>{
    if(++i===3){
      write('h2','Course complete');write('article p','You answered all three questions.');write('h3','');write('[role=status]','');$('#answers').replaceChildren();write('.primary','Start again');i=-1;
    }else{$('progress').value=i;show()}
  };show();
}
if(mode==='news'){
  const checked=new Set();
  function open(i){
    write('h2',essays[i][0]);$('article div').replaceChildren();
    essays[i].slice(2).forEach(t=>add($('article div'),'p',t));reveal($('article'));
  }
  essays.forEach(([title],i)=>{
    const row=add($('#issues'),'div','','item row');
    const check=add(row,'input','');
    check.type='checkbox';check.setAttribute('aria-label','Include '+title);
    check.onchange=()=>{if(check.checked)checked.add(i);else checked.delete(i);$('.primary').disabled=!checked.size;write('.primary','Download digest ('+checked.size+')')};
    action(row,title,()=>{open(i);$('article').scrollIntoView({block:'nearest'})});
  });
  $('.primary').onclick=()=>download('EB-digest.txt',[...checked].map(i=>essays[i].join('\n\n')).join('\n\n'));open(1);
}
if(mode==='event'){
  let category,mine=false;
  const agenda=new Set();
  function list(){
    $('section').replaceChildren();
    [['10:00','Read a monthly report','Finance'],['11:00','Take a hiring question to The Crown','AI'],['12:00','Assign the next task','Operations'],['14:00','Walk through an invoice reversal','Finance']].forEach(([time,name,topic],i)=>{
      if((category&&topic!==category)||(mine&&!agenda.has(i)))return;
      const row=add($('section'),'div','','item between');
      add(row,'strong',time);add(row,'h3',name);add(row,'span',topic);
      action(row,agenda.has(i)?'Remove':'Add',()=>{if(agenda.has(i))agenda.delete(i);else agenda.add(i);list()});
    });
    if(!$('section').children.length)add($('section'),'p','No saved sessions in this view. Return to all sessions to add one.');
    $('#mine').setAttribute('aria-pressed',mine);write('#mine','My agenda ('+agenda.size+')');
  }
  const select=choices('.buttons button',(i,b)=>{category=i?b.textContent:null;mine=false;list()});
  $('#mine').onclick=()=>{const show=!mine;select(0);mine=show;list()};
}
