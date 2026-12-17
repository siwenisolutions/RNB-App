/* RDLSec: client-side hardening for RnB Dancehall Lovers.
   This is defence in depth only. Anything that protects money, tickets or accounts
   must ALSO be enforced on a server once the backend exists (see SECURITY.md). */
const RDLSec=(function(){
  'use strict';

  /* 1. Clickjacking: refuse to run inside someone else's frame.
     The real fix is the frame-ancestors / X-Frame-Options header (render.yaml). */
  try{
    if(window.top!==window.self){
      document.documentElement.style.display='none';
      try{window.top.location=window.self.location.href}catch(e){}
    }
  }catch(e){document.documentElement.style.display='none'}

  /* 2. Self-XSS warning for anyone told to "paste this into the console". */
  try{
    const big='color:#ff5c7e;font:800 32px sans-serif',small='font:500 14px sans-serif';
    console.log('%cStop!',big);
    console.log('%cThis is a browser feature for developers. If someone told you to paste something here to unlock a feature, get free tickets or "verify" your account, it is a scam and will give them access to your account.',small);
  }catch(e){}

  /* 3. Text cleaning: removes control characters, invisible characters and
     right-to-left override tricks used to spoof names and links, then caps length. */
  const BAD=/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF]/g;
  function clean(s,max,multiline){
    s=String(s==null?'':s);
    try{s=s.normalize('NFKC')}catch(e){}
    s=s.replace(BAD,'');
    s=multiline?s.replace(/\r\n?/g,'\n').replace(/\n{3,}/g,'\n\n'):s.replace(/\s+/g,' ');
    s=s.trim();
    return max?s.slice(0,max):s;
  }

  /* 4. Usernames: letters, numbers, dot and underscore. Names that could be used to
     impersonate the brand or staff are reserved. */
  const RESERVED=/^(rnb|r\.?n\.?b)?\.?(dancehall)?\.?lovers?(official)?$|^(admin|administrator|support|help|security|staff|moderator|mod|official|rnbdancehalllovers|rnb\.dancehall\.lovers|siweni|root|system|team)$/i;
  function handle(h){
    h=clean(h,30).replace(/^@+/,'').toLowerCase().replace(/[^a-z0-9._]/g,'').replace(/\.{2,}/g,'.').replace(/^\.|\.$/g,'');
    return h;
  }
  const reservedHandle=h=>RESERVED.test(h)||/official|admin|support/.test(h);

  /* 5. Safe links: only http(s), never javascript:, data: or other schemes.
     Optional host allowlist for data that comes from third-party APIs. */
  function safeUrl(u,hosts){
    try{
      const x=new URL(String(u||''),location.href);
      if(x.protocol!=='https:'&&!(x.protocol==='http:'&&!hosts))return '';
      if(hosts&&!hosts.some(h=>x.hostname===h||x.hostname.endsWith('.'+h)))return '';
      if(x.username||x.password)return '';
      return x.href;
    }catch(e){return ''}
  }
  const MEDIA_HOSTS=['mzstatic.com','apple.com','dzcdn.net','deezer.com','spotify.com'];

  /* 6. Rate limits (per device). Stops spam bursts from scripts and AI bots.
     The server must apply its own limits too. */
  const RL='rdl_rl';
  function limit(key,max,windowMs){
    let m;try{m=JSON.parse(sessionStorage.getItem(RL)||'{}')}catch(e){m={}}
    const now=Date.now(),list=(m[key]||[]).filter(t=>now-t<windowMs);
    if(list.length>=max){m[key]=list;try{sessionStorage.setItem(RL,JSON.stringify(m))}catch(e){}return false}
    list.push(now);m[key]=list;try{sessionStorage.setItem(RL,JSON.stringify(m))}catch(e){}
    return true;
  }

  /* 7. Spam and scam signals for comments, captions and messages. */
  const SCAM=/(free\s*tickets?|whats\s*app\s*me|dm\s*me\s*for\s*(cheap|free)|send\s*(money|ecocash|airtime)|crypto|bitcoin|usdt|giveaway\s*winner|verify\s*your\s*account|click\s*(the\s*)?link|onlyfans|\bloan\b|investment\s*opportunity)/i;
  const URLISH=/(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|co|xyz|top|link|click|shop|me|ly|gg|app)\b)/ig;
  const recent=[];
  function spam(text,opts){
    opts=opts||{};const t=String(text||'');
    const links=(t.match(URLISH)||[]).length;
    if(links>(opts.links==null?0:opts.links))return 'Links are not allowed here yet.';
    if(SCAM.test(t))return 'This looks like a scam message, so it was not sent.';
    if(/(.)\1{9,}/.test(t))return 'That message looks like spam.';
    if(t.length>20&&t.replace(/[^A-Z]/g,'').length/t.replace(/[^A-Za-z]/g,'').length>.8)return 'Please don\'t write in all caps.';
    const key=t.toLowerCase().replace(/\s+/g,' ').trim(),now=Date.now();
    while(recent.length&&now-recent[0][1]>120000)recent.shift();
    if(recent.filter(r=>r[0]===key).length>=2)return 'You already sent that.';
    recent.push([key,now]);
    return '';
  }

  /* 8. Uploads: allowlisted types and sizes only. SVG and HTML are refused
     (they can carry scripts). Photos are re-encoded to strip EXIF data such as GPS location. */
  const IMG=['image/jpeg','image/png','image/webp','image/gif','image/heic','image/heif'];
  const VID=['video/mp4','video/quicktime','video/webm','video/3gpp'];
  function checkFile(f,kind){
    if(!f)return 'No file.';
    const t=(f.type||'').toLowerCase();
    if(kind!=='video'&&IMG.includes(t)){if(f.size>20*1048576)return 'Photos must be under 20 MB.';return ''}
    if(kind!=='image'&&VID.includes(t)){if(f.size>200*1048576)return 'Videos must be under 200 MB.';return ''}
    return 'That file type is not supported. Use JPG, PNG, WebP, HEIC, MP4 or MOV.';
  }
  async function stripImage(f,maxSide){
    maxSide=maxSide||2048;
    try{
      if(!window.createImageBitmap||/gif/.test(f.type))return f;
      const bmp=await createImageBitmap(f,{imageOrientation:'from-image'});
      const s=Math.min(1,maxSide/Math.max(bmp.width,bmp.height));
      const c=document.createElement('canvas');c.width=Math.round(bmp.width*s);c.height=Math.round(bmp.height*s);
      c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
      return await new Promise(r=>c.toBlob(b=>r(b||f),'image/jpeg',.88));
    }catch(e){return f}
  }

  /* 9. Password hashing: PBKDF2-SHA256, 210,000 rounds, 16-byte random salt.
     (Accounts are still device-local until the server exists.) */
  const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
  function salt(){const a=new Uint8Array(16);crypto.getRandomValues(a);return hex(a)}
  async function pbkdf2(pw,s,iter){
    const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']);
    const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:new TextEncoder().encode(s),iterations:iter||210000,hash:'SHA-256'},k,256);
    return hex(bits);
  }
  function same(a,b){a=String(a);b=String(b);if(a.length!==b.length)return false;let r=0;for(let i=0;i<a.length;i++)r|=a.charCodeAt(i)^b.charCodeAt(i);return r===0}
  function randCode(n){const a=new Uint32Array(1);crypto.getRandomValues(a);return String(a[0]%Math.pow(10,n)).padStart(n,'0')}

  /* 10. Password rules (NIST 800-63B style): length, not common, not the email or name. */
  const COMMON=['password','password1','password123','12345678','123456789','1234567890','qwerty123','qwertyuiop','iloveyou','11111111','00000000','abc12345','abcd1234','passw0rd','welcome1','sunshine1','princess1','football1','letmein1','admin123','zimbabwe','harare123','bulawayo','dancehall','rnbdancehall','rnb12345','12341234','87654321','asdfghjk','zaq12wsx','1q2w3e4r','11223344','monkey123','dragon123','baseball1','superman1','trustno1'];
  function pwIssue(pw,email,name){
    pw=String(pw||'');
    if(pw.length<10)return 'Use at least 10 characters. A short phrase works well.';
    if(pw.length>128)return 'That password is too long.';
    const l=pw.toLowerCase();
    if(COMMON.includes(l)||/^(.)\1+$/.test(pw)||/^(0123456789|123456789|abcdefghij)/.test(l))return 'That password is too common. Pick something harder to guess.';
    const user=String(email||'').toLowerCase().split('@')[0];
    if(user.length>3&&l.includes(user))return 'Don\'t use your email in your password.';
    if(name&&name.length>3&&l.includes(String(name).toLowerCase().split(' ')[0]))return 'Don\'t use your name in your password.';
    if(!/[a-z]/i.test(pw)||!/[^a-z]/i.test(pw))return 'Mix letters with numbers or symbols.';
    return '';
  }

  /* 11. Login throttling with growing lockouts (5 tries, then 30 s, 1 min, 5 min, 15 min...). */
  const LK='rdl_lock';
  function lockInfo(id){let m;try{m=JSON.parse(localStorage.getItem(LK)||'{}')}catch(e){m={}}return{m,r:m[id]||{f:0,until:0,n:0}}}
  function lockedFor(id){const {r}=lockInfo(id);return Math.max(0,r.until-Date.now())}
  function failed(id){const {m,r}=lockInfo(id);r.f++;if(r.f>=5){r.n++;r.until=Date.now()*1+[30,60,300,900,3600][Math.min(r.n-1,4)]*1000;r.f=0}m[id]=r;try{localStorage.setItem(LK,JSON.stringify(m))}catch(e){}return lockedFor(id)}
  function succeeded(id){const {m}=lockInfo(id);delete m[id];try{localStorage.setItem(LK,JSON.stringify(m))}catch(e){}}

  /* 12. Sessions expire after 30 days, or after 14 days without opening the app. */
  const MAXAGE=30*864e5,IDLE=14*864e5;
  function sessionValid(u){if(!u)return false;const now=Date.now();if(!u.iat)return true;return now-u.iat<MAXAGE&&now-(u.seen||u.iat)<IDLE}

  /* 13. Bot checks for forms: a hidden honeypot field plus a minimum fill time. */
  const opened={};
  const formOpened=k=>{opened[k]=Date.now()};
  function looksLikeBot(k,honey){return !!(honey&&honey.value)||(opened[k]&&Date.now()-opened[k]<1200)}

  /* 14. Storage hygiene: drop oversize or malformed keys so a corrupted or tampered
     value cannot break the app. */
  function sweepStorage(){
    try{
      for(let i=localStorage.length-1;i>=0;i--){
        const k=localStorage.key(i);if(!k||!k.startsWith('rdl_'))continue;
        const v=localStorage.getItem(k)||'';
        if(v.length>3e6){localStorage.removeItem(k);continue}
        if(/^[\[{"]/.test(v)){try{JSON.parse(v)}catch(e){localStorage.removeItem(k)}}
      }
    }catch(e){}
  }
  sweepStorage();

  /* 15. Broken images: replaces inline onerror="" handlers so the CSP can forbid inline script. */
  document.addEventListener('error',e=>{const t=e.target;if(t&&t.tagName==='IMG'){if(t.hasAttribute('data-rm'))t.remove();else t.setAttribute('data-bad','1')}},true);

  /* 16. Last-resort error handler: no stack traces shown to users, app keeps running. */
  let errN=0;
  window.addEventListener('error',e=>{if(e.target&&e.target!==window)return;if(++errN<4&&typeof toast==='function')toast('Something went wrong. Try that again.',{type:'err'})});
  window.addEventListener('unhandledrejection',()=>{});

  /* 17. Card data never persists: wipe card inputs when the page is hidden or left. */
  function wipeCards(){document.querySelectorAll('#cc-num,#cc-cvc,#cc-exp,#cc-name,#otp').forEach(i=>{i.value=''});try{if(window.S&&S.pw){S.pw.cf=null}}catch(e){}}
  window.addEventListener('pagehide',wipeCards);

  return Object.freeze({clean,handle,reservedHandle,safeUrl,MEDIA_HOSTS,limit,spam,checkFile,stripImage,salt,pbkdf2,same,randCode,pwIssue,lockedFor,failed,succeeded,sessionValid,formOpened,looksLikeBot,wipeCards});
})();
