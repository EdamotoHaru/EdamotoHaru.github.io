(() => {
  'use strict';
  const noop = () => {};
  const active = new WeakMap();
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');

  // 只读文字节点的行框。Range 直接返回分栏、换行和滚动后的视口位置。
  function measure(box) {
    const frame = box.getBoundingClientRect();
    const rows = [], range = document.createRange();
    const visible = r => r.height > 0 && r.width > 0 &&
      r.left < frame.right && r.right > frame.left && r.top < frame.bottom && r.bottom > frame.top;
    let budget = 1600;
    function add(rect, image) {
      if (!visible(rect)) return;
      const left = Math.max(0, rect.left - frame.left);
      const top = Math.max(0, rect.top - frame.top);
      const right = Math.min(frame.width, rect.right - frame.left);
      const bottom = Math.min(frame.height, rect.bottom - frame.top);
      const last = rows[rows.length - 1];
      // 粗体、链接、行内代码各自有行框，在同一基线附近合并。
      if (!image && last && !last.image &&
          Math.min(last.bottom,bottom)-Math.max(last.top,top) >
            .6 * Math.min(last.bottom-last.top,bottom-top)) {
        last.left = Math.min(last.left,left);
        last.right = Math.max(last.right,right);
        last.top = Math.min(last.top,top);
        last.bottom = Math.max(last.bottom,bottom);
      } else rows.push({left,top,right,bottom,image});
    }
    function visit(el) {
      if (el.localName === 'img') return add(el.getBoundingClientRect(),el);
      const nodes = el.childNodes;
      // 从长列表中定位可见分栏的第一个段落，避免回看所有前页。
      let start = 0, end = nodes.length;
      while (end-start > 80 && box.scrollLeft > 0) {
        const mid = (start+end) >>> 1;
        const next = nodes[mid].nodeType === 1 ? nodes[mid] : nodes[mid].nextElementSibling;
        if (!next || !next.getClientRects().length) break;
        if (next.getBoundingClientRect().right <= frame.left) start = mid+1;
        else end = mid;
      }
      for (let i=start; i<nodes.length && --budget>0 && rows.length<100; i++) {
        const node = nodes[i];
        if (node.nodeType === 1) {
          const rect = node.getBoundingClientRect();
          if (rect.left >= frame.right) break;
          if (visible(rect)) visit(node);
        } else if (node.nodeType === 3 && node.length && !/^\s*$/.test(node.data)) {
          // 极长单段按字符二分至当前列，避免整篇文章生成数万行 DOMRect。
          let first = 0, last = node.length;
          if (last > 8192) {
            while (last-first > 2048 && box.scrollLeft > 0) {
              const mid = (first+last) >>> 1;
              range.setStart(node,mid);
              range.setEnd(node,mid+1);
              if (range.getBoundingClientRect().right < frame.left) first = mid;
              else last = mid;
            }
          }
          range.setStart(node,first);
          range.setEnd(node,Math.min(node.length,first+16384));
          for (const r of range.getClientRects()) {
            if (r.left >= frame.right) break;
            add(r);
          }
        }
      }
    }
    visit(box);
    return rows.sort((a,b) => a.top-b.top || a.left-b.left);
  }

  function start(page, delayMs=0, durationMs=610) {
    active.get(page)?.();
    const leaf = page?.querySelector('.leaf');
    const box = leaf?.querySelector('#body-page');
    const skip = () => !page.isConnected || page.matches('.still,.orbit-paused') || reduced?.matches;
    if (!box || skip() || !box.animate || !(durationMs>0)) return noop;
    const delay = Math.max(0,delayMs);
    const layer = document.createElement('div');
    layer.setAttribute('aria-hidden','true');
    layer.style.cssText = 'position:absolute;inset:0;overflow:hidden;pointer-events:none;user-select:none;z-index:2;contain:strict';
    const controller = new AbortController();
    const options = {capture:true,passive:true,signal:controller.signal};
    const animations = [];
    const left = box.scrollLeft, top = box.scrollTop;
    const started = performance.now();
    let timer, frame, observer;
    function clear() {
      animations.splice(0).forEach(a=>a.cancel());
      layer.replaceChildren();
    }
    function stop() {
      if (controller.signal.aborted) return;
      controller.abort();
      observer?.disconnect();
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      clear();
      layer.remove();
      active.delete(page);
    }
    function draw() {
      const elapsed = performance.now()-started;
      if (skip() || elapsed >= delay+durationMs) return stop();
      const rows = measure(box);
      clear();
      const spread = Math.min(durationMs*.52,Math.max(0,rows.length-1)*55);
      const length = durationMs-spread;
      rows.forEach(({left,right,top,bottom,image},i) => {
        const wait = delay + spread*i/Math.max(1,rows.length-1) - elapsed;
        if (wait <= -length) return;
        const timing = {duration:length,delay:wait,fill:'both',easing:'cubic-bezier(.54,.03,.76,.58)'};
        if (image) {
          animations.push(image.animate([
            {opacity:0,clipPath:'inset(0 0 13% 0)'}, {opacity:1,clipPath:'inset(0)'}
          ],{...timing,easing:'cubic-bezier(.2,.65,.23,1)'}));
          return;
        }
        const mask = document.createElement('div');
        const bar = document.createElement('div');
        mask.style.cssText = 'position:absolute;overflow:hidden;pointer-events:none';
        Object.assign(mask.style,{left:(left-1)+'px',top:(top-1)+'px',
          width:(right-left+2)+'px',height:(bottom-top+2)+'px'});
        // 外框固定、墨条滑出，金色前缘保持恒定宽度。
        bar.style.cssText = 'height:100%;background:linear-gradient(90deg,#e7bd68 0 2px,#202826 2px);pointer-events:none';
        mask.append(bar);
        layer.append(mask);
        animations.push(bar.animate([{transform:'translateX(0)'},{transform:'translateX(101%)'}],timing));
      });
    }
    function reflow() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    }
    active.set(page,stop);
    try {
      for (const type of ['keydown','pointerdown','touchstart','wheel','resize','pagehide','scroll']) {
        window.addEventListener(type,event=>{
          if (type==='scroll' && event.target===box && left===box.scrollLeft && top===box.scrollTop) return;
          stop();
        },options);
      }
      document.addEventListener('visibilitychange',stop,options);
      reduced?.addEventListener?.('change',stop,options);
      box.addEventListener('load',reflow,options);
      document.fonts?.addEventListener?.('loadingdone',reflow,options);
      observer = new MutationObserver(changes=>{
        if (skip() || changes.some(c=>c.target===box && c.type==='childList' ||
            c.target===page && c.attributeName==='style')) stop();
        else if (changes.some(c=>c.target===box && c.oldValue!==box.getAttribute('style'))) reflow();
      });
      observer.observe(page,{attributes:true,attributeFilter:['style','class']});
      observer.observe(box,{childList:true,attributeOldValue:true,attributeFilter:['style']});
      if (page.parentNode) observer.observe(page.parentNode,{childList:true});
      leaf.append(layer);
      draw();
      timer = setTimeout(stop,delay+durationMs+24);
    } catch {
      // 阅读与操作优先，浏览器没有相应动效能力时直接显示原文。
      stop();
    }
    return stop;
  }
  window.Reveal = Object.freeze({start});
})();
