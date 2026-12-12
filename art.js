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
  function label(){
    // 玻璃下的铭牌。暗边和高光错开一个单位，立体感来自材料厚度。
    rect(23,19,166,77,gasket);
    rect(23,20,165,75,dark?gradient(23,20,188,95,'#0c212a','#19353d','#09202a'):gradient(23,20,188,95,'#fffcf1','#fffef9','#f4ead5'));
    rect(24,20,164,1,bright);rect(24,21,1,73,bright+'ac');
    rect(24,93,164,1,etch+'78');rect(187,21,1,72,etch+'66');
    rect(24,20,4,75,accent);rect(30,20,1,75,accent+'79');
    rect(37,30,4,4,accent);
    rect(46,31,51,1,etch+'73');
    for(let i=0;i<16;i++)rect(131+i*2.85,28,((i*7+number)%4+1)*.48,7,etch+'c5');
    const chars=Array.from(b.name);
    ctx.fillStyle=inkText;ctx.font='bold 21px "Avenir Next",sans-serif';
    ctx.fillText(chars.length>8?chars.slice(0,7).join('')+'…':b.name,37,60,140);
    rect(37,68,139,.9,etch+'a4');
    ctx.font='bold 10px Arial';ctx.fillText('NO.'+pad(number),37,84);
    ctx.textAlign='right';ctx.fillText((b.subtitle||'ARCHIVE').slice(0,18),176,84,93);
    // 标签下方露出两枚导向点和一段电镀色轨。
    rect(23,104,94,2,accent+'c8');rect(119,104,66,2,etch+'6f');
    rect(23,109,162,.75,bright+'bf');
  }
  function dial(){
    const x=249,y=66,r=43;
    // 细刻度与中心章使用阅读页圆盘的同一组几何元素。
    const foil=gradient(x-r,y-r,x+r,y+r,etch+'8b',bright,accent,bright,etch+'bf');
    const shade=ctx.createRadialGradient(x-16,y-16,2,x,y,47);
    shade.addColorStop(0,bright+'62');shade.addColorStop(.84,accent+'1b');shade.addColorStop(1,gasket);
    circle(x,y,r+2,shade);
    arc(x,y,r+3,0,tau,1,etch+'92');
    arc(x,y,r,0,tau,3.6,foil);
    arc(x,y,r-4,0,tau,1,etch+'b5');
    for(let a=0;a<48;a++){
      ctx.save();ctx.translate(x,y);ctx.rotate(tau*a/48);
      rect(33,-.5,a%4?2.2:5.6,a%4?.65:1.4,etch+(a%4?'9c':'d6'));
      ctx.restore();
    }
    arc(x,y,30,.14,2.37,2.3,accent);
    arc(x,y,30,Math.PI,4.37,1.7,etch+'bc');
    arc(x,y,23,0,tau,.8,etch+'92');
    for(let a=0;a<8;a++){
      const t=a*tau/8;
      arc(x+9*Math.cos(t),y+9*Math.sin(t),14,0,tau,.78,etch+'87');
    }
    circle(x,y,5,etch);circle(x,y,3.6,accent);circle(x-1,y-1,1.25,bright);
    arc(313,38,13,0,tau,2.5,foil);arc(313,38,10,0,tau,1,etch+'ad');
    circle(313,38,3.7,accent);
    for(let i=0;i<4;i++)rect(303,67+i*5,19-i*3,.9,etch+'75');
  }
  ctx.save();ctx.transform(1,tilt,0,1,0,0);
  rect(0,0,W,314,focus?(dark?gradient(0,0,0,164,'#7dbec0','#30515a','#102733','#09151e'):
    gradient(0,0,12,181,'#fffef6','#fae9be','#d9bb86','#786f5e')):dark?
    gradient(0,0,4,140,'#405366','#1b2b35','#091620'):gradient(0,0,17,152,'#faf8f1','#d4cfc6','#b6aea3','#8a8277'));
  rect(0,0,W,310,gradient(0,0,W,0,'#ffffff56','#ffffff05','#5345360a','#ffffff13','#433a2b48'));
  rect(0,0,1.25,310,bright+'c8');rect(3,2,.65,310,seam);
  rect(W-3.4,2,.85,310,'#ffffff75');rect(W-1.2,0,1.2,310,seam);
  rect(0,0,W,1.2,bright);
  if(focus){
    rect(0,1,W,7,accent);
    rect(5,14,21,26,dark?'#102531d9':'#fffdf6c9');
    ctx.fillStyle=inkText;ctx.textAlign='center';ctx.font='bold 15px Arial';ctx.fillText(pad(number),W/2,32,20);
    rect(6,44,19,1,etch+'ae');
    for(let i=0;i<13;i++)rect(7,52+i*3.1,i%3?12:17,i%3?.86:1.7,etch+'bc');
    screw(W/2,108,4.7);
  }else{
    rect(6,5,19,2,seam);
    if(variant===1)rect(7,11,16,5,bright+'57');
  }
  ctx.restore();
  // 侧面是压在透明外壳下面的色片，最下方受相邻书脊遮蔽。
  ctx.save();ctx.transform(1,-slope,0,1,W,W*tilt);
  const body=focus?(dark?gradient(0,0,12,168,'#679b9e','#264f5c','#163944','#152d41','#07131e'):
    gradient(0,0,6,168,'#fffbec','#f8e2ac','#eacf96','#c9ad7a','#827051')):
    (dark?gradient(0,0,0,65,'#374b58','#162837','#09111b','#111922'):
    gradient(0,0,0,61,'#ded7cc','#c0b7aa','#9d9386','#a69d90'));
  rect(0,0,D,314,body);
  rect(0,0,D,32,gradient(0,0,0,32,'#ffffff49','#fff9ee04','#3d342a24','#4a41360b','#51494000'));
  rect(0,0,D,1.1,bright);rect(0,1,1,260,'#ffffff74');
  rect(D-2,1,1,260,'#ffffff69');rect(D-1,1,1,260,seam);
  rect(0,0,48,300,gradient(0,0,48,0,'#281f1b4a','#ffffff03'));
  rect(9,0,18,14,gasket);rect(10,0,15,12,dark?'#526b74':'#f1f0e9c9');
  rect(10,12,15,.8,bright+'e3');
  rect(33,5,D-60,.85,bright+'cb');rect(33,6,D-60,.68,seam);
  if(focus){
    rect(0,0,D,314,gradient(0,0,D,48,accent+'4c',accent+'0b',bright+'24',accent+'47'));
    rect(34,5,46,3,accent);rect(83,5,10,3,accent+'ad');
    label();dial();
    rect(0,0,D,314,gradient(44,100,277,13,'#ffffff00','#ffffff05','#ffffff37','#ffffff05','#ffffff00'));
    rect(0,110,D,204,gradient(0,110,0,193,'#1d151000','#261e192f','#1614127c'));
  }else if(variant===2){
    rect(58,6,33,2,bright+'72');rect(94,6,6,2,bright+'b0');
  }
  screw(D-13,10,focus?5.4:4.2);
  ctx.restore();
  // 顶盖有压边、导轨和一小段透光的索引条。
  ctx.save();ctx.transform(1,-slope,1,tilt,0,0);
  rect(0,0,D,W,dark?gradient(0,0,0,W,'#778b94','#364858','#1a2e3c','#3e5563','#243846'):
    gradient(0,0,0,W,'#fffef9','#eeeae2','#fcfbf5','#d9d5ce','#fdfcf8'));
  rect(0,0,D,W,gradient(0,0,D,W,'#ffffff0a','#fffdf970','#fffbfa12','#503e3113','#fffdf353','#5b51440c'));
  if(focus){
    rect(0,0,D,W,gradient(0,0,D,W,accent+'ad',bright+'60',accent+'a4',bright+'60',accent+'bd'));
    rect(0,0,25,W,accent);rect(25,0,2,W,bright);
    rect(32,8,D-48,11,gasket);
    rect(33,9,D-50,8,gradient(33,8,D-18,16,accent,bright,accent,bright,accent));
    for(let j=0;j<39;j++)rect(36+j*7,20,1,j%5?3:6,etch+'be');
    rect(26,W-4,D-28,2.2,accent);
  }else{
    rect(0,0,D,W,['#35281e00','#fffbf416','#241a1211','#c9e2ff0b'][variant]);
    const mark=[35,62,107,182][variant];
    rect(mark,5,31,5,seam);rect(mark+1,5,28,3,bright+'bb');
    if(variant%2)for(let a=0;a<4;a++)rect(mark+34+a*3,5,1.25,5,seam);
  }
  rect(1,0,D-1,1.25,bright);rect(1,W-1,D-1,1.1,bright);
  rect(1,3,D-2,.82,seam);rect(1,4,D-2,.94,'#ffffff8f');
  rect(1,W-4,D-2,.88,seam);
  rect(0,0,1.35,W,bright);rect(D-1.2,0,1.2,W,bright);
  rect(10,W-3,15,3,dark?'#161b24':'#a59b90');
  ctx.restore();
  return canvas;
}
function mount(canvas,boards,selected,dark,change,open) {
  const c=canvas.getContext('2d',{alpha:false});
  const count=boards.length;
  let cells=[],active,originX,originY,width,height,scale,dpr,normal,focus,frame,last=0,touch,anchor=selected,light;
  let beamX,beamY,shine=D*.57,aimShine=shine;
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
    if(active){active.gone=performance.now();active.previous=active.image;active.image=null}
    active=cell;selected=idx;
    focus=cover(selected);
    aimShine=shine=D*.57;
    active.image=focus;active.previous=null;
    const time=performance.now();
    for(const a of cells){
      const dx=Math.abs(a.i-cell.i),dy=Math.abs(a.j-cell.j);
      const dist=Math.hypot(dx,dy*4.5);
      const lift=dist===0?196:dist<10?82*Math.exp(-.078*dist*dist):0;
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
    scale=clamp(Math.min(w/1320,h/825),.69,1.65);
    width=w/scale;height=h/scale;
    dpr=Math.min(Math.max(window.devicePixelRatio||1,w<800?1.6:1),2,Math.sqrt(5200000/(w*h)));
    if(canvas.width===Math.round(w*dpr)&&canvas.height===Math.round(h*dpr)&&normal)return;
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    originX=width*.5-180;originY=height*.56+93;
    // 从窗边进入的漫射光，越远的档案盒明度越高、边缘越轻。
    c.setTransform(dpr*scale,0,0,dpr*scale,0,0);
    light=c.createLinearGradient(width*.65,0,width*.35,height);
    light.addColorStop(0,dark?'#101b1eb0':'#f4f1ecbb');
    light.addColorStop(.42,dark?'#101b1e00':'#f4f1ec00');
    light.addColorStop(.62,'#201e1b00');
    light.addColorStop(1,dark?'#040c10aa':'#43393140');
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
      const u=shine+(a.h-196)*.82;
      // 同一束斜光在折边处改变方向，反光不遮住铭牌。
      c.save();c.transform(1,-slope,1,tilt,0,0);
      const beam=c.createLinearGradient(u-72,0,u+72,W*.35);
      for(const [p,v] of [[0,'#ffffff00'],[.32,edge+'33'],[.49,'#ffffffe0'],[.54,'#ffffff79'],[.68,edge+'21'],[1,'#ffffff00']])beam.addColorStop(p,v);
      c.fillStyle=beam;c.fillRect(0,1,D,W-2);c.restore();
      c.transform(1,-slope,0,1,W,W*tilt);
      const veil=c.createLinearGradient(u-43,0,u+36,29);
      veil.addColorStop(0,'#ffffff00');veil.addColorStop(.38,edge+'13');
      veil.addColorStop(.48,'#ffffff2c');veil.addColorStop(.56,'#ffffff0e');veil.addColorStop(1,'#ffffff00');
      c.fillStyle=veil;c.fillRect(0,0,D,116);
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
    let moving=false;
    const still=reduced.matches;
    if(!still&&Math.abs(shine-aimShine)>.45){
      shine+=(aimShine-shine)*(1-Math.exp(-Math.max(0,dt)*17));
      moving=true;
    }else shine=aimShine;
    for(const a of cells){
      if(still){a.h=a.aim;a.v=0;a.previous=null}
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
      const glow=c.createRadialGradient(x,y,0,x,y,dark?480:400);
      glow.addColorStop(0,dark?edgeTint(dark,boards[selected].cover)+'17':'#ffbd500c');
      glow.addColorStop(1,'#daeaea00');
      c.fillStyle=glow;c.fillRect(0,0,width,height);
      if(dark){
        const v=c.createRadialGradient(x,y,115,x,y,620);
        v.addColorStop(0,'#0c171900');v.addColorStop(1,'#08131ebb');c.fillStyle=v;c.fillRect(0,0,width,height);
      }
    }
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
    return {
      x:box.left+(active.x-2+(2+(D+W)/2)*kx)*sx,
      y:box.top+(active.y-active.h+active.offset-174+(174+(W*tilt-D*slope)/2)*ky)*sy,
      width:length,exposure:clamp((active.h-124)/68,0,1),
      height:Math.abs(dx*W*tilt*ky*sy-dy*W*kx*sx)/length,
      angle:Math.atan2(dy,dx)*180/Math.PI
    };
  }
  const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
  return {next,origin,stop(){observer.disconnect();cancelAnimationFrame(frame)}};
}
window.Art={ink,edgeTint,mount};
})();
