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
const reel=el('.reel'),roster=el('.roster'),days=[...el('.days').children];
const count=talks.length, number=i=>String(i+1).padStart(2,'0');
reel.innerHTML=talks.map(([name,city,time,title,bio],i)=>`
 <div class="leaf" role="group" aria-roledescription="slide" aria-label="${i+1} of ${count}">
  <div class="cameo" style="--dye:${['#db7469','#48a9a9','#a276bf','#6388c4','#e59758','#489f83'][i]}">${portrait(i)}</div>
  <div class="profile"><h3>${name}</h3><span>${city}</span>
  <p>${bio}</p><a href="#schedule" data-slot="${i}">${title} ↗</a>
  <small>Day ${1+Math.floor(i/3)} · ${time} SGT · Sample talk</small></div>
 </div>`).join('');
roster.innerHTML=talks.map(([name],i)=>`<button><span>${number(i)}</span>${name}</button>`).join('');
const slides=[...reel.children], options=[...roster.children];
const previous=el('.switch button'),next=el('.switch button:last-child');
let current=-1;
function sync(){
 const progress=reel.scrollTop/(reel.clientHeight||1);
 const index=Math.max(0,Math.min(count-1,Math.round(progress)));
 const still=document.documentElement.classList.contains('halted');
 slides.forEach((slide,i)=>{
  const offset=Math.max(-1,Math.min(1,i-progress));
  slide.style.transform=still?'':`perspective(950px) rotateX(${-offset*48}deg) scale(${1-offset*offset*.13})`;
  slide.style.opacity=1-Math.abs(offset)**2;
 });
 if(current===index)return;
 current=index;
 options.forEach((btn,i)=>{
  btn.setAttribute('aria-pressed',i===index);
  slides[i].inert=i!==index;
 });
 previous.disabled=index===0;
 next.disabled=index===count-1;
 el('.switch span').textContent=number(index)+' / '+number(count-1);
}
function show(i,instant=false){
 const still=instant||document.documentElement.classList.contains('halted');
 reel.scrollTo({top:i*reel.clientHeight,behavior:still?'instant':'smooth'});
 if(still)sync();
}
options.forEach((button,i)=>button.onclick=()=>show(i));
previous.onclick=()=>show(current-1);
next.onclick=()=>show(current+1);
reel.addEventListener('scroll',sync,{passive:true});
new ResizeObserver(()=>show(Math.max(0,current),true)).observe(reel);
reel.onkeydown=e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 const i=({ArrowUp:current-1,ArrowDown:current+1,Home:0,End:count-1})[e.key];
 if(i>=0&&i<count){e.preventDefault();show(i)}
};
// A wheel gesture advances one portrait. Native touch snapping and edge
// chaining remain available, and the rest of the page never captures input.
let accumulated=0,lastWheel=0,advanced=false;
el('.salon').addEventListener('wheel',e=>{
 if(e.ctrlKey||e.shiftKey||!e.cancelable||Math.abs(e.deltaY)<=Math.abs(e.deltaX))return;
 const now=performance.now(),dir=Math.sign(e.deltaY);
 if(now-lastWheel>155||dir*accumulated<0){accumulated=0;advanced=false}
 lastWheel=now;
 if(!advanced&&(current+dir<0||current+dir>=count)){
  // A snapped scroller can consume the boundary wheel even at its limit.
  e.preventDefault();
  window.scrollBy({top:e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?innerHeight:1),behavior:'instant'});
  return;
 }
 e.preventDefault();
 accumulated+=e.deltaY*(e.deltaMode?28:1);
 if(!advanced&&Math.abs(accumulated)>=26){
  advanced=true;
  show(current+dir);
 }
},{passive:false});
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
 const current=+link.dataset.slot;
 e.preventDefault();
 if(location.hash!=='#schedule')history.pushState(null,'','#schedule');
 day(Math.floor(current/3),current);
 const schedule=el('#schedule');
 schedule.focus({preventScroll:true});
 schedule.scrollIntoView();
 const talk=sessions.querySelector('details[open]');
 if(talk.getBoundingClientRect().bottom>innerHeight)talk.scrollIntoView({block:'center'});});
sessions.addEventListener('click',e=>{
 const link=e.target.closest('a');
 if(link)show(+link.dataset.person,true);
});
sync();day(0);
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
// One path changes from a round pearl to the rim of the portrait, then
// folds into a twelve-petal rosette. Its anchors follow the actual layout.
const bridge=document.createElement('div');
bridge.className='transition-jewel';
bridge.setAttribute('aria-hidden','true');
bridge.innerHTML='<svg viewBox="-105 -105 210 210"><path fill-rule="evenodd"/></svg>';
el('#programme').append(bridge);
const rim=bridge.querySelector('path'), stage=el('#schedule'), speakers=el('#speakers');
const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>x*x*(3-2*x);
const mix=(a,b,t)=>a+(b-a)*t;
let pending=false,visible=false;
function transition(){
 pending=false;
 const rect=speakers.getBoundingClientRect(),h=innerHeight;
 if(rect.top>1.6*h||rect.bottom<0||document.documentElement.classList.contains('halted')){
  bridge.hidden=true;return;
 }
 const incoming=rect.top>0;
 const t=incoming?ease(clamp(1-rect.top/(h+el('#packages').offsetHeight))):ease(clamp(1-rect.bottom/h));
 const roll=el('.reel').getBoundingClientRect(),cameo=slides[0].firstElementChild;
 const cx=roll.left+cameo.offsetLeft+cameo.offsetWidth/2,cy=roll.top+roll.height/2;
 const cup=el('[data-tier="Silver"]').getBoundingClientRect(),flower=el('#playbill').getBoundingClientRect();
 const sourceX=cup.left+cup.width/2,sourceY=cup.top+cup.height*.67;
 const radius=cameo.offsetWidth*.54;
 const arc=Math.sin(Math.PI*t);
 const x=incoming?mix(sourceX,cx,t)-innerWidth*.22*arc:mix(cx,innerWidth*.5,t)+innerWidth*.21*arc;
 const y=incoming?mix(sourceY,cy,t)-h*.12*arc:mix(cy,flower.top+flower.height*.5,t);
 const r=incoming?mix(8,radius,t**4):mix(radius,24,t**.42);
 const hole=incoming?95*t:95*(1-t);
 const petals=incoming?0:42*t;
 const opacity=incoming?clamp(t*12)*clamp((1-t)*6):clamp(t*9)*clamp((1-t)*8);
 bridge.hidden=opacity===0;
 if(bridge.hidden)return;
 bridge.style.opacity=opacity;
 bridge.style.transform='translate('+x+'px,'+y+'px) scale('+r/100+') rotate('+(t*120)+'deg)';
 const loop=inner=>'M'+many(96,i=>{
  const a=i*Math.PI/48;
  const size=inner?hole:100-petals*(1-Math.cos(12*a))/2;
  return (size*Math.cos(a)).toFixed(1)+','+(size*Math.sin(a)).toFixed(1)+' ';
 })+'Z';
 rim.setAttribute('d',loop(false)+loop(true));
}
function requestTransition(){
 if(!pending&&visible){pending=true;requestAnimationFrame(transition)}
}
new IntersectionObserver(([entry])=>{
 visible=entry.isIntersecting;
 if(visible)requestTransition();else bridge.hidden=true;
},{rootMargin:'75% 0px'}).observe(speakers);
addEventListener('scroll',requestTransition,{passive:true});
addEventListener('resize',requestTransition);
new MutationObserver(requestTransition).observe(document.documentElement,{attributes:true,attributeFilter:['class']});

const observer=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  target.classList.toggle('playing',isIntersecting);
  if(!isIntersecting)continue;
  const layer=target.firstElementChild;
  if(target.id==='schedule'&&!layer.hasChildNodes())layer.innerHTML=theatre();
 }
},{rootMargin:'10% 0px'});
for(const scene of document.querySelectorAll('#programme article'))observer.observe(scene);
})();
