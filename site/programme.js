// Fictional preview. One entry supplies the tram, ticket and theatre programme.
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
const coach=el('.coach'), ticket=el('.ticket'),sessions=el('.sessions');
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
coach.innerHTML=`<div class="destination">上環 &nbsp; Sheung Wan <b>27</b></div>
 ${many(6,i=>`${i===3?'<div class="rail">✦ &nbsp; PYTHON ASIA &nbsp; ✦</div>':''}<button aria-label="Meet ${talks[i][0]}">${portrait(i)}</button>`)}
 <div class="bumper"><span>2027</span></div>`;
let current=0;
const windows=[...coach.querySelectorAll('button')], days=[...el('.days').children];
function show(i,expanded=false){
 current=(i+talks.length)%talks.length;
 const [name,city,time,title,bio]=talks[current];
 windows.forEach((w,n)=>w.setAttribute('aria-pressed',n===current));
 ticket.innerHTML=`<div class="stub">${portrait(current)}<span>HK · 0${current+1}</span></div>
 <div class="fare"><small>${city}</small><h3>${name}</h3>
 <div>${title}</div><details ${expanded?'open':''}><summary>Speaker bio</summary><p>${bio}</p></details>
 <a href="#schedule">Day ${1+Math.floor(current/3)} · ${time} &nbsp; View talk →</a></div>`;
 el('.switch span').textContent='0'+(current+1)+'  /  06';
}
function day(d,selected=-1){
 days.forEach((btn,n)=>btn.setAttribute('aria-pressed',d===n));
 sessions.innerHTML=many(3,k=>{
  const i=d*3+k,[name,,time,title,,abstract]=talks[i];
  return `<details name="performance" ${selected===i?'open':''}><summary><time>${time}</time><span>${title}<small>${name}</small></span></summary>
  <div class="synopsis"><p>${abstract}</p><a href="#speakers" data-person="${i}">Meet ${name} ↑</a></div></details>`;
 });
}
windows.forEach((btn,i)=>btn.onclick=()=>show(i,true));
days.forEach((btn,i)=>btn.onclick=()=>day(i));
el('.switch button').onclick=()=>show(current-1);
el('.switch button:last-child').onclick=()=>show(current+1);
ticket.addEventListener('click',e=>{if(!e.target.closest('a')||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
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
show(0);day(0);

// Draw only when a scene is close enough to enter. All geometry is local.
function city(){
 let seed=17;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 const palette=['#fa6484','#58f4ed','#ffb965','#a38cff'];
 const buildings=many(24,i=>{
  const x=i*72,y=100+random()*305-220*Math.abs(i-6)/17;
  return `<g transform="translate(${x} ${y})"><rect width="78" height="720" fill="${i%2?'#2c2857':'#20264e'}"/>
  <path d="M0 0H78M9 0V-33M18 0V-14" stroke="#757398"/>
  ${palette.map((color,h)=>`<path fill="${color}" opacity=".55" d="${many(14,row=>random()<.38?'':`M${7+h*17} ${10+row*29}h10v16h-10Z`)}"/>`).join('')}</g>`;
 });
 const signs=[[38,180,'茶餐廳',0],[190,320,'電車',1],[752,209,'冰室',0],[865,75,'茶樓',2],[1460,110,'霓虹',1],[1550,340,'香港',0]];
 return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
 <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#100e35"/><stop offset=".68" stop-color="#ad5778"/><stop offset="1" stop-color="#121229"/></linearGradient>
 <linearGradient id="wet" x2="0" y2="1"><stop stop-color="#33325e"/><stop offset="1" stop-color="#090e25"/></linearGradient></defs>
 <rect width="1600" height="900" fill="url(#sky)"/><circle cx="605" cy="225" r="108" fill="#ffca91"/>
 ${buildings}<path d="M0 0L305 284V655L0 740ZM1600 0H1160L690 312V660L1600 790Z" fill="#101533"/>
 ${many(14,i=>`<path d="M0 ${i*53}L305 ${285+i*26}M690 ${314+i*25}L1600 ${i*57-120}" stroke="#484974" stroke-width="4"/>`)}
 <path d="M0 646H1600V900H0Z" fill="url(#wet)"/>
 ${many(280,i=>`<path d="M${random()*1600} ${650+random()*250}h${random()*83}" stroke="${palette[i%4]}" stroke-opacity="${random()*.42}" stroke-width="2"/>`)}
 <path d="M477 643L35 900M487 643L70 900M531 643L855 900M541 643L890 900" stroke="#eaa5a6" stroke-width="4"/>
 <path d="M0 40Q600 334 1600 28M0 102Q910 320 1600 0M170 0L500 490L995 0" stroke="#120e24" stroke-width="4" fill="none"/>
 ${signs.map(([x,y,words,c])=>`<g transform="translate(${x},${y})" style="color:${palette[c]}"><rect width="82" height="${words.length*78+16}" fill="#110e28" stroke="currentColor" stroke-width="3" rx="9"/>
 <g class="neon" fill="currentColor" font-size="60" text-anchor="middle" font-family="serif">${[...words].map((w,i)=>`<text x="41" y="${70+i*74}">${w}</text>`).join('')}</g></g>`).join('')}
 </svg><div class="rain"></div>`;
}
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
const observer=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  target.classList.toggle('playing',isIntersecting);
  if(!isIntersecting)continue;
  const layer=target.firstElementChild;
  if(!layer.hasChildNodes())layer.innerHTML=target.id==='speakers'?city():theatre();
 }
},{rootMargin:'10% 0px'});
for(const scene of document.querySelectorAll('#programme article'))observer.observe(scene);
})();
