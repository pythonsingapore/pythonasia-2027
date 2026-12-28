// The opening street is a single panorama with a separately animated bus.
// All positions are fractions of the illustration, independent of pixel density.
(()=>{
  'use strict';
  const street=new Image();
  window.estateImage=street;
  // The tiny drawing program yields the exact checked-in SVG. Release the
  // temporary URL and worker on success, failure or a blocked worker policy.
  let worker,localURL;
  function release(){
    worker?.terminate();
    worker=null;
    if(localURL)URL.revokeObjectURL(localURL);
    localURL=null;
  }
  function fallback(){
    release();
    street.onerror=null;
    street.src='chinatown.svg';
  }
  street.decoding='async';
  street.onload=release;
  street.onerror=fallback;
  try{
    worker=new Worker('chinatown-worker.js');
    worker.onerror=fallback;
    worker.onmessage=({data})=>{
      localURL=URL.createObjectURL(data);
      street.src=localURL;
    };
  }catch{fallback()}
  let scene;

  // Draw the bus once. Align its forward lights and wheels to the road.
  function nightBus(){
    const bus=document.createElement('canvas');
    bus.width=600;bus.height=192;
    const g=bus.getContext('2d');
    g.scale(3,3);g.translate(15,46);
    const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
    function path(d,c){g.fillStyle=c;g.fill(new Path2D(d))}
    function ellipse(x,y,a,b,c){
      g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fillStyle=c;g.fill();
    }
    function light(x,y,w,h,color){
      g.save();g.translate(x,y);g.scale(w,h);
      const fill=g.createRadialGradient(0,0,0,0,0,1);
      fill.addColorStop(0,color);fill.addColorStop(1,color.slice(0,7)+'00');
      box(-1,-1,2,2,fill);g.restore();
    }
    ellipse(59,0,67,4,'#030c23ac');
    light(115,2,49,5,'#ffc9848c');
    path('M0 -5V-36Q0 -40 6 -40H108Q114 -40 115 -34L119 -14V-5Z','#131b32');
    path('M0 -34V-37Q1 -41 6 -41H108L113 -39H4V-34Z','#ffce97');
    box(21,-43,51,3,'#495f6a');box(21,-43,51,1,'#ccc9ab');
    const green=g.createLinearGradient(0,-19,0,-4);
    green.addColorStop(0,'#c2ce71');green.addColorStop(.32,'#7eb347');green.addColorStop(1,'#276a54');
    box(1,-18,105,12,green);
    box(2,-36,100,1,'#a5b65f');
    const lit=g.createLinearGradient(0,-34,0,-19);
    lit.addColorStop(0,'#f5ca8a');lit.addColorStop(.35,'#b78765');lit.addColorStop(1,'#514059');
    for(let i=0;i<9;i++){
      const x=4+i*11;
      box(x,-33,10,13,lit);box(x,-33,10,1,'#fff4c2');
      if(i!==2&&i!==5){
        ellipse(x+6,-25,2,2.5,'#222035');ellipse(x+5,-20,4,3,'#222035');
      }
    }
    for(const x of [44,88]){
      box(x,-34,13,28,'#101a2d');
      for(const d of [1.5,7])box(x+d,-31,4.5,22,lit);
    }
    path('M105 -32H114L117 -17H105Z','#7991a7');
    path('M105 -32H114L106 -20Z','#badad479');
    path('M105 -12L118 -14V-6H105Z',green);
    box(104,-38,8,3,'#ffb350');box(1,-15,2,5,'#ff5534');
    for(const x of [22,80]){
      ellipse(x,-6,7,7,'#101229');ellipse(x,-6,3.5,3.5,'#818598');ellipse(x,-6,2,2,'#192338');
    }
    light(2,-11,11,8,'#fc522aa0');
    light(117,-9,18,11,'#ffbd57cf');
    box(113,-11,6,3,'#fff8cb');
    path('M118 -11L175 0L118 -7Z','#ffde9229');
    return bus;
  }
  const bus=nightBus();
  function prepare(w,h,scale){
    const panel=document.createElement('canvas');
    panel.width=Math.ceil(w*scale);panel.height=Math.ceil(h*scale);
    const g=panel.getContext('2d');
    g.scale(scale,scale);
    const span=Math.max(w,h*4.1);
    // Keep both roof pavilions in view on phones.
    const x=Math.max(w-span,Math.min(0,w*.5-span*710/1600));
    g.drawImage(street,x,0,span,h);
    const mask=g.createLinearGradient(0,0,0,h);
    mask.addColorStop(0,'transparent');mask.addColorStop(.085,"#000");
    mask.addColorStop(.31,'#000');mask.addColorStop(.84,'#000');mask.addColorStop(1,'#000b');
    g.globalCompositeOperation='destination-in';
    g.fillStyle=mask;g.fillRect(0,0,w,h);
    return {w,h,scale,panel,x,span};
  }
  window.drawEstate=(g,{W,H,height,off,time,p,still,alpha,dpr})=>{
    if(!street.naturalWidth||alpha<=.001)return;
    const portrait=W<=height;
    const foot=portrait?Math.min(79,height*.12):0;
    const h=portrait?Math.min(height*.23-foot*.66,W*.47):Math.min(height*.363,W*.29);
    const scale=Math.min(dpr,2);
    if(!scene||scene.w!==W||scene.h!==h||scene.scale!==scale)scene=prepare(W,h,scale);
    const {panel,x,span}=scene;
    g.save();
    g.translate(0,off+(still?height:Math.max(height,H))-foot-h+Math.min(1,p*p*3)*h*.15);
    g.globalAlpha=alpha;g.drawImage(panel,0,0,W,h);
    // Pools of lamplight on the wet street.
    for(const at of [.138,.322,.564,.673,.827]){
      const cx=x+at*span;
      if(cx<0||cx>W)continue;
      const a=.13+.055*Math.sin(time*1.3+at*52);
      const light=g.createRadialGradient(cx,h*.91,0,cx,h*.91,h*.085);
      light.addColorStop(0,'#ffb248');light.addColorStop(1,'#ffb24800');
      g.globalAlpha=alpha*a;g.fillStyle=light;g.fillRect(cx-h*.09,h*.82,h*.18,h*.18);
    }
    window.procession.street(g,W,h,time,alpha);
    if(foot){
      const pool=g.createLinearGradient(0,h*.95,0,h+foot);
      pool.addColorStop(0,'#060f2c00');pool.addColorStop(.28,'#070e28');pool.addColorStop(1,'#061028');
      g.globalAlpha=alpha;g.fillStyle=pool;g.fillRect(0,h*.95,W,foot+h*.06);
    }
    const size=h*.51;
    const u=still?.78:((time/(portrait?29:42)+.13)%1);
    const left=-size+u*(W+size*1.4);
    g.globalAlpha=alpha;
    g.drawImage(bus,left,h*.95-size*46/200,size,size*64/200);
    g.restore();
  };
})();
