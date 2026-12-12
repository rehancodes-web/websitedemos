'use strict';
// The same local shipment records power both demos. No message leaves the tab.
const shipments={
  'EB-1042':{city:'Bengaluru',status:'In transit',estimate:'Expected Thursday by 6 pm',
    events:[['Kit packed','Monday, 11:20 am · Pune'],['Collected','Monday, 4:10 pm · Pune'],['Left sorting hub','Tuesday, 6:40 am · Mumbai']],
    advice:'The carrier has the kit. The next update is due when it reaches the Bengaluru hub.'},
  'EB-1138':{city:'Hyderabad',status:'Delayed',estimate:'Revised estimate Friday by 8 pm',
    events:[['Kit packed','Monday, 9:15 am · Pune'],['Collected','Monday, 2:00 pm · Pune'],['Weather delay','Tuesday, 7:35 pm · Solapur']],
    advice:'Heavy rain delayed the line-haul vehicle by one day. Ask for a carrier review if the status is unchanged by Thursday morning.'},
  'EB-1260':{city:'Chennai',status:'Delivered',estimate:'Delivered on Tuesday at 2:08 pm',
    events:[['Left sorting hub','Monday, 4:12 am · Bengaluru'],['Out for delivery','Tuesday, 9:04 am · Chennai'],['Left at reception','Tuesday, 2:08 pm · Chennai']],
    advice:'The carrier recorded a handoff at reception. If the kit is missing, check with reception and request proof of delivery.'}
};
const ids=Object.keys(shipments);
function normalize(input){return input.trim().toUpperCase().replace(/^EB[ -]?(\d{4})$/,'EB-$1')}
function summary(id){
  const s=shipments[id];
  return id+' to '+s.city+' · '+s.status+'. '+s.estimate+'. '+s.advice;
}
if(mode==='tracking'){
  let current;
  function track(id){
    current=normalize(id);const record=shipments[current];
    $('#ref').value=current;$('#message').hidden=true;
    all('.buttons button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===current));
    write('#error',record?'':'No sample shipment found. Try EB-1042, EB-1138 or EB-1260.');
    $('section').hidden=!record;
    if(!record)return;
    write('h2',record.status);write('section p',record.city+' · '+record.estimate);
    $('ol').replaceChildren();
    for(const [event,time] of record.events){
      const li=add($('ol'),'li',event);
      add(li,'span',time);
    }
    write('#advice',record.advice);reveal($('section'));
  }
  $('form').onsubmit=e=>{e.preventDefault();track($('#ref').value)};
  all('.buttons button').forEach(b=>b.onclick=()=>track(b.textContent));
  $('#draft').onclick=()=>{
    $('#message').hidden=false;
    $('#reply').value='Hello, here’s the latest on your EB workshop kit.\n\n'+summary(current)+'\n\nExecutive Board support';
    $('#reply').focus();
  };
  $('#message button').onclick=()=>download(current+'-draft.txt',$('#reply').value);
  track('EB-1042');
}
if(mode==='care'){
  let order='',topic='',transcript=[];
  const log=$('#log'),quick=$('#quick');
  function say(text,user=false){
    const message=add(log,'p',text,user?'user':'reply');
    transcript.push((user?'Customer':'EB Support')+' — '+text);
    log.scrollTop=log.scrollHeight;reveal(message);
  }
  function options(...labels){
    quick.replaceChildren();
    for(const label of labels)action(quick,label,()=>answer(label));
  }
  function transfer(){
    say('I’ve prepared a handoff for '+(order?'delivery support about '+order:topic==='billing'?'billing':'the EB team')+'. Download the conversation to review it. No ticket has been sent.');
    quick.replaceChildren();
    action(quick,'Download handoff',()=>download('EB-support.txt','Executive Board · Sample support handoff\n'+(order?summary(order):'')+'\n\n'+transcript.join('\n\n')));
    action(quick,'Another question',greet);
  }
  function greet(){
    say('Hi, I’m EB’s demo assistant. What can I help with?');
    options('Track a package','Fix an invoice','Get started');
  }
  function answer(text){
    const q=text.toLowerCase().trim();if(!q)return;
    say(text,true);
    const ref=q.match(/\beb[ -]?\d+\b/);
    if(/human|person|handoff|escalate|speak to|representative/.test(q)){transfer();return}
    if(/invoice|billing|expense|ledger|payment/.test(q)){
      topic='billing';order='';
      if(/expense/.test(q))say('Select the company, category and payment account. Check the amount and date against the receipt before posting.');
      else if(/create|new|make/.test(q))say('Select the company and customer. Add line items, quantities and taxes, then confirm the total. EB assigns the invoice number.');
      else say('For a posted invoice, keep the original entry for the audit trail. Record a reversal and check the corrected amount before posting the replacement.');
      options('Create an invoice','Post an expense','Talk to a person');return;
    }
    if(/start|trial|onboard|price|pricing|plan|signup|sign up|sales/.test(q)){
      topic='sales';order='';
      say('Rohit Singampalli handles plans, trials and onboarding. Start by listing your companies, team size and the first workflow you’d like to try. I can prepare a handoff for the team.');
      options('Talk to a person','Create an invoice');return;
    }
    if(ref||/package|kit|deliver|ship|track|order|late|delay|parcel|missing/.test(q)||topic==='shipping'){
      topic='shipping';
      if(ref)order=normalize(ref[0]);
      if(!shipments[order]){
        say(ref?'That number isn’t in the demo. Try one of these shipments.':'Which workshop kit should I check? Pick a sample tracking number.');
        order='';options(...ids);return;
      }
      const s=shipments[order];
      if(!ref&&/last scan|location|where/.test(q))say('Last scan for '+order+' · '+s.events.at(-1).join(' · ')+'. '+s.estimate+'.');
      else if(!ref&&/why|next|missing/.test(q))say(s.advice);
      else say(summary(order));
      options('Last scan','What next?','Talk to a person');return;
    }
    say('I can check a sample shipment, explain how EB records an invoice or help with onboarding. For other questions, I can prepare a handoff.');
    options('Track a package','Fix an invoice','Talk to a person');
  }
  $('form').onsubmit=e=>{e.preventDefault();answer($('input').value.trim());$('input').value='';$('input').focus()};
  $('#handoff').onclick=()=>answer('Talk to a person');
  $('#clear').onclick=()=>{order=topic='';transcript=[];log.replaceChildren();$('input').value='';greet()};
  greet();
}
