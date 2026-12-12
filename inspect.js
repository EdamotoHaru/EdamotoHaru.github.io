(() => {
  'use strict';

  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
  const icon = path => '<svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="' + path + '"/></svg>';
  const splitIcon = icon('M2 7 12 2l10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5');
  const resetIcon = icon('M4.2 10a8 8 0 1 1 .7 6M4 4v6h6');
  const spinIcon = icon('M9 3h6v18H9ZM6.5 7.5C0 9 0 14 6 16m11.5-8.5C24 9 24 14 18 16m.5-3.5L17 16l3.8 1.2');
  const stopIcon = icon('M8 4v16M16 4v16');
  const panel = [[25,19],[630,19],[639,28],[639,451],[631,459],[30,459],[20,449],[20,24]];
  const tray = [[64,48],[583,48],[610,75],[610,394],[574,430],[59,430],[49,420],[49,102],[64,87]];
  const circle = (x, y, r, count) => Array.from({length:count}, (_, i) => {
    const angle = i * 2 * Math.PI / count;
    return [x + Math.cos(angle)*r, y + Math.sin(angle)*r];
  });

  // 每条轮廓边都有独立的侧壁。内外壁在侧视角也能看见，圆环的孔保持贯通。
  function sides(layer, points, depth, glass = false, inward = false) {
    points.forEach(([x,y], i) => {
      const [u,v] = points[(i + 1) % points.length];
      const angle = Math.atan2(v - y, u - x);
      const edge = document.createElement('i');
      edge.className = glass ? 'sp-glass' : 'sp-edge';
      edge.style.width = Math.hypot(u-x, v-y) + .5 + 'px';
      edge.style.height = depth + 'px';
      edge.style.transform = 'translate3d('+x+'px,'+y+'px,'+(-depth)+'px) rotateZ('+angle+'rad) rotateX(90deg)';
      const light = (inward ? -1 : 1)*Math.cos(angle + .73);
      edge.style.setProperty('--shine', (51 + 39*light).toFixed(1)+'%');
      layer.append(edge);
    });
  }

  function buildModel(model, number, accent, dark) {
    const parts = [];
    // CaseArt 每次绘制都会生成一套唯一的 defs，避免渐变或螺栓引用跨 SVG。
    // 按独立几何组切开，保留各组原有的渐变、反光、螺丝与铭牌。
    function layer(name, z, spread, from, to) {
      const el = document.createElement('div');
      el.className = 'sp-part sp-' + name;
      el.innerHTML = CaseArt.draw(number,accent,dark);
      const svg = el.firstElementChild;
      const nodes = Array.from(svg.children);
      nodes.forEach((node,i) => {
        if (i && (i < from || i > to)) node.remove();
      });
      model.append(el);
      parts.push({el,z,spread});
      return {el,svg,nodes};
    }
    const base = layer('base',-19,-247,1,8);
    sides(base.el,panel,9);
    // 实心背板阻挡背面透视。面板与标签仍使用原始 CaseArt 的透明材质。
    const back = base.nodes[5].cloneNode(false);
    back.setAttribute('fill',dark ? '#304144' : '#e3dfd6');
    base.svg.insertBefore(back,base.nodes[5]);
    const inset = layer('tray',-13,-140,9,15);
    sides(inset.el,tray,5,true);
    layer('conduits',-6,-73,16,19);
    const main = layer('primary',11,0,20,20);
    const small = layer('secondary',12,58,21,22);
    for (const [el,x,y,outer,inner] of [[main.el,274,269,121,73],[small.el,476,177,71,25]]) {
      sides(el,circle(x,y,outer,40),15);
      sides(el,circle(x,y,inner,28),15,false,true);
    }
    const lid = layer('lid',20,157,23,25);
    const rim = lid.nodes[5].cloneNode(false);
    rim.setAttribute('fill-opacity','.12');
    rim.setAttribute('stroke-width','2');
    lid.svg.insertBefore(rim,lid.nodes[23]);
    sides(lid.el,panel,5,true);
    layer('pins',22,218,26,28);
    const label = layer('tag',23,261,29,29);
    sides(label.el,[[89,67],[213,67],[213,122],[89,122]],1.6);
    return parts;
  }

  let active;
  function open(number, accent, dark = false) {
    if (active?.open) return;
    const n = Math.max(1,Math.trunc(Number(number)) || 1);
    const serial = String(n).padStart(3,'0');
    const dialog = document.createElement('dialog');
    dialog.className = 'specimen';
    dialog.dataset.theme = dark ? 'dark' : 'light';
    if (/^#[a-f0-9]{6}$/i.test(accent)) dialog.style.setProperty('--sp-tone',accent);
    dialog.setAttribute('aria-label','档案盒模型检视 NO.'+serial);
    const button = (id, text, mark) => '<button type="button" class="sp-'+id+'" title="'+text+'" aria-label="'+text+'">'+mark+'</button>';
    dialog.innerHTML = `
      <div class="sp-space" aria-hidden="true">
        <div class="sp-dial"></div><div class="sp-shadow"></div>
        <div class="sp-model"></div>
      </div>
      <div class="sp-heading">
        <small><i></i>ARCHIVE &nbsp;/&nbsp; NO.${serial}</small>
        <div class="sp-number">360<span>°</span></div>
        <h2>档案盒检视</h2>
      </div>
      ${button('close','关闭检视',icon('M4 4l16 16M20 4 4 20')+'<span>关闭</span>')}
      <div class="sp-hud">
        <div class="sp-guide"><strong>拖动旋转</strong><span class="sp-pointer">滚轮缩放</span><span class="sp-touch">双指缩放</span></div>
        <div class="sp-tools">
          ${button('rotate','自动旋转',spinIcon+'<span>旋转</span>')}
          ${button('split','拆解模型',splitIcon+'<span>拆解</span>')}
          ${button('reset','复位 (R)',resetIcon+'<span>复位</span>')}
        </div>
        <div class="sp-zoom">
          ${button('minus','缩小',icon('M4 12h16'))}
          <span>100%</span>
          ${button('plus','放大',icon('M4 12h16M12 4v16'))}
        </div>
      </div>`;
    const q = selector => dialog.querySelector('.sp-'+selector);
    const space = q('space'), model = q('model');
    const parts = buildModel(model,n,accent,dark);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const points = new Map();
    let w=1,h=1,fit=1,frame=0,last=0,spin=false,split=false,velocity=0;
    const state = {yaw:-20,pitch:14,scale:1,separation:0};
    const target = {...state};
    const zoomText = q('zoom').querySelector('span');
    const nearest = angle => state.yaw + ((angle-state.yaw)%360+540)%360 - 180;
    function render(now) {
      frame = 0;
      const dt = Math.max(1,Math.min(36,now - last || 16));
      last = now;
      if (spin) target.yaw += dt * .021;
      if (velocity && !points.size && !spin) {
        target.yaw += velocity * dt;
        velocity *= Math.exp(-dt/175);
        if (Math.abs(velocity) < .001 || reduce.matches) velocity = 0;
      }
      let moving = false;
      for (const key of Object.keys(state)) {
        const delta = target[key] - state[key];
        if (reduce.matches || points.size || Math.abs(delta) < .0005) state[key] = target[key];
        else {
          state[key] += delta*(1-Math.exp(-dt/(key === 'separation' ? 145 : 80)));
          moving = true;
        }
      }
      const {yaw,pitch,scale,separation} = state;
      const ratio = fit * scale * (1 - .18 * separation);
      model.style.transform = 'scale3d('+[ratio,ratio,ratio].join(',')+') rotateX('+pitch+'deg) rotateY('+yaw+'deg)';
      for (const {el,z,spread} of parts) {
        el.style.transform = 'translateZ(' + (z + (spread-z)*separation) + 'px)';
      }
      q('shadow').style.transform = 'translate(-50%, -50%) scaleX(' + (.5+.5*Math.abs(Math.cos(yaw*Math.PI/180))+.1*separation) + ')';
      const label = Math.round(scale*100)+'%';
      if (label !== zoomText.textContent) zoomText.textContent=label;
      if (moving || spin || velocity) schedule();
    }
    function schedule() {
      if (!frame && dialog.open) frame=requestAnimationFrame(render);
    }
    function resize() {
      w=space.clientWidth; h=space.clientHeight;
      fit=Math.min(w*(w < 760 ? .94 : .73)/660,h*.69/490);
      space.style.perspective = Math.max(900,fit*1950)+'px';
      dialog.style.setProperty('--sp-size',fit*660+'px');
      schedule();
    }
    function rotate(value) {
      spin=value; velocity=0;
      const el=q('rotate');
      el.setAttribute('aria-pressed',String(spin));
      el.setAttribute('aria-label',el.title=spin?'暂停旋转':'自动旋转');
      el.innerHTML=(spin?stopIcon:spinIcon)+'<span>'+(spin?'暂停':'旋转')+'</span>';
      schedule();
    }
    function separate(value) {
      rotate(false); split=value;
      target.separation=split?1:0;
      target.yaw=nearest(split?(w<h ? -31 : -51):-20);
      target.pitch=split?(w<h ? 47 : 21):14;
      target.scale=1;
      const el=q('split');
      el.setAttribute('aria-pressed',String(split));
      el.setAttribute('aria-label',el.title=split?'重组模型':'拆解模型');
      el.querySelector('span').textContent=split?'重组':'拆解';
      schedule();
    }
    function zoom(value) {
      target.scale=clamp(value,.55,2.6);
      schedule();
    }
    const distance = () => {
      const [a,b]=points.values();
      return Math.max(1,Math.hypot(b.x-a.x,b.y-a.y));
    };
    space.onpointerdown = e => {
      if (e.button!==0 || points.size>=2) return;
      if (spin) rotate(false);
      velocity=0;
      space.setPointerCapture(e.pointerId);
      points.set(e.pointerId,{x:e.clientX,y:e.clientY,time:e.timeStamp});
      space.classList.add('sp-drag');
    };
    space.onpointermove = e => {
      const p=points.get(e.pointerId);
      if (!p) return;
      const before=points.size===2 ? distance() : 0;
      const dx=e.clientX-p.x, dy=e.clientY-p.y, dt=e.timeStamp-p.time;
      points.set(e.pointerId,{x:e.clientX,y:e.clientY,time:e.timeStamp});
      if (before) { zoom(target.scale*distance()/before); return; }
      const speed=clamp(225/(fit*660),.22,.6);
      target.yaw+=dx*speed;
      target.pitch=clamp(target.pitch-dy*speed,-88,88);
      velocity=reduce.matches ? 0 : clamp(dx*speed/Math.max(dt,10),-.32,.32);
      schedule();
    };
    function release(e) {
      const p=points.get(e.pointerId);
      if (!p) return;
      if (e.type!=='pointerup' || e.timeStamp-p.time>75 || points.size>1) velocity=0;
      points.delete(e.pointerId);
      if (!points.size) space.classList.remove('sp-drag');
      schedule();
    }
    space.onlostpointercapture=space.onpointercancel=space.onpointerup=release;
    space.addEventListener('wheel', e => {
      e.preventDefault();
      zoom(target.scale*Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-140,140)*.0018));
    },{passive:false});
    q('minus').onclick=()=>zoom(target.scale/1.2);
    q('plus').onclick=()=>zoom(target.scale*1.2);
    q('rotate').onclick=()=>rotate(!spin);
    q('split').onclick=()=>separate(!split);
    q('reset').onclick=space.ondblclick=()=>separate(false);
    q('close').onclick=()=>dialog.close();
    dialog.addEventListener('keydown', e => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
      switch (e.key.toLowerCase()) {
        case 'arrowleft': case 'arrowright':
          rotate(false); target.yaw+=e.key==='ArrowLeft'?-12:12; break;
        case 'arrowup': case 'arrowdown':
          rotate(false); target.pitch=clamp(target.pitch+(e.key==='ArrowUp'?10:-10),-88,88); break;
        case '=': case '+': zoom(target.scale*1.2); break;
        case '-': zoom(target.scale/1.2); break;
        case 'r': case '0': case 'home': separate(false); break;
        case 'd': separate(!split); break;
        default: return;
      }
      e.preventDefault(); e.stopPropagation(); schedule();
    });
    dialog.addEventListener('close',() => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize',resize);
      dialog.remove();
      if (active===dialog) active=null;
    },{once:true});
    document.body.append(dialog); active=dialog;
    dialog.showModal();
    window.addEventListener('resize',resize);
    resize(); separate(false);
  }

  window.Specimen=Object.freeze({open});
})();
