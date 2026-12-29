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
// Six illustrated headshots, drawn on the same small print grid as the lobby cards.
function portrait(i){
 const [light,base,shade,dark,coat,lapel,hairLight,tilt,width,flip]=[
  ['#ffe1b1','#f2aa7b','#cf6355','#8b3845','#e44839','#922844','#633044',-5,.95,1],
  ['#efac77','#c97847','#984338','#612833','#1a8586','#13516a','#473245',4,1.07,-1],
  ['#ffd098','#e6905c','#ba5542','#823244','#674187','#3e244e','#693344',5,.98,1],
  ['#ffe7c1','#f6b084','#d57561','#95454d','#4679ad','#233663','#3b3452',-3,.94,-1],
  ['#ffd494','#e5965b','#b65146','#843343','#dc5943','#992945','#7e3d3c',-6,1.01,-1],
  ['#ffca91','#df8854','#b75442','#75323a','#357978','#183b50','#805755',3,1,1]
 ][i];
 const ink='#21192b',gold='#ffdc88',id='cast'+i;
 const paint=(d,c=ink,o=1)=>`<path fill="${c}" opacity="${o}" d="${d}"/>`;
 const line=(d,c=ink,w=.7)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
 const dot=(cx,cy,r,c)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}"/>`;
 const woman=i%2===0;
 const back=[
  'M18 34C17 12 34 3 53 5S83 18 82 44Q81 70 89 75Q84 79 68 77L62 83H26L22 74L20 78Q13 78 11 75Q20 71 18 34',
  'M21 43Q12 39 18 31C9 20 23 12 28 14Q28 4 42 6Q49 -1 59 6C71 1 76 12 75 14Q87 15 83 27Q89 36 78 43L74 52H26Z',
  'M21 35Q16 12 37 9Q59 -2 73 13C88 25 79 37 86 46C100 61 77 72 93 82Q83 93 56 92L18 95Q5 83 15 69C1 55 22 46 21 35',
  'M21 42Q9 17 29 12Q31 5 54 5Q86 4 80 39L73 56H27Z',
  'M21 38Q16 9 45 8C48 -1 71 0 74 12Q87 15 82 36Q86 51 77 57Q80 70 64 76H31Q15 59 21 38',
  'M22 43Q13 19 26 15Q36 4 62 6Q85 10 78 42L72 58H25Z'
 ][i];
 const fringe=[
  'M18 44Q13 10 45 6Q79 1 80 42L73 48Q69 29 58 19Q53 35 26 40Q44 32 46 26Q31 36 25 35L23 55Z',
  'M19 43Q14 23 26 16Q32 1 51 9Q66 0 74 20Q85 22 77 41L72 51L68 43Q69 30 63 27Q56 30 51 24Q42 31 31 26L26 36L25 48Z',
  'M19 47Q13 9 43 8Q73 -1 80 34L73 48Q67 41 67 32Q58 28 51 21Q43 34 28 33Q44 28 45 22Q37 30 26 31Q22 44 26 54Z',
  'M19 43Q12 21 31 13Q60 -8 79 22L75 46L71 48Q66 28 61 22Q54 34 46 36L51 27Q35 38 25 36L25 49Z',
  'M19 41Q18 5 52 9Q79 4 79 40L71 49L67 33Q54 32 47 19Q42 29 25 34L24 47Z',
  'M21 47Q14 30 25 18Q29 6 46 7Q71 1 78 23L75 45L70 49Q72 32 65 25Q55 28 39 23Q24 21 25 45Z'
 ][i];
 const locks=[
  'M23 33Q34 14 53 13Q37 20 23 33M64 16Q77 25 76 38Q73 26 64 16M19 46Q21 65 15 73L19 70Z',
  'M19 26Q17 16 30 19Q20 20 19 26M30 15Q30 6 42 10Q34 10 30 15M47 13Q56 4 65 13Q57 10 47 13',
  'M19 38Q18 17 43 13Q25 21 19 38M53 13Q74 9 78 31Q69 18 53 13M78 56Q89 60 78 78Q83 65 78 56',
  'M22 31Q37 8 58 11Q40 14 22 31M37 29Q46 18 55 17Q50 22 37 29M65 14Q77 19 75 33Z',
  'M24 27Q25 13 46 13Q31 16 24 27M50 13Q64 14 74 29Q59 17 50 13M54 8Q61 1 71 11Q62 6 54 8',
  'M20 37Q17 20 33 14Q23 23 20 37M69 27Q82 18 73 43Z M30 17Q43 5 63 13Q50 11 30 17'
 ][i];
 const jaw=woman?'M24 40C23 58 31 67 40 74Q45 78 51 75Q65 68 70 56L73 38Q75 13 47 13Q24 13 24 40':'M24 40L26 57L31 69Q40 80 49 78L63 70Q69 65 70 56L73 38Q75 13 47 13Q24 13 24 40';
 const eye=(x,y,sx,sy)=>`<g transform="translate(${x} ${y}) scale(${sx} ${sy})">
  ${paint('M-8 0Q-2 -8 6 -3L7 1Q3 -3 -8 0',shade,.55)}
  ${paint('M-6 0Q-1 -4 5 0Q1 3 -6 0','#fff3d5')}
  ${dot(0,-.25,1.95,ink)}${dot(-.48,-.88,.55,'#fff7cf')}
  ${paint('M-7 -1Q-2 -4.2 2 -2Q4 -1.5 6 .8Q0 -3 -5 .7Z')}
  ${line('M-5 -3Q-1 -5 3 -3',dark,.48)}
  ${paint(woman?'M-9 -6Q-5 -10 0 -8L6 -6Q7 -4 4 -5Q-4 -8 -9 -6':'M-9 -5Q-6 -10 5 -7L7 -4Q5 -3 2 -5Q-3 -7 -9 -5')}
  ${line('M-4 2Q-1 3 1 2.5',shade,.5)}
 </g>`;
 const glasses=i===1||i===3||i===4;
 const laugh=i===2||i===1||i===4;
 const mouth=laugh?
  paint('M35 61L43 60L46 61L49 60L56 60Q47 74 35 61',woman?'#a02d41':dark)+
  paint('M35 61Q47 64 56 60Q46 69 35 61',ink)+
  paint('M36 61Q45 63 55 60.5Q46 68 36 61','#ffedcf')+line('M43 66Q46 67 49 65',base,1):
  paint('M36 61L43 60L46 61L49 60L55 60Q46 70 36 61',woman?'#b03143':dark,.77)+
  line('M36 61Q46 65 55 60',ink,.85)+line('M44 64Q47 64.5 49 63.5',light,.52);
 const suit=paint('M17 85L35 75L49 105L23 92L28 88ZM62 73L84 83L71 87L76 91L49 105Z',lapel)+line('M35 77L47 102M62 76L49 103',gold,1);
 const collar=[
   paint('M22 82L35 73Q42 88 49 89Q57 85 62 72L76 79L68 110H26Z',lapel)+line('M35 75Q44 94 55 88L75 80',gold,.85)+dot(56,91,1.35,gold),
   paint('M17 84L34 74L44 89L49 93L62 74L79 82L72 110H21Z',coat)+paint('M34 73L48 91L36 86L29 93L28 81ZM62 72L48 91L61 86L70 91L69 78Z',lapel)+dot(49,94,1,'#ffe0b6'),
   suit,
   paint('M24 81L36 74Q45 88 61 74L75 80L72 110H25Z',lapel)+line('M28 81Q53 95 68 78','#b9dfdc',1.3),
   paint('M17 84L34 76Q48 107 63 75L86 84L76 110H15Z',coat)+line('M34 77Q47 107 63 76',gold,1.2)+line('M32 77Q47 112 65 77',gold,.6),
   suit
 ][i];
 const face=`
  ${paint('M26 42Q16 34 20 49Q23 58 29 56M68 42C79 32 83 44 75 55Q72 59 66 56',base)}
  ${line('M71 48Q76 39 76 46L73 52M22 44L24 51',dark,1)}
  ${paint(jaw,'url(#'+id+')')}
  ${paint('M66 32L69 46Q65 55 58 60L56 67L47 76Q66 70 70 55L73 39Z',dark,.4)}
  ${paint('M27 48L37 49L32 56L28 54M51 50L64 48L58 56L51 55','#ed5256',.28)}
  ${paint('M51 50L64 47L55 52M32 32L44 23L53 29L36 30',light,.6)}
  ${paint('M45 41L44 53L48 55L43 57L39 55Z',shade,.78)}
  ${paint('M46 45L49 53L45 53Z',light)}
  ${line('M40 55L42 56M47 56L49 55',dark,1.1)}
  ${eye(34.25,43.5,[.92,.99,1,.87,1,.88][i],[.85,1,1.08,.74,.97,.86][i])}
  ${eye(56.2,42.7,-[1.08,1.15,1.1,1,1.11,1][i],[.85,1,1.08,.74,.97,.86][i])}
  ${i===1?paint('M25 47Q30 60 37 59Q45 54 54 58Q62 60 70 46Q73 68 59 75Q42 87 32 73Q26 66 25 47M35 61Q46 56 56 61Q48 77 35 61','#30202b',.96):''}
  <g transform="translate(46 62) scale(${[.87,1,1.05,.8,.91,.9][i]} 1) translate(-46 -62)">${mouth}</g>
  ${i===5?line('M26 43L24 45M27 45L25 47M63 42L66 41M62 44L66 46M37 57L33 63M54 55Q60 60 59 64M30 47L36 48M53 47L58 47',shade):''}
  ${line('M34 59L33 61M56 57Q59 58 59 60',shade,.68)}
  ${glasses?`<g fill="#d5f6f5" fill-opacity=".07" stroke="${i===4?'#89303a':ink}" stroke-width="1.25">
   <rect x="25" y="38" width="17.1" height="12.5" rx="${i===1?4:6}"/>
   <rect x="47" y="37" width="19" height="13.4" rx="${i===1?4:6}"/>
   <path d="M42 42Q44 40 47 42M66 40L74 39M25 41L21 40"/></g>${line('M27 42L30 39M50 41L53 38',light)}`:''}
  ${paint(fringe)}
  ${paint(locks,hairLight)}
  ${i===0?dot(72,56,2,'#fff7d6'):woman?dot(72,56,1.6,gold)+line('M72 56Q66 66 72 66Q78 66 72 56',gold,1.1):''}
  ${i===2?line('M64 23L73 18M66 25L75 20',gold,1.2)+dot(58,54,.72,dark):''}
  ${i===5?line('M68 26Q76 28 72 41M70 26Q78 27 74 39M21 37Q21 25 25 22','#d5b59c',1.15):''}`;
 return `<svg viewBox="0 0 100 110" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
  <defs><linearGradient id="${id}" x1="0" y1=".3" x2="1" y2=".58"><stop stop-color="${light}"/><stop offset=".58" stop-color="${base}"/><stop offset="1" stop-color="${shade}"/></linearGradient></defs>
  <g transform="translate(50 0) scale(${width*flip} 1) translate(-50 0)">
   <g transform="rotate(${tilt} 48 72)">${paint(back)}</g>
   ${paint('M-8 110L0 96Q3 88 17 85L36 77L62 74L92 86Q99 89 108 110Z',coat)}
   ${paint('M34 77L47 102L65 77L65 110L33 110Z',i===2?gold:'#fff0d0')}
   ${paint('M37 59L62 53L62 76L48 92L35 78Z',base)}
   ${paint('M36 63L62 58L62 76L45 83L36 76Z',dark,.76)}
   ${collar}
   ${i===2?paint('M14 87l5 4l-5 4l-5 -4ZM23 89l4 4l-4 4l-4 -4ZM84 85l5 5l-5 5l-5 -5ZM94 88l5 5l-5 5l-5 -5Z',gold):''}
   <g transform="rotate(${tilt} 48 72)">${face}</g>
  </g></svg>`;
}
const reel=el('.reel'), roster=el('.roster'), days=[...el('.days').children];
const previous=el('.switch button'),next=el('.switch button:last-child');
const count=talks.length,number=i=>String(i+1).padStart(2,'0');
const colours=['#983045','#146679','#683d76','#b73e29','#166555','#375391'];
const motion=()=>document.documentElement.classList.contains('pinned');
const movingStage=()=>motion()&&!document.documentElement.classList.contains('flow');
reel.innerHTML=talks.map(([name,city,time,title,bio],i)=>`
 <div class="film" role="group" aria-roledescription="slide" aria-label="${i+1} of ${count}" style="--ink:${colours[i]}">
  <button class="poster" aria-label="${name}, ${title}. Show biography">
   ${portrait(i)}<span class="origin">${city}</span><span class="serial">Preview</span>
   <span class="caption"><span class="byline">${name}</span><span class="talk">${title}</span>
   <span class="stamp">Day ${1+Math.floor(i/3)} · ${time} SGT <span>View bio</span></span></span>
  </button>
  <div class="reverse" inert>
   <button class="return" aria-label="Return to ${name}’s portrait">Portrait</button>
   <span class="byline">${name}</span><p>${bio}</p>
   <a href="#schedule" data-slot="${i}">View talk</a>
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
  card.style.opacity=dist<2?1:0;
  card.classList.toggle('current',dist===0);
  card.classList.toggle('adjacent',dist===1);
  card.inert=dist>1;
  card.firstElementChild.tabIndex=dist?-1:0;
  card.firstElementChild.setAttribute('aria-label',talks[n][0]+', '+talks[n][3]+(dist?'. Select speaker':'. Show biography'));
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
  reel.classList.add('dragging');
 }
 if(blockClick&&motion()){
  const edge=(current===0&&dx>0)||(current===count-1&&dx<0);
  const amount=edge?22:118;
  reel.style.translate=amount*Math.tanh(dx/(edge?100:142))+'px';
 }
};
function release(){
 drag=null;
 reel.classList.remove('dragging');
 reel.style.translate='';
}
reel.onpointercancel=release;
reel.onlostpointercapture=release;
reel.onpointerup=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const dx=e.clientX-drag.x;
 if(blockClick&&Math.abs(dx)>35)show(current-Math.sign(dx));
 release();
};
reel.addEventListener('click',e=>{
 if(blockClick&&e.detail){e.preventDefault();e.stopImmediatePropagation()}
},true);
function day(d,selected=-1){
 sessions.setAttribute('aria-label','Day '+(d+1)+', Singapore time');
 days.forEach((btn,n)=>btn.setAttribute('aria-pressed',d===n));
 sessions.innerHTML=many(3,k=>{
  const i=d*3+k,[name,,time,title,,abstract]=talks[i];
  return `<details name="performance" ${selected===i?'open':''}><summary><time>${time}</time><span>${title}<small>${name}</small></span></summary>
  <div class="synopsis"><p>${abstract}</p><a href="#speakers" data-person="${i}">Meet ${name}</a></div></details>`;
 });
}
days.forEach((btn,i)=>btn.onclick=()=>{
 if(btn.getAttribute('aria-pressed')==='true')return;
 day(i);
 if(motion())sessions.animate([{opacity:.5,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:230,easing:'ease-out'});
});
// Opening a later session can also close one above. Read the new geometry
// on the next frame so the expanded text stays clear of the navigation.
sessions.addEventListener('toggle',event=>{
 const item=event.target;
 if(!item.open||!item.contains(document.activeElement))return;
 requestAnimationFrame(()=>{
  const box=item.getBoundingClientRect();
  const head=el('.instruments').getBoundingClientRect().bottom+20;
  const top=box.top-head, bottom=box.bottom-innerHeight+16;
  const distance=top<0?top:Math.min(top,Math.max(0,bottom));
  if(Math.abs(distance)>1)scrollBy({top:distance,behavior:motion()?'smooth':'instant'});
 });
},true);
reel.addEventListener('click',e=>{
 const link=e.target.closest('a');
 if(!link||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 const selected=+link.dataset.slot;
 e.preventDefault();
 if(location.hash!=='#schedule')history.pushState(null,'','#schedule');
 day(Math.floor(selected/3),selected);
 const talk=sessions.querySelector('details[open]');
 schedule.focus({preventScroll:true});
 // Read layout offsets, independent of the animated theatre transform.
 const overflow=Math.max(0,talk.getBoundingClientRect().bottom-el('.theatre').getBoundingClientRect().top-innerHeight+32);
 window.scrollTo({top:scrollY+schedule.getBoundingClientRect().top+overflow,behavior:motion()?'smooth':'instant'});
});
sessions.addEventListener('click',e=>{
 const link=e.target.closest('a');
 if(!link||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 e.preventDefault();
 if(location.hash!=='#speakers')history.pushState(null,'','#speakers');
 show(+link.dataset.person,true);
 speakers.focus({preventScroll:true});
 speakers.scrollIntoView({behavior:motion()?'smooth':'instant'});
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
const night=el('.kowloon'),titles=el('.titles'),beam=el('.beam'),taxi=el('.roadside'),bill=el('.bill');
const clamp=t=>Math.max(0,Math.min(1,t));
function step(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
// A stepped trail across the sawah. Walkers and the printed ridge share this contour.
function javaPath(x){
 const terrace=165-32*Math.pow(Math.cos((x+26)*Math.PI/552),2)+3*Math.sin(x/38);
 return Math.round(terrace/2)*2;
}
function javaLand(){
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const trail='M0 '+javaPath(0)+repeat(240,i=>{
  const x=(i+1)*6;
  return javaPath(x)===javaPath(x-6)?'':'H'+x+'V'+javaPath(x);
 })+'H1440';
 const place=(id,points)=>points.map(([x,y,k,flip=1])=>`<use href="#jl-${id}" transform="translate(${x} ${y}) scale(${flip*k} ${k})"/>`).join('');
 const fields=repeat(7,i=>`<path d="M-100 ${110+i*10}Q85 ${113+i*6} 260 ${126+i*9}T640 ${114+i*10}T1020 ${131+i*11}T1490 ${112+i*9}V220H-100Z" fill="${['#f1a04b','#dc7738','#ba4f28','#903420','#702421','#531823','#471423'][i]}" stroke="#ffc369" stroke-width=".65"/>`);
 return `<svg class="java-land" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 220" preserveAspectRatio="none">
 <defs>
  <linearGradient id="jl-smoke" x2="0" y2="1"><stop stop-color="#963725"/><stop offset="1" stop-color="#ffb353"/></linearGradient>
  <radialGradient id="jl-glow"><stop stop-color="#fff9ac"/><stop offset=".23" stop-color="#ffbd4d" stop-opacity=".84"/><stop offset="1" stop-color="#fa5921" stop-opacity="0"/></radialGradient>
  <linearGradient id="jl-earth" x2="0" y2="1"><stop stop-color="#591c23"/><stop offset=".51" stop-color="#2b0d19"/><stop offset="1" stop-color="#190b17"/></linearGradient>
  <g id="jl-leaf"><path d="M0 0Q25-24 50 4Q37-4 29-2L25-8L26-2L22-2L18-7L19-2L16-2L11-6L13-2Z"/></g>
  <g id="jl-palm">
   <path d="M-4 0Q14-45 14-82Q20-47 3 0" stroke="#c0632c" stroke-width=".75"/>
   <g transform="translate(14 -81)">
    ${[-38,0,30,62,111,148,188,218,254].map((a,i)=>`<use href="#jl-leaf" transform="rotate(${a}) scale(${[.65,.9,.82,.66,.77,1,.91,.8,.49][i]})"/>`).join('')}
    <circle r="6"/>
   </g>
  </g>
  <g id="jl-home">
   <path fill="#4e1920" d="M-42 0V-29H42V0Z"/>
   <path fill="#f9943c" d="M-33-22H33V-5H-33Z"/>
   <path fill="#ffe18e" d="M-12-21H12V0H-12Z"/>
   <path d="M-37-25V0M37-25V0M0-22V0M-14-22V0M14-22V0M-25-22V0M25-22V0" stroke="#270f20" stroke-width="3"/>
   <path d="M-33-17H33M-33-14H-13M13-14H33" stroke="#6d211b" stroke-width="1"/>
   <path fill="#33101e" stroke="#ec9545" d="M-59-26L-27-39L-11-64H11L27-39L59-26Z"/>
   <path fill="#682221" d="M-23-40L-10-62H10L23-40ZM-25-38H25L44-28H-44Z"/>
   <path d="M-15-67L-12-64H12L15-67M-27-39H27M-54-26H54" stroke="#f5aa52" fill="none" stroke-width="1.7"/>
   <path d="M-53-25H53" stroke="#27101b" stroke-width="3" stroke-dasharray="3 1"/>
   ${repeat(9,i=>`<path d="M${(i-4)*5}-38L${(i-4)*10}-28" stroke="#401420"/>`)}
   <circle cy="-12" r="22" fill="url(#jl-glow)" opacity=".65"/>
  </g>
  <g id="jl-rice"><path d="M0 0Q-2-7-7-8Q-1-7 0-3L-1-13L2-4Q4-11 9-11Q5-9 3 0Z"/></g>
  <g id="jl-bank"><path d="M-4 220V180Q24 141 102 158T270 177Q348 174 354 181Q374 189 278 199Q220 206 230 210Q246 221 477 202T817 220Z" fill="#300f1d" stroke="#b7572b" stroke-width="1.3"/>
   <path d="M0 190Q32 158 120 170T270 186Q294 188 253 191Q68 196 108 220M-2 204Q25 184 82 186T60 197Q29 204 40 218" fill="#200d1a" stroke="#7b2a24" stroke-width="2"/>
  </g>
 </defs>
 <path d="M0 112Q141 84 220 102Q336 115 468 85L535 73Q641 100 716 90Q747 87 798 65L813 66L853 84Q926 109 1041 91Q1154 77 1216 71Q1300 99 1440 95V174H0Z" fill="url(#jl-smoke)" opacity=".74"/>
 <path d="M0 74Q102 106 160 96Q203 91 269 54L289 56Q369 106 467 101Q611 127 755 96L812 75L832 74Q915 121 1031 98Q1092 89 1123 57L1137 55Q1194 91 1264 102L1440 81V190H0Z" fill="url(#jl-smoke)" stroke="#ffb555" stroke-width=".8"/>
 <path d="M278 61L217 91L254 78L249 87ZM291 64L318 86L307 82L324 96ZM813 78L780 99L802 90L802 94ZM1125 61L1082 95L1120 74L1112 84Z" fill="#79261e" opacity=".6"/>
 <path d="M0 73Q95 82 163 104T377 111T595 105T826 112T1010 107T1220 112T1440 67V220H0Z" fill="#f59d43"/>
 <g fill="#ffe399" opacity=".42"><path d="M82 102Q237 92 405 103ZM606 99Q686 93 774 98ZM922 91Q995 87 1070 91ZM603 113Q721 106 890 111Z"/></g>
 ${fields}
 <g fill="#993a21">
  ${place('palm',[[292,132,.46],[313,134,.33,-1],[678,133,.35],[697,134,.26],[1050,138,.47,-1],[1216,124,.44],[1232,126,.38,-1]])}
 </g>
 ${place('home',[[235,128,.41],[334,137,.49],[660,130,.31],[726,134,.42],[768,134,.28],[1029,131,.4],[1238,134,.48]])}
 <path d="M89 127Q158 121 201 126T264 127Q306 145 395 130Q473 125 552 131T665 129Q677 134 733 133T843 140Q897 136 940 131T1031 128Q1101 124 1190 131T1300 129T1440 120V143Q1314 158 1213 140T1011 140Q922 146 810 142T639 138T502 137Q410 138 302 143T89 136Z" fill="#a44824"/>
 <g fill="#631e1d">${place('palm',[[111,120,.65],[146,129,.86,-1],[548,132,.57],[580,136,.46,-1],[863,143,.49],[880,145,.4],[1326,123,.68,-1]])}</g>
 ${place('home',[[140,130,.9],[195,137,.61],[381,134,.5],[446,139,1.04],[514,134,.66],[930,139,1.07],[996,135,.7],[1301,137,.81],[1374,134,.94]])}
 <g fill="#341321">
 ${place('palm',[[13,142,1.12],[78,128,.82,-1],[364,155,.8,-1],[392,148,.62],[596,135,.47],[1030,134,.64],[1050,136,.86],[1271,155,.72,-1],[1401,138,1.04]])}
 ${repeat(85,i=>{
 const x=i*17,y=javaPath(x);
 return `<use href="#jl-rice" transform="translate(${x} ${y+1}) scale(${(.25+(i*23%11)/17).toFixed(2)})"/>`;
 })}
 </g>
 <path d="${trail}V220H0Z" fill="url(#jl-earth)"/><path d="${trail}" fill="none" stroke="#f1a054" stroke-width="1.7"/>
 <path d="${trail}" transform="translate(0 6)" fill="none" stroke="#ffb457" opacity=".46" stroke-dasharray="21 4 3 8 12 18"/>
 <use href="#jl-bank"/><use href="#jl-bank" transform="translate(1440 5) scale(-.9 1)"/>
 <path d="M300 220Q620 195 529 182Q448 171 555 156Q616 148 666 171T913 176T1140 220" fill="#1c0b17" stroke="#762222" stroke-width="1.5"/>
 <path d="M450 216Q719 205 626 185Q552 170 593 170Q650 170 698 199T973 204Q1045 201 1080 217" stroke="#48151e" stroke-width="2" fill="none"/>
 <rect width="1440" y="216" height="4" fill="#190b17"/>
 </svg>`;
}
// Only the lower strip of each illustration needs repainting. Keep the
// absolute scale of each silhouette independent of the screen aspect ratio.
function lane(canvas,paint){
 const ctx=canvas.getContext('2d');
 const chapter=canvas.closest('article');
 let w=0,h=0,visible=false,frame=0,last=0,clock=0;
 const dialogs=[...document.querySelectorAll('dialog')];
 const onStage=()=>visible&&!document.hidden&&chapter.classList.contains('playing')&&!dialogs.some(d=>d.open);
 function resize(){
  w=canvas.clientWidth;h=canvas.clientHeight;
  const d=Math.min(devicePixelRatio||1,1.5,1800/(w||1));
  canvas.width=Math.ceil(w*d);canvas.height=Math.ceil(h*d);
  ctx.setTransform(d,0,0,d,0,0);
  if(onStage())draw();
 }
 function draw(){ctx.clearRect(0,0,w,h);paint(ctx,w,h,clock)}
 function tick(now){
  frame=0;
  if(!onStage()||!motion())return;
  if(now-last>=1000/32){
   clock+=Math.min(70,now-last)/1000;
   last=now;draw();
  }
  frame=requestAnimationFrame(tick);
 }
 function wake(){
  cancelAnimationFrame(frame);
  if(!onStage())return;
  last=performance.now();draw();
  if(motion())frame=requestAnimationFrame(tick);
 }
 new ResizeObserver(resize).observe(canvas);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()}).observe(canvas);
 document.addEventListener('visibilitychange',wake);
 const lifecycle=new MutationObserver(wake);
 for(const dialog of dialogs)lifecycle.observe(dialog,{attributes:true,attributeFilter:['open']});
 for(const target of [chapter,document.documentElement])lifecycle.observe(target,{attributes:true,attributeFilter:['class']});
}
function pavement(c,w,h,t){
 // The band spans y=390..650 in the background print.
 const proj=h/260;
 const count=w<650?6:12;
 for(let side=0;side<2;side++){
  c.save();c.scale(side?-1:1,1);if(side)c.translate(-w,0);
  const col=side?'#ff6bb6':'#57f3ff';
  const f=(t*.21+side*.43)%1;
  const px=(.455-.47*f)*w,py=(93+91*f)*proj;
  c.save();c.translate(px,py);c.rotate(Math.atan2(-91*proj,.47*w));
  const glow=c.createLinearGradient(-w*.082,0,w*.08,0);
  glow.addColorStop(0,col+'00');glow.addColorStop(.53,'#fffbe8');glow.addColorStop(1,col+'00');
  c.fillStyle=glow;c.fillRect(-w*.082,-1,w*.162,2.3);c.restore();
  for(let i=0;i<3;i++){
   const x=[.091,.23,.323][i]*w,y=[159,132,112][i]*proj;
   c.fillStyle='#ffc476';c.globalAlpha=.26+.13*Math.sin(t*1.5+(i+side)*5);
   c.beginPath();c.ellipse(x,y,w*.049,3*proj,0,0,Math.PI*2);c.fill();
  }
  c.restore();
 }
 for(let i=0;i<count;i++){
  const dir=i%4<2?1:-1;
  const size=Math.max(25,Math.min(70,proj*([36,43,40,48][i%4])));
  const pace=.51+.05*(i%4);
  const u=(t*pace*size/(w+size*2)+[.03,.07,.19,.22,.61,.68,.74,.83,.32,.352,.11,.13,.49,.55,.91,.947][i])%1;
  const x=(dir===1?u:1-u)*(w+size*2)-size;
  const y=(152+(i%4)*6+Math.abs(x/w-.5)*14)*proj;
  const umbrella=i%3!==1;
  c.save();c.globalAlpha=.22;c.translate(0,1.42*y);c.scale(1,-.42);
  window.procession.figure(c,x,y,size,dir,i,t*pace/.68+i*.17,0,umbrella);
  c.restore();
  window.procession.figure(c,x,y,size,dir,i,t*pace/.68+i*.17,0,umbrella);
 }
}
function village(c,w,h,t){
 const k=h/220;
 for(let i=0;i<12;i++){
  const dir=i%4<2?1:-1;
  const u=(t*(i%4<2?19:16)+[89,119,276,324,546,575,710,757,974,1010,1240,1308][i])%1540;
  const x=(dir>0?u:1540-u)-50;
  const y=javaPath(x);
  const size=[43,36,46,39][i%4];
  window.procession.figure(c,x*w/1440,y*k,size*k,dir,i,t*(dir>0?19:16)/(size*.68)+i*.35,0,false,true);
 }
}
// Cut into the existing live Taiwan canvas. One bounded, reversible pass
// draws the shale and the first lit pavement seam. No second SVG download.
let queued=0,active=false,paintedY=-1;
const grit=fold.getContext('2d');
function prepareStage(){
 if(stage.hasChildNodes())return;
 stage.innerHTML=theatre()+'<div class="village">'+javaLand()+'<canvas></canvas></div>';
 lane(stage.querySelector('canvas'),village);
}
lane(night.querySelector('canvas'),pavement);
// The skyline only changes in height. Reuse its profile and the
// fragment launch parameters throughout the reversible wipe.
const crest=u=>.09*Math.sin(6*u+.4)+.033*Math.cos(17*u)+.006*Math.sin(53*u);
const divisions=68;
const ridge=Array.from({length:divisions+1},(_,i)=>crest(i/divisions));
const fragments=Array.from({length:divisions*3},(_,i)=>{
 const u=(i*.6180339)%1,seed=(i*.3917)%1,offset=crest(u);
 return {u,seed,offset,launch:.09+.35*seed+.13*offset};
});
function crumble(progress,w,h){
 const visible=progress>0&&progress<.94;
 if(fold.hidden===visible)fold.hidden=!visible;
 if(!visible){
  night.style.clipPath='';
  if(fold.width>1){fold.width=1;fold.height=1}
  return;
 }
 const k=Math.min(1,1180/w);
 if(fold.width!==Math.round(w*k)||fold.height!==Math.round(h*k)){
  fold.width=Math.round(w*k);fold.height=Math.round(h*k);
 }
 grit.setTransform(k,0,0,k,0,0);grit.clearRect(0,0,w,h);
 const z=step(.03,.84,progress);
 const lift=h*(z*1.08-.025),amplitude=h*Math.sin(z*Math.PI);
 const n=divisions;
 const points=['0 0','100% 0'];
 grit.beginPath();
 for(let i=n;i>=0;i--){
  const u=i/n,y=lift+ridge[i]*amplitude;
  points.push((100*u).toFixed(2)+'% '+y.toFixed(1)+'px');
  grit.lineTo(w*u,y);
 }
 night.style.clipPath='polygon('+points.join(',')+')';
 grit.globalAlpha=Math.sin(Math.PI*z)*.8;
 grit.strokeStyle='#ffc992';grit.lineWidth=1.4;grit.stroke();
 const road=h*.89;
 const palette=['#163e4f','#ffe19c','#352240','#cc8542','#8fd8da','#080f27'];
 for(let i=0;i<fragments.length;i++){
  const {u,seed,offset,launch}=fragments[i];
  const t=clamp((progress-launch)/(.28+.135*((i*.247)%1)));
  if(t<=0||t>=1)continue;
  const start=Math.min(road,lift+offset*amplitude-h*(.11+.15*seed));
  const drop=Math.min(1,t/.83);
  const bounce=Math.max(0,Math.sin((t-.83)*Math.PI/.17))*(t>.83?1:0);
  const x=w*u+(seed-.5)*62*t,y=start+(road-start)*drop*drop-bounce*h*.03;
  const radius=(1.25+(i%6)*.84)*(w<620?.78:1);
  grit.globalAlpha=step(0,.14,t)*(1-step(.81,1,t));
  grit.save();grit.translate(x,y);grit.rotate(9*t+i);
  grit.fillStyle=palette[i%6];grit.beginPath();grit.moveTo(-radius,0);
  grit.lineTo(-radius*.54,-radius*.75);grit.lineTo(radius,-radius*.38);
  grit.lineTo(radius*.57,radius*.85);grit.closePath();grit.fill();grit.restore();
 }
 grit.globalAlpha=Math.sin(Math.PI*step(.38,.94,progress));
 const length=step(.38,.87,progress)*w;
 grit.fillStyle='#ffe8a3';grit.fillRect((w-length)/2,road,length,2);
 grit.globalAlpha=1;
}
// Use document flow on small screens. All controls stay on their own
// backdrop, including when a gesture reverses or the address bar changes.
let lastCinemaMode=null;
function render(r=speakers.getBoundingClientRect()){
 paintedY=scrollY;
 const h=innerHeight;
 const live=movingStage();
 if(r.top<2.25*h&&!speakers.classList.contains('prepared'))speakers.classList.add('prepared');
 if(r.bottom<h*1.4)prepareStage();
 document.documentElement.classList.toggle('over-bill',r.bottom<=0);
 if(!live){
  if(lastCinemaMode!==false){
   for(const layer of [cinema,titles,taxi,beam,theatreSet,...stage.querySelectorAll('.shadow')])layer.removeAttribute('style');
   bill.style.removeProperty('opacity');
   crumble(0,r.width,h);
   titles.inert=false;theatreSet.inert=false;
  }
  lastCinemaMode=false;
  return;
 }
 lastCinemaMode=true;
 const incoming=clamp(1-r.top/h), outgoing=clamp(1-r.bottom/h);
 const entry=step(.53,.93,incoming),exit=step(.08,.38,outgoing);
 const reveal=step(.32,.81,outgoing);
 const hide=r.top>=h||r.bottom<=0;
 cinema.style.visibility=hide?'hidden':'';
 const interactive=entry>.6&&exit<.46&&!hide;
 const disabled=!interactive;
 if(titles.inert!==disabled)titles.inert=disabled;
 cinema.style.pointerEvents=interactive?'':'none';
 crumble(incoming,r.width,h);
 titles.style.opacity=entry*(1-exit);
 titles.style.transform=entry<1||exit?'translate3d(0,'+((1-entry)*40-exit*38)+'px,0)':'';
 taxi.style.opacity=step(.55,.88,incoming)*(1-step(.32,.58,outgoing));
 taxi.style.transform='translate3d('+((entry-1)*22+exit*35)+'vw,0,0)';
 // Anchor the light to the street, independent of the taxi's current frame.
 // No layout reads between style writes and no overlapping sets of text.
 const glow=step(.11,.51,outgoing);
 beam.style.transform='translate3d(-50%,-50%,0) scale('+(glow+.1)+')';
 beam.style.opacity=Math.sin(Math.PI*step(.11,.67,outgoing))*.76;
 const opening=r.bottom>0;
 const progress=step(.46,.78,outgoing);
 theatreSet.style.transform=opening&&r.bottom<h?'translate3d(0,'+-r.bottom+'px,0)':'';
 const locked=opening&&progress<.7;
 if(theatreSet.inert!==locked)theatreSet.inert=locked;
 theatreSet.style.visibility=opening&&reveal===0?'hidden':'';
 theatreSet.style.opacity=opening?reveal:1;
 bill.style.opacity=opening?progress:1;
 stage.querySelectorAll('.shadow').forEach((obj,i)=>{
   obj.style.translate=opening?((i?1:-1)*(1-step(.36,.87,outgoing))*42)+'% 0':'';
 });
}
function requestUpdate(){
 if(!queued)queued=requestAnimationFrame(()=>{queued=0;render()});
}
// A scripted voyage already has the street bounds for this frame.
window.renderProgramme=rect=>{
 if(queued){cancelAnimationFrame(queued);queued=0}
 render(rect);
};
const observer=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  if(target===speakers){
   active=isIntersecting;
   if(active)speakers.classList.add('prepared');
  }
  else if(isIntersecting)prepareStage();
 }
 requestUpdate();
},{rootMargin:'125% 0px'});
observer.observe(speakers);observer.observe(schedule);
const playObserver=new IntersectionObserver(entries=>{
 for(const e of entries)e.target.classList.toggle('playing',e.isIntersecting);
},{rootMargin:'10% 0px'});
playObserver.observe(speakers);playObserver.observe(schedule);
addEventListener('scroll',()=>{if(active&&scrollY!==paintedY)requestUpdate()},{passive:true});
addEventListener('resize',requestUpdate);
addEventListener('pageshow',requestUpdate);
new MutationObserver(requestUpdate).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
render();
})();
