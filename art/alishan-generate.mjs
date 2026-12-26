// Taiwan chapter, Orchid Press. Node 24+. Both versions use the same inks.
// Usage: node art/alishan-generate.mjs
import {writeFileSync} from 'node:fs';
import railway from '../site/alishan.js';
const {guide,tea,drawings,consist}=railway;
const W=1440,H=900;
let seed=0x76551abe;
const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const rr=(a,b)=>a+(b-a)*rng();
const n=x=>(Math.round(x*10)/10).toString();
const p=(x,y)=>n(x)+' '+n(y);
const line=(coords,close=false)=>coords.map((xy,i)=>(i?'L':'M')+p(...xy)).join(' ')+(close?'Z':'');
const path=(d,opts)=>'<path d="'+d+'" '+opts+'/>';
const circ=(x,y,r,o)=>'<circle cx="'+n(x)+'" cy="'+n(y)+'" r="'+n(r)+'" '+o+'/>';
const wrap=(attrs,body)=>'<g '+attrs+'>'+body+'</g>';
const mkAir=(cy,amp,phase)=>'M-64 '+n(cy+amp*.2)+'C135 '+n(cy+amp*.8)+' 257 '+n(cy-amp*.7)+' 395 '+n(cy+amp*.14)+'S620 '+n(cy+amp*.37)+' 752 '+n(cy-amp*.4)+'S970 '+n(cy-amp*.6)+' 1090 '+n(cy+amp*.4)+'S1330 '+n(cy+amp*.1)+' 1525 '+n(cy+Math.sin(phase)*amp)+'v'+n(amp*.8)+'C1284 '+n(cy+amp*1.6)+' 1213 '+n(cy+amp*.3)+' 1060 '+n(cy+amp*1.2)+'S825 '+n(cy+amp*.35)+' 681 '+n(cy+amp*1.3)+'S435 '+n(cy+amp*1.6)+' 280 '+n(cy+amp*.7)+'S77 '+n(cy+amp*1.4)+' -64 '+n(cy+amp*.72)+'Z';
const disc=circ(1066,231,76,'fill="url(#tw-sun)"');
const sky='<rect width="1440" height="900" fill="url(#tw-sky)"/><ellipse cx="1066" cy="235" rx="797" ry="282" fill="url(#tw-afterglow)"/>'+disc+
  Array.from({length:11},(_,i)=>{
    const u=i*.67,y=150+i*11,x=1019+182*Math.cos(u),w=111+i*13;
    return path('M'+p(x-w,y)+'q'+p(w,Math.sin(u)*5)+' '+p(2*w,2)+'q'+p(-w,3+i*.3)+' '+p(-2*w,-2),'fill="#fff6c5" opacity="'+(.11+.095*Math.sin(u)+i*.013).toFixed(2)+'"');
  }).join('');
const dots=Array.from({length:126},()=>{const x=rr(326,1450),y=rr(32,270);return circ(x,y,rr(.22,1.1),'fill="#dae7dd" opacity="'+n(rr(.12,.48))+'"')}).join('');
const a=[];
const ridges=[
  {pts:[[-40,290],[100,320],[224,307],[368,327],[466,301],[565,318],[673,269],[795,304],[892,234],[925,206],[948,216],[978,192],[1028,250],[1107,268],[1164,216],[1198,200],[1222,219],[1283,190],[1380,235],[1490,207]],bottom:474,shade:'tw-far-ridge',line:'#9db1ba',opacity:.35},
  {pts:[[-40,362],[119,358],[245,331],[360,355],[527,330],[610,353],[714,318],[817,385],[940,359],[1073,317],[1160,327],[1243,292],[1333,306],[1490,258]],bottom:513,shade:'tw-mid-ridge',line:'#9eb8be',opacity:.30},
  {pts:[[-40,424],[102,413],[200,434],[308,392],[398,424],[515,415],[608,447],[672,423],[746,439],[824,411],[937,439],[1032,401],[1136,393],[1249,355],[1359,374],[1490,337]],bottom:561,shade:'tw-near-ridge',line:'#74a6a7',opacity:.28},
  {pts:[[-40,502],[115,493],[175,502],[306,480],[421,511],[561,495],[694,516],[817,481],[925,507],[1042,474],[1204,495],[1321,442],[1490,413]],bottom:621,shade:'tw-tree-ridge',line:'#6b9ca5',opacity:.23}
];
function detailAt(pts){
  const out=[];
  for(let i=1;i<pts.length;i++){
    const [x1,y1]=pts[i-1],[x2,y2]=pts[i];out.push([x1,y1]);
    const count=Math.max(1,Math.floor((x2-x1)/15));
    for(let j=1;j<count;j++){
      const t=j/count;
      out.push([x1+(x2-x1)*t,y1+(y2-y1)*t+Math.sin(Math.PI*t)*rr(-7,7)]);
    }
  }
  return [...out,pts.at(-1)];
}
for(let i=0;i<ridges.length;i++){
  const r=ridges[i], xy=detailAt(r.pts);
  const d=line([...xy,[1500,r.bottom],[-60,r.bottom]],true);
  let contours='';
  let ferns='';
  for(let j=1;j<=12;j++){
    const q=xy.map(([x,y],k)=>[x+Math.sin(k*.17+j*.2)*j*.4,y+j*(3.6+i*.36)+Math.sin(x*.012+j*.1)*j*.52+Math.cos(k*.32)*j*.22]);
    contours+=path(line(q),'fill="none" stroke="'+r.line+'" stroke-width="'+(j%4===0?1.12:.53)+'" opacity="'+((.62-j*.027)*(j%4===0?1:.76)).toFixed(3)+'"');
  }
  if(i>=2){
    for(let j=2;j<xy.length-1;j+=2){
      const [x,y]=xy[j],h=rr(3,12)*(i===3?1.2:.8),dx=rr(-4,4);
      ferns+='<use href="#tw-tree" transform="translate('+p(x+dx,y+2)+') scale('+n(h/20)+')" fill="'+(i===2?'#366768':'#31595e')+'" opacity=".72"/>';
    }
  }
  a.push(wrap('id="tw-ridge-'+i+'"',path(d,'fill="url(#'+r.shade+')" stroke="'+r.line+'" stroke-opacity="'+r.opacity+'" stroke-width=".8"')+wrap('clip-path="url(#tw-ridge-clip-'+i+')" opacity=".71"',contours)+ferns));
  r.d=d;
  if(i===0){
    a.push('<ellipse cx="1066" cy="239" rx="322" ry="155" fill="url(#tw-peak-light)" opacity=".8"/>');
    const rays=[];
    for(let j=0;j<9;j++){
      const x=437+j*88,w=19+28*Math.cos(j*.63);
      rays.push(path(line([[1066,240],[x,442],[x+Math.abs(w),442]],true),'fill="#ffe1a3" opacity=".086"'));
    }
    a.push(wrap('clip-path="url(#tw-ridge-clip-0)"',rays.join('')));
  }
  if(i<3){
    const c=[324,375,425][i], amp=[38,50,47][i];
    a.push(wrap('id="tw-haze-'+i+'" class="tw-air-'+i+'"',path(mkAir(c,amp,i),'fill="url(#tw-cloud)" opacity="'+[.57,.73,.78][i]+'"')+path('M-50 '+n(c+13)+'C201 '+n(c-9)+' 344 '+n(c+18)+' 536 '+n(c+4)+'S824 '+n(c-10)+' 1038 '+n(c+7)+'S1232 '+n(c+13)+' 1490 '+n(c-2),'fill="none" stroke="#c0d6d1" stroke-width="1.2" opacity=".19"')));
  }
}
const grove=[];
for(let i=0;i<200;i++){
  const x=rr(-40,1470),curve=493+31*Math.sin(x*.003+1.4)-27*Math.cos(x*.006),y=curve+rr(-15,29);
  const h=rr(4,24)*(x>454?1:.82), sx=h/20*rr(.75,1.18), c=['#183942','#1e474b','#244c50','#2e5b5a','#366368'][Math.floor(rr(0,5))];
  grove.push([y,'<use href="#tw-tree" transform="translate('+p(x,y)+') scale('+p(sx,h/20)+')" fill="'+c+'" opacity="'+n(rr(.48,.96))+'"/>']);
}
grove.sort((a,b)=>a[0]-b[0]);
const foundations=path('M-40 529C133 492 285 524 392 526S623 547 749 511S964 500 1046 528S1257 490 1490 420V900H-40Z','fill="url(#tw-subforest)"');
const strata=[];
for(let i=0;i<17;i++){
 const y=530+i*4.7;
 strata.push(path('M185 '+n(y+37)+'C409 '+n(y-18)+' 478 '+n(y+26)+' 666 '+n(y+10)+'S829 '+n(y-30)+' 1041 '+n(y-6)+'S1294 '+n(y-5)+' 1490 '+n(y-63),'fill="none" stroke="#75a69a" stroke-width=".6" opacity="'+(i%4===0?.24:.11)+'"'));
}
const skew=t=>.58*t;
const rail=(t,lift=0,side=0)=>{const [x,y]=guide(t);const d=2+11*t*t;return [x+side*d*skew(t),y+side*d-lift*(.3+1.3*t)]};
const trail=(f,min=0,max=1,steps=64)=>line(Array.from({length:steps+1},(_,i)=>f(min+(max-min)*i/steps)));
const piers=[];
for(let i=-2;i<12;i++){
 let t=.20+i*.066;const [x,y]=rail(t,-7),w=3+t*15,g=239,bot=y+g;
 piers.push(path('M'+p(x-w,y)+'L'+p(x+w,y+2)+' '+p(x+w+2,bot)+' '+p(x-w-4,bot-2)+'Z','fill="url(#tw-concrete)" stroke="#527774" stroke-width=".7" stroke-opacity=".7"'));
 for(let j=1;j<Math.floor(g/13);j++){
  piers.push(path('M'+p(x-w-1,y+j*13)+'l'+p(2*w+1,1),'stroke="#174047" stroke-width=".85" opacity=".84"'));
 }
 piers.push(path('M'+p(x-w,y)+'L'+p(x-w-3,bot)+' M'+p(x+w*.6,y+2)+'L'+p(x+w*.6+1,bot-2),'fill="none" stroke="#90a393" stroke-width=".7" opacity=".38"'));
 if(i>-2){const [xp,yp]=rail(t-.066,-7);piers.push(path('M'+p(xp+5,yp+25+t*6)+'Q'+p((xp+x)/2,(yp+y)/2-2)+' '+p(x-6,y+25+t*6),'fill="none" stroke="#315551" stroke-width="'+n(4+t*2)+'"'))}
}
let lines=path(trail(t=>rail(t,-8,0),0,1.04),'fill="none" stroke="#061e26" stroke-width="20"');
lines+=path(trail(t=>rail(t,-5,0),0,1.04),'fill="none" stroke="#58706b" stroke-width="7"');
for(let i=0;i<105;i++){
 let t=.018+i*.0097;
 lines+=path(line([rail(t,.5,-1.21),rail(t,.5,1.24)]),'stroke="#a88e72" stroke-opacity="'+(.45+t*.22).toFixed(2)+'" stroke-width="'+n(.8+t*1.75)+'"');
}
lines+=path(trail(t=>rail(t,1,-1),0,1.04),'fill="none" stroke="#b0bfaf" stroke-width="1.55" opacity=".86"');
lines+=path(trail(t=>rail(t,1,1),0,1.04),'fill="none" stroke="#c1b9a0" stroke-width="1.8" opacity=".78"');
lines+=path(trail(t=>rail(t,-9,1.14),.09,1.04),'fill="none" stroke="#8e9f89" stroke-width="1" opacity=".40"');
const ledge=wrap('id="tw-tunnel-approach"',path('M-60 456Q60 509 263 513c51-23 87-41 148-50 48-6 70-42 108-44 39-4 55 10 71 34l-1 13c-30 15-18 44-46 60-29 16-85 11-131 28-144 77-156 77-236 130H-60Z','fill="url(#tw-subforest)" stroke="#577e7c" stroke-opacity=".48" stroke-width="1.1"')+Array.from({length:7},(_,i)=>path('M'+p(285+i*9,510+i*7)+'Q'+p(365,470+i*8)+' '+p(422,468+i*7)+'T'+p(526+i*5,438+i*7),'fill="none" stroke="#719b90" stroke-width=".65" opacity=".28"')).join('')+Array.from({length:12},(_,i)=>{
  const x=449+i*8.7,y=438-Math.sin(i*.16)*13+Math.max(0,i-8)*2.6,h=rr(9,23);
  return '<use href="#tw-tree" transform="translate('+p(x,y)+') scale('+p(h/21,h/20)+')" fill="#21494a" />';
 }).join(''));
const portal=wrap('id="tw-tunnel"',path('M559 462l.5-13c.2-7 3.3-11.8 9-12.9 7.1-1.4 12 4.2 12.7 11.9l.4 12-4.8 2-.4-13.2c-.2-5.5-2.5-8-6-7.8-3.6.5-6.2 4.1-6.2 9.5l.1 11.2Z','fill="#657b6b" stroke="#93a98f" stroke-width=".65"')+path('M564 462v-12.2c0-4.8 2.2-8.8 6.2-9.2 3.7-.4 6.1 2.3 6.4 7.6l.1 12.3Z','fill="#0a1d25"')+path('M560 453h3.7m-2.5-10 3 1.9m5.7-7.2.9 3.2m8.4 1.9-2.9 2.1m5.5 5.7-4.2 1','stroke="#243d3f" stroke-width=".64"'));
const bridge=wrap('id="tw-viaduct"',wrap('transform="translate(0 -27)"',ledge)+piers.join('')+lines+wrap('transform="translate(570 432) scale(1.22 1.5) translate(-570 -459)"',portal));
let lamp='';
for(let i=0;i<6;i++){
 const t=.31+i*.126, pos=rail(t,1,-1.25), x=pos[0],y=pos[1],hy=15+t*17,k=x+2+t*2;
 lamp+=path('M'+p(x,y)+'V'+n(y-hy)+'Q'+p(x,y-hy-3)+' '+p(k+6,y-hy-2),'fill="none" stroke="#5e7771" stroke-width="'+n(1+t)+'"');
 lamp+='<ellipse cx="'+n(k+6)+'" cy="'+n(y-hy)+'" rx="'+n(10+t*13)+'" ry="'+n(13+t*10)+'" fill="url(#tw-lamp)" opacity=".71"/>';
 lamp+=circ(k+6,y-hy,1.5+t*.9,'fill="#f8d59c"');
}
const train=wrap('id="tw-train"',consist(974).map(({index,x,y,angle,scale})=>
  wrap('transform="translate('+p(x,y)+') rotate('+n(angle*180/Math.PI)+') scale('+scale.toFixed(4)+')"',
    drawings[index].map(({color,path:d})=>path(d,'fill="'+color+'"')).join('')+
    (index?'<ellipse cx="40" cy="-18" rx="29" ry="22" fill="url(#tw-lamp)"/>':''))
).join(''));
const teaPath=(i,dy=0)=>Array.from({length:66},(_,j)=>[-70+1600*j/65,tea(j/65,i)+dy]);
const bands=[];
for(let i=0;i<24;i++){
  const ul=teaPath(i),ll=teaPath(i+1);
  const cl=['#21484c','#234b4c','#275053','#1a3e46','#1c4148','#224b4d'];
  bands.push(path(line([...ul,...ll.reverse()],true),'fill="'+cl[i%cl.length]+'"'));
  bands.push(path(line(ul),'fill="none" stroke="#95b3a1" stroke-width="'+(i%4===0?1.3:.6)+'" opacity="'+(i%4===0?.64:.43)+'"'));
  bands.push(path(line(teaPath(i,3.6)),'fill="none" stroke="#0b2a35" stroke-width="2" opacity=".74"'));
  let str='';
  for(let j=2;j<64;j++){
   if(rng()>.74)continue;
   const [x,y]=ul[j],rx=rr(2.3,5.2),ry=rr(1.2,2.6),dx=rr(-8,8);
   str+='M'+p(x-rx+dx,y+4)+'q'+p(rx,-ry)+' '+p(2*rx,0);
  }
  bands.push(path(str,'fill="none" stroke="#6d9683" stroke-width=".62" opacity=".7"'));
}
const foreground=wrap('id="tw-tea"',path(line([...teaPath(0),[1540,910],[-70,910]],true),'fill="url(#tw-tea-dark)"')+bands.join(''));
// Warm village lanterns trace the curve of a distant hillside.
const village=[path('M-60 380 Q40 460 170 432 T295 408 Q404 351 560 414L330 520H-50Z','fill="#164249"')];
for(let i=0;i<30;i++){
  const x=rr(181,468),y=399+(468-x)*.16+Math.cos(x*.027)*3+rr(-3,16);
  const h=rr(3,7);
  village.push(path('M'+p(x-h*.8,y)+'v-'+n(h*.66)+'l'+p(h*.9,-.34*h)+' '+p(h*.81,h*.28)+'v'+n(h*.68)+'Z','fill="#24424b"'));
  village.push(circ(x,y-h*.3,.19*h,'fill="#ffd78a"'));
  village.push(circ(x,y-h*.31,h*1.6,'fill="url(#tw-lamp)" opacity=".55"'));
}
const trees=[];
for(let i=0;i<31;i++){
 const side=i<15, x=side?rr(-90,170):rr(1230,1510),y=rr(687,970),h=rr(75,215),s=h/20;
 trees.push([y,'<use href="#tw-tree" transform="translate('+p(x,y)+') scale('+p(s*rr(.57,.85),s)+')" fill="'+['#051c27','#08242e','#103139','#133b40'][Math.floor(rr(0,4))]+'" opacity="'+n(rr(.62,1))+'"/>']);
}
trees.sort((a,b)=>a[0]-b[0]);
let porch='';
{
 const fx=1094,fy=610;
 porch=wrap('transform="translate('+p(fx,fy)+')"',path('M0 11 19 1 46 7 29 18Z','fill="#405b50" stroke="#93ab8f" stroke-width=".7"')+path('M0 11V27L29 32V18M29 32l17-9V7','fill="#1c3131" stroke="#517262" stroke-width=".8"')+path('m7 16 8 1.7v8l-8-1.5z m28 2 6-3.5v7l-6 3.5z','fill="#ffd091"')+path('m-5 12 24-12 31 7 m-39 6 16-8 m-12 11 16-9','fill="none" stroke="#abc49d" stroke-width=".6" opacity=".68"')+'<ellipse cx="17" cy="28" rx="39" ry="21" fill="url(#tw-lamp)" opacity=".35"/>');
}
const clips=ridges.map((r,i)=>'<clipPath id="tw-ridge-clip-'+i+'">'+path(r.d,'')+'</clipPath>').join('');
const defs='<defs>'+
 '<linearGradient id="tw-sky" x2="0" y2="1"><stop stop-color="#07162b"/><stop offset=".16" stop-color="#1b495d"/><stop offset=".32" stop-color="#73ada2"/><stop offset="1" stop-color="#143941"/></linearGradient>'+
 '<radialGradient id="tw-afterglow"><stop stop-color="#fff4b8"/><stop offset=".16" stop-color="#ffb980"/><stop offset=".44" stop-color="#f29575" stop-opacity=".66"/><stop offset=".71" stop-color="#f1856b" stop-opacity=".15"/><stop offset="1" stop-color="#dc8052" stop-opacity="0"/></radialGradient>'+
 '<linearGradient id="tw-sun" x2="0" y2="1"><stop stop-color="#ffffda"/><stop offset=".56" stop-color="#ffefa2"/><stop offset="1" stop-color="#ffa768"/></linearGradient>'+
 '<linearGradient id="tw-far-ridge" x2="0" y2="1"><stop stop-color="#465b72"/><stop offset=".82" stop-color="#adb4a0"/></linearGradient>'+
 '<linearGradient id="tw-mid-ridge" x2="0" y2="1"><stop stop-color="#296377"/><stop offset="1" stop-color="#77b5a5"/></linearGradient>'+
 '<linearGradient id="tw-near-ridge" x2="0" y2="1"><stop stop-color="#145057"/><stop offset=".89" stop-color="#4b9987"/></linearGradient>'+
 '<linearGradient id="tw-tree-ridge" x2="0" y2="1"><stop stop-color="#0e383f"/><stop offset="1" stop-color="#226354"/></linearGradient>'+
 '<radialGradient id="tw-peak-light"><stop stop-color="#fff6bf"/><stop offset=".16" stop-color="#ffbd70" stop-opacity=".65"/><stop offset=".59" stop-color="#fa937d" stop-opacity=".29"/><stop offset="1" stop-color="#f4816b" stop-opacity="0"/></radialGradient>'+
 '<linearGradient id="tw-cloud" x2="0" y2="1"><stop stop-color="#a1bdbc" stop-opacity="0"/><stop offset=".5" stop-color="#acc9c4" stop-opacity=".53"/><stop offset="1" stop-color="#9cb7bd" stop-opacity="0"/></linearGradient>'+
 '<linearGradient id="tw-subforest" x2="0" y2="1"><stop stop-color="#1a3d44"/><stop offset=".71" stop-color="#0a2731"/></linearGradient>'+
 '<linearGradient id="tw-tea-dark" x2=".1" y2="1"><stop stop-color="#19414a"/><stop offset="1" stop-color="#0b2430"/></linearGradient>'+
 '<linearGradient id="tw-concrete" x2="1" y2="0"><stop stop-color="#5c756b"/><stop offset=".61" stop-color="#28534f"/><stop offset="1" stop-color="#1a3c45"/></linearGradient>'+
 '<radialGradient id="tw-lamp"><stop stop-color="#ffe2a4" stop-opacity=".88"/><stop offset=".3" stop-color="#f9ba7b" stop-opacity=".34"/><stop offset="1" stop-color="#ffbb80" stop-opacity="0"/></radialGradient>'+
 '<linearGradient id="tw-text-scrim" x2="1" y2="0"><stop stop-color="#071826" stop-opacity=".34"/><stop offset=".3" stop-color="#071925" stop-opacity=".20"/><stop offset=".58" stop-color="#10232c" stop-opacity=".02"/><stop offset=".83" stop-color="#10232c" stop-opacity="0"/></linearGradient>'+
 '<linearGradient id="tw-frame" x2="0" y2="1"><stop stop-color="#070f1c" stop-opacity=".75"/><stop offset=".153" stop-color="#091822" stop-opacity="0"/><stop offset=".74" stop-color="#071a23" stop-opacity="0"/><stop offset="1" stop-color="#051822" stop-opacity=".65"/></linearGradient>'+
 '<path id="tw-tree" d="M-.45 0-.33-5-2.9-4.6-1.8-7.4-4-6.5-2.5-10.9-3.3-10.4-1.6-14.5-2.13-13.9-.7-17 .1-20 1-16.6 2.4-13.4 1.6-14.2 3.7-10.4 2.58-11 4.35-6.5 2.15-7.4 3.15-4.7 .5-5 .6 0Z"/>'+
 clips+'</defs>';
const art='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">'+defs+
  wrap('id="tw-far"',sky+dots+a.join(''))+
  wrap('id="tw-forest"',foundations+strata.join('')+grove.map(q=>q[1]).join('')+village.join(''))+
  bridge+wrap('id="tw-lamps"',lamp);
const floor=[];
const slope=x=>519+33*Math.sin(.0065*x)-12*Math.cos(.012*x)+.05*(x-440);
const lawn=Array.from({length:126},(_,k)=>[k*12,slope(k*12)+rr(-4,4)]);
floor.push(path(line([...lawn,[1500,900],[0,900]],true),'fill="url(#tw-subforest)"'));
for(let k=0;k<310;k++){
  const x=rr(0,1460),y=slope(x)+rr(0,27),h=rr(12,x<1130?53:33),s=h/20;
  const c=['#0b2731','#103638','#11383f','#103136','#0b2b32'][k%5];
  floor.push('<use href="#tw-tree" transform="translate('+p(x,y)+') scale('+p(s*.76,s)+')" fill="'+c+'"/>');
}
const finish=wrap('id="tw-floor"',floor.join(''))+foreground+porch+wrap('id="tw-cypress"',trees.map(q=>q[1]).join(''))+'<rect width="1440" height="900" fill="url(#tw-text-scrim)"/><rect width="1440" height="900" fill="url(#tw-frame)"/></svg>\n';
writeFileSync(new URL('../site/taiwan-alishan.svg',import.meta.url),art+train+finish);
writeFileSync(new URL('../site/taiwan-base.svg',import.meta.url),art+finish);

