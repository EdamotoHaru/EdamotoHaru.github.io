(() => {
  'use strict';
  // 底座坐标与 CaseArt 的 660 × 490 图纸相同。所有深度变化都在玻璃层上进行，
  // 保持正文分栏和缩放独立。玻璃的入场和收纳共用同一条路径。
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const ease='cubic-bezier(.21,.76,.24,1)';
  const permitted=el=>el && !el.closest('.still') && !reduce.matches && !!el.animate;
  const center=r=>({x:r.left+r.width/2,y:r.top+r.height/2});
  function frame(number,color,dark){
    return `<div class="exhibit" aria-hidden="true">
      <div class="instrument">
        <div class="case-face">
          ${CaseArt.draw(number,color,dark)}
          <i class="coat"><i class="case-shine"></i></i><i class="diffuser"></i>
          <svg class="register" viewBox="0 0 660 490" fill="none" stroke="currentColor" stroke-width="1.4">
            <path class="join" pathLength="1" d="M65 432L594 50"/><path class="join" pathLength="1" d="M594 50L65 432"/>
            <path class="brackets" d="M42 68V40H70M590 40H617V68M42 405V432H70M590 432H617V405"/>
            <circle cx="330" cy="241" r="6" fill="var(--accent)" stroke="none"/>
          </svg>
        </div>
      </div>
    </div>`;
  }
  function flight(rect,spine){
    const c=center(rect);
    const sx=spine.width/rect.width,sy=spine.height/rect.height;
    const dx=spine.x-c.x,dy=spine.y-c.y;
    const transform=(x,y,a,w,h)=>`translate(${x}px,${y}px) rotate(${a}deg) scale(${w},${h})`;
    return [
      {offset:0,transform:transform(dx,dy,spine.angle,sx,sy),opacity:.28,easing:'cubic-bezier(.32,.05,.54,.93)'},
      {offset:.32,transform:transform(dx*.82,dy*.78-rect.height*.16,spine.angle*.63,sx*.78+.24,.52),opacity:1,easing:ease},
      {offset:1,transform:transform(0,0,0,1,1),opacity:1}
    ];
  }
  function entry(page,source) {
    if(!permitted(page))return;
    const carrier=page.querySelector('.instrument');
    const shell=page.querySelector('.case-face');
    const moves=[];
    const play=(el,frames,duration,delay=0,easing=ease)=>{
      const animation=el.animate(frames,{duration,delay,easing,fill:'backwards'});
      moves.push(animation);
      return animation;
    };
    // 上一帧的画布留在原画幅上淡出，同时将指针实际选中的那一根书脊送往读区。
    let old=source?.field;
    function discardCanvas(){
      if(!old)return;
      old.remove();
      old.width=old.height=1;
      old=null;
    }
    if(old){
      old.removeAttribute('id');
      old.setAttribute('aria-hidden','true');
      old.className='departing';
      page.prepend(old);
      play(old,[{opacity:.93},{opacity:0,transform:'scale(1.12) translateY(7%)'}],470).onfinish=discardCanvas;
    }
    if(source?.spine)play(carrier,flight(carrier.getBoundingClientRect(),source.spine),675,0,'linear');
    else play(carrier,[{opacity:0,transform:'translateY(6%) scale(.92)'},{opacity:1,transform:'none'}],465);
    const scanAt=source?.spine?240:30;
    const clearAt=scanAt+405;
    play(shell.querySelector('.diffuser'),[
      {clipPath:'polygon(0 0,100% 0,100% 100%,0 100%)',opacity:1},
      {clipPath:'polygon(0 100%,100% 112%,100% 100%,0 100%)',opacity:.7}
    ],530,clearAt);
    play(shell.querySelector('.register'),[{opacity:0},{opacity:.95,offset:.14},{opacity:.95,offset:.78},{opacity:0}],490,scanAt);
    for(const line of shell.querySelectorAll('.join')){
      play(line,[{strokeDashoffset:'.5'},{strokeDashoffset:'0',offset:.49},{strokeDashoffset:'0',offset:.63},{strokeDashoffset:'-.5'}],440,scanAt,'ease-in-out');
    }
    const last=play(page.querySelector('.diagram'),[{opacity:0},{opacity:.96}],600,clearAt+60);
    play(page.querySelector('.leaf'),[{opacity:0},{opacity:1}],290,scanAt+50);
    play(page.querySelector('.view-tools'),[{opacity:0},{opacity:1}],390,clearAt);
    const uncover=Reveal.start(page,clearAt,620);
    const listeners=new AbortController();
    function finish(){
      listeners.abort();
      discardCanvas();
      moves.splice(0).forEach(move=>move.cancel());
      uncover();
    }
    for(const type of ['pointerdown','wheel','keydown','resize','pagehide']){
      window.addEventListener(type,finish,{capture:true,passive:true,signal:listeners.signal});
    }
    reduce.addEventListener('change',finish,{signal:listeners.signal});
    // 入场后的正常交互不留任何遮罩，也不保留旧画布。
    last.finished.then(finish,()=>{});
    return finish;
  }
  function exit(landing,spine,carrier){
    if(!carrier||!spine||!permitted(landing))return;
    const node=document.createElement('div');
    node.className='exhibit stow';
    node.setAttribute('aria-hidden','true');
    node.append(carrier);landing.append(node);
    const back=carrier.animate(flight(carrier.getBoundingClientRect(),spine),{direction:'reverse',duration:480});
    back.onfinish=back.oncancel=()=>node.remove();
  }
  // 同一个表盘从盒内展开。先求两个布局下的圆心，播放期间保留原文章节点及页码。
  function expand(page,open,measure){
    const sky=page.querySelector('.sky'),holder=page.querySelector('.diagram');
    const model=page.querySelector('.instrument');
    const before=sky.getBoundingClientRect();
    holder.getAnimations().forEach(a=>a.cancel());
    model.getAnimations().forEach(a=>a.cancel());
    page.classList.toggle('spread',open);
    // 在应用过渡变换之前采样终点，否则悬停和点击会继续使用旧的圆心及缩放。
    measure();
    const next=sky.getBoundingClientRect();
    if(!permitted(page)||!next.width)return;
    const from=center(before),to=center(next);
    const bounds=page.getBoundingClientRect();
    const origin=`${to.x-bounds.left}px ${to.y-bounds.top}px`;
    holder.animate([
      {transform:`translate(${from.x-to.x}px,${from.y-to.y}px) scale(${before.width/next.width})`,transformOrigin:origin,opacity:.55},
      {transform:'none',transformOrigin:origin,opacity:.96}
    ],{duration:695,easing:ease});
    model.animate([{opacity:1,transform:'none'},{opacity:0,transform:'scale(.78) rotate(-7deg)'}],
      {duration:440,direction:open?'normal':'reverse',easing:'ease-in-out'});
  }
  window.Glass={frame,entry,exit,expand};
})();
