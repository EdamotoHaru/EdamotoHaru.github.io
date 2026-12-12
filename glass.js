(() => {
  'use strict';
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const ease='cubic-bezier(.19,.72,.23,1)';
  const hinge='cubic-bezier(.56,.04,.24,1)';
  const rectToCenter=({left,top,width,height})=>({x:left+width/2,y:top+height/2,width,height,angle:-3});

  // 不创建正文副本。透明衬页上的蚀刻线翻过以后，看到的就是可操作的阅读页。
  function leaves(number,accent,dark){
    const serial=String(number).padStart(3,'0');
    const circles=Array.from({length:22},(_,i)=>
      `<ellipse cx="287" cy="239" rx="${156+i*1.5}" ry="${73+i}" transform="rotate(${8.18*i} 287 239)"/>`).join('');
    return `<div class="lift">
      <div class="folio-hinge">
        <div class="book-bed"></div>
        <div class="film film-grid">
          <svg viewBox="0 0 660 490" fill="none" stroke="currentColor">
            <path d="M46 39H596L623 66V450H46ZM287 15V470M20 239H642M90 429L517 18"/>
            <g opacity=".7">${circles}</g>
            <circle cx="287" cy="239" r="194" stroke-dasharray="1 9" stroke-width="6"/>
            <circle cx="287" cy="239" r="183" stroke="var(--accent)" stroke-width="2"/>
          </svg>
        </div>
        <div class="film film-index">
          <span>FILE　${serial}</span><i></i>
        </div>
        <div class="archive-lid">
          <div class="lid-interior"></div>
          <div class="lid-art">${CaseArt.draw(number,accent,dark)}<i></i></div>
        </div>
      </div>
    </div>`;
  }
  function flight(box,origin){
    const c=rectToCenter(box);
    // 从目录进入时用缩略图的外框，从画布进入时用倾斜书脊的实际中点和边长。
    const p=origin?.width>0?(origin.angle===undefined?rectToCenter(origin):origin):c;
    const dx=p.x-c.x,dy=p.y-c.y;
    const sx=p.width/c.width,sy=p.height/c.height;
    const pose=(x,y,a,w,h)=>`translate(${x}px,${y}px) rotateZ(${a}deg) scale(${w},${h})`;
    return [
      {offset:0,transform:pose(dx,dy,p.angle,sx,sy),opacity:.45,easing:'cubic-bezier(.25,.1,.52,.94)'},
      {offset:.36,transform:pose(dx*.73,dy*.75-c.height*.09,p.angle*.67,sx*.66+.37,sy*.4+.46),opacity:1,easing:ease},
      {offset:1,transform:pose(0,0,0,1,1),opacity:1}
    ];
  }
  function entry(page,source,number,accent,dark){
    if(page.classList.contains('still')||reduce.matches||!page.animate)return;
    const scope=new AbortController(),options={capture:true,passive:true,signal:scope.signal};
    const moves=[];
    const play=(el,frames,duration,delay=0,easing=ease)=>{
      const motion=el.animate(frames,{duration,delay,easing,fill:'both'});
      moves.push(motion);
      return motion;
    };
    const stage=document.createElement('div');
    stage.className='unfold';
    stage.setAttribute('aria-hidden','true');
    const rack=document.createElement('div');
    rack.className='departing';
    const old=source.field;
    old.removeAttribute('id');
    rack.append(old);
    rack.insertAdjacentHTML('beforeend','<div class="haze"></div>');
    if(source.glow)rack.append(source.glow);
    stage.innerHTML=leaves(number,accent,dark);
    stage.prepend(rack);
    page.append(stage);
    const q=s=>stage.querySelector(s);
    const lift=q('.lift'),holder=q('.folio-hinge'),box=lift.getBoundingClientRect();
    const pageBox=page.getBoundingClientRect();
    const geom=page.querySelector('.diagram');
    let reveal;
    function finish(){
      if(scope.signal.aborted)return;
      scope.abort();
      stage.remove();
      moves.splice(0).forEach(a=>a.cancel());
      old.width=old.height=1;
      reveal?.();
    }
    try{
      // 第一段，锁定当前书脊，抬起抽出。第二段，封面与两张衬页共用左侧实体铰链。
      play(rack,[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(9%) scale(.94)'}],540,50);
      play(lift,flight(box,source.spine),610,0,'linear');
      play(holder,[
        {transform:'translateX(0%) rotateX(19deg) rotateY(-15deg) rotateZ(-2deg) scale(1)',easing:ease},
        {offset:.34,transform:'translateX(0%) rotateX(4deg) rotateY(-9deg) rotateZ(-2deg) scale(1)',easing:hinge},
        {offset:.61,transform:'translateX(20%) rotateX(2deg) rotateY(-4deg) rotateZ(-1deg) scale(.98)',easing:'cubic-bezier(.42,0,.62,.94)'},
        {transform:'translateX(0%) rotateX(0deg) rotateY(0deg) rotateZ(0deg) scale(2.35)'}
      ],1450,0,'linear');
      play(q('.lid-art i'),[{transform:'translateX(-98%)'},{transform:'translateX(98%)'}],530,175);
      const sheets=[['.archive-lid',472,690,10],['.film-index',617,630,5],['.film-grid',742,620,2]];
      for(const [name,delay,duration,depth] of sheets){
        play(q(name),[
          {transform:`translateZ(${depth}px) rotateY(0deg)`},
          {transform:`translateZ(${depth}px) rotateY(-173deg)`}
        ],duration,delay,hinge);
      }
      // 正文和线条在同一视口内展开，缩放封面不会改变指针对应的图案坐标。
      const top=100*(box.top-pageBox.top)/pageBox.height;
      const left=100*(box.left-pageBox.left)/pageBox.width;
      play(geom,[
        {opacity:0,clipPath:`inset(${top}% ${left}% ${top}% ${left}%)`},
        {opacity:1,clipPath:'inset(0%)'}
      ],630,752,'cubic-bezier(.42,0,.28,1)');
      // 封面尚未移开时，点击只收起动画，避免误开底下的链接或按钮。
      play(stage,[{opacity:1},{opacity:0}],390,1060,'ease-in').onfinish=()=>stage.remove();
      for(const node of page.querySelectorAll('.head,.base')){
        play(node,[{opacity:0},{opacity:1}],410,1000);
      }
      play(page.querySelector('.leaf'),[{opacity:0},{opacity:1}],330,1030);
      reveal=Reveal.start(page,1210,470);
      for(const type of ['pointerdown','wheel','keydown','resize','pagehide'])window.addEventListener(type,finish,options);
      reduce.addEventListener('change',finish,options);
      document.addEventListener('visibilitychange',finish,options);
      // 动画结束或用户提前操作都立即释放旧画布与临时图层。
      const end=window.setTimeout(finish,1710);
      scope.signal.addEventListener('abort',()=>window.clearTimeout(end),{once:true});
    }catch(error){
      finish();
      console.warn('已跳过档案开合动效',error);
    }
    return finish;
  }
  window.Glass={entry};
})();
