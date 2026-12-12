(() => {
  'use strict';
  // 两束切线从主轨道伸向屏幕外，远处较轻，近处以黄铜色标出游丝。
  // 在各自的三次曲线上插值，不依赖屏幕宽高比，四条边始终有出画的线条。
  const count=32;
  const subpixel=value=>Math.round(value*100)/100;
  const run=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  // 每根线保留自己的相位。上下两束的相位沿反方向推进，每帧只求两组正弦、余弦。
  const bands=Array.from({length:count},(_,i)=>{
    const f=i/(count-1),wave=Math.sin(f*Math.PI);
    const amplitude=13+2*wave;
    const phase=a=>[amplitude*Math.cos(a),amplitude*Math.sin(a)];
    return {wave,a:Math.round(f*306),b:Math.round(f*215),
      upper:phase((f-.5)*1.36),lower:phase(.24-(f-.5)*1.4)};
  });
  function motion(seconds,period){
    const t=2*Math.PI*(seconds%period)/period;
    // 减去起点值，传入 0 秒时每根线都落在原来的轮廓上。
    const s=Math.sin(t),c=Math.cos(t)-1;
    return ([x,y])=>subpixel(s*x+c*y);
  }
  function markup(){
    const strand=(i)=>{
      const f=i/(count-1);
      const major=i===6||i===26;
      return `<path stroke="${major?'var(--brass)':'currentColor'}" stroke-width="${major?1.4:i%6?.63:.94}" opacity="${major?.83:.24+.23*Math.sin(f*Math.PI)}" vector-effect="non-scaling-stroke"/>`;
    };
    return `<svg class="drift" viewBox="0 0 1500 950" preserveAspectRatio="none" fill="none" stroke="currentColor">
      <g opacity=".47" stroke-width=".8">
        <path d="M540 -45L1540 380M449 -43L1510 406M34 996L1512 627M-10 922L1505 572" stroke-dasharray="2 6"/>
        <path d="M891 -20L1520 480M-20 805L1392 990M1040 -10L1534 522M545 970L1530 699"/>
        <circle cx="1600" cy="278" r="423"/><circle cx="1600" cy="278" r="429" stroke-dasharray="1 7" stroke-width="7"/>
        <circle cx="1270" cy="1210" r="468" stroke-dasharray="1 4"/><circle cx="1270" cy="1210" r="453"/>
      </g>
      <g class="sweep">${run(count,strand)}</g>
      <g class="sweep">${run(count,strand)}</g>
    </svg>`;
  }
  function mount(svg,index){
    const [top,bottom]=[...svg.querySelectorAll('.sweep')].map(group=>[...group.children]);
    const bias=[0,1,-1,.52][index%4];
    // 保留亚像素精度，避免一整束细线在同一个整数边界突然挪动。
    let lastU,lastV,lastTime;
    const cache=new Map();
    function paint(path,d){
      if(cache.get(path)===d)return;
      cache.set(path,d);
      path.setAttribute('d',d);
    }
    // 共同移动端点，不同相位移动控制柄。指针经过时两束曲线会分离、交织再归拢。
    function draw(dx=0,dy=0,turn=0,idleSeconds=0){
      const u=subpixel(125*dx+turn*.85),v=subpixel(125*dy+bias*57+turn*1.4);
      const time=idleSeconds%96;
      if(u===lastU&&v===lastV&&time===lastTime)return;
      lastU=u;lastV=v;lastTime=time;
      const above=motion(time,24),below=motion(time,32);
      for(let i=0;i<count;i++){
        const {wave,a,b,upper,lower}=bands[i];
        const arch=subpixel(wave*(132+v*.42)),n=subpixel(wave*u);
        const up=above(upper),down=below(lower);
        // 控制柄跟随中段，保持 S 接缝切线连续，屏外两端固定。
        paint(top[i],`M${321+a} -420 C${504+u+a} ${488-b+v+up} ${936+n-b} ${-77+b-arch+up} ${1130+n} ${104-v+b*.31+up} S${1440+u} ${-45+a-arch+up} 1820 ${152-b}`);
        paint(bottom[i],`M${106-a} 1240 C${582-u} ${640+v+b+down} ${670+n} ${613+arch+b+down} ${1014-u} ${810+v-b*.31+down} S${1472-u+n} ${900-a-arch+down} 1820 ${508+a-v}`);
      }
    }
    draw();
    return draw;
  }
  window.Filaments={markup,mount};
})();
