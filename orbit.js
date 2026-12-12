(() => {
'use strict';
const {arc,scanTrack,scanOrbitTrack}=window.Motion;
const PI=Math.PI,TAU=PI*2;
const series=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const fixed=x=>Number(x.toFixed(2));
function ticks(r,n,major,every,base,stretch=1){
  return series(n,i=>{
    const a=TAU*i/n,x=Math.cos(a),y=Math.sin(a);
    const len=i%major===0?base*4:i%every===0?base*2:base;
    return `M${fixed(r*x)} ${fixed(r*y*stretch)}l${fixed(len*x)} ${fixed(len*y*stretch)}`;
  });
}
const ring=(r,attrs='')=>`<circle r="${r}" ${attrs}/>`;
const cross=(x,y,r)=>`<path d="M${x-r} ${y}h${r*2}m-${r} -${r}v${r*2}"/>`;
const star=(x,y,r)=>`<path stroke="none" fill="currentColor" d="M${x-r} ${y}q${r} 0 ${r} -${r}q0 ${r} ${r} ${r}q-${r} 0 -${r} ${r}q0 -${r} -${r} -${r}"/>`;
// 环上锚点与刻度共用坐标。前景光点独立悬浮，移动后仍能回到锚点。
const anchors=[
  [3,334,26],[3,334,132],[3,334,255],[2,408,59],[2,408,168],[2,408,287],
  [5,146,32],[5,146,207],[5,146,298]
].map(([plane,r,a])=>({plane,x:r*Math.cos(a*PI/180),y:r*Math.sin(a*PI/180)}));
function signal(){
  return `<g class="signal">
    ${series(anchors.length,i=>`<g class="beacon" transform="translate(${fixed(anchors[i].x)} ${fixed(anchors[i].y)})">
      <path class="tether"/>
      <g class="spark">
        ${ring(27,'fill="url(#auric)" stroke="none"')}
        ${ring(i%3===0?12:8,'fill="var(--sheet)" stroke-width="1.1"')}
        ${ring(i%3===0?6:4,'fill="var(--brass)" stroke="none"')}
        ${i%3===0?ring(18,'stroke-dasharray="23 5 2 15 1 10"'):''}
      </g>
    </g>`)}
  </g>`;
}
function probe(){
  return `<svg class="probe" aria-hidden="true" fill="none" stroke="currentColor" xmlns="http://www.w3.org/2000/svg">
    <g class="reticle" opacity="0">
      ${ring(90,'fill="url(#auric)" stroke="none" opacity=".48"')}
      ${ring(22,'stroke-dasharray="24 4 2 6" stroke-width="1.1"')}
      ${ring(15,'opacity=".5"')}
      <path d="M-30 0h11m38 0h11M0 -30v11m0 38v11" stroke-width="1.4"/>
      ${ring(2.5,'fill="currentColor" stroke="none"')}
    </g>
    ${series(3,()=>`<g class="echo" opacity="0">
      ${ring(56,'stroke-width="1.2"')}
      ${ring(49,'stroke-width="2" stroke-dasharray="21 36 3 6 4 7"')}
      <path d="${ticks(59,48,12,4,3)}"/>
      ${ring(10,'fill="url(#auric)" stroke="none"')}
    </g>`)}
  </svg>`;
}
// 只在本次浏览中记住各板块的底纹，不写入访客内容或个人草稿。
const faces=new Map();
// 内圈使用独立的游标和断弧。外圈越过视口时，中心仍能看见层间的相对转动。
function divisions(type){
  return `<g class="escapement">
    <g class="revolve contra" opacity=".66">
      <path d="${ticks(134,180,15,5,1.8)}"/>
      ${ring(132,'opacity=".52"')}
      ${series(6,i=>`<g transform="rotate(${i*60+type*7})">
        <path d="M119 0H131M123 -2L126 0L123 2M116 0H108"/>
        <path class="gilt" stroke-width="1.4" d="M129 0H135"/>
        ${i%2?'':`<path d="${arc(128,.05,.57,0,0)}" stroke-dasharray="13 4 1 3"/>`}
      </g>`)}
    </g>
    <g class="revolve" opacity=".59">
      ${ring(69,'stroke-dasharray="1 4 16 2 3 2"')}
      ${series(3,i=>`<g transform="rotate(${i*120+type*18})">
        <path d="${arc(75,.14,.9,0,0)}"/>
        <path class="gilt" d="${arc(78,.31,.52,0,0)}" stroke-width="1.3"/>
        <path d="M57 0H69L75 -6H88M81 -8V-4"/>
        <circle cx="57" r="2"/><circle cx="57" r="4" stroke-dasharray="2 2"/>
      </g>`)}
    </g>
  </g>`;
}
function pattern(index) {
  const type=index%4;
  const tilt=[-26,21,-51,8][type];
  return `<div class="diagram" aria-hidden="true">
    <i class="dial-bounds"></i>${Filaments.markup()}
    <svg class="sky" data-section="${index}" viewBox="-500 -500 1000 1000" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width=".9">
      <defs><radialGradient id="moon" cx=".28" cy=".2" r=".76"><stop stop-color="#fffdf2"/><stop offset=".38" stop-color="var(--accent)"/><stop offset="1" stop-color="#463f34"/></radialGradient></defs>
      <defs><radialGradient id="auric"><stop stop-color="var(--brass)" stop-opacity=".58"/><stop offset="1" stop-color="var(--brass)" stop-opacity="0"/></radialGradient></defs>
      <g class="plane traces" opacity=".32">
        <path d="M-1860 0H1000M0-1050V1040M-1230 695L1350-765M-590-1110L620 1160" stroke-width=".72"/>
        <path d="M-1660 306H-657L-457 106H698M-1490-310H-517L-400-194H880" stroke-dasharray="2 6"/>
        ${ring(523)}${ring(582,'stroke-dasharray="1 6"')}${ring(771)}${ring(775)}${ring(1180)}
        <path d="${ticks(522,480,40,10,6)}"/>
        ${series(10,i=>cross(-830+i*166,306,5)+cross(-830+i*166,-310,5))}
      </g>
      <g class="plane"><g transform="rotate(${tilt})">
        <g opacity=".31" class="traces">${series(7,i=>`<ellipse rx="${690+i*16}" ry="${175+12*i}" transform="rotate(${2*i})" stroke-width="${i%3?.65:1.2}"/>`)}</g>
        <ellipse rx="632" ry="138" opacity=".66"/>
        <ellipse rx="640" ry="145" opacity=".7" stroke-dasharray="2 10"/>
        <ellipse rx="678" ry="160" opacity=".82" stroke-width="2.5" class="orbit-trail" stroke-dasharray="49 180 2 7 2 7 2 276"/>
        <g transform="translate(-465 94)">${ring(19)}${ring(10,'fill="url(#moon)" stroke="none"')}${cross(0,0,27)}</g>
      </g></g>
      <g class="plane"><g class="revolve slow">
        ${ring(408,'opacity=".48"')}${ring(398,'opacity=".24" stroke-dasharray="2 6"')}
        <path d="${ticks(410,240,20,5,3)}" opacity=".46"/>
        <path d="${arc(409,3.45,.53,0,0)}" stroke-width="5" stroke="var(--accent)"/>
        <path d="${arc(409,1.2,.23,0,0)}" stroke-width="3"/>
        ${series(8,i=>`<g transform="rotate(${i*45}) translate(408 0)"><circle r="${i%2?2.4:4.4}" fill="currentColor"/>${i%2?'':cross(0,0,13)}</g>`)}
      </g></g>
      <g class="plane"><g class="revolve contra">
        ${ring(334,'opacity=".64"')}${ring(329,'opacity=".5"')}
        <path d="${ticks(340,360,30,5,2.9)}" opacity=".73"/>
        <path d="${arc(333,1.94,.44,0,0)}" stroke-width="5"/>
        <path d="${arc(333,4.5,.77,0,0)}" stroke-width="7" stroke-dasharray="1 4"/>
        <g transform="translate(-334 0)">${ring(13,'fill="var(--sheet)"')}${ring(4,'fill="currentColor"')}</g>
        <circle cy="-334" r="6" fill="var(--accent)" stroke="none"/>
      </g></g>
      <g class="plane">${Engraving.markup(faces.get(index)??index)}</g>
      <g class="plane">
      <g opacity=".66">${ring(146)}${ring(140,'stroke-dasharray="2 5"')}${ring(97)}${ring(65,'stroke-dasharray="1 4"')}</g>
      ${divisions(type)}
      <g class="revolve rotor">${ring(100,'stroke-width="3" stroke-dasharray="28 160 5 58"')}
        <circle cx="-98" r="9" stroke="none" fill="url(#moon)"/>${star(0,100,14)}
      </g>
      <g class="scan-draw" stroke-linecap="round">
        <path stroke-width="1.6"/><path stroke="var(--accent)" stroke-width="3.3"/>
        <path stroke-width="1.3"/><path stroke-width="1.3"/>
        <path stroke-width="2.5"/><path stroke-width="2.5"/>
        ${series(6,()=>'<circle r="0" fill="currentColor" stroke="none"/>')}
      </g>
      <g class="revolve rotor">${ring(27,'stroke-dasharray="25 5 4 8"')}${ring(15)}${cross(0,0,38)}<circle r="6" fill="var(--accent)" stroke="none"/></g>
      </g>
      <g class="plane"><g transform="rotate(${tilt-14})"><ellipse rx="708" ry="296" stroke-width=".75" opacity=".78"/>
        <path d="M-692 62 Q-673 96 -634 131" stroke="var(--accent)" stroke-width="2"/>
        ${star(-500,209,10)}${star(500,-209,12)}
      </g></g>
      ${signal()}
    </svg>
  </div>${probe()}`;
}
// 同一套仿射投影既定位表盘，也定位浮在表盘上方的引线端点。
function depth(el,svg,enabled) {
  const probe=el.querySelector('.probe'),reticle=probe.querySelector('.reticle');
  const echoes=Array.from(probe.querySelectorAll('.echo'),node=>({node,start:null}));
  const layers=Array.from(svg.querySelectorAll('.plane'));
  const ornament=svg.querySelector('.guilloche');
  const loom=Engraving.mount(ornament);
  const threads=Filaments.mount(el.querySelector('.drift'),Number(svg.dataset.section));
  const identity={a:1,b:0,h:0,j:1,tx:0,ty:0};
  let engravingPlane=identity;
  const marks=Array.from(svg.querySelectorAll('.beacon'),node=>({
    node,line:node.querySelector('.tether'),spark:node.querySelector('.spark')
  }));
  const z=[-.52,-.31,.18,.39,.58,.87,1.15],gear=[-.18,.48,.91,-.68,.6,-.82,-.42];
  const listen=new AbortController(),options={passive:true,signal:listen.signal};
  const clamp=(n,max=1)=>Math.max(-max,Math.min(max,n));
  const ruler=el.querySelector('.dial-bounds');
  let box,ox,oy,unit,small;
  function measure(){
    box=el.getBoundingClientRect();
    const bounds=ruler.getBoundingClientRect();
    unit=bounds.width/1000||1;
    ox=bounds.left-box.left;
    oy=bounds.top-box.top;
    if(box.width&&box.height)svg.setAttribute('viewBox',[-ox/unit,-oy/unit,box.width/unit,box.height/unit].join(' '));
    small=box.width<=700;
  }
  const spring=()=>({now:0,v:0,goal:0});
  const x=spring(),y=spring(),spin=spring(),light=spring();
  function advance(s,dt){
    s.v+=(s.goal-s.now)*dt*.098;
    s.v*=Math.pow(.63,dt);
    s.now+=s.v*dt;
    if(Math.abs(s.v)+Math.abs(s.goal-s.now)<.00055){s.now=s.goal;s.v=0}
    else changing=true;
  }
  let frame=0,last=0,px=0,py=0,cx=0,cy=0,idle=0,grab=null,changing=false;
  let wheelAt=0,sign=1,echoIndex=0;
  const put=(node,tx,ty,suffix='')=>node.setAttribute('transform',`translate(${fixed(tx)} ${fixed(ty)})${suffix}`);
  const alpha=(node,a)=>node.setAttribute('opacity',fixed(clamp(a)));
  // 指针移动时才启动计算，惯性消退后保持当前帧。
  function request(){
    if(!frame&&enabled())frame=requestAnimationFrame(update);
  }
  function update(t){
    frame=0;
    if(!enabled())return;
    const dt=last?Math.min(2,(t-last)/16.67):1;
    last=t;changing=false;
    [x,y,spin,light].forEach(s=>advance(s,dt));
    const k=1-Math.pow(.68,dt);
    cx+=(px-cx)*k;cy+=(py-cy)*k;
    const power=Math.max(0,clamp(light.now));
    const aimX=(cx-ox)/unit,aimY=(cy-oy)/unit;
    put(reticle,cx,cy,` rotate(${fixed(120*(1-power)+spin.now*2)}) scale(${grab ? .6 : 1})`);
    alpha(reticle,power);
    const dx=x.now,dy=y.now;
    threads(dx,dy,spin.now);
    const projection=layers.map((layer,i)=>{
      const d=z[i],turn=gear[i]*(spin.now+dx*8-dy*5)*PI/180;
      const c=Math.cos(turn),s=Math.sin(turn);
      // 斜视时近层移得更远，刻度盘沿视线压缩，底图反向偏移。
      const width=1-.14*dx*dx*(.72+d*.28);
      const height=1-.20*dy*dy*(.74+d*.26);
      const skew=(dx*.13+dy*.08)*d;
      const a=c*width,b=s*width,h=c*skew-s*height,j=s*skew+c*height;
      const tx=d*dx*(small?66:91),ty=d*dy*(small?58:77);
      layer.setAttribute('transform',`matrix(${a} ${b} ${h} ${j} ${tx} ${ty})`);
      return {a,b,h,j,tx,ty};
    });
    engravingPlane=projection[4];
    if(loom.step(t,dt,engravingPlane,aimX,aimY,power,!!grab))changing=true;
    marks.forEach(({node,line,spark},i)=>{
      const p=anchors[i],m=projection[p.plane];
      const ax=m.a*p.x+m.h*p.y+m.tx,ay=m.b*p.x+m.j*p.y+m.ty;
      put(node,ax,ay);
      const ux=aimX-ax,uy=aimY-ay,dist=Math.hypot(ux,uy);
      const strength=power*Math.max(0,1-dist/(grab?410:324))**1.5;
      const pull=strength*(grab?1.35:.95);
      const vx=ux*pull,vy=uy*pull;
      put(spark,vx,vy,` scale(${fixed(1+strength*.86)})`);
      if(strength>.012){
        const f=Math.max(0,(dist-21/unit)/Math.max(dist,1));
        line.setAttribute('d',`M0 0L${fixed(vx)} ${fixed(vy)}L${fixed(ux*f)} ${fixed(uy*f)}`);
        alpha(line,Math.sqrt(strength));
      } else line.removeAttribute('d');
    });
    echoes.forEach(({node,start},i)=>{
      if(start===null)return;
      const u=Math.max(0,Math.min(1,(t-start)/860));
      alpha(node,(1-u)**1.46);
      node.setAttribute('transform',`translate(${echoes[i].origin}) rotate(${fixed(70*u)}) scale(${fixed(.15+(small?1.45:2.28)*(1-(1-u)**2))})`);
      if(u===1)echoes[i].start=null;
      else changing=true;
    });
    if(changing||Math.abs(px-cx)+Math.abs(py-cy)>.15)request();
    else last=0;
  }
  function target(e){
    if(!enabled()||e.isPrimary===false)return;
    const nx=e.clientX-box.left,ny=e.clientY-box.top;
    if(e.type==='pointermove'&&!grab&&light.goal&&Math.hypot(nx-px,ny-py)<.65)return;
    px=nx;py=ny;
    if(!light.goal&&light.now<.01){cx=px;cy=py}
    const scale=unit*363;
    x.goal=clamp(.47*(2*px/box.width-1)+.8*clamp((px-ox)/scale));
    y.goal=clamp(.55*(2*py/box.height-1)+.74*clamp((py-oy)/scale));
    light.goal=grab||!e.target.closest('button,a,input,select,textarea,.document,.page-switch')?1:0;
    const u=px-ox,v=py-oy;
    const spread=Math.min(310*unit,.94*(u>0?box.width-ox:ox));
    const height=Math.min(280*unit,.89*(v>0?box.height-oy:oy));
    const position=u/Math.max(1,spread);
    const across=u<0 ? .64*clamp(position)+.36*u/Math.max(1,ox):position;
    // 经过正文时只改变整体几何形状，阅读区不显示准星、引线和点击动效。
    if(light.goal||e.target.closest('.document'))loom.aim(across,v/Math.max(1,height));
    else loom.home();
    if(grab&&grab.id===e.pointerId){
      if(Math.hypot(px-grab.x,py-grab.y)>7)grab.dragged=true;
      const angle=Math.atan2(py-oy,px-ox);
      const diff=angle-grab.angle;
      // 穿过圆心时，极小位移也可能产生 180° 角度差。让角速度在中心平滑归零。
      const gain=Math.max(0,clamp((Math.hypot(px-ox,py-oy)-6)/32));
      spin.goal=clamp(spin.goal+gain*Math.atan2(Math.sin(diff),Math.cos(diff))*180/PI,85);
      grab.angle=angle;
    }
    clearTimeout(idle);
    if(e.pointerType==='touch'&&!grab)idle=setTimeout(leave,950);
    request();
  }
  function press(e){
    if(!enabled()||e.button!==0||e.isPrimary===false||e.target.closest('.unfold'))return;
    target(e);
    if(!light.goal)return;
    const echo=echoes[echoIndex++%echoes.length];
    echo.start=performance.now();echo.origin=`${px} ${py}`;
    clearTimeout(idle);
    const u=(px-ox)/unit,v=(py-oy)/unit;
    loom.strike(echo.start,engravingPlane,u,v);
    grab={id:e.pointerId,x:px,y:py,angle:Math.atan2(v,u),onFace:Math.hypot(u,v)<443,dragged:false};
    el.setPointerCapture?.(e.pointerId);
    spin.v+=px>ox?3:-3;
  }
  function release(e){
    if(grab?.id!==e.pointerId)return;
    if(!grab.dragged&&grab.onFace&&Math.hypot(e.clientX-box.left-grab.x,e.clientY-box.top-grab.y)<=7){
      loom.cycle();
      faces.set(Number(svg.dataset.section),Number(ornament.dataset.pattern));
    }
    grab=null;spin.goal=0;request();
    if(e.pointerType==='touch')idle=setTimeout(leave,950);
  }
  function leave(){
    grab=null;clearTimeout(idle);loom.home();
    x.goal=y.goal=light.goal=spin.goal=0;request();
  }
  function roll(e){
    if(!enabled()||e.ctrlKey||e.metaKey||e.target.closest('pre'))return;
    const delta=(Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX)*(e.deltaMode?24:1);
    if(!delta)return;
    wheelAt=performance.now();sign=Math.sign(delta);
    spin.v=clamp(spin.v+delta*.075,12);
    request();
  }
  function reset(){
    cancelAnimationFrame(frame);clearTimeout(idle);frame=last=0;grab=null;
    [x,y,spin,light].forEach(s=>Object.assign(s,spring()));
    loom.reset();threads();engravingPlane=identity;
    layers.forEach(layer=>layer.removeAttribute('transform'));
    marks.forEach(({node,line,spark},i)=>{
      put(node,anchors[i].x,anchors[i].y);
      spark.removeAttribute('transform');line.removeAttribute('d');
    });
    alpha(reticle,0);
    echoes.forEach(e=>{e.start=null;alpha(e.node,0)});
  }
  measure();
  const observer=new ResizeObserver(()=>{measure();leave()});
  observer.observe(el);
  el.addEventListener('pointermove',target,options);
  el.addEventListener('pointerdown',press,options);
  el.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')leave()},options);
  el.addEventListener('pointercancel',leave,options);
  el.addEventListener('wheel',roll,options);
  window.addEventListener('pointerup',release,options);
  window.addEventListener('blur',leave,options);
  return {
    turn(){spin.v=performance.now()-wheelAt<190?sign*11:8;request()},
    reset,
    stop(){reset();observer.disconnect();listen.abort()}
  };
}
function animate(el) {
  const svg=el.querySelector('.sky'),scan=svg.querySelector('.scan-draw');
  const paths=scan.querySelectorAll('path'),dots=scan.querySelectorAll('circle');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let frame,stopped=false,paused=el.classList.contains('still');
  const enabled=()=>!stopped&&!paused&&!reduce.matches&&el.isConnected&&!el.classList.contains('still');
  const scene=depth(el,svg,enabled);
  function draw(f){
    const a=scanTrack(f),o=scanOrbitTrack(Math.max(543,f));
    const d=[
      arc(a.radius,a.outerStart,a.outerSweep,0,0),
      arc(a.whiteRadius,a.whiteStart,a.whiteSweep,0,0),
      arc(a.innerRadius,a.innerStart,a.innerSweep,0,0),
      arc(a.innerRadius,a.innerStart+PI,a.innerSweep,0,0),
      ...o.sides.map(k=>f<544?'':arc(k.radius,k.start,k.sweep,k.x-959.5,k.y-539.5))
    ];
    d.forEach((v,i)=>paths[i].setAttribute('d',v));
    o.satellites.forEach((sat,i)=>{
      dots[i].setAttribute('cx',sat.x-959.5);
      dots[i].setAttribute('cy',sat.y-539.5);
      dots[i].setAttribute('r',f<544?0:sat.radius*.58);
    });
  }
  function play(short=false){
    cancelAnimationFrame(frame);
    if(!enabled()){draw(568);return}
    if(short)scene.turn();
    const start=performance.now(),from=short?506:487,span=short?900:2100;
    function next(t){
      if(!enabled())return;
      const p=Math.min(1,Math.max(0,(t-start)/span));
      draw(from+(568-from)*p);
      if(p<1)frame=requestAnimationFrame(next);
    }
    next(start);
  }
  function preference(){scene.reset();play()}
  reduce.addEventListener('change',preference);
  play();
  return {
    turn(){paused=false;el.classList.remove('orbit-paused');play(true)},
    pause(){paused=true;el.classList.add('orbit-paused');cancelAnimationFrame(frame);scene.reset();draw(568)},
    stop(){stopped=true;cancelAnimationFrame(frame);scene.stop();reduce.removeEventListener('change',preference)}
  };
}
window.Orbit={pattern,animate};
})();
