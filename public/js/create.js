/* Instagram-style creation flow: pick media, edit (filters and adjustments), then share.
   Posts: Pick > Edit > New post details > Share. Stories: Pick > Story editor > Your story. Reels: Pick (video) > Edit > Details > Share. */
const FILTERS=[['Normal','none'],['Clarendon','contrast(1.2) saturate(1.35)'],['Gingham','brightness(1.05) hue-rotate(-10deg)'],['Moon','grayscale(1) contrast(1.1) brightness(1.1)'],['Lark','contrast(.9) brightness(1.1) saturate(1.2)'],['Reyes','sepia(.22) brightness(1.1) contrast(.85) saturate(.75)'],['Juno','sepia(.2) contrast(1.15) brightness(1.1) saturate(1.4)'],['Slumber','saturate(.66) brightness(1.05) sepia(.2)'],['Crema','sepia(.5) contrast(1.25) brightness(1.15) saturate(.9)'],['Ludwig','contrast(1.05) brightness(1.05) saturate(2)'],['Aden','hue-rotate(-20deg) contrast(.9) saturate(.85) brightness(1.2)'],['Perpetua','brightness(1.05) saturate(1.1) hue-rotate(10deg)']];
const CR_ICON={cam:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',layers:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V6a2 2 0 0 1 2-2h10"/>'};
Object.assign(I,CR_ICON);
let cr=null;
const crCss=it=>{const a=it.adj||{b:0,c:0,s:0},f=(FILTERS.find(x=>x[0]===it.filter)||FILTERS[0])[1];
  return (f==='none'?'':f+' ')+`brightness(${1+a.b/100}) contrast(${1+a.c/100}) saturate(${1+a.s/100})`};
const crMedia=(it,style,extra)=>it.type==='video'?`<video src="${it.url}" muted loop playsinline autoplay ${extra||''} style="${style}"></video>`:`<img src="${it.url}" alt="" ${extra||''} style="${style}">`;
const crFill='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;';
const crTitle=()=>cr.mode==='story'?'New story':cr.mode==='reel'?'New reel':'New post';
const crCur=()=>cr.items[cr.sel];
function openCreate(mode){
  if(cr)return;
  const L=$('#layer'),w=document.createElement('div');w.className='create';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-label','Create');
  cr={w,mode:mode||'post',step:'pick',items:[],sel:0,etab:'filter',caption:'',loc:'',tag:'',ev:0,open:'',alsoStory:false,nocomment:false,text:'',multi:false};
  L.appendChild(w);crRender();
  if(!REDUCED)w.animate([{opacity:0,transform:'translateY(40px)'},{opacity:1,transform:'none'}],{duration:340,easing:SP});
}
function closeCreate(){
  if(!cr)return;const c=cr;cr=null;
  const done=()=>c.w.remove();
  if(REDUCED){done();return}
  c.w.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(30px)'}],{duration:240,easing:SP,fill:'both'}).onfinish=done;
}
function crBar(left,title,right){
  return `<div class="crbar">${left}<b class="crt">${logo(22)}<span>${title}</span></b>${right}</div><div class="crstrip"></div>`;
}
function crRender(){
  if(!cr)return;const w=cr.w;let h='';
  if(cr.step==='pick')h=crPick();else if(cr.step==='edit')h=cr.mode==='story'?crStory():crEdit();else h=crShare();
  w.className='create'+(cr.step==='edit'&&cr.mode==='story'?' dark':'');
  w.innerHTML=h;
  const t=$('#crcap',w);if(t){t.value=cr.caption}
}
/* ---- step 1: pick ---- */
function crPick(){
  const it=crCur(),tall=cr.mode!=='post';
  const accept=cr.mode==='reel'?'video/mp4,video/quicktime,video/webm':'image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif,video/mp4,video/quicktime,video/webm';
  const prev=it?crMedia(it,crFill+`filter:${crCss(it)}`):`<div class="cremp"><i class="crblob b1"></i><i class="crblob b2"></i><i class="crblob b3"></i><span class="crico">${svg(cr.mode==='reel'?'film':'img','style="width:30px;height:30px"')}</span><b>${cr.mode==='story'?'Share your night':cr.mode==='reel'?'Drop a reel':'Post the vibe'}</b><span>${cr.mode==='reel'?'Pick a video from your library':'Pick a photo or video from your library'}</span><em class="crgo">${svg('plus','style="width:16px;height:16px;stroke-width:2.6"')}Choose from library</em></div>`;
  const tiles=cr.items.map((x,i)=>`<button class="crth ${i===cr.sel?'on':''}" data-a="crsel" data-v="${i}" aria-label="Select item ${i+1}">${x.type==='video'?`<video src="${x.url}" muted playsinline preload="metadata" style="${crFill}"></video>`:`<img src="${x.url}" alt="" style="${crFill}">`}${cr.mode==='post'&&cr.multi?`<i class="crn">${i+1}</i>`:''}<i class="crx" data-a="crdel" data-v="${i}" aria-label="Remove">${svg('x','style="width:12px;height:12px;stroke-width:3"')}</i></button>`).join('');
  return `${crBar(`<button class="crb" data-a="crclose" aria-label="Close">${svg('x','style="width:26px;height:26px"')}</button>`,crTitle(),`<button class="crb crnext" data-a="crnext" ${it?'':'disabled'}>Next</button>`)}
  <div class="crprev ${tall?'tall':''}" ${it?'':`data-a="crpickbtn"`}>${prev}</div>
  <div class="row between crrec"><b>${svg('clk','style="width:16px;height:16px;color:#c11fd6"')}Recents</b><div class="row" style="gap:8px">${cr.mode==='post'?`<button class="crpill ${cr.multi?'on':''}" data-a="crmulti" aria-pressed="${cr.multi}">${svg('layers','style="width:16px;height:16px"')}Select multiple</button>`:''}<label class="crpill dk" title="Open camera"><span class="sr">Open camera</span>${svg('cam','style="width:18px;height:18px"')}<input id="crcam" type="file"  accept="${accept}" capture hidden></label></div></div>
  <div class="crgrid"><label class="crth add" aria-label="Choose from library">${svg('plus','style="width:28px;height:28px"')}<span>Library</span><input id="crfile" type="file" accept="${accept}" ${cr.mode==='post'?'multiple':''} hidden></label>${tiles}</div>
  <div class="crmode" role="tablist">${[['post','Post','grid'],['story','Story','plus'],['reel','Reel','film']].concat(S.acct==='org'?[['event','Event','ticket'],['merch','Merch','bag']]:[]).map(([m,l,ic])=>`<button class="m-${m} ${cr.mode===m?'on':''}" data-a="crmode" data-v="${m}" role="tab" aria-selected="${cr.mode===m}">${svg(ic,'style="width:16px;height:16px"')}${l}</button>`).join('')}</div>`;
}
/* ---- step 2: edit (post and reel) ---- */
function crThumb(f,it){
  const m=it.type==='video'?`<video src="${it.url}" muted playsinline preload="metadata" style="${crFill}filter:${f[1]}"></video>`:`<img src="${it.url}" alt="" style="${crFill}filter:${f[1]}">`;
  return `<button class="crf ${it.filter===f[0]?'on':''}" data-a="crfilter" data-v="${f[0]}" aria-pressed="${it.filter===f[0]}"><span class="crfi">${m}</span><b>${f[0]}</b></button>`;
}
function crSlider(id,l,v){return `<label class="crsl"><span>${l}</span><input id="${id}" type="range" min="-50" max="50" value="${v}" aria-label="${l}"><output>${v}</output></label>`}
function crEdit(){
  const it=crCur(),a=it.adj||(it.adj={b:0,c:0,s:0}),tall=cr.mode==='reel';
  const tools=cr.etab==='filter'?`<div class="crfs">${FILTERS.map(f=>crThumb(f,it)).join('')}</div>`:`<div class="crsls">${crSlider('crb','Brightness',a.b)}${crSlider('crc','Contrast',a.c)}${crSlider('crs','Saturation',a.s)}<button class="crreset" data-a="crreset">Reset</button></div>`;
  return `${crBar(`<button class="crb" data-a="crback" aria-label="Back">${svg('back','style="width:26px;height:26px"')}</button>`,'Edit',`<button class="crb crnext" data-a="crnext">Next</button>`)}
  <div class="crprev ${tall?'tall':''}" id="crpv">${crMedia(it,crFill+`filter:${crCss(it)}`)}${cr.items.length>1&&cr.mode==='post'?`<span class="crcount">${cr.sel+1}/${cr.items.length}</span>`:''}</div>
  <div class="crtools">${tools}</div>
  <div class="crtabs" role="tablist"><button class="${cr.etab==='filter'?'on':''}" data-a="cretab" data-v="filter" role="tab">Filter</button><button class="${cr.etab==='edit'?'on':''}" data-a="cretab" data-v="edit" role="tab">Edit</button></div>`;
}
/* ---- story editor ---- */
function crStory(){
  const it=crCur();
  return `<div class="crsfull">${crMedia(it,crFill+`filter:${crCss(it)}`)}<div class="crsg"></div>
  <input id="crtext" class="crtxt" type="text" placeholder="${cr.textOn?'Type something':''}" maxlength="80" value="${esc(cr.text||'')}" aria-label="Story text" style="${cr.textOn||cr.text?'':'display:none'}">
  <div class="crtop"><button class="crb lt" data-a="crback" aria-label="Back">${svg('back','style="width:26px;height:26px"')}</button><button class="crb lt crAa" data-a="crtext" aria-label="Add text">Aa</button></div>
  <div class="crsbot"><div class="crfs sm">${FILTERS.map(f=>crThumb(f,it)).join('')}</div>
  <div class="row" style="gap:10px;padding:0 16px"><button class="crpost" data-a="crshare" style="flex:1"><span class="crav" style="overflow:hidden;padding:0"><img src="logo.png" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%;background:#0A0A0F"></span>Your story</button><button class="crpost sec" data-a="crshare" aria-label="Share to story" style="width:56px;flex:none">${svg('send','style="width:22px;height:22px"')}</button></div></div></div>`;
}
/* ---- step 3: details and share ---- */
const CR_PLACES=['Skyline Rooftop, Bulawayo','Bulawayo','Harare','Johannesburg','London'];
function crShare(){
  const it=crCur(),ev=cr.ev?EVENTS.find(e=>e.id===cr.ev):null;
  const sw=(on,a)=>`<button class="crsw ${on?'on':''}" data-a="${a}" role="switch" aria-checked="${on}"><i></i></button>`;
  const row=(k,l,v,ic)=>`<button class="crrow" data-a="cropen" data-v="${k}"><span>${l}</span><span class="crval">${v?esc(v):''}<em>›</em></span></button>`;
  const exp=cr.open==='loc'?`<div class="crexp"><input id="crloc" type="text" placeholder="Add location" value="${esc(cr.loc)}" maxlength="60" aria-label="Location"><div class="crchips">${CR_PLACES.map(p=>`<button data-a="crplace" data-v="${esc(p)}" class="${cr.loc===p?'on':''}">${esc(p)}</button>`).join('')}</div></div>`
   :cr.open==='tag'?`<div class="crexp"><input id="crtag" type="text" placeholder="Search people" value="${esc(cr.tag)}" maxlength="60" aria-label="Tag people"></div>`
   :cr.open==='ev'?`<div class="crexp"><div class="crchips">${EVENTS.slice(0,6).map(e=>`<button data-a="crev" data-v="${e.id}" class="${cr.ev===e.id?'on':''}">${esc(e.name)}</button>`).join('')}</div></div>`
   :cr.open==='prod'?`<div class="crexp"><div class="crchips">${PRODUCTS.map(p=>`<button data-a="crprod" data-v="${p.siteId}" class="${cr.prod===p.siteId?'on':''}">${esc(p.n)}</button>`).join('')||'<span class="mute">No merch yet</span>'}</div></div>`:'';
  const thumb=crMedia(it,crFill+`filter:${crCss(it)}`);
  return `${crBar(`<button class="crb" data-a="crback" aria-label="Back">${svg('back','style="width:26px;height:26px"')}</button>`,crTitle(),'<span style="width:48px"></span>')}
  <div class="crbody"><div class="crcap"><span class="crth sm" style="pointer-events:none">${thumb}</span><textarea id="crcap" placeholder="Write a caption..." maxlength="300" aria-label="Caption"></textarea></div>
  <div class="crlist">${row('tag','Tag people',cr.tag)}${row('loc','Add location',cr.loc)}${row('ev','Tag tickets (an event)',ev?ev.name:'')}${row('prod','Tag merch',cr.prod!=null?((PRODUCTS.find(p=>p.siteId===cr.prod)||{}).n||''):'')}${exp}</div>
  <div class="crlist"><div class="crrow"><span>Also share to story</span>${sw(cr.alsoStory,'cralso')}</div><div class="crrow"><span>Turn off commenting</span>${sw(cr.nocomment,'crnocom')}</div></div>
  <div class="mute" style="font-size:12px;line-height:1.4;padding:4px 6px 0">Your posts are saved on this phone.</div></div>
  <div class="crfoot"><button class="crshare" data-a="crshare">Share</button></div>`;
}
/* ---- publishing ---- */
function crShareNow(){
  const c=cr,it=crCur(),css=crCss(it);
  const cap=($('#crcap',c.w)||{value:c.caption}).value.trim();
  if(c.mode==='story'){
    S.myStories.push({url:it.url,type:it.type,css,text:($('#crtext',c.w)||{}).value||c.text||''});
    closeCreate();S.fview='posts';S.screen==='feed'?rerender():tab('feed');
    setTimeout(()=>{ok('Added to your story');notify('story','Your story is live. Friends can see it for 24 hours.',{banner:false,a:'story',v:'0'})},300);return;
  }
  const id='u'+Date.now(),meta=(c.loc?c.loc+' · ':'')+'Just now';
  const evn=c.ev?(EVENTS.find(e=>e.id===c.ev)||{}).name:'';
  const medias=c.mode==='post'?c.items.map(x=>({url:x.url,type:x.type,css:crCss(x)})):[{url:it.url,type:'video',css}];
  const capt=cap+(evn?(cap?'\n':'')+'Going to '+evn:'');
  if(c.alsoStory&&c.mode==='post')S.myStories.push({url:it.url,type:it.type,css,text:''});
  const thumbUrl=it.url,isVid=it.type==='video';
  closeCreate();
  S.fview=c.mode==='reel'?'reels':'posts';S.screen==='feed'?rerender():tab('feed');
  const bar=document.createElement('div');bar.className='postbar';
  bar.innerHTML=`<span class="pbt">${isVid?`<video src="${thumbUrl}" muted playsinline style="${crFill}"></video>`:`<img src="${thumbUrl}" alt="" style="${crFill}">`}</span><div style="flex:1"><b>Sharing...</b><i class="pbp"><u></u></i></div>`;
  $('#app').appendChild(bar);
  if(!REDUCED)bar.animate([{transform:'translateY(-30px)',opacity:0},{transform:'none',opacity:1}],{duration:300,easing:SP});
  const fillA=bar.querySelector('.pbp u').animate([{width:'8%'},{width:'100%'}],{duration:1400,easing:'ease-in-out',fill:'forwards'});
  fillA.onfinish=()=>{
    notify('post',c.mode==='reel'?'Your reel is live':'Your post is live',{banner:false,a:'tab',v:'feed'});ok(c.mode==='reel'?'Reel shared':'Post shared');
    if(c.mode==='reel')S.reels.unshift({id,u:'You',acct:S.acct||'me',g:G.a,cap:capt||'New reel',likes:0,media:medias[0].url,css:medias[0].css});
    else S.posts.unshift({id,u:'You',acct:S.acct||'me',ts:Date.now(),loc:c.loc,meta,g:G.d,cap:capt,likes:0,ev:c.ev&&EVENTS.some(e=>e.id===c.ev&&e.ticketUrl)?c.ev:undefined,prod:c.prod!=null?c.prod:undefined,media:medias[0].url,mtype:medias[0].type,css:medias[0].css,medias:medias.length>1?medias:null,textOnly:false});
    bar.querySelector('b').textContent='Shared';
    if(S.screen==='feed'){rerender();if(curEl)curEl.scrollTop=0}
    setTimeout(()=>{bar.animate([{opacity:1},{opacity:0,transform:'translateY(-20px)'}],{duration:260,fill:'forwards'}).onfinish=()=>bar.remove()},900);
  };
}
/* ---- actions ---- */
Object.assign(A,{
  compose:()=>openCreate('post'),newstory:()=>openCreate('story'),
  crclose:async()=>{if(cr&&cr.items.length&&cr.step!=='done'){const y=await confirmDlg({title:cr.mode==='post'?'Discard post?':'Discard '+cr.mode+'?',body:'If you leave now, your edits will be lost.',ok:'Discard',cancel:'Keep editing',danger:true});if(!y)return}closeCreate()},
  crpickbtn:()=>{const f=$('#crfile',cr.w);f&&f.click()},
  crsel:v=>{cr.sel=+v;crRender()},
  crdel:v=>{const i=+v,x=cr.items[i];if(x)URL.revokeObjectURL(x.url);cr.items.splice(i,1);cr.sel=Math.max(0,Math.min(cr.sel,cr.items.length-1));crRender()},
  crmulti:()=>{cr.multi=!cr.multi;crRender()},
  crmode:v=>{cr.mode=v;if(v==='reel'){cr.items=cr.items.filter(x=>x.type==='video');cr.sel=0}if(v!=='post'&&cr.items.length>1){cr.items=[cr.items[Math.min(cr.sel,cr.items.length-1)]];cr.sel=0}crRender()},
  crnext:()=>{if(!crCur())return;
    if(cr.step==='pick')cr.step='edit';
    else if(cr.step==='edit')cr.step='share';
    crRender();},
  crback:()=>{if(cr.step==='share')cr.step='edit';else if(cr.step==='edit')cr.step='pick';crRender()},
  cretab:v=>{cr.etab=v;crRender()},
  crfilter:v=>{const it=crCur();it.filter=v;crRender();const f=$('.crf.on',cr.w);if(f)f.scrollIntoView({inline:'center',block:'nearest'})},
  crreset:()=>{const it=crCur();it.adj={b:0,c:0,s:0};crRender()},
  crtext:()=>{cr.textOn=!cr.textOn;crRender();const t=$('#crtext',cr.w);if(t){t.style.display='block';t.focus()}},
  cropen:v=>{cr.open=cr.open===v?'':v;cr.caption=($('#crcap',cr.w)||{value:cr.caption}).value;crRender()},
  crplace:v=>{cr.loc=v;cr.caption=($('#crcap',cr.w)||{value:cr.caption}).value;crRender()},
  crev:v=>{cr.ev=cr.ev===+v?0:+v;cr.caption=($('#crcap',cr.w)||{value:cr.caption}).value;crRender()},
  crprod:v=>{cr.prod=cr.prod===+v?null:+v;cr.caption=($('#crcap',cr.w)||{value:cr.caption}).value;crRender()},
  cralso:()=>{cr.caption=($('#crcap',cr.w)||{value:cr.caption}).value;cr.alsoStory=!cr.alsoStory;crRender()},
  crnocom:()=>{cr.caption=($('#crcap',cr.w)||{value:cr.caption}).value;cr.nocomment=!cr.nocomment;crRender()},
  crshare:()=>crShareNow()
});
document.addEventListener('change',async e=>{
  if(!cr||(e.target.id!=='crfile'&&e.target.id!=='crcam'))return;
  const input=e.target,raw=[...(input.files||[])];if(!raw.length)return;
  const max=cr.mode==='post'?10:1,fs=[];
  for(const f of raw){const bad=RDLSec.checkFile(f,cr.mode==='reel'?'video':null);if(bad){fail(bad);continue}
    fs.push(f.type.startsWith('image')?Object.assign(await RDLSec.stripImage(f),{_t:'image'}):f)}
  input.value='';if(!fs.length||!cr)return;
  fs.forEach(f=>{
    const type=f._t==='image'||(f.type||'').startsWith('image')?'image':'video';
    if(cr.mode==='reel'&&type!=='video')return;
    const item={url:URL.createObjectURL(f),type,filter:'Normal',adj:{b:0,c:0,s:0}};
    if(cr.items.length>=max){if(max===1){URL.revokeObjectURL(cr.items[0].url);cr.items[0]=item}else return}else cr.items.push(item);
  });
  if(fs.some(f=>cr.mode==='reel'&&!f.type.startsWith('video')))fail('Reels need a video');
  cr.sel=cr.items.length-1;crRender();
});
document.addEventListener('input',e=>{
  if(!cr)return;const id=e.target.id;
  if(id==='crb'||id==='crc'||id==='crs'){
    const it=crCur(),a=it.adj;const v=+e.target.value;
    if(id==='crb')a.b=v;else if(id==='crc')a.c=v;else a.s=v;
    const o=e.target.parentNode.querySelector('output');if(o)o.textContent=v;
    const m=$('#crpv img,#crpv video',cr.w);if(m)m.style.filter=crCss(it);
  }
  if(id==='crcap')cr.caption=e.target.value;
  if(id==='crloc')cr.loc=e.target.value;
  if(id==='crtag')cr.tag=e.target.value;
  if(id==='crtext')cr.text=e.target.value;
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&cr&&!document.querySelector('.sheet,.dlg'))A.crclose()});
