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
        headers:Object.assign(body&&!form?{'Content-Type':'application/json'}:{},bearer?{Authorization:'Bearer '+bearer}:{},as?{'X-RNB-As':as}:{}),body:form?body:body?JSON.stringify(body):undefined});
      clearTimeout(t);
      let j=null;try{j=await r.json()}catch(e){}
      return{status:r.status,ok:r.ok,json:j};
    }catch(e){clearTimeout(t);return{status:0,ok:false,offline:true,json:null}}
  }
  /* The same calls with this person's login, for likes, comments and posts (social.js). */
  /* What the R&B or business account does once someone has switched to it (actingAs, social.js). Everything else is always the person. */
  const AS=/^\/(feed|likes|comments|posts|reports|people|alerts|profile|saves)\b/;
  const call=(path,body,method)=>api(path,body,token(),method,AS.test(path)&&actingAs());
  /* Every account logged in on this phone, like Instagram: switch between them without typing a password again. */
  const KL='rdl_accts',accounts=()=>load(KL,[]).filter(a=>a&&a.token&&RDLSec.sessionValid(a));
  const remember=u=>{if(!u||!u.token)return;const l=accounts().filter(a=>a.id!==u.id);l.unshift({...(accounts().find(a=>a.id===u.id)||{}),...u});store(KL,l.slice(0,5))};
  const drop=id=>store(KL,accounts().filter(a=>a.id!==id));
  const note=x=>{const u=user();if(u&&u.token)remember({...u,...x})};
  const own=()=>['rdl_as','rdl_prof','rdl_biz','rdl_bset'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});
  const use=id=>{const a=accounts().find(x=>x.id===id);if(!a)return false;note({});own();store(KA,{...a,seen:Date.now()});return true};
  const expired=()=>{const u=load(KA,null);if(u)drop(u.id);try{localStorage.removeItem(KA)}catch(e){}};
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
    store(KA,u);remember(u);
    if(u.name)S.prof.name=u.name; /* the rest of the profile comes with the feed */
    if(S.screen==='home'||S.screen==='profile')rerender();
    if(typeof syncOwnOrders==='function')syncOwnOrders();
    loadSocial();
    /* Picking up a checkout that paused for sign-in. */
    const resume=sessionStorage.getItem('rdl_resume_pay');
    if(resume){sessionStorage.removeItem('rdl_resume_pay');setTimeout(()=>{const e=EVENTS.find(x=>x.id===+resume);if(e&&typeof A!=='undefined'&&A.paydirect)A.paydirect(e.id)},350)}
    if(sessionStorage.getItem('rdl_resume_merch')){sessionStorage.removeItem('rdl_resume_merch');setTimeout(()=>{if(S.pm&&typeof openSheet==='function')openSheet('paymerch',{})},350)}
  }
  /* The login page, like Mukoto's: username or email and a password. D keeps what was typed when the form is drawn again, never the password. */
  let w=null,st={},D={};
  const field=(id,label,type,extra='')=>`<label class="afl"><span>${label}</span><input id="${id}" type="${type}" value="${esc(D[id]||'')}" ${extra}></label>`;
  const pwField=(id,label,ac)=>`<label class="afl"><span>${label}</span><span class="apw"><input id="${id}" type="password" autocomplete="${ac}"><button data-u="eye" data-v="${id}" type="button" aria-label="Show password">Show</button></span></label>`;
  const tick=(id,t)=>`<label class="atk"><input id="${id}" type="checkbox" ${D[id]?'checked':''}><span>${t}</span></label>`;
  function view(){
    const err=st.err?`<div class="aerr" role="alert">${esc(st.err)}</div>`:'<div class="aerr" role="alert" hidden></div>',hp='<input id="a-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">';
    const main=(u,t)=>`${err}<button class="btn" data-u="${u}" ${st.busy?'disabled':''}>${st.busy?'Please wait…':t}</button>`,swap=(q,t)=>`<p class="asw">${q} <button class="va" data-u="swap">${t}</button></p>`;
    if(st.first)return `<h1>Choose your password</h1><p class="aterms">You logged in with a one-time password. Choose your own now. Only you will know it.</p>${pwField('a-npw','New password (10 characters or more)','new-password')}${pwField('a-npw2','Confirm password','new-password')}${hp}${main('go','Save and log in')}<p class="aterms">By continuing you agree to the Terms and Privacy Policy.</p>`;
    if(st.mode==='in')return `<h1>Log in</h1>${field('a-id','Username, email or phone number','text','autocomplete="username" autocapitalize="off" spellcheck="false" maxlength="254"')}${pwField('a-pw','Password','current-password')}${hp}
      ${st.code?field('a-code','Code from your authenticator app, or a recovery code','text','autocomplete="one-time-code" autocapitalize="off" maxlength="12"')+'<div class="arow"><span></span><button data-u="sendcode">Email me a code instead</button></div>':''}
      <div class="arow"><span></span><button data-u="forgot">Forgot password?</button></div>${main('go','Log in')}${swap('New here?','Sign up')}${st.add?'<button class="va" data-u="cancel">Cancel</button>':'<button class="va" data-u="guest">Look around as a guest</button>'}`;
    const you=field('a-name','Your name','text','autocomplete="name" maxlength="40"')+field('a-email','Email address','email','autocomplete="email" inputmode="email" autocapitalize="off"')+field('a-phone','WhatsApp number (optional)','tel','autocomplete="tel" inputmode="tel" placeholder="0771 234 567" maxlength="30"');
    const login=field('a-user','Username','text','autocomplete="username" autocapitalize="off" spellcheck="false" maxlength="30" placeholder="tariro.moyo"')+'<p class="unote" id="a-un" role="status"></p>'+pwField('a-pw','Password (10 characters or more)','new-password')+pwField('a-pw2','Confirm password','new-password')+hp+tick('a-age','I am 16 or older. If you are under 16, make your account on our website so a parent can agree.')+tick('a-news','Send me event news and offers by WhatsApp or email. I can ask to stop at any time.');
    return `<h1>Sign up</h1>${you+login}${main('go','Create account')}<p class="aterms">By signing up you agree to the Terms and Privacy Policy.</p>${swap('Already have an account?','Log in')}`;
  }
  const val=id=>{const e=w&&w.querySelector('#'+id);return e?e.type==='checkbox'?e.checked:e.value.trim():D[id]||''};
  const keep=()=>w.querySelectorAll('input[id],select[id],textarea[id]').forEach(e=>{if(!/^a-(n?pw|hp|code)/.test(e.id))D[e.id]=val(e.id)});
  function paint(){if(!w)return;$('.abody',w).innerHTML=view();$('.apanel',w).scrollTop=0}
  function go(x){keep();Object.assign(st,{err:'',busy:''},x);paint()}
  /* Shown without redrawing, so nothing typed is lost. */
  function say(m,id){st.busy='';const e=$('.aerr',w),b=$('.btn',w);e.textContent=m;e.hidden=!m;b.disabled=false;b.textContent=st.first?'Save and log in':st.mode==='in'?'Log in':'Create account';const f=id&&w.querySelector('#'+id);if(f)f.focus();e.scrollIntoView({block:'nearest'})}
  function wait(){st.busy=1;const b=$('.btn',w);b.disabled=true;b.textContent='Please wait…';$('.aerr',w).hidden=true}
  const needs={
    you:()=>val('a-name').length<2?['Enter your name.','a-name']:!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(val('a-email'))?['Enter a valid email address.','a-email']:null,
    own:(id,pw)=>{const p=RDLSec.pwIssue(pw,id,'');return p?[p,'a-npw']:pw!==$('#a-npw2',w).value?['The two passwords are not the same.','a-npw2']:null},
    login:()=>{const u=val('a-user').replace(/^@/,'').toLowerCase(),pw=$('#a-pw',w).value;if(!/^[a-z0-9._]{3,30}$/.test(u))return['Pick a username of 3 or more letters, numbers, dots or underscores.','a-user'];
      const p=RDLSec.pwIssue(pw,val('a-email').toLowerCase(),val('a-name'));return p?[p,'a-pw']:pw!==$('#a-pw2',w).value?['The two passwords are not the same.','a-pw2']:!val('a-age')?['Please confirm that you are 16 or older.','a-age']:null}
  };
  function close(){if(!w)return;const x=w;w=null;if(REDUCED)x.remove();else x.animate([{opacity:1},{opacity:0}],{duration:320,easing:'ease-out',fill:'both'}).onfinish=()=>x.remove()}
  async function submit(sendCode){
    if(st.busy)return;const up=st.mode==='up',id=RDLSec.clean(up?val('a-email'):val('a-id'),254).toLowerCase().replace(/^@/,''),pw=st.first||$('#a-pw',w).value||'';
    const np=st.first?$('#a-npw',w).value:'';
    const m=st.first?needs.own(id,np):up?needs.you()||needs.login():!id?['Enter your username, email or phone number.','a-id']:!pw?['Enter your password.','a-pw']:null;if(m)return say(...m);
    if(RDLSec.looksLikeBot('auth',$('#a-hp',w)))return say('Please try again.');
    const hold=RDLSec.lockedFor('e:'+id);if(hold)return say('Too many attempts. Try again in '+Math.ceil(hold/1000)+' seconds.');
    if(!RDLSec.limit('auth',10,60000))return say('Too many attempts. Wait a minute and try again.');
    const code=val('a-code');keep();wait();
    const r=await api(up?'/register':'/login',up?{name:RDLSec.clean(val('a-name'),40),email:id,phone:RDLSec.clean(val('a-phone'),30),username:val('a-user').replace(/^@/,'').toLowerCase(),password:pw,news:!!val('a-news')}:{email:id,password:pw,code,send_code:sendCode===true,...(np?{new_password:np}:{})});
    if(!w)return;
    if(r.ok&&r.json&&r.json.token){
      RDLSec.succeeded('e:'+id);const a=r.json.account||{};
      /* A login the team made for running the R&B account opens that account. */
      if(st.add){own();S.as=false;S.biz=false}
      if(a.opens_official){S.as=true;store('rdl_as',1)}
        signIn({method:'email',id:a.email||id,name:a.name||'',email:a.email||'',phone:a.phone||'',token:r.json.token});
      if(st.add){close();changeSelf();A.tab('profile');ok('Added. Switch any time from the menu.');return}
      close();ok(up?'Welcome, '+(a.name||'').split(' ')[0]:'Logged in');return}
    if(r.offline)return say('You need a connection for this. Please try again once you are online.');
    const two=!!(r.json&&r.json.code==='need_2fa'),msg=apiErr(r.json,up?'Could not create your account. Please try again.':'Wrong username, email, number or password.');
    /* A one-time password: nobody is logged in until they choose their own. It is kept only here, until then. */
    if(r.json&&r.json.code==='must_change'&&!st.first){go({first:pw,code:false});const n=$('#a-npw',w);if(n)n.focus();return}
    if(r.status===401&&!(two&&!code))RDLSec.failed('e:'+id);
    if(two&&!st.code){st.code=true;st.busy='';st.err=msg;paint();$('#a-pw',w).value=pw;const c=$('#a-code',w);if(c)c.focus();return}
    say(msg,/username is/i.test(msg)?'a-user':'');
  }
  const H={
    go:()=>submit(),sendcode:()=>submit(true),
    swap:()=>go({mode:st.mode==='in'?'up':'in',code:false}),
    eye:b=>{const i=w.querySelector('#'+b.dataset.v),on=i.type==='password';i.type=on?'text':'password';b.textContent=on?'Hide':'Show';b.setAttribute('aria-label',on?'Hide password':'Show password')},
    forgot:()=>window.open(SITE_ORIGIN+'/account?forgot=1','_blank','noopener'),
    cancel:()=>close(),
    guest:()=>{signIn({method:'guest',id:'guest',name:''});close()}
  };
  /* o: {mode:'in'|'up'} */
  function show(o={}){
    if(w)return;
    st={mode:o.mode||'in',err:'',busy:'',code:false,add:!!o.add};D={};RDLSec.formOpened('auth');
    const L=$('#layer');w=document.createElement('div');w.className='auth';
    w.innerHTML=`<div class="apanel"><div class="ahero">${logo(84)}</div><div class="abody"></div></div>`;
    L.appendChild(w);paint();
    w.addEventListener('click',e=>{const b=e.target.closest('[data-u]');if(b&&H[b.dataset.u]){e.preventDefault();H[b.dataset.u](b)}});
    w.addEventListener('input',e=>{if(e.target.id==='a-user')checkName(e.target,w.querySelector('#a-un'))});
    w.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'&&e.target.type!=='checkbox'){const b=$('.btn',w);H[b.dataset.u]()}});
    if(!REDUCED)w.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:420,easing:SP,fill:'both'});
  }
  /* Logging out of one account opens the next one that is still logged in. */
  function logout(){const u=user(),next=accounts().find(a=>!u||a.id!==u.id);if(u)drop(u.id);try{['rdl_rl','rdl_as','rdl_prof','rdl_biz','rdl_bset'].forEach(k=>localStorage.removeItem(k));localStorage.removeItem(KA);sessionStorage.clear()}catch(e){}if(next)store(KA,{...next,seen:Date.now()})}
  return{user,token,call,expired,show,logout,accounts,use,note};
})();
function gateLogin(){RDLAuth.show()}
/* Says while you type whether a username is free, and offers close ones that are. mine: the one you already have. */
let unT=0;
function checkName(input,out,mine){
  clearTimeout(unT);if(!out)return;const v=input.value.trim().replace(/^@/,'').toLowerCase();out.className='unote';out.textContent='';if(!v||v===mine)return;
  unT=setTimeout(async()=>{const r=await RDLAuth.call('/username?u='+encodeURIComponent(v)+(mine===undefined?'':'&me=1'));if(!r.ok||!r.json||input.value.trim().replace(/^@/,'').toLowerCase()!==v)return;
    out.className='unote '+(r.json.free?'ok':'no');out.textContent=r.json.text+(r.json.ideas.length?' Free ones: ':'');
    r.json.ideas.forEach(n=>{const b=document.createElement('button');b.type='button';b.textContent=n;b.onclick=()=>{input.value=n;input.dispatchEvent(new Event('input',{bubbles:true}))};out.appendChild(b)})},400);
}
