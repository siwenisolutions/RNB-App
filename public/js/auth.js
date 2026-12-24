/* Login: email + password, phone code, Google, Apple, Facebook, X and guest.
   Email accounts live on the RnB Dancehall Lovers website, so the same account
   works on the website and in the app: the app keeps a signed token, not a
   cookie. These are customer accounts only - there is no admin sign-in here.
   Phone and social sign-ins record their details in the same Contacts list the
   website uses. Social buttons run a demo sign-in until OAuth keys are added. */
const RDLAuth=(function(){
  const KU='rdl_users',KA='rdl_auth';
  const user=()=>{const u=load(KA,null);if(u&&!RDLSec.sessionValid(u)){try{localStorage.removeItem(KA)}catch(e){}return null}return u};
  const token=()=>{const u=user();return u&&u.token||''};
  (()=>{const u=load(KA,null);if(u&&RDLSec.sessionValid(u)){u.seen=Date.now();store(KA,u)}})();
  const G='<svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
  const AP='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z"/></svg>';
  const FB='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="#1877F2" d="M24 12a12 12 0 1 0-13.900 11.900v-8.400H7.100V12h3V9.400c0-3 1.800-4.700 4.500-4.700 1.300 0 2.700.2 2.700.2v3h-1.500c-1.500 0-2 .9-2 1.900V12h3.400l-.5 3.500h-2.900v8.400A12 12 0 0 0 24 12z"/></svg>';
  const XX='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>';
  const CODES=[['ZW','+263','Zimbabwe'],['ZA','+27','South Africa'],['GB','+44','United Kingdom'],['US','+1','United States'],['NG','+234','Nigeria'],['KE','+254','Kenya'],['BW','+267','Botswana'],['ZM','+260','Zambia']];
  const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
  async function hash(pw,salt){const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(salt+':'+pw));return hex(d)}
  const handleOf=n=>(n||'user').toLowerCase().replace(/[^a-z0-9]+/g,'.').replace(/^\.|\.$/g,'').slice(0,24)||'user';
  /* Accounts live on the website (rnbdancehalllovers.co.zw/api/app), so they are
     the same on every device and in the app. The answer carries a signed token,
     kept here and never a cookie, so this works from the app's own site. */
  const API=(typeof SITE_ORIGIN!=='undefined'?SITE_ORIGIN:'https://rnbdancehalllovers.co.zw')+'/api/app';
  async function api(path,body,ms){
    const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||10000);
    try{
      const r=await fetch(API+path,{method:body?'POST':'GET',signal:c.signal,cache:'no-store',
        headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined});
      clearTimeout(t);
      let j=null;try{j=await r.json()}catch(e){}
      return{status:r.status,ok:r.ok,json:j};
    }catch(e){clearTimeout(t);return{status:0,ok:false,offline:true,json:null}}
  }
  const apiErr=(j,fallback)=>(j&&(j.error||j.message))||fallback;
  function logContact(details){try{api('/contact',details).catch(()=>{})}catch(e){}}
  /* On open, ask the website whether this account still exists (it may have been
     removed, or its password changed on another device). Only a definite "no"
     signs someone out; being offline never does. */
  (async()=>{const u=load(KA,null);if(!u||!u.token||!RDLSec.sessionValid(u))return;
    const r=await api('/me');if(!r.ok||!r.json)return;
    if(r.json.loggedIn===false){try{localStorage.removeItem(KA)}catch(e){}return}
    if(r.json.account){u.name=r.json.account.name||u.name;u.email=r.json.account.email||u.email;store(KA,u)}
  })();
  function signIn(u){
    u=Object.assign({},u,{name:RDLSec.clean(u.name||'',40),iat:Date.now(),seen:Date.now()});
    store(KA,u);
    if(u.name){S.prof.name=u.name;S.prof.handle=handleOf(u.name);store('rdl_prof',S.prof)}
    if(S.screen==='home'||S.screen==='profile')rerender();
    if(typeof syncOwnOrders==='function')syncOwnOrders();
    /* Picking up a checkout that paused for sign-in. */
    const resume=sessionStorage.getItem('rdl_resume_pay');
    if(resume){sessionStorage.removeItem('rdl_resume_pay');setTimeout(()=>{const e=EVENTS.find(x=>x.id===+resume);if(e&&typeof A!=='undefined'&&A.paydirect)A.paydirect(e.id)},350)}
    if(sessionStorage.getItem('rdl_resume_merch')){sessionStorage.removeItem('rdl_resume_merch');setTimeout(()=>{if(S.pm&&typeof openSheet==='function')openSheet('paymerch',{})},350)}
  }
  let w=null,st={v:'home',mode:'in',err:'',busy:'',cc:'+263',phone:'',code:'',pending:null,show:false};
  const top='max(22px,env(safe-area-inset-top))';
  const field=(id,label,type,val,extra='')=>`<label class="afl"><span>${label}</span><input id="${id}" type="${type}" value="${esc(val||'')}" ${extra} style="font-size:16px"></label>`;
  function view(){
    const err=st.err?`<div class="aerr" role="alert">${esc(st.err)}</div>`:'';
    const head=(t,s,back)=>`${back?`<button class="aback" data-u="home" aria-label="Back">${svg('back')}</button>`:''}<h1>${t}</h1><p>${s}</p>`;
    if(st.v==='email'){
      const up=st.mode==='up';
      return `${head(up?'Create your account':'Welcome back',up?'Use your email to get your tickets and saved events.':'Sign in with your email and password.',1)}${err}
      ${up?field('a-name','Your name','text',st.name,'autocomplete="name" maxlength="40"'):''}
      ${field('a-email','Email','email',st.email,'autocomplete="email" inputmode="email" autocapitalize="off"')}
      ${up?field('a-phonef','WhatsApp number (optional)','tel',st.phoneField,'autocomplete="tel" inputmode="tel"'):''}
      <input id="a-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">
      <label class="afl"><span>Password</span><span class="apw"><input id="a-pw" type="${st.show?'text':'password'}" autocomplete="${up?'new-password':'current-password'}" style="font-size:16px"><button data-u="show" type="button" aria-label="Show password">${st.show?'Hide':'Show'}</button></span></label>
      ${up?'<label style="display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.4;margin:2px 0 12px"><input id="a-news" type="checkbox" style="width:auto;margin-top:3px"><span>Send me event news and offers by WhatsApp or email. I can ask to stop at any time.</span></label>':''}
      <button class="abig dark" data-u="email-go">${st.busy==='email'?'Please wait…':up?'Create account':'Sign in'}</button>
      <div class="arow">${up?'<span></span>':'<button data-u="forgot">Forgot password?</button>'}<button data-u="mode">${up?'I already have an account':'Create an account'}</button></div>`;
    }
    if(st.v==='phone'){
      return `${head('Your phone number','We will text you a 6 digit code.',1)}${err}
      <div class="aph"><select id="a-cc" aria-label="Country code">${CODES.map(([c,d,n])=>`<option value="${d}" ${d===st.cc?'selected':''}>${c} ${d}</option>`).join('')}</select><input id="a-phone" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="771 234 567" value="${esc(st.phone)}" style="font-size:16px"></div>
      <button class="abig mint" data-u="phone-go">${st.busy==='phone'?'Sending…':'Send code'}</button>`;
    }
    if(st.v==='code'){
      return `${head('Enter the code','Sent to '+esc(st.cc+' '+st.phone)+'.',1)}${err}
      <input id="a-code" class="acode" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000" value="${esc(st.code)}" aria-label="6 digit code">
      <button class="abig mint" data-u="code-go">Verify</button>
      <div class="arow"><button data-u="resend">Send a new code</button><span></span></div>`;
    }
    if(st.v==='name'){
      return `<h1>What should we call you?</h1><p>This is the name on your profile and tickets.</p>${err}
      ${field('a-name','Your name','text',st.name,'autocomplete="name" maxlength="40"')}
      <button class="abig dark" data-u="name-go">Continue</button>`;
    }
    return `<h1>${user()?'Welcome back':'Welcome'}</h1><p>Sign in to keep your tickets, saves and posts with you.</p>${err}${user()?`<button class="abig acont" data-u="cont">${svg('user','style="width:20px;height:20px"')}Continue as ${esc((user().name||user().email||'guest').split(' ')[0])}</button><div class="aor"><span>or use another account</span></div>`:''}
    <button class="abig dark" data-u="email">${svg('send','style="width:20px;height:20px"')}Continue with email</button>
    <button class="abig mint" data-u="phone"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:20px;height:20px"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>Continue with phone</button>
    <div class="aor"><i></i><span>or</span><i></i></div>
    <div class="asoc">${[['google',G,'Google'],['apple',AP,'Apple'],['facebook',FB,'Facebook'],['x',XX,'X']].map(([k,i,l])=>`<button data-u="soc" data-p="${k}" aria-label="Continue with ${l}" ${st.busy===k?'class="busy"':''}>${st.busy===k?'<i class="aspin"></i>':i}</button>`).join('')}</div>
    <button class="aguest" data-u="guest">Continue as guest</button>
    <p class="aterms">By continuing you agree to the Terms and Privacy Policy.</p>`;
  }
  function paint(){
    if(!w)return;
    $('.apanel .abody',w).innerHTML=view();
    const f=w.querySelector('input:not([type=hidden])');
    if(f&&st.v!=='home'&&!st._nofocus)setTimeout(()=>{try{f.focus({preventScroll:true})}catch(e){}},60);
  }
  function go(v,extra){const prev=st.v;Object.assign(st,{v,err:'',busy:''},extra||{});if(v!==prev&&(v==='email'||v==='phone'))RDLSec.formOpened('auth');paint()}
  function done(u,needName){
    if(needName&&!u.name){st.pending=u;go('name',{name:''});return}
    signIn(u);close();ok('Signed in'+(u.name?' as '+u.name.split(' ')[0]:''));
    /* A phone sign-in has no password to check, but the name and number still
       belong in the same Contacts list the website writes to. */
    if(u.method==='phone'&&u.name)logContact({name:u.name,phone:u.phone||u.id});
  }
  function close(){
    if(!w)return;const x=w;w=null;
    if(REDUCED)x.remove();else x.animate([{opacity:1},{opacity:0}],{duration:320,easing:'ease-out',fill:'both'}).onfinish=()=>x.remove();
  }
  async function emailGo(){
    const em=RDLSec.clean($('#a-email',w).value||'',254).toLowerCase(),pw=$('#a-pw',w).value||'',nm=st.mode==='up'?RDLSec.clean($('#a-name',w).value||'',40):'';
    const ph=st.mode==='up'?RDLSec.clean($('#a-phonef',w).value||'',30):'';
    st.email=em;st.name=nm;st.phoneField=ph;
    if(RDLSec.looksLikeBot('auth',$('#a-hp',w)))return go('email',{err:'Please try again.',email:em,name:nm});
    const wait=RDLSec.lockedFor('e:'+em);if(wait)return go('email',{err:'Too many attempts. Try again in '+Math.ceil(wait/1000)+' seconds.',email:em,name:nm});
    if(!RDLSec.limit('auth',10,60000))return go('email',{err:'Too many attempts. Wait a minute and try again.',email:em,name:nm});
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(em))return go('email',{err:'Enter a valid email address.',email:em,name:nm});
    if(st.mode==='up'&&nm.length<2)return go('email',{err:'Enter your name.',email:em,name:nm});
    if(st.mode==='up'){const iss=RDLSec.pwIssue(pw,em,nm);if(iss)return go('email',{err:iss,email:em,name:nm})}
    else if(!pw)return go('email',{err:'Enter your password.',email:em});
    st.busy='email';paint();
    /* The real account is made on the website, so it is the same one there. */
    const res=await api(st.mode==='up'?'/register':'/login',
      st.mode==='up'
        ?{name:nm,email:em,phone:ph,password:pw,news:!!($('#a-news',w)&&$('#a-news',w).checked)}
        :{email:em,password:pw});
    if(res.ok&&res.json&&res.json.token){
      RDLSec.succeeded('e:'+em);
      const a=res.json.account||{};
      done({method:'email',id:em,name:a.name||nm||em.split('@')[0],email:a.email||em,phone:a.phone||ph,token:res.json.token});
      return;
    }
    if(!res.offline){
      const msg=apiErr(res.json,st.mode==='up'?'Could not create your account. Please try again.':'Email or password is wrong.');
      if(res.status===401)RDLSec.failed('e:'+em);
      return go('email',{err:msg,email:em,name:nm});
    }
    if(st.mode==='up')return go('email',{err:'You need a connection to create your account. Please try again once you are online.',email:em,name:nm});
    /* Offline sign-in: only an account that was made on this device before the
       website accounts existed can still open the app without a connection. */
    const users=load(KU,{});
    try{
      const u=users[em];
      let okPw=false;
      if(u&&u.v===2)okPw=RDLSec.same(u.h,await RDLSec.pbkdf2(pw,u.salt));
      else if(u&&RDLSec.same(u.h,await hash(pw,u.salt))){okPw=true;u.salt=RDLSec.salt();u.h=await RDLSec.pbkdf2(pw,u.salt);u.v=2;store(KU,users)}
      else await RDLSec.pbkdf2(pw,'timing-pad');
      if(!okPw){const l=RDLSec.failed('e:'+em);return go('email',{err:l?'Too many attempts. Try again in '+Math.ceil(l/1000)+' seconds.':'Email or password is wrong.',email:em})}
      RDLSec.succeeded('e:'+em);
      done({method:'email',id:em,name:u.name,phone:u.phone,local:true});
    }catch(e){go('email',{err:'Could not sign in on this browser.',email:em})}
  }
  function sendCode(){
    const raw=($('#a-phone',w).value||'').replace(/[^\d]/g,'');st.cc=$('#a-cc',w).value;st.phone=raw;
    if(raw.length<7||raw.length>12)return go('phone',{err:'Enter a valid phone number.',phone:raw});
    const wait=RDLSec.lockedFor('p:'+st.cc+raw);if(wait)return go('phone',{err:'Too many attempts. Try again in '+Math.ceil(wait/1000)+' seconds.',phone:raw});
    if(!RDLSec.limit('sms',3,10*60000))return go('phone',{err:'Too many codes requested. Wait 10 minutes and try again.',phone:raw});
    st.busy='phone';paint();
    setTimeout(()=>{
      st.sent=RDLSec.randCode(6);st.sentAt=Date.now();st.tries=0;
      go('code',{code:''});
      if(typeof banner==='function')banner({k:'order',t:'Your code is '+st.sent+'. It expires in 10 minutes.'});
    },900);
  }
  function codeGo(){
    const c=($('#a-code',w).value||'').trim();
    if(!st.sent||Date.now()-st.sentAt>10*60000){st.sent='';return go('code',{err:'That code has expired. Send a new one.',code:''})}
    if(!RDLSec.same(c,st.sent)){st.tries=(st.tries||0)+1;if(st.tries>=5){st.sent='';RDLSec.failed('p:'+st.cc+st.phone);return go('phone',{err:'Too many wrong codes. Request a new one.'})}return go('code',{err:'That code is not right. '+(5-st.tries)+' tries left.',code:''})}
    st.sent='';RDLSec.succeeded('p:'+st.cc+st.phone);
    done({method:'phone',id:st.cc+st.phone,phone:st.cc+st.phone},true);
  }
  const socName={google:'Google',apple:'Apple',facebook:'Facebook',x:'X'};
  function social(p){
    st.busy=p;st.err='';paint();
    // Demo sign-in: real OAuth needs a provider client key and a server. Plug it in here per provider.
    setTimeout(()=>{st.busy='';done({method:p,id:p+':'+Date.now()},true)},1100);
  }
  const H={
    home:()=>go('home'),email:()=>go('email',{mode:st.mode||'in'}),phone:()=>go('phone'),
    mode:()=>go('email',{mode:st.mode==='up'?'in':'up',email:($('#a-email',w)||{}).value||st.email}),
    show:()=>{const pw=$('#a-pw',w).value,em=$('#a-email',w).value,nm=st.mode==='up'?$('#a-name',w).value:'';st.show=!st.show;st.email=em;st.name=nm;st._nofocus=1;paint();st._nofocus=0;$('#a-pw',w).value=pw},
    'email-go':emailGo,'phone-go':sendCode,'code-go':codeGo,resend:()=>sendCode2(),
    forgot:()=>{const em=(($('#a-email',w)||{}).value||'').trim().toLowerCase();if(!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(em))return go('email',{err:'Type your email first, then tap Forgot password.',email:em});go('email',{email:em});if(!RDLSec.limit('reset',3,15*60000))return fail('Too many requests. Try again later.');ok('If an account uses '+em+', a reset link is on its way.')},
    soc:b=>social(b.dataset.p),
    cont:()=>{close();ok('Welcome back'+(user().name?', '+user().name.split(' ')[0]:''))},
    guest:()=>{done({method:'guest',id:'guest',name:''})},
    'name-go':()=>{const n=RDLSec.clean($('#a-name',w).value||'',40);if(n.length<2)return go('name',{err:'Enter your name.',name:n});done({...st.pending,name:n})}
  };
  function sendCode2(){if(st.sentAt&&Date.now()-st.sentAt<30000)return go('code',{err:'Wait '+Math.ceil((30000-(Date.now()-st.sentAt))/1000)+' seconds before asking for a new code.'});if(!RDLSec.limit('sms',3,10*60000))return go('code',{err:'Too many codes requested. Wait 10 minutes.'});st.sent=RDLSec.randCode(6);st.sentAt=Date.now();st.tries=0;go('code',{code:''});banner({k:'order',t:'Your new code is '+st.sent+'.'})}
  function show(){
    if(w)return;
    st={v:'home',mode:'in',err:'',busy:'',cc:(CODES.find(c=>c[0]===S.country)||CODES[0])[1],phone:'',code:'',pending:null,show:false};
    const L=$('#layer');w=document.createElement('div');w.className='auth';
    w.innerHTML=`<div class="abg" style="position:absolute;inset:0">${bg(G.d,'m:42',1100)}</div><div class="agr"></div><div class="ahero" style="padding-top:${top}">${logo(128)}</div><div class="apanel"><div class="abody"></div></div>`;
    L.appendChild(w);paint();
    w.addEventListener('click',e=>{const b=e.target.closest('[data-u]');if(!b)return;const f=H[b.dataset.u];if(f)f(b)});
    w.addEventListener('input',e=>{if(e.target.id==='a-code'){e.target.value=e.target.value.replace(/\D/g,'');if(e.target.value.length===6)codeGo()}});
    w.addEventListener('keydown',e=>{if(e.key==='Enter'){const v=st.v;if(v==='email')emailGo();else if(v==='phone')sendCode();else if(v==='name')H['name-go']()}});
    if(!REDUCED)w.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:420,easing:SP,fill:'both'});
  }
  function logout(){try{['rdl_dm','rdl_rl'].forEach(k=>localStorage.removeItem(k));localStorage.removeItem(KA);sessionStorage.clear()}catch(e){}}
  return{user,token,show,logout};
})();
function gateLogin(){RDLAuth.show()}
