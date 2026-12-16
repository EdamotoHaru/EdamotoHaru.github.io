(() => {
'use strict';
const $ = (s,base=document) => base.querySelector(s);
const all = (s,base=document) => [...base.querySelectorAll(s)];
const site=$('#site'), dlg=$('#dialog'), notice=$('#notice');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const uid=()=>crypto.randomUUID();
const size=n=>n>=1048576?(n/1048576).toFixed(1)+' MiB':n>=1024?Math.ceil(n/1024)+' KiB':n+' B';
const names={link:'链接',note:'图文',file:'附件',image:'图片'};
const paths={
 search:'M17 17l5 5M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 folder:'M2 5h7l3 3h10v12H2zM2 10h20',
 add:'M12 4v16M4 12h16',close:'M5 5l14 14M19 5L5 19',
 prev:'M15 4l-8 8 8 8',next:'M9 4l8 8-8 8',up:'M4 15l8-8 8 8',down:'M4 9l8 8 8-8',
 enter:'M20 4v11H5m5-5l-5 5 5 5',menu:'M3 5h18M3 12h18M3 19h18',
 moon:'M20.5 14.6A9 9 0 0 1 9.4 3.5a9 9 0 1 0 11.1 11.1Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 edit:'M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4M12 21h9',
 trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 note:'M5 2h10l5 5v15H5zM15 2v6h5M8 12h9M8 16h6',
 image:'M3 3H21V21H3ZM3 16l6-6 7 7 2-2 3 3M15.5 8a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0',
 link:'M10 14l4-4M8 9l3-3a5 5 0 0 1 7 7l-3 3M16 15l-3 3a5 5 0 0 1-7-7l3-3',
 file:'M20 11L11 20A6 6 0 0 1 3 12L13 2a4 4 0 0 1 6 6L9 18a2 2 0 0 1-3-3l9-9',
 upload:'M3 14v6h18v-6M12 16V3m-6 6 6-6 6 6',
 download:'M3 15v6h18v-6M12 3v13m-6-6 6 6 6-6',
 eye:'M2 12Q12 -4 22 12Q12 28 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12Z',
 settings:'M3 6h4m4 0h10M3 18h10m4 0h4M7 3h4v6H7zm6 12h4v6h-4z',
 star:'M12 2l3.2 6.5 7.1 1-5.2 5 1.3 7-6.4-3.4-6.4 3.4 1.3-7-5.2-5 7.1-1z',
 github:'M12 2a10 10 0 0 0-3 19.54c.5.1.68-.22.68-.48v-1.86c-2.78.61-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.47-1.11-1.47-.92-.62.07-.61.07-.61 1 .07 1.54 1.03 1.54 1.03.9 1.53 2.34 1.09 2.91.84.09-.65.35-1.09.64-1.34-2.21-.25-4.55-1.1-4.55-4.94 0-1.09.39-1.99 1.04-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03a9.6 9.6 0 0 1 5 0c1.92-1.3 2.76-1.03 2.76-1.03.55 1.38.2 2.4.1 2.65a3.87 3.87 0 0 1 1.04 2.69c0 3.85-2.35 4.68-4.58 4.93.36.31.68.93.68 1.88v2.72c0 .27.18.59.69.48A10 10 0 0 0 12 2Z'
};
const svg=(name,w=20)=>`<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 24 24" fill="${name==='github'?'currentColor':'none'}" stroke="currentColor" stroke-width="${name==='github'?'0':'1.7'}" stroke-linecap="square" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
const btn=(act,inner,cls='',id='',tip='')=>`<button type="button" data-a="${act}" data-id="${esc(id)}" class="${cls}" ${tip?'aria-label="'+esc(tip)+'" title="'+esc(tip)+'"':''}>${inner}</button>`;
const icon=(a,p,title,id='',cls='')=>btn(a,svg(p), 'icon '+cls,id,title);
const repo='EdamotoHaru/EdamotoHaru.github.io';
let pub, raw, work, preview, mode='public', screen='home', selected=0, filter='', query='', busy=false, timer, objectUrl;
let dark=false;
try { dark=localStorage.getItem('eh-theme')==='dark'; } catch {}
const data=()=>mode==='studio'?work:mode==='preview'?preview.data:pub;
const studio=()=>mode==='studio';
const findBoard=(id)=>data().boards.find(b=>b.id===id);
const rowsOf=id=>data().entries.filter(e=>e.boardId===id);
const entryOf=id=>data().entries.find(x=>x.id===id);
// GitHub 主页保留在项目目录下方，只有项目本身参与左右切换。
const isGitHub=e=>e.boardId==='code'&&e.id==='github'&&e.type==='link';
function readingRows(id){
  const rows=rowsOf(id);
  return id==='code'&&rows.length>1?rows.filter(e=>!isGitHub(e)):rows;
}
function category(e){
  if(e.boardId==='code'&&e.type==='note'){
    const text=e.body??e.blocks?.find(p=>p.type==='text')?.body;
    const label=text?.match(/^\*\*(科研|课程|软件)\*\*/)?.[1];
    if(label)return label;
  }
  return names[e.type];
}
// 仅为公开条目生成分享地址。预览和本机草稿不把内容标识放进地址栏。
function projectAddress(retry=0){
  clearTimeout(addressRetry);
  const item=mode==='public'&&screen==='detail'&&filter==='code'&&readingRows(filter)[entryIndex];
  const index=mode==='public'&&dlg.open&&dlg.classList.contains('project-list');
  const board=mode==='public'&&screen==='detail'&&['photography','profile'].includes(filter);
  const hash=board?'#'+filter:index?'#projects':item&&item.id.startsWith('project-')?'#'+item.id:'';
  if(hash===location.hash||(!hash&&!/^#(photography$|profile$|study$|projects$|project-)/.test(location.hash)))return;
  const before=location.hash;
  try{history.replaceState(history.state,'',location.pathname+location.search+hash)}catch{}
  // 连续切换时浏览器可能暂缓写入地址。只重试当前项，不覆盖手动导航。
  if(location.hash!==hash&&retry<6){
    addressRetry=setTimeout(()=>{if(location.hash===before)projectAddress(retry+1)},500*2**retry);
  }
}
let addressRetry;
function followProject(){
  if(!pub||mode!=='public')return false;
  // 旧版学院链接现在放在个人介绍里。
  const hash=location.hash==='#study'?'profile':location.hash.slice(1);
  if(['photography','profile'].includes(hash)&&findBoard(hash)){
    restoreTurn=0;openBoard(hash);return true;
  }
  const i=pub.boards.findIndex(b=>b.id==='code');
  if(i<0||!(hash==='projects'||hash.startsWith('project-')))return false;
  const index=readingRows('code').findIndex(e=>e.id===hash);
  // 已撤下项目的分享地址仍能打开目录。重新公开同一条目时优先显示正文。
  const directory=hash==='projects'||(index<0&&['project-essays','project-archive','project-birthday'].includes(hash));
  if(index<0&&!directory)return false;
  selected=i;entryIndex=directory?0:index;restoreTurn=0;
  jump('detail','code');
  if(directory)contents();
  return true;
}
function toast(msg) {
  clearTimeout(timer);
  const target=dlg.open?$('.form-error',dlg):notice;
  target.textContent=msg;
  if(target===notice) timer=setTimeout(()=>{notice.textContent=''},3400);
}
function modal(title,body,foot='',extra='') {
  clearComposer();
  if(objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl=null;
  dlg.className=extra;
  dlg.innerHTML=`<div class="modal-h"><h2 id="dialog-title">${esc(title)}</h2>${icon('close','close','关闭')}</div><div class="modal-b">${body}</div><div class="form-error" role="alert"></div>${foot?'<div class="modal-f">'+foot+'</div>':''}`;
  if(!dlg.open)dlg.showModal();
  const focus=$('[autofocus]',dlg);
  (focus||$('button',dlg))?.focus();
  $('.modal-b',dlg).scrollTop=0;
}
function close(){clearComposer();files=[];pendingRestore=null;dlg.close();if(objectUrl)URL.revokeObjectURL(objectUrl);objectUrl=null;dlg.replaceChildren()}
function time(){
  const el=$('#time');
  if(el) el.textContent=new Date().toLocaleTimeString('en-GB',{hour12:false});
}
function mast(home) {
  const title='个人工作台';
  const sub='EDAMOTO  /  LOCAL STUDIO';
  return `<header><button class="brand" type="button" data-a="${studio()?'studio':'home'}"><span class="brand-name">${esc(title)}</span><small>${esc(sub)}</small></button>
    <nav>${studio()?btn('home','公开主页')+btn('settings',svg('settings',17)+' 设置与备份')+btn('choose',svg('eye',18)+' 预览发布','solid'):btn('home','档案首页',home?'current':'')+btn('all','全部内容',!home?'current':'')+btn('search','内容检索 <span class="slash">/</span>')+(mode==='preview'?btn('choose','返回勾选','current'):btn('studio',svg('add',17)+' 工作台'))}</nav></header>`;
}
function footer(progress) {
  const {profile}=data();
  return `<footer><div class="progress"><i style="width:${100*progress}%"></i></div>
    <div class="identity"><img src="mark.svg" width="46" height="38" alt=""><div>${profile.subtitle.split(/\s+\/\s+/).map((s,i)=>i?'<span>'+esc(s)+'</span>':'<b>'+esc(s)+'</b>').join('')}</div></div>
    <a class="github" aria-label="GitHub" target="_blank" rel="noopener noreferrer" href="https://github.com/EdamotoHaru">${svg('github',22)}<span>GitHub</span></a>
    <div class="status"><div class="clock"><small>LOCAL TIME</small><time id="time"></time></div>${icon('theme',dark?'sun':'moon',dark?'切换到浅色':'切换到深色')}</div></footer>`;
}
let rack=null,entryIndex=0,firstVisit=true;
const writer=ArticleTools({esc,svg,btn,size,download});
const pageAssets=writer.urls(),modalAssets=writer.urls();
let composer;
function clearComposer(){composer?.destroy();composer=null;modalAssets.clear()}
function dismiss(){
  if(composer?.protect())return;
  close();
  if(location.hash==='#projects')projectAddress();
}
paths.expand='M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6';
paths.reduce='M9 3v6H3m18 0h-6V3m0 18v-6h6M3 15h6v6';
const fullscreen=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
function fullButton(){
  return (document.fullscreenEnabled||document.webkitFullscreenEnabled)?icon('fullscreen',fullscreen()?'reduce':'expand',fullscreen()?'退出全屏':'全屏'):'';
}
function tools(){
  return `<div class="tools">${icon('directory','grid','板块目录')}${icon('search','search','内容检索')}${icon('theme',dark?'sun':'moon',dark?'切换到浅色':'切换到深色')}${fullButton()}${mode==='preview'?icon('choose','edit','返回勾选'):icon('studio','edit','工作台')}</div>`;
}
function selectText(i,center){
  selected=i;
  const boards=data().boards,b=boards[i];
  if(!b||!$('.readout'))return;
  // 同一个板块也可能在架子的另一列。给换边留一段余量，避免微动反复切换。
  const landing=$('.landing');
  if(center>.58||center<.52)landing.classList.toggle('label-left',center>.58);
  if($('.readout').dataset.active===b.id)return;
  $('.readout').dataset.active=b.id;
  landing.style.setProperty('--tint',Art.edgeTint(dark,b.cover));
  // 重用同一组元素。快速掠过书脊时只换字，不让标题、编号和引导线反复淡入。
  $('.digits>span').textContent=pad(i+1);
  $('.readout .file-index small').textContent='FILE  /  '+String(i+1).padStart(3,'0');
  $('.readout .file-index small+small').textContent=b.subtitle||'';
  $('.readout .file-name strong').textContent=b.name;
  $('.readout').dataset.id=b.id;
  $('.readout').setAttribute('aria-label','打开'+b.name);
  all('.notches button').forEach((el,n)=>{
    el.classList.toggle('chosen',n===i);
    if(i===n)el.setAttribute('aria-current','true');else el.removeAttribute('aria-current');
  });
  $('.landing').style.setProperty('--step',(i+1)/boards.length*100+'%');
}
paths.diagonal='M4 20L20 4M5 4h15v15';
function stage(){
  const {boards,profile}=data(),count=boards.length;
  return `<main class="landing${firstVisit&&!still?' arrival':''}">
    <canvas id="field" aria-label="交互档案架"></canvas><div class="haze"></div>
    <canvas class="atmosphere" aria-hidden="true"></canvas>
    ${count?ShelfPlot.overlay():''}
    <div class="head"><h1>
      <svg class="monogram" aria-hidden="true" viewBox="0 0 62 44" fill="currentColor"><path d="M12 2h28l-5 9H7zm-6 15h26l-5 9H1zm-5 15h23l-5 9H0V34zM46 2h11L35 41H24z"/><path fill="var(--rail)" d="M53 21h9L51 41h-10z"/></svg>
      <span>${esc(profile.title)}</span><small aria-hidden="true">PERSONAL ARCHIVE<i></i></small></h1>${tools()}</div>
    ${count?btn('open-board','<span class="file-index"><small></small><small></small></span><span class="leader"></span><span class="file-name"><strong></strong>'+svg('diagonal',24)+'</span>','readout',boards[selected].id):''}
    <div class="base">
      ${count?'<div class="digits" aria-hidden="true"><span></span><small>/　'+pad(count)+'</small></div>':'<span>暂无公开板块</span>'}
      ${count>1?`<div class="transport">${icon('prev','prev','上一个板块')}${count<=14?'<div class="notches">'+boards.map((b,i)=>btn('focus-board','<i></i><span aria-hidden="true">'+pad(i+1)+'</span>','',b.id,b.name)).join('')+'</div>':icon('directory','grid','选择板块')}${icon('next','next','下一个板块')}</div>`:''}
    </div>
    <div class="folio" aria-hidden="true"><i></i><span></span><time id="time"></time></div>
  </main>`;
}
function focusBoard(i,delta=0){
  const n=data().boards.length;if(!n)return;
  const idx=(i+n)%n;
  if(dlg.open)close();
  if(rack){rack.next(idx,delta);return}
  selected=idx;entryIndex=0;
  jump('detail',data().boards[idx].id);
}
function openBoard(id){
  const i=data().boards.findIndex(b=>b.id===id);if(i<0)return;
  selected=i;entryIndex=0;
  jump('detail',id);
}
let clearEntry;
function inspectModel(id){
  const i=data().boards.findIndex(b=>b.id===id);
  if(i>=0)Specimen.open(i+1,Art.ink(data().boards[i].cover),dark);
}
let orbit=null,atmosphere=null,readingObserver=null,turnIndex=0,totalPages=1,restoreTurn=0;
let fontStep=0,still=false;
try{fontStep=Math.max(-2,Math.min(4,Number(localStorage.getItem('eh-size'))||0));still=localStorage.getItem('eh-motion')==='pause'}catch{}
paths.pause='M8 5v14M16 5v14';
paths.play='M6 4l13 8-13 8Z';
function directory(){
  const list=data().boards.map((b,i)=>btn('open-board',`<small>${pad(i+1)}</small><b>${esc(b.name)}</b><span>${esc(b.subtitle)}</span><small>${readingRows(b.id).length} 条</small>`,'dir-row'+(i===selected?' chosen':''),b.id)).join('');
  const b=data().boards[selected];
  modal('板块目录',`<div class="collection">${b?btn('model',CaseArt.draw(selected+1,Art.ink(b.cover),dark),'sample',b.id,'360° 检视'):'<div></div>'}<div>${list||'<p>暂无板块</p>'}</div></div>`,'<span class="byline">'+esc(data().profile.subtitle)+'</span>'+btn('all','全部内容','solid'),'catalog');
  if(location.hash==='#projects')projectAddress();
  all('.dir-row',dlg).forEach((el,i)=>{
    el.onmouseenter=el.onfocus=()=>{
      const sample=$('.sample',dlg),board=data().boards[i];
      sample.dataset.id=board.id;
      sample.innerHTML=CaseArt.draw(i+1,Art.ink(board.cover),dark);
    };
  });
}
// 空相册只画取景器和山水线稿，不创建占位条目。
function photoCover(b){
  const marks=Array.from({length:41},(_,i)=>'M'+(100+i*10)+' 278v'+(i%10===0?10:i%5===0?7:3)).join('');
  return `<article class="document photo-cover">
    <svg class="viewfinder" viewBox="0 0 600 304" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.35">
      <defs>
        <linearGradient id="photo-sun" x1="0" y1="0" x2="0" y2="1">
          <stop stop-color="var(--photo-light)" stop-opacity=".65"/><stop offset="1" stop-color="var(--photo-light)" stop-opacity="0"/>
        </linearGradient>
        <pattern id="photo-hatch" patternUnits="userSpaceOnUse" width="4" height="4" patternTransform="rotate(26)">
          <path d="M0 0V4" opacity=".48" stroke-width="1"/>
        </pattern>
      </defs>
      <path opacity=".58" d="M4 36V5h35M561 5h35v31M596 268v31h-35M39 299H4v-31"/>
      <path opacity=".2" stroke-dasharray="3 6" d="M17 195H583M390 15V257M20 96H580"/>
      <circle cx="390" cy="105" r="55" fill="url(#photo-sun)" stroke="var(--photo-light)" stroke-opacity=".45"/>
      <path opacity=".35" d="M33 187l52-39 24 5 79-58 25 12 23-8 22 15 8-1 55 37 19 4 38-21 9 3 32-19 42 29 44-17 62 45"/>
      <path opacity=".19" d="M158 140l30-45 5 19 21 12-3 16 39 18M236 99l5 18 15 6 8 12M419 117l-4 15 12 9 9 12"/>
      <path opacity=".46" d="M29 158l49-23 19 7 13-2 41 23 25-4 39 19 58 17H29Z" fill="url(#photo-hatch)"/>
      <path opacity=".65" d="M571 124l-33 11-23 17-30-2-12 8-31 4-49 22-51 11h229Z" fill="url(#photo-hatch)"/>
      <path opacity=".4" d="M49 211h93m8 0h23m-92 8h51m65-12h84m-69 13h32m83-10h78m26 5h93m-84 7h45m-108 9h64m-291 4h37"/>
      <path stroke="var(--photo-light)" d="M354 203h62m-37 5h20m-29 7h39m-27 5h16m-5 6h7m-15 12h11"/>
      <path d="M281 144v-10h10m18 0h10v10m0 16v10h-10m-18 0h-10v-10" opacity=".7"/>
      <path d="M295 152h10m-5-5v10" stroke="var(--photo-light)" stroke-width="2"/>
      <path d="${marks}" opacity=".45"/><path d="M294 265h12l-6 8z" stroke="none" fill="var(--photo-light)"/>
    </svg>
    <div class="photo-sign"><h1>${esc(b.name)}</h1><span>尚未展出</span></div>
  </article>`;
}
function photoPage(e){
  return `<article class="document photo-print">
    ${btn('photo-view','<img src="'+pageAssets.url(e.blob)+'" alt="'+esc(e.title)+'">','photo-zoom',e.id,'放大查看 '+e.title)}
    <h1>${esc(e.title)}</h1>
    ${e.body?'<div class="prose">'+writer.body(e,pageAssets)+'</div>':''}
  </article>`;
}
function viewPhoto(id){
  if(studio()||screen!=='detail'||filter!=='photography')return;
  const photos=rowsOf(filter).filter(e=>e.type==='image').map(e=>({...e,caption:e.title,filename:e.filename||e.title}));
  const at=photos.findIndex(e=>e.id===id);
  if(at>=0)writer.open(photos,at);
}
let english=false;
function profileNote(e){
  // 保留单篇 Markdown 的编辑方式。若改成多块图文，交给常规阅读器完整显示。
  const body=e.blocks?(e.blocks.length===1&&e.blocks[0].type==='text'?e.blocks[0].body:null):e.body;
  const parts=body?.split(/^## English[ \t]*\r?$/m);
  if(!parts||parts.length!==2||parts.some(s=>!s.trim())||e.blob)return '';
  const language=english?'en':'zh-CN';
  return `<article class="document bio">
    <div class="by-name"><h1>${esc(e.title)}</h1>${btn('bio-language',english?'中文':'English','language')}</div>
    <div class="prose" lang="${language}">${Reader.render(parts[english?1:0])}</div>
  </article>`;
}
function switchBio(){
  if(filter!=='profile'||!$('.bio'))return;
  clearEntry?.();clearEntry=null;
  english=!english;
  $('#body-page').innerHTML=profileNote(rowsOf(filter)[entryIndex]);
  paging(0);
  $('.bio .language')?.focus({preventScroll:true});
}
// 两种语言保存在同一篇可编辑的笔记里。无法完整解析时保留原文和所有附件。
function briefCopy(raw,title,en){
  const paras=raw.trim().split(/\r?\n\s*\r?\n/);
  if(en)title=paras.shift()?.match(/^###\s+([^\n]+)$/)?.[1]?.trim();
  const meta=paras.shift(),kind=meta?.match(/^\*\*([^*]+)\*\*/)?.[1];
  if(!title||!(en?['Research','Coursework','Software']:['科研','课程','软件']).includes(kind))return null;
  const fields=en?['Focus','My role','Results','Methods']:['项目主题','我的工作','项目产出','技术与方法'];
  const rows=[];
  for(const label of fields){
    const line=paras.shift(),prefix='**'+label+'**';
    if(!line?.startsWith(prefix))return null;
    const text=line.slice(prefix.length).trim();
    if(!text)return null;
    rows.push([label,text]);
  }
  return {title,meta,kind,rows,more:paras.join('\n\n')};
}
function briefCopies(e){
  if(e?.type!=='note'||e.boardId!=='code'||e.blob)return null;
  const body=e.blocks?(e.blocks.length===1&&e.blocks[0].type==='text'?e.blocks[0].body:null):e.body;
  const parts=body?.split(/^## English[ \t]*\r?$/m);
  if(!parts||parts.length>2)return null;
  const zh=briefCopy(parts[0],e.title,false);
  const en=parts.length===2?briefCopy(parts[1],null,true):null;
  return zh&&(parts.length===1||en)?{zh,en}:null;
}
function projectLanguage(en){
  return btn('project-language',en?'中文':'English','language');
}
function projectBrief(e,preferEnglish){
  const copies=briefCopies(e);
  if(!copies)return '';
  const en=!!(preferEnglish&&copies.en),copy=en?copies.en:copies.zh;
  const rows=copy.rows.map(([label,text])=>'<dt>'+label+'</dt><dd>'+Reader.render(text)+'</dd>');
  const toggle=copies.en?projectLanguage(en):'';
  return '<article class="document project-brief" lang="'+(en?'en':'zh-CN')+'">'+
    '<div class="brief-title"><h1>'+esc(copy.title)+'</h1>'+toggle+'</div>'+
    '<div class="brief-meta">'+Reader.render(copy.meta)+'</div><dl>'+rows.join('')+'</dl>'+
    (copy.more?'<div class="prose brief-links">'+Reader.render(copy.more)+'</div>':'')+'</article>';
}
function projectLabels(){
  const menu=$('.projects .project-index'),heading=$('.projects .back'),b=findBoard(filter);
  const label=english?'Project index':'项目目录';
  if(menu){
    menu.innerHTML=svg('menu',17)+(english?'<span><span>Project </span>index</span>':'<span><span>项目</span>目录</span>');
    menu.title=label;menu.setAttribute('aria-label',label);
  }
  if(heading){
    heading.innerHTML=svg('prev',17)+' '+esc(english&&b.name==='代码与项目'?'Projects':b.name);
    heading.title=english?'Back to archive':'返回档案架';
    heading.setAttribute('aria-label',heading.title);
  }
  for(const [key,en,zh] of [['page-previous','Previous project','上一个项目'],['page-next','Next project','下一个项目']]){
    const control=$('[data-a='+key+']');
    control.title=english?en:zh;
    control.setAttribute('aria-label',control.title);
  }
  $('#body-page').setAttribute('aria-label',english?'Project details':'项目内容');
}
function switchProjectLanguage(){
  if(filter!=='code'||screen!=='detail')return;
  const inIndex=dlg.open&&dlg.classList.contains('project-list');
  const box=$('#body-page'),e=readingRows(filter)[entryIndex];
  if(!inIndex&&!briefCopies(e)?.en)return;
  clearEntry?.();clearEntry=null;
  english=!english;
  const brief=projectBrief(e,english);
  if(brief){box.innerHTML=brief;box.scrollTop=0}
  projectLabels();paging(0);
  if(inIndex)contents();else projectAddress();
  $('.language',inIndex?dlg:box)?.focus({preventScroll:true});
}
function pageBody(e,b){
  if(b.id==='code'&&e){
    const brief=projectBrief(e,english);
    if(brief)return brief;
  }
  if(b.id==='profile'&&e?.id==='welcome'&&e.type==='note'){
    const content=profileNote(e);
    if(content)return content;
  }
  if(b.id==='photography'){
    if(!e)return photoCover(b);
    if(e.type==='image')return photoPage(e);
  }
  if(!e)return '<article class="document"><h1>'+esc(b.name)+'</h1><p>暂无公开内容</p></article>';
  const link=e.type==='link'?`<a class="visit" target="_blank" rel="noopener noreferrer" href="${esc(new URL(e.url).href)}">${svg('link',17)} ${esc(new URL(e.url).host)}</a>`:'';

  return `<article class="document">
    <h1>${esc(e.title)}</h1>
    ${e.type==='image'?`<button class="zoom" data-a="read" data-id="${e.id}"><img class="image" src="${pageAssets.url(e.blob)}" alt="${esc(e.title)}"></button>`:''}
    <div class="prose">${writer.body(e,pageAssets)}</div>${link}
    ${e.blob?btn('download',svg('download',17)+' '+esc(e.filename||e.title)+' · '+size(e.blob.size),'visit',e.id):''}
  </article>`;
}
function detail(){
  const b=findBoard(filter),items=readingRows(b.id),projects=b.id==='code';
  const gallery=b.id==='photography';
  const menu=gallery?btn('contents',svg('grid',17)+'<span>作品目录</span>','icon project-index','','作品目录'):projects&&(items.length>1||rowsOf('code').some(isGitHub))?btn('contents',svg('menu',17)+'<span><span>项目</span>目录</span>','icon project-index','','项目目录'):icon('contents','menu','本板块目录');
  entryIndex=clampIndex(entryIndex,items.length);
  return `<main class="detail ${projects?'projects':''} ${gallery?items.length?'gallery':'gallery vacant':''} ${still?'still':''}" style="--accent:${Art.ink(b.cover)};--zoom:${fontStep}">
    ${Orbit.pattern(selected)}
    <div class="head">${btn('home',svg('prev',17)+' '+esc(b.name),'back','', '返回档案架')}${tools()}</div>
    <div class="leaf">
      <div class="file-index" aria-hidden="true"><small>FILE　${String(selected+1).padStart(3,'0')}</small><small>${esc(b.subtitle)}</small></div>
      <div id="body-page"${projects?' role="region" aria-label="项目内容" tabindex="0"':''}>${pageBody(items[entryIndex],b)}</div>
    </div>
    <div class="base">
      <div class="page-tools">${menu}${btn('smaller','A−','icon','','减小字号')}${btn('larger','A+','icon','','放大字号')}${icon('motion',still?'play':'pause',still?'播放背景动效':'暂停背景动效')}</div>
      <div class="page-switch">${icon('page-previous','prev',projects?'上一个项目':'上一页')}<span role="status" id="pagination"></span>${icon('page-next','next',projects?'下一个项目':'下一页')}</div>
    </div>
  </main>`;
}
const clampIndex=(i,n)=>Math.max(0,Math.min(i,n-1));
function releaseUrl(){pageAssets.clear()}
function contents(){
  const b=findBoard(filter),items=readingRows(filter);
  if(b.id==='photography'&&items.length){
    const cards=items.map((e,i)=>btn('chapter',`<span>${e.type==='image'?'<img loading="lazy" alt="">':svg(e.type,25)}</span><b>${esc(e.title)}</b>`,'proof'+(entryIndex===i?' chosen':''),i));
    modal(b.name,'<div class="proofs">'+cards.join('')+'</div>',btn('directory','其他板块','outline'),'contact-sheet');
    all('.proof',dlg).forEach((card,i)=>{
      const img=$('img',card);if(img)img.src=modalAssets.url(items[i].blob);
    });
    $('.proof.chosen',dlg)?.scrollIntoView({block:'nearest'});
    return;
  }
  const projects=b.id==='code',en=projects&&english;
  let bilingual=false;
  const rows=items.map((e,i)=>{
    const copy=projects&&briefCopies(e)?.en;
    if(copy)bilingual=true;
    const label=category(e),start=projects&&i>0&&category(items[i-1])!==label;
    const row=`<small>${pad(i+1)}</small><b>${esc(en&&copy?copy.title:e.title)}</b><small>${esc(en&&copy?copy.kind:label)}</small>`;
    return btn('chapter',row,'dir-row'+(i===entryIndex?' chosen':'')+(start?' group-start':''),i);
  });
  const github=projects&&rowsOf(filter).find(isGitHub);
  const profile=github&&!items.includes(github)?'<a class="project-github" href="'+esc(new URL(github.url).href)+'" target="_blank" rel="noopener noreferrer">'+svg('github',16)+' GitHub ↗</a>':'';
  const foot=projects?profile+btn('directory',svg('grid',15)+(en?'Other sections':'其他板块')):btn('directory','其他板块','outline');
  modal(en&&b.name==='代码与项目'?'Projects':b.name,rows.join('')||'<p>暂无内容</p>',foot,projects?'project-list':'');
  if(bilingual)$('#dialog-title',dlg).insertAdjacentHTML('afterend',projectLanguage(en));
  if(en){
    const close=$('[data-a=close]',dlg);
    close.title='Close';close.setAttribute('aria-label','Close');
  }
  if(projects)projectAddress();
  $('.dir-row.chosen',dlg)?.scrollIntoView({block:'nearest'});
}
function paging(index,animate=false){
  const box=$('#body-page');if(!box)return;
  const projects=filter==='code',b=readingRows(filter),counter=$('#pagination');
  const position=pad(entryIndex+1)+' / '+pad(b.length);
  if(projects){
    turnIndex=0;totalPages=1;
    counter.textContent=b.length?position:'';
    counter.setAttribute('aria-label',english?'Project '+(entryIndex+1)+' of '+b.length:b.length?'第 '+(entryIndex+1)+' 个项目，共 '+b.length+' 个':'暂无项目');
  }else{
    const step=box.getBoundingClientRect().width+64;
    totalPages=Math.max(1,Math.round((box.scrollWidth+64)/step));
    turnIndex=clampIndex(index,totalPages);
    box.scrollTo({left:turnIndex*step,behavior:animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches?'smooth':'instant'});
    const pages=pad(turnIndex+1)+' / '+pad(totalPages);
    counter.textContent=b.length>1?position+(totalPages>1?' · '+(turnIndex+1)+'/'+totalPages:''):pages;
    counter.setAttribute('aria-label',(b.length>1?'第 '+(entryIndex+1)+' 条，共 '+b.length+' 条，':'')+'第 '+(turnIndex+1)+' 页，共 '+totalPages+' 页');
  }
  $('[data-a=page-previous]').disabled=turnIndex===0&&entryIndex===0;
  $('[data-a=page-next]').disabled=turnIndex===totalPages-1&&entryIndex>=b.length-1;
  $('.leaf').classList.toggle('short',totalPages===1);
  const article=$('.document');
  $('.leaf').style.setProperty('--inset',totalPages===1?Math.max(0,(box.clientHeight-article.getBoundingClientRect().height)*.45)+'px':'0px');
}
function bindReading(){
  const page=$('.detail'),box=$('#body-page');
  orbit=Orbit.animate(page);
  if(filter==='code')projectLabels();
  paging(restoreTurn);restoreTurn=0;
  let touch,wheel=0,lastWheel=0;
  readingObserver=new ResizeObserver(()=>{if(page.isConnected)paging(turnIndex)});
  readingObserver.observe(box);
  document.fonts.ready.then(()=>{if(page.isConnected)paging(turnIndex)});
  page.addEventListener('load',()=>paging(turnIndex),true);
  page.addEventListener('touchstart',e=>{touch=e.touches.length===1&&e.target.closest('.leaf')?e.touches[0]:null},{passive:true});
  page.addEventListener('touchend',e=>{
    if(!touch||e.touches.length||e.target.closest('pre,button:not(.photo-zoom),a')||getSelection()?.toString())return;
    const t=e.changedTouches[0],dx=t.clientX-touch.clientX,dy=t.clientY-touch.clientY;
    if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.45)turn(dx<0?1:-1);
    touch=null;
  },{passive:true});
  page.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey||dlg.open||document.querySelector('.loupe[open]')||e.target.closest('pre'))return;
    if(filter==='code'&&Math.abs(e.deltaX)<=1.6*Math.abs(e.deltaY)){
      if(!box.contains(e.target)&&box.scrollHeight>box.clientHeight){
        e.preventDefault();
        box.scrollTop+=e.deltaY*(e.deltaMode===2?box.clientHeight:e.deltaMode?24:1);
      }
      return;
    }
    const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
    if(!delta)return;
    e.preventDefault();
    const t=performance.now(),gap=t-lastWheel;lastWheel=t;
    if(gap>165)wheel=0;
    if(Number.isNaN(wheel))return;
    wheel+=delta*(e.deltaMode?24:1);
    if(Math.abs(wheel)>45){turn(Math.sign(wheel));wheel=NaN}
  },{passive:false});
}
function chapter(i,last=false){
  const rows=readingRows(filter);entryIndex=clampIndex(Number(i),rows.length);
  if(dlg.open)close();
  releaseUrl();$('#body-page').innerHTML=pageBody(rows[entryIndex],findBoard(filter));
  if(filter==='code')$('#body-page').scrollTop=0;
  paging(last?Infinity:0);orbit?.turn();projectAddress();
  clearEntry?.();clearEntry=Reveal.start($('.detail'),0,365);
}
function turn(dir){
  if(!$('.detail')||dlg.open)return;
  const next=turnIndex+dir;
  if(next>=0&&next<totalPages){
    paging(next,true);orbit?.turn();return;
  }
  const nextEntry=entryIndex+dir;
  if(nextEntry>=0&&nextEntry<readingRows(filter).length){chapter(nextEntry,dir<0);return}
}
function fontChange(delta){
  fontStep=Math.max(-2,Math.min(4,fontStep+delta));
  try{localStorage.setItem('eh-size',fontStep)}catch{}
  const ratio=turnIndex/totalPages;
  $('.detail').style.setProperty('--zoom',fontStep);
  paging(0);paging(Math.round(ratio*totalPages));
}
function motion(){
  still=!still;
  try{localStorage.setItem('eh-motion',still?'pause':'play')}catch{}
  $('.detail').classList.toggle('still',still);
  $('[data-a=motion]').outerHTML=icon('motion',still?'play':'pause',still?'播放背景动效':'暂停背景动效');
  if(still){orbit?.pause();atmosphere?.pause()}
  else {orbit?.turn();atmosphere?.play()}
}

function render() {
  clearEntry?.();clearEntry=null;
  atmosphere?.stop();atmosphere=null;
  rack?.stop();rack=null;orbit?.stop();orbit=null;readingObserver?.disconnect();releaseUrl();
  document.documentElement.classList.toggle('dark',dark);
  const d=data(); selected=clampIndex(selected,d.boards.length);
  if(filter&&!findBoard(filter))filter='';
  const home=!studio()&&screen==='home',reading=!studio()&&screen==='detail'&&filter;
  site.className=(mode==='preview'?'previewing ':'')+(home?'start':reading?'in-case':'subpage');
  site.innerHTML=(home?stage():reading?detail():library())+(mode==='preview'?`<aside class="previewbar"><strong>公开预览</strong><span>尚未发布</span>${btn('choose','返回勾选')}${btn('release','确认发布','solid')}</aside>`:'');
  time();
  if(home||reading){
    const page=$('main',site);
    if(reading){
      // 让柔光、流星和丝线随原有开档遮罩一同展开，留在文章与轨道后方。
      $('.diagram',page).insertAdjacentHTML('afterbegin','<canvas class="atmosphere" aria-hidden="true"></canvas>');
    }
    atmosphere=window.Atmosphere?.mount(page,dark,still,home?()=>rack?.origin():null);
  }
  if(home){
    const plot=ShelfPlot.bind($('.landing'));
    rack=Art.mount($('#field'),d.boards,selected,dark,selectText,i=>openBoard(d.boards[i]?.id),
      plot?pose=>plot(pose,selected):null,firstVisit&&!still);
    firstVisit=false;
  }else if(reading)bindReading();
  const active=$('.side-row.active'),side=$('.side-list');
  if(active&&side)side.scrollLeft=active.getBoundingClientRect().left-side.getBoundingClientRect().left;
  document.title=(studio()?'工作台 · ':mode==='preview'?'预览 · ':'')+d.profile.title+' · 个人主页';
}
function jump(page,board=''){
  const shelf=$('#field');
  const source=shelf&&page==='detail'?{field:shelf,glow:$('.landing .atmosphere'),spine:dlg.open?$('.sample',dlg)?.getBoundingClientRect():rack?.origin()}:null;
  if(source)shelf.onpointermove=shelf.onpointerdown=shelf.onpointerup=shelf.onpointercancel=null;
  if(page!=='detail')restoreTurn=0;
  close();filter=board;query='';screen=page;
  render();window.scrollTo(0,0);projectAddress();
  if(page==='detail'&&$('.detail')){
    const detail=$('.detail');
    clearEntry=source?Glass.entry(detail,source,selected+1,Art.ink(findBoard(board).cover),dark):Reveal.start(detail,0,420);
  }
}
function updateFull(){
  const el=$('[data-a=fullscreen]');
  if(el)el.outerHTML=fullButton();
}
for(const name of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(name,updateFull);
async function toggleFull(){
  const root=document.documentElement;
  try{
    if(fullscreen())await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
    else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root);
  }catch{toast('当前窗口不支持全屏，请用浏览器打开。')}
}

function entriesHTML(items,controls=studio()) {
  return items.map((e,i)=>{
    const copy=!controls&&english&&briefCopies(e)?.en;
    return `<div class="row">
    <button type="button" data-a="read" data-id="${e.id}" class="record">
      <span class="no">${pad(i+1)}</span>${svg(e.type,19)}
      <span class="row-title">${esc(copy?.title||e.title)}</span>
      <span class="from">${esc(findBoard(e.boardId).name)}</span>
      <span class="kind">${esc(copy?.kind||category(e))}</span>
    </button>
    ${controls?icon('edit-entry','edit','编辑内容',e.id)+icon('remove-entry','trash','删除内容',e.id):btn('read',svg('next',15),'icon',e.id,'查看内容')}
  </div>`}).join('')||`<div class="empty">${query?'没有匹配的内容，试试其他关键词。':controls?'这里还没有内容。可以写图文，或导入文件和链接。':'这里还没有公开内容。'}</div>`;
}
function results() {
  const word=query.trim().toLowerCase();
  return data().entries.filter(e=>(!filter||filter===e.boardId)&&(!word||[e.title,e.body,e.url,e.filename,findBoard(e.boardId).name,...(e.blocks||[]).flatMap(part=>[part.caption,part.filename,part.body])].some(s=>s?.toLowerCase().includes(word))));
}
function library() {
  const d=data(), b=findBoard(filter), rows=results();
  if(!studio())return `<main class="finder">
    <div class="head">${btn('home',svg('prev',18)+' 档案架','back')}${tools()}</div>
    <div class="index-paper">
      <div class="section-code"><span>ARCHIVE INDEX</span><span class="count"><strong>${pad(rows.length)}</strong></span></div>
      <label class="searchbar">${svg('search',24)}<input id="query" type="search" autocomplete="off" aria-label="检索" placeholder="检索标题、正文或链接" value="${esc(query)}"><kbd>/</kbd></label>
      <div id="results">${entriesHTML(rows)}</div>
    </div>
  </main>`;
  const additions=missingProjects(),updates=summaryUpdates(),photo=missingPhotography();
  const side=d.boards.map((x,i)=>`<div class="side-row ${x===b?'active':''}">${btn('board-filter',`<i style="--c:${Art.ink(x.cover)}"></i><span>${esc(x.name)}</span><small>${rowsOf(x.id).length}</small>`,'',x.id)}${studio()?icon('edit-board','edit','编辑板块 '+x.name,x.id):''}</div>`).join('');
  return `<div class="inner">${mast(false)}
  <div class="note-bar"><span>本机草稿　/　仅保存在此浏览器，发布后访客可见</span>${photo?btn('sync-photography','补入摄影作品','outline'):''}${additions.length?btn('sync-projects','补入公开项目（'+additions.length+'）','outline'):''}${updates.size?btn('update-projects','更新未改过的简介（'+updates.size+'）','outline'):''}</div>
  <main class="library">
    <aside class="side">
      <div class="side-label">板块 / SECTIONS</div>
      <div class="side-list"><div class="side-row ${!b?'active':''}">${btn('board-filter',svg('grid',17)+' 全部内容 <small>'+d.entries.length+'</small>')}</div>${side}</div>
      ${studio()?btn('new-board',svg('add',16)+' 新建板块','add-board'):''}
    </aside>
    <section class="listing">
      <div class="list-top"><div><small>${esc(b?.subtitle||'CONTENT INDEX')}</small><h1>${esc(b?.name||'全部内容')}</h1></div>
      ${studio()?`<div class="actions">${btn('new-note',svg('edit',17)+' 写图文','solid')+btn('import',svg('upload',17)+(b?.id==='photography'?' 导入照片':' 导入内容'),'outline')}</div>`:`<div class="count"><strong>${pad(rows.length)}</strong><small>条内容</small></div>`}</div>
      <label class="searchbar">${svg('search',18)}<input id="query" type="search" autocomplete="off" aria-label="检索" placeholder="检索标题、正文或链接" value="${esc(query)}"><kbd>/</kbd></label>
      <div id="results">${entriesHTML(rows)}</div>
    </section>
  </main></div>${footer(1)}`;
}
function inspect(id) {
  const item=entryOf(id);if(!item)return;
  if(!studio() && screen==='list'&&!isGitHub(item)){
    selected=data().boards.findIndex(b=>b.id===item.boardId);
    entryIndex=readingRows(item.boardId).findIndex(e=>e.id===id);
    jump('detail',item.boardId);return;
  }
  const board=findBoard(item.boardId);
  modal(item.title,`<div class="info">${esc(board.name)}　/　${names[item.type]} ${item.blob?'　·　'+size(item.blob.size):''}</div>
    ${item.type==='image'?'<img class="image" alt="'+esc(item.title)+'">':''}
    <article class="prose"></article>
    ${item.type==='link'?'<a class="ext" rel="noopener noreferrer" target="_blank" href="'+esc(new URL(item.url).href)+'">'+svg('link')+' '+esc(item.url)+'</a>':''}
    ${item.blob?'<div class="filename">'+esc(item.filename)+'</div>':''}`,
    (studio()?btn('edit-entry','编辑','outline',id):'')+(item.blob?btn('download',svg('download',17)+' 下载文件','solid',id):item.type==='link'?'<a class="solid" href="'+esc(new URL(item.url).href)+'" target="_blank" rel="noopener noreferrer">访问链接</a>':btn('close','关闭','solid')),'reading');
  $('.prose',dlg).innerHTML=writer.body(item,modalAssets);
  if(item.type==='image') { objectUrl=URL.createObjectURL(item.blob);$('.image',dlg).src=objectUrl; }
}
function download(blob,name){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download=name;
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),45000);
}
function search() {
  if(screen!=='list'){jump('list');}
  $('#query').focus();$('#query').select();
}
// 仅在首次读取时替换未改过的内置示例。自建内容、改稿、标星及附件均保留。
async function refreshDefaults(saved,published){
  if(!published||!crypto.subtle)return saved;
  let {entries,boards}=saved;
  const stock=e=>e.updated===1748308719000&&!e.blocks&&!e.blob&&!e.filename;
  const old=entries.find(e=>e.id==='welcome'&&e.boardId==='profile'&&e.type==='note'&&!e.url&&stock(e));
  const current=published.entries.find(e=>e.id==='welcome'&&e.boardId==='profile'&&e.type==='note');
  if(old&&current&&current.updated>old.updated&&await gitHash(JSON.stringify([old.title,old.body]))==='3f41872a9b646a824758217243f9297af6c112e6'){
    entries=entries.map(e=>e===old?{...structuredClone(current),star:old.star}:e);
  }
  const example=boards.find(b=>b.id==='study'&&b.name==='学习空间'&&b.subtitle==='ACADEMICS'&&b.icon==='book'&&b.cover===2);
  if(example&&!published.boards.some(b=>b.id==='study')){
    const rows=entries.filter(e=>e.boardId==='study'),link=rows[0];
    if(rows.length===1&&link.id==='zje'&&link.type==='link'&&!link.star&&stock(link)&&
      await gitHash(JSON.stringify([link.title,link.body,link.url]))==='2bb92787f38166f8c7b475d2c69545c5621dedc5'){
      boards=boards.filter(b=>b!==example);
      entries=entries.filter(e=>e!==link);
    }
  }
  return {...saved,entries,boards};
}
async function edit() {
  const dest=screen==='detail'&&['profile','photography','code'].includes(filter)?filter:'';
  if(!work)work=await refreshDefaults(await Vault.load(pub),pub);
  await checkSummaries();
  mode='studio';jump('list',dest);
}
async function commit(next,message) {
  await Vault.save(next); work=next;
  close();render();toast(message);
}
function missingPhotography(){
  const board=pub?.boards.find(b=>b.id==='photography');
  if(!board||!work||work.boards.some(b=>b.id===board.id||b.name===board.name))return null;
  return board;
}
async function addPhotography(){
  const board=missingPhotography();if(!board)return;
  const ids=new Set(work.entries.map(e=>e.id));
  const entries=pub.entries.filter(e=>e.boardId===board.id&&!ids.has(e.id));
  const next={...work,boards:[...work.boards,{...board}],entries:[...work.entries,...structuredClone(entries)]};
  await Vault.save(next);work=next;selected=work.boards.length-1;
  jump('list',board.id);toast('摄影作品已加入本机工作台。');
}
function missingProjects(){
  if(!pub||!work?.boards.some(b=>b.id==='code'))return [];
  const saved=new Set(work.entries.map(e=>e.id));
  return pub.entries.filter(e=>e.boardId==='code'&&e.id.startsWith('project-')&&!saved.has(e.id));
}
// 对照已发布版本的正文指纹，只有标题和正文都未改过的本机副本才可由用户选择替换。
const originalSummaries=new WeakSet();
async function checkSummaries(){
  if(!pub||!crypto.subtle)return;
  const versions={
    "1797400875625": {
      "project-xbat": "e018bbd9e9b84c9a1d2e140e29706ba6532d3fad"
    },
    "1797400318114": {
      "project-atc": "127fc5818f879ef6c2e13abbfcfbde866b78be6b",
      "project-sea-ad": "150e1dd5202ee0272c249e645bf5c24334963a97",
      "project-xbat": "a9539ded2f291103bc72226c809151be649cdee8",
      "project-bmi3": "51b54c7abb335244866ae554405f98b447115754",
      "project-ibi1": "71de3fafc4b57c049eb5fab2edc32f8f642bdbd9",
      "project-work-rest": "275ec78c204ecc47797097197bc9fa8ff13b222a",
      "project-essays": "80b8c115af706fd5487a778bcbfc26d8c375e48f",
      "project-archive": "c9401abe8ee02a586730a9940a333de727b17d6e",
      "project-birthday": "0533fbfba7c1baa4961c7a6e17f7dfc4b8e1da8b",
      "project-state": "bd37106c5ef3ddce3ee9c879833d6a21471b2b73"
    },
    "1797232797000": {
      "project-atc": "24d6a08692f6564109f67350f4af470b7d8dd195",
      "project-sea-ad": "90498183e9e3462781b4646742ff1b8df3103fd5",
      "project-xbat": "66ff76c7fe20fc799c556ab92cb7f765391cbd2b",
      "project-bmi3": "a00f380563efca416a443510dabd3dedb0e5f288",
      "project-ibi1": "10c5dd983ed6b69edd9caa6fd2010b7a01431a30",
      "project-work-rest": "fa600523f9396a3418b26ab0d7d0c9b482dd6f65",
      "project-essays": "ee6cc165e9518e60d7511a9f2312e53f71989782",
      "project-archive": "72c8e5376a6319f7682a1f3386d67dab3200d77c",
      "project-birthday": "5febc898bbab4b225498c6f4463953e36e2de405",
      "project-state": "f4a24699070824bea6a17dccaa444e8215886013"
    },
    "1797229326000": {
      "project-atc": "105b37121426849afb62f42478330c1e96e7fc1a",
      "project-sea-ad": "400bdedbc33065f6cc632285888bd3cdaba0a99c",
      "project-xbat": "e1fb57f73c707e243f10fc9dbb3ca6ee92727db2",
      "project-bmi3": "787db9305e52de410e4cf8eca101dec37a60d429",
      "project-ibi1": "504a02278fae63ae3cd7f3b27d12a8c597c5c099",
      "project-work-rest": "e31e7cdb275fe0f8c04570133e7ad6b4deed72cb",
      "project-essays": "afcbd4938f7bef54371fb475dcff79e0fd1a82d4",
      "project-archive": "9458084c0a4bae8f54ad74d6034228b8d2c8e7c3",
      "project-birthday": "f93ea3904122532135abee9ac989620c0a12840f",
      "project-state": "0f3505fd5e4e234e8490bd71f944d808903f9dd4"
    },
    "1797231368000": {
      "project-atc": "0b7b73cc782aca135fcb6e875499ce12e1560597",
      "project-sea-ad": "95b7e2d3102fb4297d00b4bd86c6a2a9e6f87f7a",
      "project-xbat": "712016fdac8527a3e90c33dbcf28dc3fea236247",
      "project-bmi3": "2e3ca4b8e966a7691f299df3dcb7178c597cfb8d",
      "project-ibi1": "42c27bf8c5798da6fef389388e345efd701ac9b8",
      "project-work-rest": "3b012b349f7eab61dcd42359724b880620a267c4",
      "project-essays": "7a8401693a22b6c466f5dfa5fc4fc4c1e98bd46c",
      "project-archive": "3fb22bfb024db81b4219dfe97eef9acc1a3d16f4",
      "project-birthday": "906352a76249a849fb44aa4cf883c664c668e5b8",
      "project-state": "e113e3571efc49a25434f090f5b1c1ad445403b3"
    }
  };
  await Promise.all(work.entries.map(async e=>{
    const originals=versions[e.updated];
    if(!originals||e.boardId!=='code'||e.type!=='note'||e.blocks||e.blob||e.url||e.filename||!Object.hasOwn(originals,e.id))return;
    if(await gitHash(JSON.stringify([e.title,e.body]))===originals[e.id])originalSummaries.add(e);
  }));
}
function summaryUpdates(){
  const updates=new Map();
  if(!pub||!work)return updates;
  for(const e of work.entries){
    if(!originalSummaries.has(e))continue;
    const newer=pub.entries.find(p=>p.id===e.id&&p.boardId==='code'&&p.type==='note'&&p.updated>e.updated);
    if(newer)updates.set(e,{...structuredClone(newer),star:e.star});
  }
  return updates;
}
async function updateProjects(){
  const updates=summaryUpdates();
  if(!updates.size)return;
  const entries=work.entries.map(e=>updates.get(e)||e);
  await commit({...work,entries},'已更新 '+updates.size+' 篇项目介绍，保留了自行编辑的草稿。');
}
async function addProjects(){
  const additions=missingProjects();
  if(!additions.length)return;
  const entries=work.entries.slice();
  const at=entries.findIndex(e=>e.id==='github'&&e.boardId==='code');
  entries.splice(at<0?entries.length:at,0,...structuredClone(additions));
  await commit({...work,entries},'已补入 '+additions.length+' 条公开项目，原有草稿未变。');
}
const actions={
  'bio-language':switchBio,'project-language':switchProjectLanguage,
  'sync-photography':addPhotography,'sync-projects':addProjects,'update-projects':updateProjects,
  home:()=>{if(studio()){if(!pub){location.reload();return}mode='public';selected=0}jump('home')},
  all:()=>jump('list'),studio:edit,search,close:dismiss,directory,model:inspectModel,
  'focus-board':id=>focusBoard(data().boards.findIndex(b=>b.id===id)),
  prev:()=>focusBoard(selected-1,-1),next:()=>focusBoard(selected+1,1),
  'open-board':openBoard,chapter:id=>chapter(id),fullscreen:toggleFull,contents,motion,
  'page-previous':()=>turn(-1),'page-next':()=>turn(1),smaller:()=>fontChange(-1),larger:()=>fontChange(1),
  'board-filter':id=>{if(id)selected=data().boards.findIndex(b=>b.id===id);jump('list',id)},
  read:inspect,'photo-view':viewPhoto,
  attachment:(id,el)=>writer.open(entryOf(id).blocks,Number(el.dataset.part)),
  download:id=>{const e=entryOf(id);download(new Blob([e.blob],{type:'application/octet-stream'}),e.filename||e.title)},
  theme:()=>{if(screen==='detail')restoreTurn=turnIndex;dark=!dark;try{localStorage.setItem('eh-theme',dark?'dark':'light')}catch{}render()}
};
async function dispatch(fn) {
  if(busy)return;
  busy=true;
  try{await fn()}catch(e){toast(e.message||'操作失败，请重试。')}finally{busy=false}
}
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-a]');
  if(button&&actions[button.dataset.a])dispatch(()=>actions[button.dataset.a](button.dataset.id,button));
});
dlg.addEventListener('cancel',e=>{e.preventDefault();if(!busy)dismiss()});
document.addEventListener('input',e=>{
  if(e.target.id==='query'){
    query=e.target.value;const rows=results();$('#results').innerHTML=entriesHTML(rows);
    if($('.count strong'))$('.count strong').textContent=pad(rows.length);
  }
});
document.addEventListener('keydown',e=>{
  if(document.querySelector('.loupe[open],.specimen[open]'))return;
  if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.isComposing||dlg.open||busy)return;
  if(e.key==='Escape'){
    if($('#query')?.value){$('#query').value='';$('#query').dispatchEvent(new Event('input',{bubbles:true}))}
    else if(!studio()&&screen!=='home')jump('home');else if(studio())actions.home();
    return;
  }
  if(e.target.matches('input,textarea,select'))return;
  if(e.key==='/'){e.preventDefault();search()}
  if(e.key.toLowerCase()==='f'&&$('[data-a=fullscreen]')){e.preventDefault();toggleFull();return}
  if(screen==='detail'&&filter==='code'){
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();turn(e.key==='ArrowLeft'?-1:1);return;
    }
    if(e.key===' '&&e.target.closest('a,button'))return;
    const box=$('#body-page'),step=box.clientHeight*.85;
    const offsets={ArrowUp:-44,ArrowDown:44,PageUp:-step,PageDown:step,' ':e.shiftKey?-step:step,Home:-box.scrollHeight,End:box.scrollHeight};
    if(Object.hasOwn(offsets,e.key)){e.preventDefault();box.scrollTop+=offsets[e.key]}
    return;
  }
  if(screen==='detail'&&['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','PageDown','PageUp',' '].includes(e.key)){
    if(e.key===' '&&e.target.closest('a,button'))return;
    e.preventDefault();turn(['ArrowLeft','ArrowUp','PageUp'].includes(e.key)?-1:1);return;
  }
  if(screen==='list'||studio())return;
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
    e.preventDefault();const dir=['ArrowLeft','ArrowUp'].includes(e.key)?-1:1;focusBoard(selected+dir,dir)
  }else if(screen==='home'&&e.key==='Enter'&&!e.target.closest('a,button')&&data().boards[selected]){
    e.preventDefault();openBoard(data().boards[selected].id)
  }
});
window.addEventListener('hashchange',followProject);
async function start(){
  try{
    const res=await fetch('./public.json',{cache:'no-store'});
    if(!res.ok)throw Error('没有找到公开档案。');
    raw=await res.text();pub=await Release.decode(raw);
    if(!followProject())render();
    setInterval(time,1000);
  }catch(error){site.innerHTML='<div class="loading"><p>'+esc(error.message)+'</p>'+btn('retry','重新加载','solid')+btn('studio','打开已有本机草稿','outline')+'</div>'}
}

const field=(label,id,value='',max=100,placeholder='',more='')=>`<label class="field">${label}<input id="${id}" maxlength="${max}" placeholder="${esc(placeholder)}" value="${esc(value)}" ${more}></label>`;
const val=id=>$('#'+id,dlg).value.trim();
const check=(condition,message)=>{if(!condition)throw Error(message)};
const option=(value,label,on)=>`<option value="${esc(value)}" ${on?'selected':''}>${esc(label)}</option>`;
const cancel=btn('close','取消','outline');
let files=[],pendingRestore;
function boardForm(id) {
  const b=findBoard(id), at=b?work.boards.indexOf(b):work.boards.length;
  const colors=['金色','草绿','雾蓝','赤陶','浅紫','深麦','湖蓝','石墨'];
  const swatches=colors.map((color,i)=>`<label class="swatch" style="--c:${Art.ink(i+1)}"><input aria-label="${color}" type="radio" name="cover" value="${i+1}" ${i+1===(b?.cover||at%8+1)?'checked':''}><span></span></label>`).join('');
  modal(b?'编辑板块':'新建板块',
    field('板块名称','name',b?.name,32,'例如，日常随记','autofocus')+
    field('英文标签（选填）','subtitle',b?.subtitle,40,'JOURNAL')+
    `<div class="field">档案夹色标<div class="swatches">${swatches}</div></div>
    <label class="field">排列位置<select id="position">${Array.from({length:work.boards.length+(b?0:1)},(_,i)=>option(i,'第 '+(i+1)+' 位',i===at)).join('')}</select></label>`,
    (b?btn('remove-board','删除板块','text-danger',id):'')+cancel+btn('save-board',b?'保存':'创建板块','solid',id));
}
async function saveBoard(id) {
  const b=findBoard(id), name=val('name');
  check(name,'请填写板块名称。');
  check(!work.boards.some(x=>x!==b&&x.name===name),'已存在同名板块。');
  const nextBoard={name,id:b?.id||uid(),subtitle:val('subtitle'),cover:Number($('[name=cover]:checked',dlg)?.value)||b?.cover||1,icon:b?.icon||'folder'};
  const boards=work.boards.filter(x=>x!==b);
  boards.splice(Number(val('position')),0,nextBoard);
  filter=nextBoard.id;query='';
  await commit({...work,boards},b?'板块已更新':'已创建「'+name+'」');
}
function removeItem(id,board) {
  const entry=board?findBoard(id):entryOf(id),count=board?rowsOf(id).length:0;
  modal(board?'删除板块':'删除内容',`<p>确定要从本机删除「${esc(board?entry.name:entry.title)}」${count?'和其中的 '+count+' 条内容':''}吗？</p><p class="hint">此操作无法撤销。已公开的版本会保留到下次发布。</p>`,
    cancel+btn(board?'delete-board':'delete-entry','确认删除','danger',id));
}
function boardPicker(current){
  return `<label class="field">所属板块<select id="dest">${work.boards.map(b=>option(b.id,b.name,b.id===current)).join('')}</select></label>`;
}
function entryForm(type,item,drop=[]) {
  if(!work.boards.length){boardForm();toast('请先创建一个板块来存放内容。');return}
  if(type==='note'){
    modal(item?'编辑图文':'写图文',writer.layout(boardPicker(item?.boardId||filter),item),
      '<span class="meter"></span>'+cancel+btn('commit-post','保存到本机','solid'),'compose');
    composer=writer.mount(dlg,item,work.entries,toast,close);
    return;
  }
  const id=item?.id||'',isUpload=!item&&type==='file';
  files=drop;
  const tabs=type==='note'||item?'':`<div class="method">${btn('import',svg('file',17)+' 本地文件',isUpload?'active':'')+btn('add-link',svg('link',17)+' 网页链接',isUpload?'':'active')}</div>`;
  const content=isUpload?`<label class="drop" id="drop">${svg('upload',29)}<b>拖入文件或点此选择</b><span>${filter==='photography'?'可多选 JPG、PNG、WebP、GIF 或 AVIF。照片会保留原文件和拍摄信息，发布前请留意定位。':'可多选。TXT、Markdown 转成笔记，图片与其他附件保留原文件。'}</span><input type="file" multiple id="files" aria-label="选择文件"></label><div id="file-list"></div>`:
    field('标题','title',item?.title,160,'输入标题','autofocus')+
    (type==='link'?field('网址','url',item?.url,4096,'https://','type="url"'):'')+
    (item?.blob?'<div class="filename">'+esc(item.filename)+' · '+size(item.blob.size)+'</div>':'')+
    `<label class="field">${type==='note'?'正文（支持 Markdown）':'说明（选填）'}<textarea id="body" rows="${type==='note'?10:4}" placeholder="${type==='note'?'写点什么，或直接粘贴内容…':'添加说明…'}">${esc(item?.body)}</textarea></label>`;
  modal(item?'编辑内容':type==='note'?'写笔记':'导入内容',tabs+boardPicker(item?.boardId||filter)+content,
    (item?btn('compose-from','转为图文','to-post',id):'')+cancel+btn(isUpload?'load-files':'save-'+type,isUpload?'导入到本机':'保存到本机','solid',id));
  if(isUpload)showFiles();
}
function showFiles(){
  $('#file-list').innerHTML=files.map((file,i)=>`<div class="file-row"><span>${esc(file.name)}</span><small>${size(file.size)}</small>${icon('discard','close','移除文件',i)}</div>`).join('');
}
async function addEntries(items) {
  const ids=new Set(items.map(item=>item.id));
  const entries=[...items,...work.entries.filter(e=>!ids.has(e.id))];
  filter=items[0].boardId;query='';
  await commit({...work,entries},items.length===1?'已保存到本机':'已导入 '+items.length+' 条内容');
  files=[];
}
async function saveEntry(type,id){
  const title=val('title'), body=$('#body').value;
  check(title,'请填写标题。');
  const item={...entryOf(id),id:id||uid(),title,body,type,boardId:val('dest'),updated:Date.now()};
  if(type==='link'){
    let href;
    try{href=new URL(val('url'))}catch{}
    check(href&&['http:','https:'].includes(href.protocol)&&!href.username&&!href.password,'请输入有效的 http:// 或 https:// 网址。');
    item.url=href.href;
  }
  if(type==='note')check(body.trim(),'请填写笔记正文。');
  await addEntries([item]);
}
async function loadFiles(){
  check(files.length,'请先选择文件。');
  const items=[],boardId=val('dest');
  for(const file of files){
    check(await file.slice(0,8).text()!=='FROST001'&&!/\.frost$/i.test(file.name),'请在「设置与备份」中恢复备份文件。');
    const item={boardId,title:file.name.replace(/\.[^.]+$/,'').trim()||file.name,id:uid(),updated:Date.now()};
    if(/\.(md|markdown|txt)$/i.test(file.name)&&file.size<=4*1024*1024){
      item.type='note';item.body=await file.text();
    }else{
      item.type=/^image\/(png|webp|jpeg|gif|avif)$/i.test(file.type)?'image':'file';
      item.filename=file.name;
      item.blob=new Blob([file],{type:file.type||'application/octet-stream'});
    }
    items.push(item);
  }
  await addEntries(items);
}
document.addEventListener('dragover',e=>{
  if(!e.dataTransfer.types.includes('Files'))return;
  e.preventDefault();
  if(studio()&&$('#drop'))$('#drop').classList.add('over');
});
document.addEventListener('dragleave',e=>{if(e.target.closest('#drop'))$('#drop').classList.remove('over')});
document.addEventListener('drop',e=>{
  const dropped=[...e.dataTransfer.files]; if(!dropped.length)return;
  e.preventDefault();if(!studio()||busy)return;
  if($('#drop')){files.push(...dropped);showFiles();$('#drop').classList.remove('over')}
  else if(!dlg.open)entryForm('file',null,dropped);
});
function settings(){
  modal('设置与备份',field('主页名称','name',work.profile.title,32)+field('页脚介绍','subtitle',work.profile.subtitle,110)+
    `<div class="backup"><h3>本机档案</h3><p>草稿仅在此浏览器保存。清除网站数据或更换设备前，请导出完整备份，妥善保管。</p><div class="actions">${btn('backup',svg('download',16)+' 导出备份','outline')}${btn('restore',svg('upload',16)+' 恢复备份','outline')}<input hidden type="file" accept=".frost" id="restore-file"></div></div>`,
    cancel+btn('save-profile','保存设置','solid'));
}
document.addEventListener('change',e=>{
  const input=e.target;
  if(input.id==='files'){files.push(...input.files);input.value='';showFiles()}
  if(input.id==='restore-file'&&input.files[0])dispatch(async()=>{
    const file=input.files[0];input.value='';
    pendingRestore=await Vault.unpack(file);
    modal('恢复本机档案',`<p>备份含 ${pendingRestore.boards.length} 个板块、${pendingRestore.entries.length} 条内容。恢复会覆盖本机草稿，请先确保已备份。公开主页保持不变。</p>`,
      cancel+btn('confirm-restore','覆盖本机草稿','danger'));
  });
});
Object.assign(actions,{
  'new-board':()=>boardForm(),'edit-board':boardForm,'save-board':saveBoard,
  'remove-entry':id=>removeItem(id,false),'remove-board':id=>removeItem(id,true),
  'delete-entry':id=>commit({...work,entries:work.entries.filter(e=>e.id!==id)},'内容已删除'),
  'delete-board':id=>commit({...work,boards:work.boards.filter(b=>b.id!==id),entries:work.entries.filter(e=>e.boardId!==id)},'板块已删除'),
  'commit-post':async()=>{
    const e=composer.value();
    await addEntries([{...e,id:e.id||uid(),type:'note',updated:Date.now()}]);
  },
  'compose-from':id=>{
    const e=entryOf(id);
    const blocks=[];
    if(e.blob)blocks.push({type:e.type,filename:e.filename||e.title,blob:e.blob});
    if(e.type==='link'){
      let u;
      try{u=new URL(val('url'))}catch{}
      check(u&&['http:','https:'].includes(u.protocol)&&!u.username&&!u.password,'请检查链接地址。');
      blocks.push({type:'text',body:'['+u.hostname+']('+u.href.replaceAll('(','%28').replaceAll(')','%29')+')'});
    }
    blocks.push({type:'text',body:$('#body').value});
    entryForm('note',{id:e.id,boardId:val('dest'),type:'note',title:val('title'),blocks});
  },
  'new-note':()=>entryForm('note'),import:()=>entryForm('file'),'add-link':()=>entryForm('link'),
  'edit-entry':id=>entryForm(entryOf(id).type,entryOf(id)),
  'load-files':loadFiles,discard:i=>{files.splice(Number(i),1);showFiles()},
  settings,'save-profile':()=>{
    const title=val('name');check(title,'请填写主页名称。');
    return commit({...work,profile:{...work.profile,title,subtitle:val('subtitle')}},'主页信息已保存在本机');
  },
  backup:async()=>{download(await Vault.pack(work),'Edamoto-'+new Date().toISOString().slice(0,10)+'.frost');close();toast('已生成完整备份')},
  restore:()=>$('#restore-file').click(),
  'confirm-restore':async()=>{filter='';query='';await commit(pendingRestore,'已恢复本机档案');pendingRestore=null}
});
Object.keys(names).forEach(type=>{actions['save-'+type]=id=>saveEntry(type,id)});


// 选择列表与访客视图都使用即将提交的同一份快照。
let choices=null;
async function sameEntry(x,y){
  if(!y||['id','type','updated','body','url','title','boardId','filename'].some(k=>x[k]!==y[k]))return false;
  if(x.blocks||y.blocks){
    if(!x.blocks||!y.blocks||x.blocks.length!==y.blocks.length)return false;
    for(let i=0;i<x.blocks.length;i++)if(!await sameEntry(x.blocks[i],y.blocks[i]))return false;
  }
  if(x.caption!==y.caption)return false;
  if(!x.blob&&!y.blob)return true;
  if(!x.blob||!y.blob||x.blob.size!==y.blob.size)return false;
  const a=new Uint8Array(await x.blob.arrayBuffer()),b=new Uint8Array(await y.blob.arrayBuffer());
  return a.every((byte,i)=>b[i]===byte);
}
async function choose(){
  check(pub,'未能载入公开版，请重新载入主页后再发布。');
  const back=mode==='preview';
  if(back){mode='studio';jump('list')}
  if(!back||!choices){
    choices={boardIds:work.boards.filter(b=>pub.boards.some(p=>b.id===p.id&&p.name===b.name&&p.subtitle===b.subtitle&&p.icon===b.icon&&b.cover===p.cover)).map(b=>b.id),entryIds:[]};
    for(const e of work.entries){
      if(choices.boardIds.includes(e.boardId)&&await sameEntry(e,pub.entries.find(p=>e.id===p.id)))choices.entryIds.push(e.id);
    }
  }
  const html=work.boards.map(b=>{
    const present=choices.boardIds.includes(b.id);
    return `<section class="choice"><label class="check board"><input type="checkbox" value="${b.id}" ${present?'checked':''}><b>${esc(b.name)}</b><small>${esc(b.subtitle)}</small></label>${rowsOf(b.id).map(x=>`<label class="check item"><input type="checkbox" value="${x.id}" ${choices.entryIds.includes(x.id)?'checked':''}><span>${esc(x.title)}</span><small>${writer.summary(x)||names[x.type]}</small></label>`).join('')}</section>`;
  }).join('');
  modal('选择公开内容',`<p class="hint">勾选图文会一并公开文内的全部图片、附件和所属板块。现有公开内容如有修改，需重新勾选。未选的内容会在下一次发布后从主页移除。</p>
    <div class="summary-box"><b>${esc(work.profile.title)}</b><span>${esc(work.profile.subtitle)}</span><small>主页名称与介绍将一并公开</small></div>${html}`,
    '<span id="total"></span>'+cancel+btn('preview','预览所选','solid'));
  for(const input of all('.check input',dlg)){
    input.onchange=()=>{
      const section=input.closest('.choice');
      if(input.closest('.item')&&input.checked)$('.board input',section).checked=true;
      if(input.closest('.board')&&!input.checked)all('.item input',section).forEach(el=>el.checked=false);
      count();
    };
  }
  function count(){
    choices={boardIds:all('.board input:checked',dlg).map(i=>i.value),entryIds:all('.item input:checked',dlg).map(i=>i.value)};
    $('#total').textContent=choices.boardIds.length+' 个板块 · '+choices.entryIds.length+' 条内容';
  }
  count();
}
async function previewSelected(){
  const blob=await Release.encode(work,choices);
  const data=await Release.decode(await blob.text());
  preview={blob,data};mode='preview';selected=0;
  jump('home');
}
function release(){
  const d=preview.data;
  const removedBoards=pub.boards.filter(a=>!d.boards.some(b=>a.id===b.id));
  const removed=pub.entries.filter(a=>!d.entries.some(b=>a.id===b.id));
  modal('发布到 GitHub Pages',`<p><b>${d.boards.length} 个板块 · ${d.entries.length} 条内容 · ${size(preview.blob.size)}</b></p>
    <p class="hint">将替换 edamotoharu.github.io 的公开内容。所有人都能查看、下载所选内容和附件。撤下后，历史提交仍会保留。</p>
    ${removedBoards.length?'<p class="warning">这次将撤下板块「'+removedBoards.map(b=>esc(b.name)).join('」「')+'」。</p>':''}
    ${removed.length?'<p class="warning">这次将撤下 '+removed.length+' 条现有内容。</p>':''}
    <div class="backup"><h3>直接发布</h3>
    <p>使用仅限此仓库、具有 Contents 读写权限的 <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener noreferrer">GitHub 细粒度令牌</a>。仅发送给 GitHub API，本页不存储令牌。</p>
    ${field('','auth','',400,'GitHub 访问令牌','type="password" autocomplete="off" spellcheck="false"')}
    ${btn('push','提交并公开','solid')}</div>
    <details class="backup"><summary>不用令牌，手动发布</summary><p>下载公开文件，确认文件名为 public.json，再到 GitHub 上传到仓库根目录，提交到 main 分支。请勿上传 .frost 私人备份。</p>
    <div class="actions">${btn('export-public','下载 public.json','outline')}<a class="outline" href="https://github.com/${repo}/upload/main" target="_blank" rel="noopener noreferrer">打开上传页</a></div></details>`);
}
// GitHub 更新已有文件时使用旧版内容的 Git blob SHA。若他人先更新，服务端拒绝覆盖。
async function gitHash(text) {
  const file=new Blob([text]);
  const bytes=await new Blob(['blob '+file.size+'\0',file]).arrayBuffer();
  const hash=await crypto.subtle.digest('SHA-1',bytes);
  return [...new Uint8Array(hash)].map(n=>n.toString(16).padStart(2,'0')).join('');
}
async function push(id,button){
  check(location.origin==='https://edamotoharu.github.io','请在正式主页上直接发布，或使用手动发布。');
  const auth=val('auth');
  check(auth,'请输入 GitHub 访问令牌，或选择手动发布。');
  $('#auth').value='';
  const bytes=new Uint8Array(await preview.blob.arrayBuffer()),parts=[];
  for(let i=0;i<bytes.length;i+=24576)parts.push(btoa(String.fromCharCode(...bytes.subarray(i,i+24576))));
  button.disabled=true;button.textContent='正在提交…';
  try{
    const body=JSON.stringify({message:'Update public archive selection',branch:'main',content:parts.join(''),sha:await gitHash(raw)});
    let response;
    try{
      response=await fetch('https://api.github.com/repos/'+repo+'/contents/public.json',{
        method:'PUT',mode:'cors',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',
        headers:{Authorization:'Bearer '+auth,Accept:'application/vnd.github+json','Content-Type':'application/json'},body,
        signal:AbortSignal.timeout(60000)
      });
    }catch{throw Error('未收到提交结果，请先在 GitHub 核对提交记录，避免重复提交。')}
    if([409,422].includes(response.status))throw Error('公开版本已变化或提交冲突，请刷新核对后再发布。');
    if([401,403,404].includes(response.status))throw Error('无权更新仓库，请检查令牌的有效期、仓库和 Contents 写入权限。');
    check(response.ok,'提交失败（'+response.status+'），请检查网络或使用手动发布。');
    pub=preview.data;raw=await preview.blob.text();mode='public';preview=null;
    jump('home');toast('提交成功。GitHub Pages 更新后，访客即可看到新版。');
  }finally{button.disabled=false;button.textContent='提交并公开'}
}
Object.assign(actions,{choose,preview:previewSelected,release,push,'export-public':()=>download(preview.blob,'public.json'),retry:start});
start();
})();
