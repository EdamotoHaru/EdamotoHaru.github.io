(() => {
  'use strict';
  let sequence = 0;
  const range = (n, fn) => Array.from({length:n}, (_, i) => fn(i)).join('');
  const mix = (a, b, f) => '#' + range(3, i => {
    const channel = c => parseInt(c.slice(1 + 2*i, 3 + 2*i), 16);
    return Math.round(channel(a) * (1 - f) + channel(b) * f).toString(16).padStart(2, '0');
  });
  function draw(number, accent, dark = false) {
    const serial = String(Math.max(1, Math.floor(Number(number)) || 1)).padStart(3, '0');
    const id = 'em-case-' + ++sequence + '-';
    const paint = name => 'url(#' + id + name + ')';
    const glass = dark ? '#35464a' : '#ded9d3';
    const shade = dark ? '#010a0f' : '#53473e';
    const light = dark ? '#c1d7ce' : '#fffefa';
    const etch = dark ? '#c0d7cf' : '#695e53';
    const pigment = /^#[a-f\d]{6}$/i.test(String(accent)) ? accent : '#bf7842';
    const tint = f => mix(pigment, f > 0 ? '#fff9df' : '#281609', Math.abs(f));
    const tone = f => mix(glass, f > 0 ? light : shade, Math.abs(f));
    const stops = rows => rows.map(([p, c, o = 1]) =>
      `<stop offset="${p}%" stop-color="${c}" stop-opacity="${o}"/>`).join('');
    const linear = (name, rows, xy = 'x2="75%" y2="100%"') =>
      `<linearGradient id="${id + name}" ${xy}>${stops(rows)}</linearGradient>`;
    const use = (name, transform = '', opacity = 1) =>
      `<use xlink:href="#${id + name}" transform="${transform}" opacity="${opacity}"/>`;
    const blur = (name, sigma) =>
      `<filter id="${id + name}" x="-35%" y="-35%" width="170%" height="170%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${sigma}"/></filter>`;
    const circle = (r, stroke, width, opacity = 1, attrs = '') =>
      `<circle r="${r}" fill="none" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}" ${attrs}/>`;
    const arc = (r, from, length, color, width, opacity = 1) =>
      circle(r, color, width, opacity, `transform="rotate(${from})" stroke-dasharray="${r*Math.PI*length/180} ${r*7}"`);
    // The surface rises from the inner wall of the bore, then rolls back to the rim.
    function profile(name, radius, width, metal) {
      const colors = metal ? tint : tone;
      const profileStops = [[0,-.46],[3,-.19],[10,-.07],[25,.12],[48,.24],
        [63,.17],[77,.03],[90,-.13],[97,-.3],[100,-.42]];
      const rows = profileStops.map(([step, color]) =>
        [100 - (100 - step)*width/(radius + width/2), colors(color)]);
      return `<radialGradient id="${id + name}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${radius + width/2}">${stops(rows)}</radialGradient>`;
    }
    const torus = (name, r, w, metal = false) => {
      const ridge = metal ? '#fff0cc' : '#ffffff';
      const rim = r + w/2;
      const bore = r - w/2;
      return `<defs>${profile(name, r, w, metal)}</defs>
        ${circle(r, shade, w+2, .25, `filter="url(#${id}soft)" transform="translate(1 3)"`)}
        ${circle(r, paint(name), w)}
        ${circle(r, paint('sky'), w, dark ? .62 : .86)}
        ${circle(r-w*.34, paint('bounce'), w*.27, .55, `filter="url(#${id}haze)"`)}
        ${circle(r+w*.18, paint('strip'), w*.18, dark ? .56 : .93, `filter="url(#${id}haze)"`)}
        ${circle(rim-.9, paint('sky'), 1.3)}
        ${circle(bore+.9, paint('bounce'), 1.25)}
        ${arc(rim-1, 196, 79, ridge, .85, .56)}
        ${arc(bore+1, 22, 76, ridge, .9, .57)}
        ${arc(r+.21*w, 212, 23, ridge, .9, .61)}
        ${arc(r-.31*w, 42, 28, ridge, .8, .51)}`;
    };
    const indexMarks = (r, n, span, start, size) => {
      const path = range(n+1, i => {
        const angle = Math.PI * (start + span*i/n) / 180;
        const tick = size * (i%10 === 0 ? 1 : i%5 === 0 ? .66 : .39);
        const v = l => (Math.cos(angle)*l).toFixed(2) + ' ' + (Math.sin(angle)*l).toFixed(2);
        return 'M' + v(r) + 'L' + v(r+tick);
      });
      return `<path d="${path}" fill="none" stroke="${etch}" stroke-width=".92" opacity=".53"/>`;
    };
    const gasket = (r, a, d) => `
      ${arc(r, a, d, shade, 4, .31)}
      ${arc(r, a, d, tint(-.19), 3, .95)}
      ${arc(r-.6, a+.25, d-.5, tint(.69), .85)}`;
    const sleeve = (d, diameter) => `
      <g fill="none" stroke-width="${diameter}">
        <path d="${d}" transform="translate(1 3)" stroke="${shade}" opacity=".34" filter="${paint('soft')}"/>
        <path d="${d}" stroke="${tone(-.23)}"/>
        <path d="${d}" stroke="${tone(.12)}" stroke-width="${diameter-2}"/>
        <path d="${d}" transform="translate(-1.4 -1.8)" stroke="${light}" stroke-width="2.8" opacity=".74" filter="${paint('haze')}"/>
        <path d="${d}" transform="translate(-1.4 -1.8)" stroke="white" stroke-width=".7" opacity=".46"/>
        <path d="${d}" transform="translate(2.5 3)" stroke="${shade}" stroke-width="1.6" opacity=".18"/>
      </g>`;
    const panel = 'M25 19H630L639 28V451L631 459H30L20 449V24Z';
    const tray = 'M64 48H583L610 75V394L574 430H59L49 420V102L64 87Z';
    return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 660 490" width="100%" height="100%" role="img" aria-label="EDAMOTO 档案盒 NO.${serial}">
    <defs>
      ${blur('soft', 2.8)}${blur('haze', 1.08)}${blur('lift', 5)}
      ${linear('edge', [[0,tone(.81)],[14,tone(.02)],[17,tone(.41)],[57,tone(-.27)],[89,tone(.49)],[100,tone(-.29)]])}
      ${linear('sheet', [[0,tone(.72),.8],[37,tone(.02),.53],[65,tone(-.04),.48],[100,tone(.28),.67]])}
      ${linear('reflection', [[0,'white',.33],[24,'white',.03],[51,'white',.012],[51.2,'white',.14],[59,'white',.01],[75,'white',0],[100,'white',.15]], 'x2="100%" y2="46%"')}
      ${linear('sky', [[0,'#ffffff',.65],[22,light,.07],[51,light,0],[82,shade,.064],[100,shade,.44]])}
      ${linear('bounce', [[0,shade,.55],[38,shade,0],[56,'white',0],[100,'white',.92]])}
      ${linear('strip', [[0,'white',.98],[5,'white',.47],[12,'white',.09],[26,'white',0],[87,'white',0],[100,shade,.42]])}
      ${linear('bolt', [[0,'#fcfcf5'],[21,'#b5b6ae'],[38,'#737877'],[59,'#9e9f9a'],[82,'#555b5c'],[100,'#e6ddd2']], 'x2="90%" y2="49%"')}
      <g id="${id}fastener">
        <circle cy="1.6" r="10.5" fill="${light}" opacity=".49"/>
        <circle r="10.5" fill="${paint('bounce')}" stroke="${shade}" stroke-opacity=".23" stroke-width=".8"/>
        <circle r="8.1" fill="${shade}" opacity=".72"/>
        <circle r="7.2" fill="${paint('bolt')}" stroke="white" stroke-opacity=".49"/>
        ${circle(5.8,'#50585a',.5,.5)}
        <path d="M-2.9 0L-1.45 -2.5H1.45L2.9 0L1.45 2.5H-1.45Z" stroke="#d3d6cc" stroke-width=".6" fill="#414849"/>
        <path d="M-4 -4L-2 -5.4M1.5 5.5L4.5 3" stroke="white" opacity=".85"/>
      </g>
      <g id="${id}joint">
        <path d="M91 -2H122V2H91Z" fill="${shade}" opacity=".34"/>
        <path d="M92 -1.1H121L120 2H92Z" fill="${paint('edge')}"/>
        <path d="M92 -1H121" stroke="${light}"/>
        <path d="M97 0H112" stroke="${tint(.18)}" stroke-width=".75"/>
      </g>
    </defs>
    <!-- Laminated outer shell, rear spacer and milled inner tray. -->
    <path d="${panel}" transform="translate(2 12)" fill="${shade}" opacity="${dark ? .68 : .16}" filter="${paint('lift')}"/>
    <path d="${panel}" transform="translate(2 7)" fill="${glass}" opacity=".77" stroke="${tone(-.37)}"/>
    <path d="M20 449L30 459H631L639 451V28L642 33V458L633 467H31L21 456Z" fill="${paint('edge')}" opacity=".86"/>
    <path d="M25 454L31 463H632L641 454V33" stroke="${light}" opacity=".63" fill="none"/>
    <path d="${panel}" fill="${paint('sheet')}" stroke="${paint('edge')}" stroke-width="3"/>
    <path d="M21 447V25L26 20H630L638 28M31 458H629" stroke="${light}" stroke-width="1.8" opacity=".8" fill="none"/>
    <path d="M29 422V29H590L630 69V442L622 450H58Z" fill="none" stroke="${etch}" stroke-opacity=".22"/>
    <path d="M34 424V32H588L627 71V440L620 447H60Z" fill="none" stroke="${light}" stroke-opacity=".7"/>
    <path d="${tray}" fill="${glass}" fill-opacity=".34" stroke="${tone(-.16)}" stroke-width="3"/>
    <path d="${tray}" transform="translate(1.1 1.7)" fill="none" stroke="${light}" stroke-opacity=".7" stroke-width="1.8"/>
    <g fill="none" stroke="${etch}" opacity=".21" stroke-width=".82">
      <path d="M105 82H477V335L412 400H105ZM476 177L274 269V400M274 269L476 334H575V115L543 82H477M274 269H105M274 82V269"/>
      <path d="M109 269H581M274 75V419M476 64V358" stroke-dasharray="2 4"/>
      <path d="M84 128V395M572 368V131M183 55H513"/>
    </g>
    <path d="${range(65,i => 'M49 '+(113+i*4.4).toFixed(1)+'h'+(i%10===0 ? 11 : i%5===0 ? 7 : 4))}" stroke="${etch}" stroke-width=".85" opacity=".41"/>
    <path d="${range(42,i => 'M'+(294+i*6)+' 49v'+(i%10===0 ? 7 : 3))}" stroke="${etch}" opacity=".34"/>
    <g fill="${etch}" opacity=".31">${range(11,i=>`<path d="M${460+i*8} 412l7 -14h3l-7 14Z"/>`)}</g>
    <g stroke="${etch}" stroke-width=".9" opacity=".55"><path d="M98 178h14m-7 -7v14m456 149h14m-7 -7v14M469 82h14m-7 -7v14M98 400h14m-7 -7v14"/></g>
    <!-- Two conduits nest under the ring housings. -->
    ${sleeve('M301 375C401 360 462 329 450 227',10)}
    ${sleeve('M303 388C415 372 481 334 463 224',11)}
    <path d="M439 250l37 -4 1 13 -36 4Z" fill="${paint('edge')}" stroke="${tone(-.14)}"/>
    <path d="M442 255l32 -4" stroke="${tint(.12)}" stroke-width="2"/>
    <!-- Offset retaining rings and bearing seats. -->
    <g transform="translate(274 269)">
      ${circle(111,shade,27,.29,`filter="${paint('lift')}" transform="translate(2 5)"`)}
      ${circle(121,paint('edge'),4)}
      ${circle(95,paint('edge'),9)}
      ${torus('large',107.5,28)}
      ${torus('large-inner',82,17)}
      ${circle(72.5,paint('bounce'),2)}
      ${circle(68,etch,.8,.26)}
      ${gasket(123.4,-3,131)}
      ${gasket(72,135,116)}
      ${indexMarks(127,60,120,142,8)}
      ${arc(139,163,71,etch,.7,.36)}
      ${arc(130,270,27,tint(-.04),1.8)}
      ${arc(130,298,9,etch,1.8,.36)}
      ${[0,129,180,257].map(a=>use('joint', 'rotate('+a+')')).join('')}
      ${use('joint', 'rotate(267)', .62)}
      ${[32,90,154,227,313].map(a=>use('fastener', 'rotate('+a+') translate(92 0) scale(.32)')).join('')}
      <path d="M-10 0h20M0-10V10" stroke="${etch}" opacity=".36"/>
      ${circle(4,etch,.8,.42)}
    </g>
    <g transform="translate(476 177)">
      ${circle(61,shade,23,.35,`filter="${paint('lift')}" transform="translate(2 5)"`)}
      ${circle(71,paint('edge'),4)}
      ${torus('small',60,22)}
      ${torus('copper',41,15,true)}
      ${torus('bore',29,8)}
      ${indexMarks(77,40,120,-61,7)}
      ${arc(77,100,82,tint(.09),2,.88)}
      ${circle(23,paint('bounce'),1.7)}
      ${[20,140,260].map(a=>use('fastener', 'rotate('+a+') translate(50 0) scale(.27)')).join('')}
    </g>
    <g transform="translate(568 401)">
      ${circle(16,paint('bounce'),3)}
      ${circle(12,paint('edge'),3)}
      ${circle(7,tint(.22),2)}
      ${use('fastener','scale(.54)')}
    </g>
    <path d="${panel}" fill="${paint('reflection')}" opacity="${dark ? .26 : .64}"/>
    <path d="M23 46V25L27 21H53V46Z" fill="${tint(.24)}" opacity=".6"/>
    <path d="M23 46H53V22" stroke="${light}" opacity=".71" fill="none"/>
    ${use('fastener', 'translate(618 40) rotate(22)')}
    ${use('fastener', 'translate(42 438) rotate(-46)')}
    ${use('fastener', 'translate(618 438) scale(.68)')}
    <g transform="translate(89 67)" font-family="Helvetica Neue, Arial, sans-serif" fill="#222922">
      <path d="M0 0H124V55H0Z" fill="#f6f4ec" stroke="#827e73" stroke-opacity=".45"/>
      <path d="M1 1H123M1 54H123" stroke="#fff"/>
      <path d="M7 23H116" stroke="#a9a69b" stroke-width=".7"/>
      <text x="8" y="16.7" font-size="11.9" font-weight="600" letter-spacing=".5">EDAMOTO</text>
      <text x="8" y="45" font-size="18" font-weight="500" letter-spacing=".1">NO.${serial}</text>
      <path d="M92 8H116V16H92Z" fill="${pigment}"/>
      <path d="M92 44V31H94V44ZM96 44V31H97V44ZM99 44V31H103V44ZM105 44V31H107V44ZM110 44V31H111V44ZM113 44V31H116V44Z"/>
    </g>
    </svg>`;
  }
  window.CaseArt = { draw };
})();
