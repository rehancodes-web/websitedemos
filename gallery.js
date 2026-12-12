const projects = [...document.querySelectorAll('.project')];
const types = projects.filter(a=>a.dataset.group);
const featured = types.filter(a=>!a.hidden);
const filters = [...document.querySelectorAll('.filters button')];
const more = document.querySelector('#more');
function filter(button) {
  filters.forEach(b=>b.setAttribute('aria-pressed', String(button===b)));
  const selection = button===filters[0] ? featured : button===filters.at(-1) ? types :
    types.filter(a=>a.dataset.group===button.textContent);
  types.forEach(a=>a.hidden=!selection.includes(a));
  more.hidden=selection===types;
  document.querySelector('#count').textContent=selection.length+' of '+types.length+' demos';
}
filters.forEach(b=>b.onclick=()=>{
  filter(b);
  history.replaceState(null,'',b.id==='effects-filter'?'#effects':'#types');
});
filter(filters[0]);
function openEffects(){
  if(location.hash!=='#effects')return;
  filter(document.querySelector('#effects-filter'));
  document.querySelector('#types').scrollIntoView({behavior:'instant'});
}
openEffects();
addEventListener('hashchange',openEffects);
more.onclick=()=>{
  filters.at(-1).click();
  filters.at(-1).focus({preventScroll:true});
  document.querySelector('#types').scrollIntoView();
};
const dialog = document.querySelector('dialog');
let frame = dialog.querySelector('iframe');
const closeBtn = document.querySelector('#close');
const details = document.querySelector('#details');
const about = document.querySelector('#about');
let current, openedHere = false;
function showDetails(open) {
  details.setAttribute('aria-expanded', String(open));
  about.hidden = !open;
}
function syncDialog() {
  if (location.hash === '#demo/router') history.replaceState(null, '', '#demo/leads');
  const project = projects.find(a => a.hash === location.hash);
  if (!project) {
    if (dialog.open) {
      dialog.close();
      frame.remove();
      current?.focus({preventScroll:true});
    }
    openedHere = false;
    return;
  }
  current = project;
  if (!openedHere && !dialog.open && project.dataset.group==='Effects') filter(document.querySelector('#effects-filter'));
  else if (project.hidden) filter(filters.at(-1));
  const title = project.querySelector('h3').textContent;
  const url = 'demos/' + project.dataset.id + '.html';
  document.querySelector('#demo-title').textContent = title;
  document.querySelector('#launch').href = url;
  // A fresh browsing context keeps Next from adding iframe history entries.
  frame.remove();
  frame = document.createElement('iframe');
  frame.title = title + ' demo';
  frame.src = url;
  dialog.querySelector('.shell').append(frame);
  about.querySelector('p').textContent = project.dataset.note;
  about.querySelector('strong').textContent = project.dataset.features;
  document.querySelector('#ask').href = 'mailto:rehannadaf@executiveboard.in?subject=' + encodeURIComponent('A project like ' + title) + '&body=' + encodeURIComponent('I’m interested in something like this demo.\n' + location.href + '\n\n');
  showDetails(innerWidth > 760);
  if (!dialog.open) dialog.showModal();
  closeBtn.focus();
}
function closeDemo() {
  if (openedHere) history.back();
  else {
    history.replaceState(null, '', location.pathname + location.search);
    syncDialog();
    current?.scrollIntoView({block:'center'});
  }
}
projects.forEach(a => a.addEventListener('click', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
  e.preventDefault();
  openedHere = true;
  history.pushState(null, '', a.hash);
  syncDialog();
}));
closeBtn.onclick = closeDemo;
dialog.addEventListener('cancel', e => {e.preventDefault(); closeDemo()});
dialog.addEventListener('click', e => {if(e.target === dialog) closeDemo()});
details.onclick = () => showDetails(about.hidden);
document.querySelector('#next').onclick = () => {
  const pool = current.dataset.group ? types.filter(a=>!a.hidden) : projects.filter(a=>!a.dataset.group);
  const next = pool[(pool.indexOf(current) + 1) % pool.length];
  history.replaceState(null, '', next.hash);
  syncDialog();
};
addEventListener('hashchange', syncDialog);
addEventListener('message', e => {
  if (e.source === frame.contentWindow && e.origin === location.origin && e.data === 'close-demo' && dialog.open) closeDemo();
});
syncDialog();
