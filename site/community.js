// Miniature figures in the same inks as the five prints. Coordinates are
// relative to the planted foot, with a standing height of 100 units.
(()=>{
'use strict';
const {sin,cos,PI,max,min,abs}=Math, tau=2*PI;
const jackets=['#cb513d','#167782','#e4a440','#485395','#7f3b56','#2f575b','#f1bc84','#8e475a'];
const trim=['#ffce81','#92efeb','#ffeab8','#ffa785','#ffac85','#93d9ac','#fffbcd','#ffc494'];
const path=s=>new Path2D(s);
const coat=path('M-9-78 Q-5-83 5-81 Q12-80 12-68 L14-44 Q6-41-13-44 L-10-60Z');
const pack=path('M-4-70Q0-76 6-73Q12-72 12-65L13-52Q2-48-11-52L-10-66Q-9-70-4-70');
const canopy=path('M-39 0Q-32-17-2-19L0-22L2-19Q29-18 39 0Q31-5 20 0Q9-5 0 0Q-8-5-20 0Q-31-5-39 0');
const ribs=path('M-38-1Q-33-15 0-19Q-17-14-20-1M0-19Q16-14 20-1M0-19V-1');
const cap=path('M-8-91Q-8-101 2-100Q10-100 10-93L16-91L8-91Z');
const scarf=path('M-9-79L-18-76L-27-79L-37-73Q-32-79-25-81L-18-79L-7-83L8-81L7-77Z');
const ink='#130e26',sole='#100c20';
function figure(c,x,y,height,dir,i,phase,back=0,rain=false,dusk=false){
 const scale=height/100,step=phase*tau,swing=sin(step),rise=1.7*cos(2*step);
 const cloth=dusk?'#4b1c26':jackets[i%8],rim=dusk?'#ffb261':trim[i%8];
 const skin=i%3===2?'#b86445':'#e39161';
 function dot(x,y,rx,ry,col){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fillStyle=col;c.fill();
 }
 function line(col,w,...points){
  c.beginPath();c.moveTo(points[0],points[1]);
  for(let j=2;j<points.length;j+=2)c.lineTo(points[j],points[j+1]);
  c.strokeStyle=col;c.lineWidth=w;c.stroke();
 }
 c.save();c.translate(x,y);c.scale(scale*dir,scale);c.lineCap=c.lineJoin='round';
 dot(0,0,26,3.2,'#160c2b66');
 const hips=-47+rise;
 // Each foot stays on the ground during its supporting half-cycle. The
 // returning knee leads the ankle, lifting the shoe over the next tread.
 for(const side of [-1,1]){
  const beat=(phase+(side>0?.5:0))%1;
  const lift=max(0,-sin(beat*tau));
  const spread=side*(2+4*back),reach=17*(1-back*.82);
  const heel=spread+reach*(beat<.5?1-beat*4:-cos((beat-.5)*tau));
  const ankle=-4-(11+5*back)*lift;
  const knee=spread+heel*.45+(4+12*lift)*(1-back*.84);
  const mid=(hips+ankle)*.5-2*lift;
  const pants=side<0?ink:(i%3?'#222038':'#292343');
  line(pants,10,spread*.72,hips,knee,mid);
  line(pants,7.5,knee,mid,heel,ankle);
  line(sole,5,heel-1,ankle+1,heel+6-4*back,ankle+2);
  line(rim,1.55,heel-2,ankle+3,heel+5-3*back,ankle+4);
 }
 c.translate(1.6*(1-back)+1.8*swing*back,rise);
 if(!back)line(ink,7,1,-75,3-10*swing,-58,8-18*swing,-46);
 c.fillStyle=cloth;c.fill(coat);
 if(i%4===1){c.beginPath();c.moveTo(-9,-59);c.lineTo(-18,-31);c.lineTo(16,-32);c.lineTo(10,-57);c.fill()}
 line(rim,2,-11,-74,-6,-80,4,-80);
 line(ink,7,1,-79,2,-88);
 dot(2,-90,8.4,10,ink);
 if(back<.65){dot(6,-88,5,6,skin);dot(3,-94,8.4,5.2,ink);dot(11,-87,1.8,1.5,skin)}
 if(i%4===1||i%4===3){dot(-4,-87,6.5,10,ink);dot(-7,-96,4.8,4.8,ink)}
 if(i%4===2){c.fillStyle=cloth;c.fill(cap)}
 if(i%4===0){c.fillStyle=rim;c.fill(scarf)}
 if(back>.4||i%3===0){
  c.save();c.translate(back>.4?0:-11,0);c.scale(back>.4?1:.64,1);
  c.fillStyle=ink;c.fill(pack);line(rim,1.7,-8,-62,8,-62);dot(0,-68,2.3,2.3,rim);c.restore();
 }
 for(const side of back>.4?[-1,1]:[1]){
  const hand=rain?13:back>.4?side*(15+2*swing):6+18*swing;
  const hy=rain?-66:-46-4*abs(swing);
  const elbow=back>.4?side*15:-5+9*swing;
  line(cloth,8,back>.4?side*9:-4,-74,elbow,-58);
  line(ink,6,elbow,-58,hand,hy);dot(hand,hy,3.3,3.4,skin);
  if(!rain&&side===1&&i%4===1){
   line(rim,1.7,hand-4,hy+7,hand,hy,hand+5,hy+7);
   c.fillStyle=dusk?'#a44f33':'#e8ac65';c.fillRect(hand-8,hy+6,16,17);
  }
 }
 if(rain){
  line('#ffd4a6',1.6,13,-60,4,-124);c.translate(6,-104);c.rotate(-.12+.018*swing);
  c.fillStyle=[ink,'#b62b4d','#235990'][i%3];c.fill(canopy);c.strokeStyle=rim;c.lineWidth=1.2;c.stroke(ribs);
 }
 c.restore();
}
function street(c,w,h,t,alpha){
 const count=w<620?6:12;
 for(let j=0;j<count;j++){
  const i=j%8,dir=j%3===0?-1:1;
  const size=h*(.117+.024*(j%3));
  const rate=size*(.5+.065*(j%4));
  const u=(t*rate/(w+size*2)+.18+j*.382)%1;
  const x=(dir===1?u:1-u)*(w+size*2)-size;
  c.globalAlpha=alpha;
  figure(c,x,h*(.856+.018*(j%3)),size,dir,i,t*rate/(size*.68)+j);
 }
}
// The pair at the front of the procession turn away as the road narrows
// into temple steps. Use the same coats, packs and phase across the cut.
function journey(c,w,h,time,p,gate,off=0){
 const u=min(1,max(0,(p-.20)/.54)),blend=u*u*(3-2*u);
 const fade=1-min(1,max(0,(p-1.02)/.28));
 if(!fade)return;
 c.save();
 const front=off+h-(w<=h?min(79,h*.12)+4:h*.028);
 const base=min(71,max(31,h*(w<=h ? .057 : .076)));
 for(let j=0;j<7;j++){
  if(j>1&&!blend)break;
  const speed=j<2?.88:.71+.06*(j%4);
  const k=(time*speed/15+[.16,.175,.48,.69,.40,.78,.92][j])%1;
  const near=(1-k)**1.75,side=[-113,-68,155,-166,72,113,-70][j];
  const x=gate.x+(994+side*(.23+near))*gate.zoom;
  const y=gate.y+(579+near*324)*gate.zoom;
  const size=(19+near*75)*gate.zoom;
  const start=((.42+.68*base*.88*time/(w+base*3))%1)*(w+base*3)-base-j*.64*base;
  const opacity=min(1,k*14,(1-k)*8);
  c.globalAlpha=fade*(j<2?1-blend+blend*opacity:blend*opacity);
  const a=base*(j===1?.87:1);
  figure(c,start+(x-start)*blend,front*(1-blend)+y*blend,a+(size-a)*blend,1,j,time*speed+j*.33,blend);
 }
 c.restore();
}
window.procession={figure,street,journey};
})();
