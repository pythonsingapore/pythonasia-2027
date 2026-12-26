// Let Node regenerate the static fallback and the browser produce the same vector off-thread.
function drawChinatown(){
let seed=202703;
const random=()=> (seed=(1664525*seed+1013904223)>>>0)/4294967296;
const n=x=>+x.toFixed(2);
const gold='#ffdaa1', ice='#a7c3ef', ink='#0c1639', plum='#343365', dim='#766493';
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="360" viewBox="0 0 1600 360" preserveAspectRatio="none" stroke-linejoin="round" stroke-linecap="round">';
function group(transform='',opacity=1){svg+='<g transform="'+transform+'" opacity="'+opacity+'">'}
function end(){svg+='</g>'}
function rect(x,y,w,h,c){svg+='<rect x="'+n(x)+'" y="'+n(y)+'" width="'+n(w)+'" height="'+n(h)+'" fill="'+c+'"/>'}
function line(d,c=gold,w=.85,fill='none'){svg+='<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="'+fill+'"/>'}
function oval(x,y,w,h,c){svg+='<ellipse cx="'+n(x)+'" cy="'+n(y)+'" rx="'+n(w)+'" ry="'+n(h)+'" fill="'+c+'"/>'}
function gradient(name,colors,radial=false,horizontal=false){
  const tag=radial?'radialGradient':'linearGradient';
  svg+='<'+tag+' id="'+name+'" '+(radial||horizontal?'':'x2="0" y2="1"')+'>';
  colors.forEach(([offset,c,a=1])=>svg+='<stop offset="'+offset+'" stop-color="'+c+'" stop-opacity="'+a+'"/>');
  svg+='</'+tag+'>';
}
svg+='<defs>';
gradient('dusk',[[0,'#594a99',0],[.42,'#735ead',.48],[.77,'#fe9890',.92],[1,'#ffd1a1']]);
gradient('amber',[[0,'#ffebad'],[.32,'#ffa560',.55],[1,'#ee7761',0]],true);
gradient('flat',[[0,'#293765'],[.48,'#384478'],[1,'#656098']],false,true);
gradient('tower',[[0,'#656298'],[.4,'#494980'],[1,'#293b75']],false,true);
gradient('eaves',[[0,'#b4626a'],[1,'#512a54']]);
gradient('road',[[0,'#534370'],[.24,'#232955'],[1,'#070f2a']]);
gradient('shop',[[0,'#ea925f'],[.46,'#ffdb95'],[1,'#7d434a']]);
svg+='</defs>';
rect(0,0,1600,284,'url(#dusk)');
for(let i=0;i<70;i++)rect(random()*1600,90+random()*140,20+random()*160,.5,'#ffd6b525');
// Mist between two distant ranks of low-rise flats.
for(let k=0;k<2;k++){
  group('',.42+k*.32);
  for(let x=-10;x<1600;){
    const w=28+Math.floor(random()*60),y=155+Math.floor(random()*66)+k*28;
    rect(x,y,w,280-y,k?plum:dim);rect(x+9,y-5,w*.45,5,k?plum:dim);
    rect(x,y,w,1,ice);
    for(let j=0;j<7;j++)rect(x+2,y+j*9+4,w-5,2,'#2026518a');
    for(let j=0;j<11;j++)rect(x+3+Math.floor(random()*(w-8)/5)*5,y+4+Math.floor(random()*7)*9,3,1.5,random()<.7?gold:ice);
    x+=w+random()*17;
  }
  end();
}
gradient('tile',[[0,'#716085'],[.3,'#41315b'],[1,'#171e42']]);
gradient('lacquer',[[0,'#68203c'],[.25,'#f77146'],[.47,'#c93a30'],[1,'#651733']],false,true);
gradient('timber',[[0,'#241839'],[.5,'#86233b'],[1,'#421333']]);
gradient('paper',[[0,'#fff2b8'],[.6,'#fdad65'],[1,'#ad4c4a']]);
const red='url(#lacquer)',wall='url(#timber)',warm='url(#paper)';
function lantern(x,y,r){
  group('translate('+n(x)+' '+n(y)+') scale('+n(r/6)+')');
  oval(0,0,17,18,'url(#amber)');oval(0,0,6,7,'#f74830');
  oval(0,0,3.9,6.8,'#ff7935');oval(0,0,1.7,6.8,'#ffbc53');
  rect(-2.8,-7,5.6,1.3,gold);rect(-2.8,6,5.6,1.2,gold);rect(-.65,7,1.3,4,'#ff8751');
  end();
}
function eaves(x,y,w,h,roof='url(#tile)'){
  group('translate('+x+' '+y+')');
  const a=w*.5,b=n(a*.72),lift=n(h*.53);
  line('M-'+a+' '+lift+' Q-'+b+' '+n(h*.9)+' -'+b+' 0H'+b+' Q'+b+' '+n(h*.9)+' '+a+' '+lift+' L'+(a-9)+' '+h+' H-'+(a-9)+'Z','#ffba76',1.3,roof);
  for(let i=-Math.floor((a-12)/5);i<=Math.floor((a-12)/5);i++){
    const k=i*5;
    line('M'+n(k*.71)+' 1Q'+n(k*.8)+' '+n(h*.65)+' '+k+' '+(h-1),i%3?'#ac89a8':'#f1bd94',.64);
  }
  line('M-'+a+' '+lift+'q5 6 14 '+(h-lift)+'H'+(a-14)+'q9 '+n(lift-h+6)+' 14 '+n(lift-h),gold,1.6);
  rect(-b,-1,b*2,2,'#fa9c5f');
  rect(10-a,h+1,w-20,3,'#a63834');
  for(let k=16-a;k<a-12;k+=7)rect(k,h+1,3,1.5,gold);
  for(const side of [1,-1]){
    group('scale('+side+' 1)');
    line('M'+(b-9)+' 0q12 -1 14 -8l-1 9',gold,1.35,'#bf5a44');
    line('M'+(a-12)+' '+n(lift+2)+'q11 0 14 -6l-3 9',gold,1.3,'#c26458');
    end();
  }
  end();
}
function windowBay(x,y,w,h,color){
  rect(x,y,w,h,ink);rect(x+1,y+1,w-2,h-2,color);
  for(let i=1;i<4;i++)rect(x+w*i/4,y,1,h,'#49213d');
  rect(x,y+h*.36,w,1.2,'#4b253b');
  rect(x,y+h-2,w,1.6,gold);
}
// Twin roof pavilions, continuous galleries, lanterns and recessed entry.
function gallery(x,y,w,h,count){
  group('translate('+x+' '+y+')');
  rect(-w/2,0,w,h,wall);
  const gap=w/count;
  for(let i=0;i<count;i++){
    const u=-w/2+gap*i;
    rect(u+3,5,gap-6,h-7,'#371934');
    windowBay(u+6,10,gap-12,h-14,warm);
    rect(u+4,4,gap-8,3,'#f69553');
    for(let j=5;j<gap-3;j+=4)rect(u+j,4,2,2,'#74314a');
  }
  for(let i=0;i<=count;i++){
    const u=-w/2+gap*i;
    rect(u-3,2,6,h,red);rect(u-2.5,5,.85,h-7,gold);
    for(let k=0;k<3;k++)rect(u-10+2*k,2+2.15*k,20-k*4,1.6,k===1?'#b13832':gold);
  }
  rect(-w/2-4,h-6,w+8,5,'#ad3e37');
  for(let j=0;j<w;j+=6)rect(j-w/2,h-8,1,6,gold);
  rect(-w/2-5,h-8,w+10,1.3,gold);rect(-w/2-5,h-1,w+10,1.2,'#ffa05a');
  end();
}
group('translate(710 0)');
oval(0,200,360,160,'url(#amber)');
rect(-143,125,286,174,ink);rect(-63,79,126,165,wall);
gallery(0,89,130,49,5);eaves(0,71,172,19);
gallery(0,166,126,47,5);eaves(0,148,170,17);
for(const s of [-1,1]){
  const x=s*83;
  gallery(x,48,77,32,3);eaves(x,29,117,17);
  oval(x,23,2.8,4,gold);
  gallery(x,91,113,47,3);eaves(x,69,152,21);
  gallery(x,162,119,50,3);eaves(x,140,164,21);
  for(const y of [96,166]){
    for(const dx of [-40,0,40])oval(x+dx,y+18,28,30,'url(#amber)');
  }
  gallery(s*122,230,89,40,3);eaves(s*122,206,137,22);
  rect(s*122-43,270,86,30,'#6b3849');
  rect(s*122-39,273,78,24,warm);
  for(let j=-1;j<=1;j++)oval(s*122+j*21,285,4.5,8,'#c45240');
  for(let j=-1;j<=1;j++)lantern(s*122+j*24,272,4);
}
rect(-154,136,308,5,'#8e3231');rect(-155,135,310,1.6,gold);
for(let j=-148;j<=148;j+=8)rect(j,129,1.4,7,'#ffe2a2');
rect(-155,128,310,1.4,gold);
rect(-78,219,156,81,ink);
eaves(0,219,192,27);
for(let i=-1;i<=1;i++){
  const x=i*43;
  rect(x-18,248,36,51,wall);
  rect(x-15,259,30,38,i?'#be4a32':'#4b172c');
  rect(x-1,259,2,37,red);oval(x,274,2,2,gold);
  for(const s of [-1,1])rect(x+s*21-3,248,6,51,red);
  lantern(x,255,6);
}
rect(-16,226,32,15,gold);rect(-15,227,30,13,'#182343');
for(let k=-1;k<=1;k++)line('M'+k*8+' 229l3 4 -3 4 -3 -4Z',gold,1.1);
for(let j=0;j<4;j++)rect(-75-j*3,297+j*2,150+j*6,1.3,ice);
end();
// The five-foot ways and alternating shutters of the neighbouring shops.
function shop(x,y,w,k){
  group('translate('+x+' '+y+')');
  const h=302-y,tone=['#667fb3','#ba6a68','#408090','#926690','#c18672'][k%5];
  rect(0,0,w,h,ink);rect(2,0,w-4,h-43,tone);
  rect(1,1,w-2,5,plum);rect(-1,-2,w+2,2,gold);
  if(k%2){
    line('M3 -3Q17 -5 19 -14H'+(w-19)+'Q'+(w-17)+' -5 '+(w-3)+' -3Z',gold,1,tone);
    oval(w/2,-8,4,4,ink);oval(w/2,-8,2,2,gold);
  }else line('M1 -4L9 -16H'+(w-9)+'L'+(w-1)+' -4Z',gold,1,'url(#eaves)');
  const floors=h>129?2:1,dy=(h-50)/floors;
  for(let f=0;f<floors;f++){
    const y=8+dy*f;
    rect(0,y,w,2,gold);
    for(let i=0;i<3;i++){
      const a=5+i*(w-8)/3,b=(w-8)/3-3;
      line('M'+a+' '+(y+dy-6)+'V'+(y+14)+'q'+n(b/2)+' -15 '+n(b)+' 0V'+n(y+dy-6)+'Z','#f3c58f',1.5,ink);
      windowBay(a+2,y+13,b-4,dy-20,random()>.42?warm:'#596393');
      if(i!==1)for(let row=0;row<6;row++)rect(a+2,y+16+row*3,b*.48,1.6,'#28385c');
    }
  }
  rect(0,h-45,w,44,'#1a1b38');rect(7,h-34,w-14,30,'url(#shop)');
  for(let i=0;i<4;i++)rect(6+i*(w-12)/3,h-34,3,34,ink);
  for(let i=0;i<10;i++)rect(i*w/10,h-43,w/10,10,i%2?'#f2ba87':k%2?'#b34951':'#375b7b');
  rect(0,h-44,w,1.5,gold);rect(0,h-33,w,2,ink);
  for(const xx of [6,w-6])lantern(xx,h-31,4);
  for(let j=0;j<4;j++){
    const xx=15+random()*(w-30);
    oval(xx,h-13,2.4,2.8,ink);oval(xx,h-6,3.6,6,ink);
  }
  rect(12,h-8,w-24,2,ink);end();
}
for(let i=0;i<6;i++)shop(6+84*i,173+[6,22,-13,4,-20,20][i],84,i);
for(let i=0;i<8;i++)shop(913+86*i,168+[17,0,12,26,-10,9,-22,5][i],86,i+2);
// Strings of lanterns terminate at either side of the temple.
for(const [x,w,y] of [[-15,272,130],[257,253,130],[910,366,125],[1276,345,125]]){
  line('M'+x+' '+y+'q'+w/2+' 86 '+w+' 0','#ebb280',.9);
  const count=Math.floor(w/29);
  for(let i=0;i<count;i++){
    const u=(i+.5)/count,v=x+w*u,z=y+172*u*(1-u);
    rect(v,z,1,9,ink);lantern(v,z+13,i%2?5:7);
  }
}
for(const x of [46,221,404,516,903,1076,1323,1502]){
  rect(x-1,242,2,62,ink);rect(x,245,.75,55,ice);
  oval(x,244,26,29,'url(#amber)');oval(x,244,3,4,'#fff2b0');
}
rect(0,303,1600,57,'url(#road)');rect(0,304,1600,1.6,gold);
for(let j=0;j<480;j++)rect(random()*1600,306+random()*51,random()*28,.7,random()<.5?'#0f143e90':'#9482c02e');
for(let x=0;x<1600;x+=27){
  const h=18+random()*38;
  group('',.36);oval(x,307,14,h*.58,'url(#amber)');end();
  for(let i=0;i<12;i++){
    const u=random()**2;
    group('',n((1-u)*.65));
    rect(x-6+(random()-.5)*(8+17*u),305+u*h,3+random()*15,.5+random(),random()<.8?gold:ice);end();
  }
}
for(let k=0;k<28;k++){
  const x=Math.floor(random()*1560),y=300+Math.floor(random()*6);
  oval(x,y-14,2.2,2.6,ink);
  line('M'+x+' '+(y-11)+'l-2 6 -1 6m3 -12l1 6 2 6',ink,2.2);
  rect(x-2.5,y-11,5,7,k%4?ink:'#8c384d');
}
return svg+'</svg>';
}
if(typeof module!=='undefined')module.exports=drawChinatown;
else self.postMessage(new Blob([drawChinatown()],{type:'image/svg+xml'}));
