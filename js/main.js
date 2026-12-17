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
mb.onclick=()=>{const n=root.dataset.mode==='dark'?'light':'dark';if(!document.startViewTransition||reduce){setM(n);return}const r=mb.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,R=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));const t=document.startViewTransition(()=>setM(n));t.ready.then(()=>root.animate({clipPath:[`circle(0px at ${x}px ${y}px)`,`circle(${R}px at ${x}px ${y}px)`]},{duration:700,easing:'cubic-bezier(.16,1,.3,1)',pseudoElement:'::view-transition-new(root)'})).catch(()=>{})};mb.setAttribute('aria-label',root.dataset.mode==='dark'?'Switch to light mode':'Switch to dark mode');

/* tabs: jobs and projects */
$$('[role=tablist]').forEach(tl=>{
  const tabs=$$('[role=tab]',tl);const ind=document.createElement('span');ind.className='ind';ind.setAttribute('aria-hidden','true');tl.prepend(ind);
  const place=()=>{const b=tl.querySelector('[aria-selected=true]');if(!b||!b.offsetParent)return;Object.assign(ind.style,{top:b.offsetTop+'px',left:b.offsetLeft+'px',width:b.offsetWidth+'px',height:b.offsetHeight+'px'})};place();addEventListener('resize',place);new ResizeObserver(place).observe(tl);
  const sel=(b,f)=>{const old=tabs.findIndex(x=>x.getAttribute('aria-selected')==='true'),dir=tabs.indexOf(b)>=old?1:-1;tabs.forEach(x=>{const on=x===b;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;const p=document.getElementById(x.getAttribute('aria-controls'));p.hidden=!on;p.classList.toggle('on',on);if(on)p.style.setProperty('--dir',dir)});place();if(f)b.focus();b.scrollIntoView({block:'nearest',inline:'nearest'})};
  tabs.forEach((b,i)=>{b.onclick=()=>sel(b);b.onkeydown=e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();sel(tabs[(i+d+tabs.length)%tabs.length],1)}else if(e.key==='Home'){e.preventDefault();sel(tabs[0],1)}else if(e.key==='End'){e.preventDefault();sel(tabs.at(-1),1)}}});
});
$$('.thumbs').forEach(th=>th.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const im=$('.view img',th.closest('.pane'));$$('button',th).forEach(x=>x.setAttribute('aria-pressed',x===b));im.classList.add('sw8');setTimeout(()=>{im.src=b.dataset.src;im.alt=b.dataset.alt;const show=()=>im.classList.remove('sw8');im.complete?requestAnimationFrame(show):im.onload=show},220)}));

/* dialogs */
function openD(d){d.showModal();d.scrollTop=0}
function closeD(d){if(!d.open||d.classList.contains('out'))return;if(reduce){d.close();return}d.classList.add('out');setTimeout(()=>{d.classList.remove('out');d.close()},190)}
$$('dialog').forEach(d=>{d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-x]'))closeD(d)});d.addEventListener('cancel',e=>{e.preventDefault();closeD(d)})});
$$('.cert').forEach(c=>c.onclick=()=>{const d=$('#lb');$('#lb-t').textContent=c.dataset.t;const b=$('.lbb',d);b.innerHTML='';
  if(c.dataset.f){const i=new Image();i.src='img/'+c.dataset.f;i.alt='Certificate: '+c.dataset.t;b.append(i)}else{const s=document.createElement('i');s.className='seal';b.append(s)}
  const p=document.createElement('p');p.textContent=c.dataset.s+(c.dataset.f?'':' Available on request.');b.append(p);openD(d)});

/* print the resume without the modal backdrop */
let wasModal=false;addEventListener('beforeprint',()=>{const d=$('#cv');if(d.open){wasModal=true;d.close();d.show()}});addEventListener('afterprint',()=>{const d=$('#cv');if(wasModal){wasModal=false;d.close();d.showModal()}});
/* phone number only on request */
const ph=$('#ph');ph.onclick=()=>{ph.outerHTML='<a href="tel:+6289677966078"><span>Phone</span><b>+62 896 7796 6078</b></a>'};

/* time in current role */
$$('[data-since]').forEach(e=>{const[y,m]=e.dataset.since.split('-').map(Number),d=new Date(),n=Math.max(1,(d.getFullYear()-y)*12+d.getMonth()+1-m),a=n/12|0,b=n%12;e.textContent=[a&&a+(a>1?' years':' year'),b&&b+(b>1?' months':' month')].filter(Boolean).join(' ')});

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


/* spotlight on cards */
document.addEventListener('pointermove',e=>{const c=e.target.closest&&e.target.closest('.card');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px')},{passive:true});

/* background mesh */
(()=>{const cv=$('#mesh');if(!cv||reduce)return;const x=cv.getContext('2d');let W,H,D,N=[],on=true;
  const size=()=>{D=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*D;cv.height=H*D;x.setTransform(D,0,0,D,0,0);const n=Math.round(Math.min(46,W*H/32000));N=Array.from({length:n},()=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.18,vy:(Math.random()-.5)*.18}))};
  size();addEventListener('resize',size);document.addEventListener('visibilitychange',()=>{on=!document.hidden;if(on)requestAnimationFrame(f)});
  function f(){if(!on)return;const cs=getComputedStyle(root),rose=cs.getPropertyValue('--rose').trim(),ln=cs.getPropertyValue('--line2').trim();x.clearRect(0,0,W,H);
    for(const p of N){p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1}
    x.lineWidth=1;for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const a=N[i],b=N[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<170){x.globalAlpha=(1-d/170)*.5;x.strokeStyle=ln;x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.stroke()}}
    x.globalAlpha=.55;N.forEach((p,i)=>{x.fillStyle=i%7?ln:rose;x.beginPath();x.arc(p.x,p.y,i%7?1.6:2.4,0,7);x.fill()});x.globalAlpha=1;requestAnimationFrame(f)}
  requestAnimationFrame(f)})();

/* switch: skills as ports */
(()=>{const sw=$('.sw');if(!sw)return;const rd=$('#rd'),cards=$$('.skg .card'),base=rd.textContent;
  const show=b=>{if(!b||b.classList.contains('off')){rd.textContent=base;return}rd.innerHTML=`Gi1/0/${b.dataset.n}&nbsp;&nbsp;<b>${b.dataset.s}</b>&nbsp;&nbsp;${b.dataset.gn}&nbsp;&nbsp;<span style="color:var(${b.classList.contains('d')?'--led':'--rose'})">${b.classList.contains('d')?'up, daily use':'up'}</span>`};
  const grp=g=>{sw.classList.toggle('f',g!=null);$$('.pt',sw).forEach(p=>p.classList.toggle('hl',g!=null&&p.dataset.g===g));cards.forEach(c=>c.classList.toggle('hl',c.dataset.g===g))};
  $$('.pt[data-s]',sw).forEach(b=>{b.onmouseenter=b.onfocus=()=>{show(b);grp(b.dataset.g)};b.onmouseleave=b.onblur=()=>{show();grp(null)};b.onclick=()=>show(b)});
  cards.forEach(c=>{c.onmouseenter=()=>{grp(c.dataset.g);rd.textContent=`${c.querySelector('h3').textContent}: ports ${$$('.pt[data-g="'+c.dataset.g+'"]',sw).map(p=>+p.dataset.n).sort((a,b)=>a-b).join(', ')}`};c.onmouseleave=()=>{grp(null);rd.textContent=base}});})();

/* console */
const T=(()=>{const out=$('#out'),cmd=$('#cmd'),form=$('#cli');if(!out)return null;
  const P='rizka-sakha#';let hist=[],hi=0,auto=true,busy=false;
  const esc=t=>t.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  const line=(t,c='o')=>{const d=document.createElement('div');d.className=c;d.innerHTML=t;out.append(d);out.scrollTop=out.scrollHeight;return d};
  const pad=(s,n)=>String(s).padEnd(n);
  const wait=ms=>new Promise(r=>setTimeout(r,reduce?0:ms));
  const go2=id=>setTimeout(()=>go(id),reduce?0:500);
  const C={
    'help':()=>[['Commands','h'],...[['show version','who I am'],['traceroute career','the path of my career'],['show lldp neighbors','vendors I configure'],['show interfaces','my skill set'],['show certificates','certificates and training'],['ping rizka','contact details'],['open <section>','about, experience, skills, projects, education, contact'],['resume','open the one-page resume'],['theme','switch light and dark'],['clear','clear the screen']].map(([a,b])=>['  '+pad(a,22)+'<span style="color:var(--faint)">'+b+'</span>','o'])],
    'show version':()=>[['Rizka Dwi Sakha, Network Engineer','h'],['  Location       Jakarta, Indonesia'],['  Current role   Network Engineer, PT Swadharma Duta Data'],['  Uptime         '+($('[data-since]')?.textContent||'')+' in this role'],['  Education      D3 Telecommunication Engineering, PNJ, GPA 3.40'],['  Languages      Indonesian (native), English (intermediate)']],
    'traceroute career':async()=>{line('traceroute to network-engineer, 4 hops max');const H=[['Radio Republik Indonesia','Radio Technician','Aug 2023'],['PT PLN Icon Plus','Network Technician','Oct 2023'],['PT Integrasi Jaringan Ekosistem','Admin IT Support','Mar 2025'],['PT Swadharma Duta Data','Network Engineer','Jun 2025']];
      for(let i=0;i<H.length;i++){await wait(380);const h=H[i],nw=out.clientWidth<600,now=i===3?'  <span class="r">*now</span>':'';line(nw?` ${i+1}  ${h[0]}\n    ${h[1]}, ${h[2]}${now}`:` ${i+1}  ${pad(h[0],32)}${pad(h[1],20)}${h[2]}${now}`,i===3?'c':'o')}await wait(200);return[['Trace complete. Type <b class="r">open experience</b> for details.','k']]},
    'show lldp neighbors':()=>[['Device ID   Capability       Work done','h'],['Cisco       Router, Switch   ports, IP, VLAN'],['Huawei      Router, Switch   ports, IP, VLAN'],['Aruba       Router, Switch   ports, IP, VLAN'],['Total entries displayed: 3','k']],
    'show interfaces':()=>[['Interface   Status  Skills','h'],...[['Gi0/1','LAN/WAN, IP addressing, VLAN, OSPF, EIGRP, RIP'],['Gi0/2','MPLS, SD-WAN, VSAT, Starlink'],['Gi0/3','Cisco, Huawei, Aruba configuration'],['Gi0/4','Troubleshooting, escalation, SLA reconciliation'],['Gi0/5','Fiber optic, splicing, RF coverage testing'],['Gi0/6','Wireshark, Packet Tracer, PuTTY, SolarWinds'],['Gi0/7','C/C++, Python, Kotlin, IoT, web']].map(([a,b])=>[`${pad(a,12)}<span class="k">up</span>      ${b}`])],
    'show certificates':()=>[['Certificates and training','h'],['  BNSP       Internet of Things Application Engineering, 2024'],['  Udemy      CCNA 200-301 course, 2025'],['  MySkill    Microsoft Excel, 2025; Making Design System, 2024'],['  Edspert    Web Development, 2024; Excel pivot tables, 2024'],['  Internships  PT PLN Icon Plus, 2024; RRI, 2023']],
    'ping rizka':async()=>{line('Type escape sequence to abort.');line('Sending 5, 100-byte ICMP Echos to rizka, timeout is 2 seconds:');const d=line('','k');for(let i=0;i<5;i++){await wait(220);d.textContent+='!'}return[['Success rate is 100 percent (5/5)','k'],['  Email      <a href="mailto:rzkadwisakha@gmail.com" class="r">rzkadwisakha@gmail.com</a>'],['  LinkedIn   <a href="https://www.linkedin.com/in/rizkadwisakha" target="_blank" rel="noopener noreferrer" class="r">linkedin.com/in/rizkadwisakha</a>'],['  WhatsApp   <a href="https://wa.me/6289677966078" target="_blank" rel="noopener noreferrer" class="r">send a message</a>']]},
    'resume':()=>{openD($('#cv'));return[['Opening resume.','k']]},
    'theme':()=>{mb.click();return[['Theme set to '+root.dataset.mode+'.','k']]},
    'clear':()=>{out.innerHTML='';return[]}
  };
  const alias={'sh ver':'show version','show ver':'show version','whoami':'show version','tracert career':'traceroute career','traceroute':'traceroute career','sh lldp nei':'show lldp neighbors','show lldp nei':'show lldp neighbors','show cdp neighbors':'show lldp neighbors','sh cdp nei':'show lldp neighbors','show interfaces status':'show interfaces','sh int status':'show interfaces','sh int':'show interfaces','show int':'show interfaces','sh cert':'show certificates','ping':'ping rizka','?':'help','cls':'clear'};
  async function run(raw,typed){
    const q=raw.trim().toLowerCase().replace(/\s+/g,' ');if(!q)return;if(busy)return;busy=true;
    if(!typed)line(`<b>${P}</b> ${esc(raw)}`,'c');
    const k=alias[q]||q;let r;
    if(k.startsWith('open ')){const id=k.slice(5).replace('certificates','education').replace('current role','now');if(document.getElementById(id)&&$('.slide#'+id)){r=[[`Opening ${id}.`,'k']];go2(id)}else r=[['% Unknown section. Try: about, experience, skills, projects, education, contact','e']]}
    else if(C[k])r=await C[k]();else r=[[`% Invalid input detected at '^' marker. Type <b class="r">help</b>.`,'e']];
    (r||[]).forEach(([t,c])=>line(t,c));busy=false}
  async function typeRun(c){const d=line(`<b>${P}</b> <span></span><i class="caret"></i>`,'c'),s=d.querySelector('span');for(const ch of c){if(!auto){d.remove();return false}s.textContent+=ch;await wait(55+Math.random()*50)}d.querySelector('.caret').remove();await wait(250);await run(c,true);return true}
  form.onsubmit=e=>{e.preventDefault();auto=false;const v=cmd.value;if(v.trim()){hist.push(v);hi=hist.length}cmd.value='';run(v)};
  cmd.addEventListener('keydown',e=>{if(e.key==='ArrowUp'){e.preventDefault();if(hi>0)cmd.value=hist[--hi]}else if(e.key==='ArrowDown'){e.preventDefault();hi=Math.min(hist.length,hi+1);cmd.value=hist[hi]||''}else if(e.key==='Tab'){const v=cmd.value.toLowerCase();if(!v)return;const m=Object.keys(C).concat(['open about','open experience','open skills','open projects','open education','open contact']).find(x=>x.startsWith(v));if(m){e.preventDefault();cmd.value=m}}});
  cmd.addEventListener('focus',()=>{auto=false});
  $$('[data-cmd]').forEach(b=>b.onclick=()=>{auto=false;run(b.dataset.cmd)});
  const clk=$('#clk');const tick=()=>{clk.textContent=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Jakarta',hour:'2-digit',minute:'2-digit'}).format(new Date())+' WIB'};tick();setInterval(tick,15000);
  (async()=>{line('<span class="k">%LINK-3-UPDOWN:</span> Interface Interview0/1, changed state to up','o');await wait(600);if(!auto)return;if(!await typeRun('show version'))return;await wait(900);if(!await typeRun('traceroute career'))return;await wait(500);if(auto)line('Type <b class="r">help</b> to see every command.','k')})();
  return{run}})();

/* command palette */
(()=>{const d=$('#pal'),q=$('#pq'),ul=$('#pl');let sel=0,list=[];
  const dl=$('a[download]');
  const A=[...$$('.slide').map(s=>({t:'Go to '+(s.querySelector('h1,h2')?.textContent.replace('Thank you.','Contact')||s.id),k:'Section',f:()=>go(s.id)})),
    {t:'View resume',k:'Action',f:()=>openD($('#cv'))},...(dl?[{t:'Download CV (PDF)',k:'Action',f:()=>dl.click()}]:[]),
    {t:'Switch light or dark theme',k:'Action',f:()=>mb.click()},{t:'Present full screen',k:'Action',f:full},
    {t:'Email Rizka',k:'Contact',f:()=>location.href='mailto:rzkadwisakha@gmail.com'},{t:'Open LinkedIn profile',k:'Contact',f:()=>open('https://www.linkedin.com/in/rizkadwisakha','_blank','noopener')},
    ...['traceroute career','show lldp neighbors','ping rizka'].map(c=>({t:'Run in console: '+c,k:'Console',f:()=>{go('hello');T&&setTimeout(()=>T.run(c),reduce?0:600)}}))];
  const draw=()=>{const v=q.value.toLowerCase().trim();list=A.filter(a=>!v||(a.t+' '+a.k).toLowerCase().includes(v));sel=Math.min(sel,Math.max(0,list.length-1));
    ul.innerHTML=list.length?list.map((a,i)=>`<li role="option" id="po${i}" aria-selected="${i===sel}">${a.t}<span>${a.k}</span></li>`).join(''):'<li class="empty">No match. Try “skills” or “resume”.</li>';q.setAttribute('aria-activedescendant',list.length?'po'+sel:'');ul.querySelector('[aria-selected=true]')?.scrollIntoView({block:'nearest'})};
  const exec=i=>{const a=list[i];if(!a)return;d.close();a.f()};
  const openP=()=>{q.value='';sel=0;draw();d.showModal();q.focus()};
  $('#kbtn').onclick=openP;
  addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();d.open?d.close():openP()}else if(e.key==='/'&&!anyOpen()&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){e.preventDefault();openP()}});
  q.oninput=()=>{sel=0;draw()};
  q.onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();sel=(sel+1)%Math.max(1,list.length);draw()}else if(e.key==='ArrowUp'){e.preventDefault();sel=(sel-1+list.length)%Math.max(1,list.length);draw()}else if(e.key==='Enter'){e.preventDefault();exec(sel)}};
  ul.onclick=e=>{const li=e.target.closest('li[role=option]');if(li)exec(+li.id.slice(2))};
  ul.onmousemove=e=>{const li=e.target.closest('li[role=option]');if(li&&+li.id.slice(2)!==sel){sel=+li.id.slice(2);draw()}};})();
/* staged reveal */
const RV='.sh,.kick,.hero .big,.acts,.facts,.term,.photo,.about h2,.about .big,.about .body,.grid4>div,.pair,.duty>.card,.stack,.route,.panes,.sw,.skg>.card,.uni,.cert,.thanks h2,.thanks .big,.links';
slides.forEach(sl=>{let i=0;$$(RV,sl).forEach(e=>{if(e.closest('.rv'))return;e.classList.add('rv');e.style.setProperty('--d',Math.min(i++*0.06,0.75)+'s')})});
/* numbers count up */
const cnt=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;cnt.unobserve(e.target);const el=e.target,end=parseFloat(el.dataset.v),dec=(el.dataset.v.split('.')[1]||'').length,t0=performance.now(),D=1300;if(reduce)return;
  const step=t=>{const k=Math.min(1,(t-t0)/D),v=end*(1-Math.pow(1-k,4));el.textContent=v.toFixed(dec);if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}),{threshold:.6});
$$('.grid4 b,.gpa b').forEach(b=>{b.dataset.v=b.textContent.trim();if(!reduce)b.textContent=(0).toFixed((b.dataset.v.split('.')[1]||'').length);cnt.observe(b)});
/* switch ports come up one by one */
const swb=$('.sw');if(swb){$$('.pt',swb).forEach(p=>{const n=+p.dataset.n;p.style.setProperty('--d',(((n-1)>>1)*0.035+(n%2?0:0.02))+'s')});
  new IntersectionObserver(([e],o)=>{if(!e.isIntersecting)return;o.disconnect();swb.classList.add('live');const rd=$('#rd'),b=rd.textContent;rd.textContent='%SYS-5-RESTART: bringing ports up...';setTimeout(()=>{if(rd.textContent.startsWith('%SYS'))rd.textContent='%LINK-3-UPDOWN: 45 ports up. Point at a port to read it.'},reduce?0:1300)},{threshold:.4}).observe(swb)}
/* progress line */
const deck=$('#deck');let pq=0;const prog=()=>{pq=0;const sc=getComputedStyle(deck).position==='fixed'?deck:document.scrollingElement;const m=sc.scrollHeight-sc.clientHeight;$('.top').style.setProperty('--p',m>0?(sc.scrollTop/m).toFixed(4):0)};
[deck,window].forEach(t=>t.addEventListener('scroll',()=>{if(!pq)pq=requestAnimationFrame(prog)},{passive:true}));prog();

/* open at the section in the address */
const h=location.hash.slice(1);if(h&&document.getElementById(h)){const el=document.getElementById(h);el.classList.add('seen');el.scrollIntoView()}
})();
