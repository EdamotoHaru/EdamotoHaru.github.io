'use strict';
// 图文、工作台预览和公开阅读共用安全渲染器。原始附件只在本次查看时创建对象地址。
window.ArticleTools=function({esc,svg,size,download}){
  function urls(){
    const map=new Map();
    return {
      url(file){if(!map.has(file))map.set(file,URL.createObjectURL(file));return map.get(file)},
      clear(){for(const value of map.values())URL.revokeObjectURL(value);map.clear()}
    };
  }
  const fileInfo=p=>`${svg('file',22)}<span><b>${esc(p.filename)}</b><small>${size(p.blob.size)}</small></span>`;
  const visual=p=>p.type==='image';
  const text=body=>({type:'text',body});
  const pictures='image/png,image/jpeg,image/gif,image/webp,image/avif';
  function summary(e){
    if(e.blob)return size(e.blob.size);
    const parts=e.blocks?.filter(p=>p.blob)||[];
    return parts.length ? parts.length+' 个附件 · '+size(parts.reduce((a,p)=>a+p.blob.size,0)) : '';
  }
  function body(e,assets,preview=false){
    if(!e.blocks)return Reader.render(e.body);
    return e.blocks.map((part,i)=>{
      if(!part.blob)return Reader.render(part.body);
      const attrs=preview?`data-preview="${i}"`:`data-a="attachment" data-id="${esc(e.id)}" data-part="${i}"`;
      const caption=part.caption?`<figcaption>${esc(part.caption)}</figcaption>`:'';
      return `<figure class="inline-part">${visual(part)?
        `<button type="button" class="inline-image" ${attrs} aria-label="放大图片 ${esc(part.filename)}"><img src="${assets.url(part.blob)}" alt="${esc(part.caption||part.filename)}"></button>`:
        `<button type="button" class="inline-file" ${attrs} aria-label="下载 ${esc(part.filename)}">${fileInfo(part)}${svg('download',19)}</button>`}${caption}</figure>`;
    }).join('\n');
  }
  function saveFile(p){
    download(new Blob([p.blob],{type:'application/octet-stream'}),p.filename);
  }
  // 放大图独立于工作台对话框，关闭时回到原文同一页、同一位置。
  function open(parts,i){
    let current=parts[i];if(!current?.blob)return;
    if(!visual(current)){saveFile(current);return}
    const images=parts.filter(visual),assets=urls(),view=document.createElement('dialog');
    view.className='loupe';
    view.setAttribute('aria-label','查看图片');
    document.body.append(view);
    function show(step){
      const index=(images.indexOf(current)+step+images.length)%images.length;
      current=images[index];
      view.innerHTML=`<div class="photo-bar"><span>${index+1}　/　${images.length}</span><button aria-label="下载图片">${svg('download')}</button><button aria-label="关闭图片" autofocus>${svg('close')}</button></div>
        <div class="photo-stage"><button aria-label="上一张" ${images.length===1?'hidden':''}>${svg('prev',26)}</button>
        <img src="${assets.url(current.blob)}" alt="${esc(current.caption||current.filename)}"><button aria-label="下一张" ${images.length===1?'hidden':''}>${svg('next',26)}</button></div>
        <div class="photo-note">${esc(current.caption||current.filename)}</div>`;
      const [save,exit,left,right]=view.querySelectorAll('button');
      save.onclick=()=>saveFile(current);exit.onclick=()=>view.close();
      left.onclick=()=>show(-1);right.onclick=()=>show(1);
      if(step)(step>0?right:left).focus();
    }
    view.onkeydown=e=>{
      e.stopPropagation();
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(e.key==='ArrowRight'?1:-1)}
    };
    view.onclose=()=>{assets.clear();view.remove()};
    show(0);view.showModal();
  }
  const iconPaths={
    undo:'M9 5L3 11l6 6M4 11h11a6 6 0 0 1 6 6v2',
    redo:'M15 5l6 6-6 6M20 11H9a6 6 0 0 0-6 6v2',
    dots:'M8 5h1M8 12h1M8 19h1M15 5h1M15 12h1M15 19h1',
    list:'M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13',
    quote:'M10 6H4v6h5q0 4-4 6m15-12h-6v6h5q0 4-4 6',
    cut:'M2 12h6m8 0h6m-10-2v4',
    stack:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z'
  };
  const shape=name=>iconPaths[name]?`<svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${iconPaths[name]}"/></svg>`:svg(name,19);
  const tool=(action,title,inner,extra='')=>`<button type="button" data-post="${action}" aria-label="${title}" title="${title}" ${extra}>${inner}</button>`;
  const bar=(name,label,icon=name)=>tool(name,label,shape(icon));
  function layout(picker,item){
    return `<div class="compose-top">${picker}
      <div class="edit-switch">${tool('preview','切换预览',shape('eye')+'<span>预览</span>','aria-pressed="false"')}</div></div>
      <div class="post-tools">
        <div class="inserts">${tool('photos','插入图片',shape('image')+'图片')}${tool('files','插入文件',shape('file')+'文件')}${tool('library','从工作台插入',shape('stack')+'素材')}${tool('link','插入链接',shape('link')+'链接')}</div>
        <div class="formats">${tool('headline','小标题','H₂')}${tool('bold','粗体','<b>B</b>')}${tool('italic','斜体','<i>I</i>')}${bar('list','列表')}${bar('quote','引用')}${bar('cut','分隔线')}</div>
        <div class="history">${bar('undo','撤销')}${bar('redo','重做')}</div>
        <input id="insert-photos" type="file" accept="${pictures}" multiple hidden><input id="insert-files" type="file" multiple hidden>
      </div>
      <div class="insert-panel" hidden></div>
      <div class="post-columns">
        <section class="paper-scroll" aria-label="图文编辑区">
          <input id="title" aria-label="标题" maxlength="160" placeholder="写下标题" value="${esc(item?.title)}" autofocus>
          <div class="blocks"></div>
          <div class="post-end">${tool('append','添加文字',shape('add')+' 添加文字')}<small>可拖入图片和文件，或粘贴截图</small></div>
        </section>
        <section class="proof" aria-label="图文预览">
          <div class="proof-meta"><span></span><small>实时预览</small></div>
          <div class="proof-sheet"><h1></h1><article class="prose"></article></div>
        </section>
      </div>
      <div class="discard-box" hidden><b>放弃未保存的修改？</b>${tool('stay','继续编辑','继续编辑')}${tool('exit','放弃修改','放弃修改')}</div>`;
  }

  function mount(dlg,item,entries,notify,close){
    const find=selector=>dlg.querySelector(selector);
    const title=find('#title'),dest=find('#dest'),blocks=find('.blocks'),panel=find('.insert-panel');
    const proof=find('.proof-sheet'),discard=find('.discard-box'),sheet=find('.paper-scroll');
    const assets=urls(),initial=item?.blocks||[text(item?.body||'')];
    const attached=entries.flatMap(e=>e.blocks||[e]).filter(b=>b.blob);
    let parts=initial.map(p=>({...p})),active=0,before=[],after=[],lastEdit=null,revision=0;
    let dragIndex,loading=false,dirty=false,focusPreview=false,previewFrame=0;
    let lastRange=[0,0],lastTarget=null;
    if(!parts.length||parts.at(-1).type!=='text')parts.push(text(''));
    const scope=new AbortController(),on=(node,event,fn)=>node.addEventListener(event,fn,{signal:scope.signal});
    const nodeAt=i=>blocks.children[i],inputAt=i=>nodeAt(i)?.querySelector('textarea,input');
    const indexOf=el=>Number(el?.closest('[data-n]')?.dataset.n);
    const button=k=>find('[data-post="'+k+'"]');
    const toast=msg=>{find('.form-error').textContent=msg};
    const state=()=>({parts:parts.map(p=>({...p})),title:title.value,board:dest.value,active,range:lastRange.slice()});
    let snapshot=state();
    function mark(key){
      discard.hidden=true;
      if(!key||key!==lastEdit||performance.now()-revision>850){
        before.push(snapshot);if(before.length>45)before.shift();
      }
      revision=performance.now();lastEdit=key;after=[];
      dirty=true;toast('');snapshot=state();
    }
    function resize(field){
      if(field?.tagName!=='TEXTAREA'||!field.clientWidth)return;
      field.style.height='0px';field.style.height=(field.scrollHeight+2)+'px';
    }
    function visibleFocus(i,start=0,end=start){
      const el=inputAt(i);if(!el)return;
      el.focus({preventScroll:true});el.setSelectionRange(start,end);
      el.scrollIntoView({block:'nearest'});active=i;remember(el);
    }
    function remember(el){
      const i=indexOf(el);
      if(!Number.isInteger(i))return;
      active=i;lastRange=[el.selectionStart,el.selectionEnd];lastTarget=el;
    }
    function undo(reverse){
      const from=reverse?after:before,to=reverse?before:after;
      if(!from.length)return;
      to.push(state());snapshot=from.pop();
      title.value=snapshot.title;dest.value=snapshot.board;
      parts=snapshot.parts.map(p=>({...p}));active=snapshot.active;
      lastEdit=null;dirty=true;redraw();visibleFocus(active,...snapshot.range);
    }
    function preview(){
      button('undo').disabled=!before.length;button('redo').disabled=!after.length;
      const prose=proof.querySelector('.prose');
      prose.innerHTML=body({blocks:parts},assets,true);
      const content=Array.from(prose.children).reduce((n,el)=>{
        const node=el.matches('figure')?el.querySelector('figcaption'):el;
        return n+Array.from((node?.textContent||'').replace(/\s/g,'')).length;
      },0);
      if(!prose.childElementCount)prose.innerHTML='<p class="placeholder">文字和图片将按编排顺序显示在这里。</p>';
      const attachments=parts.filter(p=>p.blob);
      const bytes=attachments.reduce((sum,p)=>sum+p.blob.size,0);
      find('.meter').textContent=content+' 字'+(attachments.length?'　'+attachments.length+' 个附件 · '+size(bytes).replace(' ','\u00a0'):'');
      find('.proof-meta span').textContent=dest.selectedOptions[0]?.textContent||'';
      proof.querySelector('h1').textContent=title.value||'未命名图文';
    }
    function soon(){
      if(!previewFrame)previewFrame=requestAnimationFrame(()=>{previewFrame=0;preview()});
    }
    function hidePanel(){panel.hidden=true;panel.replaceChildren()}
    function redraw(){
      lastTarget=null;hidePanel();
      const top=sheet.scrollTop;
      blocks.innerHTML=parts.map((p,i)=>{
        const side=`<div class="part-controls">
          ${tool('move','拖动排序',shape('dots'),'draggable="true"')}
          ${tool('up','上移',shape('up'),i?'':'disabled')}
          ${tool('down','下移',shape('down'),i===parts.length-1?'disabled':'')}
          ${tool('after','在下方插入文字',shape('add'))}
          ${bar('remove','移除','close')}
        </div>`;
        const field=p.blob?`<div class="edit-asset">
          ${visual(p)?`<button type="button" data-post="view" class="media-edit" aria-label="预览 ${esc(p.filename)}"><img src="${assets.url(p.blob)}" alt="${esc(p.filename)}"></button>`:
          `<button type="button" class="inline-file" data-post="view" aria-label="下载 ${esc(p.filename)}">${fileInfo(p)}${svg('download',18)}</button>`}
          <input aria-label="${visual(p)?'图片':'附件'}说明 ${i+1}" maxlength="400" placeholder="添加${visual(p)?'图片':'文件'}说明…" value="${esc(p.caption)}">
        </div>`:`<textarea rows="1" aria-label="正文 ${i+1}" placeholder="${i===0?'在这里开始写作，或插入图片和文件…':'继续写…'}"></textarea>`;
        return `<div class="post-part ${p.type}" data-n="${i}">${field}${side}</div>`;
      }).join('');
      parts.forEach((p,i)=>{if(!p.blob)inputAt(i).value=p.body});
      for(const el of blocks.querySelectorAll('textarea'))resize(el);
      sheet.scrollTop=top;preview();
    }
    function change(index,count,items,focus){
      parts.splice(index,count,...items);
      if(!parts.length)parts.push(text(''));
      active=Math.max(0,Math.min(focus,parts.length-1));lastRange=[0,0];
      mark();redraw();visibleFocus(active);
    }
    function move(from,to){
      if(!parts[from]||!parts[to]||to===from)return;
      const [part]=parts.splice(from,1);
      change(to,0,[part],to);
    }
    function append(i){change(i,0,[text('')],i)}
    function insert(items){
      if(!items.length)return;
      const part=parts[active],el=inputAt(active);
      let index=active,amount=0,right='';
      const next=[];
      if(!part.blob){
        const at=el===lastTarget?lastRange[0]:part.body.length;
        const left=part.body.slice(0,at).replace(/\n$/,'');right=part.body.slice(at).replace(/^\n/,'');
        if(left)next.push(text(left));
        amount=1;
      }else index++;
      next.push(...items);
      const focus=index+next.length;
      if(right||!parts[index+amount]||parts[index+amount].blob)next.push(text(right));
      change(index,amount,next,focus);
    }
    function pending(value){
      loading=value;
      for(const el of dlg.querySelectorAll('button,input,select,textarea')){
        if(value&&!el.disabled){el.dataset.pending='';el.disabled=true}
        if(!value&&el.hasAttribute('data-pending')){delete el.dataset.pending;el.disabled=false}
      }
    }
    async function addFiles(files,mode='auto'){
      if(loading||!files.length)return;
      const batch=[...files];pending(true);
      try{
        const items=[];
        for(const f of batch){
          if(!f.name||/\.frost\s*$/i.test(f.name)||await f.slice(0,8).text()==='FROST001')
            throw Error('私人备份不能插入正文，请从「设置与备份」恢复。');
          const supported=pictures.split(',').includes(f.type.toLowerCase());
          if(mode==='photos'&&!supported)throw Error('请选择 PNG、JPEG、GIF、WebP 或 AVIF 图片。其他格式可用「文件」插入。');
          const type=mode!=='files'&&supported?'image':'file';
          items.push({type,filename:f.name,blob:new Blob([f],{type:f.type||'application/octet-stream'}),caption:''});
        }
        pending(false);if(!scope.signal.aborted)insert(items);
      }catch(e){pending(false);notify(e.message||'附件读取失败，请重试。')}
    }
    function format(kind,url,label){
      if(parts[active].blob)append(active+1);
      const el=inputAt(active);
      const [start,end]=el===lastTarget?lastRange:[el.value.length,el.value.length];
      const selection=el.value.slice(start,end);
      let raw=selection||'文字',left='',right='',at=start,finish=end;
      if(kind==='bold'||kind==='italic'){
        left=right=kind==='bold'?'**':'*';
        if(selection.includes('\n')){
          const lines=selection.split('\n');
          const decorated=l=>l.length>=2*left.length&&l.startsWith(left)&&l.endsWith(right);
          const unwrap=lines.filter(l=>l.trim()).every(l=>decorated(l.trim()));
          raw=lines.map(line=>{
            const token=line.trim();
            if(!token)return line;
            const value=unwrap?token.slice(left.length,-right.length):decorated(token)?token:left+token+right;
            return line.replace(token,()=>value);
          }).join('\n');
          left=right='';
        }else if(start>=left.length&&el.value.slice(start-left.length,start)===left&&el.value.slice(end,end+right.length)===right){
          at-=left.length;finish+=right.length;left=right='';
        }
      }else if(kind==='link'){
        left='[';right=']('+url+')';raw=label;
      }else if(kind==='cut'){
        raw='';left='\n\n---\n\n';
      }else{
        const prefix={headline:'## ',list:'- ',quote:'> '}[kind];
        at=el.value.lastIndexOf('\n',Math.max(0,start-1))+1;
        if(start===0)at=0;
        const last=el.value.indexOf('\n',end);finish=last<0?el.value.length:last;
        const lines=el.value.slice(at,finish).split('\n'),remove=lines.every(line=>line.startsWith(prefix));
        raw=lines.map(line=>remove?line.slice(prefix.length):prefix+line).join('\n');
      }
      el.setRangeText(left+raw+right,at,finish,'end');
      const a=at+left.length;
      if(kind==='bold'||kind==='italic')el.setSelectionRange(a,a+raw.length);
      el.focus();remember(el);parts[active].body=el.value;
      resize(el);mark();preview();
    }
    function linkForm(){
      const part=parts[active];
      const selected=part.blob||inputAt(active)!==lastTarget?'':part.body.slice(...lastRange);
      panel.hidden=false;
      panel.innerHTML=`<div class="link-panel"><input aria-label="链接文字" placeholder="链接文字" value="${esc(selected)}"><input type="url" aria-label="链接地址" placeholder="https://">${tool('confirm-link','插入链接到正文','插入')}${bar('hide','取消插入链接','close')}</div>`;
      panel.querySelector('[type=url]').focus();
    }
    function linkSubmit(){
      const [label,href]=panel.querySelectorAll('input');let u;
      try{u=new URL(href.value.trim())}catch{}
      if(!u||!['https:','http:'].includes(u.protocol)||u.username||u.password){notify('请填写不含用户名或密码的 HTTP 或 HTTPS 地址。');href.focus();return}
      const name=(label.value.trim()||u.hostname).replaceAll('[','［').replaceAll(']','］');
      hidePanel();format('link',u.href.replaceAll('(','%28').replaceAll(')','%29'),name);
    }
    function library(){
      panel.hidden=false;
      panel.innerHTML=`<div class="pick-head"><b>工作台素材</b>${bar('hide','收起素材','close')}</div><div class="asset-picks">${attached.map((p,i)=>`<button type="button" data-post="pick" data-index="${i}">${visual(p)?`<img alt="" src="${assets.url(p.blob)}">`:svg('file',24)}<span>${esc(p.filename||p.title)}</span></button>`).join('')||'<span>暂无素材，可用上方「图片」或「文件」从本机插入。</span>'}</div>`;
    }

    function togglePreview(){
      focusPreview=!focusPreview;hidePanel();dlg.classList.toggle('view-proof',focusPreview);
      button('preview').setAttribute('aria-pressed',String(focusPreview));
      button('preview').querySelector('span').textContent=focusPreview?'编辑':'预览';
      if(!focusPreview)for(const field of blocks.querySelectorAll('textarea'))resize(field);
    }
    function protect(){
      if(loading)return true;
      if(!panel.hidden){hidePanel();return true}
      if(focusPreview){togglePreview();return true}
      if(!dirty)return false;
      discard.hidden=false;button('stay').focus();return true;
    }
    on(dlg,'click',e=>{
      const action=e.target.closest('[data-post]'),img=e.target.closest('[data-preview]');
      if(img){open(parts,Number(img.dataset.preview));return}
      if(!action||loading)return;
      const i=indexOf(action),name=action.dataset.post;
      switch(name){
        case 'undo':case 'redo':undo(name==='redo');break;
        case 'photos':case 'files':
          hidePanel();find('#insert-'+name).click();break;
        case 'view':open(parts,i);break;
        case 'up':case 'down':move(i,i+(name==='up'?-1:1));break;
        case 'remove':change(i,1,[],i);break;
        case 'append':append(parts.length);break;
        case 'after':append(i+1);break;
        case 'move':break;
        case 'link':linkForm();break;
        case 'confirm-link':linkSubmit();break;
        case 'library':library();break;
        case 'pick':{
          const p=attached[Number(action.dataset.index)];
          insert([{type:p.type,filename:p.filename||p.title,blob:p.blob,caption:''}]);break;
        }
        case 'preview':togglePreview();break;
        case 'stay':discard.hidden=true;break;
        case 'exit':close();break;
        case 'hide':hidePanel();toast('');break;
        default:format(name);
      }
    });
    on(dlg,'input',e=>{
      const field=e.target,i=indexOf(field);
      if(Number.isInteger(i)){
        const part=parts[i];
        if(part.blob)part.caption=field.value;
        else {part.body=field.value;resize(field)}
        remember(field);
      }else if(field!==title&&field!==dest)return;
      mark(field);soon();
    });
    for(const key of ['focusin','focusout','keyup','mouseup','select','touchend'])on(blocks,key,e=>{
      if(e.target.matches('textarea,input'))remember(e.target);
    });
    on(dlg,'keydown',e=>{
      if(e.isComposing||loading)return;
      if(e.key==='Enter'&&panel.contains(e.target)&&e.target.tagName==='INPUT'){e.preventDefault();linkSubmit();return}
      if(!e.metaKey&&!e.ctrlKey)return;
      const key=e.key.toLowerCase();
      if(key==='s'){e.preventDefault();find('[data-a="commit-post"]').click();return}
      if(panel.contains(e.target))return;
      if(key==='z'||key==='y'){e.preventDefault();undo(e.shiftKey||key==='y');return}
      if(e.target.tagName!=='TEXTAREA')return;
      if(key==='b'||key==='i'){e.preventDefault();format(key==='b'?'bold':'italic')}
      if(key==='k'){e.preventDefault();linkForm()}
    });
    on(dlg,'change',e=>{
      if(!['insert-photos','insert-files'].includes(e.target.id))return;
      addFiles(e.target.files,e.target.id.slice(7));e.target.value='';
    });
    on(dlg,'paste',e=>{
      const files=e.clipboardData?.files;
      if(!files?.length||focusPreview)return;
      e.preventDefault();addFiles(files);
    });
    function resetDrop(){
      sheet.classList.remove('over');
      for(const el of blocks.querySelectorAll('.target'))el.classList.remove('target');
    }
    on(blocks,'dragstart',e=>{
      if(!e.target.closest('[data-post=move]')){e.preventDefault();return}
      dragIndex=indexOf(e.target);e.dataTransfer.setData('text/plain','');e.dataTransfer.effectAllowed='move';
    });
    on(sheet,'dragover',e=>{
      if(dragIndex==null&&!e.dataTransfer.types.includes('Files'))return;
      e.preventDefault();resetDrop();sheet.classList.add('over');
      e.target.closest('[data-n]')?.classList.add('target');
    });
    on(dlg,'dragend',()=>{dragIndex=null;resetDrop()});
    on(sheet,'dragleave',e=>{if(!sheet.contains(e.relatedTarget))resetDrop()});
    on(dlg,'drop',e=>{
      const i=indexOf(e.target);resetDrop();
      if(dragIndex!=null){
        e.preventDefault();move(dragIndex,Number.isInteger(i)?i:parts.length-1);
        dragIndex=null;
      }else if(e.dataTransfer.files.length){
        e.preventDefault();e.stopPropagation();
        if(focusPreview)togglePreview();
        if(Number.isInteger(i)){
          if(i!==active)lastTarget=null;
          active=i;
        }else if(sheet.contains(e.target)){active=parts.length-1;lastTarget=null}
        addFiles(e.dataTransfer.files);
      }
    });
    on(window,'beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
    const observer=new ResizeObserver(()=>{
      for(const field of blocks.querySelectorAll('textarea'))resize(field);
    });
    observer.observe(blocks);
    redraw();
    return {
      value(){
        const name=title.value.trim();
        if(!name){if(focusPreview)togglePreview();title.focus();throw Error('请填写标题。')}
        const valid=parts.filter(p=>p.blob||p.body.trim());
        if(!valid.length)throw Error('请添加文字、图片或文件。');
        return {id:item?.id,title:name,boardId:dest.value,blocks:valid.map(p=>({...p}))};
      },
      protect,
      destroy(){
        observer.disconnect();scope.abort();cancelAnimationFrame(previewFrame);
        assets.clear();before=[];after=[];parts=[];
      }
    };
  }
  return {layout,body,summary,open,mount,urls};
};
