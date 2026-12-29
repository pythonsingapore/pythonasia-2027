(() => {
  'use strict';
  const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx)return;
  const sections=[...document.querySelectorAll('main > section')];
  const touchScreen=matchMedia("(pointer:coarse)");
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const smallScreen=matchMedia('(max-width: 900px), (max-height: 539px), (pointer: coarse)');
  const wash=window.createInkWash();
  let trainTime=0, enginePosition, lastExposure=-1;
  const TAU=2*Math.PI, {sin,cos,pow,exp,abs}=Math;
  const clamp=x=>Math.max(0,Math.min(1,x)), mix=(a,b,t)=>a+(b-a)*t;
  const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
  const bez=(a,b,c,d,u)=>{const v=1-u;return v*v*v*a+3*v*v*u*b+3*v*u*u*c+u*u*u*d};
  const rgb=s=>s.match(/../g).map(x=>parseInt(x,16));
  const tone=(a,b,t)=>'rgb('+a.map((v,i)=>Math.round(mix(v,b[i],t))).join(',')+')';
  const add=(g,stops)=>{for(const [t,c] of stops)g.addColorStop(t,c);return g};
  const seed=n=>()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
  function make(w,h){
    const c=document.createElement('canvas');
    c.width=Math.ceil(w);c.height=Math.ceil(h);return c;
  }

  // The same six fans of cubics unfold into every orchid. Each outer rim
  // has two cubic segments, which straighten along a glider's back edge.
  const petals=[
    {rim:[-136,-257,-185,-370,-66,-421,6,-403,77,-423,154,-342,134,-254],
     elbow:[-26,-88,-107,-174,56,-84,109,-158],curl:[-44,12],wing:[-226,65,-209,261],phase:.9,ink:0,depth:.64},
    {rim:[-358,121,-408,218,-311,310,-238,324,-145,363,-42,336,-28,223],
     elbow:[-75,16,-313,27,-4,107,26,146],curl:[25,-34],wing:[-209,261,-81,140],phase:1.8,ink:1,depth:.72},
    {rim:[38,225,68,361,176,372,270,302,355,267,398,166,341,83],
     elbow:[35,66,13,153,93,-9,270,11],curl:[-19,35],wing:[-226,65,-178,105],phase:3.2,ink:0,depth:.83},
    {rim:[-277,-257,-375,-312,-504,-216,-478,-109,-511,-9,-394,108,-277,89],
     elbow:[-71,-26,-152,-193,-117,3,-141,70],curl:[33,-45],wing:[-465,-88,-226,65],phase:2.3,ink:2,depth:1},
    {rim:[267,86,370,125,502,8,470,-92,513,-186,400,-302,277,-245],
     elbow:[87,20,164,52,80,-72,164,-188],curl:[-30,-39],wing:[-177,105,-112,338],phase:4.1,ink:3,depth:.98},
    {rim:[-115,151,-160,223,-71,271,1,249,81,267,157,180,111,129],
     elbow:[-74,38,-63,91,91,42,58,99],curl:[8,16],wing:[-177,105,-155,136],phase:1.75,ink:4,depth:1}
  ];
  const colors=[
    '190e51 39218b 222393 17339a 457bd2 cdeaff 9cbbff',
    '241547 642b86 44218f 20299f 314cac aca9ff dbadff',
    '302054 6e3091 3432be 1345ce 3f8cee c9faff a5eaff',
    '371d56 763da3 4333bf 184bd2 4f9af1 cbfbff bceaff',
    '421039 ef6056 bd1861 a3136a cf3a96 ffd990 ffbdc0',
    '271707 97681d 8f540f b88735 e6b85b fff4bf ffdf8d',
    '11203b 526187 415276 657ea0 9cbfe5 f9fdff dfedff',
    '371908 874727 733724 a14c26 d7804f ffe6bc ffb987'
  ].map(a=>a.split(' ').map(rgb));
  const nose=[452,-215], U=68,V=48,stride=(V+1)*2;
  function mesh(p){
    const bloom=new Float32Array((U+1)*stride),folded=new Float32Array(bloom.length);
    const {rim,elbow:q,curl,wing,phase}=p;
    const curve=p.curve=new Float32Array((U+1)*4);p.handles=new Float32Array(curve.length);
    for(let i=0;i<=U;i++){
      const u=i/U,k=i<U/2?0:6,f=2*u-k/6;
      const fold=sin(TAU*(2.3*u+.07*phase))+.42*sin(TAU*5.2*u+phase);
      const wave=(.021*sin(u*18+phase)+.008*sin(u*47+phase)+.005*sin(u*76+phase))*(p.ink===4?2.75:1);
      for(let a=0;a<2;a++){
        const x=bez(rim[k+a],rim[k+a+2],rim[k+a+4],rim[k+a+6],f)*(1+wave);
        const A=mix(q[a],q[a+4],u)+curl[a]*sin(Math.PI*u)*.8;
        const B=mix(q[a+2],q[a+6],u)+curl[a]*sin(Math.PI*u)*1.14;
        const tail=mix(wing[a],wing[a+2],u);
        const bend=B+fold*curl[a]*.68;
        curve[4*i+a]=A;curve[4*i+a+2]=bend;
        for(let j=0;j<=V;j++){
          const t=j/V,idx=i*stride+2*j+a;
          bloom[idx]=bez(0,A,bend,x,t);
          folded[idx]=mix(nose[a],tail,t);
        }
      }
    }
    p.bloom=bloom;p.folded=folded;p.points=new Float32Array(bloom.length);
    p.dots=[];
    const rnd=seed(Math.round(phase*2117));
    for(let i=0;i<(p.ink===4?400:245);i++){
      const u=rnd(),t=.11+pow(rnd(),1.65)*.83;
      p.dots.push([Math.floor(u*U),Math.floor(t*V),.3+1.45*pow(rnd(),3),rnd()]);
    }
  }
  petals.forEach(mesh);

  function panel(c,p,index,b,metal,tint,detail){
    const {bloom,folded,points:m,phase,depth}=p, z=smooth(0,1,b);
    // The heart has one hinge. The ribs lag it by different amounts, but
    // every fan begins at that same hinge and lands exactly on the glider.
    const progress=z+sin(Math.PI*z)*timing[index], dx=(z-progress)*nose[0],dy=(z-progress)*nose[1];
    for(let k=0;k<m.length;k+=2){
      m[k]=mix(bloom[k],folded[k],progress)+dx;
      m[k+1]=mix(bloom[k+1],folded[k+1],progress)+dy;
    }
    const ox=m[0],oy=m[1],tip=U/2*stride+V*2,tx=m[tip],ty=m[tip+1];
    const base=colors[p.ink], alt=colors[metal<0?5:metal+5];
    const palette=base.map((x,k)=>{
      const paint=p.ink===4?x.map((v,i)=>mix(v,colors[5][k][i],clamp(z*1.2))):x;
      return tone(paint,alt[k],tint);
    });
    // Use analytic Bézier handles for the long veins, sampling only the crosshatching.
    const h=p.handles,rim=2*V, moving=z>0&&z<1;
    for(let i=0;i<=U;i++){
      const r=i*stride+rim;
      for(let j=0;j<4;j++){
        const a=j%2,q=i*4+j;
        h[q]=mix(p.curve[q],mix(nose[a],folded[r+a],j<2?1/3:2/3),progress)+(a?dy:dx);
      }
    }
    const vein=(i,back=false)=>{
      const a=i*4,r=i*stride+rim;
      if(back)c.bezierCurveTo(h[a+2],h[a+3],h[a],h[a+1],ox,oy);
      else c.bezierCurveTo(h[a],h[a+1],h[a+2],h[a+3],m[r],m[r+1]);
    };
    const path=(from,to)=>{
      c.beginPath();c.moveTo(ox,oy);
      vein(from);
      for(let i=from+1;i<=to;i++){const k=i*stride+V*2;c.lineTo(m[k],m[k+1])}
      vein(to,true);
      c.closePath();
    };
    const across=row=>{
      c.beginPath();
      for(let i=0;i<=U;i++){
        const k=i*stride+row*2;
        if(!i)c.moveTo(m[k],m[k+1]);else c.lineTo(m[k],m[k+1]);
      }
    };
    const large=Math.max(1,Math.hypot(tx-ox,ty-oy));
    const under=add(c.createRadialGradient(ox,oy,0,ox,oy,large*1.04),[
      [0,palette[0]],[.13,palette[1]],[.38,palette[2]],[.69,palette[3]],[.89,palette[4]],[1,palette[5]]
    ]);
    const line=add(c.createLinearGradient(ox,oy,tx,ty),[
      [0,palette[1]],[.21,palette[6]],[.39,palette[4]],[.64,palette[5]],[.84,palette[6]],[1,palette[5]]
    ]);
    c.save();
    c.lineJoin='round';c.lineCap='round';
    path(0,U);c.fillStyle='#07091b';c.fill();
    c.globalAlpha=(.75+.17*depth)*mix(1,.8+depth*.14,z);c.fillStyle=under;c.fill();
    // Graze the deep angular furrows with the same light as the engraved veins.
    const glint1=.24+.08*sin(phase),glint2=.86-.06*cos(phase);
    const step=moving?(compact?4:2):1;
    for(let i=0;i<U;i+=step){
      const u=(i+.5*step)/U;
      const cut=sin(19*u+phase-.6)+.52*sin(38*u+phase)+.25*sin(63*u);
      const ridge=exp(-pow((u-glint1)/.074,2))+.75*exp(-pow((u-glint2)/.058,2));
      const lighting=mix(-.29+.31*cut+ridge*.48-.23*cos(9*u),-.26+.41*u+.24*(index===3)-.18*(index<=2),z);
      path(i,i+step);c.globalAlpha=Math.min(1,abs(lighting));
      c.fillStyle=lighting<0?'#02061d':palette[5];c.fill();
    }
    c.strokeStyle=line;
    for(let i=1;i<U;i+=moving&&compact?2:1){
      const u=i/U;
      c.globalAlpha=(.44+.32*pow(cos(11*u+phase),2)+.18*(i%4===0))*depth;
      c.lineWidth=detail*(i%5===0?1.44:.83)*(1-.2*z);
      c.beginPath();c.moveTo(ox,oy);
      vein(i);
      c.stroke();
    }
    c.lineWidth=.68*detail;
    for(let j=4;j<V;j+=moving?(compact?7:4):1){
      across(j);c.globalAlpha=(j%6===0?.28:.13)*(1-.63*z);
      c.strokeStyle=j%3===0?'#040a27':palette[5];c.stroke();
    }
    c.globalAlpha=.72;c.strokeStyle=palette[6];c.lineWidth=detail*(1.2+.56*z);path(0,U);c.stroke();
    c.globalAlpha=.9;c.strokeStyle=palette[5];c.lineWidth=detail*1.46;across(V);c.stroke();
    c.globalAlpha=.72;c.lineWidth=detail*.76;c.setLineDash([1.25*detail,4*detail]);across(V-1);c.stroke();
    c.setLineDash([]);
    if(z<.98){
      c.fillStyle=palette[5];c.globalAlpha=.67*(1-z);c.beginPath();
      for(let d=0;d<p.dots.length;d+=moving?4:1){
        const [i,j,r,k]=p.dots[d];
        const q=i*stride+j*2;
        const x=m[q]+(m[q+2]-m[q])*k,y=m[q+1]+(m[q+3]-m[q+1])*k,rad=r*detail;
        c.moveTo(x+rad,y);c.arc(x,y,rad,0,TAU);
      }
      c.fill();
    }
    c.restore();
  }
  function eye(c,fold,metal,tint){
    if(fold>=.999)return;
    const z=smooth(0,1,fold),s=1-z;
    c.save();c.translate(nose[0]*z,nose[1]*z);c.scale(s,s);c.rotate(-.055);
    const g=colors[metal<0?5:metal+5],col=colors[5].map((v,i)=>tone(v,g[i],tint));
    const gold=add(c.createLinearGradient(-90,0,80,100),[[0,col[5]],[.28,col[4]],[.45,col[2]],[.64,col[4]],[.82,col[5]],[1,col[3]]]);
    const lip=add(c.createLinearGradient(0,-40,0,178),[[0,col[5]],[.27,col[4]],[.49,col[1]],[.82,col[4]],[1,col[5]]]);
    const plum=tone(rgb('531056'),g[0],tint),pink=tone(rgb('f47aaf'),g[5],tint);
    function engrave(path,fill,stroke,width=1.45){
      const d=new Path2D(path);
      if(fill){c.fillStyle=fill;c.fill(d)}
      if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(d)}
    }
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      engrave('M0 9 C53 -53 130 -30 91 49 C69 97 102 119 130 135 C103 126 76 175 24 144 Z',plum,pink);
      for(let j=0;j<20;j++){
        c.beginPath();c.moveTo(7,13);c.bezierCurveTo(36+j*4,-26-j*.5,59+cos(j*.4)*25,57+j*4,29+j*5,144+sin(j*.24)*17);
        c.lineWidth=j%3===0?1.4:.7;c.strokeStyle=pink;c.globalAlpha=.62;c.stroke();
      }
      c.globalAlpha=1;
      engrave('M4 42 C26 -6 97 -26 92 19 C86 69 42 76 38 120 C13 123 3 83 4 42Z',gold,col[5],1.9);
      for(let j=0;j<13;j++){
        const x=8+j*6,y=38-25*sin(j*.21);
        c.beginPath();c.moveTo(10,68);c.quadraticCurveTo(57,65,x,y);
        c.strokeStyle=j%3===0?col[5]:col[2];c.lineWidth=.98;c.stroke();
      }
      const rnd=seed(978);
      for(let i=0;i<48;i++){
        const t=rnd(),x=22+39*t+rnd()*20,y=34-22*t+rnd()*21;
        c.fillStyle=i%3?plum:col[5];c.beginPath();c.ellipse(x,y,1+rnd()*1.4,1.3+rnd()*3,.56,0,TAU);c.fill();
      }
      c.restore();
    }
    engrave('M0 -51 C27 -53 56 -27 34 16 C26 29 23 54 47 86 C72 126 44 180 1 197 C-44 174 -69 124 -46 93 C-28 70 -19 32 -39 12 C-60 -25 -26 -53 0 -51Z',lip,col[5],2);
    for(let j=-15;j<=15;j++){
      c.strokeStyle=j%4?col[1]:col[5];c.globalAlpha=.75;c.lineWidth=j%4?1:2;
      c.beginPath();c.moveTo(j*1.3,36);c.bezierCurveTo(j*.6,112,j*5.3,106,j*1.08,188-.8*abs(j));c.stroke();
    }
    c.globalAlpha=1;
    const heart=add(c.createRadialGradient(-8,-16,0,0,5,54),[[0,col[5]],[.41,col[4]],[.65,col[1]],[1,plum]]);
    engrave('M-39 -1 C-33 -29 -10 -59 19 -44 C35 -39 43 -3 22 20 C9 38 -24 26 -39 -1Z',heart,col[5]);
    engrave('M-35 4 C-29 -9 -10 -5 6 -19 Q21 -32 22 -45 C44 -16 5 16 -30 19Z',gold,col[5]);
    for(let i=-5;i<=5;i++){
      c.beginPath();c.moveTo(i*2.5-11,25);c.bezierCurveTo(i*6+32,2,i*4+36,-19,12+i*1.4,-44);
      c.strokeStyle=i%2===0?col[5]:col[3];c.lineWidth=1.1;c.stroke();
    }
    c.restore();
  }

  const timing=[.073,.034,.115,-.092,-.132,.009];
  const main=document.querySelector('main');
  const controls=sections.map(section=>[...section.querySelectorAll('.plate')]);
  let W=0,H=0,dpr=1,layout=[],height=1,ground,sheets=[],still=false,compact=false;
  let hinge=null,pose=[],hot=false;
  const pointer={x:0,y:0,targetX:0,targetY:0,inside:false};
  const contact={id:null,x:0,y:0,y0:0};
  let pulses=[],hover=null;
  function paper(){
    const c=make(W*dpr,H*dpr),g=c.getContext('2d');g.scale(dpr,dpr);
    g.fillStyle='#040819';g.fillRect(0,0,W,H);
    for(const [x,y,r,a] of [[.74,.45,.62,'#173c71'],[.02,.36,.72,'#0b1638'],[.44,.89,.55,'#392659']]){
      const dist=Math.max(W,H)*r;
      const wash=add(g.createRadialGradient(W*x,H*y,0,W*x,H*y,dist),[[0,a],[1,a+'00']]);
      g.fillStyle=wash;g.fillRect(0,0,W,H);
    }
    const rnd=seed(855178);
    const noise=make(180,180),ng=noise.getContext('2d'),data=ng.createImageData(180,180);
    for(let i=0;i<data.data.length;i+=4){
      const n=rnd()>.51?248:0;
      data.data[i]=n;data.data[i+1]=n;data.data[i+2]=n;data.data[i+3]=rnd()*8;
    }
    ng.putImageData(data,0,0);g.fillStyle=g.createPattern(noise,'repeat');g.fillRect(0,0,W,H);
    for(let i=0;i<(W*H)/2790;i++){
      const x=rnd()*W,y=rnd()*H,r=pow(rnd(),3)*.95+.15;
      g.globalAlpha=.13+rnd()*.65;g.fillStyle=i%3?'#99caff':'#fbe5aa';
      g.beginPath();g.arc(x,y,r,0,TAU);g.fill();
    }
    return c;
  }

  // Use the stable section size for layout. The mobile browser's collapsing
  // address bar only changes the extent of the paint surface.
  let measured=0,nativeTiers=false;
  function layoutPage(){
    if(failed)return;
    const staticMode=paused||(!requestedMotion&&(reduced.matches||navigator.connection?.saveData||navigator.deviceMemory<=2));
    const flow=smallScreen.matches&&!staticMode;
    const modeChange=staticMode!==still||flow!==nativeTiers;
    nativeTiers=flow;
    // The animated route has extra scroll space between chapters. Keep the
    // same card or session in view when switching to ordinary document flow.
    let anchor,offset;
    if(modeChange&&measured){
      const [street,stage]=zones;
      if(stage.getBoundingClientRect().top<=H*.45){
        anchor=stage;
        offset=Math.min(0,stage.getBoundingClientRect().top);
      }else if(street.getBoundingClientRect().top<=H*.45){
        anchor=street;
        offset=H<540?Math.min(0,street.getBoundingClientRect().top):0;
      }
    }
    still=staticMode;
    const root=document.documentElement;
    root.classList.toggle('pinned',!still);
    root.classList.toggle('flow',nativeTiers);
    const w=root.clientWidth,h=window.innerHeight;
    if(!w||!h)return;
    if(anchor)window.scrollBy({top:anchor.getBoundingClientRect().top-offset,behavior:'instant'});
    const sceneHeight=sections[0].getBoundingClientRect().height;
    const scale=Math.max(.65,Math.min(devicePixelRatio||1,w<650?1.35:1.65,Math.sqrt(1800000/(w*h))));
    const previousWidth=W,previousHeight=height;
    const moved=measured&&(W!==w||height!==sceneHeight);
    const needsLayout=!measured||modeChange||moved||(nativeTiers&&h!==H);
    if(!needsLayout&&h===H&&fullScale===scale)return;
    W=w;H=h;dpr=fullScale=scale;late=early=0;height=sceneHeight;
    canvas.width=Math.ceil(W*dpr);canvas.height=Math.ceil(H*dpr);
    canvas.style.width=W+'px';canvas.style.height=H+'px';
    if(needsLayout){
      if(moved||modeChange)voyage=null;
      layout=sections.map((s,n)=>{
        const box=s.getBoundingClientRect();
        return {offset:n*height,plates:controls[n].map(el=>{
          const a=el.getBoundingClientRect();
          return {x:a.x+a.width/2,y:a.y+a.height/2-box.top,w:n===2?a.height/0.8:a.width}
        })};
      });
      // Browser chrome can resize a phone during a swipe. Never rewind that gesture.
      if(moved&&Math.abs(W-previousWidth)>80&&window.scrollY<=2*previousHeight)
        window.scrollTo({top:height*window.scrollY/previousHeight,behavior:'instant'});
      displayPhase=Math.max(0,Math.min(2,window.scrollY/height));
      measured++;
      compact=nativeTiers||W<650||H<480||slowFrames>4;
      for(const [i,glass] of glasses.entries()){
        glass.canvas.hidden=true;
        if(!nativeTiers)continue;
        const side=layout[2].plates[i].w*1.4;
        const pixels=Math.ceil(side*Math.min(1.6,devicePixelRatio||1));
        if(glass.canvas.width!==pixels)glass.canvas.width=glass.canvas.height=pixels;
        glass.canvas.style.width=glass.canvas.style.height=side+'px';
        glass.setTransform(pixels/side,0,0,pixels/side,pixels/2,pixels/2);
      }
      if(moved||modeChange){sheets=[];hinge=null;pulses=[];warmth.fill(0)}
      pose=[];
      leave();
      setMotionUI();
    }
    regionCache.clear();
    ground=paper();
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.imageSmoothingQuality='low';
    frame(performance.now(),true);
  }
  // Prepare the paper glider only after a visitor starts the journey.
  function warmGlider(){
    if(still||sheets[1]||warming)return;
    warming=true;
    const work=()=>{
      warming=false;
      if(!still&&!failed&&!document.hidden&&layout.length)impression(1,layout[1].plates[0].w);
    };
    if(window.requestIdleCallback)requestIdleCallback(work,{timeout:900});
    else setTimeout(work,80);
  }
  let warming=false;

  // Each petal is a tight, independent printing plate. Ink the dense mesh
  // once, then flex its silhouette around the same point as the real throat.
  const tipOf=p=>[p.bloom[(U/2)*stride+V*2],p.bloom[(U/2)*stride+V*2+1]];
  const tips=petals.map(tipOf);
  function impression(id,w){
    if(sheets[id])return sheets[id];
    const metal=id-2,foil=metal>=0?1:0,detail=Math.max(1,Math.min(2.7,675/w));
    const scale=Math.min(2.3,Math.max(1.28,dpr*1.06),1930/w)*w*.001;
    function cut([x,y,r,b],paint){
      const plate=make((r-x)*scale,(b-y)*scale),g=plate.getContext('2d');
      g.scale(scale,scale);g.translate(-x,-y);paint(g);
      return {plate,x,y,w:plate.width/scale,h:plate.height/scale};
    }
    const press=(g,i)=>panel(g,petals[i],i,id===1?1:0,metal,foil,detail);
    if(id===1){
      sheets[id]=[cut([-474,-224,462,348],g=>petals.forEach((_,i)=>press(g,i)))];
    }else{
      const pieces=petals.map((p,i)=>{
        let l=0,t=0,r=0,b=0;
        for(let j=0;j<p.bloom.length;j+=2){
          const x=p.bloom[j],y=p.bloom[j+1];
          l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
        }
        return cut([l-9,t-9,r+9,b+9],g=>press(g,i));
      });
      pieces.push(cut([-142,-65,151,210],g=>eye(g,0,metal,foil)));
      sheets[id]=pieces;
    }
    return sheets[id];
  }
  const place=(g,tile)=>g.drawImage(tile.plate,tile.x,tile.y,tile.w,tile.h);

  // Only one stamp ever changes topology. Reuse the ink while the page
  // rests halfway: the wind, reflected light and touch all stay live.
  function folding(mark){
    const {fold:b,ink}=mark;
    const size=Math.round(Math.max(layout[0].plates[0].w,layout[1].plates[0].w)*1.17);
    const res=Math.min(1860,Math.ceil(size*Math.min(compact?1.2:1.55,dpr*1.04)));
    if(!hinge||hinge.res!==res){
      const plate=make(res,res*.80);
      hinge={plate,res,g:plate.getContext('2d'),x:-575,y:-460,w:1150,h:920};
    }
    if(hinge.b===b&&hinge.ink===ink)return hinge;
    const {g,plate}=hinge;
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,plate.width,plate.height);
    g.setTransform(plate.width/1150,0,0,plate.height/920,plate.width/2,plate.height/2);
    const z=smooth(0,1,b),s=sin(Math.PI*z),x=nose[0]*z,y=nose[1]*z;
    const detail=Math.max(1,Math.min(2.7,675/mark.w));
    for(let i=0;i<6;i++){
      g.save();g.translate(x,y);g.rotate(s*twist[i]);g.translate(-x,-y);
      panel(g,petals[i],i,b,1,ink,detail);
      g.restore();
    }
    eye(g,b,1,ink);
    hinge.b=b;hinge.ink=ink;
    return hinge;
  }
  const twist=[.25,-.14,.17,.19,-.20,-.04];
  function orient(c,m){
    c.translate(m.x,m.y);c.rotate(m.angle);
    const scale=m.w*.001;
    c.transform(m.sx*scale,m.bank*scale,0,m.sy*scale,0,0);
    c.translate(0,42*(1-m.fold));
  }
  function world(m,x,y){
    const a=m.angle,s=m.w*.001;
    const u=x*m.sx,v=(y+42*(1-m.fold))*m.sy+x*m.bank;
    return [m.x+s*(u*cos(a)-v*sin(a)),m.y+s*(v*cos(a)+u*sin(a))];
  }
  function glint(g,x,y,r,a,glow='#ffdda5'){
    if(a<.003||r<=0)return;
    g.save();g.globalAlpha*=a;
    const halo=add(g.createRadialGradient(x,y,0,x,y,r),[[0,'#fff9e9'],[.09,glow+'d9'],[.31,glow+'47'],[1,glow+'00']]);
    g.fillStyle=halo;g.fillRect(x-r,y-r,r*2,r*2);g.restore();
  }
  // The glint rides the actual curved hatching, rather than an unrelated
  // circular ripple. Its long edge is broken into individual fine threads.
  function caustic(g,p,progress,strength,w,fold,tone){
    if(progress<=0||progress>=1||strength<.005)return;
    const mesh=fold?p.points:p.bloom;
    const a=strength*smooth(0,.16,progress)*(1-smooth(.82,1,progress));
    g.save();const base=g.globalAlpha;g.strokeStyle=tone;g.lineCap='round';
    const width=Math.max(.95,750/w);
    function crest(offset,line,opacity){
      g.globalAlpha=base*a*opacity;g.lineWidth=line*width;
      g.beginPath();
      for(let i=0;i<=U;i+=2){
        const row=clamp(progress+offset+sin(i*.069+p.phase)*.038)*V;
        const r=Math.min(V-1,Math.floor(row)),j=i*stride+r*2;
        const x=mix(mesh[j],mesh[j+2],row-r),y=mix(mesh[j+1],mesh[j+3],row-r);
        if(i===0)g.moveTo(x,y);else g.lineTo(x,y);
      }
      g.stroke();
    }
    crest(-.018,17,.14);crest(-.003,5,.32);crest(0,1.4,.96);
    if(!compact)crest(-.054,.88,.57);
    g.restore();
  }
  function foil(g,points,at,strength,metal=false){
    if(strength<.005)return;
    const [x,y]=points, R=Math.max(1,Math.hypot(x,y));
    const q=at*1.6-.3;
    g.save();
    const wash=add(g.createLinearGradient((q-.28)*x,(q-.28)*y,(q+.28)*x,(q+.28)*y),[
      [0,'#eae6ff00'],[.26,'#abcaff26'],[.46,metal?'#fffbf4cc':'#e8fbffbb'],
      [.5,'#ffffff'],[.53,'#ffe4ad9a'],[.68,'#cbe6ff1c'],[1,'#c1e2ff00']
    ]);
    g.globalAlpha*=strength;g.fillStyle=wash;g.fillRect(-R*1.6,-R*1.6,R*3.2,R*3.2);
    g.restore();
  }
  function outline(p){
    if(!p.path){
      const shape=new Path2D();shape.moveTo(0,0);
      for(let j=1;j<=V;j++)shape.lineTo(p.bloom[2*j],p.bloom[2*j+1]);
      for(let i=1;i<=U;i++){
        const k=i*stride+2*V;shape.lineTo(p.bloom[k],p.bloom[k+1]);
      }
      for(let j=V-1;j>=0;j--)shape.lineTo(p.bloom[U*stride+2*j],p.bloom[U*stride+2*j+1]);
      shape.closePath();p.path=shape;
    }
    return p.path;
  }
  const masthead=document.getElementById("python");
  let lightPosition;
  const menu=document.querySelector('.bloom'), details=document.querySelector('#details');
  const anchors=[[0,-250],[-220,198],[220,198],[-294,-76],[297,-75]];
  const targets=[];
  for(const button of menu.children){
    const i=Number(button.dataset.petal),p=petals[i];
    targets[i]=button;
    // Each button gets the actual bounds of its own mesh, including for
    // assistive input that activates the centre of a control. Keep the
    // shared pivot at the centre of the flower as the petals turn.
    const rim=[];
    function add(k){rim.push([p.bloom[k],p.bloom[k+1]])}
    for(let j=0;j<=V;j++)add(2*j);
    for(let u=1;u<=U;u++)add(u*stride+2*V);
    for(let j=V-1;j>=0;j--)add(U*stride+2*j);
    const xs=rim.map(([x])=>x),ys=rim.map(([,y])=>y);
    const left=Math.min(...xs),top=Math.min(...ys);
    const w=Math.max(...xs)-left,h=Math.max(...ys)-top;
    const xPct=x=>((x-left)*100/w).toFixed(4)+'%';
    const yPct=y=>((y-top)*100/h).toFixed(4)+'%';
    const local=([x,y])=>xPct(x)+' '+yPct(y);
    // The original 1000 × 1000 print occupies a 1000 × 800 frame.
    const set=(key,value)=>button.style.setProperty('--petal-'+key,value);
    set('left',(50+left/10)+'%');
    set('top',(50+top/8)+'%');
    set('width',w/10+'%');
    set('height',h/8+'%');
    set('pivot',local([0,0]));
    set('shape','polygon('+rim.map(local).join(',')+')');
    const [x,y]=anchors[i];
    button.firstChild.style.left=xPct(x);
    button.firstChild.style.top=yPct(y);
    button.style.zIndex=i;
    button.onclick=()=>{
      if(button.disabled)return;
      if(button.dataset.go)go(Number(button.dataset.go));
      else details.showModal();
    };
  }
  details.onclick=e=>{
    if(e.target!==details)return;
    const r=details.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)details.close();
  };
  function alignTarget(g,i,m){
    const t=g.getTransform(),scale=1000/(m.w*dpr);
    const origin=layout[0].plates[0];
    const x=t.e/dpr-origin.x,y=t.f/dpr-(still?m.y:origin.y);
    targets[i].style.transform='translate('+x+'px,'+y+'px) matrix('+
      [t.a*scale,t.b*scale,t.c*scale,t.d*scale,0,0].join(',')+')';
  }
  const fanDir=[-.42,1,-1,1,-1,-.26], delay=[.13,.24,.29,.035,.085,0];
  const reflected=['#fff4c2','#edfaff','#ffe0bc'];
  function openFan(g,m,time){
    const {id,d,w}=m,tiles=impression(id,layout[id===0?0:2].plates[id===0?0:id-2].w);
    const metal=id>=2,gain=m.gain,arrival=metal?m.strike:d.open;
    for(let i=0;i<petals.length;i++){
      const p=petals[i],[x,y]=tips[i];
      const near=exp(-((d.u-x*.68)**2+(d.v-y*.68)**2)/43000);
      const lag=delay[i]+.14*(1-near);
      const beat=d.age-lag;
      const tug=smooth(-.04,.16,beat)*(1-smooth(.16,.69,beat))-.17*smooth(.33,.72,beat)*(1-smooth(.72,1.16,beat));
      const brush=near*d.hover*gain;
      const flex=still?0:gain*(sin(time*1.05+p.phase)*.024+sin(time*.53-i)*.012);
      const pull=(.42+.58*near)*tug*gain;
      const stretch=1-(metal?.038:.162)*pull-.045*brush;
      const unfold=gain*(1-smooth(delay[i],.93,arrival));
      const angle=fanDir[i]*(flex*(metal?.46:1)+(.16*pull+.09*brush)*(metal?.58:1)-unfold*(metal?.18:.34));
      g.save();g.rotate(angle);
      g.transform(stretch*(1-unfold*(metal?.19:.28)),0,
        brush*.035+pull*.033,stretch+flex*(metal?.18:.72)-unfold*.14,0,0);
      if(id===0&&i<5)alignTarget(g,i,m);
      place(g,tiles[i]);
      if(!still){
        const idle=(time*.158+1.02-delay[i]*1.22)%1;
        const sweep=beat*.77,active=sweep>0&&sweep<1;
        const source=active?sweep:arrival<.999?arrival:idle;
        const bright=active?.57:arrival<.999?.43:(metal?.115:.085)+.23*brush;
        if(source>.045&&source<.95&&bright>.075){
          g.save();g.clip(outline(p));
          foil(g,tips[i],source,bright,metal);g.restore();
        }
        caustic(g,p,source,active?.85:arrival<.999?.61:.13+.3*brush,w,false,metal?reflected[id-2]:'#fff1c7');
      }
      g.restore();
    }
    place(g,tiles[6]);
    glint(g,-12,-13,95,.81*d.kick+(1-arrival)*.48);
  }
  const wingMask=new Path2D('M452 -215L-465 -88L-226 65L-209 261L-159 213L-112 338Z');
  function print(m,time,surface=ctx){
    const {id,d,w,fold}=m;
    surface.save();surface.globalAlpha=m.alpha;orient(surface,m);
    if(id>=2){
      window.drawTea(surface,id-2,d,time);
      if(!still)glint(surface,-147,-182,42+42*d.kick,.26+.22*sin(time*1.8+id)+.48*d.hover,reflected[id-2]);
    }else if(fold===0)openFan(surface,m,time);
    else if(fold===1){
      place(surface,impression(1,layout[1].plates[0].w)[0]);
      if(!still){
        const q=d.age<1.1?clamp(d.age*1.34):(time*.235)%1;
        surface.save();surface.clip(wingMask);surface.translate(452,-215);
        foil(surface,[-738,273],q,.12+.41*d.kick+.17*d.hover);surface.restore();
        glint(surface,mix(452,-166,q),mix(-215,118,q),42+18*d.kick,.51+.46*d.kick);
      }
    }else{
      place(surface,folding(m));
      const z=smooth(0,1,fold),s=sin(Math.PI*z),x=nose[0]*z,y=nose[1]*z;
      for(const i of [3,4,5]){
        surface.save();surface.translate(x,y);surface.rotate(s*twist[i]);surface.translate(-x,-y);
        const progress=d.age<1.3?clamp((d.age-delay[i])*.98):(.91+time*.27-delay[i])%1;
        caustic(surface,petals[i],progress,.28+d.kick*.63,w,true,'#ffecbd');
        surface.restore();
      }
      glint(surface,x,y,68+44*s,s*(.48+.19*sin(time*2.2))+.21*d.kick);
    }
    surface.restore();
  }

  // Sample any point on the same strand that is sent to the pen.
  const sample=([a,b,c,d],t)=>[bez(a[0],b[0],c[0],d[0],t),bez(a[1],b[1],c[1],d[1],t)];
  function sakura(g,anchor,w,alpha,time,d){
    if(alpha<.003)return;
    const small=W<600||H<460, r=small?14:Math.min(w*.043,32.5);
    const [x,y]=anchor,turn=still?0:time;
    const wind=d.kick+.31*d.hover;
    function petal(){
      const shade=add(g.createLinearGradient(-.1,0,.06,-1),[[0,'#aa285d'],[.28,'#ee719e'],[.7,'#ffb8cc'],[1,'#fff2e9']]);
      g.beginPath();g.moveTo(0,0);
      g.bezierCurveTo(-.4,-.13,-.69,-.84,-.18,-1);
      g.quadraticCurveTo(-.09,-.99,0,-.79);
      g.quadraticCurveTo(.11,-.99,.18,-1);
      g.bezierCurveTo(.7,-.87,.4,-.15,0,0);
      g.fillStyle=shade;g.fill();
      g.lineWidth=.021;g.strokeStyle='#ffdee7';g.stroke();
      g.strokeStyle='#fff3ecaa';g.lineWidth=.014;g.beginPath();
      for(let i=-2;i<=2;i++){
        g.moveTo(0,0);g.quadraticCurveTo(i*.16,-.47,i*.115,-.80-.07*abs(i));
      }
      g.stroke();
    }
    g.save();g.globalAlpha=alpha;g.translate(x,y);g.rotate(-.21+.22*sin(turn*.86)+wind*.73);g.scale(r*(1+.22*wind),r*(1+.22*wind));
    for(let k=0;k<5;k++){petal();g.rotate(TAU/5)}
    g.fillStyle='#ffdf9e';g.strokeStyle='#ffe7b3';g.lineWidth=.019;
    for(let i=0;i<12;i++){
      const l=i%2?.235:.34;
      g.beginPath();g.moveTo(0,0);g.lineTo(0,l);g.stroke();
      g.beginPath();g.arc(0,l,.042,0,TAU);g.fill();g.rotate(TAU/12);
    }
    g.restore();
    const count=small?4:6;
    for(let i=0;i<count;i++){
      const t=still?.17+.29*i:(time*.176+i*.282+.18)%1;
      if(still&&i>=(small?2:3))break;
      const k=turn*1.43+2.4*i;
      const a=smooth(0,.17,t)*(1-smooth(.73,1,t));
      const dx=w*(t*(.64+.12*wind)+.039*sin(k)+.014*wind*sin(4*k));
      const dy=w*(.071*sin(t*5.4+i*1.23)+.056*t-.24*t*t-.103*wind*sin(Math.PI*t));
      const size=r*(.41+.26*(.5+.5*sin(i*4.2)));
      g.save();g.globalAlpha=alpha*.95*a;
      g.translate(x+dx,y+dy);
      g.rotate(k*.69+wind*.79+i);g.scale(size*(.69+.31*cos(k)),size);petal();g.restore();
    }
  }
  function hingePoint(m,i){
    const z=smooth(0,1,m.fold),s=sin(Math.PI*z),p=petals[i],f=z+s*timing[i];
    const ox=nose[0]*z,oy=nose[1]*z,turn=s*twist[i];
    const x=mix(tips[i][0],(p.wing[0]+p.wing[2])*.5-nose[0],f);
    const y=mix(tips[i][1],(p.wing[1]+p.wing[3])*.5-nose[1],f);
    return world(m,ox+x*cos(turn)-y*sin(turn),oy+x*sin(turn)+y*cos(turn));
  }

  // As the paper turns, silk drawn from the mist wraps back onto the
  // moving keel. The blossom, loose petals and specular needle follow it.
  function trail(m,alpha,blossom,time){
    if(alpha<.002)return;
    const {x,y,w,d}=m;
    const tail=hingePoint(m,5);
    const h=height*(W<=H?.875:.82);
    const breeze=still?0:sin(time*1.32)*.027+d.hover*.017+d.kick*.073;
    const lift=(v,t=1)=>mix(h,y+v*w,1-(1-alpha)*t);
    const join=[x-w*(.46+breeze*.22),lift(.25+breeze)];
    const lastControl=[x-w*.56,lift(-.06+breeze)];
    const first=[[Math.min(-.09*w,x-w*1.13),lift(.335)],[x+w*.33,lift(.79+breeze)],lastControl,join];
    // Match the tangent where the two cubics meet, even during a hard bank.
    const nextControl=[join[0]+(join[0]-lastControl[0])*.73,join[1]+(join[1]-lastControl[1])*.73];
    const second=[join,nextControl,[x-w*.072,lift(.28-breeze,.48)],tail];
    const g=ctx;
    g.save();g.lineCap='round';
    g.beginPath();g.moveTo(...first[0]);g.bezierCurveTo(...first[1],...first[2],...join);
    g.bezierCurveTo(...second[1],...second[2],...tail);
    g.strokeStyle='#ffcf7f';g.globalAlpha=alpha*.88;g.lineWidth=Math.max(.94,w*.00168);g.stroke();
    g.globalAlpha=alpha*.14;g.lineWidth=3.5;g.stroke();
    if(!still){
      const q=d.age<1.82?clamp((d.age-.27)/1.54):(time*.214)%1;
      const spot=q<.45?sample(second,1-q/.45):sample(first,1-(q-.45)/.55);
      glint(g,...spot,18+22*d.kick,alpha*5.2);
    }
    sakura(g,sample(second,.35),w,blossom,time,d);
    g.restore();
  }
  // The outer petal edges draw a pair of long, turning calligraphic
  // flourishes. They appear only on the hinge and retract on reverse scroll.
  function silk(m,time){
    const {fold,w,x,y,ink,d}=m;
    const lift=sin(Math.PI*fold)**1.5*(1-ink);
    if(lift<.005)return;
    const g=ctx;
    const sway=sin(time*1.46)*.026+.073*d.kick;
    const n=compact?9:15;
    g.save();g.lineCap='round';
    for(const sign of [-1,1]){
      const end=hingePoint(m,sign>0?4:3);
      const [ex,ey]=end;
      const sy=height*(W<=H?.9:.86);
      const sx=sign===1?W*1.06:-.05*W;
      const heightScale=Math.min(w*.65,height*.54);
      const span=Math.min(W*.49,w*.865);
      const hue=sign===1?'#f2bb86':'#8dbbff',light=sign===1?'#ffe5b8':'#d1f7ff';
      const fade=add(g.createLinearGradient(sx,sy,ex,ey),[[0,hue+'00'],[.42,hue+'9f'],[.79,light],[1,hue+'bf']]);
      for(let i=0;i<n;i++){
        const u=i/(n-1)-.5;
        const ax=x+sign*span*(.60+sway+.13*u);
        const ay=y-heightScale*(.21+u*.38+sway*sign);
        const reach=Math.max(.16,Math.min(.42,Math.abs(ax-ex)/span*.7+.12));
        const first=[[sx,sy],[x+sign*span*(1.05+.14*u),sy-.45*heightScale],[ax+sign*span*reach,ay-.41*heightScale],[ax,ay]];
        const second=[[ax,ay],[ax-sign*span*reach,ay+.41*heightScale],[ex+sign*span*.13,ey-.15*heightScale],[ex,ey]];
        g.beginPath();g.moveTo(sx,sy);g.bezierCurveTo(...first[1],...first[2],ax,ay);
        g.bezierCurveTo(...second[1],...second[2],ex,ey);
        g.globalAlpha=lift*((i===0||i===n-1)?.76:.22+.18*cos(6.3*u+time*1.23));
        g.strokeStyle=fade;g.lineWidth=i===0||i===n-1?1.1:.68;g.stroke();
        if(i===0||i===n-1){
          const t=(.5+time*.24+.72*fold+i*.032)%1;
          const pos=sample(t<.5?first:second,(2*t)%1);
          glint(g,...pos,18,.92,light);
        }
      }
    }
    g.restore();
  }
  // Sparks split along two of the old creases and strike the gold and
  // bronze dies. Draw behind the flowers so the strand vanishes into ink.
  function branch(center,target,progress,dir){
    const opacity=sin(Math.PI*progress);
    if(opacity<.03)return;
    const z=smooth(0,1,center.fold);
    const from=world(center,nose[0]*z,nose[1]*z),to=world(target,0,0);
    const dx=to[0]-from[0],dy=to[1]-from[1];
    const colour=dir<0?'#ffda8a':'#f9a677';
    ctx.save();ctx.strokeStyle=colour;
    for(let i=-1;i<=1;i++){
      const bend=(.28+i*.055)*dir;
      const route=[from,[from[0]+dx*.38-dy*bend,from[1]+dy*.38+dx*bend],
        [to[0]-dx*.32+dy*.12,to[1]-dy*.32-dx*.12],to];
      ctx.beginPath();ctx.moveTo(...from);ctx.bezierCurveTo(...route[1],...route[2],...to);
      ctx.globalAlpha=opacity*(i===0?.78:.29);ctx.lineWidth=i===0?1:.64;ctx.stroke();
      if(i===0)glint(ctx,...sample(route,progress),19,1.12,colour);
    }
    ctx.restore();
  }
  function shine(g,p,a,k){
    if(a<=0)return;
    const {x,y,w}=p,rgb=k===0?'224,166,52':k===1?'129,170,236':k===2?'219,104,43':'52,95,251';
    const wash=add(g.createRadialGradient(x,y,0,x,y,w*.72),[[0,'rgba('+rgb+',.23)'],[.55,'rgba('+rgb+',.11)'],[1,'rgba('+rgb+',0)']]);
    g.save();g.globalAlpha=a;g.fillStyle=wash;g.fillRect(x-w*.72,y-w*.72,1.44*w,1.44*w);g.restore();
  }

  const lerp=(a,b,t)=>({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),w:mix(a.w,b.w,t)});
  const zero={u:0,v:0,hover:0,age:10,kick:0,open:1};
  const warmth=[0,0,0,0,0];
  function motion(id,p,time,ms){
    if(still)return zero;
    const u=((pointer.x+1)*W*.5-p.x)*1000/p.w;
    const v=((pointer.y+1)*H*.5-p.y)*1000/p.w;
    const pulse=pulses[id],age=pulse?(ms-pulse.time)*.001:10;
    const kick=smooth(0,.17,age)*(1-smooth(.18,1.12,age));
    const weight=1-smooth(.28,1.16,age);
    return {
      u:weight?mix(u,pulse.u,weight):u,v:weight?mix(v,pulse.v,weight):v,
      age,kick,hover:warmth[id],open:id===0?smooth(0,1.84,time):1
    };
  }
  function mark(id,p,fold,ink,time,ms){
    const d=motion(id,p,time,ms), metal=id>=2, gliding=fold===1;
    const wave=still?0:sin(time*.94+id*.93);
    const lean=still?0:cos(time*.76+id*1.17);
    const px=metal?.000052*d.u*d.hover:pointer.x*.021;
    const py=metal?.000057*d.v*d.hover:pointer.y*.017;
    const m={...p,id,fold,ink,d,alpha:1,strike:1,gain:1,sx:1,sy:1,angle:0,bank:0};
    if(metal){
      m.y+=p.w*(.005*wave+.14*py-.030*d.hover-.056*d.kick);
      m.angle=.013*wave+px*2.55+(id===4?-1:1)*.12*d.kick;
      m.sx=1+.044*d.hover+.064*d.kick;
      m.sy=1+.03*d.hover-.14*d.kick;
      m.bank=py*2.4;
    }else if(gliding){
      m.y+=p.w*(.031*wave+py-.076*d.kick);
      m.x+=p.w*(.012*lean+.52*px+.024*d.kick);
      m.angle=.042*lean+1.46*px-.118*d.kick;
      m.sy=1-.145*d.kick+.019*wave;
      m.bank=.034*wave+.12*d.kick-py;
    }else{
      m.x+=p.w*.38*px;
      m.y+=p.w*(.015*wave+.66*py+.031*(1-d.open)-.022*d.kick);
      m.angle=.017*wave+px*1.7;
      m.bank=.32*py;
    }
    return m;
  }
  function draw(m,time){
    pose.push(m);
    print(m,time);
  }
  // Regional engravings share the native scroll clock.
  window.estateImage?.addEventListener("load",()=>frame(performance.now(),true));
  const regional=[null,'japan-shrine.svg',window.drawAlishan?'taiwan-base.svg':'taiwan-alishan.svg'].map(url=>{
    if(!url)return null;
    const image=new Image();
    image.addEventListener('load',()=>{
      // Coalesce texture arrivals with the next scheduled paint.
      if(still)frame(performance.now(),true);
      else start();
    });
    image.decoding='async';
    image.dataset.src=url;
    return image;
  });
  function loadRegion(i){
    const image=regional[i];
    if(!image.hasAttribute('src')){
      image.src=image.dataset.src;
      if(i===1)warmGlider();
    }
  }
  // Rasterise the next illustration between frames when possible. Keep
  // the existing on-demand path for slow connections and busy browsers.
  const regionCache=new Map();
  const connection=navigator.connection;
  if(window.requestIdleCallback&&!connection?.saveData&&!['slow-2g','2g','3g'].includes(connection?.effectiveType)){
    window.addEventListener('load',()=>requestIdleCallback(()=>{
      if(still||failed||document.hidden||window.scrollY>=height||voyage)return;
      loadRegion(1);
    }),{once:true});
    regional[1].addEventListener('load',()=>requestIdleCallback(()=>{
      if(!still&&!failed&&!document.hidden&&layout.length)buildDeck(1);
    }),{once:true});
  }
  function regionFrame(n,off=0,base=false){
    const sh=still?height:H;
    const portrait=W<=height;
    const narrowGate=portrait&&n===1;
    const zoom=Math.max(W/1440,sh*(narrowGate?.76:1)/900);
    const w=1440*zoom,h=900*zoom;
    const x=narrowGate?Math.max(W-w,W*.5-996*zoom):(W-w)*(portrait?.738:.50);
    const y=narrowGate?sh-h:(sh-h)*(n===2?.435:.53);
    // Ease through the shrine's gate and pull back over the Taiwanese valley.
    const p=displayPhase;
    const k=base||still?1:n===1?
      1+.104*(1-smooth(.32,.98,p))+.475*smooth(1.015,1.79,p):
      1+.207*(1-smooth(1.25,1.97,p));
    const fx=x+(n===1?996:865)*zoom,fy=y+(n===1?535:410)*zoom;
    const dx=fx*(1-k),dy=fy*(1-k);
    return {x:x*k+dx,y:off+y*k+dy,w:w*k,h:h*k,zoom:zoom*k,sh,k,dx,dy};
  }
  function buildDeck(n){
    const image=regional[n];
    if(!image?.complete||!image.naturalWidth)return;
    if(regionCache.has(n))return regionCache.get(n);
    const f=regionFrame(n,0,true),portrait=W<=height;
    const r=fullScale;
    const deck=make(W*r,f.sh*r),g=deck.getContext('2d',{alpha:false});
    g.setTransform(r,0,0,r,0,0);
    g.fillStyle='#151324';g.fillRect(0,0,W,f.sh);
    g.drawImage(image,f.x,f.y,f.w,f.h);
    if(n===1){
      const veil=portrait?g.createLinearGradient(0,0,0,f.sh):g.createLinearGradient(0,0,W,0);
      add(veil,portrait?[[0,'#0c1022'],[.247,'#21162b'],[.335,'#261429c9'],[.447,'#190c1f0d'],[.58,'#190c1f00']]:
        [[0,'#130a1947'],[.34,'#130a193d'],[.57,'#130a1900']]);
      g.fillStyle=veil;g.fillRect(0,0,W,f.sh);
    }else{
      g.fillStyle=add(g.createLinearGradient(0,0,0,f.sh),[[.49,'#05253800'],[.85,'#0313247a'],[1,'#061520a3']]);
      g.fillRect(0,0,W,f.sh);
    }
    // Keep the chapter controls readable even where a blossom crosses the sky.
    const shade=g.createLinearGradient(0,0,0,Math.max(92,f.sh*.174));
    add(shade,!portrait?[[0,'#0b0c21ed'],[.42,n===2?'#09152caf':'#0b0c21c3'],[1,'#0b0c2100']]:[[0,'#080e2373'],[1,'#080e2300']]);
    g.fillStyle=shade;g.fillRect(0,0,W,f.sh);
    regionCache.set(n,deck);
    return deck;
  }
  function placeRegion(n,alpha,time,ms,off=0){
    if(alpha<.001)return;
    const deck=buildDeck(n);
    if(!deck)return;
    const f=regionFrame(n,off);
    ctx.save();ctx.beginPath();ctx.rect(0,off,W,f.sh);ctx.clip();
    ctx.globalAlpha=alpha;
    ctx.drawImage(deck,f.dx,off+f.dy,W*f.k,f.sh*f.k);
    ctx.globalAlpha=1;
    const s={time,p:still?n:displayPhase,alpha,still,compact,pointer,W,H};
    if(n===1){
      const {age,kick,hover}=motion(1,layout[1].plates[0],time,ms);
      window.drawShrine?.(ctx,f,{...s,age,kick,hover});
    }else{
      const kick=Math.max(...layout[2].plates.map((pos,i)=>motion(i+2,pos,time,ms).kick));
      const engine=window.drawAlishan?.(ctx,f,{...s,kick,trainSeconds:trainTime/1000});
      enginePosition=engine||[.5,.48];
    }
    ctx.restore();
  }

  // Each of the six folded petal edges registers onto a beam or upright.
  const toriiRibs=[
    [765,373,874,415,1070,416,1231,372],
    [784,405,894,433,1088,435,1212,404],
    [797,471,903,471,1089,471,1195,471],
    [859,410,859,485,853,582,850,660],
    [1137,410,1139,485,1145,582,1145,660],
    [996,413,996,439,996,455,996,471]
  ];
  function shrineTrace(m,progress){
    if(progress<.001||progress>=1)return;
    const f=regionFrame(1),t=smooth(0,.86,progress);
    const a=smooth(0,.18,progress)*(1-smooth(.70,1,progress));
    ctx.save();ctx.lineCap='round';
    petals.forEach((p,i)=>{
      const [x,y,h,k]=p.wing, start=[[x,y],[mix(x,h,.33),mix(y,k,.33)],[mix(x,h,.67),mix(y,k,.67)],[h,k]], end=toriiRibs[i];
      const xy=start.map(([u,v],j)=>{const [xx,yy]=world(m,u,v);return [mix(xx,f.x+end[2*j]*f.zoom,t),mix(yy,f.y+end[2*j+1]*f.zoom,t)]});
      ctx.beginPath();ctx.moveTo(...xy[0]);ctx.bezierCurveTo(...xy[1],...xy[2],...xy[3]);
      ctx.globalAlpha=a*.23;ctx.lineWidth=mix(2.4,16,t)*Math.min(1.45,f.zoom);ctx.strokeStyle='#e7433d';ctx.stroke();
      ctx.globalAlpha=a*.90;ctx.lineWidth=mix(1.05,3.4,t);ctx.strokeStyle=tone([255,226,171],[255,157,125],t);ctx.stroke();
    });
    ctx.restore();
  }
  // The orchid's gilt edge becomes the rim of both suns. The same small
  // spark travels along the arc even when the visitor reverses direction.
  // The scattering and the background share a small, fixed palette.
  const starTiles=new Map();
  function star(g,x,y,r,a,color='#ffdfa0'){
    if(a<.008||r<.25)return;
    let tile=starTiles.get(color);
    if(!tile){
      tile=make(108,108);
      const brush=tile.getContext('2d');
      brush.translate(54,54);
      drawStar(brush,20,color);
      starTiles.set(color,tile);
    }
    const alpha=g.globalAlpha;
    g.globalAlpha=alpha*a;
    g.drawImage(tile,x-2.7*r,y-2.7*r,5.4*r,5.4*r);
    g.globalAlpha=alpha;
  }
  function drawStar(g,r,color){
    g.save();
    glint(g,0,0,2.7*r,.42,color);
    g.beginPath();g.moveTo(0,-r);
    for(let k=0;k<4;k++){
      g.quadraticCurveTo(.09*r,-.1*r,r*.82,0);
      g.rotate(Math.PI/2);
    }
    g.fillStyle=color;g.fill();g.restore();
  }
  function aureole(p,time,off=0){
    const b=layout[0].plates[0],j=regionFrame(1),t=regionFrame(2);
    const f=smooth(.08,.895,p),k=smooth(1.05,1.88,p);
    const q=sin(Math.PI*f),s=sin(Math.PI*k);
    const d=motion(0,b,time,clock);
    const opener=still?1:smooth(0,1.75,time);
    const cx=mix(mix(b.x+b.w*.012*pointer.x,j.x+957*j.zoom,f),t.x+1066*t.zoom,k);
    const cy=off+mix(mix(b.y+b.w*.013*pointer.y,j.y+340*j.zoom,f),t.y+231*t.zoom,k);
    const rad=mix(mix(b.w*((W<=height?.419:.435)+.014*d.kick)*(.89+.11*opener),143*j.zoom,f),82*t.zoom,k);
    const a=(1-.52*f-.2*k)*(.64+.36*opener)*(1-smooth(1.12,1.25,p)+smooth(1.76,1.88,p));
    if(a<.001)return;
    const rotation=time*.045+f*1.2+k*2.1;
    ctx.save();ctx.translate(cx,cy);ctx.rotate(rotation);
    const gilt=add(ctx.createLinearGradient(-rad,-rad,rad,rad),[
      [0,'#fbbf78'],[.21,'#ffdf9e'],[.39,'#ffffe7'],[.58,'#f8cb8f40'],[.76,'#fdb570'],[1,'#fff2ce']]);
    function arc(r,start,end,opacity,width){
      ctx.beginPath();ctx.arc(0,0,rad*r,start,end);
      ctx.strokeStyle=gilt;ctx.lineWidth=width;ctx.globalAlpha=a*opacity;ctx.stroke();
    }
    // Avoid drawing through the roofline or the mountain in the resting scenes.
    const start=mix(-.92*Math.PI,-Math.PI-rotation,f);
    const end=mix(1.08*Math.PI,-rotation,f);
    arc(1,start,end,.79,1);
    arc(1.028,start+.16,end-.03,.49,.65);
    if(f<1){
      ctx.setLineDash([1,6]);arc(1.086,.8,5.9,.65*(1-f),.86);
      ctx.setLineDash([]);arc(1.147,3.52,5.38,.48*(1-f),.73);
      arc(1.147,.18,1.21,.45*(1-f),.78);
      for(let i=0;i<5;i++){
        const theta=TAU*i/5+.46+time*.016;
        const radius=rad*(i===3?1.147:1);
        ctx.globalAlpha=(1-f)*a;
        star(ctx,radius*cos(theta),radius*sin(theta),Math.min(10,rad*.034)*(1+.13*sin(i+time*2)),.97);
      }
    }
    ctx.restore();
    const angle=-.54*Math.PI+(f+k)*TAU+sin(.31*time)*.8;
    glint(ctx,cx+cos(angle)*rad,cy+sin(angle)*rad,rad*.24,a*(.55+q+s));
  }
  // Fine bands of light travel like wind across the neighbourhood. Their knots
  // and the grains of light are evaluated on the very same cubic curves.
  function currents(p,time,off,alpha){
    if(alpha<.003)return;
    const b=layout[0].plates[0],portrait=W<=height;
    const {kick,hover,age}=motion(0,b,time,clock);
    const y=height*(portrait?.777:.714);
    const bend=sin(time*.56)*.028+pointer.y*.031+kick*.068;
    const wave=sin(time*.33)*.022;
    ctx.save();ctx.translate(0,off);
    const n=compact?9:17;
    const pigment=add(ctx.createLinearGradient(0,0,W,0),[[0,'#ffc279'],[.21,'#9dc4f6'],[.41,'#ffd59a'],[.62,'#ffdd94'],[.82,'#9cc6ff'],[1,'#ffc97a']]);
    for(let i=0;i<n;i++){
      const d=i/(n-1)-.5;
      const joint=[W*(.485+wave+.093*d),y+height*(.019+.044*d)];
      const p1=[[-.06*W,y-height*(.045-.11*d+bend)],[W*.198,y-height*(.14+.055*d+wave)],[joint[0]-W*.235,joint[1]+height*(.099+.053*d+bend)],joint];
      const p2=[joint,[2*joint[0]-p1[2][0],2*joint[1]-p1[2][1]],[W*(.654+.14*d),height*((portrait?.473:.285)+.31*d+wave)],[1.08*W,height*((portrait?.426:.203)-.105*d+bend)]];
      ctx.globalAlpha=alpha*(i===0||i===n-1?.54:.16+.065*sin(i+time)+.11*hover);
      ctx.strokeStyle=pigment;ctx.lineWidth=i===n-1?1.1:.69;
      ctx.beginPath();ctx.moveTo(...p1[0]);ctx.bezierCurveTo(...p1[1],...p1[2],...joint);
      ctx.bezierCurveTo(...p2[1],...p2[2],...p2[3]);ctx.stroke();
      if(i%2===0){
        const t=(time*(.06+.007*sin(i))+i*.241+.25*p)%1;
        const at=sample(t<.5?p1:p2,t*2%1);
        ctx.globalAlpha=alpha;
        if(i%4===0)star(ctx,...at,3.8+kick*4,.93);
        else glint(ctx,...at,9,.92);
      }
    }
    ctx.globalAlpha=alpha;
    for(let i=0;i<(compact?19:35);i++){
      const x=((i*.6197+time*.0017)%1)*W,h=(.125+.616*((i*.7823)%1))*height;
      const twinkle=.5+.5*sin(time*1.65+4*i);
      const r=i%6===1?3.5+2.15*twinkle:1.2+1.6*twinkle;
      star(ctx,x+sin(time*.34+i)*10,h+cos(.54*time+i)*7,r,.34+.66*twinkle,i%3?'#ffe6ba':'#b1e1ff');
    }
    // Gilded pollen drifts away from the clicked flower along its petal veins.
    if(age<1.95)for(let i=0;i<(compact?28:54);i++){
      const t=clamp((age-i%9*.039)/1.48);
      const th=i*2.4+.18*t;
      const radius=b.w*(.11+(.39+.115*sin(i*14))*(1-(1-t)**2));
      star(ctx,b.x+cos(th)*radius,b.y+sin(th)*radius*.87-b.w*t*t*.064,
        2.25+2.1*sin(i*8)**2,sin(t*Math.PI)**.6);
    }
    ctx.restore();
  }
  // The mountain print opens inside the Japanese sun. Beyond the rim the
  // cedar forest remains opaque, so the two skyline silhouettes never ghost.
  function sunrise(p,time){
    if(p<=1.16)return;
    if(p>=1.805){
      placeRegion(2,1,time,clock);
      return;
    }
    const j=regionFrame(1),tw=regionFrame(2);
    const q=smooth(1.16,1.805,p);
    const open=smooth(1.16,1.37,p),spread=smooth(1.32,1.805,p);
    const x=mix(j.x+957*j.zoom,tw.x+1066*tw.zoom,smooth(1.32,1.775,p));
    const y=mix(j.y+340*j.zoom,tw.y+231*tw.zoom,smooth(1.32,1.775,p));
    const edge=Math.hypot(Math.max(x,W-x),Math.max(y,H-y))+3;
    const r=mix(137*j.zoom*open,edge,spread);
    if(r<.1)return;
    const lift=sin(q*Math.PI);
    ctx.save();
    ctx.fillStyle='rgba(13,7,30,'+(.42*lift)+')';
    ctx.fillRect(0,0,W,H);
    ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.clip();
    // Track the inner sun while it is small. The camera becomes full frame
    // before the outside edge of the print can cross the opening.
    const h=1-smooth(1.31,1.51,p);
    const dx=x-tw.x-1066*tw.zoom,dy=y-tw.y-231*tw.zoom;
    const tx=Math.min(Math.max(0,x-r),Math.max(Math.min(0,x+r-W),dx*h));
    const ty=Math.min(Math.max(0,y-r),Math.max(Math.min(0,y+r-H),dy*h));
    ctx.translate(tx,ty);
    placeRegion(2,1,time,clock);
    if(!nativeTiers&&!paused&&enginePosition)wash.draw(ctx,trainTime,enginePosition);
    ctx.restore();

    ctx.save();ctx.translate(x,y);
    const light=add(ctx.createLinearGradient(-r,-r,r,r),[[0,'#ff9e61'],[.22,'#fff3bf'],[.5,'#ffd898'],[1,'#fc854a']]);
    for(const [offset,alpha,width] of [[0,.16,16],[0,.31,5],[0,.96,1.6],[6,.57,.7],[15,.59,.9]]){
      ctx.globalAlpha=alpha*Math.min(1,lift*3.4);
      ctx.lineWidth=width;ctx.strokeStyle=light;
      ctx.setLineDash(offset===15?[1.3,5.5]:[]);
      ctx.beginPath();ctx.arc(0,0,r+offset*open,0,TAU);ctx.stroke();
    }
    ctx.setLineDash([]);
    const count=compact?24:48;
    for(let i=0;i<count;i++){
      const th=i*2.39996+q*1.82+time*.06;
      const rr=r+open*(13+sin(time+i*.25)*7+sin(i*8.1+time*.25)*38);
      const size=(1.7+3.2*(.5+.5*cos(i*2.5)))*Math.min(1,W/550);
      ctx.globalAlpha=lift;
      star(ctx,rr*cos(th),rr*sin(th),size,.8,i%3?'#ffdb85':'#ffb6b0');
    }
    ctx.restore();
  }
  function neighbourhood(p,time,off=0){
    const a=1-smooth(.17,.66,p);
    if(a<.001)return;
    const {kick}=motion(0,layout[0].plates[0],time,clock);
    currents(p,time,off,a);
    window.drawEstate?.(ctx,{time,p,alpha:a,still,compact,pointer,kick,W,H,off,height,dpr:fullScale});
  }

  // On small screens the sponsor scene is sticky. Once the glider has
  // opened, the cups ride inside the native buttons, even during a fling.
  const packages=document.querySelector('#packages');
  const glasses=controls[2].map(button=>{
    const art=make(1,1);
    art.hidden=true;
    art.setAttribute('aria-hidden','true');
    button.append(art);
    return art.getContext('2d');
  });
  let rise=0,layerVisible=false;
  function liftTiers(y,phase,force){
    const offset=Math.max(0,y-2*height);
    const narrow=W<=900;
    const visible=nativeTiers&&phase>=1.855&&offset<H;
    if(force||visible!==layerVisible){
      layerVisible=visible;
      for(const glass of glasses)glass.canvas.hidden=!visible;
    }
    if(force||offset!==rise){
      rise=offset;
      const view=sections[2];
      // Hold the title above the centre cup until the entire display scrolls away.
      const cup=layout[2].plates[1];
      const clearance=cup.y-cup.w*.42-rise;
      const titleTop=height*.043+64;
      const compactTitle=smooth(0,height*.32,rise);
      const fade=narrow?smooth(0,Math.min(40,height*.062),rise)
        :1-smooth(titleTop+height*.045,titleTop+height*.064,clearance);
      view.style.setProperty('--title-offset',narrow?'0px':(rise+(titleTop-height*.16)*compactTitle)+'px');
      view.style.setProperty('--title-scale',narrow?1:1-.43*compactTitle);
      if(!nativeTiers)view.style.setProperty('--rise',-rise+'px');
      view.style.setProperty('--fade',fade);
      view.style.setProperty('--open',smooth(0,90,rise));
      view.classList.toggle('past-heading',fade===1);
      document.documentElement.classList.toggle('browsing-tiers',rise>48);
    }
  }
  function drawGlasses(time,ms){
    if(!layerVisible)return;
    for(const [i,p] of layout[2].plates.entries()){
      const surface=glasses[i],y=p.y-rise;
      if(y+p.w<0)continue;
      const m=mark(i+2,{...p,y},0,1,time,ms);
      const fade=smooth(55,112,y-p.w*.38);
      const local={...m,x:m.x-p.x,y:m.y-y,alpha:fade};
      pose.push(m);
      surface.clearRect(-p.w,-p.w,p.w*2,p.w*2);
      if(fade===0)continue;
      shine(surface,local,fade,i);
      sparkles(surface,local);
      print(local,time,surface);
    }
  }
  // A shake scatters glints around each glass.
  function sparkles(surface,m){
    if(m.d.age>1.55)return;
    const tone=reflected[m.id-2];
    for(let i=0;i<17;i++){
      const q=clamp((m.d.age-(i%5)*.054)/1.29);
      const theta=i*2.39996+q*.22;
      const radius=m.w*(.14+(.21+.125*sin(i*13)**2)*(1-(1-q)**3));
      star(surface,m.x+cos(theta)*radius,m.y+sin(theta)*radius*.83-m.w*.16*q*q,
        Math.min(5,m.w*.018)*(.4+.6*cos(i)**2),sin(Math.PI*q),tone);
    }
  }
  function resting(n,off,time,ms){
    const ps=layout[n].plates;
    const parts=ps.map((p,k)=>mark(n+k,{...p,y:p.y+off},n===1?1:0,n===2?1:0,time,ms));
    if(n===1){
      const f=regionFrame(1,off);
      parts[0].x=f.x+996*f.zoom;parts[0].y=f.y+522*f.zoom;
    }
    if(!still&&n!==1){
      const phase=displayPhase;
      if(n===0)parts[0].gain=1-smooth(.07,.115,phase);
      else parts[1].gain=smooth(1.855,1.905,phase);
    }

    if(n===1){
      if(!still&&!paused)pose.push(parts[0]);
      return;
    }
    // Once the cups scroll away, only the landscape remains visible.
    const visible=n===2?parts.filter(m=>m.y+m.w>=0&&m.y-m.w<=H):parts;
    for(const m of visible)shine(ctx,m,1,m.id-2);
    if(n===2&&!still)for(const m of visible)sparkles(ctx,m);
    for(const m of visible)draw(m,time);
  }
  function art(p,time,ms){
    if(p<=.115)return resting(0,0,time,ms);
    if(p>=1.855)return nativeTiers?drawGlasses(time,ms):resting(2,-rise,time,ms);
    const bloom=layout[0].plates[0],medals=layout[2].plates;
    const f=regionFrame(1),glider={...layout[1].plates[0],x:f.x+996*f.zoom,y:f.y+522*f.zoom};
    const t=smooth(.115,.895,p),u=smooth(1.095,1.855,p);
    if(t===1&&!u)return resting(1,0,time,ms);
    const portrait=W<=H;
    if(t<1){
      const b=sin(Math.PI*t);
      const a=mark(0,bloom,0,0,time,ms),c=mark(1,glider,1,0,time,ms);
      const crease=smooth(0,.68,t), arrival=smooth(.49,1,t);
      const m={...a,...lerp(a,c,t),fold:crease,id:t<.52?0:1};
      m.d=m.id===0?a.d:c.d;
      // Rise from the valley once the title has cleared. In portrait,
      // use the upper negative space instead of squeezing into the footer.
      m.y-=b*b*height*(portrait?.177:.129);
      m.x+=m.w*b*(.016*pointer.x+(portrait?-.054:-.29));
      m.w=Math.min(1.07*height,m.w*(1+b*(portrait?.036:.149)))*(1-arrival*.82);
      m.angle=mix(a.angle,c.angle,t)+b*(-.149+.068*pointer.x+.057*sin(time*1.24)-.16*m.d.kick);
      m.sx=1-b*.059;
      m.sy=mix(a.sy,c.sy,t)+b*(.16+.085*m.d.kick);
      m.bank=mix(a.bank,c.bank,t)+b*(.036*pointer.y+.063*m.d.kick);
      m.alpha=1-smooth(.32,.98,arrival);
      shine(ctx,m,m.alpha,-1);
      if(crease<.999)silk(m,time);
      trail(m,smooth(.09,.52,t)*m.alpha,smooth(.56,.79,t)*m.alpha,time);
      draw(m,time);shrineTrace(m,arrival);
    }else{
      // Strike silver from the keel. The other two impressions are seen
      // edge-on first and fan out on separate arcs before settling.
      const plane=mark(1,glider,1,0,time,ms);
      const center=mark(3,medals[1],0,1,time,ms);
      const b=sin(Math.PI*u),ink=smooth(.065,.71,u);
      const m={...center,...lerp(plane,center,smooth(0,.81,u)),id:u<.43?1:3,fold:1-u,ink};
      m.d=m.id===1?plane.d:center.d;
      m.x+=m.w*b*(.014*pointer.x+(portrait?-.048:.075));
      m.y-=b*height*(portrait?.025:.05);
      m.angle=mix(plane.angle,center.angle,u)+b*(-.17+.063*sin(time)+.074*pointer.x+.119*m.d.kick);
      m.sx=mix(plane.sx,center.sx,u);m.sy=mix(plane.sy,center.sy,u)+b*.08;
      m.bank=mix(plane.bank,center.bank,u);
      m.w*=.17+.83*smooth(.01,.31,u);
      m.alpha=smooth(.025,.19,u);
      shrineTrace(plane,1-smooth(0,.24,u));
      trail(m,m.alpha*(1-smooth(.15,.45,u)),0,time);
      shine(ctx,m,1-u,-1);
      for(const i of [0,2]){
        const dir=i-1,each=smooth(i===0?.09:.19,i===0?.88:.99,u);
        if(each<.001)continue;
        const target=mark(i+2,medals[i],0,1,time,ms);
        const a={...target,...lerp(m,target,each)};
        a.alpha=smooth(0,.14,each);a.strike=smooth(.07,1,each);
        const turn=sin(Math.PI*each);
        a.x+=portrait?dir*W*.15*turn:dir*W*.025*turn;
        a.y+=portrait?dir*height*.04*turn:dir*height*.12*turn;
        a.w=target.w*(.48+.52*each);
        a.angle+=dir*turn*.52;
        a.sx*=portrait?.54+.46*each:.12+.88*each;
        a.sy*=portrait?.14+.86*each:.5+.5*each;
        branch(m,a,each,dir);shine(ctx,a,a.alpha*each,i);draw(a,time);
      }
      shine(ctx,m,u,1);
      // Crossfade the folded glider into the centre drink.
      const reveal=smooth(.22,.58,u);
      if(reveal<1)draw({...m,id:1,fold:1,alpha:m.alpha*(1-reveal)},time);
      if(reveal>0)draw({...m,id:3,fold:0,alpha:m.alpha*reveal},time);
    }
  }
  let last=0,clock=0,oldPhase=-1,displayPhase=0,raf=0,failed=false,slowFrames=0;
  let paused=false,requestedMotion=false,voyage=null,chapter=-1;
  const stops=[...document.querySelectorAll('[data-scene]')];
  const marker=document.querySelector('nav .marker');
  let centres=[],lastMarker='';
  function measureNav(){
    centres=stops.map(button=>button.offsetLeft+button.offsetWidth/2);
    locateMarker(displayPhase);
  }
  function locateMarker(p){
    const i=Math.min(Math.floor(p),stops.length-2);
    const value=mix(centres[i],centres[i+1],clamp(p-i)).toFixed(2)+'px';
    if(value!==lastMarker){marker.style.transform='translateX('+value+')';lastMarker=value}
  }
  new ResizeObserver(measureNav).observe(marker.parentElement);
  const advance=document.querySelector('.scroll');
  const toggle=document.querySelector('#motion');
  const mobileMenu=document.querySelector('#mobile-menu');
  const openMenu=document.querySelector('#open-menu');
  const mobileMotion=document.querySelector('#menu-motion');
  const menuViewport=matchMedia('(max-width: 768px), (pointer: coarse) and (max-height: 525px)');
  openMenu.onclick=()=>{
    for(const link of mobileMenu.querySelectorAll('a[href^="#"]')){
      const page=chapter>=3?zones[chapter-3]:sections[chapter];
      if(page&&link.hash==='#'+page.id)link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
    mobileMenu.showModal();
    mobileMenu.scrollTop=0;
    openMenu.setAttribute('aria-expanded','true');
  };
  mobileMenu.onclose=()=>openMenu.setAttribute('aria-expanded','false');
  menuViewport.addEventListener('change',()=>{if(!menuViewport.matches)mobileMenu.close()});
  mobileMenu.onclick=e=>{
    if(e.target===mobileMenu){
      const r=mobileMenu.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)mobileMenu.close();
      return;
    }
    const action=e.target.closest('button,a');
    if(!action)return;
    mobileMenu.close();
    if(action===mobileMotion)toggle.click();
    else if(action.id==='menu-contact')details.showModal();
    else if(action.hash&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
      const n=[...sections,...zones].findIndex(view=>'#'+view.id===action.hash);
      if(n>=0){e.preventDefault();go(n)}
    }
  };
  function setMotionUI(){
    mobileMotion.textContent=paused||still?'Play motion':'Pause motion';
    const stop=paused||still;
    document.documentElement.classList.toggle('halted',stop);
    const label=stop?'Play motion':'Pause motion and use standard scrolling';
    toggle.title=label;toggle.setAttribute('aria-label',label);
    controls[1].filter(b=>b.matches("button")).forEach(button=>{
      button.disabled=stop;
      if(stop)button.setAttribute('aria-hidden','true');else button.removeAttribute('aria-hidden');
    });
  }
  function updateNavigation(p){
    const n=Math.round(p);
    if(n!==chapter){
      chapter=n;
      for(const [i,button] of stops.entries()){
        if(i===n)button.setAttribute('aria-current','step');
        else button.removeAttribute('aria-current');
      }
      advance.hidden=n>=2;
      advance.title=n===0?'Call for Proposals':'Sponsor tiers';
      advance.setAttribute('aria-label','Continue to '+advance.title);
    }
    if(centres.length)locateMarker(p);
    if(advance.hidden)return;
    advance.style.opacity=String(1-smooth(.08,.24,abs(n-p)));
    advance.style.pointerEvents=abs(n-p)>.23?'none':'auto';
    advance.tabIndex=abs(n-p)>.23?-1:0;
  }
  // Start the next illustration on intent, before the scroll crosses the scene boundary.
  function prepareNext(){
    if(displayPhase<1)loadRegion(1);
    if(displayPhase>=.6)loadRegion(2);
  }
  addEventListener('touchmove',()=>{if(!covered())prepareNext()},{passive:true});
  addEventListener('wheel',e=>{if(e.deltaY>0&&!covered())prepareNext()},{passive:true});
  stops.forEach((button,n)=>{
    if(n)button.addEventListener('pointerenter',()=>{
      if(window.scrollY<height*1.805)loadRegion(1);
      if(n>=2)loadRegion(2);
      if(n>=3)zones[0].classList.add('prepared');
    },{once:true});
  });
  const zones=[...document.querySelectorAll('#programme > article')];
  function go(n){
    const destination=n>=3?zones[n-3]:sections[n];
    if(location.hash!=='#'+destination.id)history.pushState(null,'','#'+destination.id);
    if(failed){destination.scrollIntoView();return}
    if(n>=3){
      zones[0].classList.add('prepared');
      destination.focus({preventScroll:true});
    }
    const y=window.scrollY;
    // The first three scenes are pinned. Programme articles follow the
    // variable-height sponsor tiers, so animate in document coordinates.
    const from=y>2*height?y:displayPhase*height;
    const to=n<3?n*height:y+destination.getBoundingClientRect().top;
    const distance=abs(to-from)/height;
    if(Math.min(from,to)<1.805*height&&Math.max(from,to)>0)loadRegion(1);
    if(Math.max(from,to)>=2*height)loadRegion(2);
    if(still||paused||distance<.015){
      voyage=null;
      if(n>=2)wash.advance(2,clock,true);
      displayPhase=Math.min(2,to/height);
      window.scrollTo({top:to,behavior:'instant'});
      frame(performance.now(),true);
    }else{
      const duration=nativeTiers?Math.min(2100,460+distance*360):Math.min(3000,500+distance*720);
      voyage={from,to,last:performance.now(),elapsed:0,duration};
      start();
    }
  }
  for(const [n,btn] of stops.entries())btn.addEventListener('click',()=>go(n));
  document.querySelector('#home').addEventListener('click',()=>go(0));
  advance.addEventListener('click',()=>go(Math.min(chapter+1,2)));
  function cancelVoyage(){voyage=null}
  for(const event of ['wheel','touchstart','pointerdown','keydown'])addEventListener(event,cancelVoyage,{passive:true});
  toggle.addEventListener('click',()=>{
    const play=still;
    voyage=null;
    requestedMotion=play;
    paused=!play;
    if(play)clock=Math.max(2200,clock);
    leave();last=0;
    layoutPage();start();
  });

  // Fragment links are ordinary section anchors in the non-pinned layout.
  function jumpToFragment(){
    const i=sections.findIndex(section=>'#'+section.id===location.hash);
    const zone=zones.find(el=>'#'+el.id===location.hash);
    if(zone){voyage=null;zone.scrollIntoView();zone.focus({preventScroll:true});return}
    if(i<0||failed)return;
    if(i===2)wash.advance(2,clock,true);
    voyage=null;
    displayPhase=i;
    window.scrollTo({top:i*height,behavior:'instant'});
    frame(performance.now(),true);
    if(!still)sections[i].classList.add('reading');
    const heading=sections[i].querySelector('h1,h2');
    heading.tabIndex=-1;
    heading.focus({preventScroll:true});
  }
  window.addEventListener('hashchange',jumpToFragment);
  document.querySelector('#links').addEventListener('click',e=>{
    const link=e.target.closest('a');
    if(link?.hash&&link.hash===location.hash){
      e.preventDefault();jumpToFragment();
    }
  });
  function fallback(error){
    failed=true;menu.inert=false;menu.style.opacity='1';packages.style.visibility='';wash.advance(0,0,true);
    canvas.hidden=true;
    document.documentElement.classList.remove('pinned','pressed');
    main.classList.remove('pluck');
    for(const button of controls[1]){
      button.disabled=true;button.setAttribute('aria-hidden','true');
    }
    console.error(error);
  }
  function frame(ms,force=false){
    if(failed)return;
    try{paint(ms,force)}catch(error){fallback(error)}
  }
  // Reduce fill cost only after sustained missed frames. Keep the original
  // printed backgrounds in cache so changing scale never re-rasterises SVG.
  let late=0, early=0, fullScale=1;
  function pace(dt){
    if(dt<5||dt>1200)return;
    late=dt>27?late+(dt>45?2:1):Math.max(0,late-1);
    early=dt<19?early+1:0;
    let next=dpr;
    if(late>=5){
      compact=true;
      next=Math.max(Math.min(fullScale,W<650?1:.8),dpr*.77);
    }else if(early>=180)next=Math.min(fullScale,dpr*1.15);
    if(next===dpr)return;
    late=early=0;
    lastLandscape=-Infinity;
    dpr=next;
    canvas.width=Math.ceil(W*dpr);canvas.height=Math.ceil(H*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  let lastLandscape=-Infinity;
  function paint(ms,force){
    if(document.hidden||!layout.length)return;
    const travelling=!!voyage;
    let y=window.scrollY;
    if(travelling){
      // Bound a single step when a scene first rasterises or a tab resumes.
      voyage.elapsed+=Math.min(50,Math.max(0,ms-voyage.last));
      voyage.last=Math.max(ms,voyage.last);
      const q=clamp(voyage.elapsed/voyage.duration);
      y=mix(voyage.from,voyage.to,smooth(0,1,q));
      window.scrollTo({top:y,behavior:'instant'});
      if(q===1)voyage=null;
    }
    // These two chapters follow the tier rolls in ordinary document flow.
    // Stop painting Taiwan once the street fills the viewport.
    let programmeVisible=false;
    if(y>height*2){
      const street=zones[0].getBoundingClientRect();
      const top=street.top;
      // Paint the street and the marker together, before this frame is
      // presented. Native scrolling still uses the programme scroll listener.
      if(travelling&&top<2.25*H)window.renderProgramme?.(street);
      programmeVisible=top<H;
      if(programmeVisible){
        const next=top<=0?street.bottom:H;
        updateNavigation(2+clamp(1-top/H)+clamp(1-next/H));
      }else updateNavigation(2);
      // Scroll offsets are quantised to pixels, but CSS chapter boundaries
      // can be fractional. A deep link should never leave the ink overlay on.
      if(top<1){
        if(oldPhase!==-1||force||(!still&&!menu.inert)||document.documentElement.classList.contains('on-paper')){
          menu.inert=!still;
          if(!still){
            // Long jumps can skip the frames that hide the opening links.
            menu.style.opacity=0;
            for(const view of sections){
              view.classList.remove('reading');
              view.style.setProperty('--exposure',0);
            }
          }
          liftTiers(y,2,true);
          wash.advance(2,clock,true);
          oldPhase=-1;
        }
        last=0;
        return;
      }
    }
    const target=Math.min(2,Math.max(0,y/height));
    if((target>0&&target<1.805)||(still&&H>height))loadRegion(1);
    if(target>.65)loadRegion(2);
    const dt=last?Math.max(0,ms-last):16.667;


    if(!force&&!still&&!paused&&last&&!ambient)pace(dt);
    const begin=performance.now();
    if(!still&&!paused)clock+=Math.min(dt,80);
    if(travelling||still||paused||nativeTiers||y>=height*2+1||abs(target-displayPhase)<.00075)displayPhase=target;
    else{
      // A bounded camera lag keeps a wheel notch or hard fling reversible.
      const delta=target-displayPhase,step=Math.min(dt,50);
      const speed=.00162*step;
      displayPhase+=Math.sign(delta)*Math.min(abs(delta)*(1-exp(-step*.014)),speed);
    }
    const p=displayPhase,changed=oldPhase!==p;
    liftTiers(y,p,force);
    const arrival=wash.advance(p,clock,still||paused||rise>40);
    trainTime=arrival.elapsed;
    const time=still?0:clock*.001;
    const ease=1-exp(-dt*.011);
    if(!paused){
      pointer.x=still?0:mix(pointer.x,pointer.targetX,ease);
      pointer.y=still?0:mix(pointer.y,pointer.targetY,ease);
      const light=Math.round(50-32*pointer.x+8*sin(time*.65));
      if(p<.32&&light!==lightPosition){
        masthead.style.setProperty("--light",light+"%");
        lightPosition=light;
      }
      for(let i=0;i<5;i++)warmth[i]=still?0:mix(warmth[i],pointer.inside&&hover===i?1:0,ease);
    }
    last=ms;oldPhase=p;pose=[];
    if(force||changed){
      if(!programmeVisible)updateNavigation(p);
      const hideMenu=!still&&p>.115;
      if(menu.inert!==hideMenu)menu.inert=hideMenu;
      menu.style.opacity=still?1:1-smooth(.035,.115,p);
    }
    if(still){

      ctx.drawImage(ground,0,0,W,H);
      for(let n=0;n<3;n++){
        const offset=layout[n].offset-y;
        if(offset<=-height||offset>=H)continue;
        ctx.save();ctx.beginPath();ctx.rect(0,offset,W,height);ctx.clip();
        if(n===0){aureole(0,0,offset);neighbourhood(0,0,offset)}
        else placeRegion(n,1,0,clock,offset);
        if(n<2)window.procession.journey(ctx,W,height,0,n,regionFrame(1,offset),offset);
        resting(n,offset,0,clock);
        ctx.restore();
      }
      return;
    }
    if(force||changed||lastExposure!==arrival.exposure){
      lastExposure=arrival.exposure;
      for(let n=0;n<3;n++){
        const out=abs(p-n),view=sections[n];
        const opacity=(1-smooth(.125,n===1?.345:.32,out))*(n===2&&!nativeTiers?arrival.exposure:1);
        view.classList.toggle('reading',opacity>.5);
        if(opacity<=.5&&controls[n].includes(document.activeElement))document.activeElement.blur();
        if(!force&&opacity===0&&view.style.getPropertyValue('--exposure')==='0')continue;
        view.style.setProperty('--exposure',opacity);
        view.style.setProperty('--shift',(-Math.min(.46,Math.max(-.46,p-n))*height*.265)+'px');
      }
    }
    // After the cups leave the viewport only the distant train and
    // lanterns move. Keep scrolling and foreground effects at full rate.
    if(!force&&!changed&&p===2&&rise>=H&&ms-lastLandscape<32)return;
    lastLandscape=ms;
    const japan=smooth(.29,.75,p);
    if((japan<1||!regional[1].naturalWidth)&&(p<1.805||!regional[2].naturalWidth))ctx.drawImage(ground,0,0,W,H);
    if(p<1.805||!regional[2].naturalWidth)placeRegion(1,japan,time,clock);
    enginePosition=null;
    sunrise(p,time);
    aureole(p,time);
    neighbourhood(p,time);
    if(p<1.3)window.procession.journey(ctx,W,H,time,p,regionFrame(1));
    art(p,time,clock);
    if(!nativeTiers&&!paused&&p>=1.805&&enginePosition)wash.draw(ctx,trainTime,enginePosition);
    if(changed&&pointer.inside&&!paused)aim((pointer.targetX+1)*W*.5,(pointer.targetY+1)*H*.5);
    if(!compact&&changed&&!force&&performance.now()-begin>20&&++slowFrames>4)compact=true;
  }
  // The slow ambient drift needs fewer paints than a swipe or a train arrival.
  // Keep elapsed time continuous and never count intentionally skipped frames as lag.
  let ambient=false,activeUntil=0,lastScroll=-1;
  const covered=()=>mobileMenu.open||details.open;
  function tick(t){
    raf=0;
    if(covered()){last=0;return}
    const y=window.scrollY;
    const settled=!still&&!paused&&!voyage&&clock>2800&&t>activeUntil&&
      y===lastScroll&&abs(displayPhase-Math.min(2,y/height))<.00075;
    lastScroll=y;
    if(!settled||t-last>=32){
      frame(t);
      ambient=settled;
    }
    if(!still&&!paused&&(voyage||y<2*height+H))start();
    else last=0;
  }
  function start(){if(!raf&&!document.hidden&&!failed&&!covered())raf=requestAnimationFrame(tick)}
  function interact(){activeUntil=performance.now()+1600;start()}
  for(const dialog of [mobileMenu,details])dialog.addEventListener('close',()=>{last=0;start()});
  let queued=false;
  function resize(){
    if(queued||failed)return;
    queued=true;
    requestAnimationFrame(()=>{
      queued=false;
      try{layoutPage();start()}catch(error){fallback(error)}
    });
  }

  function hit(x,y){
    for(let i=pose.length-1;i>=0;i--){
      const m=pose[i];
      if(m.alpha<.24)continue;
      const u=(x-m.x)*1000/m.w,v=(y-m.y)*1000/m.w;
      const whole=abs(u)<(m.id>=2?310:550)&&abs(v)<445;
      const flower=m.id===1&&abs(u+335)<153&&abs(v-341)<156;
      if(whole||flower)return {id:m.id,u,v};
    }
    return null;
  }
  function aim(x,y){
    const item=hit(x,y);
    hover=item?item.id:null;
    if(!!item!==hot){hot=!!item;main.classList.toggle('pluck',hot)}
  }
  function pluck(id,u=0,v=0){
    if(still||paused||failed)return;
    pulses[id]={time:clock,u,v};
    interact();
  }
  function leave(){
    pointer.targetX=0;pointer.targetY=0;pointer.inside=false;
    hover=null;hot=false;main.classList.remove('pluck');
  }
  let resizeTimer;
  addEventListener('resize',()=>{
    clearTimeout(resizeTimer);
    if(touchScreen.matches&&innerWidth===W)resizeTimer=setTimeout(resize,140);
    else resize();
  });
  addEventListener('scroll',start,{passive:true});
  smallScreen.addEventListener('change',resize);
  addEventListener('pointermove',e=>{
    if(e.target.closest('a')||still||paused||failed||!main.contains(e.target)){leave();return}
    if(e.pointerId===contact.id&&Math.hypot(e.clientX-contact.x,e.clientY-contact.y)>12)contact.id=null;
    if(e.pointerType==='touch')return;
    interact();
    pointer.inside=true;
    pointer.targetX=e.clientX/W*2-1;pointer.targetY=e.clientY/H*2-1;
    aim(e.clientX,e.clientY);
  },{passive:true});
  addEventListener('pointerdown',e=>{
    if(e.target.closest('a')||still||paused||failed||!main.contains(e.target)||!e.isPrimary||e.button!==0){contact.id=null;return}
    if(e.pointerType==='touch')leave();
    Object.assign(contact,{id:e.pointerId,x:e.clientX,y:e.clientY,y0:window.scrollY});
  },{passive:true});
  addEventListener('pointerup',e=>{
    if(e.target.closest('[data-petal]:disabled')){contact.id=null;return}
    if(e.pointerId!==contact.id||still||failed)return;
    contact.id=null;
    if(abs(window.scrollY-contact.y0)>5||Math.hypot(e.clientX-contact.x,e.clientY-contact.y)>12)return;
    const item=hit(e.clientX,e.clientY);
    if(item)pluck(item.id,item.u,item.v);
  },{passive:true});
  addEventListener('pointercancel',()=>{contact.id=null;leave()},{passive:true});
  document.documentElement.addEventListener('pointerleave',leave);
  addEventListener('blur',()=>{contact.id=null;leave()});
  // Native Tab order follows the three scenes. Only a keyboard focus jump
  // can reposition a hidden button; wheel, swipe and page keys stay native.
  controls.forEach((group,n)=>group.forEach((button,k)=>{
    if(!n)return;
    button.addEventListener('focus',()=>{
      if(!still&&button.matches(':focus-visible')&&(!sections[n].classList.contains('reading')||(n===2&&button.getBoundingClientRect().top<70))){
        if(n===2)wash.advance(2,clock,true);
        voyage=null;displayPhase=n;
        window.scrollTo({top:layout[n].offset,behavior:'instant'});
        frame(performance.now(),true);
      }
    });
    button.addEventListener('click',e=>{if(e.detail===0)pluck(n+k)});
  }));
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){last=0;contact.id=null;leave();if(raf)cancelAnimationFrame(raf);raf=0}
    else{frame(performance.now(),true);start()}
  });
  reduced.addEventListener('change',()=>{paused=false;requestedMotion=false;resize()});
  addEventListener('pageshow',e=>{if(e.persisted)resize()});
  try{
    layoutPage();
    if(!failed){
      canvas.hidden=false;document.documentElement.classList.add('pressed');
      jumpToFragment();start();
      // The label fonts can finish after the canvases have been placed.
      document.fonts?.ready.then(()=>{
        if(failed)return;
        const plate=controls[2][0].getBoundingClientRect();
        const scene=sections[2].getBoundingClientRect();
        const origin=plate.y+plate.height/2-scene.y;
        if(abs(layout[2].plates[0].y-origin)>.5){measured=0;layoutPage()}
        measureNav();
      });
    }
  }catch(error){fallback(error)}
})();
