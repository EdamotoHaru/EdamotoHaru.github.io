(() => {
'use strict';
const accents=['#da922b','#79917e','#7c8fa7','#bf7657','#9f8195','#928a5e','#668e98','#696a64'];
const ink=n=>accents[n-1]||accents[0];
const clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
const wrap=(n,m)=>m?(n%m+m)%m:0;
const pad=n=>(''+n).padStart(2,'0');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
// 每个档案盒由顶面、书脊、侧面组成，三面共享同一组投影参数。
const D=350, W=31, step=55, depth=356, slope=.482, tilt=.154, pitch=step*(slope+tilt);
// 深色玻璃以青蓝色反射环境光，保留每个板块原色的差别。
function edgeTint(dark,cover){
  return dark?(['#86f3da','#79dec2','#9ecaff','#ffbd98','#dbb7ff','#ddd591','#83e6f3','#d2dadc'][cover-1]||'#86f3da'):ink(cover);
}
function tile(dark,pixel,b,number,variant=0) {
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d'),focus=!!b,base=174;
  canvas.width=Math.ceil(388*pixel);canvas.height=Math.ceil(500*pixel);
  ctx.scale(pixel,pixel);ctx.translate(2,base);
  const gradient=(x1,y1,x2,y2,...palette)=>{
    const g=ctx.createLinearGradient(x1,y1,x2,y2);
    palette.forEach((c,i)=>g.addColorStop(i/(palette.length-1),c));return g;
  };
  function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
  function circle(x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()}
  function arc(x,y,r,from,to,width,color){
    ctx.beginPath();ctx.arc(x,y,r,from,to);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
  }
  const tau=Math.PI*2;
  const bright=dark?(focus?'#d5fffa':'#96b0b8'):'#fffefb';
  const accent=edgeTint(dark,b?.cover);
  const seam=dark?'#01071387':'#635a5052';
  const etch=dark?'#c2faf7':'#605338';
  const inkText=dark?'#f1fffb':'#24281e';
  const gasket=dark?'#020b13a8':'#4b39295c';
  function screw(x,y,r){
    circle(x,y+.85,r+.95,dark?'#9cd7dc94':'#fffef6de');
    circle(x,y,r+.25,gasket);
    circle(x,y,r-.6,dark?gradient(x-r,y-r,x+r,y+r,'#badde2','#3b5c6c','#86a9b5'):gradient(x-r,y-r,x+r,y+r,'#fcfaf0','#80756a','#ece9db'));
    ctx.save();ctx.translate(x,y);ctx.rotate(-.64);
    rect(-r*.52,-.15,r*1.04,1.12,'#ffffffbc');rect(-r*.52,-1,r*1.04,1,'#112023c9');
    ctx.restore();
  }
  // 一枚微缩印刷标签。宽度固定，长标题只在实体封套上缩写。
  function label(){
    ctx.save();ctx.translate(21,26);
    rect(-3,-3,152,69,bright+'8c');
    rect(0,0,146,63,dark?'#10222b':'#faf9f3');
    rect(0,0,146,16,inkText);
    rect(2,2,3,12,accent);
    ctx.fillStyle=dark?'#102029':'#fff';
    ctx.font='bold 10px Arial';ctx.fillText('E H   /   '+String(number).padStart(3,'0'),10,12);
    for(let i=0;i<19;i++)rect(93+i*2.58,3,((i*7+number)%4+1)*.44,9,dark?'#182b37':'#f2f0eb');
    const chars=Array.from(b.name);
    ctx.fillStyle=inkText;ctx.font='bold 19px "Helvetica Neue","PingFang SC",sans-serif';
    ctx.fillText(chars.length>7?chars.slice(0,6).join('')+'…':b.name,6,40,133);
    rect(5,46,136,.85,inkText+'85');
    ctx.font='bold 9px Arial';ctx.fillText((b.subtitle||'ARCHIVE').slice(0,19),6,57,112);
    rect(129,51,11,6,accent);
    ctx.restore();
  }
  // 两只互为切线的光学环。内沿、磨砂玻璃和镀膜分别受光。
  function dial(){
    function lens(x,y,r,n){
      ctx.save();ctx.translate(x,y);ctx.scale(r/50,r/50);
      const rim=gradient(-45,-48,44,48,etch+'45',bright+'d0',etch+'a4',bright+'bd',etch+'81',bright+'ad');
      const band=gradient(-27,37,31,-45,accent+'92',etch+'82',bright+'e1',etch+'95',accent+'cc');
      arc(-2,6,41,0,tau,20,gasket);
      arc(0,0,50,0,tau,1,bright);arc(0,0,41,0,tau,17,rim);
      arc(0,0,37,0,tau,7,band);arc(0,0,47,0,tau,1.2,bright);
      arc(0,0,31,0,tau,3,etch+'5f');
      arc(0,0,33,.48,2.8,4,accent);
      arc(0,0,36,3.5,5.5,2.5,inkText+'a5');
      arc(0,0,54,.11,5.4,.85,etch+'af');
      arc(0,0,51,3.09,4.22,3.4,bright);
      for(let a=0;a<n;a++){
        ctx.save();ctx.rotate(tau*a/n);
        rect(42,-.5,a%5?2:5.8,a%5?.7:1.2,etch+(a%5?'6b':'e2'));
        ctx.restore();
      }
      rect(-6,-.45,12,.9,etch+'96');rect(-.45,-6,.9,12,etch+'96');
      ctx.restore();
    }
    ctx.save();
    ctx.beginPath();ctx.moveTo(135,162);ctx.lineTo(309,49);ctx.strokeStyle=etch+'66';ctx.lineWidth=.9;ctx.stroke();
    lens(206,119,55,80);lens(288,65,32,50);
    for(let i=0;i<6;i++)rect(286,119+i*4,i===0?37:26-i*2,.94,etch+'9c');
    rect(286,108,7,7,accent);rect(296,108,27,7,bright+'a5');
    ctx.restore();
  }
  // 相邻薄片共用光源，细小的顶部色标打破连续重复。
  ctx.save();ctx.transform(1,tilt,0,1,0,0);
  const edge=dark?gradient(0,0,12,208,'#779ea5','#2d545e','#102f3b','#08131f'):
    gradient(0,0,8,224,'#fffefc','#f5f2ed','#f8edda','#aa9070');
  rect(0,0,W,314,focus?edge:dark?gradient(0,0,4,150,'#6d8088','#293d46','#0f1d26'):
    gradient(0,0,10,170,'#fffcf8','#f0ece4','#cbc4b8','#9b9183'));
  rect(0,0,W,310,gradient(0,0,W,0,'#ffffff83','#ffffff06','#56463912','#ffffff1e','#473e373b'));
  rect(0,0,1.25,310,bright);rect(3,2,.65,310,seam);
  rect(W-3.4,2,.85,310,'#ffffffb5');rect(W-1,0,1,310,seam);
  rect(0,0,W,1.2,bright);
  if(focus){
    rect(0,1,W,10,accent);rect(3,18,W-6,24,inkText);
    ctx.fillStyle=dark?'#122a32':'#fffefc';ctx.textAlign='center';
    ctx.font='bold 15px Arial';ctx.fillText(pad(number),W/2,35,21);
    for(let i=0;i<18;i++)rect(6,51+i*2.4,i%3?13:18,i%3?.86:1.45,etch+'9c');
    screw(W/2,130,3.3);
    rect(5,159,20,60,gradient(0,159,0,219,accent+'00',accent+'bc',bright));
  }else{
    rect(6,5,19,2,seam);
    if(variant===1)rect(7,11,16,5,bright+'57');
  }
  ctx.restore();
  ctx.save();ctx.transform(1,-slope,0,1,W,W*tilt);
  const body=focus?(dark?gradient(0,0,20,226,'#8eafb7','#2f5362','#254352','#12303a','#24505b','#070f19'):
    gradient(0,0,15,242,'#faf9f4','#fffcf8','#ece9e4','#f6f2ec','#f0e5d4','#ab957a')):
    (dark?gradient(0,0,0,65,'#354d58','#162837','#061622','#111922'):
    gradient(0,0,0,78,'#ede8df','#c7bbae','#958674','#a3978b'));
  rect(0,0,D,314,body);
  rect(0,0,D,21,gradient(0,0,0,21,'#ffffff83','#fff9ee04','#3d342a18','#51494000'));
  rect(0,0,D,1.3,bright);rect(0,1,1.5,260,'#ffffffad');
  rect(D-2,1,1,260,'#ffffffaf');rect(D-1,1,1,260,seam);
  rect(0,0,28,300,gradient(0,0,28,0,'#4c413226','#ffffff03'));
  if(focus){
    // 印刷内框、灰色对位点和两段不连续的金属包边。
    rect(6,7,D-12,1,bright);rect(6,7,1.6,226,bright);
    rect(D-8,8,1,220,bright+'be');rect(15,12,38,5,accent);
    rect(56,12,11,5,etch+'83');rect(164,12,151,1,etch+'52');
    for(let i=0;i<13;i++)rect(23+i*9,102,1.4,1.4,etch+'9b');
    dial();label();
    rect(0,0,D,314,gradient(59,123,263,40,accent+'17','#ffffff08','#ffffff50','#ffffff04',accent+'12'));
    rect(0,166,D,148,gradient(0,166,0,236,'#1d151000','#261e191e','#16141262'));
    rect(23,129,6,6,inkText);rect(32,131,68,1,etch+'7f');
    rect(23,141,44,2,accent);
    screw(D-14,14,4.1);screw(14,172,3.3);
  }else if(variant===2)rect(28,5,44,1.5,bright+'ba');
  ctx.restore();
  ctx.save();ctx.transform(1,-slope,1,tilt,0,0);
  rect(0,0,D,W,dark?gradient(0,0,0,W,'#728994','#364958','#223541','#304654','#152637'):
    gradient(0,0,0,W,'#fffefa','#e5e1da','#f0ece6','#e4ddd5','#fffef8'));
  rect(0,0,D,W,gradient(0,0,D,W,'#ffffff3a','#fffbfc5b','#ffffff15','#5648340b','#fff9ee54','#5545310a'));
  if(focus){
    rect(0,0,D,W,gradient(0,0,D,W,accent+'b1',bright+'96',accent+'55',bright+'80',accent+'c6'));
    rect(0,0,25,W,accent);rect(25,0,2,W,bright);
    rect(32,8,D-48,11,gasket);
    rect(33,9,D-50,8,gradient(33,8,D-18,16,accent,bright,accent,bright,accent));
    for(let j=0;j<39;j++)rect(36+j*7,20,1,j%5?3:6,etch+'b6');
    rect(27,W-4,D-29,2,accent);
  }else{
    rect(0,0,D,W,['#35281e00','#fffbf422','#241a120d','#c9e2ff0b'][variant]);
    const mark=[38,62,105,175][variant];
    rect(mark,5,27,4,seam);rect(mark+1,5,25,2,bright+'ad');
    rect(0,0,22,W,gradient(0,0,22,0,bright+'98',bright+'16'));
    if(variant%2)for(let a=0;a<4;a++)rect(mark+32+a*3,5,1.25,5,seam);
  }
  rect(1,0,D-1,1.25,bright);rect(1,W-1,D-1,1.1,bright);
  rect(1,3,D-2,.82,seam);rect(1,4,D-2,.94,'#ffffff8f');
  rect(0,0,1.35,W,bright);rect(D-1.2,0,1.2,W,bright);
  rect(9,W-3,13,3,dark?'#161b24':'#a59b90');
  ctx.restore();
  return canvas;
}
function mount(canvas,boards,selected,dark,change,open,onPose,intro=false) {
  const c=canvas.getContext('2d',{alpha:false});
  const count=boards.length;
  let cells=[],active,originX,originY,width,height,scale,dpr,normal,focus,frame,last=0,touch,anchor=selected,light;
  let beamX,beamY,shine=D*.57,aimShine=shine;
  let startWave=null;
  const covers=new Map();
  function cover(index){
    let image=covers.get(index);
    if(image)covers.delete(index);
    else image=tile(dark,dpr*scale,boards[index],index+1);
    covers.set(index,image);
    if(covers.size>4)covers.delete(covers.keys().next().value);
    return image;
  }
  const coords=(i,j)=>({x:originX+i*step+j*depth,y:originY+i*step*tilt-j*depth*slope});
  function choose(cell,idx,immediate=false){
    if(!cell||!count)return;
    if(active===cell&&idx===selected&&!immediate)return;
    startWave=null;
    if(active){active.gone=performance.now();active.previous=active.image;active.image=null}
    active=cell;selected=idx;
    focus=cover(selected);
    aimShine=shine=D*.57;
    active.image=focus;active.previous=null;
    const time=performance.now();
    for(const a of cells){
      const dx=Math.abs(a.i-cell.i),dy=Math.abs(a.j-cell.j);
      const dist=Math.hypot(dx,dy*4.5);
      const lift=dist===0?clamp(a.y-170-height*.15,145,255):dist<12?74*Math.exp(-.056*dist*dist):0;
      a.aim=lift;
      a.start=time+(lift?Math.min(110,dist*21):0);
      if(immediate||reduced.matches){a.h=lift;a.v=0;a.previous=null}
    }
    change(selected,(cell.x+(D+W)/2)/width);
    // resize 会同步绘制第一帧，静止时不另开渲染循环。
    if(!immediate)schedule();
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    scale=clamp(Math.min(w/1320,h/825),w>h&&h<530?.53:.69,1.65);
    width=w/scale;height=h/scale;
    dpr=Math.min(Math.max(window.devicePixelRatio||1,w<800?1.65:1.25),2,Math.sqrt(5200000/(w*h)));
    if(canvas.width===Math.round(w*dpr)&&canvas.height===Math.round(h*dpr)&&normal)return;
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    originX=width*.5-180;originY=height*.56+93;
    // 从窗边进入的漫射光，越远的档案盒明度越高、边缘越轻。
    c.setTransform(dpr*scale,0,0,dpr*scale,0,0);
    light=c.createLinearGradient(width*.43,0,width*.57,height);
    light.addColorStop(0,dark?'#0b191d89':'#f5f2efb4');
    light.addColorStop(.29,dark?'#101b1e00':'#f4f1ec00');
    light.addColorStop(.62,'#201e1b00');
    light.addColorStop(1,dark?'#07111cbb':'#55493b5b');
    covers.clear();
    normal=Array.from({length:4},(_,v)=>tile(dark,dpr*scale,null,0,v));cells=[];
    for(let j=Math.ceil((width+height/slope)/depth);j>=-Math.ceil((width+height/slope)/depth);j--){
      const from=Math.floor((-originX-j*depth-D-W)/step);
      const to=Math.ceil((width-originX-j*depth)/step);
      for(let i=from;i<=to;i++){
        const {x,y}=coords(i,j);
        if(y < -310 || y>height+390)continue;
        cells.push({i,j,x,y,variant:Math.floor(2+1.99*Math.sin(i*2.931+j*4.121+i*j*.17)),h:0,v:0,aim:0,start:0,offset:Math.sin(i*30.2+j*7.2)*2.3});
      }
    }
    active=null;anchor=selected;beamX=beamY=undefined;
    choose(cells.find(a=>a.i===0&&a.j===0),selected,true);
    if(intro&&count&&!reduced.matches){
      startWave=performance.now();
      for(const a of cells)a.h=0;
    }
    intro=false;
    paint(performance.now());
  }
  // 发生抬升时，投影只落在相邻书脊的顶面，带出彼此之间的高度差。
  function reflect(a,x,y){
    if(!active||a.j!==active.j)return;
    const offset=a.i-active.i;
    if(Math.abs(offset)>4)return;
    c.save();
    c.translate(x,y);
    if(!offset){
      const edge=edgeTint(dark,boards[selected].cover);
      const u=shine+(a.h-a.aim)*.82;
      // 同一束斜光在折边处改变方向，反光不遮住铭牌。
      c.save();c.transform(1,-slope,1,tilt,0,0);
      const beam=c.createLinearGradient(u-72,0,u+72,W*.35);
      for(const [p,v] of [[0,'#ffffff00'],[.32,edge+'33'],[.49,'#ffffffe0'],[.54,'#ffffff79'],[.68,edge+'21'],[1,'#ffffff00']])beam.addColorStop(p,v);
      c.fillStyle=beam;c.fillRect(0,1,D,W-2);c.restore();
      c.transform(1,-slope,0,1,W,W*tilt);
      const veil=c.createLinearGradient(u-43,0,u+36,29);
      veil.addColorStop(0,'#ffffff00');veil.addColorStop(.38,edge+'13');
      veil.addColorStop(.48,'#ffffff2c');veil.addColorStop(.56,'#ffffff0e');veil.addColorStop(1,'#ffffff00');
      c.fillStyle=veil;c.fillRect(0,0,D,188);
    }else{
      c.transform(1,-slope,1,tilt,0,0);
      c.globalAlpha=clamp((active.h-a.h)/110,0,1)*Math.exp(-.56*(Math.abs(offset)-1));
      const reflected=c.createLinearGradient(0,0,0,W);
      if(offset>0){
        reflected.addColorStop(0,dark?'#010810e8':'#38261791');
        reflected.addColorStop(.48,dark?'#09111cb1':'#563f2b73');
        reflected.addColorStop(1,dark?'#0c162264':'#6c514234');
      }else{
        reflected.addColorStop(0,'#ffffff00');
        reflected.addColorStop(1,edgeTint(dark,boards[selected].cover)+'61');
      }
      c.fillStyle=reflected;c.fillRect(0,0,D,W);
    }
    c.restore();
  }
  function paint(time){
    const dt=Math.min(.028,(time-last)/1000||.016);
    last=time;
    const unit=dpr*scale;
    c.setTransform(unit,0,0,unit,0,0);
    c.fillStyle=dark?'#111c1e':'#e8e1d8';c.fillRect(0,0,width,height);
    // 顺着书脊的法线扫过一排，再在选中项停下。输入可以随时接管弹簧。
    const elapsed=startWave===null?0:time-startWave;
    if(startWave!==null&&(reduced.matches||elapsed>=1060)){
      for(const a of cells)a.h=a.aim;
      startWave=null;
    }
    let moving=startWave!==null;
    const still=reduced.matches;
    if(!still&&Math.abs(shine-aimShine)>.45){
      shine+=(aimShine-shine)*(1-Math.exp(-Math.max(0,dt)*17));
      moving=true;
    }else shine=aimShine;
    for(const a of cells){
      if(startWave!==null){
        const u=(elapsed-clamp(245+a.i*13+Math.abs(a.j)*54,0,520))/505;
        const f=clamp(u,0,1);
        a.h=(1-Math.cos(Math.PI*f))*.5*a.aim+Math.sin(Math.PI*f)**2*(a===active?0:58);
      }else if(still){a.h=a.aim;a.v=0;a.previous=null}
      else if(Math.abs(a.aim-a.h)>.08||Math.abs(a.v)>.5){
        moving=true;
        if(time>=a.start){
          // 半隐式弹簧。相邻档案依次收到抬升脉冲，减速、回落后停止渲染。
          const sub=dt/4;
          for(let k=0;k<4;k++){
            a.v+=((a.aim-a.h)*335-a.v*25)*sub;
            a.h+=a.v*sub;
          }
        }
      }else {a.h=a.aim;a.v=0}
      const x=a.x,y=a.y-a.h+a.offset;
      if(y-174>height||y+315<0)continue;
      const draw=img=>c.drawImage(img,x-2,y-174,388,500);
      if(a===active)draw(focus);
      else {
        draw(normal[a.variant]);
        if(a.previous){
          const fade=1-(time-a.gone)/190;
          if(fade>0){c.globalAlpha=Math.min(1,fade);draw(a.previous);c.globalAlpha=1;moving=true}
          else a.previous=null;
        }
      }
      reflect(a,x,y);
    }
    c.fillStyle=light;c.fillRect(0,0,width,height);
    if(active){
      // 高光和暗角共用一个光心，跨列时跟随抬升平滑移动，随波浪一起停下。
      const targetX=active.x+D*.5,targetY=active.y-active.h-27;
      if(moving&&beamX!==undefined){
        const follow=1-Math.exp(-Math.max(0,dt)*15);
        beamX+=(targetX-beamX)*follow;
        beamY+=(targetY-beamY)*follow;
      } else {beamX=targetX;beamY=targetY}
      const x=beamX,y=beamY;
      // 侧光沿架缝透出，远处的档案仍保留低反差的漫反射。
      const glow=c.createRadialGradient(x,y,0,x,y,dark?510:442);
      glow.addColorStop(0,dark?edgeTint(dark,boards[selected].cover)+'14':'#ffefc509');
      glow.addColorStop(1,'#daeaea00');
      c.fillStyle=glow;c.fillRect(0,0,width,height);
      const v=c.createRadialGradient(x,y,148,x,y,Math.max(670,width*.58));
      v.addColorStop(0,dark?'#0c171900':'#eceae600');
      v.addColorStop(.67,dark?'#07131b61':'#f1eeeb38');
      v.addColorStop(1,dark?'#07121bcf':'#f2efebca');
      c.fillStyle=v;c.fillRect(0,0,width,height);
      c.save();
      c.translate(beamX-D*.5+W*.5,beamY+27+active.h*.76);
      c.rotate(-Math.atan(slope));c.scale(1,.28);
      const halo=c.createRadialGradient(0,0,0,0,0,340);
      const tint=dark?'#4edfc4':'#ffae39';
      halo.addColorStop(0,dark?'#cdfffccd':'#fffddeed');
      halo.addColorStop(.17,tint+'8f');halo.addColorStop(.53,tint+'4f');halo.addColorStop(1,tint+'00');
      c.globalCompositeOperation=dark?'screen':'overlay';
      c.globalAlpha=clamp(active.h/175,0,1);
      c.fillStyle=halo;c.fillRect(-340,-340,680,680);
      c.restore();
    }
    if(onPose&&active)onPose(origin());
    if(moving)schedule();
  }
  function schedule(){
    if(!frame)frame=requestAnimationFrame(t=>{frame=0;paint(t)});
  }
  // 用静止平面定位，已抬起的盒子不会反过来推走指针的选择。
  function track(e,precise=false){
    if(!count)return;
    const bounds=canvas.getBoundingClientRect();
    if(!bounds.width||!bounds.height)return;
    const x=(e.clientX-bounds.left)*width/bounds.width,y=(e.clientY-bounds.top)*height/bounds.height;
    // 让鼠标能在抬起的档案盒上停留和点击，穿过可见边缘才切换。
    if(!touch && (y<height*.13 || y>height*.86))return;
    startWave=null;
    if(active && active.h>120){
      const dx=x-active.x,dy=y-active.y-active.offset;
      // 顶面斜向右上延伸。上边界要取玻璃书脊的外沿，不能从封面接缝算起。
      const top=dx<D?-dx*slope:-D*slope+(dx-D)*tilt;
      const seam=dx<W?dx*tilt:W*tilt-(dx-W)*slope;
      const limit=dx<step?4:-pitch*1.2;
      if(dx>=0 && dx<D+W && dy>=top-active.h && dy<seam+limit){
        if(!reduced.matches){
          const next=clamp(dx-W*.65,14,D-12);
          if(Math.abs(aimShine-next)>1.4){aimShine=next;schedule()}
        }
        return;
      }
    }
    const u=(y+74-originY+(x-originX)*slope)/pitch;
    let i=Math.round(u);
    if(active&&Math.abs(u-active.i)<.62)i=active.i;
    const along=x-originX-i*step;
    let j=Math.floor(along/depth);
    // 悬停跨列需越过接缝 8 个视口像素。按下时直接取落点所在的格子。
    if(!precise&&active?.i===i&&j!==active.j){
      const local=along-active.j*depth,margin=8*width/bounds.width;
      if(local>=-margin&&local<=depth+margin)j=active.j;
    }
    let target=cells.find(a=>a.i===i&&a.j===j);
    if(!target)return;
    if(target.x< -D*.74)target=cells.find(a=>a.i===i&&a.j===j+1)||target;
    else if(target.x>width-D*.24)target=cells.find(a=>a.i===i&&a.j===j-1)||target;
    const number=wrap(anchor+target.i+target.j,count);
    choose(target,number);
  }
  canvas.onpointermove=e=>{
    if(e.pointerType==='touch'&&!touch)return;
    if(touch&&Math.hypot(e.clientX-touch.x,e.clientY-touch.y)>8)touch.moved=true;
    track(e);
  };
  canvas.onpointerdown=e=>{
    if(e.button!==0||!count)return;
    const before=active;
    touch={x:e.clientX,y:e.clientY,moved:false};
    track(e,true);
    touch.changed=e.pointerType==='touch' && before!==active;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointerup=e=>{
    const tap=touch;touch=null;
    if(tap&&!tap.moved&&!tap.changed&&count)open(selected);
  };
  canvas.onpointercancel=()=>{touch=null};
  function next(index,delta){
    if(!count)return;
    startWave=null;
    const pos=active.i+(delta||0);
    let next=cells.find(a=>a.i===pos&&a.j===active.j);
    if(!next||next.x<0||next.x+D>width||next.y<324||next.y>height)next=cells.find(a=>a.i===0&&a.j===0);
    anchor=index-next.i-next.j;
    choose(next,index);
  }
  // 将当前实际绘制的斜书脊换算为视口中的中心、长边、法向厚度与倾角。
  function origin(){
    if(!active||!focus)return null;
    const box=canvas.getBoundingClientRect();
    const sx=box.width*dpr*scale/canvas.width,sy=box.height*dpr*scale/canvas.height;
    const kx=388*dpr*scale/focus.width,ky=500*dpr*scale/focus.height;
    const dx=D*kx*sx,dy=-D*slope*ky*sy;
    const length=Math.hypot(dx,dy);
    if(!length)return null;
    const pin=(u,v)=>[box.left+(active.x-2+(2+W+u)*kx)*sx,
      box.top+(active.y-active.h+active.offset-174+(174+W*tilt-u*slope+v)*ky)*sy];
    return {
      x:box.left+(active.x-2+(2+(D+W)/2)*kx)*sx,
      y:box.top+(active.y-active.h+active.offset-174+(174+(W*tilt-D*slope)/2)*ky)*sy,
      width:length,exposure:clamp((active.h-90)/Math.max(50,active.aim-92),0,1),
      // 反光、开档和指示线共用真实的三面投影。指示线扣在封套上而非包围框角上。
      pins:[pin(14,26),pin(336,14),pin(26,132),pin(182,86),pin(336,90),pin(14,85)],
      height:Math.abs(dx*W*tilt*ky*sy-dy*W*kx*sx)/length,
      angle:Math.atan2(dy,dx)*180/Math.PI
    };
  }
  const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
  return {next,origin,stop(){observer.disconnect();cancelAnimationFrame(frame)}};
}
window.Art={ink,edgeTint,mount};
})();
