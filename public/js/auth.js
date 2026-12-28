/* Login with the website's own account: the same email and password work on the website and in the app.
   The app keeps a signed token, not a cookie. There is no admin sign-in here. */
const RDLAuth=(function(){
  const KA='rdl_auth';
  const user=()=>{const u=load(KA,null);if(u&&!RDLSec.sessionValid(u)){try{localStorage.removeItem(KA)}catch(e){}return null}return u};
  const token=()=>{const u=user();return u&&u.token||''};
  (()=>{const u=load(KA,null);if(u&&!u.token&&u.method!=='guest'){try{localStorage.removeItem(KA)}catch(e){}return}if(u&&RDLSec.sessionValid(u)){u.seen=Date.now();store(KA,u)}})();
  /* Accounts live on the website (rnbdancehalllovers.co.zw/api/app), so they are
     the same on every device and in the app. The answer carries a signed token,
     kept here and never a cookie, so this works from the app's own site. */
  const API=(typeof SITE_ORIGIN!=='undefined'?SITE_ORIGIN:'https://rnbdancehalllovers.co.zw')+'/api/app';
  async function api(path,body,bearer,method,as){
    const form=body instanceof FormData,c=new AbortController(),t=setTimeout(()=>c.abort(),form?300000:10000);
    try{
      const r=await fetch(API+path,{method:method||(body?'POST':'GET'),signal:c.signal,cache:'no-store',
        headers:Object.assign(body&&!form?{'Content-Type':'application/json'}:{},bearer?{Authorization:'Bearer '+bearer}:{},as?{'X-RNB-As':'official'}:{}),body:form?body:body?JSON.stringify(body):undefined});
      clearTimeout(t);
      let j=null;try{j=await r.json()}catch(e){}
      return{status:r.status,ok:r.ok,json:j};
    }catch(e){clearTimeout(t);return{status:0,ok:false,offline:true,json:null}}
  }
  /* The same calls with this person's login, for likes, comments and posts (social.js). */
  /* What the R&B account may do when a team member has switched to it (S.as, social.js). Everything else is always the person. */
  const AS=/^\/(feed|likes|comments|posts|reports|people|alerts|profile|saves)\b/;
  const call=(path,body,method)=>api(path,body,token(),method,S.as&&AS.test(path));
  const expired=()=>{try{localStorage.removeItem(KA)}catch(e){}};
  const apiErr=(j,fallback)=>(j&&(j.error||j.message))||fallback;
  /* On open, ask the website whether this account still exists (it may have been
     removed, or its password changed on another device). Only a definite "no"
     signs someone out; being offline never does. */
  (async()=>{const u=load(KA,null);if(!u||!u.token||!RDLSec.sessionValid(u))return;
    const r=await api('/me',null,u.token);if(!r.ok||!r.json)return;
    if(r.json.loggedIn===false){expired();return}
    if(r.json.account){u.name=r.json.account.name||u.name;u.email=r.json.account.email||u.email;store(KA,u)}
  })();
  function signIn(u){
    u=Object.assign({},u,{name:RDLSec.clean(u.name||'',40),iat:Date.now(),seen:Date.now()});
    store(KA,u);
    if(u.name)S.prof.name=u.name; /* the rest of the profile comes with the feed */
    if(S.screen==='home'||S.screen==='profile')rerender();
    if(typeof syncOwnOrders==='function')syncOwnOrders();
    loadSocial();
    /* Picking up a checkout that paused for sign-in. */
    const resume=sessionStorage.getItem('rdl_resume_pay');
    if(resume){sessionStorage.removeItem('rdl_resume_pay');setTimeout(()=>{const e=EVENTS.find(x=>x.id===+resume);if(e&&typeof A!=='undefined'&&A.paydirect)A.paydirect(e.id)},350)}
    if(sessionStorage.getItem('rdl_resume_merch')){sessionStorage.removeItem('rdl_resume_merch');setTimeout(()=>{if(S.pm&&typeof openSheet==='function')openSheet('paymerch',{})},350)}
  }
  let w=null,st={v:'home',mode:'in',err:'',busy:'',show:false,code:false};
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
      ${!up&&st.code?field('a-code','Code from your authenticator app, or a recovery code','text','','autocomplete="one-time-code" autocapitalize="off" maxlength="12"')+'<div class="arow"><span></span><button data-u="sendcode">Email me a code instead</button></div>':''}
      ${up?'<label style="display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.4;margin:2px 0 12px"><input id="a-age" type="checkbox" style="width:auto;margin-top:3px"><span>I am 16 or older. If you are under 16, make your account on our website so a parent can agree.</span></label><label style="display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.4;margin:2px 0 12px"><input id="a-news" type="checkbox" style="width:auto;margin-top:3px"><span>Send me event news and offers by WhatsApp or email. I can ask to stop at any time.</span></label>':''}
      <button class="abig dark" data-u="email-go">${st.busy==='email'?'Please wait…':up?'Create account':'Sign in'}</button>
      <div class="arow">${up?'<span></span>':'<button data-u="forgot">Forgot password?</button>'}<button data-u="mode">${up?'I already have an account':'Create an account'}</button></div>`;
    }
    return `<h1>${user()?'Welcome back':'Welcome'}</h1><p>Sign in to keep your tickets, saves and posts with you.</p>${err}${user()?`<button class="abig acont" data-u="cont">${svg('user','style="width:20px;height:20px"')}Continue as ${esc((user().name||user().email||'guest').split(' ')[0])}</button><div class="aor"><span>or use another account</span></div>`:''}
    <button class="abig dark" data-u="email">${svg('send','style="width:20px;height:20px"')}Continue with email</button>
    <button class="aguest" data-u="guest">Continue as guest</button>
    <p class="aterms">By continuing you agree to the Terms and Privacy Policy.</p>`;
  }
  function paint(){
    if(!w)return;
    $('.apanel .abody',w).innerHTML=view();
    const f=w.querySelector('input:not([type=hidden])');
    if(f&&st.v!=='home'&&!st._nofocus)setTimeout(()=>{try{f.focus({preventScroll:true})}catch(e){}},60);
  }
  function go(v,extra){const prev=st.v;Object.assign(st,{v,err:'',busy:''},extra||{});if(v!==prev&&v==='email')RDLSec.formOpened('auth');paint()}
  function done(u){
    signIn(u);close();ok('Signed in'+(u.name?' as '+u.name.split(' ')[0]:''));
  }
  function close(){
    if(!w)return;const x=w;w=null;
    if(REDUCED)x.remove();else x.animate([{opacity:1},{opacity:0}],{duration:320,easing:'ease-out',fill:'both'}).onfinish=()=>x.remove();
  }
  async function emailGo(sendCode){
    const em=RDLSec.clean($('#a-email',w).value||'',254).toLowerCase(),pw=$('#a-pw',w).value||'',nm=st.mode==='up'?RDLSec.clean($('#a-name',w).value||'',40):'';
    const code=$('#a-code',w)?$('#a-code',w).value.trim():'',age=st.mode!=='up'||$('#a-age',w).checked;
    const ph=st.mode==='up'?RDLSec.clean($('#a-phonef',w).value||'',30):'';
    st.email=em;st.name=nm;st.phoneField=ph;
    if(RDLSec.looksLikeBot('auth',$('#a-hp',w)))return go('email',{err:'Please try again.',email:em,name:nm});
    const wait=RDLSec.lockedFor('e:'+em);if(wait)return go('email',{err:'Too many attempts. Try again in '+Math.ceil(wait/1000)+' seconds.',email:em,name:nm});
    if(!RDLSec.limit('auth',10,60000))return go('email',{err:'Too many attempts. Wait a minute and try again.',email:em,name:nm});
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(em))return go('email',{err:'Enter a valid email address.',email:em,name:nm});
    if(st.mode==='up'&&nm.length<2)return go('email',{err:'Enter your name.',email:em,name:nm});
    if(st.mode==='up'){const iss=RDLSec.pwIssue(pw,em,nm);if(iss)return go('email',{err:iss,email:em,name:nm})}
    else if(!pw)return go('email',{err:'Enter your password.',email:em});
    if(!age)return go('email',{err:'Please confirm that you are 16 or older.',email:em,name:nm});
    st.busy='email';paint();
    /* The real account is made on the website, so it is the same one there. */
    const res=await api(st.mode==='up'?'/register':'/login',
      st.mode==='up'
        ?{name:nm,email:em,phone:ph,password:pw,news:!!($('#a-news',w)&&$('#a-news',w).checked)}
        :{email:em,password:pw,code,send_code:sendCode===true});
    if(res.ok&&res.json&&res.json.token){
      RDLSec.succeeded('e:'+em);
      const a=res.json.account||{};
      done({method:'email',id:em,name:a.name||nm||em.split('@')[0],email:a.email||em,phone:a.phone||ph,token:res.json.token});
      return;
    }
    if(!res.offline){
      const msg=apiErr(res.json,st.mode==='up'?'Could not create your account. Please try again.':'Email or password is wrong.');
      /* The password was right; the account also wants a code (two-step login). */
      const two=!!(res.json&&res.json.code==='need_2fa');
      if(res.status===401&&!(two&&!code))RDLSec.failed('e:'+em);
      go('email',{err:msg,email:em,name:nm,code:two});
      if(two){$('#a-pw',w).value=pw;setTimeout(()=>{const c=w&&$('#a-code',w);if(c)c.focus()},80)}
      return;
    }
    go('email',{err:'You need a connection for this. Please try again once you are online.',email:em,name:nm});
  }
  const H={
    home:()=>go('home'),email:()=>go('email',{mode:st.mode||'in'}),
    mode:()=>go('email',{code:false,mode:st.mode==='up'?'in':'up',email:($('#a-email',w)||{}).value||st.email}),
    show:()=>{const pw=$('#a-pw',w).value,cd=($('#a-code',w)||{}).value,em=$('#a-email',w).value,nm=st.mode==='up'?$('#a-name',w).value:'';st.show=!st.show;st.email=em;st.name=nm;st._nofocus=1;paint();st._nofocus=0;$('#a-pw',w).value=pw;if(cd)$('#a-code',w).value=cd},
    'email-go':()=>emailGo(),sendcode:()=>emailGo(true),
    forgot:()=>window.open(SITE_ORIGIN+'/account?forgot=1','_blank','noopener'),
    cont:()=>{close();ok('Welcome back'+(user().name?', '+user().name.split(' ')[0]:''))},
    guest:()=>{done({method:'guest',id:'guest',name:''})}
  };
  function show(){
    if(w)return;
    st={v:'home',mode:'in',err:'',busy:'',show:false,code:false};
    const L=$('#layer');w=document.createElement('div');w.className='auth';
    w.innerHTML=`<div class="abg" style="position:absolute;inset:0">${bg(G.d,'m:42',1100)}</div><div class="agr"></div><div class="ahero" style="padding-top:${top}">${logo(128)}</div><div class="apanel"><div class="abody"></div></div>`;
    L.appendChild(w);paint();
    w.addEventListener('click',e=>{const b=e.target.closest('[data-u]');if(!b)return;const f=H[b.dataset.u];if(f)f(b)});
    w.addEventListener('keydown',e=>{if(e.key==='Enter'){if(st.v==='email')emailGo()}});
    if(!REDUCED)w.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:420,easing:SP,fill:'both'});
  }
  function logout(){try{['rdl_rl','rdl_as','rdl_prof'].forEach(k=>localStorage.removeItem(k));localStorage.removeItem(KA);sessionStorage.clear()}catch(e){}}
  return{user,token,call,expired,show,logout};
})();
function gateLogin(){RDLAuth.show()}
