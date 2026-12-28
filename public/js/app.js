/* RNB Dancehall Lovers: app shell, screens, sheets and actions. */
const $=(s,r=document)=>r.querySelector(s);
const REDUCED=matchMedia('(prefers-reduced-motion: reduce)').matches;
const SP='cubic-bezier(.32,.72,0,1)',POP='cubic-bezier(.34,1.56,.64,1)';
const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const load=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};

const S={
  screen:'',stack:[],ev:(EVENTS[0]||{}).id||0,tier:'ga',qty:1,genre:'all',exview:'list',exsel:null,msh:'min',mchip:'all',mq:'',
  tview:'buy',tcountry:'all',ttype:'all',country:RDLPay.detect(),
  fview:'posts',posts:SAMPLE_POSTS.slice(),reels:SAMPLE_REELS.slice(),cmt:null,
  cat:'all',cart:[],prod:0,size:'M',pq:1,tix:load('rdl_tix2',[]),
  prof:load('rdl_prof',{name:'You',handle:'you',bio:''}),ptab:'posts',prefs:load('rdl_prefs',{}),myStories:[],oldStories:[],pw:null,buy:null,sheet:null,seen:load('rdl_seen',{}),saved:{},pl:null,mf:'all',rmuted:true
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
const tierPrice=(e,t)=>t.unknown?'See prices':t.price?money(e.cc,t.price):'See prices';
const tierState=t=>t.unknown?'On sale':t.left<1?'Sold out':t.left<=15?'Only '+t.left+' left':'Available';
const cartCount=()=>S.cart.reduce((a,i)=>a+i.q,0);
const cartTotal=()=>S.cart.reduce((a,i)=>a+i.q*i.p,0);
const bg=(g,im,w)=>`<div class="ph" style="background:${g}"></div>${im?`<img class="phimg" src="${phUrl(im,w)}" alt="" loading="lazy" decoding="async" >`:''}`;
const mapLink=e=>`https://www.google.com/maps/search/?api=1&query=${e.lat},${e.lng}`;
const shareText=e=>`${e.name}\n${e.venue}, ${e.city}\n${fmtDate(e.iso)}, ${fmtTime(e.iso)}\nFind it here: ${mapLink(e)}`;
const k=n=>n>=1000?(n/1000).toFixed(1).replace('.0','')+'k':String(n);
const mmss=t=>{t=Math.max(0,Math.floor(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
/* Date + time for a receipt slip (see receipt.js). */
const rcWhen=()=>{const d=new Date().toISOString();return fmtDate(d)+' · '+fmtTime(d)};

const I={
 home:'<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
 ticket:'<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/>',
 feed:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h8M8 16h5"/>',
 bag:'<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
 back:'<path d="m15 18-6-6 6-6"/>',plus:'<path d="M5 12h14"/><path d="M12 5v14"/>',minus:'<path d="M5 12h14"/>',
 arrow:'<path d="m9 18 6-6-6-6"/>',bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
 search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
 heart:'<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
 share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>',
 filter:'<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>',x:'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
 chat:'<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',sparkle:'<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
 cal:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',
 bolt:'<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
 tbl:'<path d="M4 9h16M6 9v10M18 9v10M8 9l1-4h6l1 4"/>',
 shirt:'<path d="M8 4l-4 3 2 4 2-1v10h8V10l2 1 2-4-4-3c-1 2-2.4 3-4 3S9 6 8 4z"/>',
 hood:'<path d="M9 4c0 3 1.5 5 3 5s3-2 3-5M7 6L4 9l1 11h14l1-11-3-3M10 13v3M14 13v3"/>',
 capi:'<path d="M4 15c0-5 3.5-8 8-8s8 3 8 8H4zM12 15h9"/>',
 fire:'<path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 1.5 1 2.5 2 2.5-1-3 0-6 1-8z"/>',
 wave:'<path d="M4 12h2M8 8v8M12 5v14M16 8v8M20 11v2"/>',
 crown:'<path d="M4 8l4 4 4-6 4 6 4-4-2 11H6z"/>',
 clk:'<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>',
 edit:'<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',
 refresh:'<path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6"/>',
 mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/>',
 scan:'<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16"/>',
 play:'<path d="M7 4l13 8-13 8z" fill="currentColor"/>',pause:'<path d="M8 5v14M16 5v14" stroke-width="3.5"/>',
 next:'<path d="M5 5l10 7-10 7zM19 5v14" />',prev:'<path d="M19 5L9 12l10 7zM5 5v14"/>',
 lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 music:'<path d="M9 18V5l11-2v13"/><circle cx="6.500" cy="18" r="3"/><circle cx="17.500" cy="16" r="3"/>',
 user:'<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',grid:'<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
 vol0:'<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/>',vol1:'<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.364 18.364a9 9 0 0 0 0-12.728"/>',map:'<path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M15 5.764v15"/><path d="M9 3.236v15"/>',nav:'<polygon points="3 11 22 2 13 21 11 13 3 11"/>',bookmark:'<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',send:'<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>',up:'<path d="M12 20V5M6 11l6-6 6 6"/>',tleft:'<path d="M18 20v-8a3 3 0 0 0-3-3H6M10 5L5 9l5 4"/>',tright:'<path d="M6 20v-8a3 3 0 0 1 3-3h9M14 5l5 4-5 4"/>',uturn:'<path d="M8 20V9a4 4 0 0 1 8 0v4M12 9l4 4 4-4"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',flag:'<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',ext:'<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',check:'<path d="M20 6 9 17l-5-5"/>',info:'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',link:'<path d="M10 14a4 4 0 0 0 5.600 0l3-3a4 4 0 0 0-5.600-5.600l-1 1M14 10a4 4 0 0 0-5.600 0l-3 3a4 4 0 0 0 5.600 5.600l1-1"/>',pin:'<path d="M12 21s-7-6.200-7-11.500a7 7 0 0 1 14 0C19 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',img:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
 reels:'<circle cx="12" cy="12" r="10"/> <polygon points="10 8 16 12 10 16 10 8"/>',go:'<path d="M5 12h14"/> <path d="m12 5 7 7-7 7"/>',store:'<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/> <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/> <path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/> <path d="M2 7h20"/> <path d="M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"/>'
};

const svg=(n,x='')=>`<svg class="ic" viewBox="0 0 24 24" ${x} aria-hidden="true">${I[n]}</svg>`;
/* Scalloped "seal" badge behind the success tick, like the checkout reference. */
const seal=(R=40,n=14)=>{let d='';for(let i=0;i<=360;i+=3){const a=i*Math.PI/180,r=R*(1+.1*Math.cos(n*a));d+=(i?'L':'M')+(50+r*Math.cos(a)).toFixed(1)+' '+(50+r*Math.sin(a)).toFixed(1)}return d+'Z'};
const LOGO_H=44;
const TAGI={all:'sparkle',rnb:'music',dancehall:'wave',free:'tag',ZW:'pin',ZA:'pin',GB:'pin',early:'bolt',table:'tbl',event:'ticket',vip:'crown',tees:'shirt',hoodies:'hood',caps:'capi',New:'sparkle',Hot:'fire',Tour:'pin',Drop:'bolt'};
const tg=(k,l,ic)=>{const n=ic||TAGI[k]||TAGI[String(k).split(' ')[0]];return (n&&I[n]?svg(n,'data-tg style="width:15px;height:15px;flex:none;margin-right:6px;stroke-width:2.2"'):'')+l};
const folL=(on)=>(on?svg('check','data-tg style="width:15px;height:15px;flex:none"')+'Following':svg('userplus','data-tg style="width:15px;height:15px;flex:none"')+'Follow');
const hIc=n=>I[n]?svg(n,'data-hi style="width:20px;height:20px;flex:none"'):'';
/* The parts every screen is built from: the bar with the logo, a page title, and a section heading. */
const topBar=(right,left='')=>`<div class="row between tbar rise" style="--i:0"><div class="row" style="gap:12px;min-width:0">${logo(LOGO_H)}${left}</div><div class="row" style="gap:8px;flex:none">${right}</div></div>`;
const pageTitle=(ic,t)=>`<h1 class="ptitle">${svg(ic)}${t}</h1>`;
const secHead=(ic,t,a,v,l='View all')=>`<div class="sech rise" style="--i:2"><h2>${hIc(ic)}${t}</h2>${a?`<button class="va" data-a="${a}" ${v?`data-v="${v}"`:''}>${l}</button>`:''}</div>`;
const roundBtn=(ic,a,label,v,n)=>`<button class="circ" data-a="${a}" ${v?`data-v="${v}"`:''} aria-label="${label}">${svg(ic)}${n?`<i class="nb">${n>9?'9+':n}</i>`:''}</button>`;
const meBtn=()=>`<button class="circ" data-a="tab" data-v="profile" aria-label="My profile" style="overflow:hidden">${S.prof.photo?`<img src="${esc(S.prof.photo)}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">`:svg('user')}</button>`;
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
function offerPrice(e){if(!e.tiers.length)return 'Details';if(allSold(e))return 'Sold out';const p=lowest(e);return !p?'On sale':'from '+money(e.cc,p)}
/* The next night on its own fills the row; two or more are tall posters side by side. */
const evWhen=e=>fmtDate(e.iso)+' · '+fmtTime(e.iso);
function eventCard(e,big){
  return `<button class="${big?'sc':'evc'}" data-a="evinfo" data-v="${e.id}">${bg(e.g,e.img,big?900:600)}<i class="evw">${evWhen(e)}</i><span class="evt"><b>${esc(e.name)}</b><span>${esc(e.venue)}, ${esc(e.city)}</span><em>${offerPrice(e)}</em></span></button>`;
}
function bell(){return `<button class="circ" data-a="notif" aria-label="Notifications">${svg('bell')}${unread()?`<i class="nb">${unread()>9?'9+':unread()}</i>`:''}</button>`}
function typeMatch(t,f){return f==='all'||(f==='early'&&t.type==='early')||(f==='table'&&t.type==='table')||(f==='event'&&(t.type==='ga'||t.type==='vip'))}

/* ---------- screens ---------- */
const SCREENS={
home(){
  const list=exploreList(),e=EVENTS[0],nights=PAST.filter(x=>x.photos.length>=4).slice(0,8),
   cats=[['all','grid','All'],['rnb','music','R&amp;B'],['dancehall','wave','Dancehall']],
   quick=[['ticket','Tickets','tab','tickets'],['reels','Reels','goreels',''],['music','Music','gomusic',''],['bag','Merch','tab','shop'],['sparkle','Plan my night','vibe','']];
  return `${topBar(roundBtn('pin','tab','Map','map')+bell()+meBtn())}
  <h1 class="hey rise" style="--i:1">${e?esc(e.city)+'? Say less.':'Say less.'}</h1>
  <label class="ask rise" style="--i:1">${svg('search')}<input id="exq" type="search" placeholder="Search events and venues" value="${esc(S.q||'')}" aria-label="Search events" autocomplete="off"><span class="go">${svg('go')}</span></label>
  <div class="cats rise" style="--i:2">${cats.map(([c,i,l])=>`<button class="cat ${S.genre===c?'on':''}" data-a="genre" data-v="${c}" aria-pressed="${S.genre===c}"><i>${svg(i)}</i>${l}</button>`).join('')}</div>
  ${secHead('ticket','What’s on',EVENTS.length?'tab':'','tickets')}
  <div class="rail rise" id="exlist" style="--i:3">${exCards(list)}</div>
  ${secHead('bolt','Get going')}
  <div class="cats blk rise" style="--i:3">${quick.map(([i,l,a,v])=>`<button class="cat" data-a="${a}" ${v?`data-v="${v}"`:''}><i>${svg(i)}</i>${l}</button>`).join('')}</div>
  ${PRODUCTS.length?secHead('bag','Official merch','tab','shop')+`<div class="rail rise" style="--i:4">${PRODUCTS.map((p,i)=>`<button class="pcol" data-a="prod" data-v="${i}"><span class="pim">${bg(p.g,p.img,480)}</span><b>${esc(p.n)}</b><span>${p.p?'$'+p.p:'Ask for the price'}</span></button>`).join('')}</div>`:''}
  ${nights.length?secHead('cam2','Past nights','gofeed','')+`<div class="rail rise" style="--i:4">${nights.map(x=>`<button class="gcol" data-a="openpost" data-v="rdl-p${x.id}"><span class="g">${x.photos.slice(0,4).map(k=>`<i>${bg(x.g,k,300)}</i>`).join('')}</span><b>${esc(x.name)}</b></button>`).join('')}</div>`:''}
  ${secHead('music','Playlists','gomusic','')}<div class="rail rise" style="--i:4">${PLAYLISTS.map(p=>`<button class="pcol" data-a="goplay" data-v="${p.id}"><span class="pim">${bg(p.g,p.img,420)}</span><b>${esc(p.n)}</b><span>${esc(p.d)}</span></button>`).join('')}</div>`;
},
map(){
  const sel=EVENTS.find(x=>x.id===S.exsel),max=S.msh==='max',rows=mapRows(),chips=[['all','All'],['rnb','R&B'],['dancehall','Dancehall']];
  const price=e=>{const l=lowest(e);return l===null?(allSold(e)?'Sold out':'On sale'):l?money(e.cc,l):'On sale'};
  const body=sel?`<div class="row" style="gap:12px"><span style="position:relative;width:60px;height:60px;border-radius:50%;overflow:hidden;flex:none;box-shadow:0 0 0 3px #fff,0 0 0 5px #000">${bg(sel.g,sel.img,200)}</span><div style="flex:1;min-width:0"><div style="font-weight:800;font-size:18px;letter-spacing:-.02em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(sel.name)}</div><div class="mute" style="font-size:13px;margin-top:2px">${sel.venue}, ${sel.city}</div></div><button class="circ" data-a="mclear" aria-label="Close" style="width:38px;height:38px;box-shadow:none;background:var(--fill)">${svg('x','style="width:16px;height:16px"')}</button></div>
   <div class="mstats"><div><b id="mmeta">${fmtMin(evMins(evMeters(sel)))}</b><span id="mdist">${fmtDist(evMeters(sel))} drive</span></div><div><b>${fmtDate(sel.iso)}</b><span>${fmtTime(sel.iso)}</span></div><div><b>${price(sel)}</b><span>Tickets from</span></div></div>
   <div class="row" style="gap:12px"><button class="btn" data-a="mdir" data-v="${sel.id}" style="flex:1;height:52px;background:#000;color:#fff">${svg('nav','style="width:18px;height:18px"')}Directions</button><button class="btn" data-a="mgo" data-v="${sel.id}" style="flex:1;height:52px">${svg('ticket','data-tg style="width:17px;height:17px;flex:none"')}Pay</button><button class="circ" data-a="shareloc" data-v="${sel.id}" aria-label="Share location" style="width:52px;height:52px;box-shadow:none;background:var(--fill);flex:none">${svg('share','style="width:20px;height:20px"')}</button></div>`
  :`<label class="mq">${svg('search','style="width:20px;height:20px"')}<input id="mq" type="search" placeholder="Where to?" value="${esc(S.mq||'')}" aria-label="Search events by name, venue or city" autocomplete="off"></label>
   <div class="hs" style="margin-top:10px;gap:8px">${chips.map(([c,l])=>`<button class="chip ${S.mchip===c?'on':''}" data-a="mchip" data-v="${c}">${tg(c,l)}</button>`).join('')}</div>
   <div class="mlist" id="mlist">${mapRowsHTML(rows)}</div>`;
  return `<div class="mapfull"><div class="mapfb">Loading map…</div><div id="exmap" data-keep style="position:absolute;inset:0"></div>
  <div class="mtop">${topBar(roundBtn('back','tab','Back to home','home')+roundBtn('ticket','tab','Tickets','tickets'))}</div>
  <div class="msheet ${max&&!sel?'max':''} ${sel?'msel':''}"><button class="mapfab" data-a="locateme" aria-label="Centre on my location"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="width:22px;height:22px"><circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><path d="M12 2v3.5M12 18.5V22M2 12h3.5M18.5 12H22"/></svg></button>${sel?'':`<button class="mgrab" data-a="mtoggle" aria-label="${max?'Collapse list':'Show nearby events'}"><i></i></button>`}<div id="mplayer" data-keep></div>${body}</div></div>`;
},
event(){
  const e=ev(),t=tierOf(e,S.tier),total=t.price*S.qty,max=Math.max(1,Math.min(8,t.left));
  return `<div style="position:relative;height:300px;background:#EDEFEA">
   <svg width="100%" height="300" viewBox="0 0 390 300" preserveAspectRatio="xMidYMid slice" style="display:block" aria-hidden="true"><rect width="390" height="300" fill="#EDEFEA"/><path d="M0 0H150C130 40 90 60 60 110C40 140 20 150 0 150Z" fill="#cfe2f4"/><rect x="250" y="70" width="110" height="70" rx="14" fill="#e0ebda"/><g stroke="#fff" stroke-width="12" stroke-linecap="round"><path d="M-10 170L400 120"/><path d="M200 -10L170 310"/><path d="M300 -10L360 310"/></g></svg>
   <div id="evmap" data-keep style="position:absolute;inset:0"></div></div>
  <div class="mtop">${topBar(roundBtn('nav','directions','Directions')+roundBtn('share','shareloc','Share event location')+roundBtn('back','back','Back'))}</div>
  <div style="position:relative;margin-top:-26px;background:#fff;border-radius:34px 34px 0 0;padding:22px 24px 40px;min-height:620px">
  <div class="row between"><b class="row" style="gap:8px;font-size:15px"><span style="width:28px;height:28px;border-radius:14px;background:#000;color:#fff;display:flex;align-items:center;justify-content:center">${svg('ticket','style="width:15px;height:15px"')}</span>${COUNTRIES[e.cc].n}</b>${e.going?`<span class="badge blk"><i class="dot"></i>${e.going} going</span>`:''}</div>
  <div style="position:relative;height:176px;border-radius:24px;overflow:hidden;margin-top:14px">${bg(e.g,e.img,900)}<div class="ovl"></div></div>
  <h1 class="title" style="font-size:31px;line-height:1.05;margin-top:14px">${esc(e.name)}</h1>
  <div class="mute" style="margin-top:10px;font-size:14px;font-weight:500">${fmtDate(e.iso)} · ${fmtTime(e.iso)} · ${e.venue}, ${e.city}</div>
  ${e.about?`<div style="font-size:14px;line-height:1.5;margin-top:14px;white-space:pre-line">${esc(e.about)}</div>`:''}
  ${(e.ticketUrl||e.own)?`<div style="display:grid;gap:8px;margin-top:16px">${e.tiers.map(x=>`<div class="trow" style="cursor:default"><div style="flex:1"><div style="font-weight:800;font-size:16px;letter-spacing:-.02em">${esc(x.name)}</div><div class="mute" style="font-size:12px;margin-top:2px">${esc(x.desc||'')}</div></div><div style="text-align:right"><div style="font-weight:800;font-size:18px;letter-spacing:-.02em">${tierPrice(e,x)}</div><div style="font-size:11px;font-weight:700;color:${x.left<1?'var(--red)':'var(--mute)'}">${tierState(x)}</div></div></div>`).join('')}</div>
  ${!allSold(e)?`<button class="btn" data-a="paydirect" data-v="${e.id}" style="margin-top:16px;background:#000;color:#fff">${svg('lock','data-tg style="width:17px;height:17px;flex:none"')}Checkout</button>`:''}
  ${e.ticketUrl?`<button class="btn sec" data-a="buy" style="margin-top:10px;background:var(--fill);color:#000">${svg('ticket','data-tg style="width:17px;height:17px;flex:none"')}${e.reserve?'Reserve my ticket':allSold(e)?'Sold out. See on Megaticket':'Checkout on Megaticket'}</button>`:''}
  ${e.tablesUrl?`<button class="btn sec" data-a="sitetables" data-v="${e.id}" style="margin-top:10px;background:var(--fill)">Book a table</button>`:''}
  <div class="mute row" style="justify-content:center;gap:6px;margin-top:10px;font-size:12px">${svg('lock','style="width:13px;height:13px"')}${e.own?'Tickets are sold securely by RnB Dancehall Lovers':'Tickets are sold securely on Megaticket'}</div>`
  :`<div class="mute" style="margin-top:16px;font-size:14px">Tickets for this night are not on sale in the app.</div>`}</div>`;
},
tickets(){
  const mine=S.tview==='mine',mineN=activeTix(),tags=[['buy','What’s on',0],['mine','My tickets',mineN]];
  const head=`${topBar(pageTitle('ticket','Tickets'))}<div class="htags rise" style="--i:1">${tags.map(([v,l,n])=>`<button data-a="tview" data-v="${v}" class="${(v==='mine')===mine?'on':''}" aria-pressed="${(v==='mine')===mine}">${l}${n?` <u>${n}</u>`:''}</button>`).join('')}</div>`;
  if(mine)return head+myTickets();
  const evs=EVENTS.filter(e=>(S.tcountry==='all'||e.cc===S.tcountry)&&e.tiers.some(t=>typeMatch(t,S.ttype)));
  const cc=[['all','Everywhere'],...[...new Set(EVENTS.map(e=>e.cc))].map(c=>[c,COUNTRIES[c].n])],tt=[['early','Early access'],['table','Tables'],['event','Event tickets']].filter(([c])=>EVENTS.some(e=>e.tiers.some(t=>typeMatch(t,c))));
  return head+`<div class="htags rise" style="--i:2">${cc.map(([c,l])=>`<button class="${S.tcountry===c?'on':''}" data-a="tcountry" data-v="${c}">${l}</button>`).join('')}${tt.map(([c,l])=>`<button class="${S.ttype===c?'on':''}" data-a="ttype" data-v="${S.ttype===c?'all':c}">${l}</button>`).join('')}</div>
  ${evs.length===1?`<div class="rise" style="--i:3">${eventCard(evs[0],true)}</div>`:evs.length?`<div class="evg rise" style="--i:3">${evs.map(e=>eventCard(e)).join('')}</div>`:'<div class="empty">No tickets match. Try another one.</div>'}`;
},
feed(){
  const v=S.fview,dark=v==='reels';
  const tabs=`<div class="ftxt">${[['posts','Posts'],['reels','Reels'],['music','Music']].map(([c,l])=>`<button data-a="fview" data-v="${c}" class="${v===c?'on':''}" aria-pressed="${v===c}">${l}</button>`).join('')}</div>`;
  const acts=roundBtn('plus','compose','New post or reel')+bell();
  if(v==='reels'){
    return `<div class="rtop">${topBar(acts,tabs)}</div>
    <div class="reels" id="reels">${S.reels.map(r=>reelHTML(r)).join('')}</div>`;
  }
  const head=topBar(acts,tabs);
  if(v==='music')return head+musicHTML();
  return head+`<div class="stries rise" style="--i:1;margin-top:16px">${STORIES.map(([n,g,im],i)=>`<button class="stry ${i===0&&!S.myStories.length?'me':''} ${storySeen(i)?'seen':''}" data-a="story" data-v="${i}" aria-label="${i===0?'Your story':'Story by '+esc(n)}"><span class="ringo"><span class="ringi">${bg(g,i===0&&S.myStories.length?storyPic(S.myStories[0]):im,200)}</span>${i===0?`<span class="plus" data-a="newstory" aria-label="Add to your story">${svg('plus','style="width:11px;height:11px;stroke-width:3.4"')}</span>`:''}</span><b>${esc(n)}</b></button>`).join('')}</div>
  ${`<div class="row rise" style="--i:1;gap:8px;margin-top:14px">${(S.who?[['all','All posts'],['following','Following']]:[]).map(([c,l])=>`<button class="chip ${S.ffeed===c?'on':''}" data-a="ffeed" data-v="${c}" aria-pressed="${S.ffeed===c}">${l}</button>`).join('')}<button class="chip row" data-a="pfind" style="gap:6px">${svg('search','style="width:16px;height:16px"')}Find people</button></div>`}
  ${(()=>{const fo=S.who&&S.ffeed==='following',vis=S.posts.filter(p=>!S.hidden[p.id]&&!S.blocked[p.u]&&(!fo||isMe(p)||follows(p.u))),sg=(S.sugs||[]).filter(n=>!follows(n)&&!S.sgx[n]&&!S.blocked[n]&&(canFollow(n)||!S.who)).slice(0,6).map(personOf);
   if(fo&&!vis.length)return `<div class="pempty"><div class="pcirc">${svg('userplus','style="width:26px;height:26px"')}</div><b>Nothing here yet</b><span>Posts from people you follow show up here.</span><button class="plink" data-a="pfind">Find people</button></div>`;
   const sug=sg.length?`<section class="sugg rise" style="--i:4"><div class="row between"><b class="hico">${hIc('userplus')}Suggested for you</b><button data-a="pfind" class="seeall">See all</button></div><div class="hs" style="gap:12px;margin:12px -20px 0 0;padding:0 20px 2px 0">${sg.map(q=>{const I=uinfo(q),ver=isOfficial(q[0]);return `<div class="suc"><button class="suo" data-a="puser" data-v="${esc(q[0])}" aria-label="Open ${esc(q[0])}">${q[3]?`<img src="${esc(q[3])}" alt="" loading="lazy" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">`:bg(q[2],isOfficial(q[0])?'m:24':'',700)}<span class="sus"></span></button><button class="sux" data-a="sux" data-v="${esc(q[0])}" aria-label="Dismiss">${svg('x','style="width:14px;height:14px"')}</button><div class="sut"><div class="sun"><b>${esc(q[0])}</b>${ver?`<i class="suv">${svg('check','style="width:11px;height:11px;stroke-width:3.4"')}</i>`:''}</div><div class="sud">${I.cat?esc(I.cat)+' · ':''}${esc(q[1])}</div><div class="row sur"><span class="sum">${svg('user','style="width:15px;height:15px"')}${fmtN(I.fol)}</span><span class="sum">${svg('grid','style="width:15px;height:15px"')}${userPosts(q[0]).length}</span><button class="suf" data-a="pfbtn" data-v="${esc(q[0])}">Follow ${svg('plus','style="width:15px;height:15px;stroke-width:2.6"')}</button></div></div></div>`}).join('')}</div></section>`:'';
   const shown=vis.slice(0,S.feedN||8);return shown.map((p,i)=>postHTML(p,i)+(i===1?sug:'')).join('')+(shown.length<2?sug:'')+`<div id="feedend" data-more="${vis.length>shown.length?1:0}" style="height:60px"></div>`})()}`;
},
shop(){
  const list=PRODUCTS.map((p,i)=>({...p,i})).filter(p=>S.cat==='all'||p.k===S.cat);
  return `${topBar(roundBtn('bag','cart','Cart, '+cartCount()+' items','',cartCount()),'')}
  <h1 class="hey rise" style="--i:1">Official merch</h1>
  <div class="htags rise" style="--i:1">${[['all','All'],['jerseys','Jerseys'],['caps','Caps'],['accessories','Accessories']].map(([c,l])=>`<button class="${S.cat===c?'on':''}" data-a="cat" data-v="${c}" aria-pressed="${S.cat===c}">${l}</button>`).join('')}</div>
  ${list.length?`<div class="prg rise" style="--i:2">${list.map(p=>`<div class="pr"><button class="pim" data-a="prod" data-v="${p.i}" aria-label="${esc(p.n)}">${bg(p.g,p.img,600)}</button><b>${esc(p.n)}</b><span class="${p.p?'prp':'mute'}">${p.p?'$'+p.p:'Ask for the price'}</span><button class="btn" data-a="prod" data-v="${p.i}">${p.inStock?p.p?'Add':'Enquire':'Sold out'}</button></div>`).join('')}</div>`:'<div class="empty">Nothing here yet.</div>'}`;
}
};
function exploreList(){const q=(S.q||'').trim().toLowerCase();return EVENTS.filter(e=>(S.genre==='all'||e.genre===S.genre||e.genre==='both')&&(!q||(e.name+' '+e.venue+' '+e.city+' '+COUNTRIES[e.cc].n).toLowerCase().includes(q)))}
const exCards=l=>l.map(x=>eventCard(x,l.length===1)).join('')||'<div class="mute" style="padding:20px 0">No events match. Try another search.</div>';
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
const ticketQrText=t=>t.own?SITE_ORIGIN+'/ticket/'+encodeURIComponent(t.code):t.code;
function activeTix(){return S.tix.filter(t=>!t.cancelled).length}
function myTickets(){
  if(!S.tix.length)return `<div class="rise" style="--i:2;margin-top:60px;text-align:center"><div style="width:72px;height:72px;border-radius:36px;background:#fff;margin:0 auto 16px;display:flex;align-items:center;justify-content:center;box-shadow:var(--sh-sm)">${svg('ticket','style="width:30px;height:30px"')}</div><h2 class="title" style="font-size:22px">No tickets yet</h2><p class="mute" style="margin:6px 0 18px;font-size:14px">Tickets you buy show up here with a QR code.</p><button class="btn" data-a="tview" data-v="buy" style="width:auto;padding:0 26px;margin:0 auto">${svg('ticket','data-tg style="width:17px;height:17px;flex:none"')}Browse tickets</button></div>`;
  return `<div class="hs rise" style="--i:2;margin-top:16px;margin-right:-20px;padding-bottom:46px;margin-bottom:-26px">${S.tix.map(t=>{
    const e=EVENTS.find(x=>x.id===t.ev);if(!e)return `<div class="tkw tkgone"><div class="tkh tkt" style="display:flex;flex-direction:column;justify-content:center;text-align:center;padding:24px"><b class="title" style="font-size:20px">Event cancelled</b><p class="mute" style="font-size:13px;margin-top:6px">The organiser cancelled this event. Ticket ${esc(t.id)} was refunded.</p></div></div>`;
    const tr=e.tiers.find(x=>x.id===t.tier)||e.tiers[0],used=t.status==='used';
    return `<div class="tkw">
    <div class="tkh tkt"><div style="position:relative;height:112px;border-radius:20px;overflow:hidden">${bg(e.g,e.img)}<div class="ovl"></div><span class="badge blk" style="position:absolute;left:12px;bottom:12px">${esc(tr.name)}${tr.type==='table'?' · admits 4':''}</span>${used?'<span class="badge" style="position:absolute;right:12px;top:12px;background:#d92d20;color:#fff">Used</span>':t.cancelled?'<span class="badge" style="position:absolute;right:12px;top:12px;background:#5f5f6b;color:#fff">Cancelled</span>':''}</div>
    <div class="row between" style="margin-top:14px;padding:0 6px;gap:8px"><div class="title" style="font-size:19px;line-height:1.1;flex:1">${esc(e.name)}</div><div class="title" style="font-size:19px;text-align:right">${e.city}</div></div></div>
    <div class="tkh tkb"><div style="position:absolute;left:30px;right:30px;top:0;border-top:2px dashed #D6D9E2"></div>
    <div style="position:absolute;left:14px;right:14px;top:22px">
     <div class="row between"><b class="title" style="font-size:28px">${fmtTime(e.iso)}</b><span class="mute" style="font-size:13px;font-weight:700">6h</span><b class="title" style="font-size:28px">${fmtTime(e.iso,6)}</b></div>
     <div class="row between mute" style="margin-top:2px;font-size:13px"><span>${fmtDate(e.iso)}</span><span>${e.venue}</span></div>
     <button data-a="qrbig" data-v="${t.id}" class="qrbox" aria-label="Enlarge QR code" style="display:block;margin-top:16px;${used||t.cancelled?'opacity:.2;filter:grayscale(1);pointer-events:none':''}">${RDLQR.svg(ticketQrText(t))}</button>
     <div class="mute" style="margin-top:10px;text-align:center;font-size:12px;letter-spacing:.14em">${t.id}</div>
     <div class="mute" style="margin-top:2px;text-align:center;font-size:12px">${t.cancelled?'Cancelled '+fmtDate(new Date(t.cancelled).toISOString()):'Tap the code to enlarge'}</div></div></div></div>`}).join('')}</div>`;
}

/* ----- feed pieces ----- */
var postHTML;
function reelHTML(r){
  const liked=isLiked(r.id);
  return `<section class="reel" data-rid="${r.id}" data-yt="${r.yt||''}"><div style="position:absolute;inset:0">${r.yt?`<div class="ph" style="background:${r.g}"></div><img class="phimg" src="https://i.ytimg.com/vi/${r.yt}/hq2.jpg" alt="" loading="lazy" decoding="async">`:bg(r.g,r.img,700)}</div>
  ${r.media?`<video src="${r.media}" loop muted playsinline data-reel style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:${r.css||'none'}"></video>`:''}
  <div class="yt" data-keep style="position:absolute;inset:0;overflow:hidden"></div>
  <div class="rtap" data-a="reeltap" data-v="${r.id}" role="button" tabindex="0" aria-label="Toggle sound"></div>
  <div class="ovl" style="pointer-events:none;background:linear-gradient(to top,rgba(0,0,0,.78),rgba(0,0,0,0) 42%)"></div>
  ${r.yt&&S.rmuted?`<span class="badge blk" style="position:absolute;left:50%;top:84px;transform:translateX(-50%);z-index:2;pointer-events:none;height:30px;font-size:12px">Sound off · tap the speaker</span>`:''}
  <div class="ract"><button data-a="like" data-v="${r.id}" aria-label="Like" aria-pressed="${liked}"><span class="heart ${liked?'on':''}" style="display:flex;color:${liked?'#ff5a5f':'#fff'}">${svg('heart',`style="fill:${liked?'currentColor':'none'}"`)}</span>${k(nLikes(r.id))}</button><button data-a="comments" data-v="${r.id}" aria-label="Comments">${svg('chat')}${k(nCmts(r.id))}</button><button data-a="sharepost" aria-label="Share">${svg('share')}</button></div>
  <div class="rinfo" style="position:absolute;left:16px;right:80px;bottom:112px"><div class="row" style="gap:8px"><b data-a="puser" data-v="${esc(r.u)}" style="font-size:15px;color:#fff;cursor:pointer">${esc(dispName(r))}</b></div><div style="margin-top:8px;font-size:14px;line-height:1.35;color:#fff">${rich(r.cap||'')}</div>
  </div></section>`;
}
function musicHTML(){
  const M=RDLMusic,h=new Date().getHours(),hi=h<12?'Good morning':h<18?'Good afternoon':'Good evening';
  const segs=[['all','All'],['rnb','R&B'],['dancehall','Dancehall']];

  const GR=[G.a,G.b,G.c,G.d];
  const vis=S.mf==='all'?PLAYLISTS:PLAYLISTS.filter(p=>p.k===S.mf);
  const mixes=vis.map(p=>{const on=S.pl===p.id;
    return `<button class="mix ${on?'on':''}" data-a="plopen" data-v="${p.id}" aria-label="Open ${esc(p.n)}"><span class="mixc">${bg(p.g,p.img,420)}${on?'<i class="eq mixeq"><u></u><u></u><u></u></i>':''}</span><b>${esc(p.n)}</b><em>${esc(p.d)}</em></button>`}).join('');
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
    body=`<h2 class="spt">${hIc('mic')}Featured artists</h2><div class="sph rks">${artists}</div>
    <h2 class="spt">${hIc('play')}Start with these</h2><div class="sgs">${songs}</div>
    ${more?`<h2 class="spt">${hIc('music')}More to play</h2><div class="sph">${more}</div>`:''}`;
  }else if(M.state==='err'){
    body=`<div class="mnote"><b>Songs could not load</b><span>Check your connection and try again.</span><button class="btn" data-a="musicretry" style="height:40px;margin-top:10px;padding:0 18px;border-radius:20px;background:#000;color:#fff;font-weight:700">${svg('refresh','data-tg style="width:17px;height:17px;flex:none"')}Retry</button></div>`;
  }else{
    body=`<h2 class="spt">${hIc('mic')}Featured artists</h2><div class="sph">${[0,1,2].map(()=>'<div class="skel" style="flex:none;width:150px;height:210px;border-radius:22px"></div>').join('')}</div>
    <h2 class="spt">${hIc('play')}Start with these</h2>${[0,1,2,3].map(()=>'<div class="skel" style="height:50px;margin-bottom:12px;border-radius:12px"></div>').join('')}`;
  }
  return `<div class="spf rise" style="--i:1">
  <div class="htags" role="tablist">${segs.map(([c,l])=>`<button class="${S.mf===c?'on':''}" data-a="mf" data-v="${c}" role="tab" aria-selected="${S.mf===c}">${l}</button>`).join('')}</div>
  <h1 class="hey">${hi}. Press play.</h1>
  <h2 class="spt" style="margin-top:26px">${hIc('music')}Top mixes</h2><div class="sph mixes">${mixes}</div>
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
function classesFor(name){return{nopad:name==='event'||name==='map',mapmode:name==='map',reelmode:name==='feed'&&S.fview==='reels'}}
function applyClasses(el,name){const c=classesFor(name);for(const x in c)el.classList.toggle(x,c[x])}
function updateNav(){
  const tabs=['home','map','feed','tickets','shop','profile'],nav=$('#nav');
  const icons={home:'home',tickets:'ticket',map:'map',feed:'reels',shop:'bag',profile:'user'},labels={home:'Home',tickets:'Tickets',map:'Map',feed:'Feed',shop:'Merch',profile:'Profile'};
  const act=tabs.includes(S.screen)?S.screen:((S.stack||[]).find(x=>tabs.includes(x))||'home');
  const n={tickets:activeTix(),shop:cartCount()};
  const html=tabs.map(t=>`<button data-a="tab" data-v="${t}" class="${act===t?'on':''}" aria-label="${labels[t]}" ${act===t?'aria-current="page"':''}>${svg(icons[t])}${n[t]?`<i class="cbadge">${n[t]}</i>`:''}</button>`).join('');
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
function tab(n){if(typeof closeAllPages==='function'&&document.querySelector('.ppage'))closeAllPages();if(S.sheet)closeSheet(true);if(typeof dr!=='undefined'&&dr)closeDirections();if(typeof tk!=='undefined'&&tk)closeTrack();if(n==='tickets'&&typeof syncOwnOrders==='function')syncOwnOrders();if(n===S.screen&&S.stack.length<=1)return;S.stack=[n];mount(n,'tab')}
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
    const el=RDLMap.pinEl(e.g,lowest(e)?money(e.cc,lowest(e)):'On sale',e.img?phUrl(e.img,160):'');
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
/* The official account's own videos come first. */
const reelMix=()=>[...shuf(SAMPLE_REELS.filter(r=>r.off)),...shuf(SAMPLE_REELS.filter(r=>!r.off))];
const shuf=l=>{const x=l.slice();for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x};
function freshReels(){reelGen++;S.reels=(S.mreels||[]).concat(reelMix().map(r=>({...r,id:r.id+'~'+reelGen})))}
function moreReels(){reelGen++;const add=reelMix().map(r=>({...r,id:r.id+'~'+reelGen}));S.reels.push(...add);const root=$('#reels');if(!root)return;root.insertAdjacentHTML('beforeend',add.map(r=>reelHTML(r)).join(''));root.querySelectorAll('.reel').forEach(x=>reelIO&&reelIO.observe(x))}
function observeReels(){
  const root=$('#reels');if(!root)return;
  if(reelIO)reelIO.disconnect();
  reelIO=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting&&en.intersectionRatio>.6){loadReel(en.target);if(en.target===root.lastElementChild&&S.reels.length<200)moreReels()}else if(!en.isIntersecting||en.intersectionRatio<.2)unloadReel(en.target)}),{root,threshold:[0,.2,.6]});
  root.querySelectorAll('.reel').forEach(r=>reelIO.observe(r));
}

/* ---------- sheets / modals / toasts ---------- */
let sheetEl=null;
function sheetHTML(){
  const s=S.sheet;if(!s)return '';
  if(s.type==='cart'){
    return `${S.cart.length?`<div class="list">${S.cart.map((i,n)=>`<div><span style="width:48px;height:48px;border-radius:14px;background:${i.g};flex:none"></span><div style="flex:1"><div style="font-weight:700;font-size:15px">${i.n}</div><div class="mute" style="font-size:13px">${i.size==='One size'?'One size':'Size '+i.size}${i.color?' · '+i.color:''} · $${i.p}</div></div><div class="row" style="gap:10px"><button class="circ" style="width:34px;height:34px;box-shadow:none;border:1px solid var(--line)" data-a="cq" data-v="${n}:-1" aria-label="Less">${svg('minus','style="width:16px;height:16px"')}</button><b>${i.q}</b><button class="circ" style="width:34px;height:34px;box-shadow:none;border:1px solid var(--line)" data-a="cq" data-v="${n}:1" aria-label="More">${svg('plus','style="width:16px;height:16px"')}</button></div></div>`).join('')}</div>
    <div class="row between" style="margin:12px 0;font-size:17px;font-weight:800"><span>Total</span><span>$${cartTotal()}</span></div><button class="btn" data-a="checkout-cart">${svg('lock','data-tg style="width:17px;height:17px;flex:none"')}Checkout</button>`:`<div class="mute" style="padding:30px 0;text-align:center">Your cart is empty. Add some merch.</div><button class="btn sec" data-a="close">${svg('bag','data-tg style="width:17px;height:17px;flex:none"')}Keep shopping</button>`}`;
  }
  if(s.type==='filters'){
    const n=exploreList().length;
    return `<h2 class="sh-title">Filters</h2><div class="mute" style="font-size:13px;font-weight:700;margin-bottom:8px">GENRE</div><div class="row" style="gap:8px;flex-wrap:wrap">${[['all','All'],['rnb','R&B'],['dancehall','Dancehall']].map(([c,l])=>`<button class="chip ${S.genre===c?'on':''}" data-a="genre" data-v="${c}">${tg(c,l)}</button>`).join('')}</div>
    <div style="height:18px"></div><button class="btn" data-a="close">${svg('search','data-tg style="width:17px;height:17px;flex:none"')}Show ${n} event${n===1?'':'s'}</button>`;
  }
  if(s.type==='notif')return notifSheet();
  if(s.type==='share')return `<h2 class="sh-title">Share</h2><div style="display:grid;gap:8px">${[['Copy link','Link copied'],['Send to a friend','Link copied. Send it to your crew']].map(([l,m])=>`<button class="pay" data-a="shareopt" data-v="${m}">${l}</button>`).join('')}</div>`;
  if(s.type==='vibe')return `<h2 class="sh-title">Plan my night</h2><div style="display:grid;gap:8px">${EVENTS.length?EVENTS.slice(0,4).map(e=>`<button class="pay" data-a="vibepick" data-v="${e.id}"><span>${esc(e.name)}<br><span class="mute" style="font-weight:500;font-size:13px">${fmtDate(e.iso)} · ${esc(e.venue)}, ${esc(e.city)}</span></span><span style="margin-left:auto">${svg('arrow')}</span></button>`).join(''):'<div class="mute" style="padding:12px 0">No upcoming events right now.</div>'}</div>`;
  if(s.type==='qrbig'){
    const t=S.tix.find(x=>x.id===s.id);if(!t)return '';
    const e=EVENTS.find(x=>x.id===t.ev);
    return `<h2 class="sh-title" style="text-align:center">${esc(e.name)}</h2><div style="width:min(280px,100%);aspect-ratio:1;margin:0 auto;border-radius:20px;overflow:hidden;border:1px solid var(--line);padding:10px">${RDLQR.svg(ticketQrText(t))}</div><div class="mute" style="text-align:center;margin:12px 0 4px;font-size:13px;letter-spacing:.14em">${t.id}</div><div class="mute" style="text-align:center;font-size:13px">Show this code at the gate. Each code works once.</div>`;
  }
  if(s.type==='shareloc'){
    const e=EVENTS.find(x=>x.id===s.ev);if(!e)return '';
    return `<h2 class="sh-title">Share event location</h2>
    <div class="row" style="gap:12px;background:var(--fill);border-radius:var(--r-md);padding:10px;margin-bottom:14px"><span style="position:relative;width:64px;height:64px;border-radius:14px;overflow:hidden;flex:none">${bg(e.g,e.img,200)}</span><div style="min-width:0"><div style="font-weight:800;font-size:16px;letter-spacing:-.02em">${esc(e.name)}</div><div class="mute" style="font-size:13px">${e.venue}, ${e.city}</div><div class="mute" style="font-size:12px">${fmtDate(e.iso)} · ${fmtTime(e.iso)}</div></div></div>
    <div class="mute" style="font-size:13px;margin:0 2px 12px;line-height:1.4">Your friend gets a map link that opens in Google Maps or Apple Maps. No app needed.</div>
    <div style="display:grid;gap:8px"><button class="pay" data-a="shnative" data-v="${e.id}">${svg('share','style="width:20px;height:20px"')}Share with friends</button><button class="pay" data-a="shwa" data-v="${e.id}">${svg('chat','style="width:20px;height:20px"')}Send on WhatsApp</button><button class="pay" data-a="shcopy" data-v="${e.id}">${svg('link','style="width:20px;height:20px"')}Copy map link</button><a class="pay" href="${mapLink(e)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;color:inherit">${svg('pin','style="width:20px;height:20px"')}Open in maps</a></div>`;
  }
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
  if(s.type==='tixwait'){
    const w=S.tw||{},ph=w.status==='failed'||w.status==='cancelled';
    const how=ph?esc(w.error||'The payment did not go through. You have not been charged.'):w.manual?esc(w.manual):'Your tickets are held for you. We send the card payment link to your WhatsApp.';
    return `<h2 class="sh-title">${ph?'Payment not completed':'Waiting for payment'}</h2><div class="mute" style="font-size:14px;margin:-6px 0 12px">${esc(w.title||'')} · ${money('ZW',(w.total||0)/100)}</div>
    <div style="font-size:15px;line-height:1.5;padding:14px;border-radius:16px;background:var(--fill)">${how}</div>
    ${ph?`<button class="btn" data-a="close" style="margin-top:16px">Close</button>`:`${/^https:\/\/([a-z0-9-]+\.)*(paynow\.co\.zw|pesepay\.com)\//.test(w.pay_url||'')?`<a class="btn" href="${esc(w.pay_url)}" target="_blank" rel="noopener noreferrer" style="margin-top:14px;text-decoration:none">Checkout · ${money('ZW',(w.total||0)/100)}</a>`:''}<div class="mute" style="font-size:13px;margin-top:12px;text-align:center">This screen updates by itself. Your tickets go to My tickets once the payment is confirmed.</div><button class="btn sec" data-a="close" style="margin-top:12px;background:var(--fill);color:#000">Hide this, keep waiting</button>`}`;
  }
  if(s.type==='paydirect'){
    const e=EVENTS.find(x=>x.id===s.id);if(!e)return '';const d=S.pd||{};
    const tiers=e.tiers.filter(t=>!t.unknown);
    const selT=tiers.find(t=>t.id===d.tier)||tiers[0];
    const amt=selT?money(e.cc,selT.price*(d.qty||1)):'';
    return `<h2 class="sh-title">Checkout</h2><div class="mute" style="font-size:14px;margin:-6px 0 12px">${esc(e.name)} · ${fmtDate(e.iso)}</div>
    ${e.own?'':`<div style="padding:14px;border-radius:16px;background:var(--fill);font-size:14px;line-height:1.45;margin-top:4px">Direct payment for this night is not open yet. Prices are being set by the organiser. You can still get tickets on Megaticket.</div><button class="btn sec" data-a="buy" style="margin-top:12px;background:var(--fill);color:#000">Checkout on Megaticket</button>`}
    ${tiers.length?`<div class="row" style="gap:8px;flex-wrap:wrap">${tiers.map(t=>`<button class="chip ${d.tier===t.id?'on':''}" data-a="pdtier" data-v="${t.id}" ${t.left<1?'disabled style="opacity:.45"':''}>${esc(t.name)} · ${tierPrice(e,t)}</button>`).join('')}</div>`:''}
    ${e.own?`<div class="row" style="gap:10px;margin-top:14px;align-items:center"><b style="flex:1">Tickets</b><button class="circ" data-a="pdqty" data-v="-1" aria-label="One less">${svg('minus')}</button><b aria-live="polite" style="min-width:24px;text-align:center">${d.qty||1}</b><button class="circ" data-a="pdqty" data-v="1" aria-label="One more">${svg('plus')}</button></div>
    
    <input id="pdname" class="cfld" autocomplete="name" placeholder="Full name" value="${esc(d.name||'')}" style="margin-top:14px" aria-label="Full name">
    <input id="pdphone" class="cfld" type="tel" inputmode="tel" autocomplete="tel" placeholder="Mobile number, e.g. 0771 234 567" value="${esc(d.phone||'')}" style="margin-top:8px" aria-label="Mobile number">
    <input id="pdemail" class="cfld" type="email" autocomplete="email" placeholder="Email for your ticket" value="${esc(d.email||'')}" style="margin-top:8px" aria-label="Email">
    ${d.err?`<div role="alert" style="color:#d4183d;font-size:14px;margin-top:10px">${esc(d.err)}</div>`:''}
    ${cardAsk()}
    <button class="btn" data-a="pdgo" ${d.busy||!payReady()?'disabled':''} style="margin-top:14px;height:54px">${svg('lock','data-tg style="width:17px;height:17px;flex:none"')}${d.busy?'Starting payment...':'Checkout'+(amt?' · '+amt:'')}</button>`:''}`;
  }
  if(s.type==='paymerch'){
    const d=S.pm||{items:[]},tot=d.items.reduce((a,i)=>a+i.q*i.p,0),fld=(id,ph,v,ex,st)=>`<input id="${id}" class="cfld" ${ex||''} placeholder="${ph}" value="${esc(v||'')}" style="margin-top:8px" aria-label="${ph}">`;
    return `<h2 class="sh-title">Checkout</h2>
    <div class="list" style="margin-top:-2px">${d.items.map(i=>`<div><div style="flex:1"><div style="font-weight:700;font-size:15px">${esc(i.n)}</div><div class="mute" style="font-size:13px">${i.size&&i.size!=='One size'?'Size '+esc(i.size)+' · ':''}Qty ${i.q}</div></div><b>${i.p?'$'+(i.p*i.q):'Price soon'}</b></div>`).join('')}</div>
    <div class="row between" style="margin:10px 0;font-size:17px;font-weight:800"><span>Total</span><span>$${tot}</span></div>
    
    ${fld('pmname','Full name',d.name,'autocomplete="name"')}${fld('pmphone','Mobile number, e.g. 0771 234 567',d.phone,'type="tel" inputmode="tel" autocomplete="tel"')}${fld('pmemail','Email for your receipt',d.email,'type="email" autocomplete="email"')}${fld('pmcity','City',d.city,'autocomplete="address-level2"')}${fld('pmaddr','Delivery address',d.address,'autocomplete="street-address"')}
    ${d.err?`<div role="alert" style="color:#d4183d;font-size:14px;margin-top:10px">${esc(d.err)}</div>`:''}
    ${cardAsk()}
    <button class="btn" data-a="pmgo" ${d.busy||!payReady()||d.items.some(i=>!i.p)?'disabled':''} style="margin-top:14px;height:54px">${svg('lock','data-tg style="width:17px;height:17px;flex:none"')}${d.busy?'Starting payment...':'Checkout'+(tot?' · $'+tot:'')}</button>`;
  }
  if(s.type==='success'){
    const m=s.msg||{};
    const later=m.cta==='viewticket'?`<button class="btn sec" data-a="close" style="margin-top:8px">${svg('clk','data-tg style="width:17px;height:17px;flex:none"')}Later</button>`:'';
    // Payments show the receipt slip (see receipt.js); everything else shows the seal.
    if(m.receipt)return `${RDLReceipt.html(m.receipt)}<button class="btn" data-a="${m.cta}">${m.ctaLabel}</button>${later}`;
    return `<div class="sucbadge"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="${seal()}" fill="#000"/><path d="M33 51.5l11.5 11.5L68 37" fill="none" stroke="#fff" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/></svg></div><h2 class="title" style="font-size:24px">${m.title}</h2><p class="mute" style="margin:8px 0 22px;font-size:14px;line-height:1.45">${m.body}</p><button class="btn" data-a="${m.cta}">${m.ctaLabel}</button>${later}`;
  }
  return '';
}
/* Lists and menus open as a whole page with the logo, the title and a close button; short choices stay at the bottom. */
const FULL={notif:'Notifications',cart:'Your cart',pmenu:'Menu',acct:'Accounts'};
function openSheet(type,extra={}){
  closeSheet(true);
  S.sheet={type,...extra};
  const L=$('#layer'),w=document.createElement('div'),modal=type==='success';
  w.className='sheet-wrap';w.style.cssText='position:absolute;inset:0';
  w.innerHTML=`<div class="scrim" data-a="${modal?'noop':'close'}"></div><div class="${modal?'modal':'sheet'}${type==='player'?' sq':''}${FULL[type]?' full':''}" role="dialog" aria-modal="true" aria-label="${({evinfo:'Event details',product:'Product',cart:'Your cart',comments:'Comments',share:'Share',pmore:'Post options',delacct:'Delete my account',filters:'Filters',notif:'Notifications',pmenu:'Menu',dm:'Messages',umore:'Profile options',player:'Now playing',success:'Done',qrbig:'Ticket QR code',shareloc:'Share location',vibe:'Plan my night'})[type]||'Dialog'}">${modal?'':FULL[type]?`<div class="shh">${logo(LOGO_H)}<b>${FULL[type]}</b><button class="circ" data-a="close" aria-label="Close">${svg('x')}</button></div>`:'<div class="grab" aria-hidden="true"></div>'}<div class="sbody">${sheetHTML()}</div></div>`;
  L.appendChild(w);sheetEl=w;
  const sc=w.firstChild,box=w.lastChild;
  if(modal)box.style.transform='translate(-50%,-50%)';
  if(!REDUCED){
    sc.animate([{opacity:0},{opacity:1}],{duration:300,easing:'ease-out',fill:'both'});
    box.animate(modal?[{opacity:0,transform:'translate(-50%,-50%) scale(.85)'},{opacity:1,transform:'translate(-50%,-50%) scale(1)'}]:[{transform:'translateY(100%)'},{transform:'translateY(0)'}],{duration:modal?380:460,easing:modal?POP:SP,fill:'both'});
  }
  if(!modal&&!FULL[type])dragDismiss(w,box);
}
function refreshSheet(){if(!sheetEl)return;patch($('.sbody',sheetEl),sheetHTML())}
function closeSheet(instant){
  const w=sheetEl;if(!w)return;sheetEl=null;S.sheet=null;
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
/* ---------- story comments ---------- */
/* Our own ticket checkout: while an order waits for payment the app asks the website every few seconds.
   When it is paid, each ticket code goes into My tickets (the QR code is the ticket code, checked at the door). */
let _wo=null;
async function checkOrder(o){
  const t=typeof RDLAuth!=='undefined'&&RDLAuth.token?RDLAuth.token():'';
  if(!t)return null;
  try{const r=await fetch(SITE_ORIGIN+'/api/app/ticket-orders/'+encodeURIComponent(o.ref),{cache:'no-store',headers:{Authorization:'Bearer '+t}});if(!r.ok)return null;return await r.json()}catch(e){return null}
}
function addOwnTickets(o,j){
  const have=new Set(S.tix.map(t=>t.id));const list=(j.tickets&&j.tickets.length?j.tickets:(j.ticket_codes||[]).map(c=>({code:c})));let n=0;
  list.forEach(t=>{const c=t&&t.code;if(!c||have.has(c))return;S.tix.unshift({id:c,code:c,ev:o.ev,tier:o.tier,real:true,own:true,ref:o.ref,status:t.status,at:Date.now()});have.add(c);n++});
  if(n){store('rdl_tix2',S.tix.slice(0,60))}
  return n;
}
/* Pull the signed-in account's website orders into My tickets, so tickets bought
   on rnbdancehalllovers.co.zw appear here too (and on any device). */
async function syncOwnOrders(){
  const t=typeof RDLAuth!=='undefined'&&RDLAuth.token?RDLAuth.token():'';
  if(!t)return;
  try{
    const r=await fetch(SITE_ORIGIN+'/api/app/orders',{cache:'no-store',headers:{Authorization:'Bearer '+t}});
    if(!r.ok)return;
    const j=await r.json(),byId=new Map(S.tix.map(x=>[x.id,x]));let n=0,changed=false;
    for(const o of j.orders||[]){
      if(o.kind!=='ticket')continue;
      const e=EVENTS.find(x=>x.id===o.event_id);if(!e)continue;
      const tier=(e.tiers.find(x=>x.own)||e.tiers[0]||{}).id;
      for(const t of o.tickets||[]){
        const c=t&&t.code;if(!c)continue;
        const ex=byId.get(c);
        if(ex){if(ex.status!==t.status){ex.status=t.status;changed=true}}
        else{S.tix.unshift({id:c,code:c,ev:e.id,tier,real:true,own:true,ref:o.ref,status:t.status,at:Date.parse(o.paid_at||o.created_at)||Date.now()});byId.set(c,S.tix[0]);n++}
      }
    }
    if(n||changed){store('rdl_tix2',S.tix.slice(0,60));if(S.screen==='tickets'||S.screen==='profile')rerender();if(typeof updateNav==='function')updateNav()}
  }catch(e){}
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
        if(n){const b=load('rdl_buyer',{}),tid=(j.ticket_codes&&j.ticket_codes[0])||o.ref;S.tview='mine';closeSheet(true);setTimeout(()=>openSheet('success',{msg:{cta:'gomine',ctaLabel:'See my tickets',receipt:{idLabel:'TICKET ID',id:tid,amountText:j.total_cents?money('ZW',j.total_cents/100):'',whenText:rcWhen(),payer:b.name||'You',payLine:j.pay_method==='card'?'Visa / Mastercard':(b.phone||''),code:tid,title:'Thank you!',sub:n+' ticket'+(n===1?'':'s')+' added to My tickets. Show the QR code at the door.'}}}),200)}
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
function scmPaint(){if(!sv)return;const w=sv.w,fr=storyFrames(sv.u)[sv.f],list=S.comments[keyOf(fr.id)]||[],n=w.querySelector('.scmb i');if(n)n.textContent=nCmts(fr.id)||'';
  const l=w.querySelector('.scml');if(l)l.innerHTML=list.length?list.map(c=>`<div class="scmr">${c.mine?avatar(32,false):pAv(gradFor(nameOf(c.author)),nameOf(c.author),32)}<div><b>${esc(c.mine?S.prof.handle:nameOf(c.author))}</b><small>${ago(Date.parse(c.at))}</small><div>${esc(c.text)}</div></div></div>`).join(''):'<div class="scmempty">No comments yet. Start the conversation.</div>';
  if(l)l.scrollTop=l.scrollHeight}
function scmShow(on){if(!sv)return;const p=sv.w.querySelector('.scmts');p.hidden=!on;sv.w.classList.toggle('cmopen',on);if(on){sv.pause();scmPaint();const id=storyFrames(sv.u)[sv.f].id;loadComments(id).then(()=>scmPaint())}else sv.resume()}
/* ---------- story viewer (Instagram style) ---------- */
let sv=null;
const storyFrames=u=>u===0&&S.myStories.length?S.myStories:STORY_FR[u]||[];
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
      this.u=u;this.f=f;
      const fr=storyFrames(u),[nm,g]=STORIES[u],w=this.w;
      const F=fr[f];if(!F)return closeStory();
      S.seen[F.id]=true;{const k=Object.keys(S.seen);if(k.length>300)k.slice(0,k.length-300).forEach(x=>delete S.seen[x])}store('rdl_seen',S.seen);setTimeout(scmPaint,0);
      $('.sbg',w).innerHTML=F.type==='text'?`<div style="position:absolute;inset:0;background:${F.bg};display:flex;align-items:center;justify-content:center;padding:32px;text-align:center"><b style="font-size:32px;line-height:1.15;color:#fff;letter-spacing:-.02em">${esc(F.body||'')}</b></div>`
        :`<div class="ph" style="background:${g}"></div>${F.type==='video'?`<video src="${F.url}" autoplay muted loop playsinline style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:${F.css||'none'}"></video>`:`<img src="${F.url}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:${F.css||'none'}">`}`;
      $('.sbars',w).innerHTML=fr.map((_,j)=>`<i><b style="${j<f?'width:100%':''}"></b></i>`).join('');
      $('.shead',w).innerHTML=`<div class="row" style="gap:10px"><span class="sav"><i>${bg(g,u===0?storyPic(S.myStories[0]):STORIES[u][2],120)}</i></span><b style="font-size:14px">${u===0?'Your story':esc(nm)}</b><span style="font-size:13px;opacity:.7">${F.ts?relAgo(F.ts):STORY_AGO[u]}</span></div>${F.mine?`<button data-a="storydel" data-v="${F.id}" aria-label="Delete this story" style="width:44px;height:44px;margin-left:auto;display:flex;align-items:center;justify-content:center;color:#fff">${svg('trash')}</button>`:memberPost(F.id)?`<button data-a="storyrep" data-v="${F.id}" aria-label="Report this story" style="width:44px;height:44px;margin-left:auto;display:flex;align-items:center;justify-content:center;color:#fff">${svg('flag')}</button>`:''}<button data-a="storyclose" aria-label="Close story" style="width:44px;height:44px;display:flex;align-items:center;justify-content:center;color:#fff">${svg('x')}</button>`;
      $('.scap',w).textContent=F.text||'';
      {const old=w.querySelector('.slink');if(old)old.remove();const se=F&&F.ev?EVENTS.find(e=>e.id===F.ev):null;
       if(se){const b=document.createElement('button');b.className='slink';b.dataset.a='evinfo';b.dataset.v=se.id;b.innerHTML=svg('ticket','style="width:18px;height:18px"')+'Get tickets · '+esc(se.name);w.appendChild(b)}
       {const om=w.querySelector('.smus');if(om)om.remove();if(F&&F.track){const b=document.createElement('button');b.className='smus';b.dataset.a='smusic';b.innerHTML=svg('music','style="width:16px;height:16px"')+esc(F.track.title)+' · '+esc(F.track.artist);w.appendChild(b)}}}
      this.heart();
      const b=$('.sbars i:nth-child('+(f+1)+') b',w);
      if(this.anim){this.anim.onfinish=null;this.anim.cancel()}
      this.anim=b.animate([{width:'0%'},{width:'100%'}],{duration:5000,easing:'linear',fill:'forwards'});
      const me=this;this.anim.onfinish=()=>{if(sv===me)me.next()};
      if(document.activeElement&&document.activeElement.id==='srep')this.anim.pause();
    },
    heart(){const F=storyFrames(this.u)[this.f],on=!!F&&isLiked(F.id);$('#sheart',this.w).innerHTML=svg('heart',`style="width:26px;height:26px;fill:${on?'#ff3b5c':'none'};color:${on?'#ff3b5c':'#fff'}"`)}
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

/* ---------- directions to the event ---------- */
let dr=null;
const gmapsDir=e=>`https://www.google.com/maps/dir/?api=1&destination=${e.lat},${e.lng}`;
const fmtDist=m=>m>=1000?(m/1000).toFixed(m>=10000?0:1)+' km':Math.max(10,Math.round(m/10)*10)+' m';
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
  <div style="height:5px;border-radius:3px;background:var(--fill);margin:14px 0 10px;overflow:hidden"><b id="tk-bar" style="display:block;height:100%;width:0;background:#000;border-radius:3px;transition:width .5s linear"></b></div>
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
      if(u.far){eta.textContent=Math.round(u.remaining/1000).toLocaleString('en-GB');$('#tk-unit',w).textContent='km away';$('#tk-dist',w).textContent='You are far from this venue';$('#tk-arr',w).textContent='';return}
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
RDLMusic.onchange=()=>{renderPlayer();if(S.screen==='feed')rerender();if(S.sheet&&S.sheet.type==='player')refreshSheet()};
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
  paydirect:v=>{const e=EVENTS.find(x=>x.id===+v);if(!e)return;const sv0=load('rdl_buyer',{}),acct=(typeof RDLAuth!=='undefined'&&RDLAuth.user)?RDLAuth.user():null;
    const pick=S.ev===e.id&&e.tiers.find(t=>t.id===S.tier&&!t.unknown&&t.left>0);S.pd={ev:e.id,tier:(pick||e.tiers.find(t=>!t.unknown&&t.left>0)||{}).id,qty:pick?S.qty||1:1,method:'card',name:acct?.name||sv0.name||'',phone:acct?.phone||sv0.phone||'',email:acct?.email||sv0.email||''};closeSheet(true);openSheet('paydirect',{id:e.id})},
  pdtier:v=>{S.pd.tier=v;refreshSheet()},
  pdqty:v=>{pdKeep();S.pd.qty=Math.max(1,Math.min(10,(S.pd.qty||1)+(+v)));refreshSheet()},
  pdmethod:v=>{pdKeep();S.pd.method=v;refreshSheet()},
  pdgo:async()=>{const d=S.pd;if(!d||d.busy||!payReady())return;pdKeep();d.err='';
    const token=typeof RDLAuth!=='undefined'&&RDLAuth.token?RDLAuth.token():'';
    if(!token){sessionStorage.setItem('rdl_resume_pay',String(d.ev));closeSheet(true);RDLAuth.show();return}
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
      const r=await fetch(SITE_ORIGIN+'/api/app/ticket-orders',{method:'POST',signal:c.signal,headers:{'Content-Type':'application/json',Accept:'application/json',Authorization:'Bearer '+token},
        body:JSON.stringify({event_id:d.ev,tier:t?(t.raw||t.name):'',qty:d.qty||1,method:d.method,name:d.name.trim(),phone:ph,email:d.email.trim(),source:'app'})});
      clearTimeout(tm);
      const j=await r.json().catch(()=>({}));
      if(r.status===401){d.busy=false;sessionStorage.setItem('rdl_resume_pay',String(d.ev));refreshSheet();setTimeout(()=>RDLAuth.show(),250);return}
      if(r.ok&&j.ref){d.busy=false;S.tw={ref:j.ref,ev:d.ev,tier:d.tier,qty:d.qty||1,status:j.status,total:j.total_cents,method:j.pay_method,auth_code:j.auth_code,pay_url:j.pay_url,manual:j.manual,title:e?e.name:'',error:j.error};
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
  ffeed:v=>{S.ffeed=v;rerender()},
  goreels:()=>{S.fview='reels';freshReels();tab('feed')},gomusic:()=>{S.fview='music';tab('feed')},gofeed:()=>{S.fview='posts';tab('feed')},
  goplay:v=>{A.gomusic();setTimeout(()=>A.plopen(v),350)},
  fview:v=>{if(v==='reels'){const again=S.fview==='reels';freshReels();if(again){const r=$('#reels');if(r)r.scrollTop=0;rerender();ok('New reels for you');return}}S.fview=v;rerender();const s=curEl;if(s)s.scrollTop=0},
  
  
  ptab:v=>{S.ptab=v;rerender()},
  shareprof:async()=>{const t={title:'RnB Dancehall Lovers',text:'Find R&B and dancehall nights near you.',url:location.origin};try{if(navigator.share)await navigator.share(t);else{await navigator.clipboard.writeText(t.url);toast('Link copied')}}catch(e){}},
  musicretry:()=>{RDLMusic.state='idle';RDLMusic.load()},
  track:v=>{
    if(S.screen==='event'&&v==='live'){openTrack(v);return}
    const i=+v;if(RDLMusic.cur===i)RDLMusic.toggle();else RDLMusic.play(i);
  },
  
  reelsound:async v=>{
    const r=S.reels.find(x=>x.id===v);if(!r||r.track==null)return;
    if(RDLMusic.state!=='ok'){toast('Loading preview…');await RDLMusic.load()}
    if(RDLMusic.tracks.length)RDLMusic.play(Math.min(r.track,RDLMusic.tracks.length-1));
  },
  player:()=>openSheet('player'),shtrack:async()=>{const t=RDLMusic.tracks[RDLMusic.cur];if(!t)return;const d={title:t.title,text:t.title+' by '+t.artist,url:t.link||location.origin};try{if(navigator.share)await navigator.share(d);else{await navigator.clipboard.writeText(d.text+' '+d.url);toast('Link copied')}}catch(e){}},pstop:()=>{RDLMusic.stop();if(S.sheet&&S.sheet.type==='player')closeSheet();toast('Player closed')},ptoggle:()=>RDLMusic.toggle(),ptrack:v=>{if(Date.now()-(window.__cfSwipe||0)<350)return;RDLMusic.play(+v)},pnext:()=>RDLMusic.next(),pprev:()=>RDLMusic.prev(),
  cat:v=>{S.cat=v;rerender()},
  prod:v=>{S.prod=+v;S.size='M';S.pq=1;openSheet('product')},
  buynow:()=>{const p=PRODUCTS[S.prod];if(!p)return;openSiteWindow(SITE_ORIGIN+'/shop'+(p.siteId?'?item='+p.siteId:''),'Merch')},
  size:v=>{S.size=v;refreshSheet()},
  pq:v=>{S.pq=Math.max(1,Math.min(9,S.pq+ +v));refreshSheet()},
  cart:()=>openSheet('cart'),
  cq:v=>{const [n,d]=v.split(':').map(Number);S.cart[n].q+=d;if(S.cart[n].q<=0)S.cart.splice(n,1);refreshSheet();updateNav()},
  'checkout-cart':()=>{if(!S.cart.length)return;A.paymerch()},
  paymerch:v=>{const acct=(typeof RDLAuth!=='undefined'&&RDLAuth.user)?RDLAuth.user():null,sv=load('rdl_buyer',{}),sa=load('rdl_addr',{});
    let items=S.cart.map(i=>({n:i.n,sid:i.sid,size:i.size,q:i.q,p:i.p}));
    if(v!==undefined&&v!==''&&v!==null&&PRODUCTS[+v]){const p=PRODUCTS[+v];items=[{n:p.n,sid:p.siteId||0,size:p.sizes&&p.sizes.length?S.size||'':'One size',q:S.pq||1,p:p.p}]}
    S.pm={items,method:'card',name:acct?.name||sv.name||'',phone:acct?.phone||sv.phone||'',email:acct?.email||sv.email||'',city:acct?.city||sa.city||'',address:acct?.address||sa.address||''};
    closeSheet(true);openSheet('paymerch',{})},
  pmmethod:v=>{pmKeep();S.pm.method=v;refreshSheet()},
  pmgo:async()=>{const d=S.pm;if(!d||d.busy||!payReady())return;pmKeep();d.err='';
    const token=typeof RDLAuth!=='undefined'&&RDLAuth.token?RDLAuth.token():'';
    if(!token){sessionStorage.setItem('rdl_resume_merch','1');closeSheet(true);RDLAuth.show();return}
    const ph=String(d.phone||'').replace(/[\s()-]/g,'');
    if(d.items.some(i=>!i.sid))d.err='One item in your bag is not on online sale yet. Remove it to carry on.';
    else if(d.name.trim().length<2)d.err='Add your full name.';
    else if(!/^(\+?263|0)7\d{8}$/.test(ph)&&!/^\+\d{8,15}$/.test(ph))d.err='Add a valid mobile number.';
    else if(!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(d.email))d.err='Add a valid email for your receipt.';
    else if(d.city.trim().length<2||d.address.trim().length<4)d.err='Add your city and delivery address.';
    if(d.err){refreshSheet();return}
    store('rdl_buyer',{name:d.name.trim(),phone:ph,email:d.email.trim()});store('rdl_addr',{city:d.city.trim(),address:d.address.trim()});
    d.busy=true;refreshSheet();
    try{
      const c=new AbortController(),tm=setTimeout(()=>c.abort(),15000);
      const r=await fetch(SITE_ORIGIN+'/api/orders',{method:'POST',signal:c.signal,headers:{'Content-Type':'application/json',Accept:'application/json',Authorization:'Bearer '+token},
        body:JSON.stringify({items:d.items.map(i=>({product_id:i.sid,size:i.size==='One size'?'':i.size,qty:i.q})),method:d.method,name:d.name.trim(),phone:ph,email:d.email.trim(),city:d.city.trim(),address:d.address.trim(),source:'app'})});
      clearTimeout(tm);
      const j=await r.json().catch(()=>({}));
      if(r.status===401){d.busy=false;sessionStorage.setItem('rdl_resume_merch','1');refreshSheet();setTimeout(()=>RDLAuth.show(),250);return}
      if(r.ok&&j.redirect_url&&/^https:\/\//.test(j.redirect_url)){d.busy=false;S.cart=[];updateNav();closeSheet();openSiteWindow(j.redirect_url,'Secure payment');return}
      if(r.ok&&j.ref){d.busy=false;S.cart=[];updateNav();closeSheet();
        const tot=d.items.reduce((a,i)=>a+i.q*i.p,0);
        const label=j.manual?'Pay cash on collection':'Visa / Mastercard';
        const rc={idLabel:'ORDER ID',id:j.ref,amountText:j.total_cents?money('ZW',j.total_cents/100):'$'+tot,whenText:rcWhen(),payer:d.name,payLine:label+(d.phone?' · '+d.phone:''),code:j.ref,title:'Thank you!',sub:j.manual?'Your order is in — we will contact you to confirm payment and delivery.':'Your order is being processed. We will confirm it by email.'};
        setTimeout(()=>openSheet('success',{msg:{cta:'close',ctaLabel:'Done',receipt:rc}}),250);return}
      d.err=r.status===404||r.status===503?'Direct payment is not switched on yet.':(j.error||'Payment could not start. Please try again.');
    }catch(err){d.err='Could not reach the checkout. Check your connection and try again.'}
    d.busy=false;refreshSheet()},
  qrbig:v=>openSheet('qrbig',{id:v}),
  trackclose:()=>closeTrack(),trackcenter:()=>{tk&&tk.ctrl&&tk.ctrl.recenter()},
  shareloc:v=>{const id=v?+v:S.ev;openSheet('shareloc',{ev:id})},
  shnative:async v=>{const e=EVENTS.find(x=>x.id===+v);if(navigator.share){try{await navigator.share({title:e.name,text:shareText(e),url:mapLink(e)});closeSheet()}catch(err){}}else A.shcopy(v)},
  shwa:v=>{const e=EVENTS.find(x=>x.id===+v);window.open('https://wa.me/?text='+encodeURIComponent(shareText(e)),'_blank','noopener,noreferrer')},
  shcopy:async v=>{const e=EVENTS.find(x=>x.id===+v);try{await navigator.clipboard.writeText(shareText(e));closeSheet();setTimeout(()=>toast('Map link copied'),250)}catch(err){toast(mapLink(e))}},
  filters:()=>openSheet('filters'),
  vibe:()=>openSheet('vibe'),
  vibepick:v=>{S.ev=+v;closeSheet();setTimeout(()=>{S.tier=(ev().tiers.find(t=>t.type==='ga')||ev().tiers[0]).id;S.qty=1;push('event')},200)},
  shareopt:v=>{closeSheet();setTimeout(()=>ok(v),250)},
  viewticket:()=>{closeSheet();setTimeout(()=>{S.tview='mine';S.screen==='tickets'?rerender():tab('tickets')},150)},
  close:()=>closeSheet(),
  sitetables:v=>{const e=EVENTS.find(x=>x.id===+v);if(e&&e.tablesUrl)openSiteWindow(e.tablesUrl,'Tables')},
  story:v=>{if(+v===0&&!S.myStories.length){openCreate('story');return}openStory(+v)},storyclose:()=>closeStory(),storynext:()=>nextStory(),
  storyheart:async()=>{if(!sv)return;const id=storyFrames(sv.u)[sv.f].id;if(!RDLAuth.token())closeStory();if(!await setLike(id,!isLiked(id))||!sv)return;sv.heart();const h=$('#sheart',sv.w);if(h&&!REDUCED&&isLiked(id))h.animate([{transform:'scale(.6)'},{transform:'scale(1.35)'},{transform:'scale(1)'}],{duration:340,easing:SP})},
  storydel:async v=>{sv&&sv.pause();if(!await confirmDlg({title:'Delete this story?',body:'Nobody will see it any more.',ok:'Delete',danger:true})){sv&&sv.resume();return}closeStory();if(await removeStory(v)){rerender();repage();ok('Story deleted')}},
  storyrep:async v=>{if(!RDLAuth.token())closeStory();if(needAccount())return;sv&&sv.pause();if(!await confirmDlg({title:'Report this story?',body:'Our team will look at it.',ok:'Report',danger:true})){sv&&sv.resume();return}if(await social('/reports',{post:v,reason:'Other'})){closeStory();ok('Thanks for letting us know')}},
  storysend:async()=>{const i=$('#srep');if(!i||!sv)return;let v=i.value.trim();if(!v){i.focus();return}
    if(typeof RDLSec!=='undefined'){v=RDLSec.clean(v,300,true);const bad=RDLSec.spam(v);if(bad){fail(bad);return}if(!RDLSec.limit('scmt',6,60000)){fail('You are commenting too fast. Take a short break.');return}}
    const k=keyOf(storyFrames(sv.u)[sv.f].id);if(!RDLAuth.token())closeStory();if(needAccount())return;
    const r=await social('/comments',{post:k,text:v});if(!r)return;i.value='';(S.comments[k]=S.comments[k]||[]).push(r.comment);S.count.comments[k]=nCmts(k)+1;S.commented++;if(sv)scmShow(true)},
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
appEl.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.matches('[data-a][role=button]'))e.target.click();
  if(e.key==='Escape'){if(tk)closeTrack();else if(dr)closeDirections();else if(sv)closeStory();else closeSheet()}
  if(e.key==='Enter'&&e.target.id==='cin')A.send();
});

/* ---------- onboarding ---------- */
/* First pages: what brings you here, then what the app does. */
const WHO=[['fan','ticket','I want to go out','Events, tickets, music and your people.'],['dj','music','I play music','Post your sets and grow your fans.'],['host','store','I run events or sell merch','Send in events with tickets, and merch.']];
const SLIDES=[['ticket','Your next night out','Find it, get your ticket, walk in with a QR code.',[['cal','Every R&amp;B and dancehall night'],['ticket','Tickets and tables'],['scan','A QR code at the door']]],
 ['map','Find your way','Every venue on one map.',[['nav','Directions on foot or by car'],['clk','How long it takes'],['share','Share where you are']]],
 ['reels','Watch and share','Post the nights you were at.',[['heart','Reels, photos and stories'],['userplus','Follow people and DJs'],['chat','Say what you thought']]],
 ['music','Press play','R&amp;B and dancehall, all night.',[['music','Playlists'],['mic','Artists'],['bag','Official merch']]]];
function showOnboarding(){
  const L=$('#layer'),w=document.createElement('div');w.className='onb gw';w.tabIndex=-1;
  const pf=S.prefs||{};let n=-1,who=pf.who||'';
  const draw=()=>{const s=SLIDES[n];w.innerHTML=n<0
    ?`<div class="row between">${logo(64)}<button class="va" data-o="skip">Log in</button></div><div class="gmid pick"><h1>Welcome to R&amp;B Dancehall Lovers</h1><p class="mute">What brings you here?</p>${WHO.map(([v,i,t,d])=>`<button class="hc" data-o="who" data-v="${v}"><span class="hci">${svg(i)}</span><span><b>${t}</b><small>${d}</small></span></button>`).join('')}</div>`
    :`<div class="row between">${logo(56)}<button class="va" data-o="skip">Skip</button></div><div class="gmid"><span class="gic">${svg(s[0])}</span><h1>${s[1]}</h1><p class="mute">${s[2]}</p><div class="gbul">${s[3].map(([i,l])=>`<span>${svg(i)}${l}</span>`).join('')}</div></div><div class="dots">${SLIDES.map((_,j)=>`<i class="${j===n?'on':''}"></i>`).join('')}</div><button class="btn" data-o="next">${n<SLIDES.length-1?'Next':'Get started'}</button>`;
    if(!REDUCED){const m=$('.gmid',w);m&&m.animate([{opacity:0,transform:'translateX(18px)'},{opacity:1,transform:'none'}],{duration:320,easing:SP})}};
  const finish=()=>{
    S.prefs={...pf,who};store('rdl_prefs',S.prefs);try{localStorage.setItem('rdl_onboarded','1')}catch(e){}
    if(S.screen==='home')rerender();
    setTimeout(()=>{if(typeof gateLogin==='function')gateLogin()},120);
    if(REDUCED)w.remove();else w.animate([{opacity:1},{opacity:0}],{duration:320,easing:SP,fill:'both'}).onfinish=()=>w.remove();
  };
  const go=d=>{if(n+d>=SLIDES.length)return finish();n=Math.max(-1,n+d);draw()};
  w.addEventListener('click',e=>{const b=e.target.closest('[data-o]');if(!b)return;const a=b.dataset.o;if(a==='skip')finish();else if(a==='who'){who=b.dataset.v;go(1)}else go(1)});
  let x0=0,y0=0;
  w.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
  w.addEventListener('touchend',e=>{const t=e.changedTouches[0],dx=t.clientX-x0;if(n>=0&&Math.abs(dx)>60&&Math.abs(t.clientY-y0)<50)go(dx<0?1:-1)},{passive:true});
  draw();L.appendChild(w);
}
const onboarded=()=>{try{return !!localStorage.getItem('rdl_onboarded')}catch(e){return false}};
function maybeOnboard(){if(/[?&]noonb/.test(location.search)){if(typeof gateLogin==='function'&&!/[?&]nologin/.test(location.search))gateLogin();return}if(!openLinked())showOnboarding()}


/* ---------- boot with splash ---------- */
RDLPay.locate().then(cc=>{S.country=cc});
(function boot(){
  const sp=$('#splash'),fav=$('link[rel=icon]');
  sp.innerHTML=logo(150);
  const enter=()=>{tab('home');maybeOnboard();if(REDUCED){sp.remove();return}sp.style.pointerEvents='none';sp.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(1.06)'}],{duration:520,easing:SP,fill:'both'}).onfinish=()=>sp.remove()};
  if(/[?&]nosplash/.test(location.search)){sp.remove();tab('home');maybeOnboard();return}
  let done=false;const go=()=>{if(done)return;done=true;clearTimeout(t);enter()};
  const t=setTimeout(go,REDUCED?900:2000);sp.addEventListener('click',go);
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
