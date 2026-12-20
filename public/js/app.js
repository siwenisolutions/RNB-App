/* RNB Dancehall Lovers: app shell, screens, sheets and actions. */
const $=(s,r=document)=>r.querySelector(s);
const REDUCED=matchMedia('(prefers-reduced-motion: reduce)').matches;
const SP='cubic-bezier(.32,.72,0,1)',POP='cubic-bezier(.34,1.56,.64,1)';
const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const load=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};

const S={
  screen:'',stack:[],ev:(EVENTS[0]||{}).id||0,tier:'ga',qty:1,genre:'all',free:false,exview:'list',exsel:null,msh:'min',mchip:'all',mq:'',
  tview:'buy',tcountry:'all',ttype:'all',country:RDLPay.detect(),
  fview:'posts',posts:SAMPLE_POSTS.slice(),reels:SAMPLE_REELS.slice(),likes:{},comments:{},cmt:null,
  cat:'all',cart:[],prod:0,size:'M',pq:1,tix:load('rdl_tix2',[]),
  prof:load('rdl_prof',{name:'You',handle:'you',bio:'R&B and dancehall.'}),ptab:'posts',myStories:[],pw:null,buy:null,pcol:0,sheet:null,seen:load('rdl_seen',{}),sliked:{},saved:{},pl:null,mf:'all',rmuted:true,scm:load('rdl_scmt',{})
};
if(!Array.isArray(S.tix))S.tix=[];
/* Only tickets from the real ticket system are kept. Tickets made by the old test checkout are removed,
   and a cancelled ticket stays on screen for 60 seconds, then goes. */
const TIX_LINGER=60000;
const pruneTix=()=>{const n=S.tix.length;S.tix=S.tix.filter(t=>t&&t.real&&(!t.cancelled||Date.now()-t.cancelled<TIX_LINGER));if(S.tix.length!==n)store('rdl_tix2',S.tix.slice(0,60));return S.tix.length!==n};
pruneTix();
setInterval(()=>{if(pruneTix()&&typeof rerender==='function'){if(S.screen==='tickets')rerender();if(typeof updateNav==='function')updateNav()}},5000);
const ev=()=>EVENTS.find(e=>e.id===S.ev)||EVENTS[0]||heroEv();
const tierOf=(e,id)=>e.tiers.find(t=>t.id===id)||e.tiers[0]||{id:'x',type:'ga',name:'Tickets',price:0,left:0,desc:''};
const isOfficial=n=>n===OFFICIAL.name;
const allSold=e=>e.tiers.length>0&&e.tiers.every(t=>t.left<1);
const tierPrice=(e,t)=>t.unknown?'See prices':t.price?money(e.cc,t.price):'Free';
const tierState=t=>t.unknown?'On sale':t.left<1?'Sold out':t.left<=15?'Only '+t.left+' left':'Available';
const cartCount=()=>S.cart.reduce((a,i)=>a+i.q,0);
const cartTotal=()=>S.cart.reduce((a,i)=>a+i.q*i.p,0);
const bg=(g,im,w)=>`<div class="ph" style="background:${g}"></div>${im?`<img class="phimg" src="${phUrl(im,w)}" alt="" loading="lazy" decoding="async" >`:''}`;
const phBy=k=>'';const phLink=k=>'#';
const mapLink=e=>`https://www.google.com/maps/search/?api=1&query=${e.lat},${e.lng}`;
const shareText=e=>`${e.name}\n${e.venue}, ${e.city}\n${fmtDate(e.iso)}, ${fmtTime(e.iso)}\nFind it here: ${mapLink(e)}`;
const k=n=>n>=1000?(n/1000).toFixed(1).replace('.0','')+'k':String(n);
const mmss=t=>{t=Math.max(0,Math.floor(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
/* Date + time for a receipt slip (see receipt.js). */
const rcWhen=()=>{const d=new Date().toISOString();return fmtDate(d)+' · '+fmtTime(d)};

const I={
 home:'<path d="M3 11l9-8 9 8v10H15v-6H9v6H3z"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
 ticket:'<path d="M4 6h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4z"/><path d="M14 6v12" stroke-dasharray="2 3"/>',
 feed:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h8M8 16h5"/>',
 bag:'<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
 back:'<path d="M15 5l-7 7 7 7"/>',plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',
 arrow:'<path d="M7 17L17 7M8 7h9v9"/>',bell:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
 heart:'<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/>',
 share:'<path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
 filter:'<path d="M4 8h16M7 12h10M10 16h4"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',
 chat:'<path d="M4 5h16v11H9l-5 4z"/>',sparkle:'<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
 cal:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',
 bolt:'<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
 tbl:'<path d="M4 9h16M6 9v10M18 9v10M8 9l1-4h6l1 4"/>',
 shirt:'<path d="M8 4l-4 3 2 4 2-1v10h8V10l2 1 2-4-4-3c-1 2-2.4 3-4 3S9 6 8 4z"/>',
 hood:'<path d="M9 4c0 3 1.5 5 3 5s3-2 3-5M7 6L4 9l1 11h14l1-11-3-3M10 13v3M14 13v3"/>',
 capi:'<path d="M4 15c0-5 3.5-8 8-8s8 3 8 8H4zM12 15h9"/>',
 fire:'<path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 1.5 1 2.5 2 2.5-1-3 0-6 1-8z"/>',
 wave:'<path d="M4 12h2M8 8v8M12 5v14M16 8v8M20 11v2"/>',
 crown:'<path d="M4 8l4 4 4-6 4 6 4-4-2 11H6z"/>',
 clk:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>',
 edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
 refresh:'<path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6"/>',
 mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/>',
 scan:'<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16"/>',
 play:'<path d="M7 4l13 8-13 8z" fill="currentColor"/>',pause:'<path d="M8 5v14M16 5v14" stroke-width="3.5"/>',
 next:'<path d="M5 5l10 7-10 7zM19 5v14" />',prev:'<path d="M19 5L9 12l10 7zM5 5v14"/>',
 lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 music:'<path d="M9 18V5l11-2v13"/><circle cx="6.500" cy="18" r="3"/><circle cx="17.500" cy="16" r="3"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',grid:'<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>',
 vol0:'<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/>',vol1:'<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12"/>',map:'<path d="M9 4L3 6.5v13L9 17l6 3 6-2.5v-13L15 7z"/><path d="M9 4v13M15 7v13"/>',nav:'<path d="M12 3l7 17-7-4-7 4z"/>',bookmark:'<path d="M6 4h12v17l-6-4-6 4z"/>',send:'<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>',up:'<path d="M12 20V5M6 11l6-6 6 6"/>',tleft:'<path d="M18 20v-8a3 3 0 0 0-3-3H6M10 5L5 9l5 4"/>',tright:'<path d="M6 20v-8a3 3 0 0 1 3-3h9M14 5l5 4-5 4"/>',uturn:'<path d="M8 20V9a4 4 0 0 1 8 0v4M12 9l4 4 4-4"/>',flag:'<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',ext:'<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',check:'<path d="M5 12.5l4.5 4.5L19 7.500"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',link:'<path d="M10 14a4 4 0 0 0 5.600 0l3-3a4 4 0 0 0-5.600-5.600l-1 1M14 10a4 4 0 0 0-5.600 0l-3 3a4 4 0 0 0 5.600 5.600l1-1"/>',pin:'<path d="M12 21s-7-6.200-7-11.500a7 7 0 0 1 14 0C19 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',img:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>'
};
const ini=()=>S.prof.name.split(/\s+/).filter(Boolean).map(w=>w[0]).slice(0,2).join('').toUpperCase()||'U';
const svg=(n,x='')=>`<svg class="ic" viewBox="0 0 24 24" ${x} aria-hidden="true">${I[n]}</svg>`;
/* Scalloped "seal" badge behind the success tick, like the checkout reference. */
const seal=(R=40,n=14)=>{let d='';for(let i=0;i<=360;i+=3){const a=i*Math.PI/180,r=R*(1+.1*Math.cos(n*a));d+=(i?'L':'M')+(50+r*Math.cos(a)).toFixed(1)+' '+(50+r*Math.sin(a)).toFixed(1)}return d+'Z'};
const LOGO_H=40;
const TAGI={all:'sparkle',rnb:'music',dancehall:'wave',free:'tag',ZW:'pin',ZA:'pin',GB:'pin',early:'bolt',table:'tbl',event:'ticket',vip:'crown',tees:'shirt',hoodies:'hood',caps:'capi',New:'sparkle',Hot:'fire',Tour:'pin',Drop:'bolt'};
const tg=(k,l,ic)=>{const n=ic||TAGI[k]||TAGI[String(k).split(' ')[0]];return (n&&I[n]?svg(n,'data-tg style="width:15px;height:15px;flex:none;margin-right:6px;stroke-width:2.2"'):'')+l};
const folL=(on)=>(on?svg('check','data-tg style="width:15px;height:15px;flex:none"')+'Following':svg('userplus','data-tg style="width:15px;height:15px;flex:none"')+'Follow');
const hIc=(n,c)=>I[n]?svg(n,`data-hi style="width:20px;height:20px;flex:none;color:${c||'#c11fd6'};stroke-width:2.2"`):'';
const logo=(px,draw)=>`<img class="logo ${draw?'draw':''}" src="logo.png" alt="RNB Dancehall Lovers" height="${px}" style="height:${px}px">`;

/* ---------- DOM patching (keeps elements alive so CSS transitions run) ---------- */
function sync(a,b){
  const A=[...a.childNodes],B=[...b.childNodes];
  B.forEach((nb,i)=>{
    const na=A[i];
    if(!na){a.appendChild(nb.cloneNode(true));return}
    if(na.nodeType!==nb.nodeType||na.nodeName!==nb.nodeName){a.replaceChild(nb.cloneNode(true),na);return}
    if(nb.nodeType===3){if(na.data!==nb.data)na.data=nb.data;return}
    if(nb.nodeType!==1)return;
    if(nb.hasAttribute('data-keep')&&na.hasAttribute('data-keep'))return; /* maps own their children */
    for(const at of [...na.attributes])if(!nb.hasAttribute(at.name)&&at.name!=='data-bad')na.removeAttribute(at.name);
    for(const at of nb.attributes)if(na.getAttribute(at.name)!==at.value)na.setAttribute(at.name,at.value);
    sync(na,nb);
  });
  for(let i=A.length-1;i>=B.length;i--)a.removeChild(A[i]);
}
function patch(parent,html){const t=document.createElement('template');t.innerHTML=html;sync(parent,t.content)}

/* ---------- shared components ---------- */
function offerPrice(e){if(!e.tiers.length)return 'Details';if(allSold(e))return 'Sold out';const p=lowest(e);return p===null?'On sale':p===0?'Free':'from '+money(e.cc,p)}
function eventCard(e,w,h){
  return `<div class="card" data-a="evinfo" data-v="${e.id}" role="button" tabindex="0" aria-label="${esc(e.name)}" style="width:${w}px;height:${h}px">${bg(e.g,e.img)}<div class="ovl"></div>
  <span class="badge" style="position:absolute;left:12px;top:12px">${tg(0,COUNTRIES[e.cc].tag+' · '+e.city,'pin')}</span>
  <div style="position:absolute;left:14px;bottom:13px;right:14px;color:#fff"><div style="font-size:16px;font-weight:700;letter-spacing:-.02em;line-height:1.1">${esc(e.name)}</div><div style="margin-top:3px;font-size:12px;opacity:.9">${fmtDate(e.iso)} · ${offerPrice(e)}</div></div></div>`;
}
function bell(){return `<button class="circ" data-a="notif" aria-label="Notifications">${svg('bell')}${unread()?`<i class="nb">${unread()>9?'9+':unread()}</i>`:''}</button>`}
function typeMatch(t,f){return f==='all'||(f==='early'&&t.type==='early')||(f==='table'&&t.type==='table')||(f==='event'&&(t.type==='ga'||t.type==='vip'))}

/* ---------- screens ---------- */
const SCREENS={
home(){
  const e=EVENTS[0],list=exploreList(),chips=[['all','For You'],['rnb','R&B'],['dancehall','Dancehall']];
  const hx=EVENTS[0];
  return `<div class="rise" style="--i:0;margin:calc(-1*max(22px,env(safe-area-inset-top))) -20px 0;background:#2b2b33;padding:max(22px,env(safe-area-inset-top)) 20px 0;height:304px;border-radius:0;position:relative;overflow:hidden"><div style="position:absolute;inset:0">${homeVid()}</div><div style="position:absolute;inset:0;background:rgba(10,10,15,.42)"></div><div style="position:relative"><div class="row between"><div class="row" style="gap:10px">${logo(LOGO_H)}<b class="wh secu" style="font-size:17px">Home</b></div><button data-a="tab" data-v="profile" aria-label="Profile" style="width:46px;height:46px;border-radius:23px;background:#c11fd6;color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center;overflow:hidden;padding:0"><img src="logo.png" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%;background:#0A0A0F"></button></div>
  <h1 class="title rise wh" style="--i:1;font-size:34px;line-height:1.02;margin-top:14px">Old is the<br>new vibe</h1>
  <div class="wh" style="margin-top:6px;font-size:14px;max-width:250px;font-weight:500;line-height:1.35">${hx?'Up next: '+esc(hx.name)+'<br>'+esc(fmtDate(hx.iso))+' · '+esc(hx.venue):'90s and 00s R&amp;B, dancehall and old school classics.'}</div></div>
  <button class="btn" data-a="${hx?'evinfo':'gotickets'}" ${hx?`data-v="${hx.id}"`:''} style="position:absolute;left:20px;bottom:42px;width:auto;height:44px;padding:0 22px;font-size:15px">${svg('ticket','data-tg style="width:17px;height:17px;flex:none"')}${hx?'Get tickets':'See events'}</button><div class="ovedge"></div></div>
  <div class="row between rise" style="--i:3;margin-top:2px"><h2 class="title hico" style="font-size:22px">${hIc('globe','#ff5c7e')}Explore events</h2><button data-a="tab" data-v="map" class="row" style="gap:6px;font-size:14px;font-weight:700;color:var(--mute)">${svg('pin','style="width:16px;height:16px"')}Map</button></div>
  <label class="exsearch rise" style="--i:4">${svg('search','style="width:18px;height:18px"')}<input id="exq" type="search" placeholder="Search events" value="${esc(S.q||'')}" aria-label="Search events" autocomplete="off"><button class="exvibe" data-a="vibe" aria-label="Plan my night">${svg('sparkle','style="width:16px;height:16px"')}<span>Plan my night</span></button></label>
  <div class="hs rise" style="--i:4;margin-top:12px">${chips.map(([c,l])=>`<button class="chip ${S.genre===c?'on':''}" data-a="genre" data-v="${c}">${tg(c,l)}</button>`).join('')+`<button class="chip ${S.free?'on':''}" data-a="free">${tg('free','Free')}</button>`}</div>
  <div class="hs rise" id="exlist" style="--i:5;margin-top:14px">${exCards(list)}</div>
  ${e?`<div class="mute rise hico" style="--i:3;margin-top:26px;font-size:14px;font-weight:500;gap:6px">${hIc('clk','#ff5c7e')}Up next</div>
  <div class="row between rise" style="--i:3;gap:12px;margin-top:4px">
   <div><div class="title" style="font-size:28px;line-height:1.05">${esc(e.name)}</div>
   <div class="row" style="gap:8px;margin-top:12px"><span class="badge" style="height:30px;padding:0 14px;font-size:13px;background:#ff5c7e;color:#0A0A0F">${tg(0,fmtDate(e.iso),'cal')}</span><span class="badge" style="height:30px;padding:0 14px;font-size:13px;background:var(--fill)">${tg(0,fmtTime(e.iso),'clk')}</span></div>
   <div class="mute" style="margin-top:12px;font-size:13px">${e.venue}, ${e.city}</div></div>
   <div class="card" data-a="event" data-v="${e.id}" role="button" tabindex="0" aria-label="Open ${esc(e.name)}" style="width:118px;height:118px;box-shadow:var(--sh-md);transform:rotate(6deg);border:4px solid #fff">${bg(e.g,e.img,300)}</div>
  </div>`:`<div class="mute rise" style="--i:3;margin-top:26px;font-size:14px;line-height:1.5">No upcoming events right now. See photos from our past nights in the Feed.</div>`}
  <button data-a="gotickets" class="rise" style="--i:4;position:relative;overflow:hidden;display:block;width:100%;height:158px;margin-top:20px;border-radius:var(--r-lg);color:#fff;text-align:left;background:#0A0A0F">${bg(G.b,(PAST[0]&&PAST[0].photos[0])||heroEv().img,800)}<div class="ovl"></div><div style="position:absolute;left:18px;right:18px;bottom:16px"><div style="font-weight:800;font-size:19px;letter-spacing:-.02em;line-height:1.15">Tickets for our next nights</div><div class="row" style="gap:6px;margin-top:10px;flex-wrap:wrap">${[...new Set(EVENTS.map(x=>COUNTRIES[x.cc].n))].map(c=>`<span class="badge" style="height:26px;font-size:12px">${tg(0,c,'globe')}</span>`).join('')}<span style="margin-left:auto">${svg('arrow')}</span></div></div></button>
`;
},
map(){
  const sel=EVENTS.find(x=>x.id===S.exsel),max=S.msh==='max',rows=mapRows(),chips=[['all','All'],['free','Free'],['rnb','R&B'],['dancehall','Dancehall']];
  const price=e=>{const l=lowest(e);return l===null?(allSold(e)?'Sold out':'On sale'):l?money(e.cc,l):'Free'};
  const body=sel?`<div class="row" style="gap:12px"><span style="position:relative;width:60px;height:60px;border-radius:50%;overflow:hidden;flex:none;box-shadow:0 0 0 3px #fff,0 0 0 5px #ff5c7e">${bg(sel.g,sel.img,200)}</span><div style="flex:1;min-width:0"><div style="font-weight:800;font-size:18px;letter-spacing:-.02em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(sel.name)}</div><div class="mute" style="font-size:13px;margin-top:2px">${sel.venue}, ${sel.city}</div></div><button class="circ" data-a="mclear" aria-label="Close" style="width:38px;height:38px;box-shadow:none;background:var(--fill)">${svg('x','style="width:16px;height:16px"')}</button></div>
   <div class="mstats"><div><b id="mmeta">${fmtMin(evMins(evMeters(sel)))}</b><span id="mdist">${fmtDist(evMeters(sel))} drive</span></div><div><b>${fmtDate(sel.iso)}</b><span>${fmtTime(sel.iso)}</span></div><div><b>${price(sel)}</b><span>Tickets from</span></div></div>
   <div class="row" style="gap:12px"><button class="btn" data-a="mdir" data-v="${sel.id}" style="flex:1;height:52px;background:#4fa8ff;color:#0A0A0F">${svg('nav','style="width:18px;height:18px"')}Directions</button><button class="btn" data-a="mgo" data-v="${sel.id}" style="flex:1;height:52px">${svg('ticket','data-tg style="width:17px;height:17px;flex:none"')}Pay</button><button class="circ" data-a="shareloc" data-v="${sel.id}" aria-label="Share location" style="width:52px;height:52px;box-shadow:none;background:var(--fill);flex:none">${svg('share','style="width:20px;height:20px"')}</button></div>`
  :`<label class="mq">${svg('search','style="width:20px;height:20px"')}<input id="mq" type="search" placeholder="Where to?" value="${esc(S.mq||'')}" aria-label="Search events by name, venue or city" autocomplete="off"></label>
   <div class="hs" style="margin-top:10px;gap:8px">${chips.map(([c,l])=>`<button class="chip ${S.mchip===c?'on':''}" data-a="mchip" data-v="${c}">${tg(c,l)}</button>`).join('')}</div>
   <div class="mlist" id="mlist">${mapRowsHTML(rows)}</div>`;
  return `<div class="mapfull"><div class="mapfb">Loading map…</div><div id="exmap" data-keep style="position:absolute;inset:0"></div>
  <button class="mapback" data-a="tab" data-v="home" aria-label="Back to home">${svg('back','style="width:22px;height:22px"')}</button><span class="mapcl">${logo(34)}</span>
  <div class="msheet ${max&&!sel?'max':''} ${sel?'msel':''}"><button class="mapfab" data-a="locateme" aria-label="Centre on my location"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="width:22px;height:22px"><circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><path d="M12 2v3.5M12 18.5V22M2 12h3.5M18.5 12H22"/></svg></button>${sel?'':`<button class="mgrab" data-a="mtoggle" aria-label="${max?'Collapse list':'Show nearby events'}"><i></i></button>`}<div id="mplayer" data-keep></div>${body}</div></div>`;
},
profile(){
  const P=S.prof,tab=S.ptab;
  const items=S.posts.filter(p=>p.u==='You').map(p=>({id:p.id,kind:'post',media:p.media,mtype:p.mtype,g:p.g,cap:p.cap})).concat(S.reels.filter(r=>r.u==='You').map(r=>({id:r.id,kind:'reel',media:r.media,mtype:'video',g:r.g,cap:r.cap}))).sort((a,b)=>String(b.id).localeCompare(String(a.id)));
  const saved=EVENTS.filter(e=>S.saved[e.id]);
  const stat=(n,l)=>`<div style="text-align:center"><div style="font-size:19px;font-weight:800;letter-spacing:-.02em">${n}</div><div class="mute" style="font-size:13px">${l}</div></div>`;
  const tile=i=>`<div class="ptile">${i.media?(i.mtype==='video'?`<video src="${i.media}" muted playsinline preload="metadata"></video>`:`<img src="${i.media}" alt="">`):`<div class="ph" style="background:${i.g}"></div><span class="ptxt">${esc(i.cap||'')}</span>`}${i.kind==='reel'?`<i class="pk">${svg('play','style="width:12px;height:12px"')}</i>`:''}</div>`;
  let body='';
  if(tab==='posts')body=items.length?`<div class="pgrid">${items.map(tile).join('')}</div>`:`<div class="pempty"><div class="pcirc">${svg('plus','style="width:26px;height:26px"')}</div><b>Share your first post</b><span>Photos, stories and reels you share show up here.</span><button class="btn" data-a="compose" style="width:auto;height:44px;padding:0 22px;margin-top:6px">${svg('plus','data-tg style="width:17px;height:17px;flex:none"')}Create</button></div>`;
  else if(tab==='tix')body=S.tix.length?`<div style="display:grid;gap:10px;margin-top:14px">${S.tix.slice(0,12).map(t=>{const e=EVENTS.find(x=>x.id===t.ev)||EVENTS[0];return `<button class="row" data-a="viewticket" style="gap:12px;background:#fff;border-radius:var(--r-lg);padding:10px;box-shadow:var(--sh-sm);text-align:left"><span style="position:relative;width:54px;height:54px;border-radius:14px;overflow:hidden;flex:none">${bg(e.g,e.img,160)}</span><span style="flex:1;min-width:0"><b style="display:block;font-size:15px;letter-spacing:-.02em">${esc(e.name)}</b><span class="mute" style="font-size:12px">${fmtDate(e.iso)} · ${e.venue}</span></span>${svg('ticket','style="width:20px;height:20px"')}</button>`}).join('')}</div>`:`<div class="pempty"><div class="pcirc">${svg('ticket','style="width:26px;height:26px"')}</div><b>No tickets yet</b><span>Tickets you buy appear here with their QR codes.</span><button class="btn" data-a="gotickets" style="width:auto;height:44px;padding:0 22px;margin-top:6px">${svg('search','data-tg style="width:17px;height:17px;flex:none"')}Find events</button></div>`;
  else body=saved.length?`<div style="display:grid;gap:10px;margin-top:14px">${saved.map(e=>`<button class="row" data-a="event" data-v="${e.id}" style="gap:12px;background:#fff;border-radius:var(--r-lg);padding:10px;box-shadow:var(--sh-sm);text-align:left"><span style="position:relative;width:54px;height:54px;border-radius:14px;overflow:hidden;flex:none">${bg(e.g,e.img,160)}</span><span style="flex:1;min-width:0"><b style="display:block;font-size:15px;letter-spacing:-.02em">${esc(e.name)}</b><span class="mute" style="font-size:12px">${fmtDate(e.iso)} · ${e.venue}</span></span>${svg('bookmark','style="width:20px;height:20px;fill:currentColor"')}</button>`).join('')}</div>`:`<div class="pempty"><div class="pcirc">${svg('bookmark','style="width:26px;height:26px"')}</div><b>Nothing saved</b><span>Tap the bookmark on an event to keep it here.</span></div>`;
  return `<div class="row between rise" style="--i:0">${logo(LOGO_H)}${bell()}</div>
  <div class="row rise" style="--i:1;gap:20px;margin-top:18px"><div class="pav"><span><img src="logo.png" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%;background:#0A0A0F"></span></div><div class="row between" style="flex:1">${stat(items.length,'Posts')}${stat(S.tix.length,'Tickets')}${stat(saved.length,'Saved')}</div></div>
  <div class="rise" style="--i:2;margin-top:12px"><b style="font-size:17px;letter-spacing:-.02em">${esc(P.name)}</b><div class="mute" style="font-size:13px;margin-top:1px">@${esc(P.handle)}</div><div style="font-size:14px;margin-top:6px;line-height:1.4">${esc(P.bio)}</div></div>
  <div class="row rise" style="--i:2;gap:8px;margin-top:14px"><button class="btn sec" data-a="editprof" style="flex:1;height:42px;font-size:14px">${svg('edit','data-tg style="width:17px;height:17px;flex:none"')}Edit profile</button><button class="btn sec" data-a="shareprof" style="flex:1;height:42px;font-size:14px">${svg('share','data-tg style="width:17px;height:17px;flex:none"')}Share profile</button></div>
  <div class="ptabs rise" style="--i:3" role="tablist">${[['posts','grid'],['tix','ticket'],['saved','bookmark']].map(([c,i])=>`<button class="${tab===c?'on':''}" data-a="ptab" data-v="${c}" role="tab" aria-selected="${tab===c}" aria-label="${c==='posts'?'Posts':c==='tix'?'Tickets':'Saved'}">${svg(i,'style="width:24px;height:24px"')}</button>`).join('')}</div>
  ${body}
  <div class="rise" style="--i:4;margin-top:26px;background:#fff;border-radius:var(--r-lg);box-shadow:var(--sh-sm);overflow:hidden">
   <div class="row between prow"><span>Payment options</span><span class="mute">${RDLPay.name(S.country)}, automatic</span></div>
   <button class="row between prow" data-a="shareprof"><span>Invite friends</span>${svg('share','style="width:18px;height:18px"')}</button>
   <div class="row between prow"><span>About</span><span class="mute">RnB Dancehall Lovers</span></div></div>`;
},
event(){
  const e=ev(),t=tierOf(e,S.tier),total=t.price*S.qty,max=Math.max(1,Math.min(8,t.left));
  return `<div style="position:relative;height:300px;background:#EDEFEA">
   <svg width="100%" height="300" viewBox="0 0 390 300" preserveAspectRatio="xMidYMid slice" style="display:block" aria-hidden="true"><rect width="390" height="300" fill="#EDEFEA"/><path d="M0 0H150C130 40 90 60 60 110C40 140 20 150 0 150Z" fill="#cfe2f4"/><rect x="250" y="70" width="110" height="70" rx="14" fill="#e0ebda"/><g stroke="#fff" stroke-width="12" stroke-linecap="round"><path d="M-10 170L400 120"/><path d="M200 -10L170 310"/><path d="M300 -10L360 310"/></g></svg>
   <div id="evmap" data-keep style="position:absolute;inset:0"></div></div>
  <button class="circ" data-a="back" aria-label="Back" style="position:absolute;left:16px;top:22px;z-index:2">${svg('back')}</button>
  <div class="row" style="position:absolute;right:16px;top:22px;gap:8px;z-index:2"><button class="btn" data-a="directions" style="width:auto;height:44px;padding:0 16px;font-size:14px">${svg('nav','style="width:16px;height:16px"')}Directions</button>${/[?&]demo/.test(location.search)?'<button class="btn sec" data-a="track" data-v="demo" style="width:auto;height:44px;padding:0 14px;font-size:14px;background:#fff;box-shadow:var(--sh-sm)">Demo trip</button>':''}<button class="btn sec" data-a="shareloc" aria-label="Share event location" style="width:auto;height:44px;padding:0 14px;font-size:14px;background:#fff;box-shadow:var(--sh-sm)">${svg('share','style="width:17px;height:17px"')}Share</button></div>
  <div style="position:relative;margin-top:-26px;background:#fff;border-radius:34px 34px 0 0;padding:22px 24px 40px;min-height:620px;box-shadow:0 -8px 30px rgba(0,0,0,.1)">
  <div class="row between"><b class="row" style="gap:8px;font-size:15px"><span style="width:28px;height:28px;border-radius:14px;background:#0A0A0F;color:#fff;display:flex;align-items:center;justify-content:center">${svg('ticket','style="width:15px;height:15px"')}</span>${COUNTRIES[e.cc].n}</b>${e.going?`<span class="badge blk"><i class="dot"></i>${e.going} going</span>`:''}</div>
  <div style="position:relative;height:176px;border-radius:24px;overflow:hidden;margin-top:14px">${bg(e.g,e.img,900)}<div class="ovl"></div>${false?`<a href="${phLink(e.img)}" target="_blank" rel="noopener noreferrer" style="position:absolute;right:10px;bottom:8px;font-size:10px;color:rgba(255,255,255,.85)">Photo: ${phBy(e.img)} / Unsplash</a>`:''}</div>
  <h1 class="title" style="font-size:31px;line-height:1.05;margin-top:14px">${esc(e.name)}</h1>
  <div class="mute" style="margin-top:10px;font-size:14px;font-weight:500">${fmtDate(e.iso)} · ${fmtTime(e.iso)} · ${e.venue}, ${e.city}</div>
  ${e.about?`<div style="font-size:14px;line-height:1.5;margin-top:14px;white-space:pre-line">${esc(e.about)}</div>`:''}
  ${e.ticketUrl?`<div style="display:grid;gap:8px;margin-top:16px">${e.tiers.map(x=>`<div class="trow" style="cursor:default"><div style="flex:1"><div style="font-weight:800;font-size:16px;letter-spacing:-.02em">${esc(x.name)}</div><div class="mute" style="font-size:12px;margin-top:2px">${esc(x.desc||'')}</div></div><div style="text-align:right"><div style="font-weight:800;font-size:18px;letter-spacing:-.02em">${tierPrice(e,x)}</div><div style="font-size:11px;font-weight:700;color:${x.left<1?'var(--red)':'var(--mute)'}">${tierState(x)}</div></div></div>`).join('')}</div>
  ${!allSold(e)?`<button class="btn" data-a="paydirect" data-v="${e.id}" style="margin-top:16px;background:#B6F54B;color:#0A0A0F">${svg('lock','data-tg style="width:17px;height:17px;flex:none"')}Pay</button>`:''}
  <button class="btn sec" data-a="buy" style="margin-top:10px;background:var(--fill);color:#0A0A0F">${svg('ticket','data-tg style="width:17px;height:17px;flex:none"')}${allSold(e)?'Sold out. See on Megaticket':'Get tickets on Megaticket'}</button>
  ${e.tablesUrl?`<button class="btn sec" data-a="sitetables" data-v="${e.id}" style="margin-top:10px;background:var(--fill)">Book a table</button>`:''}
  <div class="mute row" style="justify-content:center;gap:6px;margin-top:10px;font-size:12px">${svg('lock','style="width:13px;height:13px"')}Tickets are sold securely on Megaticket</div>`
  :`<div class="mute" style="margin-top:16px;font-size:14px">Tickets for this night are not on sale in the app.</div>`}</div>`;
},
tickets(){
  const mine=S.tview==='mine';
  const seg=`<div class="seg tabs ${mine?'lt':''}"><button data-a="tview" data-v="buy" class="${mine?'':'on'}">Buy</button><button data-a="tview" data-v="mine" class="${mine?'on':''}">My tickets${activeTix()?' ('+activeTix()+')':''}</button></div>`;
  const nx=EVENTS[0],mineN=activeTix();
  const head=`<div class="rise" style="--i:0;margin:calc(-1*max(22px,env(safe-area-inset-top))) -20px 0;background:#2b2b33;padding:max(22px,env(safe-area-inset-top)) 20px 0;height:304px;position:relative;isolation:isolate;border-radius:0;overflow:hidden"><div style="position:absolute;inset:0;z-index:-1">${heroShow('tickets')}</div><div style="position:absolute;inset:0;z-index:-1;background:rgba(10,10,15,.42)"></div>
   <div class="row between"><div class="row" style="gap:10px">${logo(LOGO_H)}<b class="wh secu" style="font-size:17px">Tickets</b></div><button class="circ" data-a="tview" data-v="${mine?'buy':'mine'}" aria-label="${mine?'Buy tickets':'My tickets, '+mineN}" style="position:relative">${svg('ticket')}${mineN?`<i style="position:absolute;top:-4px;right:-4px;min-width:20px;height:20px;border-radius:10px;background:#0A0A0F;color:#fff;font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center;padding:0 5px;font-style:normal">${mineN}</i>`:''}</button></div>
   <div class="title wh" style="margin-top:14px;font-size:34px;line-height:1.02">${mine?'Your<br>tickets':'Your next<br>night out'}</div>
   <div class="wh" style="margin-top:6px;font-size:14px;max-width:240px;font-weight:500;line-height:1.35">${mine?(mineN?mineN+' active ticket'+(mineN===1?'':'s')+'. Show the QR code at the door.':'Tickets you buy show up here with a QR code.'):nx?esc(nx.name)+'<br>'+esc(fmtDate(nx.iso))+' · '+esc(nx.venue):'New dates are on the way.'}</div>
   <div class="ovedge" ${mine?'style="background:#7EC3F5"':''}></div>${nx&&!mine?`<button class="btn" data-a="evinfo" data-v="${nx.id}" style="position:absolute;left:20px;bottom:42px;width:auto;height:44px;padding:0 22px;font-size:15px">${svg('ticket','data-tg style="width:17px;height:17px;flex:none"')}Get tickets</button>`:''}</div><div class="rise" style="--i:1;margin-top:16px">${seg}</div>`;
  if(mine)return head+myTickets();
  const evs=EVENTS.filter(e=>(S.tcountry==='all'||e.cc===S.tcountry)&&e.tiers.some(t=>typeMatch(t,S.ttype)));
  const cc=[['all','All'],['ZW','Zimbabwe'],['ZA','South Africa'],['GB','UK']],tt=[['all','All tickets'],['early','Early access'],['table','Tables'],['event','Event tickets']];
  return head+`<div class="hs fl rise" style="--i:2;margin-top:6px">${cc.map(([c,l])=>`<button class="${S.tcountry===c?'on':''}" data-a="tcountry" data-v="${c}">${tg(c,l)}</button>`).join('')}<i class="fld"></i>${tt.filter(x=>x[0]!=='all').map(([c,l])=>`<button class="${S.ttype===c?'on':''}" data-a="ttype" data-v="${S.ttype===c?'all':c}">${tg(c,l)}</button>`).join('')}</div>
  <div class="mute rise" style="--i:4;margin:12px 2px 10px;font-size:13px;font-weight:600;display:flex;align-items:center;gap:6px">${hIc('cal','#4fa8ff')}${evs.length} upcoming event${evs.length===1?'':'s'}</div>
  ${(()=>{const H=[250,180,210,290,200,240,190,270],card=(e,i)=>{const show=e.tiers.filter(t=>typeMatch(t,S.ttype)),lo=lowest(e),sv=!!S.saved[e.id],pp=isoParts(e.iso);return `<div class="mcard rise" style="--i:${5+i}" data-a="evinfo" data-v="${e.id}"><button class="sr" data-a="evinfo" data-v="${e.id}">${esc(e.name)} details</button><div class="mph" style="height:${H[i%H.length]}px">${bg(e.g,e.img,600)}<div class="ovl"></div>
   <span class="badge" style="position:absolute;left:10px;top:10px;z-index:2;font-size:11px;height:24px">${COUNTRIES[e.cc].n}</span>
   <button class="mbm" data-a="save" data-v="${e.id}" aria-label="${sv?'Remove from saved':'Save event'}" aria-pressed="${sv}">${svg('bookmark',`style="width:17px;height:17px;fill:${sv?'currentColor':'none'}"`)}</button>
   <div class="mtx"><div class="mnm">${esc(e.name)}</div><div class="msub mic"><span>${svg('cal','style="width:12px;height:12px;flex:none"')}${pp.d} ${MN[pp.mo]}</span><span>${svg('pin','style="width:12px;height:12px;flex:none"')}${e.city}</span></div></div></div>
   <div class="mft"><span class="mlp"><span class="mlav">${logo(16)}</span><em>${esc(e.venue)}</em></span><b style="white-space:nowrap">${offerPrice(e).replace('from ','')}</b></div>${allSold(e)?'':`<button class="btn" data-a="paydirect" data-v="${e.id}" style="height:42px;margin:0 10px 10px;width:calc(100% - 20px);background:#B6F54B;color:#0A0A0F;font-size:14px">${svg('lock','data-tg style="width:15px;height:15px;flex:none"')}Pay</button>`}</div>`};
  if(!evs.length)return '<div class="mute" style="padding:40px 0;text-align:center">No tickets match these filters.</div>';
  return `<div class="mas"><div>${evs.filter((_,i)=>i%2===0).map((e)=>card(e,evs.indexOf(e))).join('')}</div><div>${evs.filter((_,i)=>i%2===1).map((e)=>card(e,evs.indexOf(e))).join('')}</div></div>`})()}`;
},
feed(){
  const v=S.fview,dark=v==='reels';
  const tabs=`<div class="row" style="gap:10px;align-items:center;min-width:0">${logo(LOGO_H)}<div class="row" style="gap:12px;align-items:baseline">${[['posts','Posts','grid','#ff5c7e'],['reels','Reels','film','#4fa8ff'],['music','Music','music','#5fe3c0']].map(([c,l,ic,col])=>`<button data-a="fview" data-v="${c}" aria-label="${l}" aria-pressed="${v===c}" style="width:${v===c?50:42}px;height:${v===c?50:42}px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex:none;background:${v===c?col:(dark?'rgba(255,255,255,.14)':'#fff')};color:${v===c?'#0A0A0F':(dark?'rgba(255,255,255,.75)':'var(--mute)')};box-shadow:none;transition:all .35s var(--spring)">${svg(ic,'style="width:'+(v===c?24:20)+'px;height:'+(v===c?24:20)+'px"')}</button>`).join('')}</div></div>`;
  const acts=`<div class="row" style="gap:8px"><button class="circ" data-a="compose" aria-label="New post or reel">${svg('plus')}</button>${bell()}</div>`;
  if(v==='reels'){
    return `<div class="row between" style="position:absolute;left:20px;right:20px;top:max(22px,env(safe-area-inset-top));z-index:3">${tabs}${acts}</div>
    <div class="reels" id="reels">${S.reels.map(r=>reelHTML(r)).join('')}</div>`;
  }
  const head=`<div class="row between rise" style="--i:0">${tabs}${acts}</div>`;
  if(v==='music')return head+musicHTML();
  return head+`<div class="stries rise" style="--i:1;margin-top:16px">${STORIES.map(([n,g,im],i)=>`<button class="stry ${i===0&&!S.myStories.length?'me':''} ${S.seen[i]?'seen':''}" data-a="story" data-v="${i}" aria-label="${i===0?'Your story':'Story by '+n}"><span class="ringo"><span class="ringi">${bg(g,i===0&&S.myStories.length?S.myStories[0].url:im,200)}</span>${i===0?`<span class="plus" data-a="newstory" aria-label="Add to your story">${svg('plus','style="width:11px;height:11px;stroke-width:3.4"')}</span>`:''}</span><b>${n}</b></button>`).join('')}</div>
  ${(()=>{const vis=S.posts.filter(p=>!S.hidden[p.id]),sg=PEOPLE.filter(q=>!S.follow[q[0]]&&!S.sgx[q[0]]).slice(0,6);
   const sug=sg.length?`<section class="sugg rise" style="--i:4"><div class="row between"><b class="hico">${hIc('userplus','#c11fd6')}Suggested for you</b><button data-a="pfind" class="seeall">See all</button></div><div class="hs" style="gap:12px;margin:12px -20px 0 0;padding:0 20px 2px 0">${sg.map(q=>{const I=uinfo(q),ver=isOfficial(q[0]);return `<div class="suc"><button class="suo" data-a="puser" data-v="${esc(q[0])}" aria-label="Open ${esc(q[0])}">${bg(q[2],isOfficial(q[0])?'m:24':avKey(q[0]),700)}<span class="sus"></span></button><button class="sux" data-a="sux" data-v="${esc(q[0])}" aria-label="Dismiss">${svg('x','style="width:14px;height:14px"')}</button><div class="sut"><div class="sun"><b>${esc(q[0])}</b>${ver?`<i class="suv">${svg('check','style="width:11px;height:11px;stroke-width:3.4"')}</i>`:''}</div><div class="sud">${esc(uinfo(q).cat)} · ${esc(q[1])}</div><div class="row sur"><span class="sum">${svg('user','style="width:15px;height:15px"')}${fmtN(I.fol)}</span><span class="sum">${svg('grid','style="width:15px;height:15px"')}${userPosts(q[0]).length}</span><button class="suf" data-a="pfbtn" data-v="${esc(q[0])}">Follow ${svg('plus','style="width:15px;height:15px;stroke-width:2.6"')}</button></div></div></div>`}).join('')}</div></section>`:'';
   const shown=vis.slice(0,S.feedN||8);return shown.map((p,i)=>postHTML(p,i)+(i===1?sug:'')).join('')+(shown.length<2?sug:'')+`<div id="feedend" data-more="${vis.length>shown.length?1:0}" style="height:60px"></div>`})()}`;
},
shop(){
  const list=PRODUCTS.map((p,i)=>({...p,i})).filter(p=>S.cat==='all'||p.k===S.cat);
  return `<div class="rise" style="--i:0;margin:calc(-1*max(22px,env(safe-area-inset-top))) -20px 0;background:#2b2b33;padding:max(22px,env(safe-area-inset-top)) 20px 0;height:304px;position:relative;isolation:isolate;border-radius:0;overflow:hidden"><div style="position:absolute;inset:0;z-index:-1">${heroShow('shop')}</div><div style="position:absolute;inset:0;z-index:-1;background:rgba(10,10,15,.42)"></div>
   <div class="row between"><div class="row" style="gap:10px">${logo(LOGO_H)}<b class="wh secu" style="font-size:17px">Merch</b></div><button class="circ" data-a="cart" aria-label="Cart, ${cartCount()} items">${svg('bag')}${cartCount()?`<i style="position:absolute;top:-4px;right:-4px;min-width:20px;height:20px;border-radius:10px;background:#0A0A0F;color:#fff;font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center;padding:0 5px">${cartCount()}</i>`:''}</button></div>
   <div class="title wh" style="margin-top:14px;font-size:34px;line-height:1.02">Official<br>merch</div>
   <div class="wh" style="margin-top:6px;font-size:14px;max-width:300px;font-weight:500;line-height:1.35">${(()=>{const n=PRODUCTS.length,kinds=[...new Set(PRODUCTS.map(p=>p.k))].map(k=>({caps:'caps',jerseys:'jerseys',accessories:'accessories'})[k]).filter(Boolean),pr=PRODUCTS.filter(p=>p.p>0).map(p=>p.p);return n?`${n} piece${n===1?'':'s'} in the official collection<br>${kinds.length?kinds.join(', ').replace(/^./,c=>c.toUpperCase())+' · ':''}${pr.length?'From $'+Math.min(...pr):'Prices coming soon'}`:'Old is the new vibe.'})()}</div>
   <div class="ovedge"></div><button class="btn" data-a="cat" data-v="all" style="position:absolute;left:20px;bottom:42px;width:auto;height:44px;padding:0 22px;font-size:15px">${svg('bag','data-tg style="width:17px;height:17px;flex:none"')}Shop now</button></div>
  <div class="hs rise" style="--i:1;margin-top:16px">${[['all','All','#c11fd6','#fff'],['jerseys','Jerseys','#ff5c7e','#0A0A0F'],['caps','Caps','#aaff5f','#0A0A0F'],['accessories','Accessories','#4fa8ff','#0A0A0F']].map(([c,l,bgc,fg])=>`<button class="chip ${S.cat===c?'on':''}" data-a="cat" data-v="${c}" style="${S.cat===c?`background:${bgc};color:${fg}`:`background:#fff;box-shadow:inset 0 0 0 2px ${bgc==='#0A0A0F'?'#0A0A0F':bgc}`}">${tg(c,l)}</button>`).join('')}</div>
  <div class="row between rise" style="--i:2;margin-top:18px"><h2 class="title hico" style="font-size:20px">${hIc('sparkle','#c11fd6')}Featured merch</h2></div>
  ${(()=>{const H=[250,176,210,270,190,230],cols=['#ff5c7e','#ffe95f','#5fe3c0','#4fa8ff'],card=(p,n)=>`<div class="mcard rise" style="--i:${3+n}" data-a="prod" data-v="${p.i}"><button class="sr" data-a="prod" data-v="${p.i}">${esc(p.n)}${p.p?', $'+p.p:''}</button><div class="mph" style="height:${H[n%H.length]}px">${bg(p.g,p.img,600)}<div class="ovl"></div><span style="position:absolute;left:10px;top:10px;z-index:2;height:24px;padding:0 10px;border-radius:12px;background:${cols[p.i%4]};color:#0A0A0F;font-size:11px;font-weight:800;display:flex;align-items:center;gap:4px">${tg(p.t,p.t)}</span><span style="position:absolute;right:10px;bottom:10px;z-index:2;width:38px;height:38px;border-radius:19px;background:#fff;color:#0A0A0F;display:flex;align-items:center;justify-content:center">${svg('plus')}</span><div class="mtx" style="right:56px"><div class="mnm">${esc(p.n)}</div><div class="msub">${p.p?'$'+p.p:'Enquire'}</div></div></div><div class="mft"><span class="mlp"><span class="mlav">${logo(16)}</span><em>${esc(p.lbl||'Merch')}</em></span><b>${p.p?'$'+p.p:'POA'}</b></div>${(p.siteId&&p.inStock!==false)?`<button class="btn" data-a="paymerch" data-v="${p.i}" style="height:42px;margin:0 10px 10px;width:calc(100% - 20px);background:#B6F54B;color:#0A0A0F;font-size:14px">${svg('lock','data-tg style="width:15px;height:15px;flex:none"')}Pay</button>`:''}</div>`;
  return list.length?`<div class="mas" style="margin-top:12px"><div>${list.filter((_,n)=>n%2===0).map(p=>card(p,list.indexOf(p))).join('')}</div><div>${list.filter((_,n)=>n%2===1).map(p=>card(p,list.indexOf(p))).join('')}</div></div>`:'<div class="mute" style="padding:40px 0;text-align:center">Nothing here yet.</div>'})()}`;
}
};
function exploreList(){const q=(S.q||'').trim().toLowerCase();return EVENTS.filter(e=>(S.genre==='all'||e.genre===S.genre||e.genre==='both')&&(!S.free||lowest(e)===0)&&(!q||(e.name+' '+e.venue+' '+e.city+' '+COUNTRIES[e.cc].n).toLowerCase().includes(q)))}
const exCards=l=>l.map(x=>eventCard(x,250,184)).join('')||'<div class="mute" style="padding:30px 0">No events match. Try another search or filter.</div>';
const evPos=()=>S.me||[EVENTS[0].lng,EVENTS[0].lat];
const evMeters=e=>RDLMap.dist(evPos(),[e.lng,e.lat]);
const fmtMin=n=>n>=60?Math.floor(n/60)+' h '+(n%60?(n%60)+' min':''):n+' min';
const evMins=m=>Math.max(1,Math.round(m/(m<25000?7:18)/60));

function exploreMapList(){const q=(S.mq||'').trim().toLowerCase(),c=S.mchip||'all';return EVENTS.filter(e=>(c==='all'||(c==='free'?lowest(e)===0:e.genre===c||e.genre==='both'))&&(!q||(e.name+' '+e.venue+' '+e.city).toLowerCase().includes(q)))}
const mapRows=()=>exploreMapList().slice().sort((x,y)=>evMeters(x)-evMeters(y));
function mapRowsHTML(rows){return rows.length?rows.map(e=>`<button class="mrow" data-a="mpick" data-v="${e.id}"><span style="position:relative;width:52px;height:52px;border-radius:15px;overflow:hidden;flex:none">${bg(e.g,e.img,160)}</span><span style="flex:1;min-width:0;text-align:left"><b>${esc(e.name)}</b><i>${e.venue}, ${e.city}</i></span><span class="mre"><b>${fmtMin(evMins(evMeters(e)))}</b><i>${fmtDist(evMeters(e))}</i></span></button>`).join(''):'<div class="mute" style="padding:18px 4px;text-align:center;font-size:14px">No events match.</div>'}
function clearRoute(map){try{if(map.getSource('route')){map.removeLayer('route-line');map.removeLayer('route-casing');map.removeSource('route')}}catch(e){}}
async function routeTo(map,e){
  const tk=map._rt=(map._rt||0)+1;
  if(!S.me)return;
  const r=await RDLMap.fetchRoute(S.me,[e.lng,e.lat]);
  if(tk!==map._rt||S.exsel!==e.id)return;
  RDLMap.setRoute(map,r.coords);
  RDLMap.fit(map,[...r.coords,S.me],{top:90,bottom:330,left:40,right:40});
  const m=document.getElementById('mmeta'),d=document.getElementById('mdist');if(m)m.textContent=fmtMin(Math.max(1,Math.round(r.dur/60)));if(d)d.textContent=fmtDist(r.dist)+' drive';
}

/* ----- my tickets ----- */
function activeTix(){return S.tix.filter(t=>!t.cancelled).length}
function myTickets(){
  if(!S.tix.length)return `<div class="rise" style="--i:2;margin-top:60px;text-align:center"><div style="width:72px;height:72px;border-radius:36px;background:#fff;margin:0 auto 16px;display:flex;align-items:center;justify-content:center;box-shadow:var(--sh-sm)">${svg('ticket','style="width:30px;height:30px"')}</div><h2 class="title" style="font-size:22px">No tickets yet</h2><p class="mute" style="margin:6px 0 18px;font-size:14px">Tickets you buy show up here with a QR code.</p><button class="btn" data-a="tview" data-v="buy" style="width:auto;padding:0 26px;margin:0 auto">${svg('ticket','data-tg style="width:17px;height:17px;flex:none"')}Browse tickets</button></div>`;
  return `<div class="hs rise" style="--i:2;margin-top:16px;margin-right:-20px;padding-bottom:46px;margin-bottom:-26px">${S.tix.map(t=>{
    const e=EVENTS.find(x=>x.id===t.ev);if(!e)return `<div class="tkw tkgone"><div class="tkh tkt" style="display:flex;flex-direction:column;justify-content:center;text-align:center;padding:24px"><b class="title" style="font-size:20px">Event cancelled</b><p class="mute" style="font-size:13px;margin-top:6px">The organiser cancelled this event. Ticket ${esc(t.id)} was refunded.</p></div></div>`;
    const tr=e.tiers.find(x=>x.id===t.tier)||e.tiers[0],used=RDLQR.isUsed(t.id);
    return `<div class="tkw">
    <div class="tkh tkt"><div style="position:relative;height:112px;border-radius:20px;overflow:hidden">${bg(e.g,e.img)}<div class="ovl"></div><span class="badge blk" style="position:absolute;left:12px;bottom:12px">${esc(tr.name)}${tr.type==='table'?' · admits 4':''}</span>${used?'<span class="badge" style="position:absolute;right:12px;top:12px;background:#d92d20;color:#fff">Used</span>':t.cancelled?'<span class="badge" style="position:absolute;right:12px;top:12px;background:#5f5f6b;color:#fff">Cancelled</span>':''}</div>
    <div class="row between" style="margin-top:14px;padding:0 6px;gap:8px"><div class="title" style="font-size:19px;line-height:1.1;flex:1">${esc(e.name)}</div><div class="title" style="font-size:19px;text-align:right">${e.city}</div></div></div>
    <div class="tkh tkb"><div style="position:absolute;left:30px;right:30px;top:0;border-top:2px dashed #D6D9E2"></div>
    <div style="position:absolute;left:14px;right:14px;top:22px">
     <div class="row between"><b class="title" style="font-size:28px">${fmtTime(e.iso)}</b><span class="mute" style="font-size:13px;font-weight:700">6h</span><b class="title" style="font-size:28px">${fmtTime(e.iso,6)}</b></div>
     <div class="row between mute" style="margin-top:2px;font-size:13px"><span>${fmtDate(e.iso)}</span><span>${e.venue}</span></div>
     <button data-a="qrbig" data-v="${t.id}" class="qrbox" aria-label="Enlarge QR code" style="display:block;margin-top:16px;${used||t.cancelled?'opacity:.2;filter:grayscale(1);pointer-events:none':''}">${RDLQR.svg(t.code)}</button>
     <div class="mute" style="margin-top:10px;text-align:center;font-size:12px;letter-spacing:.14em">${t.id}</div>
     <div class="mute" style="margin-top:2px;text-align:center;font-size:12px">${t.cancelled?'Cancelled '+fmtDate(new Date(t.cancelled).toISOString()):'Tap the code to enlarge'}</div>${t.cancelled||used||t.own?'':`<button class="tkcan" data-a="tcancel" data-v="${t.id}">${svg('x','style="width:14px;height:14px"')}Cancel ticket</button>`}</div></div></div>`}).join('')}</div>`;
}

/* ----- feed pieces ----- */
function postHTML(p,i){
  const liked=!!S.likes[p.id],cm=(S.comments[p.id]||SAMPLE_COMMENTS).length;
  const one=(m)=>m.type==='video'?`<video src="${m.url}" muted loop playsinline controls style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:${m.css||'none'}"></video>`:`<img src="${m.url}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:${m.css||'none'}">`;
  const media=p.medias&&p.medias.length>1?`<div class="pcar">${p.medias.map(m=>`<div class="pslide">${one(m)}</div>`).join('')}</div><span class="pcnt">1/${p.medias.length}</span>`:p.media?(p.mtype==='video'?one({url:p.media,type:'video',css:p.css}):one({url:p.media,type:'image',css:p.css})):`${bg(p.g,p.img)}`;
  return `<div class="rise" data-pid="${p.id}" style="--i:${2+i};margin-top:18px"><div class="row" style="gap:10px"><span style="width:44px;height:44px;border-radius:22px;background:#0A0A0F;display:block"></span><div><div style="font-size:16px;font-weight:700">${esc(p.u)}</div><div class="mute" style="font-size:13px">${p.meta}</div></div></div>
  <div class="card" style="height:${p.media||!p.textOnly?'330':'180'}px;margin-top:12px;border-radius:32px;cursor:default">${media}<div class="ovl"></div>
   <div style="position:absolute;left:18px;right:18px;bottom:62px;color:#fff;font-size:15px;line-height:1.35">${esc(p.cap)}</div>
   <div class="row" style="position:absolute;left:14px;bottom:14px;gap:8px"><button data-a="like" data-v="${p.id}" aria-pressed="${liked}" class="row" style="height:40px;border-radius:20px;padding:0 14px;font-weight:700;gap:6px;background:${liked?'#fff':'rgba(255,255,255,.85)'};color:${liked?'var(--red)':'#0A0A0F'}"><span class="heart ${liked?'on':''}" style="display:flex">${svg('heart',`style="width:18px;height:18px;fill:${liked?'currentColor':'none'}"`)}</span>${k(p.likes+(liked?1:0))}</button><button data-a="comments" data-v="${p.id}" class="row" style="height:40px;border-radius:20px;padding:0 14px;font-weight:700;gap:6px;background:rgba(255,255,255,.85)">${svg('chat','style="width:18px;height:18px"')}${cm}</button><button data-a="sharepost" aria-label="Share" class="row" style="height:40px;border-radius:20px;padding:0 12px;background:rgba(255,255,255,.85)">${svg('share','style="width:18px;height:18px"')}</button></div></div></div>`;
}
function reelHTML(r){
  const liked=!!S.likes[r.id];
  return `<section class="reel" data-rid="${r.id}" data-yt="${r.yt||''}"><div style="position:absolute;inset:0">${r.yt?`<div class="ph" style="background:${r.g}"></div><img class="phimg" src="https://i.ytimg.com/vi/${r.yt}/hq2.jpg" alt="" loading="lazy" decoding="async">`:bg(r.g,r.img,700)}</div>
  ${r.media?`<video src="${r.media}" loop muted playsinline data-reel style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:${r.css||'none'}"></video>`:''}
  <div class="yt" data-keep style="position:absolute;inset:0;overflow:hidden"></div>
  <div class="rtap" data-a="reeltap" data-v="${r.id}" role="button" tabindex="0" aria-label="Toggle sound"></div>
  <div class="ovl" style="pointer-events:none;background:linear-gradient(to top,rgba(0,0,0,.78),rgba(0,0,0,0) 42%)"></div>
  ${r.yt&&S.rmuted?`<span class="badge blk" style="position:absolute;left:50%;top:84px;transform:translateX(-50%);z-index:2;pointer-events:none;height:30px;font-size:12px">Sound off · tap the speaker</span>`:''}
  <div class="ract"><button data-a="like" data-v="${r.id}" aria-label="Like" aria-pressed="${liked}"><span class="heart ${liked?'on':''}" style="display:flex;color:${liked?'#ff5a5f':'#fff'}">${svg('heart',`style="fill:${liked?'currentColor':'none'}"`)}</span>${k(r.likes+(liked?1:0))}</button><button data-a="comments" data-v="${r.id}" aria-label="Comments">${svg('chat')}${(S.comments[r.id]||SAMPLE_COMMENTS).length}</button><button data-a="sharepost" aria-label="Share">${svg('share')}</button></div>
  <div class="rinfo" style="position:absolute;left:16px;right:80px;bottom:112px"><div class="row" style="gap:8px"><b style="font-size:15px;color:#fff">${esc(r.u)}</b></div><div style="margin-top:8px;font-size:14px;line-height:1.35;color:#fff">${esc(r.cap)}</div>
  </div></section>`;
}
function musicHTML(){
  const M=RDLMusic,h=new Date().getHours(),hi=h<12?'Good morning':h<18?'Good afternoon':'Good evening';
  const segs=[['all','All'],['rnb','R&B'],['dancehall','Dancehall']];
  const lab=S.mf==='rnb'?'R&amp;B':S.mf==='dancehall'?'dancehall':'R&amp;B and dancehall';
  const GR=[G.a,G.b,G.c,G.d],BAND=['#ff5c7e','#4fa8ff','#ffe95f','#5fe3c0'];
  const vis=S.mf==='all'?PLAYLISTS:PLAYLISTS.filter(p=>p.k===S.mf);
  const mixes=vis.map(p=>{const c=BAND[PLAYLISTS.indexOf(p)%4],on=S.pl===p.id;
    return `<button class="mix ${on?'on':''}" data-a="plopen" data-v="${p.id}" aria-label="Open ${esc(p.n)}"><span class="mixc">${bg(p.g,p.img,420)}<span class="mixb"><u style="background:${c}"></u><b style="background:${c}">${esc(p.n)}</b></span>${on?'<i class="eq mixeq"><u></u><u></u><u></u></i>':''}</span><em>${esc(p.d)}</em></button>`}).join('');
  const pl=PLAYLISTS.find(p=>p.id===S.pl);
  const T=M.tracks.map((t,i)=>({...t,i})).filter(t=>S.mf==='all'||t.genre===S.mf);
  const art=(t,sz,cls)=>`<span class="ta ${cls||''}" style="width:${sz};height:${sz}"><i style="background:${GR[t.i%4]}"></i><img src="${esc(RDLSec.safeUrl(t.art,RDLSec.MEDIA_HOSTS))}" alt="" loading="lazy" ></span>`;
  const gl=t=>t.genre==='rnb'?'R&amp;B':'Dancehall';
  let body='';
  if(M.state==='ok'&&T.length){
    const artists=T.slice(0,6).map((t,n)=>`<button class="rk" data-a="track" data-v="${t.i}" aria-label="Play ${esc(t.artist)}"><i style="background:${GR[t.i%4]}"></i><img src="${esc(RDLSec.safeUrl(t.art,RDLSec.MEDIA_HOSTS))}" alt="" loading="lazy" ><b class="rkn">${n+1}</b><span class="rkt"><b>${esc(t.artist)}</b><em>${gl(t)}</em></span></button>`).join('');
    const songs=T.slice(0,8).map((t,n)=>{const on=M.cur===t.i,pg=on&&M.playing;
      return `<button class="sg ${on?'on':''}" data-a="track" data-v="${t.i}" aria-label="${pg?'Pause':'Play'} ${esc(t.title)}"><b class="sgn">${n+1}</b>${art(t,'50px')}<span class="sgt"><b>${esc(t.title)}</b><em>${esc(t.artist)}</em></span>${pg?'<i class="eq"><u></u><u></u><u></u></i>':`<span class="sgp">${svg('play','style="width:14px;height:14px"')}</span>`}</button>`}).join('');
    const more=T.slice(8).map(t=>`<button class="alb" data-a="track" data-v="${t.i}" aria-label="Play ${esc(t.title)}">${art(t,'132px','alr')}<b>${esc(t.title)}</b><em>${esc(t.artist)}</em></button>`).join('');
    body=`<h2 class="spt">${hIc('mic','#ff5c7e')}Featured artists</h2><div class="sph rks">${artists}</div>
    <h2 class="spt">${hIc('play','#aaff5f')}Start with these</h2><div class="sgs">${songs}</div>
    ${more?`<h2 class="spt">${hIc('music','#4fa8ff')}More to play</h2><div class="sph">${more}</div>`:''}`;
  }else if(M.state==='err'){
    body=`<div class="mnote"><b>Songs could not load</b><span>Check your connection and try again.</span><button class="btn" data-a="musicretry" style="height:40px;margin-top:10px;padding:0 18px;border-radius:20px;background:#5fe3c0;color:#0A0A0F;font-weight:700">${svg('refresh','data-tg style="width:17px;height:17px;flex:none"')}Retry</button></div>`;
  }else{
    body=`<h2 class="spt">${hIc('mic','#ff5c7e')}Featured artists</h2><div class="sph">${[0,1,2].map(()=>'<div class="skel" style="flex:none;width:150px;height:210px;border-radius:22px"></div>').join('')}</div>
    <h2 class="spt">${hIc('play','#aaff5f')}Start with these</h2>${[0,1,2,3].map(()=>'<div class="skel" style="height:50px;margin-bottom:12px;border-radius:12px"></div>').join('')}`;
  }
  return `<div class="spf rise" style="--i:1"><div class="mwash"></div>
  <div class="hs fl" role="tablist" style="margin-top:14px">${segs.map(([c,l])=>`<button class="${S.mf===c?'on':''}" data-a="mf" data-v="${c}" role="tab" aria-selected="${S.mf===c}">${tg(c,l)}</button>`).join('')}</div>
  <h1 class="mh">${hi}. Your night starts with <b>${lab}</b>.</h1>
  <h2 class="spt" style="margin-top:26px">${hIc('music','#5fe3c0')}Top mixes</h2><div class="sph mixes">${mixes}</div>
  ${pl?`<div class="plbar"><b>${esc(pl.n)}</b><a href="https://open.spotify.com/playlist/${pl.id}" target="_blank" rel="noopener noreferrer" class="spopen" style="margin:0">Open in Spotify ${svg('ext','style="width:14px;height:14px"')}</a><button data-a="plclose" class="circ" style="width:32px;height:32px;box-shadow:none;background:var(--fill)" aria-label="Close player">${svg('x','style="width:14px;height:14px"')}</button></div>`:''}
  <div id="plplayer" data-keep style="height:0;overflow:hidden;border-radius:14px;margin-top:10px;transition:height .45s var(--spring)"></div>
  ${body}
  <div class="spnote">Playlists by Spotify, song previews by Apple Music. Sign in to Spotify inside the player for full songs.</div></div>`;
}
function syncPlaylists(){
  const el=$('#plplayer');if(!el)return;
  let f=el.firstChild;
  if(S.pl){
    const src='https://open.spotify.com/embed/playlist/'+S.pl+'?utm_source=generator';
    if(!f){f=document.createElement('iframe');f.title='Spotify playlist';f.setAttribute('allow','autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture');f.style.cssText='display:block;width:100%;border:0;height:380px;border-radius:12px';f.height='380';f.src=src;el.appendChild(f)}
    else if(f.dataset.pid!==S.pl)f.src=src;
    f.dataset.pid=S.pl;el.style.height='380px';
  }else{el.style.height='0px';if(f)setTimeout(()=>{if(!S.pl&&f.parentNode===el)f.remove()},500)}
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}

/* ---------- navigation with transitions ---------- */
let curEl=null,liveMaps=[];
function classesFor(name){return{nopad:name==='event'||name==='map',mapmode:name==='map',sky:name==='tickets'&&S.tview==='mine',shopbg:name==='shop',reelmode:name==='feed'&&S.fview==='reels',homebg:name==='home',feedbg:name==='feed'&&S.fview==='posts'}}
function applyClasses(el,name){const c=classesFor(name);for(const x in c)el.classList.toggle(x,c[x])}
function updateNav(){
  const tabs=['home','tickets','map','feed','shop','profile'],nav=$('#nav');
  const icons={home:'home',tickets:'ticket',map:'map',feed:'feed',shop:'bag',profile:'user'},labels={home:'Home',tickets:'Tickets',map:'Map',feed:'Feed',shop:'Merch',profile:'Profile'};
  const act=tabs.includes(S.screen)?S.screen:((S.stack||[]).find(x=>tabs.includes(x))||'home');
  const idx=Math.max(0,tabs.indexOf(act));
  const html=`<div class="ind" style="opacity:1;transform:translateX(${idx*100}%);background:${['#ff5c7e','#ffe95f','#4fa8ff','#aaff5f','#5fe3c0','#f2994a'][idx]}"></div><div class="items">${tabs.map(t=>`<button data-a="tab" data-v="${t}" class="${act===t?'on':''}" aria-label="${labels[t]}">${svg(icons[t])}<span>${labels[t]}</span>${t==='tickets'&&activeTix()?`<i class="cbadge">${activeTix()}</i>`:''}${t==='shop'&&cartCount()?`<i class="cbadge">${cartCount()}</i>`:''}</button>`).join('')}</div>`;
  if(!nav.firstChild)nav.innerHTML=html;else patch(nav,html);
  nav.classList.remove('hide');
  $('#player').classList.remove('low');
}
function mount(name,dir){
  const stage=$('#stage'),old=curEl;
  stage.querySelectorAll('.screen:not(.cur)').forEach(e=>e.remove());
  const el=document.createElement('div');
  el.className='screen cur entering';el.dataset.s=name;S.screen=name;
  applyClasses(el,name);
  el.innerHTML=SCREENS[name]();
  stage.appendChild(el);curEl=el;
  setTimeout(()=>el.classList.remove('entering'),1000);
  updateNav();afterRender();
  if(!old||REDUCED){if(old)old.remove();gcMaps();return}
  old.classList.remove('cur');old.style.pointerEvents='none';
  const opt={duration:dir==='tab'?300:420,easing:SP,fill:'both'};
  let oa,na;
  if(dir==='push'){el.style.zIndex=2;el.style.boxShadow='-10px 0 40px rgba(0,0,0,.18)';oa=[{transform:'translateX(0)',filter:'brightness(1)'},{transform:'translateX(-28%)',filter:'brightness(.88)'}];na=[{transform:'translateX(100%)'},{transform:'translateX(0)'}]}
  else if(dir==='pop'){old.style.zIndex=2;old.style.boxShadow='-10px 0 40px rgba(0,0,0,.18)';oa=[{transform:'translateX(0)'},{transform:'translateX(100%)'}];na=[{transform:'translateX(-28%)',filter:'brightness(.88)'},{transform:'translateX(0)',filter:'brightness(1)'}]}
  else{el.style.zIndex=2;oa=[{opacity:1},{opacity:0}];na=[{opacity:0,transform:'translateY(10px) scale(.985)'},{opacity:1,transform:'none'}]}
  old.animate(oa,opt);
  const a=el.animate(na,opt);
  a.onfinish=()=>{old.remove();el.style.zIndex='';el.style.boxShadow='';a.cancel();gcMaps()};
}
function tab(n){if(typeof closeAllPages==='function'&&document.querySelector('.ppage'))closeAllPages();if(S.sheet)closeSheet(true);if(typeof dr!=='undefined'&&dr)closeDirections();if(typeof tk!=='undefined'&&tk)closeTrack();if(n===S.screen&&S.stack.length<=1)return;S.stack=[n];mount(n,'tab')}
function push(n){S.stack.push(n);history.pushState({d:S.stack.length},'');mount(n,'push')}
function back(){if(S.stack.length>1)history.back()}
addEventListener('popstate',()=>{if(S.stack.length>1){S.stack.pop();mount(S.stack[S.stack.length-1],'pop')}});
function rerender(){
  if(!curEl)return;
  const t=document.createElement('template');t.innerHTML=SCREENS[S.screen]();sync(curEl,t.content);
  applyClasses(curEl,S.screen);updateNav();afterRender();
}
function bump(sel){const n=$(sel);if(n&&!REDUCED)n.animate([{transform:'scale(1)'},{transform:'scale(1.3)'},{transform:'scale(1)'}],{duration:300,easing:POP})}

/* ---------- maps, reels, music hooks after each render ---------- */
function gcMaps(){liveMaps=liveMaps.filter(m=>{if(document.body.contains(m.getContainer()))return true;try{m.remove()}catch(e){}return false})}
let feedIO=null;
function watchFeedEnd(){const f=document.getElementById('feedend');if(feedIO){feedIO.disconnect();feedIO=null}
  if(!f||f.dataset.more!=='1'||!('IntersectionObserver' in window))return;
  feedIO=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){feedIO.disconnect();feedIO=null;S.feedN=(S.feedN||8)+8;if(S.screen==='feed')rerender()}},{rootMargin:'600px 0px'});feedIO.observe(f)}
function afterRender(){setTimeout(watchFeedEnd,0);
  renderPlayer();
  gcMaps();
  const em=$('#evmap');if(em&&!em._map)initEventMap(em);
  const xm=$('#exmap');if(xm){if(!xm._map)initExploreMap(xm);else updatePins(xm._map)}
  if(S.screen==='feed'){
    if(S.fview==='music'){syncPlaylists();if(RDLMusic.state==='idle')RDLMusic.load()}
    if(S.fview==='reels')observeReels();
  }
}
function mapFail(el,msg){const f=el.parentNode&&el.parentNode.querySelector('.mapfb');if(f)f.textContent=msg}
function initEventMap(el){
  const e=ev();el._map=true;
  RDLMap.load().then(()=>{
    if(!document.body.contains(el))return;
    const map=RDLMap.create(el,{center:[e.lng,e.lat],zoom:14.6,interactive:true});
    el._map=map;liveMaps.push(map);
    new maplibregl.Marker({element:RDLMap.pinEl(e.g,'',e.img?phUrl(e.img,160):''),anchor:'bottom'}).setLngLat([e.lng,e.lat]).addTo(map);
  }).catch(()=>{el._map=null});
}
function locateMe(map,quiet){
  return new Promise(res=>{
    const done=p=>{
      if(!p){if(!quiet)toast('Location is off. Allow it to centre the map on you.');res(null);return}
      S.me=p;setTimeout(()=>{if(S.screen==='map')rerender()},0);
      if(map._me)map._me.setLngLat(p);else map._me=new maplibregl.Marker({element:RDLMap.meEl(),anchor:'center'}).setLngLat(p).addTo(map);
      map.easeTo({center:p,zoom:11.5,duration:800});res(p)};
    if(!navigator.geolocation)return done(null);
    navigator.geolocation.getCurrentPosition(p=>done([p.coords.longitude,p.coords.latitude]),()=>done(null),{enableHighAccuracy:true,timeout:9000,maximumAge:60000});
  });
}
function initExploreMap(el){
  el._map=true;
  RDLMap.load().then(()=>{
    if(!document.body.contains(el))return;
    const c=S.me||[EVENTS[0].lng,EVENTS[0].lat];
    const map=RDLMap.create(el,{center:c,zoom:S.me?11.5:10});
    el._map=map;liveMaps.push(map);map._pins=[];map._key='';
    RDLMap.whenReady(map,()=>{const f=el.parentNode.querySelector('.mapfb');if(f)f.remove()});
    updatePins(map);
    locateMe(map,false);
  }).catch(()=>{el._map=null;mapFail(el,'Map unavailable offline')});
}
function updatePins(map){
  if(!map||!map._pins)return;
  const list=exploreMapList(),key=list.map(e=>e.id).join(',')+'|'+S.exsel;
  if(map._key===key)return;
  const refit=map._key!=='';
  map._key=key;
  map._pins.forEach(m=>m.remove());map._pins=[];
  list.forEach(e=>{
    const el=RDLMap.pinEl(e.g,lowest(e)?money(e.cc,lowest(e)):'Free',e.img?phUrl(e.img,160):'');
    if(e.id===S.exsel){el.firstChild.style.transform='rotate(-45deg) scale(1.2)'}
    el.addEventListener('click',ev2=>{ev2.stopPropagation();A.mpick(e.id)});
    map._pins.push(new maplibregl.Marker({element:el,anchor:'bottom'}).setLngLat([e.lng,e.lat]).addTo(map));
  });
  const se=EVENTS.find(x=>x.id===S.exsel);
  if(se){routeTo(map,se)}else{map._rt=(map._rt||0)+1;clearRoute(map);if(refit&&S.me)map.easeTo({center:S.me,zoom:11.5,duration:600})}
}
let reelIO=null;
function ytSrc(id){return 'https://www.youtube.com/embed/'+id+'?autoplay=1&mute='+(S.rmuted?1:0)+'&loop=1&playlist='+id+'&controls=0&playsinline=1&modestbranding=1&rel=0&iv_load_policy=3&fs=0&disablekb=1&enablejsapi=1&origin='+encodeURIComponent(location.origin)}
function loadReel(sec){
  const v=sec.querySelector('video');if(v)v.play().catch(()=>{});
  const box=sec.querySelector('.yt'),id=sec.dataset.yt;
  if(box&&id&&!box.firstChild){const f=document.createElement('iframe');f.src=ytSrc(id);f.title='Video';f.setAttribute('allow','autoplay; encrypted-media; picture-in-picture');f.setAttribute('referrerpolicy','strict-origin-when-cross-origin');f.style.cssText='position:absolute;left:0;top:-14%;width:100%;height:128%;border:0;background:#000';box.appendChild(f)}
}
function unloadReel(sec){
  const v=sec.querySelector('video');if(v)v.pause();
  const box=sec.querySelector('.yt');if(box&&box.firstChild)box.firstChild.remove();
}
let reelGen=0;
const shuf=l=>{const x=l.slice();for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x};
function freshReels(){reelGen++;const mine=S.reels.filter(r=>r.u==='You'&&!String(r.id).includes('~'));S.reels=mine.concat(shuf(SAMPLE_REELS).map(r=>({...r,id:r.id+'~'+reelGen})))}
function moreReels(){reelGen++;const add=shuf(SAMPLE_REELS).map(r=>({...r,id:r.id+'~'+reelGen}));S.reels.push(...add);const root=$('#reels');if(!root)return;root.insertAdjacentHTML('beforeend',add.map(r=>reelHTML(r)).join(''));root.querySelectorAll('.reel').forEach(x=>reelIO&&reelIO.observe(x))}
function observeReels(){
  const root=$('#reels');if(!root)return;
  if(reelIO)reelIO.disconnect();
  reelIO=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting&&en.intersectionRatio>.6){loadReel(en.target);if(en.target===root.lastElementChild&&S.reels.length<200)moreReels()}else if(!en.isIntersecting||en.intersectionRatio<.2)unloadReel(en.target)}),{root,threshold:[0,.2,.6]});
  root.querySelectorAll('.reel').forEach(r=>reelIO.observe(r));
}

/* ---------- sheets / modals / toasts ---------- */
let sheetEl=null;
function orderOf(){
  const o=S.pw&&S.pw.order;return o;
}
function sheetHTML(){
  const s=S.sheet;if(!s)return '';
  if(s.type==='pay')return payHTML();
  if(s.type==='cart'){
    return `<h2 class="sh-title">Your cart</h2>${S.cart.length?`<div class="list">${S.cart.map((i,n)=>`<div><span style="width:48px;height:48px;border-radius:14px;background:${i.g};flex:none"></span><div style="flex:1"><div style="font-weight:700;font-size:15px">${i.n}</div><div class="mute" style="font-size:13px">${i.size==='One size'?'One size':'Size '+i.size}${i.color?' · '+i.color:''} · $${i.p}</div></div><div class="row" style="gap:10px"><button class="circ" style="width:34px;height:34px;box-shadow:none;border:1px solid var(--line)" data-a="cq" data-v="${n}:-1" aria-label="Less">${svg('minus','style="width:16px;height:16px"')}</button><b>${i.q}</b><button class="circ" style="width:34px;height:34px;box-shadow:none;border:1px solid var(--line)" data-a="cq" data-v="${n}:1" aria-label="More">${svg('plus','style="width:16px;height:16px"')}</button></div></div>`).join('')}</div>
    <div class="row between" style="margin:12px 0;font-size:17px;font-weight:800"><span>Total</span><span>$${cartTotal()}</span></div><button class="btn" data-a="checkout-cart">${svg('lock','data-tg style="width:17px;height:17px;flex:none"')}Checkout</button>`:`<div class="mute" style="padding:30px 0;text-align:center">Your cart is empty. Add some merch.</div><button class="btn sec" data-a="close">${svg('bag','data-tg style="width:17px;height:17px;flex:none"')}Keep shopping</button>`}`;
  }
  if(s.type==='product'&&PRODUCTS[S.prod]&&PRODUCTS[S.prod].siteId){
    const p=PRODUCTS[S.prod];
    return `<div style="height:260px;border-radius:var(--r-lg);overflow:hidden;margin-bottom:14px;position:relative">${bg(p.g,p.img,800)}<span class="badge" style="position:absolute;left:12px;top:12px">${p.lbl}</span></div>
    <div class="row between"><h2 class="title" style="font-size:24px">${esc(p.n)}</h2><b style="font-size:18px;white-space:nowrap">${p.p?'$'+p.p:'POA'}</b></div>
    <div class="mute" style="margin:8px 0 16px;font-size:14px;line-height:1.5">${esc(p.desc)}</div>
    ${p.inStock!==false?`<button class="btn" data-a="paymerch" data-v="${S.prod}" style="margin-bottom:8px;background:#B6F54B;color:#0A0A0F">${svg('lock','data-tg style="width:17px;height:17px;flex:none"')}Pay</button>`:''}
    <button class="btn" data-a="siteenquire" data-v="${S.prod}">${svg('chat','data-tg style="width:17px;height:17px;flex:none"')}Enquire on WhatsApp</button>
    <button class="btn sec" data-a="siteshop" style="margin-top:8px;background:var(--fill)">${svg('bag','data-tg style="width:17px;height:17px;flex:none"')}Open the website shop</button>`;
  }
  if(s.type==='product'){
    const p=PRODUCTS[S.prod],col=p.colors[S.pcol]||p.colors[0],cap=p.k==='caps';
    const row=(l,v)=>`<div class="row" style="gap:12px;align-items:flex-start;padding:10px 0;border-bottom:.5px solid var(--line)"><span class="mute" style="width:78px;flex:none;font-size:13px;font-weight:700">${l}</span><span style="font-size:14px;line-height:1.35">${v}</span></div>`;
    return `<div style="height:200px;border-radius:var(--r-lg);overflow:hidden;margin-bottom:14px;position:relative">${bg(p.g,p.img,800)}<span class="badge" style="position:absolute;left:12px;top:12px">${p.t}</span></div>
    <div class="row between"><h2 class="title" style="font-size:24px">${p.n}</h2><b style="font-size:22px">${p.p?'$'+p.p:'POA'}</b></div>
    <div class="mute" style="margin:6px 0 14px;font-size:14px;line-height:1.4">${p.desc}</div>
    <div class="row between" style="margin-bottom:8px"><b style="font-size:13px">Colour</b><span class="mute" style="font-size:13px;font-weight:600">${col[0]}</span></div>
    <div class="row" style="gap:12px;margin-bottom:16px">${p.colors.map((c,i)=>`<button data-a="pcol" data-v="${i}" aria-label="${c[0]}" aria-pressed="${S.pcol===i}" style="width:40px;height:40px;border-radius:20px;background:${c[1]};box-shadow:inset 0 0 0 1px rgba(0,0,0,.18);outline:${S.pcol===i?'3px solid #0A0A0F':'3px solid transparent'};outline-offset:3px;transition:outline-color .2s"></button>`).join('')}</div>
    ${cap?'':`<div class="row between" style="margin-bottom:8px"><b style="font-size:13px">Size</b><span class="mute" style="font-size:13px;font-weight:600">${SIZES[S.size]}</span></div><div class="row" style="gap:8px;margin-bottom:14px">${['S','M','L','XL'].map(z=>`<button class="chip ${S.size===z?'on':''}" data-a="size" data-v="${z}" style="flex:1">${z}</button>`).join('')}</div>`}
    <div style="margin-bottom:14px">${row('Material',p.mat)}${row('Fit',p.fit)}${row('Care',p.care)}${row('Pickup','Collect at the next event, or pay on order and we hold it for you.')}${row('Product code',p.sku)}</div>
    <div class="row" style="gap:12px;margin-bottom:10px"><div class="row" style="gap:12px;background:var(--fill);border-radius:27px;padding:5px"><button class="circ" style="width:44px;height:44px;box-shadow:none" data-a="pq" data-v="-1" aria-label="Less">${svg('minus')}</button><b style="min-width:18px;text-align:center">${S.pq}</b><button class="circ" style="width:44px;height:44px;box-shadow:none" data-a="pq" data-v="1" aria-label="More">${svg('plus')}</button></div><button class="btn" data-a="buynow">${svg('bag','data-tg style="width:17px;height:17px;flex:none"')}Pay${p.p?' · $'+(p.p*S.pq):''}</button></div>
    <button class="btn sec" data-a="addcart" style="background:var(--fill)">${svg('plus','data-tg style="width:17px;height:17px;flex:none"')}Add to cart</button>`;
  }
  if(s.type==='filters'){
    const n=exploreList().length;
    return `<h2 class="sh-title">Filters</h2><div class="mute" style="font-size:13px;font-weight:700;margin-bottom:8px">GENRE</div><div class="row" style="gap:8px;flex-wrap:wrap">${[['all','All'],['rnb','R&B'],['dancehall','Dancehall']].map(([c,l])=>`<button class="chip ${S.genre===c?'on':''}" data-a="genre" data-v="${c}">${tg(c,l)}</button>`).join('')}</div>
    <button class="row between" data-a="free" style="width:100%;margin:18px 0;font-size:16px;font-weight:600" aria-pressed="${S.free}"><span>Free events only</span><i class="tog ${S.free?'on':''}"></i></button><button class="btn" data-a="close">${svg('search','data-tg style="width:17px;height:17px;flex:none"')}Show ${n} event${n===1?'':'s'}</button>`;
  }
  if(s.type==='comments'){
    const list=S.comments[S.cmt]||SAMPLE_COMMENTS;
    return `<h2 class="sh-title">Comments</h2><div class="list" id="clist" style="max-height:280px;overflow:auto">${list.map(([n,t])=>`<div><span style="width:34px;height:34px;border-radius:17px;background:${G.b};flex:none"></span><div><b style="font-size:14px">${esc(n)}</b><div style="font-size:14px;color:var(--ink2)">${esc(t)}</div></div></div>`).join('')}</div>
    <div class="row" style="gap:8px;margin-top:12px"><input id="cin" placeholder="Add a comment" aria-label="Add a comment" style="flex:1;height:46px;border-radius:23px;border:0;background:var(--fill);padding:0 16px;font:inherit;font-size:16px;outline:0"><button class="btn" data-a="send" style="width:auto;height:46px;padding:0 20px;font-size:15px">${svg('send','data-tg style="width:17px;height:17px;flex:none"')}Send</button></div>`;
  }
  if(s.type==='notif')return notifSheet();
  if(s.type==='share')return `<h2 class="sh-title">Share</h2><div style="display:grid;gap:8px">${[['Copy link','Link copied'],['Send to a friend','Link copied. Send it to your crew'],['Save to wallet','Demo: wallet pass coming soon']].map(([l,m])=>`<button class="pay" data-a="shareopt" data-v="${m}">${l}</button>`).join('')}</div>`;
  if(s.type==='vibe')return `<h2 class="sh-title">Plan my night</h2><div style="display:grid;gap:8px">${EVENTS.length?EVENTS.slice(0,4).map(e=>`<button class="pay" data-a="vibepick" data-v="${e.id}"><span>${esc(e.name)}<br><span class="mute" style="font-weight:500;font-size:13px">${fmtDate(e.iso)} · ${esc(e.venue)}, ${esc(e.city)}</span></span><span style="margin-left:auto">${svg('arrow')}</span></button>`).join(''):'<div class="mute" style="padding:12px 0">No upcoming events right now.</div>'}</div>`;
  if(s.type==='qrbig'){
    const t=S.tix.find(x=>x.id===s.id);if(!t)return '';
    const e=EVENTS.find(x=>x.id===t.ev);
    return `<h2 class="sh-title" style="text-align:center">${esc(e.name)}</h2><div style="width:min(280px,100%);aspect-ratio:1;margin:0 auto;border-radius:20px;overflow:hidden;border:1px solid var(--line);padding:10px">${RDLQR.svg(t.code)}</div><div class="mute" style="text-align:center;margin:12px 0 4px;font-size:13px;letter-spacing:.14em">${t.id}</div><div class="mute" style="text-align:center;font-size:13px">Show this code at the gate. Each code works once.</div>`;
  }
  if(s.type==='shareloc'){
    const e=EVENTS.find(x=>x.id===s.ev);if(!e)return '';
    return `<h2 class="sh-title">Share event location</h2>
    <div class="row" style="gap:12px;background:var(--fill);border-radius:var(--r-md);padding:10px;margin-bottom:14px"><span style="position:relative;width:64px;height:64px;border-radius:14px;overflow:hidden;flex:none">${bg(e.g,e.img,200)}</span><div style="min-width:0"><div style="font-weight:800;font-size:16px;letter-spacing:-.02em">${esc(e.name)}</div><div class="mute" style="font-size:13px">${e.venue}, ${e.city}</div><div class="mute" style="font-size:12px">${fmtDate(e.iso)} · ${fmtTime(e.iso)}</div></div></div>
    <div class="mute" style="font-size:13px;margin:0 2px 12px;line-height:1.4">Your friend gets a map link that opens in Google Maps or Apple Maps. No app needed.</div>
    <div style="display:grid;gap:8px"><button class="pay" data-a="shnative" data-v="${e.id}">${svg('share','style="width:20px;height:20px"')}Share with friends</button><button class="pay" data-a="shwa" data-v="${e.id}">${svg('chat','style="width:20px;height:20px"')}Send on WhatsApp</button><button class="pay" data-a="shcopy" data-v="${e.id}">${svg('link','style="width:20px;height:20px"')}Copy map link</button><a class="pay" href="${mapLink(e)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;color:inherit">${svg('pin','style="width:20px;height:20px"')}Open in maps</a></div>`;
  }
  if(s.type==='editprofile'){const P=S.prof;
    return `<h2 class="sh-title">Edit profile</h2>
    <div style="display:grid;gap:10px">${[['pfn','Name',P.name,40],['pfh','Username',P.handle,24],['pfb','Bio',P.bio,120]].map(([id,l,v,m])=>`<label style="display:block"><span class="mute" style="font-size:12px;font-weight:700;display:block;margin:0 4px 6px">${l.toUpperCase()}</span><input id="${id}" value="${esc(v)}" maxlength="${m}" style="width:100%;height:50px;border-radius:25px;border:0;background:var(--fill);padding:0 18px;font:inherit;font-size:16px;outline:0"></label>`).join('')}</div>
    <button class="btn" data-a="saveprof" style="margin-top:16px">${svg('check','data-tg style="width:17px;height:17px;flex:none"')}Save</button>`;}
  if(s.type==='player'){
    const M=RDLMusic,t=M.tracks[M.cur];if(!t)return '';
    const pos=[[0,1,0,1,0],[58,.8,32,.8,-90],[98,.62,42,.4,-180]];
    const cards=M.tracks.map((k,i)=>{const d=i-M.cur,ad=Math.abs(d),p=pos[Math.min(ad,2)],sg=d<0?-1:1,vis=ad<=2;
      return `<button class="cfc" data-a="ptrack" data-v="${i}" aria-label="${esc(k.title)} by ${esc(k.artist)}" tabindex="${vis?0:-1}" style="transform:translateX(${sg*p[0]}%) translateZ(${p[4]}px) rotateY(${-sg*p[2]}deg) scale(${p[1]});opacity:${vis?p[3]:0};z-index:${10-ad};pointer-events:${vis?'auto':'none'}"><img src="${k.art}" alt=""><span class="cft"><b>${esc(k.title)}</b><i>${esc(k.artist)}</i></span></button>`}).join('');
    return `<div class="cfbg" style="background-image:url('${esc(RDLSec.safeUrl(t.art,RDLSec.MEDIA_HOSTS))}')"></div>
    <div class="cfbar"><button class="cfi" data-a="close" aria-label="Minimise player">${svg('chev','style="width:18px;height:18px"')}</button><div class="cfmid"><b>${M.status==='loading'?'Buffering':M.status==='tap'?'Tap play to start':M.playing?'Now playing':'Paused'}</b><span>${M.tracks.length>1?(M.cur+1)+' of '+M.tracks.length+' · ':''}30s preview</span></div><span class="cfi" style="visibility:hidden"></span></div>
    <div class="cfw" id="cfw"><div class="cfs">${cards}</div></div>
    <div class="cfinfo"><div class="cfti"><div class="cft2">${esc(t.title)}</div><div class="cfa">${esc(t.artist)}</div></div><a class="cfdot" href="${esc(RDLSec.safeUrl(t.link,RDLSec.MEDIA_HOSTS)||"#")}" target="_blank" rel="noopener noreferrer" aria-label="Hear the full song in Apple Music">${svg('ext','style="width:18px;height:18px"')}</a></div>
    <div class="cfpg"><input id="pseek" class="rng" type="range" min="0" max="1000" value="${Math.round(Math.min(1,M.time/(M.dur||30))*1000)}" aria-label="Seek" style="--v:${Math.min(100,M.time/(M.dur||30)*100)}%"><div class="row between"><span id="ptime">${mmss(M.time)}</span><span id="prem">-${mmss(Math.max(0,(M.dur||30)-M.time))}</span></div></div>
    <div class="tport"><button data-a="pprev" class="cfb" aria-label="Previous">${svg('prev','style="width:34px;height:34px"')}</button><button data-a="ptoggle" class="cfb main" aria-label="${M.playing?'Pause':'Play'}">${svg(M.playing?'pause':'play','style="width:44px;height:44px"')}</button><button data-a="pnext" class="cfb" aria-label="Next">${svg('next','style="width:34px;height:34px"')}</button></div>
    <div class="cfvol"><span>${svg('vol0','style="width:18px;height:18px"')}</span><input id="pvol" class="rng" type="range" min="0" max="100" value="${Math.round(M.volume*100)}" aria-label="Volume" style="--v:${Math.round(M.volume*100)}%"><span>${svg('vol1','style="width:18px;height:18px"')}</span></div>
    <div class="cffoot"><button data-a="pstop" aria-label="Stop and close player">${svg('x','style="width:22px;height:22px"')}<span>Stop</span></button><button data-a="shtrack" aria-label="Share song">${svg('share','style="width:22px;height:22px"')}<span>Share</span></button><a href="${esc(RDLSec.safeUrl(t.link,RDLSec.MEDIA_HOSTS)||"#")}" target="_blank" rel="noopener noreferrer" aria-label="Open in Apple Music">${svg('ext','style="width:22px;height:22px"')}<span>Full song</span></a></button></div>`;
  }
  if(s.type==='evinfo'){
    const e=EVENTS.find(x=>x.id===s.id);if(!e)return '';
    const about=esc(e.about||'R&B and dancehall at '+e.venue+', '+e.city+'.');
    const onSale=!allSold(e),sell=e.ticketUrl||e.own;
    return `<div class="evhero">${bg(e.g,e.img,800)}<div class="ovl"></div><span class="badge" style="position:absolute;left:12px;top:12px">${COUNTRIES[e.cc].tag} · ${e.city}</span><span class="badge ${onSale?'':'blk'}" style="position:absolute;right:12px;top:12px">${onSale?'On sale':'Sold out'}</span></div>
    <h2 class="title" style="font-size:25px;line-height:1.08">${esc(e.name)}</h2>
    <div class="evmeta"><span>${svg('cal','style="width:15px;height:15px;flex:none"')}${fmtDate(e.iso)} · ${fmtTime(e.iso)}</span><span>${svg('pin','style="width:15px;height:15px;flex:none"')}${esc(e.venue)}, ${esc(e.city)}</span></div>
    <p class="evabout">${about}</p>
    ${sell?`<div class="cosub">Tickets</div><div class="evtix">${e.tiers.map(x=>`<div class="evtr${x.left<1?' out':''}"><b>${esc(x.name)}</b><span class="evtp">${tierPrice(e,x)}</span>${x.left<1?'<span class="evts">Sold out</span>':''}</div>`).join('')}</div>`:''}
    ${sell&&onSale?`<button class="btn" data-a="paydirect" data-v="${e.id}" style="margin-top:14px">${svg('lock','data-tg style="width:17px;height:17px;flex:none"')}Pay</button>`:''}
    ${e.ticketUrl?`<button class="btn sec" data-a="buy" style="margin-top:10px;background:var(--fill);color:#0A0A0F">${svg('ticket','data-tg style="width:17px;height:17px;flex:none"')}${allSold(e)?'Sold out. See on Megaticket':'Buy on Megaticket'}</button>`:''}
    <button class="btn sec" data-a="evdir" data-v="${e.id}" style="margin-top:10px;background:var(--fill)">${svg('nav','style="width:18px;height:18px"')}Show directions</button>
    <button data-a="evfull" data-v="${e.id}" style="display:block;margin:14px auto 0;font-weight:700;font-size:14px;color:var(--mute);padding:6px 12px">Full event page</button>`;
  }
  if(s.type==='tixwait'){
    const w=S.tw||{},ph=w.status==='failed'||w.status==='cancelled';
    const how=ph?esc(w.error||'The payment did not go through. You have not been charged.'):w.method==='innbucks'&&w.auth_code?'Open the InnBucks app and approve this payment with the code <b style="letter-spacing:.12em">'+esc(w.auth_code)+'</b>.':w.manual?esc(w.manual):'Check your phone. Approve the EcoCash prompt and enter your PIN.';
    return `<h2 class="sh-title">${ph?'Payment not completed':'Waiting for payment'}</h2><div class="mute" style="font-size:14px;margin:-6px 0 12px">${esc(w.title||'')} · ${money('ZW',(w.total||0)/100)}</div>
    <div style="font-size:15px;line-height:1.5;padding:14px;border-radius:16px;background:var(--fill)">${how}</div>
    ${ph?`<button class="btn" data-a="close" style="margin-top:16px">Close</button>`:`<div class="mute" style="font-size:13px;margin-top:12px;text-align:center">This screen updates by itself. Your tickets go to My tickets once the payment is confirmed.</div><button class="btn sec" data-a="close" style="margin-top:12px;background:var(--fill);color:#0A0A0F">Hide this, keep waiting</button>`}`;
  }
  if(s.type==='paydirect'){
    const e=EVENTS.find(x=>x.id===s.id);if(!e)return '';const d=S.pd||{};
    const tiers=e.tiers.filter(t=>!t.unknown);
    const selT=tiers.find(t=>t.id===d.tier)||tiers[0];
    const amt=selT?money(e.cc,selT.price*(d.qty||1)):'';
    return `<h2 class="sh-title">Buy tickets</h2><div class="mute" style="font-size:14px;margin:-6px 0 12px">${esc(e.name)} · ${fmtDate(e.iso)}</div>
    ${e.own?'':`<div style="padding:14px;border-radius:16px;background:var(--fill);font-size:14px;line-height:1.45;margin-top:4px">Direct payment for this night is not open yet. Prices are being set by the organiser. You can still buy on Megaticket.</div><button class="btn sec" data-a="buy" style="margin-top:12px;background:var(--fill);color:#0A0A0F">Buy on Megaticket</button>`}
    ${tiers.length?`<div class="row" style="gap:8px;flex-wrap:wrap">${tiers.map(t=>`<button class="chip ${d.tier===t.id?'on':''}" data-a="pdtier" data-v="${t.id}" ${t.left<1?'disabled style="opacity:.45"':''}>${esc(t.name)} · ${tierPrice(e,t)}</button>`).join('')}</div>`:''}
    ${e.own?`<div class="row" style="gap:10px;margin-top:14px;align-items:center"><b style="flex:1">Tickets</b><button class="circ" data-a="pdqty" data-v="-1" aria-label="One less">${svg('minus')}</button><b aria-live="polite" style="min-width:24px;text-align:center">${d.qty||1}</b><button class="circ" data-a="pdqty" data-v="1" aria-label="One more">${svg('plus')}</button></div>
    <div style="display:grid;gap:8px;margin-top:14px">${[['ecocash','EcoCash'],['innbucks','InnBucks']].map(([k,l])=>`<button class="pay ${d.method===k?'on':''}" data-a="pdmethod" data-v="${k}" aria-pressed="${d.method===k}"><span class="plogo">${RDLPay.logos(k).map(u=>`<img src="${u}" alt="">`).join('')||`<b>${l}</b>`}</span><span style="flex:1;text-align:left">${l}</span><i class="radio"></i></button>`).join('')}</div>
    <input id="pdname" class="cfld" autocomplete="name" placeholder="Full name" value="${esc(d.name||'')}" style="margin-top:14px" aria-label="Full name">
    <input id="pdphone" class="cfld" type="tel" inputmode="tel" autocomplete="tel" placeholder="Mobile number, e.g. 0771 234 567" value="${esc(d.phone||'')}" style="margin-top:8px" aria-label="Mobile number">
    <input id="pdemail" class="cfld" type="email" autocomplete="email" placeholder="Email for your ticket" value="${esc(d.email||'')}" style="margin-top:8px" aria-label="Email">
    ${d.err?`<div role="alert" style="color:#d4183d;font-size:14px;margin-top:10px">${esc(d.err)}</div>`:''}
    <button class="btn" data-a="pdgo" ${d.busy?'disabled':''} style="margin-top:14px;height:54px">${svg('lock','data-tg style="width:17px;height:17px;flex:none"')}${d.busy?'Starting payment...':'Pay'+(amt?' · '+amt:'')}</button>
    <div class="row" style="justify-content:center;gap:6px;margin-top:10px;font-size:12px;color:var(--mute)">${svg('lock','style="width:12px;height:12px"')}<span>Secure checkout · paid through Paynow. Your ticket code appears in My tickets as soon as the payment goes through.</span></div>`:''}`;
  }
  if(s.type==='paymerch'){
    const d=S.pm||{items:[]},tot=d.items.reduce((a,i)=>a+i.q*i.p,0),fld=(id,ph,v,ex,st)=>`<input id="${id}" class="cfld" ${ex||''} placeholder="${ph}" value="${esc(v||'')}" style="margin-top:8px" aria-label="${ph}">`;
    return `<h2 class="sh-title">Pay for merch</h2>
    <div class="list" style="margin-top:-2px">${d.items.map(i=>`<div><div style="flex:1"><div style="font-weight:700;font-size:15px">${esc(i.n)}</div><div class="mute" style="font-size:13px">${i.size&&i.size!=='One size'?'Size '+esc(i.size)+' · ':''}Qty ${i.q}</div></div><b>${i.p?'$'+(i.p*i.q):'POA'}</b></div>`).join('')}</div>
    <div class="row between" style="margin:10px 0;font-size:17px;font-weight:800"><span>Total</span><span>$${tot}</span></div>
    <div style="display:grid;gap:8px;margin-top:2px">${[['ecocash','EcoCash'],['innbucks','InnBucks']].map(([k,l])=>`<button class="pay ${d.method===k?'on':''}" data-a="pmmethod" data-v="${k}" aria-pressed="${d.method===k}"><span class="plogo">${RDLPay.logos(k).map(u=>`<img src="${u}" alt="">`).join('')||`<b>${l}</b>`}</span><span style="flex:1;text-align:left">${l}</span><i class="radio"></i></button>`).join('')}</div>
    ${fld('pmname','Full name',d.name,'autocomplete="name"')}${fld('pmphone','Mobile number, e.g. 0771 234 567',d.phone,'type="tel" inputmode="tel" autocomplete="tel"')}${fld('pmemail','Email for your receipt',d.email,'type="email" autocomplete="email"')}${fld('pmcity','City',d.city,'autocomplete="address-level2"')}${fld('pmaddr','Delivery address',d.address,'autocomplete="street-address"')}
    ${d.err?`<div role="alert" style="color:#d4183d;font-size:14px;margin-top:10px">${esc(d.err)}</div>`:''}
    <button class="btn" data-a="pmgo" ${d.busy?'disabled':''} style="margin-top:14px;height:54px">${svg('lock','data-tg style="width:17px;height:17px;flex:none"')}${d.busy?'Starting payment...':'Pay'+(tot?' · $'+tot:'')}</button>
    <div class="row" style="justify-content:center;gap:6px;margin-top:10px;font-size:12px;color:var(--mute)">${svg('lock','style="width:12px;height:12px"')}<span>Secure checkout · paid through Paynow on the official RnB Dancehall Lovers checkout.</span></div>`;
  }
  if(s.type==='success'){
    const m=s.msg||{};
    const later=m.cta==='viewticket'?`<button class="btn sec" data-a="close" style="margin-top:8px">${svg('clk','data-tg style="width:17px;height:17px;flex:none"')}Later</button>`:'';
    // Payments show the receipt slip (see receipt.js); everything else shows the seal.
    if(m.receipt)return `${RDLReceipt.html(m.receipt)}<button class="btn" data-a="${m.cta}">${m.ctaLabel}</button>${later}`;
    return `<div class="sucbadge"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="${seal()}" fill="#B6F54B"/><path d="M33 51.5l11.5 11.5L68 37" fill="none" stroke="#0A0A0F" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/></svg></div><h2 class="title" style="font-size:24px">${m.title}</h2><p class="mute" style="margin:8px 0 22px;font-size:14px;line-height:1.45">${m.body}</p><button class="btn" data-a="${m.cta}">${m.ctaLabel}</button>${later}`;
  }
  return '';
}
function openSheet(type,extra={}){
  closeSheet(true);
  S.sheet={type,...extra};
  const L=$('#layer'),w=document.createElement('div'),modal=type==='success'||type==='refund';
  w.className='sheet-wrap';w.style.cssText='position:absolute;inset:0';
  w.innerHTML=`<div class="scrim" data-a="${modal&&type!=='refund'?'noop':'close'}"></div><div class="${modal?'modal':'sheet'}${type==='player'?' sq':''}${type==='refund'?' rfmodal':''}" role="dialog" aria-modal="true" aria-label="${({pay:'Checkout',evinfo:'Event details',product:'Product',cart:'Your cart',comments:'Comments',share:'Share',pmore:'Post options',plikes:'Likes',filters:'Filters',notif:'Notifications',pmenu:'Menu',editprofile:'Edit profile',dm:'Messages',umore:'Profile options',player:'Now playing',success:'Done',qrbig:'Ticket QR code',shareloc:'Share location',vibe:'Plan my night'})[type]||'Dialog'}">${modal?'':'<div class="grab" aria-hidden="true"></div>'}<div class="sbody">${sheetHTML()}</div></div>`;
  L.appendChild(w);sheetEl=w;
  const sc=w.firstChild,box=w.lastChild;
  if(modal)box.style.transform='translate(-50%,-50%)';
  if(!REDUCED){
    sc.animate([{opacity:0},{opacity:1}],{duration:300,easing:'ease-out',fill:'both'});
    box.animate(modal?[{opacity:0,transform:'translate(-50%,-50%) scale(.85)'},{opacity:1,transform:'translate(-50%,-50%) scale(1)'}]:[{transform:'translateY(100%)'},{transform:'translateY(0)'}],{duration:modal?380:460,easing:modal?POP:SP,fill:'both'});
  }
  if(!modal)dragDismiss(w,box);
  if(type==='pay')wirePayPreview();
}
function refreshSheet(){if(!sheetEl)return;patch($('.sbody',sheetEl),sheetHTML());if(S.sheet&&S.sheet.type==='pay')wirePayPreview()}
function closeSheet(instant){
  const w=sheetEl;if(!w)return;sheetEl=null;S.sheet=null;
  if(S.pw){S.pw.cancelled=true;clearInterval(S.pw.timer);S.pw=null}
  if(instant||REDUCED){w.remove();return}
  const box=w.lastChild,modal=box.classList.contains('modal');
  w.style.pointerEvents='none';
  const cur=getComputedStyle(box).transform;
  box.animate(modal?[{opacity:1,transform:'translate(-50%,-50%) scale(1)'},{opacity:0,transform:'translate(-50%,-50%) scale(.9)'}]:[{transform:cur==='none'?'translateY(0)':cur},{transform:'translateY(100%)'}],{duration:280,easing:SP,fill:'both'});
  w.firstChild.animate([{opacity:1},{opacity:0}],{duration:280,fill:'both'}).onfinish=()=>w.remove();
}
function dragDismiss(w,box){
  const g=$('.grab',box);let y0=null,dy=0;
  g.addEventListener('pointerdown',e=>{y0=e.clientY;dy=0;g.setPointerCapture(e.pointerId)});
  g.addEventListener('pointermove',e=>{if(y0==null)return;dy=Math.max(0,e.clientY-y0);box.getAnimations().forEach(a=>a.cancel());box.style.transform=`translateY(${dy}px)`;w.firstChild.style.opacity=Math.max(0,1-dy/400)});
  const end=()=>{if(y0==null)return;y0=null;if(dy>110){box.style.transform='';closeSheet()}else{box.animate([{transform:`translateY(${dy}px)`},{transform:'translateY(0)'}],{duration:350,easing:SP});box.style.transform='';w.firstChild.style.opacity=''}};
  g.addEventListener('pointerup',end);g.addEventListener('pointercancel',end);
}
/* ---------- paywall (one system, curated by the payer's country) ---------- */
function buildOrder(kind){
  if(kind==='ticket'){const e=ev(),t=tierOf(e,S.tier),q=Math.min(S.qty,Math.max(1,t.left));return{kind,e,t,q,cc:e.cc,sym:COUNTRIES[e.cc].sym,total:t.price*q,lines:[[e.name,''],[t.name+' × '+q,money(e.cc,t.price*q)]]}}
  if(kind==='buy'){const b=S.buy;return{kind,cc:'ZW',sym:'$',total:b.p*b.q,lines:[[b.n+' ('+(b.size!=='One size'?b.size+', ':'')+b.color+') × '+b.q,'$'+b.p*b.q]]}}
  return{kind,cc:'ZW',sym:'$',total:cartTotal(),lines:S.cart.map(i=>[i.n+' ('+i.size+(i.color?', '+i.color:'')+') × '+i.q,'$'+i.p*i.q])};
}
function openPay(kind){
  closeSheet(true);const order=buildOrder(kind);
  const country=S.country;
  S.pw={order,country,method:RDLPay.methodsFor(country)[0][0],phone:'',step:'pick',until:Date.now()+10*60*1000};
  openSheet('pay');
  if(kind==='ticket'){
    const pw=S.pw;
    pw.timer=setInterval(()=>{
      const left=Math.max(0,Math.round((pw.until-Date.now())/1000)),n=$('#holdt');
      if(n)n.textContent=mmss(left);
      if(left<=0){clearInterval(pw.timer);if(S.pw===pw&&pw.step==='pick'){closeSheet();fail('Your hold expired. Please try again')}}
    },1000);
  }
}
const luhn=n=>{let s=0,d=false;for(let i=n.length-1;i>=0;i--){let x=+n[i];if(d){x*=2;if(x>9)x-=9}s+=x;d=!d}return n.length>=12&&s%10===0};
const cardBrand=n=>/^4/.test(n)?'Visa':/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(n)?'Mastercard':n.length>3?'Card':'';
function cardForm(pw){const c=pw.cf||(pw.cf={name:'',num:'',exp:'',cvc:''}),b=cardBrand(c.num.replace(/\D/g,''));
  return `<div class="cbox"><div class="row between" style="margin-bottom:10px"><b style="font-size:15px">Card details</b><span class="row" style="gap:6px"><img src="pay/visa.svg" alt="Visa" style="height:16px;opacity:${b&&b!=='Visa'?.3:1}"><img src="pay/mastercard.webp" alt="Mastercard" style="height:18px;opacity:${b&&b!=='Mastercard'?.3:1}"></span></div>
  <label class="clab">Name on card<input id="cc-name" class="cfld" autocomplete="off" placeholder="Thando Moyo" value="${esc(c.name)}"></label>
  <label class="clab">Card number<span class="cnum"><input id="cc-num" class="cfld" inputmode="numeric" autocomplete="off" placeholder="1234 1234 1234 1234" maxlength="23" value="${esc(c.num)}"><em id="cc-brand">${b}</em></span></label>
  <div class="row" style="gap:10px"><label class="clab" style="flex:1">Expiry<input id="cc-exp" class="cfld" inputmode="numeric" autocomplete="off" placeholder="MM / YY" maxlength="7" value="${esc(c.exp)}"></label><label class="clab" style="flex:1">Security code<input id="cc-cvc" class="cfld" inputmode="numeric" autocomplete="off" placeholder="CVC" maxlength="4" value="${esc(c.cvc)}"></label></div>
  ${pw.cerr?`<div class="cerr">${esc(pw.cerr)}</div>`:''}
  <div class="ctest">Test mode: use <b>4242 4242 4242 4242</b>, any future date and any 3 digits. <b>4000 0000 0000 0002</b> shows a decline.</div></div>`}
/* Live preview helpers for the pay sheet: a dark card/wallet mock that mirrors the
   fields as they are typed (#cc-num, #cc-name, #cc-exp, #phone). No inline handlers. */
const PAY_DOTS='•••• •••• •••• ••••';
function payMask(v){const d=String(v||'').replace(/\D/g,'');return d.length>=7?d.slice(0,3)+' ••• '+d.slice(-4):'••• ••• ••••'}
function payBrand(num,method){if(method==='zimswitch')return'ZIMSWITCH';const b=cardBrand(String(num||'').replace(/\D/g,''));return b&&b!=='Card'?b.toUpperCase():RDLPay.label(method).toUpperCase()}
const PAY_HINT={ecocash:'Mobile money',onemoney:'Mobile money',innbucks:'Pay with a code',omari:'Wallet + OTP',zimswitch:'Online-only cards',card:'Local & international'};
const PAY_NOTE={ecocash:"We'll text a payment prompt to your EcoCash number — approve it with your PIN.",onemoney:"We'll text a payment prompt to your OneMoney number — approve it with your PIN.",innbucks:"You'll get a one-time code to approve in the InnBucks app.",omari:"We'll send a one-time password (OTP) to your O'mari number to confirm the payment.",zimswitch:'Pay with a Zimswitch card that is enabled for online payments.',card:'Pay with a local or international Visa or Mastercard.'};
function wirePayPreview(){
  if(!S.sheet||S.sheet.type!=='pay'||!S.pw||S.pw.step!=='pick')return;
  const on=(id,fn)=>{const el=document.getElementById(id);if(!el||el._ckpWired)return;el._ckpWired=true;el.addEventListener('input',fn)};
  on('cc-name',()=>{const n=document.getElementById('cc-name'),t=document.getElementById('ckp-name');if(n&&t)t.textContent=n.value.trim()||'Your name'});
  on('cc-num',()=>{const n=document.getElementById('cc-num');if(!n)return;const d=n.value.replace(/\D/g,'').slice(0,19);const t=document.getElementById('ckp-num'),b=document.getElementById('ckp-brand');if(t)t.textContent=d.replace(/(.{4})/g,'$1 ').trim()||PAY_DOTS;if(b)b.textContent=payBrand(d,S.pw.method)});
  on('cc-exp',()=>{const e=document.getElementById('cc-exp'),t=document.getElementById('ckp-exp');if(e&&t)t.textContent=e.value.trim()||'MM/YY'});
  on('phone',()=>{const p=document.getElementById('phone'),t=document.getElementById('ckp-phone');if(p&&t)t.textContent=payMask(p.value)});
}
function payHTML(){
  const pw=S.pw;if(!pw)return '';
  const o=pw.order,k=RDLPay.kind(pw.method),label=RDLPay.label(pw.method),money_=o.sym+o.total.toLocaleString('en-GB');
  // Checkout runs in three steps, like the reference: details (1) -> payment (2) -> done (3).
  const stps=n=>`<div class="psteps" aria-hidden="true">${[0,1,2].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')}</div>`;
  const head=(title,sub)=>`<div class="row between" style="align-items:flex-start;gap:12px;margin-bottom:14px"><div style="flex:1;min-width:0"><h2 class="sh-title" style="margin:0">${title}</h2>${sub?`<p class="mute" style="font-size:13px;margin-top:4px">${sub}</p>`:''}</div><span class="badge" style="background:var(--fill);flex:none">${svg('lock','style="width:12px;height:12px"')}Secure</span></div>`;
  // Step 2 while money is in flight (mobile-money prompt, bank authorisation, Paynow redirect).
  const proc=(title,body)=>`${head(title,'Step 2 of 3 · '+money_)}${stps(1)}<div class="payart"><i class="spin" style="display:inline-block;width:44px;height:44px;border-width:5px;border-color:#e2e2e8;border-top-color:#0A0A0F"></i></div><p class="mute" style="font-size:14px;line-height:1.5;text-align:center;margin:0 6px 18px">${body}</p>`;
  if(pw.step==='wait')return proc('Approve on your phone',`We sent a ${label} prompt for ${money_} to ${esc(pw.phone)}. Enter your PIN to confirm.`)+`<button class="btn sec" data-a="close">${svg('x','data-tg style="width:17px;height:17px;flex:none"')}Cancel</button>`;
  if(pw.step==='auth')return proc('Authorising payment',`Talking to your bank about ${money_} on your ${pw.card.brand} ending in ${pw.card.last4}. Don't close this screen.`);
  if(pw.step==='redirect')return proc('Opening Paynow',`You are being sent to Paynow's secure page to pay ${money_} by ${label}. Your card details never touch this app.`)+`<button class="btn sec" data-a="close">${svg('x','data-tg style="width:17px;height:17px;flex:none"')}Cancel</button>`;
  if(pw.step==='verify')return `${head("Confirm it's you",'Step 2 of 3 · '+money_)}${stps(1)}<div class="payart">${svg('lock','style="width:44px;height:44px;color:#0A0A0F"')}</div>
  <p class="mute" style="font-size:14px;line-height:1.5;text-align:center;margin:0 6px 4px">Your bank sent a 6-digit code to the phone linked to your ${pw.card.brand} ending in ${pw.card.last4}.</p>
  <input id="otp" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="••••••" aria-label="6-digit verification code" class="cfld" style="text-align:center;letter-spacing:.5em;font-size:24px;font-weight:800;margin-top:16px">
  ${pw.otpErr?`<div class="cerr">${esc(pw.otpErr)}</div>`:''}
  <div class="ctest">Test mode code: <b>123456</b></div>
  <button class="btn" data-a="otpgo" style="margin-top:12px">${svg('check','data-tg style="width:17px;height:17px;flex:none"')}Approve payment</button><button class="btn sec" data-a="close" style="margin-top:8px">${svg('x','data-tg style="width:17px;height:17px;flex:none"')}Cancel</button>`;
  // Step 1: what you are paying for, then how you want to pay.
  const methods=RDLPay.methodsFor(pw.country);
  // Live preview: a dark card mock for cards, a wallet mock for mobile money.
  const preview=k==='card'
    ?`<div class="ckp-pvwrap"><div class="ckp-pv" aria-hidden="true"><div class="ckp-pv-top"><span class="ckp-chip"></span><span class="ckp-brandname" id="ckp-brand">${payBrand(pw.cf&&pw.cf.num,pw.method)}</span></div><span class="ckp-num" id="ckp-num">${PAY_DOTS}</span><div class="ckp-pv-bottom"><div style="min-width:0"><span class="ckp-cap">CARDHOLDER</span><span class="ckp-val" id="ckp-name">${esc((pw.cf&&pw.cf.name)||'')||'Your name'}</span></div><div class="ckp-r"><span class="ckp-cap">EXPIRES</span><span class="ckp-val ckp-exp" id="ckp-exp">${esc((pw.cf&&pw.cf.exp)||'')||'MM/YY'}</span></div></div></div></div>`
    :`<div class="ckp-pvwrap"><div class="ckp-wallet" aria-hidden="true"><div><span class="ckp-wl">PAYING WITH</span><span class="ckp-wn">${esc(label)}</span></div><span class="ckp-wd" id="ckp-phone">${payMask(pw.phone)}</span></div></div>`;
  const note=k==='card'?'Enter your card details to complete your payment.':(PAY_NOTE[pw.method]||'Approve the payment on your phone when the prompt arrives.');
  return `${head('Payment method','Step 1 of 3 · '+(o.kind==='ticket'?'Tickets':o.kind==='buy'?'Merchandise':'Your cart'))}${stps(0)}
  ${preview}
  ${o.kind==='ticket'?`<div class="row" style="gap:8px;margin:0 0 14px;font-size:13px;color:var(--mute)"><i class="dot" style="background:var(--red)"></i>Tickets held for <b id="holdt" style="color:#0A0A0F">${mmss((pw.until-Date.now())/1000)}</b></div>`:''}
  <div class="cosum ckp-sum">
    <div class="ckp-sumhead">Order summary</div>
    ${o.lines.map(([a,b])=>`<div class="csr"><span>${esc(a)}</span><b>${b||''}</b></div>`).join('')}
    <div class="ckp-dash"></div>
    <div class="ckp-due"><span>Due today</span><strong>${money_}</strong></div>
  </div>
  <div class="cosecure">${svg('lock','style="width:16px;height:16px;flex:none"')}<span>Your payment is safe with us. We encrypt everything and never share your card details with anyone else.</span></div>
  <div class="cosub">Pay with</div>
  <div class="row" style="gap:6px;margin:0 0 10px;font-size:12px;color:var(--mute);line-height:1.4">${svg('pin','style="width:14px;height:14px;flex:none"')}<span>Payment options for ${RDLPay.name(pw.country)}, picked from where you are.${pw.country==='ZW'?'':' Outside Zimbabwe, cards only.'}</span></div>
  <div class="ckp-methods">${methods.map(([id,l])=>`<button class="ckp-method" data-a="paym" data-v="${id}" aria-pressed="${pw.method===id}"><span class="ckp-badge">${RDLPay.logos(id).map(u=>`<img src="${u}" alt="">`).join('')||`<b>${l}</b>`}</span><span class="ckp-mn">${l}</span><span class="ckp-ms">${PAY_HINT[id]||'Pay securely online'}</span></button>`).join('')}</div>
  <div class="ckp-note">${svg('info','style="width:16px;height:16px;flex:none"')}<span>${note}</span></div>
  ${k==='card'?`<div class="ckp-brands"><span>We accept</span><span class="ckp-chipb">Visa</span><span class="ckp-chipb">Mastercard</span><span class="ckp-chipb">Zimswitch</span></div>`:''}
  ${k==='mobile'?`<input id="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="Mobile number, e.g. 0771 234 567" value="${esc(pw.phone)}" aria-label="Mobile money number" style="width:100%;height:50px;border-radius:25px;border:0;background:var(--fill);padding:0 18px;font:inherit;font-size:16px;outline:0;margin-bottom:12px">`:''}
  ${k==='card'?cardForm(pw):''}
  <button class="ckp-pay" data-a="pay">${svg('lock','data-tg style="width:17px;height:17px;flex:none"')}Pay ${money_}</button>
  <button class="ckp-cancel" data-a="close">Cancel</button>
  <div class="row" style="justify-content:center;gap:6px;margin-top:10px;font-size:12px;color:var(--mute)">${svg('lock','style="width:12px;height:12px"')}<span>Encrypted checkout · Test mode, no money is taken</span></div>`;
}
async function issueTickets(e,tier,qty){
  const out=[];
  for(let i=0;i<qty;i++){
    const id=Math.random().toString(36).slice(2,8).toUpperCase()+Date.now().toString(36).slice(-3).toUpperCase();
    const t={id,ev:e.id,tier:tier.id,adm:tier.type==='table'?4:1,ts:Date.now()};
    t.code=await RDLQR.make(t);out.push(t);
  }
  S.tix=out.concat(S.tix);store('rdl_tix2',S.tix.slice(0,60));
  return out;
}
async function startPay(){
  const pw=S.pw;if(!pw||pw.step!=='pick')return;
  const kind=RDLPay.kind(pw.method);
  if(kind==='mobile'&&!/^(\+?263|0)?7\d{8}$/.test(String(pw.phone).replace(/[\s-]/g,''))){fail('Enter a valid mobile number');return}
  if(kind==='card'){const c=pw.cf||{},num=(c.num||'').replace(/\D/g,''),m=(c.exp||'').match(/^(\d{2}) \/ (\d{2})$/),now=new Date();
    let err='';
    if((c.name||'').trim().length<2)err='Enter the name on the card.';
    else if(!luhn(num))err='That card number is not valid.';
    else if(!m||+m[1]<1||+m[1]>12)err='Enter the expiry as MM / YY.';
    else if(new Date(2000+ +m[2],+m[1],1)<=now)err='This card has expired.';
    else if(!/^\d{3,4}$/.test(c.cvc||''))err='Enter the 3-digit security code.';
    if(err){pw.cerr=err;refreshSheet();buzz([60,40,60]);return}
    pw.card={brand:cardBrand(num)==='Card'?'card':cardBrand(num),last4:num.slice(-4),name:(c.name||'').trim(),decline:num==='4000000000000002'};pw.cf=null;
    pw.step='verify';refreshSheet();setTimeout(()=>{const o=document.getElementById('otp');if(o)o.focus()},350);return}
  pw.step='wait';refreshSheet();
  const o=pw.order;
  try{await RDLPay.pay({amount:o.total,currency:COUNTRIES[o.cc].cur,method:pw.method,phone:pw.phone,country:pw.country})}catch(err){if(S.pw===pw){pw.step='pick';refreshSheet();fail('Payment did not go through. You were not charged.');notify('warn','A payment did not go through. You were not charged.',{banner:false})}return}
  if(pw.cancelled||S.pw!==pw)return;
  await finishPay(pw);
}
async function finishPay(pw){const o=pw.order;
  clearInterval(pw.timer);
  // Who paid: a card (name + last 4) or a mobile-money number.
  const payer=pw.card?(pw.card.name||'Card holder'):(pw.phone||'You');
  const payLine=pw.card?('•••• '+pw.card.last4):RDLPay.label(pw.method);
  if(o.kind==='ticket'){
    const tix=await issueTickets(o.e,o.t,o.q);if(typeof payInfo==='function'){const pi=payInfo(pw,o.t.price);tix.forEach(t=>{t.pay=pi});store('rdl_tix2',S.tix.slice(0,60))}
    closeSheet();updateNav();
    setTimeout(()=>openSheet('success',{msg:{cta:'viewticket',ctaLabel:'View tickets',receipt:{idLabel:'TICKET ID',id:tix[0].id,amountText:money(o.cc,o.t.price*o.q),whenText:rcWhen(),payer,payLine,code:tix[0].code,title:'Thank you!',sub:'Your ticket has been issued successfully'}}}),320);
  }else{
    if(o.kind!=='buy')S.cart=[];S.buy=null;closeSheet();updateNav();
    setTimeout(()=>openSheet('success',{msg:{cta:'close',ctaLabel:'Done',receipt:{idLabel:'ORDER ID',id:'RDL'+String(Date.now()).slice(-9),amountText:money(o.cc,o.total),whenText:rcWhen(),payer,payLine,code:'RDL'+String(Date.now()).slice(-9),title:'Thank you!',sub:'We will get your merch ready for pickup at the next event.'}}}),320);
  }
}

/* ---------- story comments ---------- */
/* Our own ticket checkout: while an order waits for payment the app asks the website every few seconds.
   When it is paid, each ticket code goes into My tickets (the QR code is the ticket code, checked at the door). */
let _wo=null;
async function checkOrder(o){
  try{const r=await fetch(SITE_ORIGIN+'/api/orders/'+encodeURIComponent(o.ref),{cache:'no-store'});if(!r.ok)return null;return await r.json()}catch(e){return null}
}
function addOwnTickets(o,j){
  const have=new Set(S.tix.map(t=>t.id));let n=0;
  (j.ticket_codes||[]).forEach(c=>{if(have.has(c))return;S.tix.unshift({id:c,code:c,ev:o.ev,tier:o.tier,real:true,own:true,ref:o.ref,at:Date.now()});n++});
  if(n){store('rdl_tix2',S.tix.slice(0,60))}
  return n;
}
function watchOrders(){
  if(_wo)return;
  const tick=async()=>{
    const q=load('rdl_pord',[]);if(!q.length){clearInterval(_wo);_wo=null;return}
    const keep=[];
    for(const o of q){
      const j=await checkOrder(o);
      if(!j){if(Date.now()-o.at<86400000)keep.push(o);continue}
      if(['paid','sent','delivered'].includes(j.status)){
        const n=addOwnTickets(o,j);
        if(S.tw&&S.tw.ref===o.ref){S.tw=null}
        if(S.screen==='tickets')rerender();if(typeof updateNav==='function')updateNav();
        if(n){const b=load('rdl_buyer',{}),tid=(j.ticket_codes&&j.ticket_codes[0])||o.ref;S.tview='mine';closeSheet(true);setTimeout(()=>openSheet('success',{msg:{cta:'gomine',ctaLabel:'See my tickets',receipt:{idLabel:'TICKET ID',id:tid,amountText:j.total_cents?money('ZW',j.total_cents/100):'',whenText:rcWhen(),payer:b.name||'You',payLine:j.pay_method?RDLPay.label(j.pay_method):(b.phone||''),code:tid,title:'Thank you!',sub:n+' ticket'+(n===1?'':'s')+' added to My tickets. Show the QR code at the door.'}}}),200)}
      }else if(j.status==='pending'){
        if(Date.now()-o.at<86400000)keep.push(o);
        if(S.tw&&S.tw.ref===o.ref){S.tw.status='pending';S.tw.auth_code=j.auth_code;if(S.sheet&&S.sheet.type==='tixwait')refreshSheet()}
      }else if(S.tw&&S.tw.ref===o.ref){S.tw.status=j.status;S.tw.error=j.error;if(S.sheet&&S.sheet.type==='tixwait')refreshSheet()}
    }
    store('rdl_pord',keep);
  };
  _wo=setInterval(tick,4000);tick();
}
setTimeout(()=>{if(load('rdl_pord',[]).length)watchOrders()},1500);
function pmKeep(){const d=S.pm;if(!d)return;const g=id=>{const x=document.getElementById(id);return x?x.value:null};[['pmname','name'],['pmphone','phone'],['pmemail','email'],['pmcity','city'],['pmaddr','address']].forEach(([i,k])=>{const v=g(i);if(v!=null)d[k]=v})}
function pdKeep(){const d=S.pd;if(!d)return;const g=id=>{const x=document.getElementById(id);return x?x.value:null};const n=g('pdname'),p=g('pdphone'),m=g('pdemail');if(n!=null)d.name=n;if(p!=null)d.phone=p;if(m!=null)d.email=m}
function scmPaint(){if(!sv)return;const w=sv.w,list=S.scm['s'+sv.u]||[],n=w.querySelector('.scmb i');if(n)n.textContent=list.length||'';
  const l=w.querySelector('.scml');if(l)l.innerHTML=list.length?list.map(c=>`<div class="scmr">${avatar(32,false)}<div><b>${esc(c[0])}</b><small>${ago(c[2])}</small><div>${esc(c[1])}</div></div></div>`).join(''):'<div class="scmempty">No comments yet. Start the conversation.</div>';
  if(l)l.scrollTop=l.scrollHeight}
function scmShow(on){if(!sv)return;const p=sv.w.querySelector('.scmts');p.hidden=!on;sv.w.classList.toggle('cmopen',on);if(on){sv.pause();scmPaint()}else sv.resume()}
/* ---------- story viewer (Instagram style) ---------- */
let sv=null;
const storyFrames=u=>u===0&&S.myStories.length?S.myStories:STORY_FR[u]||[STORIES[u][2]];
function openStory(u){
  if(sv)return;
  const L=$('#layer'),w=document.createElement('div');w.className='story';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-label','Story');
  w.innerHTML=`<div class="sbg" style="position:absolute;inset:0"></div><div class="sgrad"></div><div class="sgrad2"></div><div class="sbars"></div>
  <div class="shead"></div><div class="scap" style="position:absolute;left:20px;right:20px;bottom:96px;z-index:3;font-size:22px;font-weight:800;letter-spacing:-.02em;line-height:1.15;pointer-events:none"></div><div class="sgest"></div>
  <div class="scmts" hidden role="region" aria-label="Comments"><div class="scmh"><b>Comments</b><button data-a="scmclose" aria-label="Close comments">${svg('x','style="width:20px;height:20px"')}</button></div><div class="scml"></div></div>
  <div class="sreply"><input id="srep" type="text" placeholder="Add a comment..." autocomplete="off" enterkeyhint="send" maxlength="300" aria-label="Comment on this story"><button data-a="storyheart" aria-label="Like story" id="sheart"></button><button data-a="scmopen" class="scmb" aria-label="Comments">${svg('chat','style="width:24px;height:24px"')}<i></i></button></div>`;
  sv={w,u,f:0,anim:null,
    pause(){this.anim&&this.anim.pause()},resume(){this.anim&&this.anim.play()},
    next(){const n=storyFrames(this.u).length;if(this.f+1<n)this.show(this.u,this.f+1);else if(this.u+1<STORIES.length)this.show(this.u+1,0);else closeStory()},
    prev(){if(this.f>0)this.show(this.u,this.f-1);else if(this.u>0)this.show(this.u-1,0);else this.show(0,0)},
    show(u,f){
      this.u=u;this.f=f;S.seen[u]=true;store('rdl_seen',S.seen);setTimeout(scmPaint,0);
      const fr=storyFrames(u),[nm,g]=STORIES[u],w=this.w;
      const F=fr[f];
      $('.sbg',w).innerHTML=F&&typeof F==='object'&&F.type==='text'?`<div style="position:absolute;inset:0;background:${F.bg};display:flex;align-items:center;justify-content:center;padding:32px;text-align:center"><b style="font-size:32px;line-height:1.15;color:#fff;letter-spacing:-.02em">${esc(F.body||'')}</b></div>`
        :F&&typeof F==='object'?`<div class="ph" style="background:${g}"></div>${F.type==='video'?`<video src="${F.url}" autoplay muted loop playsinline style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:${F.css||'none'}"></video>`:`<img src="${F.url}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:${F.css||'none'}">`}`:bg(g,F,900);
      $('.sbars',w).innerHTML=fr.map((_,j)=>`<i><b style="${j<f?'width:100%':''}"></b></i>`).join('');
      $('.shead',w).innerHTML=`<div class="row" style="gap:10px"><span class="sav"><i>${bg(g,u===0&&S.myStories.length?S.myStories[0].url:STORIES[u][2],120)}</i></span><b style="font-size:14px">${u===0?'Your story':nm}</b><span style="font-size:13px;opacity:.7">${STORY_AGO[u]}</span></div><button data-a="storyclose" aria-label="Close story" style="width:44px;height:44px;display:flex;align-items:center;justify-content:center;color:#fff">${svg('x')}</button>`;
      $('.scap',w).textContent=F&&typeof F==='object'?(F.text||''):(f===0?(STORY_TXT[u]||''):'');
      {const old=w.querySelector('.slink');if(old)old.remove();const se=F&&F.ev?EVENTS.find(e=>e.id===F.ev):null;
       if(se){const b=document.createElement('button');b.className='slink';b.dataset.a='evinfo';b.dataset.v=se.id;b.innerHTML=svg('ticket','style="width:18px;height:18px"')+'Get tickets · '+esc(se.name);w.appendChild(b)}
       {const om=w.querySelector('.smus');if(om)om.remove();if(F&&F.track){const b=document.createElement('button');b.className='smus';b.dataset.a='smusic';b.innerHTML=svg('music','style="width:16px;height:16px"')+esc(F.track.title)+' · '+esc(F.track.artist);w.appendChild(b)}}
       if(F&&F.close){const hb=w.querySelector('.shead b');if(hb)hb.insertAdjacentHTML('afterend','<span class="scf">Close friends</span>')}}
      this.heart();
      const b=$('.sbars i:nth-child('+(f+1)+') b',w);
      if(this.anim){this.anim.onfinish=null;this.anim.cancel()}
      this.anim=b.animate([{width:'0%'},{width:'100%'}],{duration:5000,easing:'linear',fill:'forwards'});
      const me=this;this.anim.onfinish=()=>{if(sv===me)me.next()};
      if(document.activeElement&&document.activeElement.id==='srep')this.anim.pause();
    },
    heart(){const on=!!S.sliked[this.u];$('#sheart',this.w).innerHTML=svg('heart',`style="width:26px;height:26px;fill:${on?'#ff3b5c':'none'};color:${on?'#ff3b5c':'#fff'}"`)}
  };
  L.appendChild(w);sv.show(u,0);
  const inp=$('#srep',w);
  inp.addEventListener('focus',()=>sv&&sv.pause());inp.addEventListener('blur',()=>sv&&sv.resume());
  inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.stopPropagation();A.storysend()}});
  const g=$('.sgest',w);let x0=0,y0=0,dy=0,moved=false,held=false,hold=null,pid=null;
  g.addEventListener('pointerdown',e=>{pid=e.pointerId;try{g.setPointerCapture(pid)}catch(_){}x0=e.clientX;y0=e.clientY;dy=0;moved=false;held=false;clearTimeout(hold);hold=setTimeout(()=>{held=true;sv&&sv.pause()},200)});
  g.addEventListener('pointermove',e=>{if(e.pointerId!==pid)return;const dx=e.clientX-x0;dy=e.clientY-y0;if(Math.abs(dx)>10||Math.abs(dy)>10)moved=true;
    if(dy>8&&dy>Math.abs(dx)){clearTimeout(hold);sv&&sv.pause();w.style.transform=`translateY(${dy}px) scale(${1-Math.min(dy,400)/2200})`;w.style.borderRadius=Math.min(dy/5,30)+'px'}});
  const end=(e,cancel)=>{
    if(e.pointerId!==pid)return;pid=null;clearTimeout(hold);
    if(!cancel&&dy>110){closeStory(true);return}
    if(dy>0){w.style.transition='transform .28s cubic-bezier(.2,.9,.3,1.2),border-radius .28s';w.style.transform='';w.style.borderRadius='';setTimeout(()=>{w.style.transition=''},300)}
    if(held||moved||cancel){sv&&sv.resume();return}
    const r=w.getBoundingClientRect();(e.clientX-r.left<r.width*.33)?sv.prev():sv.next();
  };
  g.addEventListener('pointerup',e=>end(e,false));g.addEventListener('pointercancel',e=>end(e,true));
  if(!REDUCED)w.animate([{opacity:0,transform:'scale(.92)'},{opacity:1,transform:'scale(1)'}],{duration:320,easing:SP});
}
function nextStory(){sv&&sv.next()}
function closeStory(swiped){
  const w=sv&&sv.w;if(!w)return;
  const me=sv;sv=null;if(me.anim){me.anim.onfinish=null;me.anim.cancel()}
  const done=()=>{w.remove();if(S.screen==='feed')rerender()};
  if(REDUCED){done();return}
  w.animate(swiped?[{transform:w.style.transform||'none',opacity:1},{transform:'translateY(100%)',opacity:0}]:[{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.92)'}],{duration:240,easing:SP,fill:'both'}).onfinish=done;
}

/* ---------- gate scanner ---------- */
let scan=null;
function evLabel(info){const e=EVENTS.find(x=>x.id===info.ev);const t=e&&e.tiers.find(x=>x.id===info.tier);return{e,t}}
function openScanner(){
  const L=$('#layer'),w=document.createElement('div');w.className='scanner';
  w.innerHTML=`<video id="scv" playsinline muted></video><canvas id="scc" hidden></canvas><div class="corners"></div>
  <div class="row between" style="position:absolute;left:16px;right:16px;top:max(18px,env(safe-area-inset-top))"><button data-a="scanclose" class="circ" aria-label="Close scanner" style="background:rgba(255,255,255,.9)">${svg('x')}</button><b style="font-size:17px">Gate scanner</b><span style="width:44px"></span></div>
  <div style="position:absolute;left:14px;right:14px;bottom:18px;display:grid;gap:10px"><div id="scres" aria-live="polite"><div class="res" style="background:rgba(255,255,255,.15)">Point the camera at a ticket QR code</div></div>
  <div class="row" style="gap:8px"><input id="scman" placeholder="Or paste a ticket code" aria-label="Ticket code" style="flex:1;height:46px;border-radius:23px;border:0;padding:0 16px;font:inherit;font-size:16px;outline:0"><button class="btn" data-a="scanman" style="width:auto;height:46px;padding:0 18px;font-size:15px">Check</button></div>
  ${S.tix.length?'<button class="btn" data-a="scanself" style="background:rgba(255,255,255,.18);height:46px;font-size:14px">Test with my latest ticket</button>':''}</div>`;
  L.appendChild(w);
  if(!REDUCED)w.animate([{opacity:0,transform:'translateY(40px)'},{opacity:1,transform:'none'}],{duration:420,easing:SP});
  scan={w,stream:null,raf:0,last:'',lastAt:0};
  startCamera();
}
async function startCamera(){
  const v=$('#scv',scan.w);
  try{
    const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
    if(!scan)return stream.getTracks().forEach(t=>t.stop());
    scan.stream=stream;v.srcObject=stream;await v.play();
    const c=$('#scc',scan.w),ctx=c.getContext('2d',{willReadFrequently:true});
    const tick=()=>{
      if(!scan)return;
      if(v.videoWidth){
        const s=Math.min(1,480/v.videoWidth);c.width=v.videoWidth*s;c.height=v.videoHeight*s;
        ctx.drawImage(v,0,0,c.width,c.height);
        const d=ctx.getImageData(0,0,c.width,c.height),r=jsQR(d.data,d.width,d.height,{inversionAttempts:'dontInvert'});
        if(r&&r.data&&(r.data!==scan.last||Date.now()-scan.lastAt>3000)){scan.last=r.data;scan.lastAt=Date.now();checkCode(r.data)}
      }
      scan.raf=setTimeout(()=>requestAnimationFrame(tick),110);
    };
    tick();
  }catch(e){showScan('invalid','Camera not available','Allow camera access, or paste a code below.')}
}
async function checkCode(text){
  const r=await RDLQR.verify(text);
  if(r.status==='invalid'){showScan('invalid','Invalid ticket',r.why);try{navigator.vibrate&&navigator.vibrate([80,60,80])}catch(e){}return}
  const {e,t}=evLabel(r.info),desc=(e?e.name:'Event')+' · '+(t?t.name:r.info.tier)+(r.info.adm>1?' · admits '+r.info.adm:'');
  if(r.status==='used'){showScan('used','Already scanned',desc+' · used at '+new Date(r.at).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}));try{navigator.vibrate&&navigator.vibrate([80,60,80])}catch(e){}return}
  RDLQR.markUsed(r.info.id);showScan('valid','Valid ticket',desc);try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}
  if(S.screen==='tickets')rerender();
}
function showScan(cls,title,sub){const n=$('#scres',scan&&scan.w);if(n){n.innerHTML=`<div class="res ${cls} fadein"><div style="font-size:20px">${title}</div><div style="font-weight:500;font-size:14px;margin-top:3px;opacity:.95">${esc(sub)}</div></div>`}}
function closeScanner(){
  if(!scan)return;const s=scan;scan=null;clearTimeout(s.raf);
  if(s.stream)s.stream.getTracks().forEach(t=>t.stop());
  if(REDUCED){s.w.remove();return}
  s.w.animate([{opacity:1},{opacity:0,transform:'translateY(30px)'}],{duration:260,easing:SP,fill:'both'}).onfinish=()=>s.w.remove();
}

/* ---------- directions to the event ---------- */
let dr=null;
const gmapsDir=e=>`https://www.google.com/maps/dir/?api=1&destination=${e.lat},${e.lng}`;
const fmtDist=m=>m>=1000?(m/1000).toFixed(m>=10000?0:1)+' km':Math.max(10,Math.round(m/10)*10)+' m';
function stepText(s){
  const nm=s.name?' onto '+s.name:'',on=s.name?' on '+s.name:'',mod=s.m||'';
  switch(s.t){
    case 'depart':return 'Head'+(mod?' '+(/left|right/.test(mod)?mod:mod):'')+on;
    case 'arrive':return 'Arrive at your destination';
    case 'turn':case 'end of road':return mod==='uturn'?'Make a U-turn'+on:'Turn '+(mod||'ahead')+nm;
    case 'new name':return 'Continue'+nm;
    case 'continue':return 'Continue '+(mod||'straight')+on;
    case 'merge':return 'Merge'+(mod?' '+mod:'')+nm;
    case 'on ramp':return 'Take the ramp'+nm;
    case 'off ramp':return 'Take the exit'+nm;
    case 'fork':return 'Keep '+(mod||'ahead')+nm;
    case 'roundabout':case 'rotary':case 'roundabout turn':return 'At the roundabout, continue'+nm;
    default:return 'Continue'+nm;
  }
}
async function openDirections(){
  if(dr)return;
  const e=ev(),L=$('#layer'),w=document.createElement('div');w.className='dirview';
  w.innerHTML=`<div id="drmap" style="position:absolute;inset:0"></div><div class="mapfb" id="drfb">Loading map…</div>
  <div class="row between" style="position:absolute;left:14px;right:14px;top:max(18px,env(safe-area-inset-top));z-index:2"><button class="circ" data-a="dirclose" aria-label="Close directions">${svg('x')}</button><span class="maplogo">${logo(30)}</span><div class="row" style="gap:8px"><button class="circ" data-a="shareloc" aria-label="Share event location">${svg('share')}</button><button class="circ" data-a="dircenter" aria-label="Show whole route">${svg('nav')}</button></div></div>
  <div class="dirpanel"><div class="row between" style="align-items:flex-start;gap:12px"><div style="min-width:0"><div class="mute" style="font-size:12px;font-weight:700">DIRECTIONS TO</div><div class="title" style="font-size:19px;line-height:1.1;margin-top:2px">${esc(e.name)}</div><div class="mute" style="font-size:13px;margin-top:2px">${e.venue}, ${e.city}</div></div><div style="text-align:right;flex:none"><div class="title" style="font-size:30px;line-height:1" id="dr-eta">--</div><div class="mute" style="font-size:12px;font-weight:700" id="dr-unit">min</div></div></div>
  <div class="row between" style="margin-top:10px;font-size:13px;font-weight:600"><span id="dr-dist">Finding your location…</span><span class="mute" id="dr-arr"></span></div>
  <div class="row" style="gap:8px;margin-top:12px"><a class="btn" href="${gmapsDir(e)}" target="_blank" rel="noopener noreferrer" style="flex:1;height:48px;font-size:14px">${svg('ext','style="width:16px;height:16px"')}Open in Google Maps</a></div>
  <div class="dsteps" id="dr-steps" style="display:none;max-height:32vh"></div></div>`;
  L.appendChild(w);document.body.classList.add('mapview');dr={w,e,map:null,coords:null,pos:null,me:null};
  if(!REDUCED)w.animate([{opacity:0,transform:'translateY(40px)'},{opacity:1,transform:'none'}],{duration:380,easing:SP});
  try{await RDLMap.load()}catch(err){$('#drfb',w).textContent='Map unavailable offline';return}
  if(!dr||dr.w!==w)return;
  const map=RDLMap.create($('#drmap',w),{center:[e.lng,e.lat],zoom:14,interactive:true});
  dr.map=map;RDLMap.whenReady(map,()=>{const f=$('#drfb',w);if(f)f.remove()});
  new maplibregl.Marker({element:RDLMap.pinEl(e.g,'',e.img?phUrl(e.img,160):''),anchor:'bottom'}).setLngLat([e.lng,e.lat]).addTo(map);
  dirRoute();
}
async function dirRoute(){
  const d=dr;if(!d)return;const {w,e,map}=d;
  $('#dr-dist',w).textContent='Finding your location…';
  const pos=await new Promise(res=>{if(!navigator.geolocation){res(null);return}navigator.geolocation.getCurrentPosition(p=>res([p.coords.longitude,p.coords.latitude]),()=>res(null),{enableHighAccuracy:true,timeout:9000,maximumAge:30000})});
  if(dr!==d)return;
  const box=$('#dr-steps',w);
  if(!pos){
    $('#dr-dist',w).textContent='Location is off';
    box.style.display='block';box.innerHTML=`<div style="padding:14px 4px;font-size:14px;line-height:1.4">Allow location access to see the route from where you are. You can also open the route in Google Maps.<button class="btn sec" data-a="dirretry" style="margin-top:12px;height:44px;font-size:14px;background:var(--fill)">${svg('refresh','data-tg style="width:17px;height:17px;flex:none"')}Try again</button></div>`;return;
  }
  d.pos=pos;box.style.display='none';
  const r=await RDLMap.fetchRoute(pos,[e.lng,e.lat]);if(dr!==d)return;
  d.coords=r.coords;RDLMap.setRoute(map,r.coords);
  if(d.me)d.me.remove();d.me=new maplibregl.Marker({element:RDLMap.meEl(),anchor:'center'}).setLngLat(pos).addTo(map);
  const mins=Math.max(1,Math.round(r.dur/60));
  if(r.fallback){$('#dr-eta',w).textContent=fmtDist(r.dist).split(' ')[0];$('#dr-unit',w).textContent=fmtDist(r.dist).split(' ')[1]+' away';$('#dr-dist',w).textContent='Road route unavailable';$('#dr-arr',w).textContent='Straight line shown'}
  else{
    $('#dr-eta',w).textContent=mins>=60?Math.floor(mins/60)+'h '+(mins%60)+'m':mins;$('#dr-unit',w).textContent=mins>=60?'drive':(mins===1?'min':'mins');
    $('#dr-dist',w).textContent=fmtDist(r.dist)+' by road';
    $('#dr-arr',w).textContent='Arrive '+new Date(Date.now()+r.dur*1000).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
  }
  dirFit();
}
function dirFit(){
  const d=dr;if(!d||!d.map||!d.coords)return;
  const ph=$('.dirpanel',d.w).offsetHeight;
  RDLMap.fit(d.map,d.coords,{top:90,bottom:ph+40,left:50,right:50});
}
function closeDirections(){
  if(!dr)return;const d=dr;dr=null;document.body.classList.remove('mapview');
  const done=()=>{try{d.map&&d.map.remove()}catch(e){}d.w.remove()};
  if(REDUCED){done();return}
  d.w.animate([{opacity:1},{opacity:0,transform:'translateY(30px)'}],{duration:240,easing:SP,fill:'both'}).onfinish=done;
}

/* ---------- live tracking view ---------- */
let tk=null;
async function openTrack(mode){
  const e=ev(),L=$('#layer'),w=document.createElement('div');w.className='trackview';
  w.innerHTML=`<div id="tkmap" style="position:absolute;inset:0"></div><div class="mapfb" id="tkfb">Loading map…</div>
  <div class="row between" style="position:absolute;left:14px;right:14px;top:max(18px,env(safe-area-inset-top));z-index:2"><button class="circ" data-a="trackclose" aria-label="Close live map">${svg('x')}</button><span class="maplogo">${logo(30)}</span><div class="row" style="gap:8px"><button class="circ" data-a="shareloc" aria-label="Share event location">${svg('share')}</button><button class="circ" data-a="trackcenter" aria-label="Recenter">${svg('nav')}</button></div></div>
  <div class="tkpanel"><div class="row between"><div><div class="mute" style="font-size:12px;font-weight:700">HEADING TO</div><div class="title" style="font-size:19px;line-height:1.1;margin-top:2px">${esc(e.name)}</div><div class="mute" style="font-size:13px">${e.venue}, ${e.city}</div></div><div style="text-align:right"><div class="title" style="font-size:32px;line-height:1" id="tk-eta">--</div><div class="mute" style="font-size:12px;font-weight:700" id="tk-unit">min</div></div></div>
  <div style="height:5px;border-radius:3px;background:var(--fill);margin:14px 0 10px;overflow:hidden"><b id="tk-bar" style="display:block;height:100%;width:0;background:#0A0A0F;border-radius:3px;transition:width .5s linear"></b></div>
  <div class="row between" style="font-size:13px;font-weight:600"><span id="tk-dist">Finding route…</span><span class="mute" id="tk-arr"></span></div></div>`;
  L.appendChild(w);document.body.classList.add('mapview');tk={w,ctrl:null,map:null};
  if(!REDUCED)w.animate([{opacity:0,transform:'translateY(40px)'},{opacity:1,transform:'none'}],{duration:420,easing:SP});
  try{await RDLMap.load()}catch(err){$('#tkfb',w).textContent='Map unavailable offline';return}
  if(!tk||tk.w!==w)return;
  const map=RDLMap.create($('#tkmap',w),{center:[e.lng,e.lat],zoom:14});
  tk.map=map;RDLMap.whenReady(map,()=>{const f=$('#tkfb',w);if(f)f.remove()});
  const km=m=>m>=1000?(m/1000).toFixed(1)+' km':Math.round(m/10)*10+' m';
  tk.ctrl=RDLMap.track(map,[e.lng,e.lat],{mode,g:e.g,img:e.img?phUrl(e.img,160):'',
    onUpdate:u=>{
      const eta=$('#tk-eta',w);if(!eta)return;
      if(u.far){eta.textContent=Math.round(u.remaining/1000).toLocaleString('en-GB');$('#tk-unit',w).textContent='km away';$('#tk-dist',w).textContent='You are far from this venue';$('#tk-arr',w).textContent='Try the demo trip';return}
      const mins=Math.max(1,Math.round((u.eta||0)/60));eta.textContent=mins;$('#tk-unit',w).textContent=mins===1?'min':'mins';
      $('#tk-dist',w).textContent=km(u.remaining)+' to go';
      const arr=new Date(Date.now()+(u.eta||0)*1000);$('#tk-arr',w).textContent='Arrive '+arr.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
      $('#tk-bar',w).style.width=Math.round(u.f*100)+'%';
    },
    onEnd:()=>{const eta=$('#tk-eta',w);if(eta){eta.innerHTML=svg('check','style="width:34px;height:34px"');$('#tk-unit',w).textContent='Arrived';$('#tk-dist',w).textContent='You have arrived';$('#tk-arr',w).textContent=''}try{navigator.vibrate&&navigator.vibrate(120)}catch(e){}},
    onError:m=>{fail(m);const d=$('#tk-dist',w);if(d)d.textContent=m}
  });
}
function closeTrack(){
  if(!tk)return;const t=tk;tk=null;document.body.classList.remove('mapview');
  try{t.ctrl&&t.ctrl.stop()}catch(e){}
  const done=()=>{try{t.map&&t.map.remove()}catch(e){}t.w.remove()};
  if(REDUCED){done();return}
  t.w.animate([{opacity:1},{opacity:0,transform:'translateY(30px)'}],{duration:260,easing:SP,fill:'both'}).onfinish=done;
}

/* ---------- music player bar ---------- */
function renderPlayer(){
  const M=RDLMusic,t=M.tracks[M.cur];
  // On the map the mini bar rides inside the bottom dock (directly above the event list) so it no
  // longer splits the tab bar from the dock. Everywhere else it floats as its own pill.
  const onMap=S.screen==='map',slot=onMap?document.getElementById('mplayer'):null,el=slot||$('#player');
  const other=slot?$('#player'):document.getElementById('mplayer');if(other)other.innerHTML='';
  document.getElementById('app').classList.toggle('hasmini',!!t);
  if(!el)return;
  if(!t){el.innerHTML='';return}
  const pc=Math.min(100,(M.time/(M.dur||30))*100);
  patch(el,`<div class="mini am ${M.playing?'':'paused'}" data-a="player" role="button" tabindex="0" aria-label="Open player"><span class="amdisc"><img src="${esc(RDLSec.safeUrl(t.art,RDLSec.MEDIA_HOSTS))}" alt=""></span><div class="amtx"><div class="mt">${esc(t.title)}</div><div class="ma">${esc(t.artist)}</div></div><button data-a="ptoggle" class="amb" aria-label="${M.playing?'Pause':'Play'}">${svg(M.playing?'pause':'play','style="width:22px;height:22px"')}</button><button data-a="pnext" class="amb" aria-label="Next song">${svg('next','style="width:22px;height:22px"')}</button><button data-a="pstop" class="amb x" aria-label="Close player">${svg('x','style="width:18px;height:18px;stroke-width:2.6"')}</button><i class="pg"><b class="pg-fill" style="width:${pc}%"></b></i></div>`);
}
async function obPlay(){const M=RDLMusic;
  if(M.cur>=0&&M.tracks[M.cur]&&M.tracks[M.cur].url){M.toggle();return}
  const ti=document.querySelector('.obti');if(ti)ti.textContent='Loading songs...';
  await M.load();let i=M.tracks.findIndex(t=>t.url&&t.genre==='rnb');if(i<0)i=M.tracks.findIndex(t=>t.url);
  if(i<0){if(ti)ti.textContent='Songs could not load';toast('Could not load songs. Check your connection.');return}
  M.play(i)}
function obPaint(){const b=document.querySelector('.obpl');if(!b)return;const M=RDLMusic,t=M.tracks[M.cur];if(!t)return;
  b.querySelector('.obti').textContent=t.title;b.querySelector('.obsu').textContent=t.artist+(M.playing?' · playing':' · paused');
  if(t.art){const ar=b.querySelector('.obart');if(!ar.querySelector('img.real'))ar.innerHTML=`<img class="real" src="${esc(RDLSec.safeUrl(t.art,RDLSec.MEDIA_HOSTS))}" alt="" style="width:100%;height:100%;object-fit:cover">`;else ar.querySelector('img.real').src=t.art}
  b.querySelector('.obic').innerHTML=M.playing?'<svg class="ic" viewBox="0 0 24 24" style="width:16px;height:16px"><path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>':svg('play','style="width:16px;height:16px"');
  b.setAttribute('aria-label',(M.playing?'Pause ':'Play ')+t.title)}
RDLMusic.onchange=()=>{obPaint();renderPlayer();if(S.screen==='feed')rerender();if(S.sheet&&S.sheet.type==='player')refreshSheet()};
RDLMusic.ontick=(t,d)=>{
  document.querySelectorAll('.pg-fill').forEach(el=>{el.style.width=Math.min(100,t/d*100)+'%'});
  const n=$('#ptime');if(n)n.textContent=mmss(t);const r=$('#prem');if(r)r.textContent='-'+mmss(Math.max(0,d-t));
  const sk=$('#pseek');if(sk&&!window.__seeking){sk.value=Math.round(Math.min(1,t/d)*1000);sk.style.setProperty('--v',Math.min(100,t/d*100)+'%')}
};

/* coverflow swipe */
(()=>{let x0=null;
document.addEventListener('pointerdown',e=>{x0=e.target.closest('#cfw')?e.clientX:null},true);
document.addEventListener('pointerup',e=>{if(x0===null)return;const dx=e.clientX-x0;x0=null;if(Math.abs(dx)>40){window.__cfSwipe=Date.now();dx<0?RDLMusic.next():RDLMusic.prev()}},true);
})();
/* ---------- actions ---------- */
const A={
  noop:()=>{},
  tab:v=>tab(v),
  paydirect:v=>{const e=EVENTS.find(x=>x.id===+v);if(!e)return;const sv0=load('rdl_buyer',{});
    S.pd={ev:e.id,tier:(e.tiers.find(t=>!t.unknown&&t.left>0)||{}).id,qty:1,method:'ecocash',name:sv0.name||'',phone:sv0.phone||'',email:sv0.email||''};closeSheet(true);openSheet('paydirect',{id:e.id})},
  pdtier:v=>{S.pd.tier=v;refreshSheet()},
  pdqty:v=>{pdKeep();S.pd.qty=Math.max(1,Math.min(10,(S.pd.qty||1)+(+v)));refreshSheet()},
  pdmethod:v=>{pdKeep();S.pd.method=v;refreshSheet()},
  pdgo:async()=>{const d=S.pd;if(!d||d.busy)return;pdKeep();d.err='';
    const ph=String(d.phone||'').replace(/[\s()-]/g,'');
    if(d.name.trim().length<2)d.err='Add your full name.';
    else if(!/^(\+?263|0)7\d{8}$/.test(ph)&&!/^\+\d{8,15}$/.test(ph))d.err='Add a valid mobile number.';
    else if(!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(d.email))d.err='Add a valid email so we can send your ticket.';
    if(d.err){refreshSheet();return}
    store('rdl_buyer',{name:d.name.trim(),phone:ph,email:d.email.trim()});
    d.busy=true;refreshSheet();
    const e=EVENTS.find(x=>x.id===d.ev),t=e&&e.tiers.find(x=>x.id===d.tier);
    try{
      const c=new AbortController(),tm=setTimeout(()=>c.abort(),15000);
      const r=await fetch(SITE_ORIGIN+'/api/tickets/checkout',{method:'POST',signal:c.signal,headers:{'Content-Type':'application/json'},
        body:JSON.stringify({event_id:d.ev,tier:t?(t.raw||t.name):'',qty:d.qty||1,method:d.method,name:d.name.trim(),phone:ph,email:d.email.trim(),source:'app'})});
      clearTimeout(tm);
      const j=await r.json().catch(()=>({}));
      if(r.ok&&j.ref){d.busy=false;S.tw={ref:j.ref,ev:d.ev,tier:d.tier,qty:d.qty||1,status:j.status,total:j.total_cents,method:j.pay_method,auth_code:j.auth_code,manual:j.manual,title:e?e.name:'',error:j.error};
        const q=load('rdl_pord',[]);q.push({ref:j.ref,ev:d.ev,tier:d.tier,at:Date.now()});store('rdl_pord',q.slice(-20));
        closeSheet();setTimeout(()=>{openSheet('tixwait',{});watchOrders();setTimeout(()=>{if(typeof maybeAskNotif==='function')maybeAskNotif()},2500)},260);return}
      if(r.ok&&j.redirect_url&&/^https:\/\//.test(j.redirect_url)){d.busy=false;closeSheet();openSiteWindow(j.redirect_url,'Secure payment');return}
      if(r.ok&&j.message){d.busy=false;closeSheet();setTimeout(()=>openSheet('success',{msg:{title:'Check your phone',body:j.message,cta:'close',ctaLabel:'Done'}}),250);return}
      d.err=r.status===404||r.status===503?'Direct payment is not switched on yet.':(j.error||'Payment could not start. Please try again.');
    }catch(err){d.err='Could not reach the checkout. Check your connection and try again.'}
    d.busy=false;refreshSheet()},
  evinfo:v=>{const e=EVENTS.find(x=>x.id===+v);if(!e)return;S.ev=e.id;S.tier=(e.tiers.find(t=>t.type==='ga')||e.tiers[0]).id;S.qty=1;openSheet('evinfo',{id:e.id})},
  evtier:v=>{S.tier=v;S.qty=1;refreshSheet()},
  evqty:v=>{const e=ev(),t=tierOf(e,S.tier);S.qty=Math.max(1,Math.min(8,t.left,S.qty+ +v));refreshSheet()},
  evdir:v=>{S.ev=+v;closeSheet();setTimeout(()=>openDirections(),260)},
  evfull:v=>{closeSheet();setTimeout(()=>A.event(v),200)},
  mgo:v=>{const e=EVENTS.find(x=>x.id===+v);if(!e)return;S.ev=e.id;S.tier=(e.tiers.find(t=>t.type==='ga')||e.tiers[0]).id;S.qty=1;A.buy()},
  mpick:v=>{const e=EVENTS.find(x=>x.id===+v);if(!e)return;S.exsel=e.id;S.msh='min';rerender();const m=$('#exmap')&&$('#exmap')._map;if(m&&m.easeTo)m.easeTo({center:[e.lng,e.lat],duration:500})},
  mclear:()=>{S.exsel=null;rerender()},
  mtoggle:()=>{if(Date.now()-(window._mdrag||0)<450)return;S.msh=S.msh==='max'?'min':'max';rerender()},
  mchip:v=>{S.mchip=v;S.exsel=null;S.msh='max';rerender()},
  mdir:v=>{S.ev=+v;openDirections()},
locateme:()=>{const m=$('#exmap')&&$('#exmap')._map;if(m&&m.easeTo)locateMe(m,false)},
  gotickets:()=>{S.tview='buy';tab('tickets')},
  gomine:()=>{S.tview='mine';closeSheet(true);if(S.screen==='tickets')rerender();else tab('tickets')},
  event:v=>{S.ev=+v;const e=ev();S.tier=(e.tiers.find(t=>t.type==='ga')||e.tiers[0]).id;S.qty=1;if(S.screen==='event')rerender();else push('event')},
  offer:v=>{S.ev=+v;const e=ev();const pick=e.tiers.find(t=>typeMatch(t,S.ttype)&&S.ttype!=='all')||e.tiers.find(t=>t.type==='ga')||e.tiers[0];S.tier=pick.id;S.qty=1;push('event')},
  back:()=>back(),
  genre:v=>{S.genre=v;rerender();refreshSheet()},
  free:()=>{S.free=!S.free;rerender();refreshSheet()},
  exview:v=>{S.exview=v;S.exsel=null;rerender()},
  tcountry:v=>{S.tcountry=v;S.exsel=null;rerender()},
  ttype:v=>{S.ttype=v;rerender()},
  tview:v=>{S.tview=v;rerender();const s=curEl;if(s)s.scrollTop=0},
  tier:v=>{S.tier=v;S.qty=1;rerender()},
  qty:v=>{const e=ev(),t=tierOf(e,S.tier);S.qty=Math.max(1,Math.min(8,t.left,S.qty+ +v));rerender();bump('#qtyn')},
  buy:async()=>{
    const e=ev();
    if(e.ticketUrl){openSiteWindow(e.ticketUrl,'Tickets');return}
    /* Tickets are only sold through the real ticket system. No ticket link yet means no sales yet. */
    toast('Tickets for this event are not on sale yet. We will let you know when they are.');
  },
  paym:v=>{if(S.pw){S.pw.method=v;refreshSheet()}},
    pay:()=>startPay(),
    otpgo:async()=>{const pw=S.pw;if(!pw||pw.step!=='verify')return;const v=(document.getElementById('otp')||{}).value||'';
      if(v!=='123456'){pw.otpErr=v.length<6?'Enter the 6-digit code.':'That code is not right. Try again.';refreshSheet();buzz([60,40,60]);return}
      pw.otpErr='';pw.step='auth';refreshSheet();await new Promise(r=>setTimeout(r,2200));if(pw.cancelled||S.pw!==pw)return;
      if(pw.card.decline){pw.step='pick';pw.cerr='Your card was declined. Try another card. You were not charged.';refreshSheet();fail('Card declined');return}
      pw.step='pick';await finishPay(pw)},
  fview:v=>{if(v==='reels'){const again=S.fview==='reels';freshReels();if(again){const r=$('#reels');if(r)r.scrollTop=0;rerender();ok('New reels for you');return}}S.fview=v;rerender();const s=curEl;if(s)s.scrollTop=0},
  like:v=>{S.likes[v]=!S.likes[v];rerender()},
  comments:v=>{S.cmt=v;if(!S.comments[v])S.comments[v]=SAMPLE_COMMENTS.slice();openSheet('comments')},
  send:()=>{const i=$('#cin'),v=i&&i.value.trim();if(!v)return;S.comments[S.cmt].push(['You',v]);refreshSheet();rerender();const l=$('#clist');if(l)l.scrollTop=l.scrollHeight;const n=$('#cin');if(n)n.focus()},
  sharepost:()=>openSheet('share'),
  ptab:v=>{S.ptab=v;rerender()},
  editprof:()=>openSheet('editprofile'),
  saveprof:()=>{const n=($('#pfn')||{}).value||'',h=($('#pfh')||{}).value||'',b=($('#pfb')||{}).value||'';
    if(!n.trim()){fail('Add your name');return}
    S.prof={name:n.trim(),handle:(h.trim().replace(/^@/,'').replace(/[^a-zA-Z0-9._]/g,'')||'me').toLowerCase(),bio:b.trim()};store('rdl_prof',S.prof);closeSheet();rerender()},
  shareprof:async()=>{const t={title:'RnB Dancehall Lovers',text:'Find R&B and dancehall nights near you.',url:location.origin};try{if(navigator.share)await navigator.share(t);else{await navigator.clipboard.writeText(t.url);toast('Link copied')}}catch(e){}},
  musicretry:()=>{RDLMusic.state='idle';RDLMusic.load()},
  track:v=>{
    if(S.screen==='event'&&(v==='live'||v==='demo')){openTrack(v);return}
    const i=+v;if(RDLMusic.cur===i)RDLMusic.toggle();else RDLMusic.play(i);
  },
  reeltap:v=>{
    const sec=document.querySelector('.reel[data-rid="'+v+'"]'),f=sec&&sec.querySelector('.yt iframe');if(!f)return;
    S.rmuted=!S.rmuted;
    try{f.contentWindow.postMessage(JSON.stringify({event:'command',func:S.rmuted?'mute':'unMute',args:[]}),'*')}catch(e){}
    rerender();toast(S.rmuted?'Sound off':'Sound on');
  },
  reelsound:async v=>{
    const r=S.reels.find(x=>x.id===v);if(!r||r.track==null)return;
    if(RDLMusic.state!=='ok'){toast('Loading preview…');await RDLMusic.load()}
    if(RDLMusic.tracks.length)RDLMusic.play(Math.min(r.track,RDLMusic.tracks.length-1));
  },
  player:()=>openSheet('player'),shtrack:async()=>{const t=RDLMusic.tracks[RDLMusic.cur];if(!t)return;const d={title:t.title,text:t.title+' by '+t.artist,url:t.link||location.origin};try{if(navigator.share)await navigator.share(d);else{await navigator.clipboard.writeText(d.text+' '+d.url);toast('Link copied')}}catch(e){}},pstop:()=>{RDLMusic.stop();if(S.sheet&&S.sheet.type==='player')closeSheet();toast('Player closed')},ptoggle:()=>RDLMusic.toggle(),ptrack:v=>{if(Date.now()-(window.__cfSwipe||0)<350)return;RDLMusic.play(+v)},pnext:()=>RDLMusic.next(),pprev:()=>RDLMusic.prev(),
  cat:v=>{S.cat=v;rerender()},
  prod:v=>{S.prod=+v;S.size='M';S.pq=1;S.pcol=0;openSheet('product')},
  pcol:v=>{S.pcol=+v;refreshSheet()},
  buynow:()=>{const p=PRODUCTS[S.prod];if(!p)return;openSiteWindow(SITE_ORIGIN+'/shop'+(p.siteId?'?item='+p.siteId:''),'Merch')},
  size:v=>{S.size=v;refreshSheet()},
  pq:v=>{S.pq=Math.max(1,Math.min(9,S.pq+ +v));refreshSheet()},
  addcart:()=>{const p=PRODUCTS[S.prod],size=p.k==='caps'?'One size':S.size;const color=p.colors[S.pcol][0],f=S.cart.find(i=>i.n===p.n&&i.size===size&&i.color===color);if(f)f.q+=S.pq;else S.cart.push({n:p.n,p:p.p,g:p.g,size,color,q:S.pq,sid:p.siteId||0});closeSheet();updateNav();rerender();setTimeout(()=>{ok(p.n+' added to cart',{action:'View cart',fn:()=>A.cart()});bump('#nav .cbadge')},200)},
  cart:()=>openSheet('cart'),
  cq:v=>{const [n,d]=v.split(':').map(Number);S.cart[n].q+=d;if(S.cart[n].q<=0)S.cart.splice(n,1);refreshSheet();updateNav()},
  'checkout-cart':()=>{if(!S.cart.length)return;A.paymerch()},
  paymerch:v=>{const sv=load('rdl_buyer',{}),sa=load('rdl_addr',{});
    let items=S.cart.map(i=>({n:i.n,sid:i.sid,size:i.size,q:i.q,p:i.p}));
    if(v!==undefined&&v!==''&&v!==null&&PRODUCTS[+v]){const p=PRODUCTS[+v];items=[{n:p.n,sid:p.siteId||0,size:S.size||'',q:1,p:p.p}]}
    S.pm={items,method:'ecocash',name:sv.name||'',phone:sv.phone||'',email:sv.email||'',city:sa.city||'',address:sa.address||''};
    closeSheet(true);openSheet('paymerch',{})},
  pmmethod:v=>{pmKeep();S.pm.method=v;refreshSheet()},
  pmgo:async()=>{const d=S.pm;if(!d||d.busy)return;pmKeep();d.err='';
    const ph=String(d.phone||'').replace(/[\s()-]/g,'');
    if(d.items.some(i=>!i.sid))d.err='One item in your bag is not on online sale yet. Remove it or enquire on WhatsApp.';
    else if(d.name.trim().length<2)d.err='Add your full name.';
    else if(!/^(\+?263|0)7\d{8}$/.test(ph)&&!/^\+\d{8,15}$/.test(ph))d.err='Add a valid mobile number.';
    else if(!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(d.email))d.err='Add a valid email for your receipt.';
    else if(d.city.trim().length<2||d.address.trim().length<4)d.err='Add your city and delivery address.';
    if(d.err){refreshSheet();return}
    store('rdl_buyer',{name:d.name.trim(),phone:ph,email:d.email.trim()});store('rdl_addr',{city:d.city.trim(),address:d.address.trim()});
    d.busy=true;refreshSheet();
    try{
      const c=new AbortController(),tm=setTimeout(()=>c.abort(),15000);
      const r=await fetch(SITE_ORIGIN+'/api/orders',{method:'POST',signal:c.signal,headers:{'Content-Type':'application/json'},
        body:JSON.stringify({items:d.items.map(i=>({product_id:i.sid,size:i.size==='One size'?'':i.size,qty:i.q})),method:d.method,name:d.name.trim(),phone:ph,email:d.email.trim(),city:d.city.trim(),address:d.address.trim(),source:'app'})});
      clearTimeout(tm);
      const j=await r.json().catch(()=>({}));
      if(r.ok&&j.redirect_url&&/^https:\/\//.test(j.redirect_url)){d.busy=false;S.cart=[];updateNav();closeSheet();openSiteWindow(j.redirect_url,'Secure payment');return}
      if(r.ok&&j.ref){d.busy=false;S.cart=[];updateNav();closeSheet();
        const tot=d.items.reduce((a,i)=>a+i.q*i.p,0);
        const label=j.manual?'Pay on collection':j.method==='innbucks'?'InnBucks':j.method==='ecocash'?'EcoCash':RDLPay.label(j.pay_method||d.method);
        const rc={idLabel:'ORDER ID',id:j.ref,amountText:j.total_cents?money('ZW',j.total_cents/100):'$'+tot,whenText:rcWhen(),payer:d.name,payLine:label+(d.phone?' · '+d.phone:''),code:j.ref,title:'Thank you!',sub:j.manual?'Your order is in — we will contact you to confirm payment and delivery.':'Your order is being processed. We will confirm it by email.'};
        setTimeout(()=>openSheet('success',{msg:{cta:'close',ctaLabel:'Done',receipt:rc}}),250);return}
      d.err=r.status===404||r.status===503?'Direct payment is not switched on yet.':(j.error||'Payment could not start. Please try again.');
    }catch(err){d.err='Could not reach the checkout. Check your connection and try again.'}
    d.busy=false;refreshSheet()},
  qrbig:v=>openSheet('qrbig',{id:v}),
  scanclose:()=>closeScanner(),
  scanman:()=>{const i=$('#scman');if(i&&i.value.trim())checkCode(i.value)},
  scanself:()=>{if(S.tix[0])checkCode(S.tix[0].code)},
  trackclose:()=>closeTrack(),trackcenter:()=>{tk&&tk.ctrl&&tk.ctrl.recenter()},
  shareloc:v=>{const id=v?+v:S.ev;openSheet('shareloc',{ev:id})},
  shnative:async v=>{const e=EVENTS.find(x=>x.id===+v);if(navigator.share){try{await navigator.share({title:e.name,text:shareText(e),url:mapLink(e)});closeSheet()}catch(err){}}else A.shcopy(v)},
  shwa:v=>{const e=EVENTS.find(x=>x.id===+v);window.open('https://wa.me/?text='+encodeURIComponent(shareText(e)),'_blank','noopener,noreferrer')},
  shcopy:async v=>{const e=EVENTS.find(x=>x.id===+v);try{await navigator.clipboard.writeText(shareText(e));closeSheet();setTimeout(()=>toast('Map link copied'),250)}catch(err){toast(mapLink(e))}},
  notif:()=>openSheet('notif'),
  filters:()=>openSheet('filters'),
  search:()=>toast('Search coming soon'),
  vibe:()=>openSheet('vibe'),
  vibepick:v=>{S.ev=+v;closeSheet();setTimeout(()=>{S.tier=(ev().tiers.find(t=>t.type==='ga')||ev().tiers[0]).id;S.qty=1;push('event')},200)},
  shareopt:v=>{closeSheet();setTimeout(()=>ok(v),250)},
  viewticket:()=>{closeSheet();setTimeout(()=>{S.tview='mine';S.screen==='tickets'?rerender():tab('tickets')},150)},
  close:()=>closeSheet(),
  sitetables:v=>{const e=EVENTS.find(x=>x.id===+v);if(e&&e.tablesUrl)openSiteWindow(e.tablesUrl,'Tables')},
  siteenquire:v=>{const p=PRODUCTS[+v];if(!p)return;window.open('https://wa.me/'+waNumber()+'?text='+encodeURIComponent('Hi! I would like the '+p.n+'.'),'_blank','noopener,noreferrer')},
  siteshop:()=>openSiteWindow(SITE_ORIGIN+'/shop','Merch'),
  story:v=>{if(+v===0&&!S.myStories.length){openCreate('story');return}openStory(+v)},storyclose:()=>closeStory(),storynext:()=>nextStory(),
  storyheart:()=>{if(!sv)return;S.sliked[sv.u]=!S.sliked[sv.u];sv.heart();const h=$('#sheart',sv.w);if(h&&!REDUCED&&S.sliked[sv.u])h.animate([{transform:'scale(.6)'},{transform:'scale(1.35)'},{transform:'scale(1)'}],{duration:340,easing:SP})},
  storysend:()=>{const i=$('#srep');if(!i||!sv)return;let v=i.value.trim();if(!v){i.focus();return}
    if(typeof RDLSec!=='undefined'){v=RDLSec.clean(v,300,true);const bad=RDLSec.spam(v);if(bad){fail(bad);return}if(!RDLSec.limit('scmt',6,60000)){fail('You are commenting too fast. Take a short break.');return}}
    const k='s'+sv.u;(S.scm[k]=S.scm[k]||[]).push([S.prof.handle||'you',v,Date.now()]);store('rdl_scmt',S.scm);i.value='';scmShow(true)},
  scmopen:()=>scmShow(!sv||!sv.w.classList.contains('cmopen')),
  scmclose:()=>scmShow(false),
  directions:()=>openDirections(),dirclose:()=>closeDirections(),dircenter:()=>dirFit(),dirretry:()=>dirRoute(),
  save:v=>{S.saved[v]=!S.saved[v];rerender();S.saved[v]?ok('Saved to your list'):toast('Removed from saved')},
  plopen:v=>{S.pl=v;rerender();syncPlaylists();setTimeout(()=>{const e=$('#plplayer');if(e)e.scrollIntoView({behavior:'smooth',block:'center'})},120)},
  plclose:()=>{S.pl=null;rerender();syncPlaylists()},
  mf:v=>{S.mf=v;rerender()}
};
const appEl=document.getElementById('app');
appEl.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b)return;
  if(b.tagName==='A'&&b.getAttribute('href'))return;
  const f=A[b.dataset.a];if(f)f(b.dataset.v);
});
appEl.addEventListener('input',e=>{if(e.target.id==='phone'&&S.pw)S.pw.phone=e.target.value});
document.addEventListener('input',e=>{const t=e.target,pw=S.pw;if(!pw||!/^cc-/.test(t.id))return;const c=pw.cf||(pw.cf={name:'',num:'',exp:'',cvc:''});
  if(t.id==='cc-num'){const d=t.value.replace(/\D/g,'').slice(0,19);t.value=d.replace(/(.{4})/g,'$1 ').trim();c.num=t.value;const be=document.getElementById('cc-brand');if(be)be.textContent=cardBrand(d)}
  else if(t.id==='cc-exp'){let d=t.value.replace(/\D/g,'').slice(0,4);if(d.length===1&&+d>1)d='0'+d;t.value=d.length>2?d.slice(0,2)+' / '+d.slice(2):d;c.exp=t.value}
  else if(t.id==='cc-cvc'){t.value=t.value.replace(/\D/g,'').slice(0,4);c.cvc=t.value}
  else if(t.id==='cc-name')c.name=t.value;
  if(pw.cerr){pw.cerr='';const er=document.querySelector('.cbox .cerr');if(er)er.remove()}});
appEl.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.matches('[data-a][role=button]'))e.target.click();
  if(e.key==='Escape'){if(scan)closeScanner();else if(tk)closeTrack();else if(dr)closeDirections();else if(sv)closeStory();else closeSheet()}
  if(e.key==='Enter'&&e.target.id==='cin')A.send();
});

/* ---------- onboarding ---------- */
/* Real photos from the website's event galleries (no flyers, no stock images). The gradient behind each picture shows if one is ever removed. */
const OB_PH={s1:['m:42','m:55','m:48'],s2:['m:24','m:36','m:485','m:463','m:472'],s4:['m:30','m:496'],art:'m:24'};
function showOnboarding(){
  const L=$('#layer'),w=document.createElement('div');w.className='onb';
  const scallop=(R,n)=>{let d='';for(let i=0;i<=360;i+=3){const a=i*Math.PI/180,r=R*(1+.07*Math.cos(n*a));d+=(i?'L':'M')+(60+r*Math.cos(a)*.86).toFixed(1)+' '+(60+r*Math.sin(a)*.86).toFixed(1)}return d+'Z'};
  const top='max(22px,env(safe-area-inset-top))';
  w.innerHTML=`<div class="track">
  <section class="sl" style="background:#B6F54B">
    <div style="position:absolute;left:0;right:0;top:calc(${top} + 30px);height:340px">
      <div class="stk" style="left:16px;top:36px;width:152px;height:196px;transform:rotate(-8deg);animation:stkin .7s .05s var(--spring) both">${bg(G.a,OB_PH.s1[0],500)}</div>
      <div class="stk" style="right:16px;top:6px;width:164px;height:206px;transform:rotate(7deg);animation:stkin .7s .15s var(--spring) both">${bg(G.c,OB_PH.s1[1],500)}</div>
      <div class="stk" style="left:78px;top:196px;width:190px;height:132px;transform:rotate(-3deg);animation:stkin .7s .25s var(--spring) both">${bg(G.b,OB_PH.s1[2],500)}</div>
      <div style="position:absolute;left:50%;top:132px;margin-left:-74px;z-index:3;filter:drop-shadow(0 8px 14px rgba(0,0,0,.25));animation:stkin .7s .4s var(--pop) both">${logo(120,false)}</div>
    </div>
    <button data-o="skip" style="position:absolute;right:18px;top:${top};height:40px;padding:0 6px;font-weight:700;font-size:15px;color:#0A0A0F;z-index:6">Skip</button>
    <div style="position:absolute;left:24px;right:24px;bottom:150px"><h1 style="font-size:44px;color:#0A0A0F">Your night out, sorted.</h1><p style="margin:12px 0 0;font-size:16px;line-height:1.4;color:#55575c;font-weight:500">Find R&amp;B and dancehall events, buy tickets and walk in with a QR code.</p></div>
    <div style="position:absolute;left:24px;right:24px;bottom:62px"><button class="pill" data-o="next" style="background:#c11fd6;color:#fff">Get started</button></div>
  </section>
  <section class="sl" style="background:#1b1030">
    <div class="obss" style="position:absolute;inset:0">${OB_PH.s2.map((k,i)=>`<div class="obsi ${i?'':'on'}">${bg([G.d,G.a,G.b,G.c][i%4],k,1000)}</div>`).join('')}</div><div class="ovl" style="background:linear-gradient(to top,rgba(10,10,15,.92),rgba(10,10,15,.1) 60%)"></div>
    <button data-o="skip" style="position:absolute;right:18px;top:${top};height:40px;padding:0 6px;font-weight:700;font-size:15px;color:#fff;z-index:6">Skip</button>
    <div style="position:absolute;left:24px;top:calc(${top} + 70px);width:132px;height:132px;transform:rotate(-10deg);animation:stkin .7s .1s var(--pop) both"><svg viewBox="0 0 120 120" width="132" height="132" aria-hidden="true"><path d="${scallop(58,14)}" fill="#8B5CF6"/></svg><div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;color:#fff;font-weight:900;font-size:19px;line-height:1;letter-spacing:-.02em">EARLY<br>ACCESS</div></div>
    <div style="position:absolute;left:24px;right:24px;bottom:150px"><h1 style="font-size:40px;color:#fff">Tickets, tables and early access.</h1><p style="margin:12px 0 0;font-size:16px;line-height:1.4;color:rgba(255,255,255,.8);font-weight:500">Pay with EcoCash, Visa or Mastercard. Your ticket lives in the app.</p></div>
    <div class="row" style="position:absolute;left:24px;right:24px;bottom:62px;gap:10px"><button data-o="heart" aria-label="Like" style="width:56px;height:56px;border-radius:28px;background:rgba(255,255,255,.18);color:#fff;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(8px)">${svg('heart','style="width:24px;height:24px"')}</button>
    <button data-o="obplay" aria-label="Play a song" class="row obpl" style="flex:1;height:56px;border-radius:28px;background:rgba(255,255,255,.18);backdrop-filter:blur(8px);padding:0 8px 0 6px;gap:10px;color:#fff;min-width:0;text-align:left"><span class="obart" style="width:44px;height:44px;border-radius:22px;overflow:hidden;position:relative;flex:none">${bg(G.a,OB_PH.art,120)}</span><span style="flex:1;min-width:0;display:block"><b class="obti" style="display:block;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">Tap to play R&amp;B</b><span class="obsu" style="display:block;font-size:12px;opacity:.75;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">Song previews from Apple Music</span></span><span class="obic" style="width:36px;height:36px;border-radius:18px;background:#fff;color:#0A0A0F;display:flex;align-items:center;justify-content:center;flex:none">${svg('play','style="width:16px;height:16px"')}</span></button>
    <button data-o="next" aria-label="Next" style="height:56px;padding:0 18px 0 20px;border-radius:28px;background:#B6F54B;color:#0A0A0F;display:flex;align-items:center;gap:6px;font-weight:800;font-size:16px;flex:none">Next${svg('back','style="width:18px;height:18px;transform:rotate(180deg)"')}</button></div>
  </section>
  <section class="sl" style="background:#ff5c7e">
    <button data-o="skip" style="position:absolute;right:18px;top:${top};height:40px;padding:0 6px;font-weight:700;font-size:15px;color:#0A0A0F;z-index:6">Skip</button>
    <div style="position:absolute;left:0;right:0;top:calc(${top} + 60px);height:330px;overflow:hidden">
      <div style="position:absolute;left:24px;right:24px;top:0;bottom:0;border-radius:32px;background:#ffe3ea;overflow:hidden;box-shadow:0 14px 34px rgba(0,0,0,.18);animation:stkin .7s .1s var(--spring) both">
        <svg viewBox="0 0 320 330" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M-10 250C60 210 90 120 170 140S290 60 340 40" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round"/><path d="M-10 90C80 110 120 190 200 210S290 300 340 290" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round"/><path d="M60 -10C80 80 70 160 110 340" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M-10 250C60 210 90 120 170 140S290 60 340 40" fill="none" stroke="#0A0A0F" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 12"/></svg>
        <span style="position:absolute;left:46%;top:128px;width:20px;height:20px;border-radius:50%;background:#4fa8ff;border:4px solid #fff;box-shadow:0 0 0 10px rgba(79,168,255,.25)"></span>
        <span style="position:absolute;left:62%;top:34px;width:44px;height:44px;border-radius:22px 22px 22px 4px;transform:rotate(-45deg);background:#ffe95f;border:3px solid #0A0A0F"></span>
        <span style="position:absolute;left:14%;top:176px;width:44px;height:44px;border-radius:22px 22px 22px 4px;transform:rotate(-45deg);background:#aaff5f;border:3px solid #0A0A0F"></span>
        <span style="position:absolute;left:68%;top:214px;width:44px;height:44px;border-radius:22px 22px 22px 4px;transform:rotate(-45deg);background:#c11fd6;border:3px solid #0A0A0F"></span>
      </div>
    </div>
    <div style="position:absolute;left:24px;right:24px;bottom:150px"><h1 style="font-size:42px;color:#0A0A0F">Find the night near you.</h1><p style="margin:12px 0 0;font-size:16px;line-height:1.4;color:rgba(10,10,15,.72);font-weight:500">See events on the map, check the drive time and get directions in one tap.</p></div>
    <div class="row" style="position:absolute;left:24px;right:24px;bottom:62px;gap:10px"><button data-o="back" aria-label="Back" style="width:58px;height:58px;border-radius:29px;background:rgba(10,10,15,.12);color:#0A0A0F;display:flex;align-items:center;justify-content:center">${svg('back')}</button><button class="pill" data-o="next" style="flex:1;background:#ffe95f;color:#0A0A0F">Next</button></div>
  </section>
  <section class="sl" style="background:#4fa8ff">
    <button data-o="skip" style="position:absolute;right:18px;top:${top};height:40px;padding:0 6px;font-weight:700;font-size:15px;color:#0A0A0F;z-index:6">Skip</button>
    <div style="position:absolute;left:0;right:0;top:calc(${top} + 30px);height:340px">
      <div class="stk" style="left:22px;top:30px;width:160px;height:200px;transform:rotate(-7deg);animation:stkin .7s .05s var(--spring) both">${bg(G.b,OB_PH.s4[0],500)}</div>
      <div class="stk" style="right:22px;top:60px;width:150px;height:190px;transform:rotate(8deg);animation:stkin .7s .15s var(--spring) both">${bg(G.c,OB_PH.s4[1],500)}</div>
      <div style="position:absolute;left:50%;top:210px;margin-left:-120px;width:240px;height:84px;border-radius:42px;background:#fff;box-shadow:0 14px 30px rgba(0,0,0,.22);display:flex;align-items:center;gap:12px;padding:0 14px;animation:stkin .7s .3s var(--pop) both"><span style="width:56px;height:56px;border-radius:28px;background:#ffe95f;display:flex;align-items:center;justify-content:center">${svg('music','style="width:26px;height:26px"')}</span><span style="text-align:left;line-height:1.2"><b style="display:block;font-size:16px">Playlists</b><span style="font-size:13px;color:#6c6c70">R&amp;B and dancehall</span></span></div>
    </div>
    <div style="position:absolute;left:24px;right:24px;bottom:150px"><h1 style="font-size:42px;color:#0A0A0F">Music, merch and your people.</h1><p style="margin:12px 0 0;font-size:16px;line-height:1.4;color:rgba(10,10,15,.72);font-weight:500">Share posts and reels, hear the playlists and grab the official merch.</p></div>
    <div class="row" style="position:absolute;left:24px;right:24px;bottom:62px;gap:10px"><button data-o="back" aria-label="Back" style="width:58px;height:58px;border-radius:29px;background:rgba(10,10,15,.12);color:#0A0A0F;display:flex;align-items:center;justify-content:center">${svg('back')}</button><button class="pill" data-o="next" style="flex:1;background:#aaff5f;color:#0A0A0F">Next</button></div>
  </section>
  <section class="sl" style="background:#151515;color:#fff"><div style="position:absolute;inset:0">${bg('#151515','m:36',1000)}</div><div style="position:absolute;inset:0;background:linear-gradient(to bottom,rgba(10,10,15,.55),rgba(10,10,15,.82))"></div>
    <button data-o="back" aria-label="Back" style="position:absolute;left:18px;top:${top};width:44px;height:44px;border-radius:22px;background:rgba(255,255,255,.1);color:#fff;display:flex;align-items:center;justify-content:center;z-index:6">${svg('back')}</button>
    <div style="position:absolute;left:24px;right:24px;top:calc(${top} + 70px)"><span id="qb" style="display:inline-flex;height:32px;padding:0 14px;border-radius:16px;background:#B6F54B;color:#0A0A0F;font-weight:800;font-size:13px;align-items:center">Your sound</span><h1 id="qh" style="font-size:42px;margin-top:16px;color:#fff">What do you play on repeat?</h1></div>
    <div id="qwrap" style="position:absolute;left:28px;right:28px;bottom:112px"></div>
  </section></div>
  <div class="dots" style="bottom:max(26px,env(safe-area-inset-bottom))"></div>`;
  L.appendChild(w);
  const SL=[...w.querySelectorAll('.sl')],N=SL.length,TR=$('.track',w);
  TR.style.width=N*100+'%';SL.forEach(s=>s.style.width=100/N+'%');
  const dots=$('.dots',w);dots.innerHTML=SL.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('');
  const BGS=['#B6F54B','#1b1030','#ff5c7e','#4fa8ff','#151515'];
  let n=0;
  RDLMusic.load();let obT=0;
  // Music only ever plays when the person taps "Tap to play R&B" themselves. Nothing autoplays,
  // and stepping away from the tickets slide (or finishing onboarding) stops anything already playing.
  const obStop=()=>{clearInterval(obT);obT=0;RDLMusic.stop()};
  const obStart=()=>{const ss=[...w.querySelectorAll('.obsi')];let k=0;clearInterval(obT);obT=setInterval(()=>{ss[k].classList.remove('on');k=(k+1)%ss.length;ss[k].classList.add('on')},3200)};
  const go=i=>{const prev=n;n=Math.max(0,Math.min(N-1,i));if(n===1&&prev!==1)obStart();else if(n!==1&&prev===1)obStop();TR.style.transform=`translateX(${-n*100/N}%)`;dots.querySelectorAll('i').forEach((d,j)=>d.classList.toggle('on',j===n));w.classList.toggle('d2',n!==0&&n!==2&&n!==3);w.style.background=BGS[n]||'#151515'};
  const prefs={sound:'all',city:'',want:[]};
  const STEPS=[
    {b:'Your sound',h:'What do you play on repeat?',t:'Pick your sound',kind:'one',opts:[['rnb','R&B','#FFD84A','#0A0A0F'],['dancehall','Dancehall','#0A0A0F','#fff'],['all','Both','#F2F2F6','#0A0A0F']]},
    {b:'Your city',h:'Where do you go out?',t:'Pick your city',kind:'one',opts:[['Bulawayo','Bulawayo','#FF5C7E','#0A0A0F'],['Harare','Harare','#4FA8FF','#0A0A0F'],['Johannesburg','Johannesburg','#AAFF5F','#0A0A0F'],['Other','Somewhere else','#F2F2F6','#0A0A0F']]},
    {b:'Your plans',h:'What are you here for?',t:'Pick all that fit',kind:'many',opts:[['tickets','Tickets and events'],['music','Music and playlists'],['merch','Merch'],['people','Meeting people']]}
  ];
  let qs=0;
  const qpaint=()=>{
    const s=STEPS[qs];
    $('#qb',w).textContent=s.b;$('#qh',w).textContent=s.h;
    const body=s.kind==='one'
      ?`<div style="display:grid;gap:10px;margin-top:16px">${s.opts.map(([v,l,bgc,fg])=>`<button class="opt" data-o="q" data-v="${v}" style="background:${bgc};color:${fg}">${l}</button>`).join('')}</div>`
      :`<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:16px">${s.opts.map(([v,l])=>`<button class="opt qm ${prefs.want.includes(v)?'on':''}" data-o="qm" data-v="${v}" style="width:auto;padding:0 20px;height:48px;background:${prefs.want.includes(v)?'#B6F54B':'#F2F2F6'};color:#0A0A0F;font-size:15px">${l}</button>`).join('')}</div><button class="pill" data-o="qdone" style="margin-top:18px">Finish</button>`;
    $('#qwrap',w).innerHTML=`<div style="position:absolute;left:10px;right:10px;top:-14px;height:60px;border-radius:34px;background:#2a2a2a;transform:rotate(-3deg)"></div><div style="position:relative;background:#fff;border-radius:34px;padding:22px 18px 18px;color:#0A0A0F;box-shadow:0 18px 40px rgba(0,0,0,.4)"><div class="row between"><b style="font-size:19px;letter-spacing:-.02em">${s.t}</b><span style="font-size:13px;font-weight:700;color:#8e8e93">${qs+1}/${STEPS.length}</span></div>${body}</div>`;
  };
  qpaint();
  const finish=()=>{
    obStop();S.genre=prefs.sound;S.prefs=prefs;store('rdl_prefs',prefs);
    try{localStorage.setItem('rdl_onboarded','1')}catch(e){}
    if(S.screen==='home')rerender();
    setTimeout(()=>{if(typeof gateLogin==='function')gateLogin()},120);
    const rm=()=>w.remove();if(REDUCED)rm();else w.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(1.04)'}],{duration:380,easing:SP,fill:'both'}).onfinish=rm
  };
  w.addEventListener('click',e=>{
    const b=e.target.closest('[data-o]');if(!b)return;const a=b.dataset.o;
    if(a==='next')go(n+1);else if(a==='back'){if(n===N-1&&qs>0){qs--;qpaint()}else go(n-1)}else if(a==='skip')finish();
    else if(a==='obplay'){obPlay()}
    else if(a==='heart'){const on=b.dataset.on!=='1';b.dataset.on=on?'1':'';b.style.color=on?'#ff3b5c':'#fff';b.firstChild.style.fill=on?'#ff3b5c':'none';if(!REDUCED)b.animate([{transform:'scale(.7)'},{transform:'scale(1.2)'},{transform:'scale(1)'}],{duration:320,easing:SP})}
    else if(a==='q'){if(qs===0)prefs.sound=b.dataset.v;else prefs.city=b.dataset.v;qs++;qpaint()}
    else if(a==='qm'){const v=b.dataset.v,i=prefs.want.indexOf(v);if(i<0)prefs.want.push(v);else prefs.want.splice(i,1);qpaint()}
    else if(a==='qdone')finish()
  });
  let x0=0,y0=0;
  w.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
  w.addEventListener('touchend',e=>{const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;if(Math.abs(dx)>60&&Math.abs(dy)<50)go(n+(dx<0?1:-1))},{passive:true});
  w.tabIndex=-1;
}
const onboarded=()=>{try{return !!localStorage.getItem('rdl_onboarded')}catch(e){return false}};
function maybeOnboard(){if(/[?&]noonb/.test(location.search)){if(typeof gateLogin==='function'&&!/[?&]nologin/.test(location.search))gateLogin();return}showOnboarding()}


/* ---------- boot with splash ---------- */
RDLPay.locate().then(cc=>{S.country=cc});
(function boot(){
  const sp=$('#splash'),fav=$('link[rel=icon]');
  const SPC=[['m:24','m:463','m:36'],['m:55','m:485','m:42'],['m:48','m:496','m:30']];
  sp.innerHTML=`<div class="spcols" aria-hidden="true">${SPC.map(c=>`<div class="spcol">${c.concat(c).map(k=>`<img src="${phUrl(k,640)}" alt="" decoding="async">`).join('')}</div>`).join('')}</div><div class="spshade"></div>
  <div class="spmid">${logo(170,true)}<div class="spslog">Old is the <em>new vibe</em></div></div>`;
  const enter=()=>{tab('home');maybeOnboard();if(REDUCED){sp.remove();return}sp.style.pointerEvents='none';sp.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(1.06)'}],{duration:520,easing:SP,fill:'both'}).onfinish=()=>sp.remove()};
  if(/[?&]nosplash/.test(location.search)){sp.remove();tab('home');maybeOnboard();return}
  let done=false;const go=()=>{if(done)return;done=true;clearTimeout(t);enter()};
  const t=setTimeout(go,REDUCED?1600:3200);sp.addEventListener('click',go);
})();

document.addEventListener('scroll',e=>{const c=e.target;if(c&&c.classList&&c.classList.contains('pcar')){if(typeof lzFill==='function')lzFill(c);const n=Math.round(c.scrollLeft/c.clientWidth)+1,t=c.parentNode.querySelector('.pcnt');if(t)t.textContent=n+'/'+c.children.length;const dd=c.closest('.ig');if(dd)dd.querySelectorAll('.pdots i').forEach((x,m)=>x.classList.toggle('on',m===n-1))}},true);

document.addEventListener('scroll',e=>{const c=e.target;if(!(c&&c.classList&&c.classList.contains('screen'))||S.screen!=='feed'||S.fview!=='posts'||S.caught)return;const f=document.getElementById('feedend');if(f&&f.dataset.more!=='1'&&f.getBoundingClientRect().top<innerHeight-40){S.caught=1;showCaught()}},true);
function showCaught(){const L=document.getElementById('layer'),w=document.createElement('div');w.className='igpop';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
  w.innerHTML=`<div class="igps"></div><div class="igpc"><div class="igglow"></div><div class="igpr"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="width:36px;height:36px"><path class="igck" d="M5 12.5l4.5 4.5L19 7.5"/></svg></span></div><b>You're all caught up</b><p>You've seen every new post from the past 3 days.</p><div class="igbtns"><button class="igpb" data-ig="older">${svg('back','style="width:16px;height:16px;transform:rotate(90deg)"')}Back to top</button><button class="igpb sec" data-ig="ok">Done</button></div></div>`;
  const close=go=>{if(!w.isConnected)return;w.classList.add('out');setTimeout(()=>{w.remove();if(go){const s=document.querySelector('.screen');if(s)s.scrollTo({top:0,behavior:'smooth'})}},180)};
  w.addEventListener('click',e=>{const b=e.target.closest('[data-ig]');if(b)close(b.dataset.ig==='older');else if(e.target.classList.contains('igps'))close(false)});
  L.appendChild(w)}

/* Map panel: drag the handle up to open the list, down to close it. A tap on the handle does the same. */
(()=>{let y0=null,sh=null,moved=false;
  document.addEventListener('pointerdown',e=>{const g=e.target.closest&&e.target.closest('.mgrab');if(!g||S.screen!=='map')return;sh=g.closest('.msheet');y0=e.clientY;moved=false;try{g.setPointerCapture(e.pointerId)}catch(_){}});
  document.addEventListener('pointermove',e=>{if(y0==null||!sh)return;const dy=e.clientY-y0;if(Math.abs(dy)>6)moved=true;if(moved){sh.style.transition='none';sh.style.transform='translateY('+Math.max(-36,Math.min(90,dy))+'px)'}});
  const end=e=>{if(y0==null)return;const dy=e.clientY-y0,s=sh;y0=null;sh=null;if(s){s.style.transition='';s.style.transform=''}
    if(moved){window._mdrag=Date.now();if(dy<-28&&S.msh!=='max'){S.msh='max';rerender()}else if(dy>28&&S.msh==='max'){S.msh='min';rerender()}}};
  document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end)})();
document.addEventListener('focusin',e=>{if(e.target.id==='mq'&&S.msh!=='max'){S.msh='max';const s=document.querySelector('.msheet');if(s)s.classList.add('max')}});
document.addEventListener('input',e=>{if(e.target.id==='mq'){S.mq=e.target.value;const l=document.getElementById('mlist');if(l)l.innerHTML=mapRowsHTML(mapRows());const m=document.getElementById('exmap');if(m&&m._map&&m._map.easeTo)updatePins(m._map);return}if(e.target.id==='pseek'){RDLMusic.seek(e.target.value/1000);e.target.style.setProperty('--v',e.target.value/10+'%');return}if(e.target.id==='pvol'){RDLMusic.setVolume(e.target.value/100);e.target.style.setProperty('--v',e.target.value+'%');return}if(e.target.id==='exq'){S.q=e.target.value;const l=document.getElementById('exlist');if(l)l.innerHTML=exCards(exploreList())}});
