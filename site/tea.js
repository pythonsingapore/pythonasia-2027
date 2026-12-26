// Three tea prints share a silhouette. Keep the pearls separate so they can
// tumble under the glass and settle back into place after a tap.
window.drawTea=(()=>{
  const colours=[
    ['#fff8d2','#ffcf62','#a85c16','#ffe299','#ba6327','#542208'],
    ['#f8feff','#b7d8f1','#506782','#fff0db','#c59e85','#543a3c'],
    ['#ffe0bb','#ed925c','#833818','#ffc09a','#a04a28','#481b15']
  ];
  const cache=[];
  const ellipse=(g,x,y,rx,ry,paint)=>{
    g.fillStyle=paint;g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*Math.PI);g.fill();
  };
  function build(k){
    const [light,mid,dark,cream,tea,syrup]=colours[k];
    function plate(){
      const c=document.createElement('canvas');c.width=540;c.height=864;
      const g=c.getContext('2d',{willReadFrequently:true});g.translate(270,450);return g;
    }
    const base=plate(),glass=plate();
    let g=base;
    const grad=(x,y,X,Y,...stops)=>{
      const a=g.createLinearGradient(x,y,X,Y);
      stops.forEach((c,i)=>a.addColorStop(i/(stops.length-1),c));return a;
    };
    const metal=grad(-230,0,230,0,dark,mid,light,mid,dark,mid,light,mid,dark);
    const body='M-219 -191 Q-204 50 -170 314 C-166 368 166 368 170 314 Q204 50 219 -191Z';
    function path(d,fill,stroke,width=2){
      const p=new Path2D(d);
      if(fill){g.fillStyle=fill;g.fill(p)}
      if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke(p)}
    }
    ellipse(g,0,352,188,19,'#010c1960');
    path(body,grad(0,-180,0,340,cream,cream,tea,syrup),metal,6);
    g.save();g.clip(new Path2D(body));
    // Ribbons of brown sugar run from the rim into the milk.
    for(let j=0;j<10;j++){
      const x=j*48-217,l=50+135*(.5+.5*Math.sin(23*j+3*k));
      path('M'+x+' -170 q26 '+l+' 5 '+(l+105)+' q25 -24 21 -100 t18 -125Z',tea+'50');
    }
    path('M-210 180 Q-100 128 -45 198 T219 128 V380 H-210Z',syrup+'99');
    path('M-220 224 Q-150 167 -31 218 T220 157 V380 H-220Z',syrup);
    // Bevelled ice beneath the seal.
    for(let j=0;j<6;j++){
      g.save();g.translate(-170+j*67,-115+(j%2)*31);g.rotate(.38*Math.sin(j*8+k));
      path('M-36 -28 L15 -36 38 -19 32 26 -22 35 -40 12Z',grad(0,-30,0,35,'#ffffffa0','#fff7df15'),light+'8c',3);
      path('M-34 -23 L-14 -12 33 -17 M-14 -12 L-20 30',null,'#ffffff70',3);g.restore();
    }
    g.restore();
    g=glass;
    g.save();g.clip(new Path2D(body));
    path(body,grad(-211,0,211,0,'#140818aa','#fffcee30','#fffaf00c','#ffffff00','#210c1740','#180c175c','#fffef362'));
    path('M-194 -139 Q-178 96 -144 300 Q-167 53 -165 -135Z','#ffffff72');
    path('M195 -132 Q181 99 143 308 Q161 131 176 -129Z','#fff7e59c');
    for(let j=0;j<60;j++){
      const x=Math.sin(j*71.93+k)*190,y=-116+((j*173)%395);
      ellipse(g,x,y,1.4+j%4,1.9+j%4,'#fffdeb69');
    }
    g.restore();
    path(body,null,metal,6);
    path('M-171 305 C-111 349 111 349 171 305',null,light+'ba',4);
    // A small cloisonné landscape on the front of each cup.
    ellipse(g,0,25,101,101,metal);ellipse(g,0,25,94,94,'#102d39');
    ellipse(g,0,25,87,87,mid);ellipse(g,0,25,84,84,'#122935');
    g.save();g.clip(new Path2D('M-83 25a83 83 0 1 0 166 0a83 83 0 1 0 -166 0'));
    ellipse(g,29,-9,21,21,light);
    path('M-94 44 L-52 2 -36 15 -9 -24 44 31 65 10 95 38 V126 H-94Z',dark,mid,4);
    path('M-93 26 L-60 48 -16 9 49 53 91 33 V120 H-93Z','#153544',light,4);
    for(let j=0;j<6;j++)path('M-90 '+(45+j*12)+' q45 18 90 0 t90 0',null,mid,3);
    g.restore();
    // Rolled metallic rim and a broad, hollow straw.
    path('M-233 -205 L-230 -163 C-202 -116 202 -116 230 -163 L233 -205Z',metal,light,3);
    ellipse(g,0,-205,234,42,metal);ellipse(g,0,-205,223,34,light);
    ellipse(g,0,-204,215,29,grad(0,-235,0,-175,mid,cream,light));
    g.save();g.translate(33,-207);g.rotate([.29,.18,.31][k]);
    ellipse(g,0,0,43,11,dark);
    path('M-36 0 L-36 -209 H36 V0 Q0 13 -36 0Z',grad(-36,0,36,0,dark,mid,light,mid,dark),light,2);
    ellipse(g,0,-209,37,10,light);ellipse(g,0,-209,30,7,'#251921');g.restore();
    path('M-220 -171 C-142 -133 142 -133 220 -171',null,light,4);
    const pearl=plate();
    const shine=pearl.createRadialGradient(-10,-13,1,0,0,31);
    [light,'#734b45','#301d29','#150f20','#080815'].forEach((c,i)=>shine.addColorStop([0,.11,.34,.72,1][i],c));
    ellipse(pearl,0,0,30,30,shine);ellipse(pearl,-10,-13,6,4,'#fff9e6ba');
    return {back:base.canvas,front:glass.canvas,pearl:pearl.canvas};
  }
  return (g,k,d,time)=>{
    const {back,front,pearl}=cache[k]||(cache[k]=build(k));
    const cup=cache[k];
    if(cup.still&&(d.age<0||d.age>1.05)){
      g.drawImage(cup.still,-270,-450);
      return;
    }
    const output=g;
    if(!cup.still&&(d.age<0||d.age>1.05)){
      cup.still=document.createElement('canvas');
      cup.still.width=540;cup.still.height=864;
      g=cup.still.getContext('2d',{willReadFrequently:true});g.translate(270,450);
    }
    g.drawImage(back,-270,-450);
    for(let row=0;row<3;row++){
      const count=row===1?5:6;
      for(let j=0;j<count;j++){
        const s=j*37+row*17+k;
        const age=d.age-(s%7)*.023;
        const lift=age>0&&age<.88?Math.abs(Math.sin(age*7.14))*(1-age/.88)**2:0;
        const x=(j-(count-1)*.5)*53+6*Math.sin(s)+lift*12*Math.cos(s);
        const y=190+row*55+6*Math.cos(s)-x*x*.00064-lift*(105+48*Math.sin(s));
        g.drawImage(pearl,238,418,64,64,x-32,y-32,64,64);
      }
    }
    g.drawImage(front,-270,-450);
    if(output!==g)output.drawImage(cup.still,-270,-450);
  };
})();
