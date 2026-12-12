'use strict';
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const mode = document.body.className;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const money = x => '₹' + x.toLocaleString('en-IN');
const write = (sel, text) => { $(sel).textContent = text };
function add(parent,tag,text,cls) {
  const el = document.createElement(tag);
  el.textContent = text;
  if(cls) el.className = cls;
  parent.append(el);
  return el;
}
function action(parent,text,fn,cls) {
  const b = add(parent,'button',text,cls);
  b.onclick=fn;
  return b;
}
function choices(sel,fn,start=0) {
  const buttons=all(sel);
  function select(i) {
    const s=(i+buttons.length)%buttons.length;
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===s)));
    fn(s,buttons[s]);
  }
  buttons.forEach((b,i)=>b.onclick=()=>select(i));
  select(start);
  return select;
}
function download(filename,content) {
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));
  a.download=filename;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
function reveal(el) {
  if(!reduced.matches) el.animate([{opacity:.2,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:280,easing:'cubic-bezier(.23,1,.32,1)'});
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && !e.defaultPrevented && self!==top && !document.querySelector('dialog[open]') && location.protocol!=='file:') parent.postMessage('close-demo',location.origin);
});
