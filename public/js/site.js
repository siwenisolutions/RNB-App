/* Live data from the RnB Dancehall Lovers website (rnbdancehalllovers.co.zw/api/app): events, tickets, photos,
   merch and the official account's posts. Loads before app.js so the first screen already has real content:
   the last good copy is kept in localStorage, and a bundled snapshot (snapshot.js) is used on first run. */
const OFFICIAL={name:'RnB Dancehall Lovers',handle:'rnbdancehalllovers'};
const PAST=[];                 /* events that have finished (photos only, no tickets) */
const SITE={};                 /* contact details and bio from the website */
const STORY_FR={};             /* story frames by story index */
const CITIES=[                 /* city centres: the website has no venue coordinates, so maps use these */
  ['harare','Harare','ZW',[31.0522,-17.8292]],['bulawayo','Bulawayo','ZW',[28.6265,-20.1325]],
  ['johannesburg','Johannesburg','ZA',[28.0473,-26.2041]],['sandton','Sandton','ZA',[28.0567,-26.1076]],
  ['cape town','Cape Town','ZA',[18.4241,-33.9249]],['durban','Durban','ZA',[31.0218,-29.8587]],['pretoria','Pretoria','ZA',[28.1881,-25.7479]],
  ['london','London','GB',[-0.1276,51.5072]],['manchester','Manchester','GB',[-2.2426,53.4808]]];
const TZ_H={ZW:2,ZA:2,GB:0,XX:2};
const mk=id=>'m:'+id;
const titleCase=s=>s===s.toUpperCase()?s.toLowerCase().replace(/(^|[\s(-])([a-zà-ÿ])/g,(m,a,b)=>a+b.toUpperCase()):s;
const cleanName=s=>titleCase(String(s||'').replace(/[*_`]+/g,' ').replace(/^[\s\-–—,]+|[\s\-–—,]+$/g,'').replace(/\s+/g,' ').trim());
function shiftIso(iso,cc){const t=Date.parse(iso);if(isNaN(t))return '2026-01-01T00:00:00';return new Date(t+(TZ_H[cc]||0)*3600000).toISOString().slice(0,19)}
function placeOf(ev){
  const hit=s=>CITIES.find(c=>new RegExp('\\b'+c[0]+'\\b','i').test(s||''));
  const c=hit(ev.place)||hit(ev.venue)||hit(ev.title);
  const parts=String(ev.venue||'').split(',').map(x=>x.trim()).filter(Boolean);
  const isCity=x=>CITIES.some(c=>c[0]===x.toLowerCase()||c[1].toLowerCase()===x.toLowerCase());
  const city=parts.filter(isCity);
  const venue=cleanName(parts.filter(x=>!isCity(x)).join(', '))||cleanName(ev.title);
  const cityLabel=city.length?city.map(cleanName).join(', '):(c?c[1]:'Zimbabwe');
  const base=c||CITIES[0];
  return{venue,city:cityLabel,cc:c?c[2]:'ZW',lng:base[3][0],lat:base[3][1]}
}
function tiersOf(ev){
  const list=(ev.tiers||[]).map((t,i)=>({id:'t'+i,type:/vip/i.test(t.name)?'vip':/package|table/i.test(t.name)?'table':'ga',name:cleanName(t.name),
    price:+t.price||0,left:t.sold_out?0:99,desc:t.note||'',cur:t.currency||'USD'}));
  return list.length?list:[{id:'mt',type:'ga',name:'Tickets on Megaticket',price:0,left:99,desc:'Prices are shown at checkout.',unknown:true}]
}
const gOf=i=>[G.a,G.b,G.c,G.d][i%4];
/* Ticket types sold on our own checkout (set in the website admin: Events, Sell tickets here). */
function ownTiersOf(ev){
  return(ev.own_tiers||[]).map((t,i)=>({id:'o'+i,type:/vip/i.test(t.name)?'vip':/package|table/i.test(t.name)?'table':'ga',name:t.name,raw:t.name,
    price:(+t.price_cents||0)/100,left:t.left!=null?t.left:(t.sold_out?0:99),desc:[t.qty>1?t.qty+' tickets':'',t.note||''].filter(Boolean).join(' · '),cur:'USD',own:true}));
}
function mapEvent(ev,i){
  const p=placeOf(ev),cc=p.cc,iso=shiftIso(ev.starts_at,cc),end=ev.ends_at?Date.parse(ev.ends_at):Date.parse(ev.starts_at)+8*3600000;
  const flyers=(ev.flyer_ids||[]).map(mk),all=(ev.photo_ids||[]).map(mk),photos=all.filter(k=>!flyers.includes(k));
  return{id:ev.id,name:cleanName(ev.title),iso,city:p.city,cc,venue:p.venue,lng:p.lng,lat:p.lat,approx:true,genre:'both',g:gOf(i),going:0,
    img:flyers[0]||photos[0]||'',about:ev.description||'',reserve:!!ev.reserve,ticketUrl:ev.reserve?SITE_ORIGIN+'/events/'+ev.id:ev.ticket_url||'',tablesUrl:ev.tables_url||'',
    flyers,photos,photoCount:ev.photo_count||photos.length,flyersAt:ev.flyers_at,photosAt:ev.photos_at,startMs:Date.parse(ev.starts_at),past:Date.now()>end,
    own:!ev.reserve&&(ev.own_tiers||[]).length>0,tiers:(ev.own_tiers||[]).length?ownTiersOf(ev):ev.ticket_url?tiersOf(ev):[]}
}
const ofMs=s=>{const t=Date.parse(s||'');return isNaN(t)?0:t};
/* All photo ids from /api/app/photos ({events:{id:[ids]},gallery:[ids]}), kept for offline use. */
const ALLPH=(()=>{try{const v=JSON.parse(localStorage.getItem('rdl_allph')||'null');if(v&&v.events)return{events:v.events,gallery:v.gallery||[]}}catch(e){}return{events:{},gallery:[]}})();
function buildPosts(all,gallery){
  const out=[],at=e=>e.startMs;
  all.forEach(e=>{
    const when=e.city;
    if(e.flyers.length){
      out.push({id:'rdl-f'+e.id,u:OFFICIAL.name,g:e.g,pin:!e.past,ts:ofMs(e.flyersAt)||at(e),loc:when,likes:0,img:e.flyers[0],slides:e.flyers.length>1?e.flyers.slice(0,15):undefined,
        cap:`${e.name}\n${e.venue}, ${e.city} · ${fmtDate(e.iso)}, ${fmtTime(e.iso)}\n${e.past?'Thank you to everyone who came.':'Tickets are on sale now. Tap Get tickets.'} #rnb #dancehall`,ev:e.past?undefined:e.id})
    }else if(!e.past&&e.img){
      /* no flyer uploaded yet: still give every upcoming night its own ticket post */
      out.push({id:'rdl-t'+e.id,u:OFFICIAL.name,g:e.g,pin:1,ts:ofMs(e.photosAt)||at(e),loc:when,likes:0,img:e.img,
        cap:`${e.name}\n${e.venue}, ${e.city} · ${fmtDate(e.iso)}, ${fmtTime(e.iso)}\nTickets are on sale now. Tap Get tickets. #rnb #dancehall`,ev:e.id})
    }
    /* every photo the website has for this night (all of them once /api/app/photos answers), 15 per post */
    const fl=new Set(e.flyers),full=(ALLPH.events[e.id]||[]).map(mk).filter(k=>!fl.has(k)),ph=full.length>=e.photos.length?full:e.photos;
    if(ph.length){
      const ts=e.past?Math.max(ofMs(e.photosAt),at(e)):ofMs(e.photosAt)||at(e),parts=Math.ceil(ph.length/15),left=e.photoCount-ph.length;
      for(let n=0;n<parts;n++){const sl=ph.slice(n*15,n*15+15);
        out.push({id:'rdl-p'+e.id+(n?'-'+n:''),u:OFFICIAL.name,g:e.g,ts:ts-n*60000,loc:when,likes:0,img:sl[0],slides:sl.length>1?sl:undefined,ev:e.past?undefined:e.id,
          cap:`${e.name}${parts>1?` (${n+1} of ${parts})`:''}\n${e.venue}, ${e.city} · ${fmtDate(e.iso)}\n${e.past?'Photos from the night.':'Sneak peek.'}${n===parts-1&&left>0?` ${left} more on rnbdancehalllovers.co.zw.`:''} #rnb #dancehall #oldisthenewvibe`})}
    }
  });
  const gIds=ALLPH.gallery.length?ALLPH.gallery:gallery.map(x=>x.id);
  if(gIds.length){const gts=gallery.length?Math.max(...gallery.map(x=>ofMs(x.at))):Date.now(),parts=Math.ceil(gIds.length/15);
    for(let n=0;n<parts;n++){const g=gIds.slice(n*15,n*15+15).map(mk);out.push({id:'rdl-g'+(n?'-'+n:''),u:OFFICIAL.name,g:G.b,ts:gts-n*60000,loc:'Zimbabwe',likes:0,img:g[0],slides:g.length>1?g:undefined,cap:'More from our nights. Old is the new vibe. #rnb #dancehall'})}}
  return out.sort((a,b)=>(b.pin?1:0)-(a.pin?1:0)||b.ts-a.ts)
}
/* One merch post per product, spread through the top of the feed, each tagged so it opens the product. */
function buildMerchPosts(base){
  const top=base.length?Math.max(...base.map(p=>p.ts)):Date.now();
  return PRODUCTS.filter(p=>p.img).map((p,i)=>({id:'rdl-m'+p.siteId,u:OFFICIAL.name,g:p.g,ts:top-(i+1)*3*3600000,loc:'Merch',likes:0,img:p.img,prod:p.siteId,
    cap:`${p.n}\n${p.p>0?'$'+p.p.toFixed(2).replace(/\.00$/,''):'Price coming soon'}${p.inStock?'':' · Sold out'}\nOfficial R&B Dancehall Lovers merch. Tap Shop this. #rnb #dancehall #merch`}))
}
function buildProducts(list){
  return list.map((p,i)=>{
    const n=cleanName(p.name),k=/cap/i.test(n)?'caps':/jersey/i.test(n)?'jerseys':'accessories';
    return{k,n,p:p.price_cents>0?p.price_cents/100:0,t:k==='caps'?'Cap':k==='jerseys'?'Jersey':'Merch',lbl:k==='caps'?'Cap':k==='jerseys'?'Jersey':'Accessory',g:gOf(i),
      desc:p.description||'',colors:[['Standard','#c11fd6']],img:p.photo_ids&&p.photo_ids.length?mk(p.photo_ids[0]):'',imgs:(p.photo_ids||[]).map(mk),sku:'RDL-'+p.id,siteId:p.id,inStock:p.in_stock!==false,sizes:Array.isArray(p.sizes)?p.sizes:String(p.sizes||'').split(/[\n,]/).map(x=>x.trim()).filter(Boolean)}
  })
}
const relAgo=ms=>{const m=Math.max(1,Math.round((Date.now()-ms)/60000));return m<60?m+'m':m<1440?Math.round(m/60)+'h':Math.round(m/1440)+'d'};
/* Banner pictures come from the same website slots the client edits in Admin →
   Website details, so the app matches the site instead of using fixed stock keys. */
let SITE_SLOTS={};
const slotItems=k=>SITE_SLOTS[k]||[];
const slotVideo=k=>{const v=slotItems(k).find(x=>/^video\//.test(x.mime||''));return v?SITE_ORIGIN+'/media/'+v.id:''};
const slotImages=k=>slotItems(k).filter(x=>/^image\//.test(x.mime||'')).map(x=>mk(x.id));
const slotPoster=k=>slotImages(k)[0]||'';
const SHOW_SLOTS={profile:['join1','join2','exp1','exp2'],tickets:['ticket1','ticket2','exp3','promo'],shop:['shop','promo','join2']};
const SHOW={profile:['m:36','m:463','m:485','m:24','m:496'],tickets:['m:48','m:55','m:42','m:472','m:30'],shop:['m:463','m:24','m:36','m:485','m:55']};
function bannerImages(set){
  const keys=SHOW_SLOTS[set]||[],out=[];
  keys.forEach(k=>slotImages(k).forEach(id=>{if(!out.includes(id))out.push(id)}));
  return out.length?out:(SHOW[set]||SHOW.profile);
}
const heroShow=set=>{const k=bannerImages(set);return `<div class="ph" style="background:#2b2b33"></div><div class="hss">${k.map((x,i)=>`<img class="phimg" src="${phUrl(x,480)}" alt="" decoding="async" ${i?'loading="lazy"':''} style="animation-delay:${i*5}s">`).join('')}</div>`};
const heroPoster=()=>slotPoster('hero')||slotPoster('intro1')||slotPoster('exp1')||'m:24';
const hasSlotData=()=>Object.keys(SITE_SLOTS).length>0;
const heroVideo=()=>slotVideo('hero')||(!hasSlotData()?SITE_ORIGIN+'/media/501':'');
function heroVid(){const v=heroVideo(),p=heroPoster();
  return `<div class="ph" style="background:#2b2b33"></div>${p?`<img class="phimg" src="${phUrl(p,700)}" alt="" decoding="async">`:''}`+
  (v&&!REDUCED?`<video class="phimg" src="${v}" ${p?`poster="${phUrl(p,700)}"`:''} autoplay muted loop playsinline preload="auto" disablepictureinpicture aria-hidden="true" tabindex="-1"></video>`:'');}
/* Home banner: the header video when the client uploaded one, otherwise the first header photo. */
function homeVid(){const v=heroVideo(),p=heroPoster();
  if(v&&!REDUCED)return `<div class="ph" style="background:#2b2b33"></div><video class="phimg" src="${v}" autoplay muted loop playsinline preload="auto" disablepictureinpicture aria-hidden="true" tabindex="-1"></video>`;
  return `<div class="ph" style="background:#2b2b33"></div>${p?`<img class="phimg" src="${phUrl(p,700)}" alt="" decoding="async">`:''}`;}
/* the first upcoming event, or the latest past one, for hero pictures */
const heroEv=()=>EVENTS[0]||PAST[0]||{g:G.a,img:'',lng:CITIES[0][3][0],lat:CITIES[0][3][1],name:'RnB Dancehall Lovers',tiers:[]};
/* Reels: the TikTok, Instagram and YouTube links the client adds in the CRM. The older YouTube clips only fill in until there are five. */
const YT_FILL=SAMPLE_REELS.slice();
function siteReels(list){
  const own=(Array.isArray(list)?list:[]).filter(r=>r&&/^(tt:\d{8,}|ig:[\w-]{5,}|yt:[\w-]{11})$/.test(r.key||'')).map((r,i)=>({id:'sr-'+r.key.replace(/\W/g,'-'),u:OFFICIAL.handle,off:1,g:gOf(i),cap:String(r.text||''),likes:0,
    ...(r.key.slice(0,2)==='yt'?{yt:r.key.slice(3)}:{ext:r.key})}));
  SAMPLE_REELS.length=0;own.forEach(r=>SAMPLE_REELS.push(r));if(own.length<5)YT_FILL.forEach(r=>SAMPLE_REELS.push(r));
  const sig=SAMPLE_REELS.map(r=>r.id).join();if(sig!==siteReels.sig){siteReels.sig=sig;if(typeof freshReels==='function')freshReels()}
}
function applySite(d){
  if(!d||!Array.isArray(d.events))return false;
  window.RDL_PAY=d.pay_ready===true;
  const all=d.events.map(mapEvent).sort((a,b)=>a.startMs-b.startMs);
  EVENTS.length=0;PAST.length=0;
  all.filter(e=>!e.past).forEach(e=>EVENTS.push(e));
  all.filter(e=>e.past).reverse().forEach(e=>PAST.push(e));
  Object.keys(SITE).forEach(k=>delete SITE[k]);Object.assign(SITE,d.site||{});
  SITE_SLOTS=d.slots||{};
  siteReels(d.reels);
  PRODUCTS.length=0;buildProducts(d.products||[]).forEach(p=>PRODUCTS.push(p));
  SAMPLE_POSTS.length=0;buildPosts(all,d.gallery||[]).forEach(p=>SAMPLE_POSTS.push(p));
  buildMerchPosts(SAMPLE_POSTS).forEach(p=>SAMPLE_POSTS.push(p));SAMPLE_POSTS.sort((a,b)=>(b.pin?1:0)-(a.pin?1:0)||b.ts-a.ts);
  /* story: flyers of what is coming up first, then photos from the latest nights */
  const frames=[];
  EVENTS.forEach(e=>e.flyers.slice(0,2).forEach(k=>frames.push({url:phUrl(k,900),text:e.name+' · '+fmtDate(e.iso)})));
  PAST.slice(0,3).forEach(e=>e.photos.slice(0,3).forEach(k=>frames.push({url:phUrl(k,900),text:e.name})));
  STORIES.length=1;for(const k in STORY_FR)delete STORY_FR[k];
  if(frames.length){STORIES.push([OFFICIAL.name,G.b,heroEv().img]);STORY_FR[1]=frames;
    STORY_AGO[1]=relAgo(Math.max(...SAMPLE_POSTS.map(p=>p.ts)));STORY_TXT[1]=frames[0].text}
  NOTIFS.length=0;
  EVENTS.forEach(e=>NOTIFS.push([`${e.name}: ${e.venue}, ${fmtDate(e.iso)}`,'Upcoming']));
  PAST.filter(e=>e.photos.length>=10).slice(0,1).forEach(e=>{const q=SAMPLE_POSTS.find(x=>x.id==='rdl-p'+e.id);NOTIFS.push([`Photos from ${e.name} are up`,q?relAgo(q.ts)+' ago':''])});
  return true
}
function loadSaved(){try{const s=JSON.parse(localStorage.getItem('rdl_site')||'null');return s&&s.events?s:null}catch(e){return null}}
applySite(loadSaved()||window.RDL_SNAPSHOT);
