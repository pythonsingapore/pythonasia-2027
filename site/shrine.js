/* Floating-world details, in the same 1440 x 900 space as japan-shrine.svg. */
(() => {
  'use strict';
  const {sin,cos,PI,exp} = Math, tau = 2*PI;
  const clamp = x => Math.max(0,Math.min(x,1));
  const pulse = (x,span) => exp(-(x*x)/(span*span));
  const lamps = [
    [914,598,.35],[1066,609,.42],[889,638,.56],[1109,650,.63],
    [792,694,.83],[1192,715,.98],[680,794,1.29],[1311,801,1.48],
    [574,890,1.8],[1438,887,1.95]
  ];
  const flock = [[0,0,1.08],[33,-21,.83],[48,15,.66],[71,-12,.58]];
  const flakes = ['#ffafbc','#ff8598','#ffd4c9','#ffe3ca','#f99ab0'];
  const petal = new Path2D('M-6 2 Q-4 -5 2 -4 Q4 -4 3.7 -1.5 Q7 -3 6 -.8 Q4 4 -6 2Z');
  const streamer = new Path2D('M-3 0H2V5H6V13H2V18H6V25H1V20H-3V11H1V8H-3Z');
  // Stable offsets also keep scroll reversals and still frames deterministic.
  const petals = Array.from({length:58}, (_,i) => ({
    x: 978 + 487*((.41421356*i+.14)%1),
    y: 140 + 150*((.61803399*i)%1),
    d: .16 + .83*((.23606798*i+.16)%1),
    rate: .046 + .023*((.7320508*i)%1),
    phase: (.61803399*i+.08)%1,
    ink: flakes[i%flakes.length]
  }));

  function halo(g,x,y,r,strength) {
    const gradient = g.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,'#ffea9b');
    gradient.addColorStop(.21,'#ffb04a9f');
    gradient.addColorStop(.52,'#fc794240');
    gradient.addColorStop(1,'#fc4b2600');
    g.globalAlpha=clamp(strength);
    g.fillStyle=gradient;
    g.fillRect(x-r,y-r,2*r,2*r);
  }

  // Ink swallows alternate a few beats with a long glide above the roofline.
  function swallows(g,t,a,turn) {
    const flight=(t*.060+.44+.17*turn)%1;
    const exposure=a*clamp(flight*7)*clamp((1-flight)*5);
    g.fillStyle='#281829';
    for(let i=0;i<flock.length;i++){
      const [dx,dy,size]=flock[i];
      const x=1260-670*flight+dx;
      const y=344-158*flight*flight+dy+7*sin(t*.85+i*1.8);
      const beat=sin(t*9+i*2.2)*(.22+.78*pulse(sin(.8*t+i),.54));
      const lift=6+9*beat;
      g.save();g.translate(x,y);g.scale(size,size);
      g.rotate(.12+.23*flight+.075*sin(t*1.1+i));
      g.globalAlpha=exposure*(.49+.4*size);
      g.beginPath();
      g.moveTo(-5,0);
      g.quadraticCurveTo(-2,-2,-1,-2);
      g.quadraticCurveTo(-9,-.9*lift,-14,-.65*lift);
      g.quadraticCurveTo(-7,-lift-1,1,-3);
      g.quadraticCurveTo(7,-lift-4,15,-lift);
      g.quadraticCurveTo(7,-lift+.3,3,-1);
      g.lineTo(8,2);g.lineTo(2,1);g.lineTo(6,4);g.lineTo(-1,1);
      g.closePath();g.fill();
      g.restore();
    }
  }

  function threshold(g,t,a,age,kick,hover) {
    // Folded paper streamers follow the sag of the braided rope.
    g.globalAlpha=a*.95;
    for(const x of [919,960,1034,1075]){
      const d=(x-997)/130;
      g.save();g.translate(x,511-16*d*d);
      g.rotate(.08+.12*sin(t*2+d)+.05*sin(t*4+d)+kick*(.52+.38*sin(t*9+d*2)));
      g.scale(.85+.13*sin(t*2+d),1);
      g.fillStyle='#ffedcc';g.fill(streamer);
      g.fillStyle='#e6aa86';g.fillRect(1,8,5,2);g.fillRect(-3,13,5,2);
      g.restore();
    }
    // Send the illumination from the inner sanctuary to each pair of stone lamps.
    halo(g,1000,523,66,a*(.25+.08*sin(t*2)+.24*hover+.40*kick));
    for(let i=0;i<lamps.length;i++){
      const [x,y,s]=lamps[i], cy=y-71*s;
      const wave=pulse(age-.14-.175*(i>>1),.18);
      const light=.32+.064*sin(t*2.4+i*3.7)+.033*cos(t*5.7+i*2.8)+hover*.1;
      halo(g,x,cy,s*(45+wave*33),a*(light+.46*wave)*(i===8?.56:1));
      if(wave>.025){
        halo(g,x+(i%2?-42:42)*s,y-6*s,76*s,a*.37*wave);
      }
    }
    if(age<1.42) {
      // A gilded reflection runs down the individual treads, expanding in perspective.
      for(let i=6;i<30;i++){
        const k=i/30,y=580+k*k*324;
        const energy=pulse(age-.07-.98*k,.104);
        if(energy<.025)continue;
        const beam=g.createLinearGradient(990-350*k*k,0,990+350*k*k,0);
        beam.addColorStop(0,'#ff8a3a00');beam.addColorStop(.5,'#ffe4a1');beam.addColorStop(1,'#ff8a3a00');
        g.globalAlpha=a*energy*.76;g.fillStyle=beam;
        g.fillRect(990-350*k*k,y-1,700*k*k,1+1.8*k);
      }
    }
  }

  function wind(g,t,a,kick) {
    // Fleeting narrow streaks in the upper cloud bands.
    g.lineCap='round';
    for(let i=0;i<4;i++){
      const k=(t*.081+i*.274)%1, x=1290-632*k, y=303+16*i+8*sin(k*tau+i);
      const stroke=g.createLinearGradient(x,0,x+167,0);
      stroke.addColorStop(0,'#ffe6ad00');
      stroke.addColorStop(.53,'#fff2c3');
      stroke.addColorStop(1,'#ffe6ad00');
      g.globalAlpha=a*(.42+.3*kick)*sin(PI*k);
      g.strokeStyle=stroke;g.lineWidth=i%2?.8:1.4;
      g.beginPath();g.moveTo(x,y);
      g.bezierCurveTo(x+38,y+2,x+112,y-4,x+167,y);g.stroke();
    }
  }

  function tumble(g,x,y,s,phase,ink,a) {
    if(a<.02)return;
    const flip=cos(phase*1.53);
    g.save();g.translate(x,y);g.rotate(phase);
    g.scale(s,s*(.16+.84*Math.abs(flip)));
    g.globalAlpha=a;g.fillStyle=flip>0?ink:'#ffddcd';g.fill(petal);
    if(s>1.1){
      g.strokeStyle='#c443617c';g.lineWidth=.54;
      g.beginPath();g.moveTo(-5.2,1.92);g.quadraticCurveTo(1,1,3,-1);g.stroke();
    }
    g.restore();
  }

  function blossoms(g,t,a,s) {
    const {kick=0,hover=0,age=10,compact,pointer,still}=s;
    const px=still?0:(pointer?.x??0),py=still?0:(pointer?.y??0);
    const draft=still?0:((s.p??1)-1)*215;
    const portrait=s.W<=s.H;
    const count=compact?31:petals.length;
    for(let i=0;i<count;i++){
      const {x,y,d,rate,phase,ink}=petals[i];
      const k=(t*rate*(.91+.45*d)+phase)%1;
      const turn=t*(.85+d)+i*3.5;
      const breeze=sin(.76*t+y*.018)+.46*sin(1.08*t+i);
      const drift=k*(157+233*d)+d*(32*breeze+7*px+draft)+kick*d*(62+49*sin(i));
      const u=x-drift+sin(turn)*(10+18*d)-hover*d*17;
      const v=y+k*(941-y)+d*(15*cos(1.28*turn)+py*7)-kick*(45+35*d)*sin(i);
      const fade=clamp(k*7)*clamp(8*(1-k))*clamp((u-604)/180)*(portrait?clamp((v-271)/153):1);
      const scale=.27+d*d*(.79+.58*k);
      tumble(g,u,v,scale,.8*turn+breeze*.4,ink,a*(.45+.52*d)*fade);
    }
    // A second, shorter gust peels petals off the branch when the gate is tapped.
    if(!still&&age<2.25) {
      for(let i=0;i<(compact?10:19);i++){
        const k=clamp((age-.018*i)/(1.38+.09*(i%7)));
        const x=1038+211*petals[i].phase-(92+275*petals[i].d)*k+41*sin(k*6+i);
        const y=185+91*petals[i].d+415*k+51*cos(k*7+i);
        tumble(g,x,y,.65+.85*k,i+7*k,petals[i].ink,a*sin(PI*k)*(portrait?clamp((y-271)/153):1));
      }
    }
  }

  window.drawShrine = (g,f,s) => {
    if(s.alpha<.003)return;
    const {still,alpha=1}=s;
    const a=alpha*g.globalAlpha;
    const t=still?0:s.time;
    g.save();
    g.translate(f.x,f.y);g.scale(f.zoom,f.zoom);
    g.beginPath();g.rect(0,0,1440,900);g.clip();
    const sky=a*(s.W<=s.H?.39:1);
    wind(g,t,sky,s.kick??0);
    swallows(g,t,sky,still?0:(s.p??1)-1);
    threshold(g,t,a,s.age??10,s.kick??0,s.hover??0);
    blossoms(g,t,a,s);
    g.restore();
  };
})();
