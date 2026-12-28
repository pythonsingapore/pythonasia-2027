// Procedural Portland Street ambience. No samples, downloads or autoplay.
(()=>{
 const button=document.querySelector('#ambience'), scene=document.querySelector('#speakers');
 const cab=scene.querySelector('.cab');
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio){button.hidden=true;return}
 let ctx,master,car,pan,engine,spray,hum,enabled=false,exposure=0,timer,stopTimer;
 function gain(output,value){
  const node=ctx.createGain(); node.gain.value=value; node.connect(output); return node;
 }
 function tone(output,hz,volume,wave='sine'){
  const osc=ctx.createOscillator();
  osc.type=wave; osc.frequency.value=hz;
  osc.connect(gain(output,volume)); osc.start(); return osc;
 }
 function setup(){
  ctx=new Audio();
  master=gain(ctx.destination,0);
  const noise=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate);
  const data=noise.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  function band(output,hz,q,volume){
   const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
   source.buffer=noise;source.loop=true;filter.type='bandpass';
   filter.frequency.value=hz; filter.Q.value=q;
   source.connect(filter);filter.connect(gain(output,volume));source.start(0,Math.random()*4);
   return filter;
  }
  // Rain on an awning, distant traffic and mains buzz.
  const rain=gain(master,.82);
  tone(rain.gain,.13,.16);
  band(rain,4100,.69,.058);band(rain,1120,.85,.075);band(master,210,1.3,.11);
  hum=gain(master,.014);tone(hum,100,1);tone(hum,200,.34);tone(hum,302,.16);
  pan=ctx.createStereoPanner();pan.connect(master);car=gain(pan,0);
  engine=[1,2,3,5].map((n,i)=>tone(car,n*64,[.11,.058,.029,.009][i],'triangle'));
  spray=band(car,950,.67,.19);
 }
 function track(){
  const box=cab.getBoundingClientRect();
  const x=(box.left+box.width/2)/innerWidth*2-1;
  const near=Math.exp(-3*x*x);
  const smooth=(param,value)=>param.setTargetAtTime(value,ctx.currentTime,.095);
  const moving=!document.documentElement.classList.contains('halted');
  smooth(pan.pan,Math.max(-1,Math.min(1,x)));
  smooth(car.gain,moving?near:0);
  const rpm=65-7*Math.tanh(x*4)+1.5*Math.sin(ctx.currentTime*3);
  engine.forEach((osc,i)=>smooth(osc.frequency,rpm*[1,2,3,5][i]));
  smooth(spray.frequency,580+near*1300);
  smooth(hum.gain,.01+.003*Math.sin(ctx.currentTime*1.3));
 }
 function mix(){
  if(!ctx)return;
  const level=enabled&&!document.hidden?exposure:0;
  clearTimeout(stopTimer);
  master.gain.setTargetAtTime(level*.68,ctx.currentTime,.12);
  if(level){
   if(ctx.state==='suspended')ctx.resume();
   if(!timer){track();timer=setInterval(track,85)}
  }else{
   clearInterval(timer);timer=null;
   stopTimer=setTimeout(()=>ctx.suspend(),650);
  }
 }
 button.addEventListener('click',async()=>{
  try{
   if(!ctx)setup();
   enabled=!enabled;
   if(enabled)await ctx.resume();
   button.setAttribute('aria-pressed',String(enabled));
   button.title=enabled?'Mute street sounds':'Turn on street sounds';
   mix();
  }catch{
   enabled=false;button.setAttribute('aria-pressed','false');button.title='Street sounds unavailable';
  }
 });
 new IntersectionObserver(([entry])=>{
  exposure=Math.min(1,entry.intersectionRatio*1.5);
  mix();
 },{threshold:Array.from({length:21},(_,i)=>i/20)}).observe(scene);
 document.addEventListener('visibilitychange',mix);
 addEventListener('pagehide',()=>{if(ctx)ctx.suspend()});
 addEventListener('pageshow',mix);
})();
