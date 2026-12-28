// Fictional preview. One entry supplies the directory, portrait and theatre programme.
(()=>{
const talks=[
 ['Mei Lau','Hong Kong','09:30','Can Python hear a city?','Mei builds tiny audio recorders and maps the sounds of her neighbourhood.','Turn a tram recording into a spectrogram with NumPy, then find the bell among the rumble of passing traffic.'],
 ['Ravi Nair','Kuala Lumpur','11:00','A database in your pocket','Ravi writes offline tools for community libraries.','Build a lending catalogue with SQLite and learn what happens when two volunteers check out the same book.'],
 ['Ayu Putri','Jakarta','14:00','Drawing with generators','Ayu teaches creative coding through textile patterns.','Weave a repeating pattern from a handful of Python generators and export the result as vector artwork.'],
 ['Jun Park','Seoul','09:30','When the event loop stalls','Jun maintains a service that tracks the arrival of city buses.','Investigate a slow asyncio service using task stacks and a clock. See what changes when a single blocking call moves off the loop.'],
 ['Lila Santos','Manila','11:00','Fifty lines of weather','Lila runs coding sessions for young citizen scientists.','Read a week of rain gauge measurements with the standard library and plot the gaps that a daily average can hide.'],
 ['Niran Chai','Bangkok','14:00','Tests that tell a story','Niran helps first-time contributors get comfortable with open source.','Follow a bug from an issue report to a failing pytest example and a pull request that explains the fix.']
];
const el=s=>document.querySelector(s), many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const sessions=el('.sessions');
function portrait(i){
 const skin=['#ffbb8c','#bc6842','#db8655','#ffbd8f','#c4774a','#e69661'][i];
 const shirt=['#e35357','#15757b','#583778','#3272aa','#cc4557','#386a61'][i];
 const hair=['M15 51Q6 7 49 7Q89 5 84 54Q70 48 60 26Q50 43 15 51','M17 51Q3 38 13 28Q9 12 31 12Q42 -3 57 9Q81 2 83 24Q99 32 82 54L75 35Q57 42 31 31Z','M13 52Q10 6 49 6Q93 6 85 56L73 48Q55 43 42 23Q37 43 13 52','M16 52Q-1 21 26 16Q61 -9 81 21Q92 30 82 54L70 30L60 42L64 27Q50 42 24 43Z','M13 61Q-3 9 50 7Q95 7 86 55L76 48L70 31L66 43L29 43L30 35L21 51Z','M17 50Q6 34 17 18Q28 1 55 8L78 4L74 12Q93 24 82 51L72 30L28 34Z'][i];
 return `<svg viewBox="0 0 100 110" aria-hidden="true" fill="#201829">
 ${[0,2,4].includes(i)?'<rect x="12" y="22" width="76" height="83" rx="30"/>':''}
 <path fill="${shirt}" d="M1 112Q6 80 50 81T99 112"/><path fill="${skin}" d="M40 70H60V86Q50 99 40 86Z"/>
 <path d="M24 88L43 104L49 94L57 104L77 87L64 82L50 93L36 82Z" fill="#ffe3b6"/>
 <g fill="${skin}"><circle cx="20" cy="54" r="8"/><circle cx="80" cy="54" r="8"/><rect x="20" y="17" width="60" height="65" rx="29"/></g>
 <path d="${hair}"/>${i===1?'<path d="M21 55Q30 74 50 67Q70 74 79 55Q78 84 50 84Q24 84 21 55"/>':''}
 <g stroke="#36202c" fill="none" stroke-width="2" stroke-linecap="round"><path d="M30 48q5-3 11-1M59 47q6-2 11 1M49 54l-2 7h4"/>
 ${i%2?'<circle cx="35" cy="55" r="11"/><circle cx="65" cy="55" r="11"/><path d="M46 54h8"/>':''}
 </g><path stroke="${i===1?'#ffe4b3':'#9d3c35'}" stroke-width="2" fill="none" d="M43 67Q50 74 57 66"/>
 <circle cx="36" cy="55" r="2.6"/><circle cx="64" cy="55" r="2.6"/></svg>`;
}
const reel=el('.reel'), roster=el('.roster'), days=[...el('.days').children];
const previous=el('.switch button'),next=el('.switch button:last-child');
const count=talks.length,number=i=>String(i+1).padStart(2,'0');
const colours=['#983045','#146679','#683d76','#b73e29','#166555','#375391'];
const motion=()=>document.documentElement.classList.contains('pinned');
reel.innerHTML=talks.map(([name,city,time,title,bio],i)=>`
 <div class="film" role="group" aria-roledescription="slide" aria-label="${i+1} of ${count}" style="--ink:${colours[i]}">
  <button class="poster" aria-label="${name}, ${title}. Show biography">
   ${portrait(i)}<span class="origin">${city}</span><span class="serial">${number(i)}</span>
   <span class="caption"><span class="byline">${name}</span><span class="talk">${title}</span>
   <span class="stamp">Day ${1+Math.floor(i/3)} · ${time} SGT <span>Bio ↻</span></span></span>
  </button>
  <div class="reverse" inert>
   <button class="return" aria-label="Return to ${name}’s portrait">↶ Portrait</button>
   <span class="byline">${name}</span><p>${bio}</p>
   <a href="#schedule" data-slot="${i}">View talk →</a>
  </div>
 </div>`).join('');
roster.innerHTML=talks.map(([name],i)=>`<option value="${i}">${number(i)} · ${name}</option>`).join('');
const cards=[...reel.children];
let current=Math.min(2,count-1),drag=null,blockClick=false;
function turn(card,open,focus=false){
 const [front,back]=card.children;
 card.classList.toggle('turned',open);
 front.inert=open;
 back.inert=!open;
 if(focus)(open?back.querySelector('button'):front).focus({preventScroll:true});
}
function show(i,flip=false,focus=false){
 if(i<0||i>=count)return;
 current=i;
 cards.forEach((card,n)=>{
  const d=n-current,dist=Math.abs(d);
  card.style.setProperty('--step',d);
  card.style.setProperty('--scale',dist ? .84 : 1);
  card.style.zIndex=count-dist;
  card.style.opacity=dist<2?1:dist===2 ? .48 : 0;
  card.style.filter=dist?'brightness(.68)':'none';
  card.inert=dist>2;
  card.firstElementChild.tabIndex=dist?-1:0;
  turn(card,n===current&&flip,focus&&n===current);
 });
 previous.disabled=i===0;
 next.disabled=i===count-1;
 roster.value=String(i);
 el('.counter').textContent=number(i)+' / '+number(count-1);
 el('.announce').textContent=talks[i][0]+', '+talks[i][3];
}
cards.forEach((card,i)=>{
 card.firstElementChild.onclick=e=>{
  if(i===current)turn(card,true,true);
  else show(i,false,e.detail===0);
 };
 card.querySelector('.return').onclick=()=>turn(card,false,true);
});
previous.onclick=()=>show(current-1);
next.onclick=()=>show(current+1);
roster.onchange=()=>show(Number(roster.value));
el('.salon').addEventListener('keydown',e=>{
 if(e.target===roster||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='Escape')turn(cards[current],false,true);
 const i=({ArrowLeft:current-1,ArrowRight:current+1,Home:0,End:count-1})[e.key];
 if(i>=0&&i<count){e.preventDefault();show(i,false,true)}
});
// Keep vertical gestures native. Horizontal drags and trackpad swipes
// move the gallery, with only one card change per trackpad gesture.
let lastWheel=0,delta=0,stepped=false;
reel.addEventListener('wheel',e=>{
 if(e.ctrlKey||Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;
 const now=performance.now();
 if(now-lastWheel>165||e.deltaX*delta<0){delta=0;stepped=false}
 lastWheel=now;
 delta+=e.deltaX*(e.deltaMode?20:1);
 if(!stepped&&Math.abs(delta)>26){stepped=true;show(current+Math.sign(delta))}
},{passive:true});
reel.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 blockClick=false;drag={x:e.clientX,y:e.clientY,id:e.pointerId};
};
reel.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const dx=e.clientX-drag.x;
 if(!blockClick&&Math.abs(dx)>10&&Math.abs(dx)>Math.abs(e.clientY-drag.y)){
  blockClick=true;reel.setPointerCapture(e.pointerId);
 }
 if(blockClick&&motion())reel.style.translate=Math.max(-90,Math.min(90,dx*.48))+'px';
};
reel.onpointercancel=()=>{drag=null;reel.style.translate=''};
reel.onpointerup=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const dx=e.clientX-drag.x;
 if(blockClick&&Math.abs(dx)>35)show(current-Math.sign(dx));
 drag=null;reel.style.translate='';
};
reel.addEventListener('click',e=>{
 if(blockClick&&e.detail){e.preventDefault();e.stopImmediatePropagation()}
},true);
function day(d,selected=-1){
 days.forEach((btn,n)=>btn.setAttribute('aria-pressed',d===n));
 sessions.innerHTML=many(3,k=>{
  const i=d*3+k,[name,,time,title,,abstract]=talks[i];
  return `<details name="performance" ${selected===i?'open':''}><summary><time>${time}</time><span>${title}<small>${name}</small></span></summary>
  <div class="synopsis"><p>${abstract}</p><a href="#speakers" data-person="${i}">Meet ${name} ↑</a></div></details>`;
 });
}
days.forEach((btn,i)=>btn.onclick=()=>day(i));
reel.addEventListener('click',e=>{
 const link=e.target.closest('a');
 if(!link||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 const selected=+link.dataset.slot;
 e.preventDefault();
 if(location.hash!=='#schedule')history.pushState(null,'','#schedule');
 day(Math.floor(selected/3),selected);
 const schedule=el('#schedule');
 schedule.focus({preventScroll:true});
 const talk=sessions.querySelector('details[open]');
 // Read layout offsets, independent of the animated theatre transform.
 const overflow=Math.max(0,talk.getBoundingClientRect().bottom-el('.theatre').getBoundingClientRect().top-innerHeight+32);
 window.scrollTo({top:scrollY+schedule.getBoundingClientRect().top+overflow,behavior:motion()?'smooth':'instant'});
});
sessions.addEventListener('click',e=>{
 const link=e.target.closest('a');
 if(link)show(+link.dataset.person,true);
});
show(current);day(0);
function theatre(){
 const rosette=many(12,i=>`<path transform="rotate(${30*i})" d="M0 0Q-13-20 0-29Q13-20 0 0M0-10V-23" stroke="#ffc269" fill="#802d22"/>`);
 const puppet=`<path d="M170 325L145 850" stroke="#2e1320" stroke-width="7"/>
 <path d="M169 267Q74 258 50 149Q39 71 134 34Q107 72 193 99Q256 118 246 182L213 229L193 237L214 291L186 330L130 298Z"/>
 <path d="M233 170Q242 206 302 239L251 228L257 244L239 257L214 248L192 280L181 233Z" fill="#341320"/>
 <path d="M215 197Q231 193 244 207Q215 215 215 197M239 233L254 238" fill="#ffe3a0"/>
 <path d="M105 240Q13 196 10 78Q44 152 96 146Q70 99 162 12Q125 90 211 117Q149 112 138 175Z" fill="url(#wax)"/>
 <path d="M155 188Q174 95 242 148L251 171Q202 144 183 216Z" fill="#963626"/>
 ${many(9,i=>`<circle cx="${111+15*i}" cy="${226-12*i+0.8*i*i}" r="5" fill="#ffde8d"/>`)}
 <path d="M152 274Q82 322 121 394L82 497Q173 545 248 469L183 372Q224 354 204 295Z"/>
 <path d="M120 375L184 421L224 392L233 428L190 454L110 412Z" fill="#973721"/>
 <path d="M100 414Q34 510 48 653L14 743H294L234 630L243 475L184 443Z" fill="url(#wax)"/>
 <path d="M51 646Q115 593 231 640M45 682Q115 629 250 677M39 701Q120 652 266 699M107 473Q59 570 128 609Q215 642 185 525Q147 461 125 523Q104 568 165 567" fill="none" stroke-width="5"/>
 <g class="arm"><path d="M310 385L374 838" stroke="#391623" stroke-width="4"/>
 <path d="M153 314Q186 342 226 448L293 388Q295 352 330 342L315 369L348 352L317 392L230 481Q217 493 206 464L138 335Z"/>
 <circle cx="222" cy="459" r="10" fill="#ffbe54"/></g>
 <path d="M127 313L47 452L141 552L168 579L103 555L20 461L18 442L104 300Z"/>
 ${[[110,158,1.45],[172,200,.8],[127,321,1.1],[158,416,.65],[34,450,.59],[118,660,.83]].map(([x,y,s])=>`<g transform="translate(${x} ${y}) scale(${s})">${rosette}<circle r="8" fill="#ffe39c"/></g>`).join('')}`;
 return `<svg width="0" height="0"><defs>
 <pattern id="wax" width="62" height="62" patternUnits="userSpaceOnUse"><rect width="62" height="62" fill="#351321"/><g transform="translate(31 31)">${many(4,i=>`<path transform="rotate(${90*i})" d="M0 0Q-4-25 29-29Q25 4 0 0M8-8L21-21" fill="#75291f" stroke="#f6af56" stroke-width="2"/>`)}<circle r="4" fill="#ffdc84"/></g></pattern></defs></svg>
 ${many(2,i=>`<svg class="shadow" viewBox="0 0 380 800" fill="#230e1a" stroke="#db8542" stroke-width="2" stroke-linejoin="round"><g class="figure">${puppet}</g></svg>`)}
 <div class="embers">${many(22,i=>`<i style="left:${i*37%100}%;animation-delay:-${i*1.7}s"></i>`)}</div>`;
}
// The anchor articles never move. Translate their inner sets so fragment
// navigation and the position of the programme rows remain predictable.
const speakers=el('#speakers'),schedule=el('#schedule'),cinema=el('.cinema');
const stage=el('.stage'),theatreSet=el('.theatre'),fold=el('.fold');
const night=el('.kowloon'),titles=el('.titles'),beam=el('.beam'),taxi=el('.roadside');
const clamp=t=>Math.max(0,Math.min(1,t));
function step(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
let layers,loading=false,queued=false,active=false;
function prepareStage(){
 if(!stage.hasChildNodes())stage.innerHTML=theatre();
}
// Reuse the original Alishan print, grouping its existing contours by depth.
async function loadFold(){
 if(loading||!motion())return;
 loading=true;
 try{
  const response=await fetch('taiwan-alishan.svg');
  if(!response.ok)throw Error('Alishan unavailable');
  const svg=new DOMParser().parseFromString(await response.text(),'image/svg+xml').documentElement;
  const far=[...svg.querySelector('#tw-far').children];
  const cuts=far.map((item,i)=>item.id.startsWith('tw-ridge-')?i:-1).filter(i=>i>=0);
  if(cuts.length!==4)throw Error('Missing ridge layers');
  const group=nodes=>{
   const g=document.createElementNS(svg.namespaceURI,'g');
   g.append(...nodes);return g;
  };
  const [defs,,trees,bridge,lights,train,ground,tea,hut,cypress]=svg.children;
  const sky=group(far.slice(0,cuts[0]));
  const ridges=cuts.map((start,i)=>group(far.slice(start,cuts[i+1])));
  const parts=[...ridges,trees,group([bridge,lights,train]),group([ground,tea,hut,cypress])];
  svg.replaceChildren(defs,sky,...parts);
  svg.setAttribute('preserveAspectRatio','none');
  fold.prepend(svg);
  layers={sky,parts,svg};
  requestUpdate();
 }catch{
  // The street still fades in if the optional layered print is unavailable.
  loading=false;
 }
}
function render(){
 queued=false;
 const h=innerHeight,r=speakers.getBoundingClientRect();
 const live=motion();
 const incoming=live?clamp(1-r.top/h):1;
 const outgoing=live?clamp(1-r.bottom/h):0;
 const entry=step(.59,.95,incoming),exit=step(.10,.6,outgoing);
 const reveal=step(.22,.77,outgoing);
 if(r.bottom<h*1.3)prepareStage();
 if(r.top<h*2&&r.top>0&&!loading)loadFold();
 const hold=h>=620?Math.max(0,r.height-h):0;
 const travel=Math.min(-r.top,hold)+Math.max(0,h-r.bottom);
 cinema.style.transform=live&&r.top<h&&r.bottom>0?'translateY('+travel+'px)':'';
 cinema.style.opacity=live?step(0,layers ? .18 : .86,incoming):1;
 cinema.style.visibility=live&&(r.top>=h||r.bottom<=0)?'hidden':'';
 cinema.style.pointerEvents=entry>.68&&exit<.4?'':'none';
 night.style.transform=incoming<1?'scale('+(1+.12*(1-step(.12,.96,incoming)))+')':'';
 night.style.opacity=.32+.68*step(.32,.86,incoming);
 fold.hidden=!layers||incoming>=.95||incoming<=0;
 if(!fold.hidden){
  const {sky,parts,svg}=layers;
  // Match the framing of the live Taiwan canvas, including the phone crop.
  const scale=Math.max(r.width/1440,h/900);
  const width=1440*scale,height=900*scale;
  const left=(r.width-width)*(r.width<=h ? .738 : .50),top=(h-height)*.435;
  svg.style.cssText='width:'+width+'px;height:'+height+'px;left:'+left+'px;top:'+top+'px';
  const pulse=Math.sin(incoming*102)*Math.sin(Math.PI*step(.08,.29,incoming))*4;
  sky.style.opacity=1-step(.08,.51,incoming);
  const pivot=(h*.89-top)/scale;
  parts.forEach((node,i)=>{
   const z=step(.13+.045*i,.59+.05*i,incoming);
   node.style.transformOrigin='720px '+pivot+'px';
   node.style.transform='translate('+pulse*(i%2?1:-1)+'px,'+pulse+'px) scale('+(1+.08*z)+','+(1-.99*z)+')';
   node.style.opacity=1-step(.75,1,z);
  });
  fold.style.setProperty('--mist',Math.sin(Math.PI*step(.23,.95,incoming)));
  fold.style.setProperty('--track',step(.36,.78,incoming));
 }
 titles.style.opacity=entry*(1-exit);
 titles.style.transform=entry<1||exit?'translate('+((entry-1)*68+exit*75)+'vw,'+((1-entry)*24-exit*31)+'vh)':'';
 taxi.style.opacity=step(.55,.88,incoming)*(1-step(.32,.62,outgoing));
 taxi.style.transform='translateX('+((entry-1)*55+exit*100)+'vw)';
 // Follow the moving headlamp as its cone spreads into a theatre light.
 if(outgoing>0&&outgoing<.8){
  const x=el('.cab').getBoundingClientRect().right;
  beam.style.left=Math.min(innerWidth,x)*(1-reveal)+innerWidth*.5*reveal+'px';
  beam.style.top=(.92-reveal*.42)*h+'px';
  beam.style.transform='translate(-50%,-50%) scale('+(reveal+.14)+')';
 }
 beam.style.opacity=Math.sin(Math.PI*step(.05,.8,outgoing));
 const opening=live&&r.bottom>0;
 theatreSet.style.transform=opening&&r.bottom<h?'translateY('+-r.bottom+'px)':'';
 theatreSet.style.visibility=opening&&reveal===0?'hidden':'';
 theatreSet.style.opacity=opening?reveal:1;
 theatreSet.style.clipPath=opening&&reveal<1?'circle('+(reveal*100)+'vmax at '+(72-22*reveal)+'% '+(90-40*reveal)+'vh)':'';
 stage.querySelectorAll('.shadow').forEach((obj,i)=>{
  obj.style.translate=opening?((i?1:-1)*(1-step(.52,1,outgoing))*115)+'% 0':'';
 });
}
function requestUpdate(){
 if(!queued){queued=true;requestAnimationFrame(render)}
}
const observer=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  if(target===speakers){active=isIntersecting;if(active&&target.getBoundingClientRect().top>0)loadFold()}
  else if(isIntersecting)prepareStage();
 }
 requestUpdate();
},{rootMargin:'125% 0px'});
observer.observe(speakers);observer.observe(schedule);
const playObserver=new IntersectionObserver(entries=>{
 for(const e of entries)e.target.classList.toggle('playing',e.isIntersecting);
},{rootMargin:'10% 0px'});
playObserver.observe(speakers);playObserver.observe(schedule);
addEventListener('scroll',()=>{if(active)requestUpdate()},{passive:true});
addEventListener('resize',requestUpdate);
addEventListener('pageshow',requestUpdate);
new MutationObserver(requestUpdate).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
render();
})();
