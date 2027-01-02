/* Instagram-style creation. Each type has its own screens and steps, like Instagram:
   Post:    Pick (square or 4:5, one or many) > Edit (filters, adjust) > New post (caption, tags) > Share
   Story:   Camera (shutter, gallery, Create text) > Story editor (text, ticket sticker, filters) > Your story 
   Reel:    Camera (length, speed, gallery, record) > Edit (filters, speed) > New reel (cover, caption, tags) > Share
   Merch / Tickets (only as R&B Dancehall Lovers): pick a real product or event > photo and caption > Share (with its shop / ticket tag)
   Music: pick a song, then use it on a post, story or reel */
const FILTERS=[['Normal','none'],['Clarendon','contrast(1.2) saturate(1.35)'],['Gingham','brightness(1.05) hue-rotate(-10deg)'],['Moon','grayscale(1) contrast(1.1) brightness(1.1)'],['Lark','contrast(.9) brightness(1.1) saturate(1.2)'],['Reyes','sepia(.22) brightness(1.1) contrast(.85) saturate(.75)'],['Juno','sepia(.2) contrast(1.15) brightness(1.1) saturate(1.4)'],['Slumber','saturate(.66) brightness(1.05) sepia(.2)'],['Crema','sepia(.25) contrast(.9) brightness(1.05)'],['Ludwig','contrast(1.05) saturate(.9) brightness(1.05)']];
const CR_ICON={cam:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',layers:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V6a2 2 0 0 1 2-2h10"/>',
  crop:'<path d="M6 3v13a2 2 0 0 0 2 2h13M3 6h13a2 2 0 0 1 2 2v13"/>',timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>',
  speed:'<path d="M12 21a9 9 0 1 1 9-9"/><path d="M12 12l5-4"/>',star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  sticker:'<path d="M15 3H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h7l8-8V6a3 3 0 0 0-3-3z"/><path d="M13 21v-5a3 3 0 0 1 3-3h5"/>'};
Object.assign(I,CR_ICON);
let cr=null;
const TXT_BG=['linear-gradient(160deg,#c11fd6,#ff5c7e)','linear-gradient(160deg,#4fa8ff,#5fe3c0)','linear-gradient(160deg,#0A0A0F,#3a2a55)','linear-gradient(160deg,#ffe95f,#ff5c7e)'];
const crCss=it=>{const a=it.adj||{b:0,c:0,s:0},f=(FILTERS.find(x=>x[0]===it.filter)||FILTERS[0])[1];
  return (f==='none'?'':f+' ')+`brightness(${1+a.b/100}) contrast(${1+a.c/100}) saturate(${1+a.s/100})`};
const crMedia=(it,style,extra)=>it.type==='text'?`<div style="${style}background:${it.bg};display:flex;align-items:center;justify-content:center;padding:28px;text-align:center"><b style="font-size:30px;line-height:1.15;color:#fff;letter-spacing:-.02em">${esc(it.text||'')}</b></div>`
  :it.type==='video'?`<video src="${it.url}" muted loop playsinline autoplay ${extra||''} style="${style}"></video>`:`<img src="${it.url}" alt="" ${extra||''} style="${style}">`;
const crFill='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;';
const crTitle=()=>({story:'New story',reel:'New reel',tix:'Share tickets',mer:'Share merch',music:'Add music'})[cr.mode]||'New post';
const crCur=()=>cr.items[cr.sel];
/* Merch and tickets are posted by R&B Dancehall Lovers only; the website refuses them from any other account. */
const canPromo=()=>S.as===true;
const MODES=[['post','POST'],['story','STORY'],['reel','REEL'],['mer','MERCH'],['tix','TICKETS'],['music','MUSIC']];
const firstStep=m=>m==='post'||m==='tix'||m==='mer'?'pick':m==='music'?'song':'cam';

function openCreate(mode){
  if(cr)return;
  const L=$('#layer'),w=document.createElement('div');w.className='create';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-label','Create');
  const m=canPromo()||mode!=='mer'&&mode!=='tix'?mode||'post':'post';
  cr={w,mode:m,step:firstStep(m),items:[],sel:0,etab:'filter',caption:'',loc:'',tags:[],tagq:'',tagl:null,ev:0,prod:null,open:'',alsoStory:false,alsoFeed:true,nocomment:false,
    text:'',track:null,mq:'',pcap:'',pimg:null,pfile:null,textOn:false,multi:false,ratio:'1:1',len:30,speed:1,sticker:0,showFilters:false};
  L.appendChild(w);crRender();
  if(!REDUCED)w.animate([{opacity:0,transform:'translateY(40px)'},{opacity:1,transform:'none'}],{duration:340,easing:SP});
}
function closeCreate(){
  if(!cr)return;const c=cr;cr=null;if(typeof RDLMusic!=='undefined'&&RDLMusic.playing&&c.mode==='music')RDLMusic.stop();
  const done=()=>c.w.remove();
  if(REDUCED){done();return}
  c.w.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(30px)'}],{duration:240,easing:SP,fill:'both'}).onfinish=done;
}
/* top bar (no colour strip) */
function crBar(left,title,right){return `<div class="crbar">${left}<b class="crt"><span>${title}</span></b>${right}</div>`}
const crX=()=>`<button class="crb" data-a="crclose" aria-label="Close">${svg('x','style="width:26px;height:26px"')}</button>`;
const crBack=()=>`<button class="crb" data-a="crback" aria-label="Back">${svg('back','style="width:26px;height:26px"')}</button>`;
const crNext=(on,label)=>`<button class="crb crnext" data-a="crnext" ${on?'':'disabled'}>${label||'Next'}</button>`;
/* the POST · STORY · REEL · MERCH · TICKETS · MUSIC switcher, only on the first screen of each type */
function crModes(){
  return `<div class="crmode ig" role="tablist">${MODES.filter(([m])=>canPromo()||m!=='mer'&&m!=='tix').map(([m,l])=>`<button class="m-${m} ${cr.mode===m?'on':''}" data-a="crmode" data-v="${m}" role="tab" aria-selected="${cr.mode===m}">${l}</button>`).join('')}</div>`;
}
function crRender(){
  if(!cr)return;const w=cr.w,m=cr.mode,st=cr.step;let h='';
  if(m==='post')h=st==='pick'?crPick():st==='edit'?crEdit():crDetails();
  else if(m==='story')h=st==='cam'?crCam():crStory();
  else if(m==='reel')h=st==='cam'?crCam():st==='edit'?crEdit():crDetails();
  else if(m==='tix'||m==='mer')h=crPromo(m);
  else if(m==='music')h=crMusic();
  const dark=(m==='story'||m==='reel')&&!(m==='reel'&&st==='share');
  w.className='create'+(dark?' dark':'')+' cr-'+m+' st-'+st;
  w.innerHTML=h;
  const t=$('#crcap',w);if(t)t.value=cr.caption;
  const on=$('.crmode.ig .on',w);if(on)on.scrollIntoView({inline:'center',block:'nearest'});
  const v=$('#crpv video',w);if(v&&m==='reel')v.playbackRate=cr.speed;
}
const fileInput=(id,accept,multi,capture)=>`<input id="${id}" type="file" accept="${accept}" ${multi?'multiple':''} ${capture?`capture="${capture}"`:''} hidden>`;
const ACC_ALL='image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif,video/mp4,video/quicktime,video/webm',ACC_VID='video/mp4,video/quicktime,video/webm',ACC_IMG='image/jpeg,image/png,image/webp,image/heic,image/heif';

/* ===== POST: pick ===== */
function crPick(){
  const it=crCur(),ratio=cr.ratio==='4:5'?'4/5':'1/1';
  const prev=it?crMedia(it,crFill+`filter:${crCss(it)}`):`<label class="cremp2" for="crfile">${svg('img','style="width:34px;height:34px"')}<b>Choose photos or videos</b><span>Up to 10, from your library</span></label>`;
  const tiles=cr.items.map((x,i)=>`<button class="crth ${i===cr.sel?'on':''}" data-a="crsel" data-v="${i}" aria-label="Select item ${i+1}">${x.type==='video'?`<video src="${x.url}" muted playsinline preload="metadata" style="${crFill}"></video>`:`<img src="${x.url}" alt="" style="${crFill}">`}${cr.multi?`<i class="crn">${i+1}</i>`:''}<i class="crx" data-a="crdel" data-v="${i}" aria-label="Remove">${svg('x','style="width:12px;height:12px"')}</i></button>`).join('');
  return `${crBar(crX(),'New post',crNext(!!it))}
  <div class="crprev sq" style="aspect-ratio:${ratio}">${prev}
    ${it?`<button class="crfloat l" data-a="crratio" aria-label="Crop: ${cr.ratio==='1:1'?'square':'portrait'}">${svg('crop','style="width:18px;height:18px"')}</button>`:''}
    ${it?`<button class="crfloat r ${cr.multi?'on':''}" data-a="crmulti" aria-pressed="${cr.multi}" aria-label="Select multiple">${svg('layers','style="width:18px;height:18px"')}</button>`:''}</div>
  <div class="row between crrec"><b>Recents</b><label class="crcamb" aria-label="Take a photo">${svg('cam','style="width:20px;height:20px"')}${fileInput('crcam','image/*',false,'environment')}</label></div>
  <div class="crgrid"><label class="crth add" aria-label="Choose from library">${svg('plus','style="width:28px;height:28px"')}<span>Library</span>${fileInput('crfile',ACC_ALL,true)}</label>${tiles}</div>
  ${crModes()}`;
}

/* ===== POST and REEL: edit ===== */
function crThumb(f,it){
  const m=it.type==='video'?`<video src="${it.url}" muted playsinline preload="metadata" style="${crFill}filter:${f[1]}"></video>`:`<img src="${it.url}" alt="" style="${crFill}filter:${f[1]}">`;
  return `<button class="crf ${it.filter===f[0]?'on':''}" data-a="crfilter" data-v="${f[0]}" aria-pressed="${it.filter===f[0]}"><span class="crfi">${m}</span><b>${f[0]}</b></button>`;
}
function crSlider(id,l,v){return `<label class="crsl"><span>${l}</span><input id="${id}" type="range" min="-50" max="50" value="${v}" aria-label="${l}"><output>${v}</output></label>`}
function crEdit(){
  const it=crCur(),a=it.adj||(it.adj={b:0,c:0,s:0}),reel=cr.mode==='reel';
  const tools=cr.etab==='filter'?`<div class="crfs">${FILTERS.map(f=>crThumb(f,it)).join('')}</div>`
    :cr.etab==='speed'?`<div class="crseg">${[0.5,1,1.5,2].map(s=>`<button class="${cr.speed===s?'on':''}" data-a="crspeed" data-v="${s}">${s}x</button>`).join('')}</div>`
    :`<div class="crsls">${crSlider('crb','Brightness',a.b)}${crSlider('crc','Contrast',a.c)}${crSlider('crs','Saturation',a.s)}<button class="crreset" data-a="crreset">Reset</button></div>`;
  return `${crBar(crBack(),reel?'Edit reel':'Edit',crNext(true))}
  <div class="crprev ${reel?'reel':'sq'}" id="crpv" style="${reel?'':`aspect-ratio:${cr.ratio==='4:5'?'4/5':'1/1'}`}">${crMedia(it,crFill+`filter:${crCss(it)}`)}${cr.items.length>1?`<span class="crcount">${cr.sel+1}/${cr.items.length}</span>`:''}</div>
  ${cr.items.length>1?`<div class="crstrip2">${cr.items.map((x,i)=>`<button class="crth sm ${i===cr.sel?'on':''}" data-a="crsel" data-v="${i}" aria-label="Edit item ${i+1}">${x.type==='video'?`<video src="${x.url}" muted playsinline preload="metadata" style="${crFill}"></video>`:`<img src="${x.url}" alt="" style="${crFill}">`}</button>`).join('')}</div>`:''}
  <div class="crtools">${tools}</div>
  <div class="crtabs" role="tablist">${[['filter','Filter'],['edit','Adjust']].concat(reel?[['speed','Speed']]:[]).map(([k,l])=>`<button class="${cr.etab===k?'on':''}" data-a="cretab" data-v="${k}" role="tab" aria-selected="${cr.etab===k}">${l}</button>`).join('')}</div>`;
}

/* ===== POST and REEL: details ===== */
/* Tag people: the ones picked, then people you follow or the ones the search finds. */
let crTagT;
const crTagList=()=>{const l=(cr.tagl||Object.keys(S.follow).map(n=>personOf(n)).filter(q=>q[4]).slice(0,8).map(q=>q[1])).filter(h=>!cr.tags.includes(h));
  return cr.tags.map(h=>`<button data-a="crtagx" data-v="${esc(h)}" class="on" aria-label="Remove @${esc(h)}">@${esc(h)}${svg('x','style="width:12px;height:12px;margin-left:6px;vertical-align:-2px"')}</button>`).concat(l.map(h=>`<button data-a="crtagadd" data-v="${esc(h)}">@${esc(h)}</button>`)).join('')||`<span class="mute">${cr.tagl?'No one found':'Search for someone'}</span>`};
const crTagPaint=()=>{const l=cr&&$('#crtgl',cr.w);if(l)l.innerHTML=crTagList()};
async function crTagFind(){const q=cr&&cr.tagq.trim();if(!cr)return;if(!q){cr.tagl=null;return crTagPaint()}if(needAccount())return;
  const r=await social('/people?q='+encodeURIComponent(q));if(!cr||cr.tagq.trim()!==q||!r)return;cr.tagl=r.people.map(p=>{nameOf(p);return p.handle}).filter(Boolean);crTagPaint()}
Object.assign(A,{
  crtagadd:v=>{if(cr.tags.length>=20)return fail('You can tag up to 20 people.');cr.tags.push(v);cr.tagq='';cr.tagl=null;keepCap();crRender()},
  crtagx:v=>{cr.tags=cr.tags.filter(h=>h!==v);keepCap();crRender()}
});
const CR_PLACES=['Bulawayo','Harare','Johannesburg','Sandton','London'];
function crDetails(){
  const it=crCur(),ev=cr.ev?EVENTS.find(e=>e.id===cr.ev):null,reel=cr.mode==='reel';
  const sw=(on,a,label)=>`<button class="crsw ${on?'on':''}" data-a="${a}" role="switch" aria-checked="${on}" aria-label="${label}"><i></i></button>`;
  const exp=cr.open==='loc'?crPlaces()
   :cr.open==='tag'?`<div class="crexp"><input id="crtag" type="search" placeholder="Name or username" value="${esc(cr.tagq)}" maxlength="40" autocomplete="off" autocapitalize="off" aria-label="Tag people"><div class="crchips" id="crtgl">${crTagList()}</div></div>`
   :cr.open==='ev'?`<div class="crexp"><div class="crchips">${EVENTS.slice(0,6).map(e=>`<button data-a="crev" data-v="${e.id}" class="${cr.ev===e.id?'on':''}">${esc(e.name)}</button>`).join('')||'<span class="mute">No events on sale</span>'}</div></div>`
   :cr.open==='mus'?crTrackPick()
   :cr.open==='prod'?`<div class="crexp"><div class="crchips">${PRODUCTS.map(p=>`<button data-a="crprod" data-v="${p.siteId}" class="${cr.prod===p.siteId?'on':''}">${esc(p.n)}</button>`).join('')||'<span class="mute">No merch yet</span>'}</div></div>`:'';
  const thumb=crMedia(it,crFill+`filter:${crCss(it)}`);
  return `${crBar(crBack(),reel?'New reel':'New post','<span style="width:48px"></span>')}
  <div class="crbody">
    ${reel?`<div class="crcover"><span class="crth cov">${thumb}</span><span class="crcovl">Cover</span></div><textarea id="crcap" placeholder="Describe your reel..." maxlength="2200" aria-label="Caption"></textarea>`
      :`<div class="crcap"><span class="crth sm" style="pointer-events:none">${thumb}${cr.items.length>1?`<i class="crn">${cr.items.length}</i>`:''}</span><textarea id="crcap" placeholder="Write a caption..." maxlength="2200" aria-label="Caption"></textarea></div>`}
    <div class="crlist">${crRow('tag','user','Tag people',cr.tags.length>1?cr.tags.length+' people':cr.tags[0]?'@'+cr.tags[0]:'')}${crRow('loc','pin','Add location',cr.loc)}${canPromo()?crRow('ev','ticket','Tag tickets',ev?ev.name:'')+crRow('prod','bag','Tag merch',cr.prod!=null?((PRODUCTS.find(p=>p.siteId===cr.prod)||{}).n||''):''):''}${crRow('mus','music','Add music',cr.track?cr.track.title:'')}${exp}</div>
    <div class="crlist">${reel?`<div class="crrow"><span>Also share to feed</span>${sw(cr.alsoFeed,'cralsofeed','Also share to feed')}</div>`:''}<div class="crrow"><span>Also share to story</span>${sw(cr.alsoStory,'cralso','Also share to story')}</div><div class="crrow"><span>Turn off commenting</span>${sw(cr.nocomment,'crnocom','Turn off commenting')}</div></div>
  </div>
  <div class="crfoot"><button class="crshare" data-a="crshare">Share</button></div>`;
}

/* ===== STORY and REEL: camera ===== */
function crCam(){
  const reel=cr.mode==='reel',last=crCur();
  const rail=reel
    ?`<button class="crtool" data-a="crlen" aria-label="Length ${cr.len} seconds"><b>${cr.len}</b><span>Length</span></button>
      <button class="crtool" data-a="crspeedc" aria-label="Speed ${cr.speed}x">${svg('speed','style="width:22px;height:22px"')}<span>${cr.speed}x</span></button>`
    :`<button class="crtool" data-a="crcreate" aria-label="Create a text story"><b>Aa</b><span>Create</span></button>`;
  return `<div class="crcam">
    <div class="crvf ${reel?'reel':''}"><div class="crvfh">${reel?'Record a clip or pick one from your library':'Take a photo or video, or pick one from your library'}</div></div>
    <div class="crtop">${crX()}<span></span></div>
    <div class="crrail">${rail}</div>
    <div class="crshut">
      <label class="crgal" aria-label="Library">${last&&last.type!=='text'?crMedia(last,crFill):svg('img','style="width:22px;height:22px"')}${fileInput('crfile',reel?ACC_VID:ACC_ALL,false)}</label>
      <label class="crbtn ${reel?'rec':''}" aria-label="${reel?'Record a video':'Take a photo'}"><i></i>${fileInput('crcam',reel?'video/*':'image/*',false,'environment')}</label>
      <span style="width:46px"></span>
    </div>
    ${crModes()}
  </div>`;
}

/* ===== STORY: editor ===== */
function crStory(){
  const it=crCur(),ev=cr.sticker?EVENTS.find(e=>e.id===cr.sticker):null;
  const stickers=cr.open==='stk'?`<div class="crstk">${EVENTS.length?EVENTS.slice(0,6).map(e=>`<button data-a="crsticker" data-v="${e.id}">${svg('ticket','style="width:16px;height:16px"')}${esc(e.name)}</button>`).join(''):'<span>No events on sale to link</span>'}</div>`:'';
  return `<div class="crsfull">${crMedia(it,crFill+`filter:${crCss(it)}`)}<div class="crsg"></div>
  ${it.type==='text'?'':`<input id="crtext" class="crtxt" type="text" placeholder="Type something" maxlength="80" value="${esc(cr.text||'')}" aria-label="Story text" style="${cr.textOn||cr.text?'':'display:none'}">`}
  ${ev?`<button class="crlink" data-a="crsticker" data-v="${ev.id}" aria-label="Remove ticket sticker">${svg('ticket','style="width:18px;height:18px"')}GET TICKETS · ${esc(ev.name)}</button>`:''}
  <div class="crtop">${crBack()}<div class="crtr">
    ${it.type==='text'?'':`<button class="crb lt crAa" data-a="crtext" aria-label="Add text">Aa</button>`}
    <button class="crb lt" data-a="cropen" data-v="mus" aria-label="Add music">${svg('music','style="width:22px;height:22px"')}</button>
    ${canPromo()?`<button class="crb lt" data-a="cropen" data-v="stk" aria-label="Ticket sticker">${svg('sticker','style="width:24px;height:24px"')}</button>`:''}
    ${it.type==='text'?`<button class="crb lt" data-a="crbg" aria-label="Change background">${svg('img','style="width:22px;height:22px"')}</button>`:`<button class="crb lt" data-a="crfiltt" aria-label="Filters">${svg('sparkle','style="width:22px;height:22px"')}</button>`}
  </div></div>
  ${stickers}${cr.open==='mus'?`<div class="crstk">${crTrackPick()}</div>`:''}
  ${cr.track?`<button class="crlink mus" data-a="crtrackx" aria-label="Remove music">${svg('music','style="width:16px;height:16px"')}${esc(cr.track.title)} · ${esc(cr.track.artist)}</button>`:''}
  <div class="crsbot">${cr.showFilters&&it.type!=='text'?`<div class="crfs sm">${FILTERS.map(f=>crThumb(f,it)).join('')}</div>`:''}
    <div class="row" style="gap:10px;padding:0 16px">
      <button class="crpost" data-a="crshare" style="flex:1"><span class="crav"><img src="logo.webp" alt=""></span>Your story</button>
      <button class="crpost go" data-a="crshare" aria-label="Share story">${svg('arrow','style="width:22px;height:22px"')}</button>
    </div></div></div>`;
}

/* ===== TICKETS and MERCH: pick a real event or product, add a photo and a line, share ===== */
const trk=t=>t?{id:t.id,title:t.title,artist:t.artist,art:t.art,url:t.url}:null;
/* TICKETS and MERCH look and work like POST: a big square preview, a grid below, Next, then caption and Share. */
const crPromoList=kind=>kind==='tix'?EVENTS.slice(0,12):PRODUCTS.slice(0,16);
const crPromoCur=kind=>kind==='tix'?EVENTS.find(e=>e.id===cr.ev):PRODUCTS.find(p=>p.siteId===cr.prod);
const crPromoSub=(kind,x)=>kind==='tix'?`${esc(x.venue)}, ${esc(x.city)} · ${fmtDate(x.iso)}`:(x.p>0?'$'+x.p.toFixed(2).replace(/\.00$/,''):'Price on request');
function crPromo(kind){
  const tix=kind==='tix',cur=crPromoCur(kind),list=crPromoList(kind);
  if(cr.step==='details')return crPromoDetails(kind,cur);
  const ratio=cr.ratio==='4:5'?'4/5':'1/1',img=cr.pimg?`<img src="${cr.pimg}" alt="" style="${crFill}">`:cur&&cur.img?bg(cur.g,cur.img,900):cur?bg(cur.g,'',900):'';
  const prev=cur?`${img}<div class="crlbl"><b>${esc(tix?cur.name:cur.n)}</b><i>${crPromoSub(kind,cur)}</i></div>`:`<div class="cremp2">${svg(tix?'ticket':'bag','style="width:34px;height:34px"')}<b>${tix?'Choose an event':'Choose a product'}</b><span>Tap one below</span></div>`;
  const tiles=list.map(x=>{const id=tix?x.id:x.siteId,on=(tix?cr.ev:cr.prod)===id;
    return `<button class="crth lab ${on?'on':''}" data-a="crpick" data-v="${id}" aria-pressed="${on}" aria-label="${esc(tix?x.name:x.n)}">${bg(x.g,x.img,260)}<b>${esc(tix?x.name:x.n)}</b></button>`}).join('');
  return `${crBar(crX(),crTitle(),crNext(!!cur))}
  <div class="crprev sq" style="aspect-ratio:${ratio}">${prev}
    ${cur?`<button class="crfloat l" data-a="crratio" aria-label="Crop: ${cr.ratio==='1:1'?'square':'portrait'}">${svg('crop','style="width:18px;height:18px"')}</button>`:''}
    ${cur?`<label class="crfloat r" for="crpfile" aria-label="Use your own photo">${svg('img','style="width:18px;height:18px"')}${fileInput('crpfile',ACC_IMG,false)}</label>`:''}</div>
  <div class="row between crrec"><b>${tix?'Events':'Products'}</b><span class="mute" style="font-size:12px">${list.length} on sale</span></div>
  <div class="crgrid"><a class="crth add" href="${SITE_ORIGIN}/admin.html#${tix?'events':'shop'}" target="_blank" rel="noopener noreferrer" aria-label="${tix?'Add a new event':'Add a new product'}">${svg('plus','style="width:28px;height:28px"')}<span>New</span></a>${tiles}</div>
  ${crModes()}`;
}
/* One line that opens an option, and the place picker: shared by posts and promos. */
const crRow=(k,ic,l,v)=>`<button class="crrow" data-a="cropen" data-v="${k}" aria-expanded="${cr.open===k}"><span class="row" style="gap:12px">${svg(ic,'style="width:20px;height:20px"')}${l}</span><span class="crval">${v?esc(v):''}<em>›</em></span></button>`;
const crPlaces=()=>`<div class="crexp"><input id="crloc" type="text" placeholder="Search a place" value="${esc(cr.loc)}" maxlength="60" aria-label="Location"><div class="crchips">${CR_PLACES.map(p=>`<button data-a="crplace" data-v="${esc(p)}" class="${cr.loc===p?'on':''}">${esc(p)}</button>`).join('')}</div></div>`;
function crPromoDetails(kind,cur){
  const tix=kind==='tix';
  const exp=cr.open==='loc'?crPlaces()
    :cr.open==='mus'?crTrackPick():'';
  const photo=cr.pimg?`<img src="${cr.pimg}" alt="" style="${crFill}">`:cur&&cur.img?bg(cur.g,cur.img,160):'';
  return `${crBar(crBack(),crTitle(),'<span style="width:48px"></span>')}
  <div class="crbody">
    <div class="crcap"><span class="crth sm" style="pointer-events:none">${photo}</span><textarea id="crcap" placeholder="Write a caption..." maxlength="2200" aria-label="Caption"></textarea></div>
    <div class="crlist">${crRow('loc','pin','Add location',cr.loc)}${crRow('mus','music','Add music',cr.track?cr.track.title:'')}${exp}
      <label class="crrow" for="crpfile2" style="cursor:pointer"><span class="row" style="gap:12px">${svg('img','style="width:20px;height:20px"')}${cr.pimg?'Change photo':'Use your own photo'}</span><span class="crval"><em>›</em></span>${fileInput('crpfile2',ACC_IMG,false)}</label>${cr.pimg?`<button class="crrow" data-a="crpimgx"><span class="row" style="gap:12px">${svg('x','style="width:20px;height:20px"')}Use the official photo</span></button>`:''}</div>
    <p class="mute" style="font-size:12px;margin:10px 4px">Your post shows a ${tix?'Get tickets':'shop'} tag that opens the real ${tix?'event':'product'}.</p>
  </div>
  <div class="crfoot"><button class="crshare" data-a="crpshare" ${cur?'':'disabled'}>Share</button></div>`;
}
/* a short list of songs to pick from, inside the post details and story editor */
function crTrackPick(){
  const M=RDLMusic;if(M.state==='idle')M.load();
  const t=M.tracks.slice(0,10);
  return `<div class="crexp crtp">${cr.track?`<button class="crtk on" data-a="crtrackx"><span class="crta"><i>${svg('music','style="width:16px;height:16px"')}</i></span><span class="crtn"><b>${esc(cr.track.title)}</b><i>${esc(cr.track.artist)}</i></span><span class="crtu">Remove</span></button>`:''}
    ${t.length?t.map((x,i)=>`<button class="crtk" data-a="crtrack" data-v="${i}"><span class="crta">${x.art?`<img src="${esc(x.art)}" alt="">`:`<i>${svg('music','style="width:16px;height:16px"')}</i>`}</span><span class="crtn"><b>${esc(x.title)}</b><i>${esc(x.artist)}</i></span><span class="crtu">Use</span></button>`).join(''):`<span class="mute" style="padding:8px">${M.state==='loading'||M.state==='idle'?'Loading songs...':'Songs could not load. Check your connection.'}</span>`}</div>`;
}
/* ===== MUSIC: choose a song first, then where to use it ===== */
function crMusicList(){
  const M=RDLMusic,q=(cr.mq||'').toLowerCase().trim();
  if(M.state==='idle')M.load();
  const rows=M.tracks.map((t,i)=>[t,i]).filter(([t])=>!q||(t.title+' '+t.artist).toLowerCase().includes(q));
  if(!rows.length)return `<p class="mute" style="padding:24px 8px;text-align:center">${M.state==='loading'||M.state==='idle'?'Loading songs...':q?'No songs match that.':'Songs could not load. Check your connection.'}</p>`;
  return rows.map(([t,i])=>{const on=cr.track&&cr.track.id===t.id,pl=M.cur===i&&M.playing;
    return `<div class="crtk ${on?'on':''}"><button class="crtpl" data-a="crsongplay" data-v="${i}" aria-label="${pl?'Pause':'Play'} ${esc(t.title)}">${t.art?`<img src="${esc(t.art)}" alt="">`:''}<b>${svg(pl?'pause':'play','style="width:18px;height:18px"')}</b></button><span class="crtn"><b>${esc(t.title)}</b><i>${esc(t.artist)}</i></span><button class="crtu ${on?'on':''}" data-a="crsong" data-v="${i}">${on?'Selected':'Select'}</button></div>`}).join('');
}
function crMusic(){
  return `${crBar(crX(),'Add music','<span style="width:48px"></span>')}
  <div class="crbody">
    <div class="crsearch">${svg('search','style="width:18px;height:18px"')}<input id="crmq" type="search" placeholder="Search songs" value="${esc(cr.mq||'')}" maxlength="40" aria-label="Search songs"></div>
    <p class="mute" style="font-size:12px;margin:8px 4px 4px">30-second previews from Apple Music and Deezer.</p>
    <div id="crml" class="crtp">${crMusicList()}</div>
  </div>
  ${cr.track?`<div class="crusebar"><span>Use <b>${esc(cr.track.title)}</b> on</span><button data-a="crusein" data-v="post">Post</button><button data-a="crusein" data-v="story">Story</button><button data-a="crusein" data-v="reel">Reel</button></div>`:''}
  ${crModes()}`;
}

/* ===== publishing ===== */
function crShareNow(){
  const c=cr,it=crCur();if(!it)return;const css=crCss(it);
  const cap=($('#crcap',c.w)||{value:c.caption}).value.trim();
  if(needAccount())return;
  if(c.mode==='story'){
    const words=it.type==='text';
    shareWithBar(c,{kind:'story',caption:words?it.text:(($('#crtext',c.w)||{}).value||c.text||'').trim(),look:words?TXT_BG.indexOf(it.bg):null,ev:c.sticker||0,track:trk(c.track),items:words?[]:[{type:it.type,file:it.file,css}]},'Added to your story',
      words?`<span style="${crFill}background:${it.bg}"></span>`:it.type==='video'?`<video src="${it.url}" muted playsinline style="${crFill}"></video>`:`<img src="${it.url}" alt="" style="${crFill}">`);return;
  }
  const evn=c.ev?(EVENTS.find(e=>e.id===c.ev)||{}).name:'',reel=c.mode==='reel',isVid=it.type==='video';
  c.caption=cap;
  shareWithBar(c,{kind:reel?'reel':'post',tags:c.tags.map(h=>'@'+h).join(' '),caption:cap+(evn?(cap?'\n':'')+'Going to '+evn:''),place:c.loc,ev:c.ev&&EVENTS.some(e=>e.id===c.ev&&e.ticketUrl)?c.ev:0,prod:c.prod,track:trk(c.track),nocomment:c.nocomment,inFeed:!reel||c.alsoFeed,
    items:(reel?[it]:c.items).map(x=>({type:x.type,file:x.file,css:crCss(x)}))},reel?'Reel shared':'Post shared',isVid?`<video src="${it.url}" muted playsinline style="${crFill}"></video>`:`<img src="${it.url}" alt="" style="${crFill}">`);
}
/* Closes the create screen and shows a bar at the top until the post is saved. If it could not be saved, the screen comes back as it was. */
async function shareWithBar(c,post,done,thumb){
  closeCreate();S.fview=post.kind==='reel'?'reels':'posts';if(post.kind==='reel')S.rpick=post.key;S.screen==='feed'?rerender():tab('feed');
  const bar=document.createElement('div');bar.className='postbar';
  bar.innerHTML=`<span class="pbt">${thumb}</span><div style="flex:1"><b>Sharing...</b><i class="pbp"><u></u></i></div>`;
  $('#app').appendChild(bar);
  if(!REDUCED)bar.animate([{transform:'translateY(-30px)',opacity:0},{transform:'none',opacity:1}],{duration:300,easing:SP});
  const line=bar.querySelector('.pbp u');line.animate([{width:'8%'},{width:'90%'}],{duration:post.items.some(x=>x.type==='video')?20000:5000,easing:'ease-out',fill:'forwards'});
  const saved=await publishPost(post);
  if(!saved){bar.remove();await new Promise(r=>setTimeout(r,300));if(!cr){cr=c;c.w.getAnimations().forEach(x=>x.cancel());$('#layer').appendChild(c.w);crRender()}return}
  line.animate([{width:'100%'}],{duration:200,fill:'forwards'});bar.querySelector('b').textContent='Shared';
  if(c.alsoStory&&c.items[0]&&c.items[0].type!=='text')await publishPost({kind:'story',caption:'',track:post.track,items:[post.items[0]]});
  c.items.forEach(x=>{if(x.url)URL.revokeObjectURL(x.url)});
  if(post.kind==='story')notify('story','Your story is live for 24 hours.',{banner:false,a:'story',v:'0'});
  else notify('post',post.kind==='reel'?'Your reel is live':'Your post is live',{banner:false,a:'tab',v:'feed'});ok(done);
  if(S.screen==='feed'){rerender();if(curEl)curEl.scrollTop=0}repage();
  setTimeout(()=>{bar.animate([{opacity:1},{opacity:0,transform:'translateY(-20px)'}],{duration:260,fill:'forwards'}).onfinish=()=>bar.remove()},900);
}

/* ===== actions ===== */
const keepCap=()=>{cr.caption=($('#crcap',cr.w)||{value:cr.caption}).value};
Object.assign(A,{
  compose:()=>openCreate('post'),newstory:()=>openCreate('story'),newreel:()=>openCreate('reel'),
  crclose:async()=>{if(cr&&cr.items.length){const y=await confirmDlg({title:'Discard '+(cr.mode==='post'?'post':cr.mode)+'?',body:'If you leave now, your edits will be lost.',ok:'Discard',cancel:'Keep editing',danger:true});if(!y)return}closeCreate()},
  crsel:v=>{cr.sel=+v;crRender()},
  crdel:v=>{const i=+v,x=cr.items[i];if(x&&x.url)URL.revokeObjectURL(x.url);cr.items.splice(i,1);cr.sel=Math.max(0,Math.min(cr.sel,cr.items.length-1));crRender()},
  crmulti:()=>{cr.multi=!cr.multi;if(!cr.multi&&cr.items.length>1){cr.items=[cr.items[cr.sel]];cr.sel=0}crRender()},
  crratio:()=>{cr.ratio=cr.ratio==='1:1'?'4:5':'1:1';crRender()},
  crmode:v=>{if(!cr||v===cr.mode)return;cr.mode=v;cr.step=firstStep(v);cr.items=cr.items.filter(x=>v==='reel'?x.type==='video':x.type!=='text');
    if(v!=='post'&&cr.items.length>1)cr.items=[cr.items[Math.min(cr.sel,cr.items.length-1)]];cr.sel=0;cr.open='';crRender()},
  crnext:()=>{const m=cr.mode;if(m!=='tix'&&m!=='mer'&&!crCur())return;
    if(m==='post')cr.step=cr.step==='pick'?'edit':'share';
    else if(m==='tix'||m==='mer'){if(!crPromoCur(m))return;keepCap();cr.step='details'}
    else if(m==='reel')cr.step=cr.step==='cam'?'edit':'share';
    crRender()},
  crback:()=>{const m=cr.mode,s=cr.step;cr.open='';
    if(m==='post')cr.step=s==='share'?'edit':'pick';
    else if(m==='tix'||m==='mer'){keepCap();cr.step='pick'}
    else if(m==='reel')cr.step=s==='share'?'edit':'cam';
    else{cr.step='cam';if(crCur()&&crCur().type==='text')cr.items=[]}
    crRender()},
  cretab:v=>{cr.etab=v;crRender()},
  crfilter:v=>{const it=crCur();it.filter=v;crRender();const f=$('.crf.on',cr.w);if(f)f.scrollIntoView({inline:'center',block:'nearest'})},
  crfiltt:()=>{cr.showFilters=!cr.showFilters;crRender()},
  crreset:()=>{const it=crCur();it.adj={b:0,c:0,s:0};crRender()},
  crspeed:v=>{cr.speed=+v;crRender()},
  crspeedc:()=>{const s=[0.5,1,1.5,2];cr.speed=s[(s.indexOf(cr.speed)+1)%s.length];crRender()},
  crlen:()=>{const l=[15,30,60,90];cr.len=l[(l.indexOf(cr.len)+1)%l.length];crRender()},
  crcreate:async()=>{const t=await promptDlg('Create a text story','What do you want to say?');if(!t||!cr)return;
    cr.items=[{type:'text',text:RDLSec.clean(t,120),bg:TXT_BG[0],filter:'Normal',adj:{b:0,c:0,s:0}}];cr.sel=0;cr.step='edit';crRender()},
  crbg:()=>{const it=crCur();it.bg=TXT_BG[(TXT_BG.indexOf(it.bg)+1)%TXT_BG.length];crRender()},
  crtext:()=>{cr.textOn=!cr.textOn;crRender();const t=$('#crtext',cr.w);if(t){t.style.display='block';t.focus()}},
  crsticker:v=>{cr.sticker=cr.sticker===+v?0:+v;cr.open='';crRender()},
  cropen:v=>{if(cr.mode!=='story')keepCap();cr.open=cr.open===v?'':v;crRender()},
  crplace:v=>{keepCap();cr.loc=v;crRender()},
  crev:v=>{keepCap();cr.ev=cr.ev===+v?0:+v;crRender()},
  crprod:v=>{keepCap();cr.prod=cr.prod===+v?null:+v;crRender()},
  cralso:()=>{keepCap();cr.alsoStory=!cr.alsoStory;crRender()},
  cralsofeed:()=>{keepCap();cr.alsoFeed=!cr.alsoFeed;crRender()},
  crnocom:()=>{keepCap();cr.nocomment=!cr.nocomment;crRender()},
  crshare:()=>crShareNow(),
  crtrack:v=>{const t=RDLMusic.tracks[+v];if(!t)return;keepCap();cr.track=trk(t);cr.open='';crRender()},
  crtrackx:()=>{keepCap();cr.track=null;cr.open='';crRender()},
  crpick:v=>{keepCap();if(cr.mode==='tix')cr.ev=cr.ev===+v?0:+v;else cr.prod=cr.prod===+v?null:+v;
    const e=cr.mode==='tix'?EVENTS.find(x=>x.id===cr.ev):PRODUCTS.find(x=>x.siteId===cr.prod);
    cr.caption=e?(cr.mode==='tix'?`${e.name}\n${e.venue}, ${e.city} · ${fmtDate(e.iso)}\nTickets are on sale. #rnb #dancehall`:`${e.n}${e.p>0?' · $'+e.p.toFixed(2).replace(/\.00$/,''):''}\nR&B Dancehall Lovers merch. #rnb #dancehall #merch`):'';crRender()},
  crpimgx:()=>{keepCap();cr.pimg=null;cr.pfile=null;crRender()},
  crpshare:()=>{const c=cr,tix=c.mode==='tix',e=tix?EVENTS.find(x=>x.id===c.ev):PRODUCTS.find(x=>x.siteId===c.prod);if(!e)return;keepCap();
    if(needAccount())return;
    const cap=RDLSec.clean(($('#crcap',c.w)||{value:c.caption}).value,2200,true);
    shareWithBar(c,{caption:cap,place:c.loc||(tix?e.city:'Merch'),ev:tix?e.id:0,prod:tix?null:e.siteId,track:trk(c.track),items:c.pfile?[{type:'image',file:c.pfile,css:''}]:[]},tix?'Ticket post shared':'Merch post shared',c.pimg?`<img src="${c.pimg}" alt="" style="${crFill}">`:bg(e.g||G.d,e.img,160))},
  crsongplay:v=>{RDLMusic.toggle(+v);setTimeout(()=>{const l=$('#crml',cr&&cr.w);if(l)l.innerHTML=crMusicList()},150)},
  crsong:v=>{const t=RDLMusic.tracks[+v];if(!t)return;cr.track=cr.track&&cr.track.id===t.id?null:trk(t);crRender()},
  crusein:v=>{if(!cr)return;RDLMusic.stop();const t=cr.track;cr.mode=v;cr.step=firstStep(v);cr.items=[];cr.sel=0;cr.open='';cr.track=t;crRender();setTimeout(()=>ok('Song added. Now choose your '+(v==='post'?'photos':v==='story'?'story':'reel')+'.'),200)}
});
/* a small text prompt in the app's own dialog style */
function promptDlg(title,ph){return new Promise(res=>{
  const L=$('#layer'),w=document.createElement('div');w.className='dlg';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
  w.innerHTML=`<div class="dlgc"><b style="font-size:18px">${esc(title)}</b><textarea id="crq" maxlength="120" rows="3" placeholder="${esc(ph)}" style="width:100%;margin-top:12px;border:0;border-radius:16px;background:#F4F4F8;padding:14px;font:inherit;resize:none"></textarea>
  <div class="row" style="gap:10px;margin-top:12px"><button class="btn sec" data-q="0" style="flex:1;background:#F4F4F8;color:#000">Cancel</button><button class="btn" data-q="1" style="flex:1">Next</button></div></div>`;
  w.style.cssText='position:absolute;inset:0;z-index:90;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;padding:24px';
  w.firstElementChild.style.cssText='background:#fff;color:#000;border-radius:26px;padding:20px;width:100%;max-width:360px';
  L.appendChild(w);setTimeout(()=>{const t=$('#crq',w);if(t)t.focus()},50);
  w.addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b)return;const v=b.dataset.q==='1'?($('#crq',w).value||'').trim():'';w.remove();res(v)});
})}
document.addEventListener('change',async e=>{
  if(cr&&(e.target.id==='crpfile'||e.target.id==='crpfile2')){const f=(e.target.files||[])[0];e.target.value='';if(!f)return;const bad=RDLSec.checkFile(f,'image');if(bad)return fail(bad);
    keepCap();const b=await RDLSec.stripImage(f);if(cr){if(cr.pimg)URL.revokeObjectURL(cr.pimg);cr.pimg=URL.createObjectURL(b);cr.pfile=b;crRender()}return}
  if(!cr||(e.target.id!=='crfile'&&e.target.id!=='crcam'))return;
  const input=e.target,raw=[...(input.files||[])];if(!raw.length)return;
  const m=cr.mode,max=m==='post'&&cr.multi?10:1,fs=[];
  for(const f of raw){const bad=RDLSec.checkFile(f,m==='reel'?'video':null);if(bad){fail(bad);continue}
    if(m!=='story'&&f.type.startsWith('video')&&f.size>30*1048576){fail('Videos can be up to 30 MB. Please choose a shorter one.');continue}
    fs.push(f.type.startsWith('image')?Object.assign(await RDLSec.stripImage(f),{_t:'image'}):f)}
  input.value='';if(!fs.length||!cr)return;
  fs.forEach(f=>{
    const type=f._t==='image'||(f.type||'').startsWith('image')?'image':'video';
    if(m==='reel'&&type!=='video')return;
    const item={file:f,url:URL.createObjectURL(f),type,filter:'Normal',adj:{b:0,c:0,s:0}};
    if(cr.items.length>=max){if(max===1){if(cr.items[0]&&cr.items[0].url)URL.revokeObjectURL(cr.items[0].url);cr.items=[item]}}else cr.items.push(item);
  });
  if(m==='reel'&&fs.some(f=>!f.type.startsWith('video')))fail('Reels need a video');
  cr.sel=cr.items.length-1;
  if(m==='story'||m==='reel')cr.step='edit';
  crRender();
});
document.addEventListener('input',e=>{
  if(!cr)return;const id=e.target.id;
  if(id==='crb'||id==='crc'||id==='crs'){
    const it=crCur(),a=it.adj;const v=+e.target.value;
    if(id==='crb')a.b=v;else if(id==='crc')a.c=v;else a.s=v;
    const o=e.target.parentNode.querySelector('output');if(o)o.textContent=v;
    const md=$('#crpv img,#crpv video',cr.w);if(md)md.style.filter=crCss(it);
  }
  if(id==='crmq'){cr.mq=e.target.value;const l=$('#crml',cr.w);if(l)l.innerHTML=crMusicList()}
  if(id==='crcap')cr.caption=e.target.value;
  if(id==='crloc')cr.loc=e.target.value;
  if(id==='crtag'){cr.tagq=e.target.value;clearTimeout(crTagT);crTagT=setTimeout(crTagFind,350)}
  if(id==='crtext')cr.text=e.target.value;
});
/* back from the website admin: pull in the new event or product so it can be picked */
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&cr&&(cr.mode==='tix'||cr.mode==='mer')&&typeof syncSite==='function')syncSite().then(()=>{if(cr&&(cr.mode==='tix'||cr.mode==='mer')){keepCap();crRender()}})});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&cr&&!document.querySelector('.sheet,.dlg'))A.crclose()});
