(() => {
'use strict';
// 侧边小图是同一枚光学环的正交投影。档案切换时改变截面和观察角度。
const tau=Math.PI*2;
const make=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const q=n=>Math.round(n*10)/10;
const cache=new Map();
function section(i){
  const kind=i%4;
  if(cache.has(kind))return cache.get(kind);
  const point=(a,b)=>{
    const r=50+12*Math.cos(b)+[0,9,6,2][kind]*Math.cos((kind+1)*a);
    const depth=12*Math.sin(b)+[14,4,12,21][kind]*Math.sin((kind+2)*a);
    const x=r*Math.cos(a),y=r*Math.sin(a)*.63+depth*.78;
    return q(x*.906+y*.423)+' '+q(y*.906-x*.423);
  };
  const ring=(n,sample)=>'M'+make(n,k=>sample(tau*k/n)+' ')+'Z';
  const result=[make(48,k=>ring(18,b=>point(tau*k/48,b))),make(8,k=>ring(92,a=>point(a,tau*k/8)))];
  cache.set(kind,result);
  return result;
}
function diagram(){
  return `<svg class="projection" aria-hidden="true" viewBox="-162 -137 324 274" fill="none" stroke="currentColor">
    <defs><pattern id="halftone" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".68" fill="currentColor" stroke="none"/></pattern></defs>
    <path d="M-132 -91H131V91H-132Z" fill="url(#halftone)" opacity=".36" stroke="none"/>
    <path d="M-162 0H162M0 -110V110M-128 62L128 -62" stroke-width=".6" opacity=".54"/>
    <path d="M-136 -91h8m-4 -4v8M128 -91h8m-4 -4v8M-136 91h8m-4 -4v8M128 91h8m-4 -4v8"/>
    <circle r="91" stroke-width=".75" stroke-dasharray="2 4"/>
    <g stroke-width=".8">${make(80,i=>`<path d="M0 -${i%5?96:101}V-93" transform="rotate(${4.5*i})"/>`)}</g>
    <path d="M-99 -22A101 101 0 0 1 -35 -95M38 94A101 101 0 0 0 98 25"/>
    <g class="index-turn">
      <path d="M0 -110v14M-4 -110h8l-4 7Z" fill="currentColor"/>
      <circle cx="0" cy="91" r="3" fill="var(--rail)" stroke="none"/>
      <circle r="101" stroke-width="3" stroke="var(--rail)" stroke-dasharray="21 400 62 200"/>
    </g>
    <g class="contour" stroke-width=".65"><path/><path/></g>
    <path d="M-3 -3h6v6h-6ZM-134 -2h4v4h-4ZM130 -2h4v4h-4Z" fill="currentColor" stroke="none"/>
  </svg>`;
}
function overlay(){
  return `<div class="scope" aria-hidden="true">${diagram()}
    <svg class="trace" width="100%" height="100%" fill="none" stroke="currentColor">
      <path class="signal" stroke-width="1"/>
      <g class="target"><circle r="7.5" stroke-width=".8"/><path d="M-2 -2H2V2H-2Z" fill="currentColor"/>
        <path d="M0 -12v6M0 6v6M-12 0h6M6 0h6" stroke-width=".8"/>
      </g>
    </svg>
  </div>`;
}
function bind(page){
  const get=s=>page.querySelector(s);
  const scope=get('.scope');
  if(!scope)return;
  const indicator=get('.leader'),wire=get('.signal'),target=get('.target'),contour=get('.contour');
  const haze=get('.haze');
  let shape,prev,lightPosition;
  return (pose,index)=>{
    if(!pose)return;
    const box=scope.getBoundingClientRect(),end=indicator.getBoundingClientRect();
    const horizontal=end.top-box.top+.5,wide=horizontal<box.height*.63;
    const left=wide&&page.classList.contains('label-left');
    const center=pose.x-box.left;
    const tx=q((left?end.right:end.left)-box.left),ty=q(horizontal);
    // 上方工具栏与底部导航之间择取可见的扣点。避免引线穿过封套上的标题。
    const order=wide?(left?[0,5,2,3,4,1]:[1,4,3,2,5,0]):[2,5,3,0,4,1];
    const visible=order.find(k=>{
      const [a,b]=pose.pins[k];
      return a>box.left+12&&a<box.right-12&&b>box.top+box.height*.14&&b<box.bottom-box.height*.13;
    });
    const [px,py]=pose.pins[visible??order[0]];
    const x=q(px-box.left),y=q(py-box.top);
    const spot=Math.round(center)+'px '+Math.round(pose.pins[3][1]-box.top)+'px';
    if(spot!==lightPosition){
      haze.style.setProperty('--spot',spot);
      lightPosition=spot;
    }
    // 先按四十五度折转，再沿空白处落到横线上，竖屏时避开编号上方。
    const dx=tx-x,dy=ty-y;
    let path='M'+x+' '+y;
    if(wide){
      const turn=Math.min(Math.abs(dx)*.73,Math.abs(dy));
      path+='H'+q(tx-Math.sign(dx)*turn)+'L'+tx+' '+q(y+Math.sign(dy)*turn)+'V'+ty;
    }else{
      const approach=dy>0?Math.max(y,ty-54):y;
      const turn=Math.min(Math.abs(dx),Math.abs(approach-y),20);
      path+='V'+q(approach-turn)+'L'+q(x+Math.sign(dx)*turn)+' '+approach+'H'+tx+'V'+ty;
    }
    if(prev!==path){
      wire.setAttribute('d',path);
      target.setAttribute('transform','translate('+x+' '+y+')');
      prev=path;
    }
    if(shape!==index){
      section(index).forEach((d,i)=>contour.children[i].setAttribute('d',d));
      scope.style.setProperty('--bearing',((index*53+24)%360)+'deg');
      shape=index;
    }
    const covered=wide?(center<box.width*.405||left):pose.y-box.top<box.height*.32;
    scope.classList.toggle('covered',covered);
    const visibility=visible===undefined?0:+Math.min(1,pose.exposure*1.1).toFixed(3);
    if(scope.style.getPropertyValue('--visible')!==String(visibility))scope.style.setProperty('--visible',visibility);
  };
}
window.ShelfPlot={overlay,bind};
})();
