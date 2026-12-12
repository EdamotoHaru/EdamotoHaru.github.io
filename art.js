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
function tile(dark,pixel,b,number) {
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
  const lit=focus||!dark;
  const bright=lit?'#fffefb':'#93a3a5';
  const accent=ink(b?.cover);
  // 玻璃内侧的一道反光与外缘错开，半透明端面仍保留盒体厚度。
  const seam=lit?'#766f673f':'#030c126e';
  function screw(x,y,r){
    const d=gradient(x-r,y-r,x+r,y+r,'#756e64','#c6c5be','#fffef5','#b5b1a8');
    circle(x,y+.7,r+1,lit?'#fffdf5aa':'#8a96976e');
    circle(x,y,r,d);
    circle(x,y,r*.76,gradient(x-r,y-r,x+r,y+r,'#494d4e','#888a87','#c4c2ba','#676862'));
    ctx.save();ctx.translate(x,y);ctx.rotate(.55);
    rect(-r*.46,-.2,r*.92,1,'#ffffffb8');rect(-r*.46,-.9,r*.92,1,'#434746');
    ctx.restore();
  }
  ctx.save();ctx.transform(1,tilt,0,1,0,0);
  rect(0,0,W,314,focus?gradient(0,0,23,230,'#fffef8','#f8ebce','#dfc59f','#a19685'):dark?
    gradient(0,0,4,136,'#526063','#2d383d','#172326'):gradient(0,0,17,152,'#f3f0eb','#dddad5','#c6c2bb','#9d9891'));
  rect(0,0,W,310,gradient(0,0,W,0,'#ffffff56','#ffffff05','#5345360a','#ffffff13','#6a5d4c38'));
  rect(0,0,1.25,310,lit?'#ffffffbc':'#ffffff21');
  rect(3,2,.65,310,seam);
  rect(W-3.4,2,.85,310,'#ffffff75');rect(W-1.2,0,1.2,310,seam);
  rect(0,0,W,1.2,bright);
  if(focus){
    rect(0,1,W,6,accent);
    ctx.fillStyle='#38352c';ctx.textAlign='center';ctx.font='bold 15px Arial';ctx.fillText(pad(number),W/2,32,27);
    rect(7,42,17,.8,'#493b2b99');
    for(let i=0;i<12;i++)rect(7,51+i*3,17,i%3===0?2:.7,'#655138a0');
  }
  ctx.restore();
  // 侧面夹层、凹槽和沉头螺钉。
  ctx.save();ctx.transform(1,-slope,0,1,W,W*tilt);
  rect(0,0,D,314,focus?gradient(0,0,8,215,'#fff8e8','#f0dfc3','#e1c49d','#958571'):dark?
    gradient(0,0,0,72,'#425053','#263134','#0c1518','#101b1e'):
    gradient(0,0,0,78,'#d5d1cb','#bbb7b1','#b2aca4','#aaa399'));
  // 接缝的窄亮边与内层烟灰色投影，在凸起时显出层次。
  rect(0,0,D,32,gradient(0,0,0,32,'#ffffff32','#fff9ee04','#3d342a24','#4a41360b','#51494000'));
  rect(0,0,D,1.1,bright);rect(0,1,1,260,'#ffffff74');
  rect(D-2,1,1,260,'#ffffff69');rect(D-1,1,1,260,seam);
  rect(0,0,55,300,gradient(0,0,55,0,'#4a423937','#ffffff03'));
  rect(11,0,17,16,'#382f273d');rect(11.5,0,15,14,lit?'#f9f7f2ae':'#455258');
  rect(12,13.3,15,.8,'#ffffffd0');
  rect(37,5,D-65,.8,'#ffffff74');rect(37,6,D-65,.6,'#5c534427');
  screw(D-15,11,focus?6:4.8);
  if(focus){
    rect(0,0,D,120,gradient(0,0,D,48,accent+'36',accent+'0b','#fff9e653',accent+'23'));
    rect(0,114,D,44,gradient(0,114,0,158,'#46392800','#4e39252f','#30281772'));
    rect(36,5,24,5,accent);
    rect(34,22,151,63,'#46351e25');rect(33,21,150,62,'#fffdf5');
    ctx.fillStyle='#232621';ctx.font='bold 18px "Avenir Next",sans-serif';
    ctx.fillText(Array.from(b.name).length>8?Array.from(b.name).slice(0,7).join('')+'…':b.name,43,47,126);
    rect(43,54,127,1,'#a29d8b');
    ctx.font='bold 10px Arial';ctx.fillText('NO.'+pad(number),43,72);
    ctx.textAlign='right';ctx.fillText((b.subtitle||'ARCHIVE').slice(0,18),171,72,80);
    for(let j=0;j<2;j++){
      const x=j?296:235,y=j?42:86,r=j?20:38;
      ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.lineWidth=14;ctx.strokeStyle='#69544245';ctx.stroke();
      const bead=ctx.createRadialGradient(x-1,y-1,r-6,x-1,y-1,r+6);
      ['#8e806ca8','#fffef5dd','#fffdf9a5','#ad9b8068'].forEach((color,i)=>bead.addColorStop(i/3,color));
      ctx.beginPath();ctx.arc(x-1,y-1,r,0,Math.PI*2);ctx.lineWidth=12;ctx.strokeStyle=bead;ctx.stroke();
      ctx.beginPath();ctx.arc(x-1,y-1,r-8,.3,j?6.59:3.6);ctx.lineWidth=j?4.2:2.3;ctx.strokeStyle=accent;ctx.stroke();
    }
    rect(0,0,D,114,gradient(118,92,225,58,'#ffffff00','#ffffff10','#ffffff3b','#ffffff05','#ffffff00'));
  }
  ctx.restore();
  ctx.save();ctx.transform(1,-slope,1,tilt,0,0);
  rect(0,0,D,W,focus?gradient(0,0,0,W,'#fffdf9','#fff4d2','#fffbec'):dark?
    gradient(0,0,0,W,'#536064','#3f4d51','#314043','#465057'):
    gradient(0,0,0,W,'#f9f7f2','#eeeae5','#f9f8f5','#e2ded7','#fdfbf7'));
  rect(0,0,D,W,gradient(0,0,D,W,'#ffffff0a','#fffdf97c','#fffbfa12','#503e3113','#fffdf367','#5b514416'));
  rect(1,0,D-1,1.25,bright);rect(1,W-1,D-1,1.1,bright);
  rect(1,3,D-2,.82,seam);rect(1,4,D-2,.94,'#ffffff8f');
  rect(1,W-4,D-2,.88,seam);
  rect(0,0,1.35,W,bright);rect(D-1.2,0,1.2,W,bright);
  rect(11,W-3,16,3,lit?'#b5afa7':'#222528');
  if(focus){
    rect(0,0,23,W,accent);rect(23,0,3,W,'#ffffffba');
    rect(26,0,D-26,W,gradient(26,0,D,0,accent+'63',accent+'19',accent+'3e'));
    rect(26,W-4,D-28,2.2,accent);
    rect(1,1,D-2,1,'#ffffffbd');
    rect(D-32,7,19,3,'#59462f7a');
  }
  ctx.restore();
  return canvas;
}
function mount(canvas,boards,selected,dark,change,open) {
  const c=canvas.getContext('2d',{alpha:false});
  const count=boards.length;
  let cells=[],active,originX,originY,width,height,scale,dpr,normal,focus,frame,last=0,touch,anchor=selected,light;
  let beamX,beamY;
  const coords=(i,j)=>({x:originX+i*step+j*depth,y:originY+i*step*tilt-j*depth*slope});
  function choose(cell,idx,immediate=false){
    if(!cell||!count)return;
    if(active===cell&&idx===selected&&!immediate)return;
    if(active){active.gone=performance.now();active.previous=active.image;active.image=null}
    active=cell;selected=idx;
    focus=tile(dark,dpr*scale,boards[selected],selected+1);
    active.image=focus;active.previous=null;
    const time=performance.now();
    for(const a of cells){
      const dx=Math.abs(a.i-cell.i),dy=Math.abs(a.j-cell.j);
      const dist=Math.hypot(dx,dy*4.5);
      const lift=dist===0?170:dist<10?82*Math.exp(-.078*dist*dist):0;
      a.aim=lift;
      a.start=time+(lift?Math.min(110,dist*21):0);
      if(immediate||reduced.matches){a.h=lift;a.v=0;a.previous=null}
    }
    change(selected);
    // resize 会同步绘制第一帧，静止时不另开渲染循环。
    if(!immediate)schedule();
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    scale=clamp(Math.min(w/1320,h/825),.69,1.65);
    width=w/scale;height=h/scale;
    dpr=Math.min(window.devicePixelRatio||1,2,Math.sqrt(5200000/(w*h)));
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
    normal=tile(dark,dpr*scale);cells=[];
    for(let j=Math.ceil((width+height/slope)/depth);j>=-Math.ceil((width+height/slope)/depth);j--){
      const from=Math.floor((-originX-j*depth-D-W)/step);
      const to=Math.ceil((width-originX-j*depth)/step);
      for(let i=from;i<=to;i++){
        const {x,y}=coords(i,j);
        if(y < -310 || y>height+390)continue;
        cells.push({i,j,x,y,h:0,v:0,aim:0,start:0,offset:Math.sin(i*30.2+j*7.2)*2.3});
      }
    }
    active=null;anchor=selected;beamX=beamY=undefined;
    choose(cells.find(a=>a.i===0&&a.j===0),selected,true);
    paint(performance.now());
  }
  function paint(time){
    const dt=Math.min(.028,(time-last)/1000||.016);
    last=time;
    const unit=dpr*scale;
    c.setTransform(unit,0,0,unit,0,0);
    c.fillStyle=dark?'#111c1e':'#e8e1d8';c.fillRect(0,0,width,height);
    let moving=false;
    const still=reduced.matches;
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
        draw(normal);
        if(a.previous){
          const fade=1-(time-a.gone)/190;
          if(fade>0){c.globalAlpha=Math.min(1,fade);draw(a.previous);c.globalAlpha=1;moving=true}
          else a.previous=null;
        }
      }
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
      glow.addColorStop(0,dark?'#f7b44429':'#ffbd5017');glow.addColorStop(1,'#ecb24300');
      c.fillStyle=glow;c.fillRect(0,0,width,height);
      if(dark){
        const v=c.createRadialGradient(x,y,115,x,y,620);
        v.addColorStop(0,'#0c171900');v.addColorStop(1,'#0c1719cb');c.fillStyle=v;c.fillRect(0,0,width,height);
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
      if(dx>=0 && dx<D+W && dy>=top-active.h && dy<seam+limit)return;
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
      width:length,
      height:Math.abs(dx*W*tilt*ky*sy-dy*W*kx*sx)/length,
      angle:Math.atan2(dy,dx)*180/Math.PI
    };
  }
  const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
  return {next,origin,stop(){observer.disconnect();cancelAnimationFrame(frame)}};
}
window.Art={ink,mount};
})();
