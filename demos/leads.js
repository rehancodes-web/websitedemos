'use strict';
const enquiries=[
  ['Mira Shah','Can EB show which customer invoices are overdue?','I can show you how EB tracks unpaid invoices and prepares payment reminders.'],
  ['Arun Rao','Can your AI board help me decide when to hire?','We can walk through a hiring decision with the CFO and COO using sample cash flow and capacity figures.'],
  ['Tara Das','How can I track who owns each task?','I can show you how to assign tasks, set deadlines and review progress against a goal in EB.']
];
const permission=$('.consent input');
const note=text=>add($('ol'),'li',text);
function bubble(text,outbound=false,day='Today'){
  const p=add($('#log'),'p','',outbound?'reply':'');
  add(p,'small',(outbound?'EB Sales':'Website enquiry')+' · '+day);
  p.append(text);reveal(p);
}
function state(label,buttons){
  write('#stage',label);
  all('#actions button').forEach(b=>b.hidden=!buttons.includes(b.id));
  permission.disabled=!buttons.includes('run');
}
function reset(){
  const [name,question,reply]=enquiries[$('#lead').selectedIndex];
  write('h2',name);$('#log').replaceChildren();$('ol').replaceChildren();
  bubble(question);note('New website enquiry ready for review.');
  state('New lead',['run']);
  $('#run').onclick=()=>{
    $('ol').replaceChildren();note('Lead saved and assigned to EB Sales.');
    if(!permission.checked){
      note('WhatsApp skipped. Follow-up permission is missing.');
      state('Manual review',['reset']);return;
    }
    bubble('Hi '+name.split(' ')[0]+'! '+reply+' Would you like a 20-minute demo?',true);
    note('Reply prepared. Follow up in 24 hours if unanswered.');
    state('Awaiting reply',['wait','book','stop','reset']);
  };
}
$('#wait').onclick=()=>{
  bubble('Would tomorrow morning or Thursday afternoon work for a walkthrough? Reply STOP to opt out.',true,'Next day');
  note('One reminder prepared. No further reminders scheduled.');
  state('Followed up',['book','stop','reset']);
};
$('#book').onclick=()=>{
  note('Demo booked. Calendar task added for EB Sales. Follow-ups stopped.');
  state('Booked',['reset']);
};
$('#stop').onclick=()=>{
  permission.checked=false;
  note('Opt-out recorded. All pending WhatsApp follow-ups cancelled.');
  state('Opted out',['reset']);
};
$('#lead').onchange=$('#reset').onclick=()=>{permission.checked=true;reset()};
reset();
