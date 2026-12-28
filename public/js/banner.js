/* Floating picture banners: a row of the night's own photos on Home, Posts, Music, Tickets and Merch.
   They move on by themselves, stop while someone is touching them, and every one opens what it shows. */
const nightPhotos=()=>PAST.flatMap(e=>e.photos.slice(0,14).map(k=>({k,e})));
const nightPic=n=>{const l=nightPhotos();return l.length?l[n*11%l.length].k:heroEv().img};
/* img: photo key, ic + tag: the small label, t: title, s: line under it, a + v: what a tap does, b: button words */
const BANNERS={
  home(){const e=EVENTS[0],p=PAST.find(x=>x.photos.length>=4);return[
    e&&{img:nightPic(1),ic:'ticket',tag:'Next night',t:e.name,s:fmtDate(e.iso)+' · '+e.venue,a:'evinfo',v:e.id,b:'Get tickets'},
    p&&{img:p.photos[2]||p.photos[0],ic:'cam2',tag:'Photos are up',t:p.name,s:p.photoCount+' photos from the night',a:'openpost',v:'rdl-p'+p.id,b:'See photos'},
    {img:nightPic(4),ic:'music',tag:'Music',t:'Get in the mood',s:'R&B and dancehall playlists',a:'gomusic',b:'Press play'}]},
  posts(){const e=EVENTS[0];return[
    {img:nightPic(2),ic:'cam2',tag:'Your night',t:'Were you there?',s:'Share your photos and reels',a:'compose',b:'Post yours'},
    {img:nightPic(5),ic:'userplus',tag:'People',t:'Find your people',s:'Follow fans, DJs and hosts',a:'explore',b:'Explore'},
    e&&{img:nightPic(8),ic:'ticket',tag:fmtDate(e.iso),t:e.name,s:e.venue+', '+e.city,a:'evinfo',v:e.id,b:'Get tickets'}]},
  music(){return PLAYLISTS.map((p,i)=>({img:nightPic(3+i),ic:'music',tag:'Playlist',t:p.n,s:p.d,a:'plopen',v:p.id,b:'Open'}))},
  tickets(){const e=EVENTS[0],p=PAST.find(x=>x.photos.length>=4);return[
    e&&{img:nightPic(6),ic:'nav',tag:e.venue,t:'Know the way',s:'Directions to '+e.name,a:'evdir',v:e.id,b:'Directions'},
    e&&{img:nightPic(9),ic:'share',tag:'Better together',t:'Bring your people',s:'Send the event to your friends',a:'shareloc',v:e.id,b:'Share'},
    p&&{img:p.photos[3]||p.photos[0],ic:'cam2',tag:'Last time',t:p.name,s:'See what you are coming to',a:'openpost',v:'rdl-p'+p.id,b:'See photos'}]},
  merch(){return PRODUCTS.map((p,i)=>({...p,i})).filter(p=>p.img).slice(0,5).map(p=>({img:p.img,ic:'bag',tag:p.lbl,t:p.n,s:p.p?'$'+p.p:'Ask for the price',a:'prod',v:p.i,b:'Have a look'}))}
};
function banners(k){
  const l=BANNERS[k]().filter(x=>x&&x.img);if(!l.length)return '';
  return `<div class="fbn rise" style="--i:2" role="group" aria-label="Highlights"><div class="fbs">${l.map(x=>`<button data-a="${x.a}" ${x.v!=null?`data-v="${esc(String(x.v))}"`:''} aria-label="${esc(x.t)}. ${x.b}">${bg(G.b,x.img,900)}<i>${svg(x.ic)}${esc(x.tag)}</i><span><b>${esc(x.t)}</b><em>${esc(x.s)}</em></span><u>${x.b}${svg('go')}</u></button>`).join('')}</div>${l.length>1?`<div class="fbd" aria-hidden="true">${l.map(()=>'<s></s>').join('')}</div>`:''}</div>`;
}
const fbDots=b=>{const n=Math.round(b.scrollLeft/(b.firstElementChild?b.firstElementChild.offsetWidth+10:1));b.parentNode.querySelectorAll('.fbd s').forEach((d,i)=>d.classList.toggle('on',i===n));return n};
const bannerDots=()=>document.querySelectorAll('.fbs').forEach(fbDots);
let fbHold=0;
document.addEventListener('scroll',e=>{const b=e.target;if(b.classList&&b.classList.contains('fbs'))fbDots(b)},true);
document.addEventListener('pointerdown',e=>{if(e.target.closest('.fbs'))fbHold=Date.now()},true);
if(!REDUCED)setInterval(()=>{const b=document.querySelector('.screen.cur .fbs');
  if(!b||document.hidden||S.sheet||cr||pages.length||Date.now()-fbHold<9000||b.children.length<2)return;
  const n=fbDots(b)+1;b.scrollTo({left:n>=b.children.length?0:n*(b.firstElementChild.offsetWidth+10),behavior:'smooth'})},4800);
