(() => {
'use strict';
// 所有母线都以同一方向、同样的采样顺序闭合。横向在相邻轮廓间插值，
// 纵向改变曲线开合。只缓存未受力的坐标，最终路径由指针逐点决定。
const TAU=2*Math.PI, kinds=5, count=23, samples=192;
const {cos,sin}=Math;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const mod=n=>(n%kinds+kinds)%kinds;
const cache=new Map();
function basis(kind,bloom){
  const key=mod(kind)*2+bloom;
  if(cache.has(key))return cache.get(key);
  const field=new Float32Array(count*samples*2);
  let at=0;
  for(let j=0;j<count;j++){
    const band=j*2/(count-1)-1;
    const s=band*(.69+.38*bloom);
    for(let k=0;k<samples;k++){
      const t=k*TAU/samples;
      let x,y;
      switch(mod(kind)){
        case 0:{ // 五瓣，正反两组谐波分别控制花冠与内缘。
          const a=5*t+1.46*s;
          const r=210+band*16+(37+46*bloom)*cos(a);
          const u=t+(.07+.115*bloom)*sin(a)-.097*s;
          x=r*cos(u);y=r*sin(u);
          break;
        }
        case 1:{ // 两个反向转轮，三处交叠会随指针逐渐打开。
          const r=195-56*bloom+band*17,b=74+66*bloom;
          x=r*cos(t-.17*s)+b*cos(2*t-1.02*s)+14*cos(4*t-s);
          y=r*sin(t-.17*s)-b*sin(2*t-1.02*s)+14*sin(4*t-s);
          break;
        }
        case 2:{ // 八重镜像。收紧时接近环，展开时相邻叶片反折。
          const a=8*t+1.28*s;
          const r=217+band*10+(25+61*bloom)*cos(a);
          const u=t+(.088+.173*bloom)*sin(a)-.12*s;
          x=r*cos(u);y=r*sin(u);
          break;
        }
        case 3:{ // 竖向倍频的李萨如曲线。两束线朝相反的方向穿过腰部。
          x=(237+bloom*29+band*17)*cos(t)+23*s*sin(3*t);
          y=(113+bloom*67)*sin(2*t+.65*s)+(107-bloom*87)*sin(t-.38*s);
          break;
        }
        default:{ // 六重内旋轮线，滑过时轮辐重组为互锁的花环。
          const r=209-bloom*43+band*14,b=46+bloom*78;
          x=r*cos(t+.116*s)+b*cos(5*t-.71*s);
          y=r*sin(t+.116*s)-b*sin(5*t-.71*s);
        }
      }
      field[at++]=x;field[at++]=y;
    }
  }
  cache.set(key,field);
  return field;
}
function markup(index){
  const paths=Array.from({length:count},(_,i)=>{
    const edge=i===0||i===count-1,hero=i===5||i===16;
    return `<path class="strand${hero?' silk':''}" id="strand-${i}" pathLength="1000" stroke-linejoin="round" stroke-width="${hero?1.55:edge?1.1:.84}" opacity="${hero ? .87 : edge ? .61 : .46}"/>`;
  }).join('');
  return `<g class="guilloche" data-pattern="${index%kinds}">${paths}
    <use href="#strand-5" class="glint"/>
    <use href="#strand-16" class="glint back-light"/>
  </g>`;
}
const identity={a:1,b:0,h:0,j:1,tx:0,ty:0};
function mount(group) {
  const paths=Array.from(group.querySelectorAll('.strand'));
  let base=Number(group.dataset.pattern);
  let shift=0,opening=.57,xGoal=0,yGoal=.57,grip=0,flutter=0;
  let wave=null;
  const vertices=new Array(samples);
  // 把指针反投影到雕花层，变形中心就始终在鼠标下方。
  function local(m,x,y){
    const det=m.a*m.j-m.b*m.h;
    x-=m.tx;y-=m.ty;
    return [(m.j*x-m.h*y)/det,(m.a*y-m.b*x)/det];
  }
  function draw(t,m,px,py,power){
    const [mx,my]=local(m,px,py);
    const now=base+shift,lo=Math.floor(now),fraction=now-lo;
    const f=fraction*fraction*(3-2*fraction);
    const a=basis(lo,0),b=basis(lo,1),c=basis(lo+1,0),d=basis(lo+1,1);
    const elapsed=wave?(t-wave.start)/950:1;
    if(elapsed>=1)wave=null;
    const width=172+grip*66+flutter*49,range=1/(width*width);
    let at=0;
    for(let j=0;j<count;j++){
      const band=j*2/(count-1)-1;
      const rise=clamp(opening+band*flutter*.42,0,1);
      const wa=(1-f)*(1-rise),wb=(1-f)*rise,wc=f*(1-rise),wd=f*rise;
      const tension=power*(.54+.19*band+grip*.37);
      const swirl=power*(.34+grip*.56+flutter*band*.8);
      for(let k=0;k<samples;k++){
        let x=a[at]*wa+b[at]*wb+c[at]*wc+d[at]*wd;at++;
        let y=a[at]*wa+b[at]*wb+c[at]*wc+d[at]*wd;at++;
        const u=mx-x,v=my-y;
        const q=1-(u*u+v*v)*range;
        if(q>0&&power>0){
          const pull=q*q;
          x+=pull*(tension*u-swirl*v);
          y+=pull*(tension*v+swirl*u);
        }
        if(wave){
          const dx=x-wave.x,dy=y-wave.y,dist=Math.sqrt(dx*dx+dy*dy);
          const z=(dist-elapsed*760+band*25)/78;
          if(Math.abs(z)<1){
            const hit=31*(1-elapsed)*(1-z*z)**2/Math.max(24,dist);
            x+=dx*hit;y+=dy*hit;
          }
        }
        vertices[k]=(k?'L':'M')+x.toFixed(1)+' '+y.toFixed(1);
      }
      paths[j].setAttribute('d',vertices.join('')+'Z');
    }
  }
  function home(){xGoal=0;yGoal=.57}
  function reset(){
    home();shift=grip=flutter=0;opening=yGoal;wave=null;
    draw(0,identity,0,0,0);
  }
  reset();
  return {
    aim(x,y){
      const next=clamp(x,-1,1)*1.62;
      const height=clamp(.57-y*.64,0,1);
      flutter=Math.min(1,flutter+.41*(Math.abs(next-xGoal)+Math.abs(height-yGoal)));
      xGoal=next;yGoal=height;
    },
    strike(t,m,x,y){
      const [u,v]=local(m,x,y);
      wave={start:t,x:u,y:v};
    },
    cycle(){
      // 点击只改底纹。补偿相位差避免点击瞬间跳帧。
      base=mod(base+1);shift-=1;group.dataset.pattern=String(base);
    },
    step(t,dt,m,x,y,power,grab){
      const ease=1-Math.exp(-.145*dt);
      shift+=(xGoal-shift)*ease;opening+=(yGoal-opening)*ease;
      grip+=(Number(grab)-grip)*ease;flutter*=Math.exp(-.122*dt);
      const moving=Math.abs(xGoal-shift)+Math.abs(yGoal-opening)+Math.abs(Number(grab)-grip)+flutter>.002;
      if(!moving){shift=xGoal;opening=yGoal;grip=Number(grab);flutter=0}
      draw(t,m,x,y,power);
      return moving||!!wave;
    },
    home,reset
  };
}
window.Engraving=Object.freeze({markup,mount});
})();
