// A dry-brush print of the actual scene. Each pixel has a fixed wetting time,
// so the edge follows the same paper fibres throughout the reveal.
window.createInkWash=function(){
  const duration=660; // milliseconds
  let sheet=null, start=null, done=false, impact=null;
  const clamp=t=>Math.min(1,Math.max(0,t));
  function print(source,origin){
    const scale=Math.min(1,Math.sqrt(140000/(source.width*source.height)));
    const paper=document.createElement('canvas');
    const w=paper.width=Math.ceil(source.width*scale),h=paper.height=Math.ceil(source.height*scale);
    const g=paper.getContext('2d',{willReadFrequently:true});
    const image=g.createImageData(w,h);
    const ink=new Int8Array(w*h),wet=new Float32Array(w*h);
    const cx=origin[0]*w,cy=origin[1]*h;
    const radius=Math.hypot(Math.max(cx,w-cx),Math.max(cy,h-cy));
    const noise=document.createElement('canvas'),ng=noise.getContext('2d',{willReadFrequently:true});
    let seed=4291;
    function random(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
    g.clearRect(0,0,w,h);
    for(const [size,opacity] of [[8,1],[20,.55],[55,.36],[140,.25],[300,.16]]){
      noise.width=Math.ceil(size*w/radius);noise.height=Math.ceil(size*h/radius);
      const tex=ng.createImageData(noise.width,noise.height);
      for(let k=0;k<tex.data.length;k+=4){tex.data[k]=random()*255;tex.data[k+3]=255}
      ng.putImageData(tex,0,0);g.globalAlpha=opacity;g.drawImage(noise,0,0,w,h);
    }
    const grain=g.getImageData(0,0,w,h).data;
    for(let i=0;i<ink.length;i++){
      const x=i%w,y=(i/w)|0,d=Math.sqrt((x-cx)**2+(y-cy)**2)/radius;
      const fibre=grain[4*i]/255-.5;
      ink[i]=fibre*32+random()*13-6;
      wet[i]=d*(1+fibre*.54)+fibre*Math.min(.24,d)+random()*.013;
    }
    const dots=Array.from({length:30},()=>{
      const a=random()*6.283,r=(.035+random()*.19)*radius;
      return [cx+Math.cos(a)*r,cy+Math.sin(a)*r,1+random()**3*radius*.012,random()*.15];
    });
    return {paper,image,g,ink,wet,cx,cy,radius,dots,luma:new Uint8Array(w*h)};
  }
  function finish(){
    sheet=null;done=true;
    document.documentElement.classList.remove('on-paper');
  }
  // Arm only on the approach from Japan. A reverse scroll never replays it.
  function advance(p,ms,stop){
    if(p<=1.16){
      if(sheet)finish();
      start=null;impact=null;done=false;
    }else if(stop){if(!done)finish()}
    else if(p>=1.62&&start===null)start=ms;
    const elapsed=start===null?0:Math.max(0,ms-start);
    if(!done&&elapsed>=duration)finish();
    return {elapsed, exposure:done||p<=1.16?1:clamp((elapsed-330)/280)};
  }
  function draw(ctx,elapsed,engine){
    if(done)return;
    const t=elapsed/duration;
    if(!sheet){
      sheet=print(ctx.canvas,[.5,.46]);
      document.documentElement.classList.add('on-paper');
    }
    const {paper,image,g,ink,wet,radius,dots,luma}=sheet;
    const w=paper.width,h=paper.height;
    // Track the actual locomotive until impact. The stain then stays on the paper.
    if(!impact&&t>=.255)impact=engine;
    const [x,y]=impact||engine,cx=x*w,cy=y*h;
    const shiftX=Math.round(cx-sheet.cx),shiftY=Math.round(cy-sheet.cy);
    g.globalAlpha=1;
    // Once the drop lands, the paper print stays fixed. The moving
    // colour scene continues behind it as the stain expands.
    if(!sheet.fixed){
      g.drawImage(ctx.canvas,0,0,w,h);
      const pixels=g.getImageData(0,0,w,h).data;
      for(let i=0;i<luma.length;i++)luma[i]=(pixels[i*4]*3+pixels[i*4+1]*5+pixels[i*4+2]*2)/10;
      sheet.fixed=!!impact;
    }
    const q=clamp((t-.255)/.745),front=q*(.49+q*.96);
    const data=image.data;
    // Once the train fixes the point of impact, the grain, grey values and
    // distances stay constant. Only the advancing edge changes each frame.
    if(!sheet.tones){
      if(impact){
        sheet.tones=new Float64Array(ink.length);
        sheet.distance=new Float32Array(ink.length);
      }
      for(let i=0,k=0;i<ink.length;i++,k+=4){
        const edge=Math.abs(luma[i]-(luma[i-w-1]??luma[i]));
        const v=Math.max(23,246-Math.max(0,137-luma[i])*1.45-edge*1.65+ink[i]);
        if(impact){
          const sx=(i%w)-shiftX,sy=((i/w)|0)-shiftY;
          sheet.tones[i]=v;
          sheet.distance[i]=sx<0||sx>=w||sy<0||sy>=h?
            Math.hypot(sx-sheet.cx,sy-sheet.cy)/radius:wet[sy*w+sx];
        }else{
          data[k]=v+2;data[k+1]=v;data[k+2]=v-5;data[k+3]=255;
        }
      }
    }
    if(impact){
      const {tones,distance}=sheet;
      const width=.013+.022*q,power=.91*clamp(q*38);
      for(let i=0,k=0;i<tones.length;i++,k+=4){
        const d=distance[i]-front;
        if(d<-.006){data[k+3]=0;continue}
        const v=tones[i]*(1-power*clamp(1-Math.abs(d)/width));
        data[k]=v+2;data[k+1]=v;data[k+2]=v-5;
        data[k+3]=q===0?255:255*clamp(.42+d*75);
      }
    }
    g.putImageData(image,0,0);
    g.globalAlpha=1;g.fillStyle='#121419';
    if(t<.26){
      const fall=clamp((t-.055)/.20);
      const r=radius*.013;
      g.beginPath();g.ellipse(cx,cy-(1-fall*fall)*(cy+r*2),r,r*(1.7-.7*fall),0,0,Math.PI*2);g.fill();
    }
    for(const [x,y,r,lag] of dots){
      const u=(t-.252-lag)/.24;
      if(u<=0||u>=1)continue;
      g.globalAlpha=1-u;g.beginPath();g.arc(x+shiftX,y+shiftY,r*Math.min(1,u*9),0,Math.PI*2);g.fill();
    }
    ctx.save();ctx.resetTransform();
    ctx.globalAlpha=clamp((1-t)*8);
    ctx.drawImage(paper,0,0,ctx.canvas.width,ctx.canvas.height);
    ctx.restore();
  }
  return {draw,advance};
};
