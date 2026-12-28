/* Instagram-style reel controls: tap to pause, hold to pause, double-tap like, mute, scrubbable progress, follow, audio row, more. */
Object.assign(I,{
  vol:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12"/>',
  volx:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/>',
  dots3:'<circle cx="5" cy="12" r="1.600" fill="currentColor"/><circle cx="12" cy="12" r="1.600" fill="currentColor"/><circle cx="19" cy="12" r="1.600" fill="currentColor"/>'
});
const secOf=id=>document.querySelector('.reel[data-rid="'+id+'"]');
const ytCmd=(sec,func,args)=>{const f=sec&&sec.querySelector('.yt iframe');if(!f)return false;try{f.contentWindow.postMessage(JSON.stringify({event:'command',func,args:args||[]}),'https://www.youtube.com')}catch(e){}return true};
const vidOf=sec=>sec&&sec.querySelector('video[data-reel]');
const speaker=()=>svg(S.rmuted?'volx':'vol','style="width:26px;height:26px"');

const _reelHTML=reelHTML;
reelHTML=function(r){
  let h=_reelHTML(r);
  const me=r.u==='You',fol=!!S.follow[r.u];
  h=h.replace(/(<b style="font-size:15px;color:#fff">[^<]*<\/b>)/,`<span class="rav">${esc((r.u||'?')[0].toUpperCase())}</span>$1${me?'':`<button class="rfol ${fol?'on':''}" data-a="rfollow" data-v="${r.id}">${folL(fol)}</button>`}`);
  h=h.replace(/data-a="sharepost" aria-label="Share"/,`data-a="sharepost" data-v="${r.id}" aria-label="Share"`);
  h=h.replace(/(<button data-a="sharepost"[^>]*>[\s\S]*?<\/button>)(<\/div>)/,`$1<button data-a="pmore" data-v="${r.id}" aria-label="More options">${svg('dots3','style="width:26px;height:26px"')}</button>$2`);
  h=h.replace(/<div class="ract">/,`<div class="ract"><button data-a="rmute" aria-label="${S.rmuted?'Unmute':'Mute'}" class="rmu">${speaker()}</button>`);
  const audio=`<div class="raud">${svg('music','style="width:14px;height:14px"')}<span>Original audio · ${esc(r.u)}</span></div>`;
  h=h.replace(/<\/div><\/section>\s*$/,`${audio}</div><div class="rpi" aria-hidden="true"></div><div class="rprog" data-rid="${r.id}" role="slider" aria-label="Seek" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0"><b></b></div></section>`);
  return h;
};

/* play / pause */
function reelPaused(sec){return sec.dataset.paused==='1'}
function setReelPaused(sec,p,flash){
  if(!sec)return;sec.dataset.paused=p?'1':'0';
  const v=vidOf(sec);
  if(v){p?v.pause():v.play().catch(()=>{})}
  ytCmd(sec,p?'pauseVideo':'playVideo');
  if(flash){const i=sec.querySelector('.rpi');if(i){i.innerHTML=svg(p?'pause':'play','style="width:34px;height:34px"');i.classList.remove('show');void i.offsetWidth;i.classList.add('show')}}
}
/* tap = pause/play, double-tap = like */
let rtLast={t:0,id:''},rtTimer=null,rtHold=false;
A.reeltap=v=>{
  if(rtHold){rtHold=false;return}
  const sec=secOf(v),now=Date.now();
  if(rtLast.id===v&&now-rtLast.t<300){
    clearTimeout(rtTimer);rtLast={t:0,id:''};
    if(!isLiked(v)){if(!RDLAuth.token())return needAccount();setLike(v,true);buzz(20)}
    const b=document.createElement('div');b.className='bheart';b.style.top='46%';b.innerHTML=svg('heart','style="width:96px;height:96px;fill:#fff"');sec.appendChild(b);
    b.animate([{opacity:0,transform:'translate(-50%,-50%) scale(.4)'},{opacity:1,transform:'translate(-50%,-50%) scale(1.15)',offset:.35},{opacity:1,transform:'translate(-50%,-50%) scale(1)',offset:.6},{opacity:0,transform:'translate(-50%,-60%) scale(1)'}],{duration:800,easing:'ease-out'}).onfinish=()=>b.remove();
    setTimeout(()=>{const hb=sec.querySelector('.ract [data-a="like"]');if(hb){hb.setAttribute('aria-pressed','true');const hh=hb.querySelector('.heart');if(hh){hh.classList.add('on');hh.style.color='#ff5a5f';const s=hh.querySelector('svg');if(s)s.style.fill='currentColor'}}},0);
    return;
  }
  rtLast={t:now,id:v};
  clearTimeout(rtTimer);rtTimer=setTimeout(()=>{rtLast={t:0,id:''};setReelPaused(sec,!reelPaused(sec),true)},300);
};
/* hold to pause */
let holdT=null,holdSec=null;
document.addEventListener('pointerdown',e=>{const t=e.target.closest('.rtap');if(!t)return;const sec=t.closest('.reel');holdT=setTimeout(()=>{holdT=null;rtHold=true;holdSec=sec;if(!reelPaused(sec))setReelPaused(sec,true,false);sec.dataset.holding='1'},320)},true);
const endHold=()=>{if(holdT){clearTimeout(holdT);holdT=null}if(holdSec){const s=holdSec;holdSec=null;if(s.dataset.holding==='1'){s.dataset.holding='0';setReelPaused(s,false,false)}setTimeout(()=>{rtHold=false},60)}};
document.addEventListener('pointerup',endHold,true);document.addEventListener('pointercancel',endHold,true);

/* mute */
function applyMute(){
  document.querySelectorAll('.reel').forEach(sec=>{
    const v=vidOf(sec);if(v)v.muted=S.rmuted;
    ytCmd(sec,S.rmuted?'mute':'unMute');
    const b=sec.querySelector('.rmu');if(b){b.innerHTML=speaker();b.setAttribute('aria-label',S.rmuted?'Unmute':'Mute')}
    const bd=sec.querySelector('.badge.blk');if(bd&&!S.rmuted)bd.remove();
  });
}
A.rmute=()=>{S.rmuted=!S.rmuted;applyMute();buzz(12)};
const _loadReel=loadReel;
loadReel=function(sec){
  _loadReel(sec);
  const v=vidOf(sec);if(v)v.muted=S.rmuted;
  sec.dataset.paused='0';
  const f=sec.querySelector('.yt iframe');
  if(f&&!f.dataset.l){f.dataset.l='1';f.addEventListener('load',()=>{try{f.contentWindow.postMessage(JSON.stringify({event:'listening',id:1,channel:'widget'}),'https://www.youtube.com')}catch(e){}})}
};

/* progress */
const setProg=(sec,p)=>{const b=sec&&sec.querySelector('.rprog b');if(b)b.style.width=Math.max(0,Math.min(100,p*100))+'%'};
document.addEventListener('timeupdate',e=>{const v=e.target;if(!v||!v.matches||!v.matches('video[data-reel]'))return;setProg(v.closest('.reel'),v.duration?v.currentTime/v.duration:0)},true);
window.addEventListener('message',e=>{
  if(typeof e.data!=='string'||e.data.charAt(0)!=='{')return;
  let d;try{d=JSON.parse(e.data)}catch(x){return}
  if(d.event!=='infoDelivery'||!d.info)return;
  const secs=document.querySelectorAll('.reel');
  for(const sec of secs){const f=sec.querySelector('.yt iframe');if(f&&f.contentWindow===e.source){
    if(d.info.duration)sec.dataset.dur=d.info.duration;
    if(typeof d.info.currentTime==='number'&&sec.dataset.dur&&!sec.dataset.scrub)setProg(sec,d.info.currentTime/sec.dataset.dur);
    break}}
});
/* scrub */
let scrubSec=null;
const seekTo=(sec,x)=>{const bar=sec.querySelector('.rprog'),r=bar.getBoundingClientRect(),p=Math.max(0,Math.min(1,(x-r.left)/r.width));setProg(sec,p);
  const v=vidOf(sec);if(v&&v.duration)v.currentTime=p*v.duration;
  if(sec.dataset.dur)ytCmd(sec,'seekTo',[p*sec.dataset.dur,true])};
document.addEventListener('pointerdown',e=>{const bar=e.target.closest('.rprog');if(!bar)return;scrubSec=bar.closest('.reel');scrubSec.dataset.scrub='1';scrubSec.classList.add('scrubbing');seekTo(scrubSec,e.clientX);e.preventDefault()},true);
document.addEventListener('pointermove',e=>{if(scrubSec)seekTo(scrubSec,e.clientX)},true);
const endScrub=()=>{if(scrubSec){const s=scrubSec;scrubSec=null;setTimeout(()=>{delete s.dataset.scrub;s.classList.remove('scrubbing')},400)}};
document.addEventListener('pointerup',endScrub,true);document.addEventListener('pointercancel',endScrub,true);

/* follow */
A.rfollow=async v=>{const r=S.reels.find(x=>x.id===v);if(!r)return;
  if(S.follow[r.u]){const y=await confirmDlg({title:'Unfollow '+r.u+'?',body:'You will stop seeing their reels in your feed.',ok:'Unfollow',danger:true});if(!y)return;S.follow[r.u]=0}else{S.follow[r.u]=1;ok('Following '+r.u)}
  store('rdl_follow',S.follow);
  document.querySelectorAll('.reel').forEach(sec=>{const rr=S.reels.find(x=>x.id===sec.dataset.rid);const b=sec.querySelector('.rfol');if(b&&rr&&rr.u===r.u){const on=!!S.follow[r.u];b.classList.toggle('on',on);b.innerHTML=folL(on)}})};
