/* Notifications and popups: toasts (success / error / info, optional action), push-style banners,
   a persistent notification centre with unread badges, confirm dialogs, permission prompts, offline banner. */
const NKEY='rdl_notifs2';
const NICON={ticket:'ticket',order:'bag',post:'feed',story:'img',info:'bell',warn:'flag',people:'user',offer:'sparkle'};

const SEED=NOTIFS.map((n,i)=>({id:'site'+i,k:i<EVENTS.length?'offer':'post',t:n[0],ts:n[1],a:i<EVENTS.length?'event':'tab',v:i<EVENTS.length?String(EVENTS[i].id):'feed'}));
S.notifs=load(NKEY,null)||SEED;
S.notifs.forEach(n=>{const s=SEED.find(x=>x.id===n.id);if(s)Object.assign(n,{t:s.t,ts:s.ts,v:s.v})}); /* news from the website keeps the website's date */
const saveN=()=>store(NKEY,S.notifs.slice(0,40));
/* Likes, comments, follows and tags come from the server with the feed (S.alerts, social.js); the rest is kept on the phone. */
const alertItem=(a,i)=>{const n=nameOf(a.by),who=a.n>1?n+' and '+(a.n-1)+(a.n===2?' other':' others'):n,w=a.words?': '+a.words.slice(0,90):'';
  return{id:'a'+i,al:a,who:n,ts:Date.parse(a.at),r:!a.unread,act:({like:' liked your post',comment:(/^s-/.test(a.post||'')?' said something about a song'+w:' commented'+w),comment_like:' liked your comment'+w,follow:' started following you',tag:' tagged you',mention:' mentioned you'+w})[a.kind],t:who}};
const unread=()=>S.notifs.filter(n=>!n.r).length+(S.alertsSeen?0:(S.alerts||[]).filter(a=>a.unread).length);
const ago=ts=>{const m=Math.round((Date.now()-ts)/60000);return m<1?'Just now':m<60?m+'m ago':m<1440?Math.round(m/60)+'h ago':m<2880?'Yesterday':Math.round(m/1440)+'d ago'};
const agoN=ts=>{const m=Math.round((Date.now()-ts)/60000);return m<1?'now':m<60?m+'m':m<1440?Math.round(m/60)+'h':m<10080?Math.round(m/1440)+'d':Math.round(m/10080)+'w'};
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
const L$=()=>document.getElementById('layer');
const slideIn=(el,from)=>{if(!REDUCED)el.animate([{opacity:0,transform:from},{opacity:1,transform:'none'}],{duration:420,easing:POP,fill:'both'})};
const slideOut=(el,to,fn)=>{if(REDUCED){fn();return}el.animate([{opacity:1,transform:'none'},{opacity:0,transform:to}],{duration:240,fill:'both'}).onfinish=fn};

/* ---- badge refresh ---- */
function refreshBadges(){
  const n=unread();
  document.querySelectorAll('[data-a="notif"]').forEach(b=>{
    let i=b.querySelector('.nb');
    if(!n){if(i)i.remove();return}
    if(!i){i=document.createElement('i');i.className='nb';b.appendChild(i)}
    i.textContent=n>9?'9+':n;
  });
  try{if(navigator.setAppBadge)n?navigator.setAppBadge(n):navigator.clearAppBadge()}catch(e){}
}
/* ---- toast ---- */
let toastT;
function toast(m,o={}){
  const L=L$();L.querySelectorAll('.toast').forEach(t=>t.remove());clearTimeout(toastT);
  const type=o.type||'info',ic={ok:'check',err:'flag',info:'bell'}[type];
  const t=document.createElement('div');t.className='toast '+type;t.setAttribute('role',type==='err'?'alert':'status');
  t.innerHTML=`<span class="ti">${svg(ic,'style="width:15px;height:15px;stroke-width:3"')}</span><span class="tm">${esc(m)}</span>${o.action?`<button class="ta" type="button">${esc(o.action)}</button>`:''}`;
  L.appendChild(t);
  if(REDUCED)t.style.transform='translateX(-50%)';else t.animate([{opacity:0,transform:'translate(-50%,-140%) scale(.92)'},{opacity:1,transform:'translate(-50%,0) scale(1)'}],{duration:520,easing:POP,fill:'both'});
  const off=()=>{clearTimeout(toastT);if(REDUCED){t.remove();return}t.animate([{opacity:1,transform:'translate(-50%,0)'},{opacity:0,transform:'translate(-50%,-120%) scale(.96)'}],{duration:280,easing:'cubic-bezier(.4,0,1,1)',fill:'both'}).onfinish=()=>t.remove()};
  const b=t.querySelector('.ta');if(b)b.onclick=()=>{off();o.fn&&o.fn()};
  toastT=setTimeout(off,o.action?5000:type==='err'?3600:2400);
  if(type==='err')buzz([60,40,60]);
}
const ok=(m,o)=>toast(m,{...o,type:'ok'}),fail=(m,o)=>toast(m,{...o,type:'err'});
/* ---- push-style banner ---- */
let bannerT;
function banner(n){
  const L=L$();L.querySelectorAll('.nbanner').forEach(t=>t.remove());clearTimeout(bannerT);
  const b=document.createElement('button');b.type='button';b.className='nbanner';b.setAttribute('role','status');
  b.innerHTML=`<span class="nic">${svg(NICON[n.k]||'bell','style="width:20px;height:20px"')}</span><span style="flex:1;min-width:0;text-align:left"><b>RnB Dancehall Lovers</b><span class="nt">${esc(n.t)}</span></span><em>now</em>`;
  L.appendChild(b);slideIn(b,'translateY(-90px) scale(.96)');buzz(30);
  const off=()=>{clearTimeout(bannerT);slideOut(b,'translateY(-80px)',()=>b.remove())};
  b.onclick=()=>{off();n.r=true;saveN();refreshBadges();runNotif(n)};
  let y0=null;b.addEventListener('touchstart',e=>{y0=e.touches[0].clientY},{passive:true});
  b.addEventListener('touchend',e=>{if(y0!=null&&e.changedTouches[0].clientY<y0-24){e.preventDefault();off()}y0=null});
  bannerT=setTimeout(off,4500);
}
function runNotif(n){if(n.a&&A[n.a])A[n.a](n.v)}
/* ---- add a notification: banner (when asked) + centre entry + badge ---- */
function notify(k,t,o={}){
  const n={id:'n'+Date.now()+Math.random().toString(36).slice(2,5),k,t,ts:Date.now(),a:o.a,v:o.v,r:false};
  S.notifs.unshift(n);saveN();refreshBadges();
  if(S.sheet&&S.sheet.type==='notif')refreshSheet();
  if(o.banner!==false)setTimeout(()=>banner(n),o.delay||0);
  return n;
}
/* ---- notification centre: Instagram's list. New ones first, then by age; a picture or Follow button on the right. ---- */
let fresh=new Set(); /* what was unread when the list was opened */
const notifHead=()=>`<div class="igh"><button data-a="close" aria-label="Back">${svg('back')}</button><b>Notifications</b>${S.notifs.length?'<button class="igc" data-a="nclear">Clear</button>':''}</div>`;
const thumbOf=n=>{if(n.al){const p=n.al.post&&S.posts.concat(S.reels).find(x=>keyOf(x.id)===n.al.post);return !p?'':p.media&&p.mtype!=='video'?`<img src="${esc(p.media)}" alt="">`:p.img?bg(p.g,p.img,160):p.media?svg('reels'):''}
  if(n.a==='event'){const e=EVENTS.find(x=>x.id===+n.v);return e&&e.img?bg(e.g,e.img,160):''}
  if(/^site/.test(n.id)&&n.k==='post'){const e=PAST.find(x=>x.photos.length>=10);return e?bg(e.g,e.photos[0],160):''}return ''};
function notifSheet(){
  const items=(S.alerts||[]).map(alertItem).concat(S.notifs).sort((a,b)=>b.ts-a.ts),D=864e5,day=new Date().setHours(0,0,0,0);
  const G=['New','Today','Yesterday','Last 7 days','Last 30 days','Older'],by=G.map(()=>[]);
  items.forEach(n=>by[fresh.has(n.id)||!n.r?0:n.ts>=day?1:n.ts>=day-D?2:n.ts>=day-7*D?3:n.ts>=day-30*D?4:5].push(n));
  const row=n=>{const web=/^site/.test(n.id),pic=thumbOf(n),fo=n.al&&n.al.kind==='follow'&&canFollow(n.who);
    return `<div class="igr"><button data-a="nopen" data-v="${n.id}">${n.al?pAv(gradFor(n.who),n.who,44):web?pAv('#000',OFFICIAL.name,44):`<span class="igi">${svg(NICON[n.k]||'bell')}</span>`}<span class="igt">${n.al?`<b>${esc(n.t)}</b>${esc(n.act)}`:web?`<b>${OFFICIAL.name}</b> ${esc(n.t)}`:esc(n.t)} <em>${agoN(n.ts)}</em></span>${pic?`<span class="igp">${pic}</span>`:''}</button>${fo?`<button class="fbtn ${follows(n.who)?'on':''}" data-a="pfbtn" data-v="${esc(n.who)}">${follows(n.who)?'Following':'Follow'}</button>`:''}</div>`};
  return `${['granted','unsupported'].includes(permState())?'':`<div class="igr"><button data-a="nperm"><span class="igi">${svg('bell')}</span><span class="igt"><b>Phone notifications</b><br><em>${permLabel()}</em></span></button>${permState()==='default'?`<button class="fbtn" data-a="nperm">${permBtn()}</button>`:''}</div>`}
  ${items.length?by.map((l,i)=>l.length?`<h3>${G[i]}</h3>${l.map(row).join('')}`:'').join(''):`<div class="pempty"><div class="pcirc">${svg('heart','style="width:30px;height:30px"')}</div><b>Activity on your posts</b><span>Likes, comments, new followers, tickets and orders show up here.</span></div>`}`;
}
const permState=()=>typeof Notification==='undefined'?'unsupported':Notification.permission;
const permLabel=()=>({granted:'On: alerts reach you outside the app',denied:'Blocked in your browser settings',default:'Off: tap to get ticket and event alerts',unsupported:'Not supported on this browser'})[permState()];
const permBtn=()=>({granted:'On',denied:'Blocked',default:'Turn on',unsupported:''})[permState()];
/* ---- system alert (only when allowed and the app is in the background) ---- */
function sysAlert(t){
  try{if(permState()==='granted'&&document.hidden)new Notification('RnB Dancehall Lovers',{body:t,icon:'icon-512.png'})}catch(e){}
}
/* ---- confirm dialog ---- */
function confirmDlg({title,body,ok:okL='Confirm',cancel='Cancel',danger=false,single=false}){
  return new Promise(res=>{
    const L=L$(),w=document.createElement('div');w.className='dlg';w.setAttribute('role','alertdialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-label',title);
    w.innerHTML=`<div class="dscrim"></div><div class="dbox"><h3>${esc(title)}</h3>${body?`<p>${esc(body)}</p>`:''}<div class="dbtn">${single?'':`<button type="button" data-r="0">${esc(cancel)}</button>`}<button type="button" data-r="1" class="${danger?'dng':'pri'}">${esc(okL)}</button></div></div>`;
    L.appendChild(w);
    if(!REDUCED){w.firstChild.animate([{opacity:0},{opacity:1}],{duration:220,fill:'both'});w.lastChild.animate([{opacity:0,transform:'scale(.9)'},{opacity:1,transform:'scale(1)'}],{duration:340,easing:POP,fill:'both'})}
    const done=v=>{document.removeEventListener('keydown',kd,true);slideOut(w,'scale(.96)',()=>w.remove());res(v)};
    const kd=e=>{if(e.key==='Escape'){e.stopPropagation();done(false)}};document.addEventListener('keydown',kd,true);
    w.addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(b){done(b.dataset.r==='1')}else if(e.target.classList.contains('dscrim')&&!single)done(false)});
    const f=w.querySelector('.pri,.dng');f&&f.focus();
  });
}
/* ---- one-time permission explainers ---- */
let askingLoc=false;
async function locOk(){
  if(sessionStorage.getItem('rdl_locok'))return true;
  if(askingLoc)return false;askingLoc=true;
  const go=await confirmDlg({title:'Use your location?',body:'We use it to show your distance, draw directions and, if you choose, share your live arrival with friends. It never leaves this device unless you share it.',ok:'Continue',cancel:'Not now'});
  askingLoc=false;
  if(go){try{sessionStorage.setItem('rdl_locok','1')}catch(e){}}else toast('Location off. You can still browse events.');
  return go;
}
async function askNotifPermission(manual){
  if(permState()==='unsupported'){manual&&toast('This browser does not support phone notifications');return}
  if(permState()==='denied'){manual&&confirmDlg({title:'Notifications are blocked',body:'Turn them on for this site in your browser settings, then come back.',ok:'Got it',single:true});return}
  if(permState()==='granted'){manual&&toast('Phone notifications are on',{type:'ok'});return}
  try{const r=await Notification.requestPermission();if(r==='granted')ok('Notifications on');else if(manual)toast('Notifications stay off')}catch(e){}
  if(S.sheet&&S.sheet.type==='notif')refreshSheet();
}
function maybeAskNotif(){
  let asked=1;try{asked=localStorage.getItem('rdl_nask')}catch(e){}if(permState()!=='default'||asked)return;
  try{localStorage.setItem('rdl_nask','1')}catch(e){}
  confirmDlg({title:'Stay in the loop?',body:'Get a heads-up when your ticket is ready, an event is about to start or a favourite drops something new.',ok:'Turn on',cancel:'Not now'}).then(y=>{if(y)askNotifPermission(false)});
}
/* ---- offline banner ---- */
let offB;
function netChange(){
  if(!navigator.onLine){
    if(offB)return;offB=document.createElement('div');offB.className='offline';offB.setAttribute('role','alert');
    offB.innerHTML=`<span>${svg('flag','style="width:14px;height:14px"')}</span>You're offline. Maps and music need a connection; your tickets still work.`;
    L$().appendChild(offB);slideIn(offB,'translateY(-30px)');buzz(40);
  }else if(offB){const b=offB;offB=null;slideOut(b,'translateY(-30px)',()=>b.remove());ok('Back online')}
}
window.addEventListener('offline',netChange);window.addEventListener('online',netChange);
/* Opening the list counts as seen; the dots stay until it is closed. */
function seeAlerts(){if(S.alertsSeen||!(S.alerts||[]).some(a=>a.unread))return;S.alertsSeen=true;refreshBadges();RDLAuth.call('/alerts/seen',{}).then(r=>{if(r.ok)feedSig='';else{S.alertsSeen=false;refreshBadges()}})}
function openAlert(a){a.unread=false;closeSheet();setTimeout(async()=>{if(a.kind==='follow')return A.puser(nameOf(a.by));
  if(/^s-/.test(a.post)){A.gomusic();await RDLMusic.load();const i=RDLMusic.tracks.findIndex(t=>songKey(t)===a.post);if(i<0)return;RDLMusic.play(i);return A.room()}
  const id=await A.openpost(a.post);if(id&&a.comment)A.comments(id)},260)}
/* ---- actions ---- */
Object.assign(A,{
  notif:()=>{fresh=new Set((S.alerts||[]).map(alertItem).concat(S.notifs).filter(n=>!n.r).map(n=>n.id));S.notifs.forEach(n=>n.r=true);saveN();openSheet('notif');seeAlerts();refreshBadges()},
  nopen:v=>{const al=/^a\d+$/.test(v)&&S.alerts[+v.slice(1)];if(al)return openAlert(al);
    const n=S.notifs.find(x=>x.id===v);if(!n)return;n.r=true;saveN();refreshBadges();closeSheet();setTimeout(()=>runNotif(n),260)},
  nclear:async()=>{if(!S.notifs.length)return;const y=await confirmDlg({title:'Clear all notifications?',body:S.alerts.length?'Ticket, order and event news goes from your list. Likes, comments and follows stay.':'This removes everything in your list.',ok:'Clear',danger:true});if(y){S.notifs=[];saveN();refreshBadges();refreshSheet();const b=document.querySelector('.igc');if(b)b.remove()}},
  nperm:()=>askNotifPermission(true)
});
/* ---- hook existing flows ---- */
const _dir=A.directions;A.directions=async()=>{if(await locOk())_dir()};
const _open=openTrack;openTrack=async m=>{if(await locOk())return _open(m)};
const _cq=A.cq;A.cq=v=>{
  const [n,d]=v.split(':').map(Number),it=S.cart[n];
  if(it&&d<0&&it.q+d<=0){const copy={...it},at=n;S.cart.splice(n,1);refreshSheet();updateNav();
    toast(it.n+' removed',{action:'Undo',fn:()=>{S.cart.splice(at,0,copy);updateNav();if(S.sheet&&S.sheet.type==='cart')refreshSheet();else rerender()}});return}
  _cq(v);
};
/* order placed / purchase: patch the shared success sheet opener */
const _osh=openSheet;openSheet=function(type,extra){
  if(type==='success'&&extra&&extra.msg){
    const m=extra.msg;
    if(m.title==='Order placed'){notify('order','Order placed. We will have it ready for pickup at the next event.',{banner:false});sysAlert('Your merch order is placed.');buzz([40,30,40])}
    else if(m.title==="You're in!"||m.title==='Spot reserved'){buzz([40,30,40])}
  }
  return _osh(type,extra);
};
/* offline / error helpers for music and network failures are toasts via fail() */
refreshBadges();
if(!navigator.onLine)netChange();
/* first-run permission explainer after onboarding; one simulated drop banner per session */
/* The notification question is asked once, right after someone starts buying a ticket (see pdgo), not while they browse. */
setTimeout(()=>{if(!sessionStorage.getItem('rdl_ban')&&onboarded()){try{sessionStorage.setItem('rdl_ban','1')}catch(e){}
  const n=S.notifs.find(x=>x.id==='s2');if(n&&!n.r)banner(n)}},22000);
