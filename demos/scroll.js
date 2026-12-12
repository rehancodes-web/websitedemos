'use strict';
gsap.registerPlugin(ScrollTrigger);
if(mode==='stack') all('.pattern span').forEach((s,i)=>s.style.setProperty('--angle',i*10+'deg'));
gsap.matchMedia().add('(min-height:546px) and (prefers-reduced-motion:no-preference)',()=>{
  if($('.stage')){
    const slides=all('article'), buttons=all('button');
    let index=-1;
    const tl=gsap.timeline({paused:true});
    if(mode==='story'){
      const sheets=all('.sheet').reverse();
      sheets.slice(0,2).forEach((s,i)=>{
        tl.to(s,{xPercent:148,yPercent:-90,rotation:37,opacity:0,duration:1},i)
          .to(sheets.slice(i+1),{yPercent:'+='+29,duration:1},i);
      });
    }else tl.to('.rail',{xPercent:-200,ease:'none'});
    function render(p){
      tl.progress(p);
      const i=Math.round(p*2);
      if(index===i)return;
      index=i;
      slides.forEach((s,j)=>{
        s.classList.toggle('active',j===i);
        buttons[j].setAttribute('aria-pressed',String(j===i));
      });
      if(mode==='story') reveal(slides[i]);
    }
    const trigger=ScrollTrigger.create({trigger:'.stage',start:'top top',end:'bottom bottom',onUpdate:s=>render(s.progress)});
    render(trigger.progress);
    buttons.forEach((b,i)=>b.onclick=()=>scrollTo({top:trigger.end*i/2,behavior:'smooth'}));
  }
  if(mode==='layers') all('article').forEach(a=>{
    for(const [selector,yPercent] of [['.sky',12],['.skyline',-10],['.copy',-20]]){
      const el=a.querySelector(selector);
      if(el) gsap.fromTo(el,{yPercent:-yPercent},{yPercent,ease:'none',scrollTrigger:{trigger:a,start:'top bottom',end:'bottom top',scrub:true}});
    }
  });
  if(mode==='type')all('h1 span').forEach((span,i)=>gsap.from(span,{clipPath:'inset(0 100% 0 0)',scrollTrigger:{trigger:all('article')[i],start:'top bottom',end:'top 30%',scrub:true}}));
  if(mode==='type')all('h2').forEach(h=>gsap.from(h,{fontWeight:225,letterSpacing:'-.018em',scrollTrigger:{trigger:h,start:'top 95%',end:'top 20%',scrub:true}}));
});
if(mode==='layers') all('button').forEach((b,i)=>b.onclick=()=>all('article')[(i+1)%3].scrollIntoView({behavior:reduced.matches?'instant':'smooth'}));
