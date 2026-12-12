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
  const bright=lit?'#fffcf5':'#596369';
  const accent=ink(b?.cover);
  ctx.save();ctx.transform(1,tilt,0,1,0,0);
  rect(0,0,W,314,focus?gradient(0,0,23,230,'#fffdf1','#ffe2aa','#dfbe89','#c3aa8c'):dark?
    gradient(0,0,4,136,'#526063','#2d383d','#172326'):gradient(0,0,17,152,'#f7f3ee','#e9e3da','#dfd6cc','#c3b6a5'));
  rect(0,0,1.5,310,lit?'#ffffff88':'#ffffff21');
  rect(W-1.5,0,1.5,310,'#4c3c2418');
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
  rect(0,0,D,314,focus?gradient(0,0,8,215,'#fff8e3','#f6d6a0','#e8c48b','#b6915d'):dark?
    gradient(0,0,0,100,'#343e40','#1e292b','#0c1518','#101b1e'):
    gradient(0,0,0,122,'#efe4d6','#d9cbb9','#c8b49b','#b7a48c'));
  rect(0,0,D,1.3,bright);rect(0,1,1,260,'#ffffff50');
  rect(0,0,55,300,gradient(0,0,55,0,'#916c471b','#ffffff03'));
  rect(11,0,17,18,'#382f272b');rect(11.5,0,15,16,lit?'#fffbf2':'#344144');
  rect(12,16,15,1,'#fff4');
  rect(37,6,D-65,.8,'#ffffff4d');rect(37,8,D-65,.6,'#5c534419');
  circle(D-17,16,8,lit?'#ffffffce':'#9e8b67');circle(D-17,16,6.2,gradient(D-22,10,D-12,23,'#736d62','#c9c6bb','#968e81'));
  circle(D-17,16,4.9,lit?'#e5dfce':'#232c2d');rect(D-20,15.5,6,1,'#837861');
  if(focus){
    rect(36,5,24,5,accent);
    rect(34,22,151,63,'#46351e25');rect(33,21,150,62,'#fffdf5');
    ctx.fillStyle='#232621';ctx.font='bold 18px "Avenir Next",sans-serif';
    ctx.fillText(Array.from(b.name).length>8?Array.from(b.name).slice(0,7).join('')+'…':b.name,43,47,126);
    rect(43,54,127,1,'#a29d8b');
    ctx.font='bold 10px Arial';ctx.fillText('NO.'+pad(number),43,72);
    ctx.textAlign='right';ctx.fillText((b.subtitle||'ARCHIVE').slice(0,18),171,72,80);
    for(let j=0;j<2;j++){
      const x=j?296:235,y=j?42:86,r=j?20:38;
      ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.lineWidth=13;ctx.strokeStyle='#a47c4c3d';ctx.stroke();
      ctx.beginPath();ctx.arc(x-1,y-1,r,0,Math.PI*2);ctx.lineWidth=10;ctx.strokeStyle='#fff8e784';ctx.stroke();
      ctx.beginPath();ctx.arc(x-1,y-1,r-7,.3,3.6);ctx.lineWidth=2;ctx.strokeStyle=accent;ctx.stroke();
    }
  }
  ctx.restore();
  ctx.save();ctx.transform(1,-slope,1,tilt,0,0);
  rect(0,0,D,W,focus?gradient(0,0,0,W,'#fffdfa','#fff4d2','#fffbec'):dark?
    gradient(0,0,0,W,'#4d5855','#404949','#394243'):
    gradient(0,0,0,W,'#fffdf6','#faf7f0','#faf8f4'));
  rect(1,0,D-1,1.1,bright);rect(1,W-1,D-1,.85,bright);
  rect(1,3,D-2,.58,lit?'#c2b6a747':'#060f1566');
  rect(1,W-4,D-2,.68,lit?'#c2b6a73d':'#08121877');
  rect(11,W-3,16,3,lit?'#c6bca8':'#222528');
  if(focus){rect(0,0,20,W,accent);rect(21,0,3,W,'#ffffffba');rect(D-32,7,19,3,'#59462f7a')}
  ctx.restore();
  return canvas;
}
function mount(canvas,boards,selected,dark,change,open) {
  const c=canvas.getContext('2d',{alpha:false});
  const count=boards.length;
  let cells=[],active,originX,originY,width,height,scale,dpr,normal,focus,frame,last=0,touch,anchor=selected;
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
    schedule();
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
    active=null;anchor=selected;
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
    for(const a of cells){
      if(Math.abs(a.aim-a.h)>.08||Math.abs(a.v)>.5){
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
    if(active){
      const x=active.x+D*.5,y=active.y-active.h-27;
      const glow=c.createRadialGradient(x,y,0,x,y,dark?480:400);
      glow.addColorStop(0,dark?'#f7b44436':'#ffbd5022');glow.addColorStop(1,'#ecb24300');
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
  function track(e){
    if(!count)return;
    const bounds=canvas.getBoundingClientRect();
    const x=(e.clientX-bounds.left)/scale,y=(e.clientY-bounds.top)/scale;
    // 让鼠标能在抬起的档案盒上停留和点击，穿过可见边缘才切换。
    if(!touch && (y<height*.13 || y>height*.86))return;
    if(active && active.h>120){
      const dx=x-active.x,dy=y-active.y;
      const top=dx<W?dx*tilt:W*tilt-(dx-W)*slope;
      const limit=dx<step?4:-pitch*1.2;
      if(dx>=0 && dx<D+W && dy>=top-active.h && dy<top+limit)return;
    }
    const u=(y+74-originY+(x-originX)*slope)/pitch;
    let i=Math.round(u);
    if(active&&Math.abs(u-active.i)<.62)i=active.i;
    const j=Math.floor((x-originX-i*step)/depth);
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
    track(e);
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
  const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
  return {next,stop(){observer.disconnect();cancelAnimationFrame(frame)}};
}
window.Art={ink,mount};
})();
