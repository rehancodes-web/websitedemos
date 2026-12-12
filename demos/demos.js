'use strict';
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const money = n => '₹' + n.toLocaleString('en-IN');
const mode = document.body.className;
// Keep in-page jumps from consuming the gallery's Back action.
if (self !== top) all('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    e.preventDefault();
    target.tabIndex = -1;
    target.focus({preventScroll:true});
    target.scrollIntoView();
  });
});
const write = (s, text) => { $(s).textContent = text };
function add(parent, tag, text, cls) {
  const el = document.createElement(tag);
  el.textContent = text;
  if (cls) el.className = cls;
  parent.append(el);
  return el;
}
function group(selector, run) {
  const choices = all(selector);
  choices.forEach(btn => btn.onclick = () => {
    choices.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    run(btn);
  });
}
function plot(data) {
  const scale = Math.max(...data, 1);
  const points = data.map((x,i) => [i*620/(data.length-1),210-185*x/scale]);
  const path = 'M' + points.join(' L');
  $('#line').setAttribute('d', path);
  $('#area').setAttribute('d', path + ' V210 H0Z');
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && self !== top && location.protocol !== 'file:') parent.postMessage('close-demo', location.origin);
});
if ($('.copy')) $('.copy').onclick = async e => {
  const button = e.currentTarget;
  const target = $('textarea') || $('.result p');
  const text = target.value ?? target.textContent;
  const old = button.textContent;
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = 'Copied';
  } catch {
    if (target.select) target.select();
    else getSelection().selectAllChildren(target);
    button.textContent = 'Select and copy';
  }
  setTimeout(() => button.textContent = old, 2000);
};
if (mode === 'board') {
  const sections = [
    ['See where your money goes','Trace an expense from a receipt to the general ledger. Compare your income with what you spent this month.','₹3,10,000 income · ₹1,90,000 expenses'],
    ['Keep track of every invoice','Create an invoice, track its due date and prepare a reminder when a payment slips.','EB-1042 · ₹38,000 outstanding'],
    ['Give every decision a second look','Finance, marketing, operations and strategy agents review the same question. The Crown combines their views into one recommendation for your approval.','Try a small pilot before committing to a full rollout.']
  ];
  function tour(i) {
    const [title,body,example] = sections[i];
    write('article h3',title); write('article p',body); write('article strong',example);
    all('button[data-tab]').forEach(b=>b.setAttribute('aria-pressed', String(+b.dataset.tab===i)));
  }
  all('[data-tab]').forEach(b=>b.onclick=()=>tour(+b.dataset.tab));
  tour(0);
}
if (mode === 'careers') {
  const jobs = [
    ['Product designer','Design','Turn complex finance tasks into clear, accessible interfaces. Share a case study that explains how you tested a design.'],
    ['Frontend engineer','Engineering','Build responsive dashboards and reports. Show a project where you improved a slow or difficult workflow.'],
    ['AI engineer','Engineering','Evaluate EB’s specialist agents against sample business scenarios. Share an example of a model evaluation you designed.']
  ];
  function list(category) {
    $('#jobs').replaceChildren();
    jobs.filter(j=>category==='All'||j[1]===category).forEach(([title,area,desc])=>{
      const item=add($('#jobs'),'details','');
      add(item,'summary',title);
      add(item,'p',area+' · Remote · Full time');
      add(item,'p',desc);
    });
  }
  group('[data-role]',b=>list(b.dataset.role)); list('All');
}
if (mode === 'ledger') {
  const months=['Jan','Feb','Mar','Apr','May','Jun'];
  const income=[150000,224000,202000,275000,257000,310000];
  const spend=[102000,118000,140000,156000,174000,190000];
  let rows;
  function report() {
    const n = [6,3,1][$('select').selectedIndex];
    const sum = a=>a.slice(-n).reduce((x,y)=>x+y,0);
    const incoming=sum(income),cost=sum(spend);
    $('.metrics').replaceChildren();
    [['Income',incoming],['Expenses',cost],['Net profit',incoming-cost]].forEach(([name,value])=>{
      add(add($('.metrics'),'article',name),'b',money(value));
    });
    const weekly=n===1;
    write('.panes h2',weekly?'Weekly income':'Monthly income');
    plot(weekly?[66000,84000,70000,90000]:income.slice(-n));
    $('#months').replaceChildren();
    (weekly?['W1','W2','W3','W4']:months.slice(-n)).forEach(m=>add($('#months'),'span',m));
    rows=months.map((m,i)=>[[m,'Subscriptions',income[i]],[m,'Operating costs',-spend[i]]]).slice(-n).reverse().flat();
    $('#tx').replaceChildren();
    rows.forEach(([m,k,v])=>{
      const r=add($('#tx'),'div',k,'item');
      add(r,'b',(v<0?'−':'+')+money(Math.abs(v))); add(r,'small',m);
    });
  }
  $('select').onchange=report; report();
  $('#export').onclick=()=>{
    const csv=['Month,Category,INR',...rows.map(r=>r.join(','))].join('\r\n');
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'})); a.download='EB-sample-report.csv';a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1500);
  };
}
if (mode === 'reminders') {
  const results=[
    ['Reminder ready for review','Hello,\n\nInvoice EB-1042 for ₹38,000 was due eight days ago. Could you confirm the payment date or let us know if you need another copy?\n\nExecutive Board Finance'],
    ['Skipped · Already paid','Payment for EB-1043 is recorded. No reminder is needed.'],
    ['Scheduled for a later check','EB-1044 is due in five days. The workflow would check again the day after the due date.']
  ];
  function result(title,text,copy=false) {
    write('.result h2',title); write('.result p',text); $('.copy').hidden=!copy;
  }
  $('select').onchange=()=>result('Ready to run','This demo never sends an email.');
  $('#run').onclick=()=>{
    const index=$('select').selectedIndex;
    result(...results[index],index===0);
    $('.result').scrollIntoView({block:'nearest'});
  };
}
if (mode === 'expenses') {
  const amount=$('input[type=number]'),receipt=$('.check input');
  function reset(){
    write('#sum',amount.validity.valid?money(amount.valueAsNumber):'—');
    write('.route','Awaiting routing');
  }
  amount.oninput=receipt.onchange=reset;
  $('#route').onclick=()=>{
    if(!amount.reportValidity()) return;
    const steps=['Submitted'];
    if(!receipt.checked) steps.push('Returned for receipt');
    else {
      steps.push('Receipt verified','Team lead review');
      if(amount.valueAsNumber>10000)steps.push('Finance review required');
    }
    $('.route').replaceChildren();
    steps.forEach(x=>add($('.route'),'div','→ '+x));
    $('.receipt').scrollIntoView({block:'nearest'});
  };
}
if (mode === 'router') {
  const samples=['Build an EB landing page','Test the EB dashboard on mobile','Review EB keyboard accessibility'];
  function route(){
    const value=$('#task').value.trim();
    const skills=/accessib|keyboard|contrast|aria/i.test(value)?['raccessibility','rwebqa','rcodereview']:
      /test|mobile|quality|qa\b/i.test(value)?['rwebqa','rperformance','raccessibility']:
      /page|site|landing|design|frontend/i.test(value)?['rdesignsystem','rfrontend','rwebqa']:[];
    $('#output').replaceChildren();
    if(!skills.length)write('#output','Try a site design, mobile test or accessibility request.');
    skills.forEach((s,i)=>add($('#output'),'p','0'+(i+1)+'  →  '+s));
  }
  group('[data-task]',b=>{$('#task').value=samples[b.dataset.task];route()});
  $('#match').onclick=route;
  $('#task').onkeydown=e=>{if(e.key==='Enter')route()};
  $('#task').oninput=()=>write('#output','Press Route to see suggested skills.');
  route();
}
if (mode === 'crown') {
  const answers=[
    ['At ₹60,000 extra per month, runway falls from 15 months to 10.','Two customer onboarding calls are slipping each week.','Support needs help during the Monday peak.','A permanent role could limit hiring flexibility later.','Test part-time support for four weeks. Review response time and cash burn before opening a full-time role.'],
    ['Model the support cost of every additional account.','Founders keep asking for a simpler invoicing option.','The existing billing system can support a limited trial.','A smaller plan could help first-time buyers get started.','Offer invoicing to a small pilot group and review paid conversions before changing public pricing.'],
    ['A new office would add a fixed monthly cost.','Test local demand with a founder workshop.','Remote onboarding is already available.','Local partnerships could reduce the cost of entry.','Start with a remote workshop and a local partner. Review qualified leads before renting space.']
  ];
  group('[data-ask]',b=>{
    const section=$('#answer');section.hidden=false;section.replaceChildren();
    add(section,'h2',b.textContent);
    answers[b.dataset.ask].forEach((s,i)=>{
      const p=add(section,'p','');add(p,'b',['CFO','CMO','COO','CSO','The Crown'][i]+' · ');p.append(s);
    });
    section.scrollIntoView({block:'nearest'});
  });
}
if (mode === 'cfo') {
  const cost=$('#cost');
  function update(){
    const extra=Number(cost.value), burn=120000+extra,months=1800000/burn;
    write('#costValue',money(extra));
    cost.setAttribute('aria-valuetext',money(extra)+' per month');
    write('#runway',Number(months.toFixed(1))+' months');
    const diff=Number((15-months).toFixed(1));
    write('#explain','Monthly burn is '+money(burn)+'. '+(diff?'That shortens runway by '+diff+' months if income stays flat.':'At the current rate, the balance covers 15 months.'));
    plot(Array.from({length:16},(_,i)=>Math.max(0,1800000-i*burn)));
  }
  cost.oninput=update;update();
}
if (mode === 'cmo') {
  function draft(){
    const i=$('#audience').selectedIndex;
    const title=['Make time for your next decision','Find every invoice in one place','Turn plans into assigned tasks'][i];
    const body=['Review cash flow, team priorities and a recommendation from your AI executive board in a single workspace.','See which payments are late, check expenses against the ledger and prepare a reminder for review.','Assign an owner to each goal and check progress alongside the numbers that matter.'][i];
    const channel=$('#channel').value;
    write('#channelName',channel+' draft');
    $('textarea').value=channel==='Email'?'Subject: '+title+'\n\nHello,\n\n'+body+'\n\nExplore Executive Board at executiveboard.in':
      channel==='LinkedIn'?title+'.\n\n'+body+'\n\nSee how Executive Board works → executiveboard.in':
      title+'\n\n'+body+'\n\nExplore the platform →';
  }
  $('#draft').onclick=()=>{draft();$('textarea').scrollIntoView({block:'nearest'})};
  draft();
}
