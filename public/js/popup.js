/* The product and ticket pop-ups: a big photo with small ones beside it, what it is, what is included, the price, then Checkout. */
const pvPhotos=(L,g)=>{L=[...new Set(L.filter(Boolean))].slice(0,4);const i=Math.min(S.pv||0,Math.max(0,L.length-1));return `<div class="pvph ${L.length>1?'':'one'}"><div class="pvbig">${bg(g,L[i],900)}</div>${L.length>1?`<div class="pvth">${L.map((k,n)=>`<button data-a="pvimg" data-v="${n}" class="${n===i?'on':''}" aria-label="Photo ${n+1}" aria-pressed="${n===i}">${bg(g,k,200)}</button>`).join('')}</div>`:''}</div>`};
const pvFacts=L=>`<div class="pvf">${L.map(([i,t])=>`<div>${svg(i)}${t}</div>`).join('')}</div>`;
const pvQty=(a,n)=>`<div class="pvq"><button data-a="${a}" data-v="-1" aria-label="One less">${svg('minus')}</button><b aria-live="polite">${n}</b><button data-a="${a}" data-v="1" aria-label="One more">${svg('plus')}</button></div>`;
const noEmo=s=>String(s||'').replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u200d\ufe0f]/gu,'').replace(/^[ \t]+/gm,'').replace(/[ \t]+$/gm,'').trim();
/* Card details are always part of checkout. The boxes stay locked and Checkout stays off until a card company is connected; after that the card is typed on its own secure page. */
const payReady=()=>window.RDL_PAY===true;
const cardAsk=()=>`<div class="ckc"><div class="row between"><b>Card details</b><span class="row" style="gap:6px">${['pay/visa.svg','pay/mastercard.webp'].map(u=>`<img src="${u}" alt="" style="height:22px">`).join('')}</span></div>${payReady()?'<p>You type your card on the bank\'s secure page next. Your order counts only once the bank confirms the payment.</p>':'<input class="cfld" disabled placeholder="Card number" aria-label="Card number"><div class="row" style="gap:8px"><input class="cfld" disabled placeholder="Expiry" aria-label="Expiry"><input class="cfld" disabled placeholder="CVC" aria-label="CVC"></div><p>Card payments are opening soon. You will be able to pay here with Visa or Mastercard.</p>'}</div>`;
/* No price yet: people ask on WhatsApp. With a price: Checkout. */
const askUrl=p=>'https://wa.me/'+String(SITE.phone||'+263 771 674 200').replace(/\D/g,'').replace(/^0/,'263')+'?text='+encodeURIComponent('Hi! I would like the '+p.n+(S.size?' in size '+S.size:'')+'. How much is it?');
const usd=n=>'$'+(Math.round(n*100)%100?n.toFixed(2):Math.round(n));
A.pvimg=v=>{S.pv=+v;refreshSheet()};
A.pvmore=()=>{S.pvm=!S.pvm;refreshSheet()};
const _prodP=A.prod;A.prod=v=>{S.pv=0;S.pvm=0;_prodP(v);const p=PRODUCTS[+v];S.size=p&&p.sizes&&p.sizes[0]||'';refreshSheet()};
const _evP=A.evinfo;A.evinfo=v=>{S.pv=0;S.pvm=0;_evP(v);const e=EVENTS.find(x=>x.id===+v);if(e){const t=e.tiers.find(t=>t.left>0&&!t.unknown);if(t)S.tier=t.id;refreshSheet()}};
A.pvcart=()=>{const p=PRODUCTS[S.prod],size=p.sizes.length?S.size:'One size',f=S.cart.find(i=>i.sid===p.siteId&&i.size===size);if(f)f.q+=S.pq;else S.cart.push({n:p.n,p:p.p,g:p.g,size,color:'',q:S.pq,sid:p.siteId||0});closeSheet();updateNav();rerender();setTimeout(()=>ok(p.n+' added to cart',{action:'View cart',fn:()=>A.cart()}),200)};
const _shP=sheetHTML;sheetHTML=function(){const s=S.sheet;if(!s)return _shP();
  if(s.type==='product'&&PRODUCTS[S.prod]&&PRODUCTS[S.prod].siteId){
    const p=PRODUCTS[S.prod],can=p.p>0&&p.inStock,d=esc(noEmo(p.desc));
    return `${pvPhotos(p.imgs&&p.imgs.length?p.imgs:[p.img],p.g)}
    <h2 class="pvh">${esc(p.n)}</h2>${d?`<p class="pvd ${S.pvm?'':'cut'}" data-a="pvmore">${d}</p>`:''}
    ${pvFacts([['check','Official merch'],['pin','Delivered in 14 days'],['refresh','7-day returns'],['lock','Safe card payment']])}
    <div class="pvp">${p.p>0?usd(p.p):'Price on request'}</div>${p.inStock?'':'<b style="color:var(--red)">Sold out</b>'}
    ${p.sizes.length?`<div class="pvl"><span>Size</span><span class="mute">${esc(S.size)}</span></div><div class="row" style="gap:8px;flex-wrap:wrap">${p.sizes.map(z=>`<button class="chip ${S.size===z?'on':''}" data-a="size" data-v="${esc(z)}">${esc(z)}</button>`).join('')}</div>`:''}
    ${can?`<div class="row between" style="margin-top:16px">${pvQty('pq',S.pq)}<button data-a="pvcart" style="font-weight:700;font-size:14.5px;padding:10px 4px">Add to cart</button></div><div class="pvgo"><button class="btn" data-a="paymerch" data-v="${S.prod}">${svg('lock','style="width:17px;height:17px;flex:none"')}Checkout · ${usd(p.p*S.pq)}</button></div>`
    :`<div class="pvgo">${p.p>0?`<button class="btn" disabled>Sold out</button>`:`<a class="btn" href="${esc(askUrl(p))}" target="_blank" rel="noopener noreferrer" style="text-decoration:none">${svg('chat','style="width:17px;height:17px;flex:none"')}Ask on WhatsApp</a>`}</div>`}`}
  if(s.type==='evinfo'){
    const e=EVENTS.find(x=>x.id===s.id);if(!e)return '';const T=e.tiers.filter(t=>!t.unknown),open=!allSold(e),t=T.find(x=>x.id===S.tier&&x.left>0)||T.find(x=>x.left>0),own=e.own&&open&&t,d=esc(noEmo(e.about)||'R&B and dancehall at '+e.venue+', '+e.city+'.');
    return `${pvPhotos([...(e.flyers.length?e.flyers:[e.img]),...e.photos],e.g)}
    <h2 class="pvh">${esc(e.name)}</h2><p class="pvd ${S.pvm?'':'cut'}" data-a="pvmore">${d}</p>
    ${pvFacts([['pin',esc(e.venue)],['cal',fmtDate(e.iso)],['clk',fmtTime(e.iso)],['ticket','QR code entry']])}
    ${T.length?`${t?`<div class="pvp">${tierPrice(e,t)}</div>`:''}<div class="pvl"><span>Choose your ticket</span></div>${T.map(x=>`<button class="pvt ${t&&t.id===x.id?'on':''}" data-a="evtier" data-v="${x.id}" ${x.left<1?'disabled':''} aria-pressed="${!!t&&t.id===x.id}"><span><b>${esc(x.name)}</b><small>${x.left<1?'Sold out here':esc(x.desc||'')||'Entry on the night'}</small></span><b>${tierPrice(e,x)}</b></button>`).join('')}`:''}
    ${own?`<div class="pvl"><span>How many</span></div>${pvQty('evqty',S.qty)}`:''}
    <button data-a="evdir" data-v="${e.id}" class="row" style="gap:8px;font-weight:700;font-size:14.5px;margin-top:16px">${svg('nav','style="width:17px;height:17px"')}Show directions</button>
    <div class="pvgo">${own?`<button class="btn" data-a="paydirect" data-v="${e.id}">${svg('lock','style="width:17px;height:17px;flex:none"')}Checkout · ${money(e.cc,t.price*S.qty)}</button>`:e.ticketUrl?`<button class="btn" data-a="buy">${svg('ticket','style="width:17px;height:17px;flex:none"')}${e.reserve?'Reserve my ticket':'Checkout on Megaticket'}</button>`:'<button class="btn" disabled style="opacity:.5">Not on sale here</button>'}</div>`}
  return _shP()};
/* ---------- TikTok and Instagram in Reels ---------- */
const extF=sec=>sec&&sec.querySelector('.yt iframe.tt'),ttSay=(f,type)=>{try{f.contentWindow.postMessage({type,'x-tiktok-player':true},'https://www.tiktok.com')}catch(e){}};
const _reelP=reelHTML;reelHTML=function(r){let h=_reelP(r);if(r.ext)h=h.replace('data-yt=""',`data-yt="" data-ext="${esc(r.ext)}"`).replace(/<div style="position:absolute;inset:0">[\s\S]*?<\/div>\s*(?=<div class="yt")/,'<div style="position:absolute;inset:0;background:#000"></div>');
  const e=EVENTS[0];return e?h.replace(/(<button data-a="sharepost"[^>]*>)/,`<button data-a="evinfo" data-v="${e.id}" aria-label="Get tickets">${svg('ticket')}Tickets</button>$1`):h};
const _loadP=loadReel;loadReel=function(sec){const x=sec.dataset.ext;if(!x)return _loadP(sec);const box=sec.querySelector('.yt');sec.dataset.paused='0';if(!box||box.firstChild)return;const f=document.createElement('iframe'),id=encodeURIComponent(x.slice(3)),t=x.slice(0,2)==='tt';f.className=t?'tt':'igf';f.title=t?'TikTok video':'Instagram video';f.setAttribute('allow','autoplay; encrypted-media; fullscreen');f.setAttribute('referrerpolicy','strict-origin-when-cross-origin');
  f.src=t?`https://www.tiktok.com/player/v1/${id}?autoplay=1&loop=1&controls=0&description=0&music_info=0&rel=0`:`https://www.instagram.com/p/${id}/embed/`;f.style.cssText='position:absolute;border:0;background:#000';if(t)box.appendChild(f);else{f.setAttribute('scrolling','no');const w=document.createElement('div');w.className='igw';w.appendChild(f);box.appendChild(w)}hint(sec,t?'':'Tap to watch')};
const _unP=unloadReel;unloadReel=function(sec){_unP(sec);sec.classList.remove('tapme');hint(sec,'')};
function hint(sec,t){let h=sec.querySelector('.rhint');if(!t){h&&h.remove();return}if(!h){h=document.createElement('span');h.className='rhint';h.style.pointerEvents='none';sec.appendChild(h)}h.textContent=t}
const _pauseP=setReelPaused;setReelPaused=function(sec,p,fl){_pauseP(sec,p,fl);const f=extF(sec);if(f)ttSay(f,p?'pause':'play')};
const sndTry=(sec,tap)=>{const f=extF(sec);if(!f)return;sec._try=Date.now();sec._tap=tap;ttSay(f,'unMute');if(tap)ttSay(f,'play');clearTimeout(sec._t);sec._t=setTimeout(()=>{sec._try=0;hint(sec,'')},1300)};
const _muteP=applyMute;applyMute=function(){_muteP();document.querySelectorAll('.reel').forEach(sec=>{const f=extF(sec);if(f)S.rmuted?(ttSay(f,'mute'),hint(sec,'')):sndTry(sec,1)})};
addEventListener('message',ev=>{if(ev.origin!=='https://www.tiktok.com'||!ev.data||typeof ev.data!=='object')return;const sec=[...document.querySelectorAll('.reel')].find(s=>{const f=extF(s);return f&&f.contentWindow===ev.source});if(!sec)return;const f=extF(sec),{type:t,value:v}=ev.data;
  if(t==='onPlayerReady'){ttSay(f,'mute');ttSay(f,'play')}
  else if(t==='onCurrentTime'&&v&&v.duration)setProg(sec,v.currentTime/v.duration);
  else if(t==='onStateChange'&&v===1){sec.classList.remove('tapme');if(!S.rmuted&&!sec._once){sec._once=1;sndTry(sec)}else if(!sec._try)hint(sec,'')}
  else if((t==='onStateChange'&&v===2||t==='onPlayerError'&&v&&v.errorCode===3002)&&sec._try&&Date.now()-sec._try<1300){clearTimeout(sec._t);sec._try=0;if(sec._tap){sec.classList.add('tapme');hint(sec,'Tap the video once for sound')}else{ttSay(f,'mute');ttSay(f,'play');hint(sec,'Tap the speaker for sound')}}});
if(typeof freshReels==='function')freshReels();

/* A phone can keep an old copy open for days: when a newer version is out, load it, but never in the middle of something. */
const myV=(/[?&]v=(\w+)/.exec((document.querySelector('script[src*="popup.js"]')||{}).src||'')||[])[1];
const freshApp=async()=>{if(!myV||S.sheet||document.hidden)return;try{const v=(/popup\.js\?v=(\w+)/.exec(await (await fetch(location.pathname,{cache:'no-store'})).text())||[])[1];if(v&&v!==myV&&!S.sheet&&sessionStorage.getItem('rdl_v')!==v){sessionStorage.setItem('rdl_v',v);location.reload()}}catch(e){}};
document.addEventListener('visibilitychange',freshApp);setTimeout(freshApp,3000);
