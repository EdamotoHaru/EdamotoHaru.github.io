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
function wave(type){
  // 一束封闭曲线围绕同一轨道缓慢错相。改变主频，生成不同板块的曲线。
  return series(26,j=>{
    const a=j/25;
    const line=series(241,k=>{
      const u=k*Math.PI/120;
      const r=194+Math.sin((type+2)*u+3.3*a)*47+26*a;
      const x=r*Math.cos(u)+Math.cos(2*u-a*2.4)*46;
      const y=r*Math.sin(u)+Math.sin(3*u+a)*26;
      return (k?'L':'M')+fixed(x)+' '+fixed(y);
    });
    return `<path d="${line}Z" opacity="${.23+a*.25}"/>`;
  });
}
const atlas=new Map();
const ring=(r,attrs='')=>`<circle r="${r}" ${attrs}/>`;
const cross=(x,y,r)=>`<path d="M${x-r} ${y}h${r*2}m-${r} -${r}v${r*2}"/>`;
const star=(x,y,r)=>`<path stroke="none" fill="currentColor" d="M${x-r} ${y}q${r} 0 ${r} -${r}q0 ${r} ${r} ${r}q-${r} 0 -${r} ${r}q0 -${r} -${r} -${r}"/>`;
function pattern(index) {
  const type=index%4;
  if(!atlas.has(type))atlas.set(type,wave(type));
  const tilt=[-26,21,-51,8][type];
  return `<div class="diagram" aria-hidden="true">
    <svg class="sky" viewBox="-500 -500 1000 1000" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width=".9">
      <defs><radialGradient id="moon" cx=".28" cy=".2" r=".76"><stop stop-color="#fffdf2"/><stop offset=".38" stop-color="var(--accent)"/><stop offset="1" stop-color="#463f34"/></radialGradient></defs>
      <g opacity=".32" class="traces">
        <path d="M-1860 0H1000M0-1050V1040M-1230 695L1350-765M-590-1110L620 1160" stroke-width=".72"/>
        <path d="M-1660 306H-657L-457 106H698M-1490-310H-517L-400-194H880" stroke-dasharray="2 6"/>
        ${ring(523)}${ring(582,'stroke-dasharray="1 6"')}${ring(771)}${ring(775)}${ring(1180)}
        <path d="${ticks(522,480,40,10,6)}"/>
        ${series(10,i=>cross(-830+i*166,306,5)+cross(-830+i*166,-310,5))}
      </g>
      <g transform="rotate(${tilt})">
        <g opacity=".31" class="traces">${series(7,i=>`<ellipse rx="${690+i*16}" ry="${175+12*i}" transform="rotate(${2*i})" stroke-width="${i%3?.65:1.2}"/>`)}</g>
        <ellipse rx="632" ry="138" opacity=".66"/>
        <ellipse rx="640" ry="145" opacity=".7" stroke-dasharray="2 10"/>
        <ellipse rx="678" ry="160" opacity=".82" stroke-width="2.5" class="orbit-trail" stroke-dasharray="49 180 2 7 2 7 2 276"/>
        <g transform="translate(-465 94)">${ring(19)}${ring(10,'fill="url(#moon)" stroke="none"')}${cross(0,0,27)}</g>
      </g>
      <g class="revolve slow">
        ${ring(408,'opacity=".48"')}${ring(398,'opacity=".24" stroke-dasharray="2 6"')}
        <path d="${ticks(410,240,20,5,3)}" opacity=".46"/>
        <path d="${arc(409,3.45,.53,0,0)}" stroke-width="5" stroke="var(--accent)"/>
        <path d="${arc(409,1.2,.23,0,0)}" stroke-width="3"/>
        ${series(8,i=>`<g transform="rotate(${i*45}) translate(408 0)"><circle r="${i%2?2.4:4.4}" fill="currentColor"/>${i%2?'':cross(0,0,13)}</g>`)}
      </g>
      <g class="revolve contra">
        ${ring(334,'opacity=".64"')}${ring(329,'opacity=".5"')}
        <path d="${ticks(340,360,30,5,2.9)}" opacity=".73"/>
        <path d="${arc(333,1.94,.44,0,0)}" stroke-width="5"/>
        <path d="${arc(333,4.5,.77,0,0)}" stroke-width="7" stroke-dasharray="1 4"/>
        <g transform="translate(-334 0)">${ring(13,'fill="var(--sheet)"')}${ring(4,'fill="currentColor"')}</g>
        <circle cy="-334" r="6" fill="var(--accent)" stroke="none"/>
      </g>
      <g class="guilloche" stroke-width=".76"><g class="revolve lace">${atlas.get(type)}</g></g>
      <g opacity=".66">${ring(146)}${ring(140,'stroke-dasharray="2 5"')}${ring(97)}${ring(65,'stroke-dasharray="1 4"')}</g>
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
      <g transform="rotate(${tilt-14})"><ellipse rx="708" ry="296" stroke-width=".75" opacity=".78"/>
        <path d="M-692 62 Q-673 96 -634 131" stroke="var(--accent)" stroke-width="2"/>
        ${star(-500,209,10)}${star(500,-209,12)}
      </g>
    </svg>
  </div>`;
}
function animate(el) {
  const svg=el.querySelector('.sky'),scan=svg.querySelector('.scan-draw');
  const paths=scan.querySelectorAll('path'),dots=scan.querySelectorAll('circle');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let frame;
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
    if(reduce||el.classList.contains('still')){draw(568);return}
    const start=performance.now(),from=short?506:487,span=short?900:2100;
    function next(t){
      if(!el.isConnected)return;
      const p=Math.min(1,Math.max(0,(t-start)/span));
      draw(from+(568-from)*p);
      if(p<1)frame=requestAnimationFrame(next);
    }
    next(start);
  }
  play();
  if(!reduce)el.onpointermove=e=>{
    if(el.classList.contains('still')||e.pointerType!=='mouse')return;
    svg.style.setProperty('--shiftX',((e.clientX/innerWidth-.5)*33)+'px');
    svg.style.setProperty('--shiftY',((e.clientY/innerHeight-.5)*22)+'px');
  };
  return {turn:()=>play(true),pause:()=>{cancelAnimationFrame(frame);draw(568)},stop:()=>{cancelAnimationFrame(frame);el.onpointermove=null}};
}
window.Orbit={pattern,animate};
})();
