'use strict';
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement;root.classList.add('js');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const slides=$$('.slide'),hops=$$('.trace li'),count=$('#count');
let cur=0;
const pad=n=>String(n).padStart(2,'0');
const anyOpen=()=>!!$('dialog[open]');

/* where am I */
function mark(i){
  cur=i;hops.forEach((h,k)=>{h.classList.toggle('on',k===i);h.classList.toggle('done',k<i)});
  count.textContent=`${pad(i+1)} / ${pad(slides.length)}`;
  $('#prev').disabled=i===0;$('#next').disabled=i===slides.length-1;
  const id=slides[i].id;if(location.hash.slice(1)!==id)history.replaceState(null,'','#'+id);
}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const i=slides.indexOf(e.target);e.target.classList.add('seen');mark(i)}}),{rootMargin:'-45% 0px -45% 0px'});
slides.forEach(s=>io.observe(s));
const seen=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add('seen')),{threshold:.15});
slides.forEach(s=>seen.observe(s));

function go(t){
  const el=typeof t==='number'?slides[Math.max(0,Math.min(slides.length-1,t))]:document.getElementById(t);
  if(!el)return;el.classList.add('seen');el.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});
}
document.addEventListener('click',e=>{
  const g=e.target.closest('[data-go]');if(g){e.preventDefault();go(g.dataset.go)}
  if(e.target.closest('[data-cv]'))openD($('#cv'));
  if(e.target.closest('[data-print]'))print();
});
$('#prev').onclick=()=>go(cur-1);$('#next').onclick=()=>go(cur+1);

/* keyboard: present like slides */
addEventListener('keydown',e=>{
  if(anyOpen()||e.altKey||e.ctrlKey||e.metaKey)return;
  const t=e.target,inTab=t.closest&&t.closest('[role=tablist]');
  if(['INPUT','TEXTAREA'].includes(t.tagName))return;
  const k=e.key;
  if(k==='PageDown'||(k===' '&&!t.closest('button,a'))||(!inTab&&(k==='ArrowDown'||k==='ArrowRight'))){e.preventDefault();go(cur+1)}
  else if(k==='PageUp'||(!inTab&&(k==='ArrowUp'||k==='ArrowLeft'))){e.preventDefault();go(cur-1)}
  else if(k==='Home'&&!inTab){e.preventDefault();go(0)}else if(k==='End'&&!inTab){e.preventDefault();go(slides.length-1)}
  else if(k==='f'||k==='F')full();
});
function full(){if(!document.fullscreenElement)root.requestFullscreen?.().catch(()=>{});else document.exitFullscreen()}
$('#present').onclick=full;
document.addEventListener('fullscreenchange',()=>{$('#present').setAttribute('aria-label',document.fullscreenElement?'Exit full screen':'Present full screen');setTimeout(()=>go(cur),60)});

/* theme */
const mb=$('#mode');const setM=m=>{root.dataset.mode=m;mb.setAttribute('aria-label',m==='dark'?'Switch to light mode':'Switch to dark mode');try{localStorage.setItem('rizka-mode',m)}catch(e){}};
mb.onclick=()=>setM(root.dataset.mode==='dark'?'light':'dark');mb.setAttribute('aria-label',root.dataset.mode==='dark'?'Switch to light mode':'Switch to dark mode');

/* tabs: jobs and projects */
$$('[role=tablist]').forEach(tl=>{
  const tabs=$$('[role=tab]',tl);
  const sel=(b,f)=>{tabs.forEach(x=>{const on=x===b;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;const p=document.getElementById(x.getAttribute('aria-controls'));p.hidden=!on;p.classList.toggle('on',on)});if(f)b.focus();b.scrollIntoView({block:'nearest',inline:'nearest'})};
  tabs.forEach((b,i)=>{b.onclick=()=>sel(b);b.onkeydown=e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();sel(tabs[(i+d+tabs.length)%tabs.length],1)}else if(e.key==='Home'){e.preventDefault();sel(tabs[0],1)}else if(e.key==='End'){e.preventDefault();sel(tabs.at(-1),1)}}});
});
$$('.thumbs').forEach(th=>th.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const im=$('.view img',th.closest('.pane'));$$('button',th).forEach(x=>x.setAttribute('aria-pressed',x===b));im.style.opacity=0;setTimeout(()=>{im.src=b.dataset.src;im.alt=b.dataset.alt;im.style.opacity=1},140)}));

/* dialogs */
function openD(d){d.showModal();d.scrollTop=0}
$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-x]'))d.close()}));
$$('.cert').forEach(c=>c.onclick=()=>{const d=$('#lb');$('#lb-t').textContent=c.dataset.t;const b=$('.lbb',d);b.innerHTML='';
  if(c.dataset.f){const i=new Image();i.src='img/'+c.dataset.f;i.alt='Certificate: '+c.dataset.t;b.append(i)}else{const s=document.createElement('i');s.className='seal';b.append(s)}
  const p=document.createElement('p');p.textContent=c.dataset.s+(c.dataset.f?'':' Available on request.');b.append(p);openD(d)});

/* print the resume without the modal backdrop */
let wasModal=false;addEventListener('beforeprint',()=>{const d=$('#cv');if(d.open){wasModal=true;d.close();d.show()}});addEventListener('afterprint',()=>{const d=$('#cv');if(wasModal){wasModal=false;d.close();d.showModal()}});
/* phone number only on request */
const ph=$('#ph');ph.onclick=()=>{ph.outerHTML='<a href="tel:+6289677966078"><span>Phone</span><b>+62 896 7796 6078</b></a>'};

/* time in current role */
$$('[data-since]').forEach(e=>{const[y,m]=e.dataset.since.split('-').map(Number),d=new Date(),n=(d.getFullYear()-y)*12+d.getMonth()+2-m,a=n/12|0,b=n%12;e.textContent=[a&&a+(a>1?' years':' year'),b&&b+(b>1?' months':' month')].filter(Boolean).join(' ')});

/* WAN diagram */
const wan=$('.wan');if(wan){
  const svg=$('svg',wan),pk=$('.pk',svg),paths=$$('.paths path',svg),tags=$$('.tag',svg),cap=$('#wan-t');
  const info=['MPLS: private carrier backbone for branch offices.','SD-WAN: a software-defined overlay that steers traffic across links.','VSAT: geostationary satellite for sites without a cable link.','Starlink: low-orbit satellite for remote sites and backup.'];
  const base=cap.textContent;let pin=-1;
  const hi=l=>{wan.classList.toggle('sel',l>=0);paths.forEach(p=>p.classList.toggle('hi',+p.dataset.l===l));tags.forEach(t=>t.classList.toggle('hi',+t.dataset.l===l));cap.textContent=l>=0?info[l]:base};
  tags.forEach(t=>{t.setAttribute('tabindex','0');t.setAttribute('role','button');t.setAttribute('aria-label',info[+t.dataset.l]);
    t.onmouseenter=()=>hi(+t.dataset.l);t.onmouseleave=()=>hi(pin);t.onclick=()=>{pin=pin===+t.dataset.l?-1:+t.dataset.l;hi(pin)};t.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();t.onclick()}}});
  tags.forEach((t,i)=>{const p=paths[i],pt=p.getPointAtLength(p.getTotalLength()*.4);t.setAttribute('transform',`translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`)});
  const NS='http://www.w3.org/2000/svg',speed=[1,.8,.42,.65];
  const P=paths.map((p,i)=>{const L=p.getTotalLength();return{p,L,s:speed[+p.dataset.l],dots:[0,.5].map(o=>{const c=document.createElementNS(NS,'circle');c.setAttribute('r',4);pk.append(c);return{c,o:(o+i*.17)%1}})}});
  const draw=t=>{P.forEach(q=>q.dots.forEach(d=>{const f=(d.o+t*q.s/4200)%1,pt=q.p.getPointAtLength(f*q.L);d.c.setAttribute('cx',pt.x);d.c.setAttribute('cy',pt.y);d.c.setAttribute('opacity',Math.min(1,f*8,(1-f)*8))}))};
  let vis=true,raf;const loop=t=>{draw(t);raf=requestAnimationFrame(loop)};
  new IntersectionObserver(([e])=>{vis=e.isIntersecting;cancelAnimationFrame(raf);if(vis&&!reduce)raf=requestAnimationFrame(loop)}).observe(wan);
  draw(1200);
}

/* open at the section in the address */
const h=location.hash.slice(1);if(h&&document.getElementById(h)){const el=document.getElementById(h);el.classList.add('seen');el.scrollIntoView()}
})();
