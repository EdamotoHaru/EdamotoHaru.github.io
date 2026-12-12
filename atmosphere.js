(() => {
'use strict';
const {sin,cos,PI}=Math,TAU=PI*2;
const clamp=v=>Math.max(0,Math.min(1,v));
const tint=(rgb,a)=>`rgba(${rgb},${clamp(a)})`;
const mix=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k));
const gold=[182,105,9],honey=[255,196,77],pearl=[255,254,225];
const mint=[32,255,170],ice=[64,215,255],lilac=[170,124,255];
const palette=(x,t)=>mix(mix(mint,ice,(.5-.5*cos(x*10+t*.11))**2),lilac,
  (.5+.5*cos(x*7.8-1.18-t*.094))**2*.96);

// 星空使用固定的初始坐标。亮度随连续时间变化，画面里没有逐帧随机的噪点。
let seed=1031,seconds=0;
const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const stars=Array.from({length:180},(_,i)=>({
  u:random(),v:random()**1.15,phase:random()*TAU,speed:.23+random()*.28,
  size:i%13===0?2.4+random()*3:.45+random()*.84,upper:i%2===0
}));

function mount(page,dark,still,spine){
  const canvas=page.querySelector('.atmosphere'),ctx=canvas?.getContext('2d');
  if(!ctx)return;
  const detail=page.classList.contains('detail');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const texture=document.createElement('canvas'),pen=texture.getContext('2d');
  const white=dark?[221,255,252]:pearl;
  let w,h,pixels,compact,unit,alpha,count;
  let last=null,frame=0,stopped=false,paused=still;

  // 上下两道光幕从画面边缘起伏，丝线与流光共享同一条脊线。
  function bank(bottom){
    const t=seconds*(bottom?-.78:1);
    const offset=bottom?.36:0;
    const phase=.62*sin(t*.133+offset),bend=.9*sin(t*.094+1.8+offset);
    const amplitude=compact?.67:1;
    const base=(bottom?.186:.19)*amplitude-(detail?.027:0);
    const shift=bottom?-.28:0;
    const scale=detail?.88:1;
    const wiggle=.45*sin(t*.175+.9);
    function profile(x){
      const angle=(x+shift)*TAU;
      const z=angle+.16*sin(2*angle+phase-.7)+.11*sin(3*angle+1.6+bend);
      const a=.073*cos(z*1.03+phase-.53)+.036*sin(2.16*z-.7+bend)+.018*sin(3.3*z-1+wiggle);
      const b=.052*cos(z*1.45+.05+wiggle)+.028*sin(2.25*z+bend);
      return {rim:base+amplitude*scale*a,span:amplitude*scale*b,fold:.017*amplitude*sin(z*2.18+1+phase)};
    }
    const silk=(p,f)=>p.rim+f*p.span+f*f*p.fold;
    const hue=x=>dark?palette(x+(bottom?.4:0),t):gold;

    // 变宽的光帘在低分辨率画布上计算。边缘、丝线和星芒留到真实像素层绘制。
    const tw=texture.width,th=texture.height,depth=th/.5,data=pixels.data;
    for(let i=0;i<tw;i++){
      const u=i/(tw-1),p=profile(u);
      const [r,g,b]=dark?hue(u):honey;
      const swath=.56+.37*sin(8*u+phase+.1)+.07*sin(19*u+bend);
      const beam=.72+.14*sin(89*u+1.7*sin(18*u+t*.22))+.08*sin(163*u-t*.15)
        +.05*sin(325*u+2*sin(43*u+t*.18))+.04*cos(522*u+phase);
      const rise=(.125+.16*swath+.022*sin(34*u+t*.11))*amplitude;
      const width=Math.max(.01,Math.abs(p.span));
      for(let j=0,at=i*4;j<th;j++,at+=tw*4){
        const d=p.rim-j/depth;
        const veil=Math.max(0,1-Math.abs(d)/(d>0?rise:.05))**2;
        const haze=Math.max(0,1-Math.abs(d-.046)/.26)**2;
        const thread=Math.max(0,1-Math.abs(d)/(.014+width*.14))**2;
        const second=Math.max(0,1-Math.abs(d+.84*p.span)/(.021+width*.46))**2;
        const a=dark?
          (.17*haze+veil*beam*.59+.21*thread+.18*second)*(.56+.5*swath):
          (.17*haze+.2*veil+.24*thread+.14*second)*(.6+.44*swath);
        data[at]=r+thread*(dark?62:0);
        data[at+1]=g+thread*(dark?12:5);
        data[at+2]=b+thread*(dark?11:20);
        data[at+3]=255*a;
      }
    }
    pen.putImageData(pixels,0,0);
    ctx.save();
    if(bottom){ctx.translate(w,h);ctx.rotate(PI)}
    ctx.globalAlpha=alpha;
    ctx.drawImage(texture,0,0,w,h*.5);

    // 每根丝线有自己的弧度与粗细，渐变在交汇处收束为一条细亮边。
    const n=compact?84:148;
    const samples=Array.from({length:n+1},(_,i)=>profile(i/n));
    const ink=ctx.createLinearGradient(0,0,w,0);
    for(let j=0;j<=12;j++){
      const u=j/12;
      const light=.5+.5*cos(15*u+t*.25);
      ink.addColorStop(u,tint(dark?mix(hue(u),white,.22):mix(gold,[229,170,58],light),.43+.56*light));
    }
    function trace(f){
      ctx.beginPath();
      ctx.moveTo(0,h*silk(samples[0],f));
      for(let i=1;i<=n;i++){
        const y=silk(samples[i],f)*h;
        if(i===n){ctx.lineTo(w,y);break}
        ctx.quadraticCurveTo(i*w/n,y,(i+.5)*w/n,(y+silk(samples[i+1],f)*h)/2);
      }
    }
    const bands=detail?6:9;
    ctx.strokeStyle=ink;
    for(let i=-bands;i<=bands;i++){
      if(!i)continue;
      const f=i/bands;
      trace(f);
      ctx.globalAlpha=alpha*(i===-bands||i===bands?.68:.23+.16*cos(f*3));
      ctx.lineWidth=unit*(i===-bands?.99:.63);
      ctx.stroke();
    }
    trace(0);ctx.lineWidth=unit*1.45;ctx.globalAlpha=alpha*.95;ctx.stroke();
    ctx.lineWidth=unit*.72;ctx.strokeStyle=tint(white,.97);ctx.stroke();

    // 每道游光沿真实的丝线前进，光尾与曲率一致，离开屏幕后再回到起点。
    for(let j=0;j<3;j++){
      const f=[0,-1,1][j],speed=[17,26,35][j];
      const x=((seconds/speed+[.41,.8,.15][j]+(bottom?.28:0))%1)*1.36-.17;
      if(x<-.04||x>1.18)continue;
      const color=hue(x),y=h*silk(profile(x),f);
      const span=Math.min(.19,172/w);
      const tail=ctx.createLinearGradient((x-span)*w,0,x*w,0);
      tail.addColorStop(0,tint(color,0));
      tail.addColorStop(.62,tint(color,.92));
      tail.addColorStop(1,tint(white,1));
      ctx.beginPath();
      for(let k=0;k<=26;k++){
        const u=x-span*(1-k/26);
        ctx.lineTo(u*w,h*silk(profile(u),f));
      }
      ctx.strokeStyle=tail;ctx.globalAlpha=alpha;ctx.lineWidth=(j===0?2.4:1.65)*unit;ctx.stroke();
      gleam(x*w,y,unit*(j===0?8.6:5.4),color,detail?.94:1);
    }
    ctx.restore();
  }

  function gleam(x,y,r,color,strength){
    if(strength<=0)return;
    ctx.save();ctx.translate(x,y);
    const halo=ctx.createRadialGradient(0,0,0,0,0,r*5);
    halo.addColorStop(0,tint(white,1));halo.addColorStop(.125,tint(dark?color:honey,.82));
    halo.addColorStop(.44,tint(dark?color:honey,.22));halo.addColorStop(1,tint(color,0));
    ctx.globalAlpha=strength;ctx.fillStyle=halo;ctx.fillRect(-5*r,-5*r,10*r,10*r);
    ctx.scale(r,r);
    ctx.beginPath();ctx.moveTo(0,-1.4);
    ctx.quadraticCurveTo(.04,-.07,.84,0);
    ctx.quadraticCurveTo(.04,.07,0,1.4);
    ctx.quadraticCurveTo(-.04,.07,-.84,0);
    ctx.quadraticCurveTo(-.04,-.07,0,-1.4);
    if(!dark){ctx.strokeStyle=tint(gold,.94);ctx.lineWidth=1.16/r;ctx.stroke()}
    ctx.fillStyle=tint(white,1);ctx.fill();
    ctx.restore();
  }
  function dust(){
    const band=compact?.245:.36;
    for(let i=0;i<count;i++){
      const {u,v,phase,speed,size,upper}=stars[i];
      const x=w*u+unit*11*sin(phase+seconds*.09);
      const y=h*(upper?v*band:1-v*band)+unit*7*cos(phase+seconds*.16);
      const power=alpha*(1-.61*v)*(.68+.27*sin(phase+seconds*speed));
      const color=dark?mix(palette(u,seconds),white,.66):gold;
      if(size>2)gleam(x,y,size*unit,color,power);
      else{
        ctx.globalAlpha=power;ctx.fillStyle=tint(color,.97);
        ctx.beginPath();ctx.arc(x,y,size*unit,0,TAU);ctx.fill();
      }
    }
  }
  // 流星交替掠过上缘和下缘，头尾同时渐隐。缩放或切换页面时保留当前时相。
  const trailX=(index,k)=>w*(index>=2?.59-.72*k:1.16-.81*k);
  function meteor(pass,progress){
    const tick=(seconds+.82)/6.8;
    const index=pass??Math.floor(tick)%4,k=progress??(tick%1)*2.35;
    if(k>=1)return;
    const low=index%2!==0,side=index>=2;
    const x=trailX(index,k);
    const y=h*((low?(compact?.81:.74):-.048)+k*(low?.289:compact?.244:.34));
    const len=Math.min(w*.245,h*.39,292);
    const color=dark?(side?lilac:mint):gold;
    const a=Math.sin(PI*k)**2*alpha;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(-Math.atan2(h*(low?.289:compact?.244:.34),w*(side?.72:.81)));
    const tail=ctx.createLinearGradient(0,0,len,0);
    tail.addColorStop(0,tint(white,1));
    tail.addColorStop(.16,tint(dark?ice:gold,.95));
    tail.addColorStop(.57,tint(dark?lilac:honey,.55));
    tail.addColorStop(1,tint(color,0));
    ctx.strokeStyle=tail;
    for(const [thickness,strength] of [[14,.055],[6,.17],[1.5,.98]]){
      ctx.lineWidth=unit*thickness;ctx.globalAlpha=a*strength;
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(len,0);ctx.stroke();
    }
    for(let j=1;j<13;j++){
      const fraction=j/14;
      ctx.globalAlpha=a*(1-fraction)*.85;
      ctx.fillStyle=tint(j%2?color:white,1);
      ctx.beginPath();ctx.arc(len*fraction,unit*8*sin(j*41)*fraction,unit*(1.23-fraction),0,TAU);ctx.fill();
    }
    ctx.restore();
    gleam(x,y,unit*6.5,color,a);
  }
  // 按画面中当前选中书脊的实际长度和倾角折射流光，避免高光悬在已落下的盒子上。
  function glint(p){
    const pose=spine?.();
    if(!pose?.width||!pose.height)return;
    const q=clamp((p-.1)/.8);
    const power=(pose.exposure??1)*sin(PI*q)**2;
    if(power<.003)return;
    const box=canvas.getBoundingClientRect();
    const length=pose.width,thickness=pose.height;
    const x=length*(.5-q)*.91;
    const color=dark?mix(mint,lilac,.5+.5*cos(q*TAU)):honey;
    const r=length*.26;
    ctx.save();
    ctx.translate(pose.x-box.left,pose.y-box.top);ctx.rotate(pose.angle*PI/180);
    const highlight=ctx.createLinearGradient(x-r,0,x+r,0);
    for(const [stop,a] of [[0,0],[.32,.36],[.49,1],[.57,.85],[1,0]]){
      highlight.addColorStop(stop,tint(a>.8?white:color,a));
    }
    ctx.fillStyle=highlight;
    for(const [y,size,opacity] of [[0,1.23,.18],[0,.48,.65],[.37,.095,.95],[-.44,.078,1]]){
      ctx.globalAlpha=power*opacity;
      ctx.fillRect(-length/2,(y-size/2)*thickness,length,thickness*size);
    }
    gleam(x,thickness*.36,unit*7.8,color,power);
    gleam(x-length*.08,-thickness*.39,unit*3.5,dark?ice:gold,power*.94);
    ctx.restore();
  }
  function paint(){
    ctx.clearRect(0,0,w,h);
    bank(false);bank(true);dust();meteor();
  }
  // 首页只在流星经过时，短暂照亮同一侧的一段丝线。其余时间不绘制。
  let timer=0,pass=0,start=null;
  function glimpse(t){
    frame=0;
    if(!enabled())return;
    if(start===null)start=t;
    const p=(t-start)/1800;
    if(p>=1){
      canvas.style.opacity='0';
      ctx.clearRect(0,0,w,h);
      pass=(pass+1)%4;
      schedule(12000+Math.random()*6000);
      return;
    }
    if(last===null||t-last>=16){
      if(last!==null)seconds+=Math.min(64,t-last)/1000;
      last=t;
      const bottom=pass%2===1;
      ctx.clearRect(0,0,w,h);
      bank(bottom);
      const x=trailX(pass,p);
      const mask=ctx.createLinearGradient(x-w*.34,0,x+w*.52,0);
      mask.addColorStop(0,'transparent');
      mask.addColorStop(.4,'#000');
      mask.addColorStop(1,'transparent');
      ctx.save();
      ctx.globalCompositeOperation='destination-in';
      ctx.globalAlpha=.76;ctx.fillStyle=mask;ctx.fillRect(0,0,w,h);
      ctx.restore();
      meteor(pass,p);glint(p);
      canvas.style.opacity=String(sin(PI*p)**2);
    }
    frame=requestAnimationFrame(glimpse);
  }
  function schedule(delay){
    start=last=null;
    timer=setTimeout(()=>{
      timer=0;
      if(enabled())frame=requestAnimationFrame(glimpse);
    },delay);
  }
  function enabled(){
    return !stopped&&!paused&&!reduce.matches&&!document.hidden&&page.isConnected&&w>0&&h>0;
  }
  function run(t){
    frame=0;
    if(!enabled())return;
    if(last===null)last=t;
    const elapsed=t-last;
    if(elapsed>=32){
      seconds+=Math.min(64,elapsed)/1000;
      last=t;paint();
    }
    frame=requestAnimationFrame(run);
  }
  function sync(){
    if(frame)cancelAnimationFrame(frame);
    clearTimeout(timer);
    last=null;frame=timer=0;
    // 开档时旧画布会随书架一起淡出，保留交接瞬间的透明度。
    if(!detail&&!stopped)canvas.style.opacity='0';
    if(!enabled())return;
    if(detail)frame=requestAnimationFrame(run);
    else schedule(4500);
  }
  function resize(){
    if(stopped)return;
    const width=page.clientWidth,height=page.clientHeight;
    if(!width||!height){w=h=0;sync();return}
    const ratio=Math.min(window.devicePixelRatio||1,2,Math.sqrt(2600000/(width*height)));
    if(w===width&&h===height&&canvas.width===Math.round(width*ratio))return;
    w=width;h=height;
    compact=w<h||w<700;
    unit=Math.max(.78,Math.min(1.45,Math.sqrt(w*h/890000)));
    count=Math.round(Math.max(54,Math.min(stars.length,w*h/6600)));
    alpha=detail?(dark?.84:.88):1;
    canvas.width=Math.max(1,Math.round(w*ratio));canvas.height=Math.max(1,Math.round(h*ratio));
    ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    texture.width=Math.max(160,Math.min(660,Math.round(w*.5)));
    texture.height=Math.max(88,Math.min(206,Math.round(h*.22)));
    pixels=pen.createImageData(texture.width,texture.height);
    if(detail)paint();
    if(detail||(!frame&&!timer))sync();
  }
  const observer=new ResizeObserver(resize);
  observer.observe(page);
  document.addEventListener('visibilitychange',sync);
  reduce.addEventListener('change',sync);
  resize();
  return {
    pause(){paused=true;sync()},
    play(){paused=false;sync()},
    stop(){
      stopped=true;sync();observer.disconnect();
      document.removeEventListener('visibilitychange',sync);
      reduce.removeEventListener('change',sync);
    }
  };
}
window.Atmosphere=Object.freeze({mount});
})();
