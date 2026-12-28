// Shared inks and railway geometry for the live scene and the printed SVG.
(() => {
  'use strict';
  const {sin,cos,PI,min,max}=Math;
  const guide=t=>[570+900*t,431-28*sin(PI*t)+211*t*t+52*t*t*t*t];
  const tea=(t,i=0)=>618+8.25*i+62*sin(t*2.35-.26+i/24*.51)
    -134*Math.pow(max(0,t-.12),1.61)-38*t*t*t+27*sin(5.3*t+2.82+i/24*.88)+7*sin(t*13.7+i*.065);
  const screen=Array.from({length:66},(_,j)=>[-70+1600*j/65,tea(j/65)]).filter(([x])=>x>575);
  const mask='M575 0H1490V450L'+screen.reverse().map(([x,y])=>x.toFixed(1)+' '+y.toFixed(1)).join('L')+'L575 580Z';
  // Each vehicle is a miniature print. Only the drive linkage and steam
  // are drawn live, so the engraving is independent of the frame budget.
  function coach(engine,variant=0){
    const ink=[];
    const shape=(color,path)=>ink.push({color,path});
    const box=(x,y,w,h,c)=>shape(c,'M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z');
    const disc=(x,y,r,c)=>shape(c,`M${x-r} ${y}a${r} ${r} 0 1 0 ${r*2} 0a${r} ${r} 0 1 0 ${-r*2} 0`);
    const dark='#091d25',brass='#dd9951',light='#ffdfa0',red='#b33122';
    const glass=['#9b4629','#ffb447','#ffe49b','#fc9945'];
    box(-51,-8,102,4,dark);
    box(-40,-10,80,7,dark);
    for(const x of engine?[-34,-20,0,15,30]:[-37,-25,25,37]){
      const r=engine?7:5;
      disc(x,1-r,r,dark);disc(x,1-r,r-1,'#ae7950');disc(x,1-r,r-2,'#17303a');
      disc(x,1-r,1.6,light);
    }
    if(engine){
      // Black lacquer boiler with brass bands, copper bell and flared stack.
      shape(dark,'M-47 -12V-44L-10 -45V-35H31Q43 -35 43 -22V-10H-47Z');
      box(-11,-34,43,22,['#17252c','#52636a','#172d37','#081b25']);
      box(-10,-32,41,1.3,'#ebac6c');
      for(const x of [-5,10,26]){
        box(x,-35,3,23,'#6b402b');box(x,-34,1.6,20,brass);box(x,-32,2,3,light);
      }
      shape(dark,'M-5 -34V-40Q-4 -47 4 -44Q8 -43 8 -39V-34ZM17 -34V-44L12 -51V-55H32V-51L27 -44V-34Z');
      box(12,-55,20,2.2,light);box(16,-47,12,2,brass);box(18,-43,2,8,'#628182');
      box(-5,-40,13,2,brass);box(-4,-36,11,1.2,light);
      shape('#12242c','M30 -34C46 -38 49 -10 32 -11C22 -12 21 -31 30 -34Z');
      disc(35,-23,8.8,brass);disc(35,-23,7.4,dark);disc(35,-23,3.3,'#c04329');
      box(33,-24,4,1.6,light);
      shape('#182630','M29 -32V-41H41L44 -32Z');
      disc(39,-36,5,brass);disc(39,-36,3.6,'#fffad1');
      // Cab with a curved eave and light spilling from the driver's window.
      box(-46,-44,34,32,['#741e1c','#c64424','#892120']);
      shape(dark,'M-51 -43Q-47 -52 -34 -52H-14Q-9 -51 -6 -44Z');
      shape('#5a7776','M-50 -45Q-46 -53 -12 -50L-8 -47Z');
      box(-50,-46,43,2,light);box(-45,-43,32,2,dark);
      for(const x of [-43,-28]){
        box(x,-40,13,15,dark);box(x+1,-39,11,12,glass);
        box(x+4,-39,1,13,'#623428');
      }
      disc(-20,-32,2.5,dark);box(-24,-30,7,4,dark);
      box(-45,-24,32,1.5,light);box(-36,-21,13,6,brass);box(-35,-20,11,4,'#542e22');
      box(-47,-14,93,4,red);box(-47,-14,93,1.5,light);
      shape('#761f1b','M34 -10H45L51 -2H37Z');
      for(const x of [35,39,43])shape(brass,`M${x} -10l4 8h1l-4 -8Z`);
      box(-9,-20,32,1.3,brass);
    }else{
      // Carved timber sides, fluted jade roof and panoramic clerestory.
      const trim=variant===1?'#115153':'#a62920';
      box(-48,-37,96,29,dark);
      box(-46,-36,92,27,[trim,red,trim]);
      box(-46,-20,92,11,[trim,variant===1?'#236365':'#c53720',trim]);
      shape(dark,'M-50 -36Q-49 -44 -40 -44H40Q49 -44 50 -36Z');
      shape(['#73918c','#1e4247','#102936'],'M-38 -44H39Q46 -44 49 -37H-49Q-46 -44 -38 -44Z');
      box(-33,-46,66,3,'#192c33');box(-32,-46,64,1,light);
      for(let x=-40;x<=40;x+=5)box(x,-43,.65,6,'#adc4a64d');
      box(-49,-37,98,1.6,light);box(-47,-35,94,2,dark);
      for(let i=0;i<6;i++){
        const x=-36+i*12;
        box(x,-33,11,14,'#441c19');
        box(x+1,-32,9,12,glass);
        box(x+1,-31,9,1,'#fff0b4');
        if((i+variant)%3!==1){
          const a=x+3+(i+variant)%4;
          const y=-25-(variant+i)%2;
          const jacket=['#ae3730','#125057','#814336','#362638'][(variant+i)%4];
          disc(a,y,2.35,'#aa6544');
          disc(a-.46,y-.64,2.24,'#321d24');
          if((i+variant)%2===0)disc(a-1.55,y-2,1.25,'#321d24');
          shape(jacket,`M${a-3} -20Q${a-3} ${y+1} ${a} ${y+1}Q${a+2.9} ${y+1} ${a+2.9} -20Z`);
          box(a-1.6,y+1.6,3,.85,'#ffc164');
        }
        shape('#fff8cb69',`M${x+1} -32h5l-5 9Z`);
        box(x,-18,11,.9,light);
      }
      for(const x of [-45,37]){
        box(x,-33,8,24,'#60251d');box(x+1,-31,6,11,glass);
        box(x+2,-16,4,5,trim);
      }
      box(-46,-10,92,1.4,brass);
      shape(light,'M-36 -15H-11L-3 -20L0 -17L4 -21L12 -15H36V-14H11L4 -18L0 -14L-3 -17L-10 -14H-36Z');
      disc(0,-14,2,light);
      if(variant===2)disc(-46,-14,2.1,'#ff643b');
    }
    return ink;
  }
  const drawings=[coach(false),coach(true),coach(false,1),coach(false,2)];
  // Fit each bogie to the curve. Couplers remain close as perspective grows.
  function consist(nose){
    const cars=[];
    for(let k=0;k<4;k++){
      const t=(nose-570)/900;
      const scale=.46+.70*t;
      const slope=(-28*PI*cos(PI*t)+422*t+208*t*t*t)/900;
      const dt=48*scale/Math.hypot(1,slope)/900;
      const [x1,y1]=guide(t-2*dt),[x2,y2]=guide(t);
      const angle=Math.atan2(y2-y1,x2-x1);
      if(nose>570&&x1<1450)cars.unshift({index:[1,0,2,3][k],angle,x:(x1+x2)/2,y:(y1+y2)/2-scale-350*dt*dt,scale});
      nose=x1-5*scale;
    }
    return cars;
  }
  if(typeof window==='undefined'){
    module.exports={guide,tea,mask,drawings,consist};
    return;
  }
  const tunnel=new Path2D(mask);
  // Rasterise the engraved plates once, then re-use them at every distance.
  let plates;
  const makePlates=()=>drawings.map(inks=>{
    const canvas=document.createElement('canvas');
    canvas.width=324;canvas.height=192;
    const c=canvas.getContext('2d');
    c.setTransform(3,0,0,3,162,180);
    for(const {color,path} of inks){const outline=new Path2D(path);
      if(Array.isArray(color)){
        const start=path.match(/M[-.0-9]+ ([-.0-9]+)/);
        const y=Number(start[1]),h=Number(path.match(/v([.0-9]+)/)?.[1]||7);
        const pigment=c.createLinearGradient(0,y,0,y+h);
        color.forEach((v,i)=>pigment.addColorStop(i/(color.length-1),v));
        c.fillStyle=pigment;
      }else c.fillStyle=color;
      c.fill(outline);}
    // Copper light on the roof, cool shadow at the running boards.
    c.globalCompositeOperation='source-atop';
    const shade=c.createLinearGradient(0,-55,0,0);
    shade.addColorStop(0,'#ffd08a39');shade.addColorStop(.42,'#143c4512');
    shade.addColorStop(1,'#092f3cc0');
    c.fillStyle=shade;c.fillRect(-54,-60,108,64);
    return canvas;
  });
  function glow(c,x,y,w,h,color,power){
    c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha*=power;
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);g.addColorStop(.33,color+'75');g.addColorStop(1,color+'00');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  const vapour=document.createElement('canvas');
  vapour.width=180;vapour.height=100;
  const cloud=vapour.getContext('2d');
  for(let i=0;i<15;i++){
    const r=10+i%5*4;
    glow(cloud,36+i*7,50+13*sin(i*4),r*1.5,r,'#fff4d9',.48);
  }
  function steam(c,car,clock){
    const {angle,x,y,scale}=car;
    const u=x+scale*(22*cos(angle)+54*sin(angle));
    const v=y+scale*(22*sin(angle)-54*cos(angle));
    c.save();c.translate(u,v);c.scale(scale,scale);
    for(let i=0;i<12;i++){
      const q=((clock*.51+i/12)%1);
      const size=10+q*69;
      c.globalAlpha=.76*(1-q)**1.28;
      c.drawImage(vapour,-q*115-size*.5,-q*42-7*sin(q*5)-size*.27+q*6*sin(clock*2+i),size,size*.57);
    }
    c.restore();
  }
  function train(c,nose,kick,clock){
    c.save();c.clip(tunnel);
    for(const car of consist(nose)){
      const {index,angle,x,y,scale}=car;
      if(index===1)steam(c,car,clock);
      c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
      c.globalAlpha*=min(1,.68+scale*.29);
      c.fillStyle='#04172275';c.fillRect(-49,-2,98,5);
      if(index===1){
        const light=c.createLinearGradient(41,-36,112,-36);
        light.addColorStop(0,'#ffdc8470');light.addColorStop(1,'#ffd87800');
        c.fillStyle=light;c.beginPath();c.moveTo(40,-36);c.lineTo(112,-42);c.lineTo(112,-9);c.fill();
        glow(c,84,0,59,4,'#ffdb96',.6);
      }
      c.drawImage(plates[index],-54,-60,108,64);
      if(index===1){
        const angle=clock*7.4;
        c.fillStyle='#dfa560';c.fillRect(-1+2*cos(angle),-7+2*sin(angle),33,1.9);
        glow(c,39,-36,25,23,'#ffb545',.74+.18*kick);
        glow(c,39,-36,7,7,'#fffbe6',1);
      }else{
        // A passenger raises a hand in the light of an open window.
        const pane=[2,0,1,3][index], arm=-36+pane*12+7;
        const angle=sin(clock*5.6+index)*.7;
        c.strokeStyle='#46252a';c.lineWidth=1.28;c.lineCap='round';
        c.beginPath();c.moveTo(arm-2,-21);c.lineTo(arm,-23);
        c.lineTo(arm+.6+angle,-27);c.stroke();
        c.fillStyle='#422124';c.beginPath();c.arc(arm+.6+angle,-27.3,1,0,2*PI);c.fill();
        glow(c,0,-25,52,14,'#ffad43',.10+.025*sin(clock*.9+x*.013));
      }
      c.restore();
    }
    c.restore();
  }
  // Several small islands of mist pass in front of one another at different
  // depths. They thin out around the bridge to keep its silhouette readable.
  function mist(c,clock,compact,px){
    const flecks=compact?5:9;
    for(let i=0;i<flecks;i++){
      const u=clock*(.14+i%3*.044)+i*3.7;
      const x=501+(i*353)%896+sin(u)*72+px*8;
      const y=[321,367,425,489,413,336,461,354,369][i]+5*sin(u*.82);
      const r=105+(i%4)*47;
      glow(c,x,y,r,10+i%3*6,i%3?'#c2efda':'#ffe7b0',.24+.05*sin(u*2));
    }
  }
  function birds(c,t,px){
    // Distant birds circle the ridge in a loose formation.
    c.save();c.translate(829+sin(t*.135)*136+px*5,197+sin(t*.19)*15);
    c.strokeStyle='#173840';c.globalAlpha*=.8;
    for(let i=0;i<5;i++){
      const x=[0,18,29,-17,-39][i]+sin(t*.42+i)*4;
      const y=[0,7,17,15,30][i]+cos(t*.81+i*4)*4;
      const size=6-(i%3)*.92, flap=.43+.49*sin(t*3.15+i*2.67);
      c.lineWidth=size*.28;
      c.beginPath();c.moveTo(x-size,y-size*flap);
      c.quadraticCurveTo(x-size*.62,y-size*flap,x,y);
      c.quadraticCurveTo(x+size*.66,y-size*flap,x+size,y-size*flap*.83);c.stroke();
    }
    c.restore();
  }
  // A scalloped paper shell, four folded faces and a burner ring.
  // Draw this once at high resolution; each lantern catches a different breeze.
  function makeLantern(){
    const plate=document.createElement('canvas');
    plate.width=460;plate.height=520;
    const g=plate.getContext('2d');g.setTransform(3,0,0,3,230,266);
    glow(g,0,4,76,82,'#ff812d',.28);
    const paper=g.createLinearGradient(0,-39,0,36);
    for(const [t,color] of [[0,'#f54723'],[.36,'#ff652d'],[.7,'#ffb137'],[1,'#fff7a6']])paper.addColorStop(t,color);
    const shell=new Path2D('M-16 32Q-17 19 -24 1Q-31 -26 -26 -31Q-22 -36 -8 -39L12 -38Q27 -35 28 -28Q28 -9 21 9L15 32Q1 37 -16 32Z');
    g.fillStyle=paper;g.fill(shell);g.strokeStyle='#ffab54';g.lineWidth=.7;g.stroke(shell);
    g.save();g.clip(shell);
    g.fillStyle='#b616204d';g.fill(new Path2D('M-28 -37L-8 -39Q-9 -5 -4 35L-21 34Z'));
    g.fillStyle='#b6183343';g.fill(new Path2D('M11 -40L34 -33L25 36H8Q16 0 11 -40Z'));
    g.strokeStyle='#fae2a580';g.lineWidth=.7;
    g.stroke(new Path2D('M-8 -39Q-9 -5 -4 35M11 -40Q16 0 8 36M-31 -30Q1 -36 30 -30M-20 29Q0 34 18 29'));
    glow(g,0,28,20,36,'#fffdb0',.84);
    g.restore();g.beginPath();g.ellipse(0,32,15.5,3.5,0,0,2*PI);g.fillStyle='#a02219';g.fill();
    g.strokeStyle='#ffd77a';g.lineWidth=1.2;g.stroke();
    glow(g,0,31,18,8,'#ffc138',.92);glow(g,0,30,8,11,'#fffab4',1);
    return plate;
  }
  let lantern;
  const festival=[
    [94,232,.18],[330,163,.26],[455,224,.58],[684,288,.18],
    [542,139,.15],[277,313,.3],[374,256,.18],[166,269,.4],
    [213,186,.98],[620,211,.37],[744,255,.1],[1284,158,.23]
  ];
  function lanterns(c,t,px,kick,f,width){
    const span=(width||f.w||1440)/f.zoom;
    const left=-f.x/f.zoom;
    const narrow=span<900;
    festival.forEach(([x,y,s],i)=>{
      if(narrow){
        if(i>6)return;
        x=left+(.06+.52*x/744)*span;
        y=185+.73*(y-128);
        s*=.80;
      }
      const k=i*4.56,wind=.26*t+k;
      const dx=(12+15*s)*sin(wind*.72)+s*(px*12+kick*11);
      const dy=sin(wind)*20+sin(wind*2.03)*6+4*cos(k)-kick*s*9;
      c.save();c.translate(x+dx,y+dy);c.rotate(.13*sin(wind*1.23)+.03*cos(k));c.scale(s,s);
      c.globalAlpha*=.83+.09*sin(t*1.5+k)+min(.12,s*.17);
      c.drawImage(lantern,-77,-89,154,174);
      c.restore();
    });
  }

  window.drawAlishan=(c,f,state)=>{
    plates??=makePlates();
    lantern??=makeLantern();
    const {time,p,alpha=1,still,compact,pointer,kick=0}=state;
    if(alpha<.001)return;
    const t=still?0:time,px=still?0:(pointer?.x||0);
    c.save();c.globalAlpha*=alpha;c.translate(f.x,f.y);c.scale(f.zoom,f.zoom);
    c.beginPath();c.rect(0,0,1440,900);c.clip();
    glow(c,1066,231,227,117,'#ffca71',.18+.04*sin(t*.58)+kick*.15);
    birds(c,t,px);lanterns(c,t,px,kick,f,state.W);
    // Enter with the engine near the centre, even after a long pause in Japan.
    const phase=still?9:((state.W<=state.H?8.3:5.7)+(state.trainSeconds??0)+Math.min(0,p-1.62)*4)%24;
    const nose=558+phase*(40+.56*phase);
    train(c,nose,kick,t);
    mist(c,t,compact,px);
    const [x,y]=guide((nose-16-570)/900);
    const point=c.getTransform().transformPoint({x,y:y-31});
    c.restore();
    return [point.x/c.canvas.width,point.y/c.canvas.height];
  };
})();
