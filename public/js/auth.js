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
  function signIn(u,quiet){
    u=Object.assign({},u,{name:RDLSec.clean(u.name||'',40),iat:Date.now(),seen:Date.now()});
    store(KA,u);
    if(u.name)S.prof.name=u.name; /* the rest of the profile comes with the feed */
    if(S.screen==='home'||S.screen==='profile')rerender();
    if(typeof syncOwnOrders==='function')syncOwnOrders();
    if(!quiet)loadSocial();
    /* Picking up a checkout that paused for sign-in. */
    const resume=sessionStorage.getItem('rdl_resume_pay');
    if(resume){sessionStorage.removeItem('rdl_resume_pay');setTimeout(()=>{const e=EVENTS.find(x=>x.id===+resume);if(e&&typeof A!=='undefined'&&A.paydirect)A.paydirect(e.id)},350)}
    if(sessionStorage.getItem('rdl_resume_merch')){sessionStorage.removeItem('rdl_resume_merch');setTimeout(()=>{if(S.pm&&typeof openSheet==='function')openSheet('paymerch',{})},350)}
  }
  /* The login page, like Mukoto's: username or email and a password. Signing up asks how they will use the app;
     a business goes through three short steps. D keeps what was typed between steps, never the password. */
  let w=null,st={},D={};
  const ROLES=[['Event organiser','ticket','I run events'],['DJ','music','I play music'],['Brand','bag','I sell merch']];
  const field=(id,label,type,extra='')=>`<label class="afl"><span>${label}</span><input id="${id}" type="${type}" value="${esc(D[id]||'')}" ${extra}></label>`;
  const pwField=(id,label,ac)=>`<label class="afl"><span>${label}</span><span class="apw"><input id="${id}" type="password" autocomplete="${ac}"><button data-u="eye" data-v="${id}" type="button" aria-label="Show password">Show</button></span></label>`;
  const picks=(u,cur,l)=>`<div class="apk">${l.map(([v,ic,t])=>`<button data-u="${u}" data-v="${v}" class="${cur===v?'on':''}" aria-pressed="${cur===v}">${svg(ic)}${t}</button>`).join('')}</div>`;
  const tick=(id,t)=>`<label class="atk"><input id="${id}" type="checkbox" ${D[id]?'checked':''}><span>${t}</span></label>`;
  const steps=()=>st.type==='biz'?3:1;
  function view(){
    const err=st.err?`<div class="aerr" role="alert">${esc(st.err)}</div>`:'<div class="aerr" role="alert" hidden></div>',hp='<input id="a-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">';
    const main=(u,t)=>`${err}<button class="btn" data-u="${u}" ${st.busy?'disabled':''}>${st.busy?'Please wait…':t}</button>`,swap=(q,t)=>`<p class="asw">${q} <button class="va" data-u="swap">${t}</button></p>`;
    if(st.mode==='in')return `<h1>${hue('Log in')}</h1>${field('a-id','Username or email','text','autocomplete="username" autocapitalize="off" spellcheck="false" maxlength="254"')}${pwField('a-pw','Password','current-password')}${hp}
      ${st.code?field('a-code','Code from your authenticator app, or a recovery code','text','autocomplete="one-time-code" autocapitalize="off" maxlength="12"')+'<div class="arow"><span></span><button data-u="sendcode">Email me a code instead</button></div>':''}
      <div class="arow"><span></span><button data-u="forgot">Forgot password?</button></div>${main('go','Log in')}${swap('New here?','Sign up')}<button class="va" data-u="guest">Look around as a guest</button>`;
    const biz=st.type==='biz',last=st.step===steps()-1;
    const you=field('a-name',biz?'Contact person':'Your name','text','autocomplete="name" maxlength="40"')+field('a-email','Email address','email','autocomplete="email" inputmode="email" autocapitalize="off"')+field('a-phone','WhatsApp number (optional)','tel','autocomplete="tel" inputmode="tel" placeholder="0771 234 567" maxlength="30"');
    const shop=field('a-biz',D.role==='DJ'?'Your DJ or stage name':'Business name','text','autocomplete="organization" maxlength="60"')+`<label class="afl"><span>Category</span><select id="a-cat" class="cfld">${BIZ_CATS.map(c=>`<option ${c===(D['a-cat']||D.role)?'selected':''}>${c}</option>`).join('')}</select></label><label class="afl"><span>About</span><textarea id="a-about" class="cfld" maxlength="150" placeholder="${D.role==='DJ'?'What you play, and where':'What you do, and where'}">${esc(D['a-about']||'')}</textarea></label>`+tick('a-own','I may run this business’s account.');
    const login=field('a-user','Username','text','autocomplete="username" autocapitalize="off" spellcheck="false" maxlength="30" placeholder="tariro.moyo"')+pwField('a-pw','Password (10 characters or more)','new-password')+pwField('a-pw2','Confirm password','new-password')+hp+tick('a-age','I am 16 or older. If you are under 16, make your account on our website so a parent can agree.')+tick('a-news','Send me event news and offers by WhatsApp or email. I can ask to stop at any time.');
    return `<h1>${hue(biz?['About you',D.role==='DJ'?'Your music':'Your business','Your login'][st.step]:'Sign up')}</h1>${biz?`<div class="dots" aria-label="Step ${st.step+1} of 3">${[0,1,2].map(i=>`<i class="${i===st.step?'on':''}"></i>`).join('')}</div>`:''}
      ${st.step?'':`<p>How will you use R&amp;B Dancehall Lovers?</p>${picks('type',st.type,[['fan','user','Fan'],['biz','store','Business']])}${biz?picks('role',D.role,ROLES):''}`}
      ${!biz?you+login:[you,shop,login][st.step]}${main(last?'go':'next',last?'Create account':'Continue')}${st.step?'<button class="va" data-u="prev">Back</button>':''}${last?'<p class="aterms">By signing up you agree to the Terms and Privacy Policy.</p>':''}${swap('Already have an account?','Log in')}`;
  }
  const val=id=>{const e=w&&w.querySelector('#'+id);return e?e.type==='checkbox'?e.checked:e.value.trim():D[id]||''};
  const keep=()=>w.querySelectorAll('input[id],select[id],textarea[id]').forEach(e=>{if(!/^a-(pw|hp|code)/.test(e.id))D[e.id]=val(e.id)});
  function paint(){if(!w)return;$('.abody',w).innerHTML=view();$('.apanel',w).scrollTop=0}
  function go(x){keep();Object.assign(st,{err:'',busy:''},x);paint()}
  /* Shown without redrawing, so nothing typed is lost. */
  function say(m,id){st.busy='';const e=$('.aerr',w),b=$('.btn',w);e.textContent=m;e.hidden=!m;b.disabled=false;b.textContent=b.dataset.u==='next'?'Continue':st.mode==='in'?'Log in':'Create account';const f=id&&w.querySelector('#'+id);if(f)f.focus();e.scrollIntoView({block:'nearest'})}
  function wait(){st.busy=1;const b=$('.btn',w);b.disabled=true;b.textContent='Please wait…';$('.aerr',w).hidden=true}
  const needs={
    you:()=>val('a-name').length<2?['Enter your name.','a-name']:!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(val('a-email'))?['Enter a valid email address.','a-email']:null,
    shop:()=>val('a-biz').length<2?['Enter the name people know you by.','a-biz']:!val('a-own')?['Confirm that you may run this account.','a-own']:null,
    login:()=>{const u=val('a-user').replace(/^@/,'').toLowerCase(),pw=$('#a-pw',w).value;if(!/^[a-z0-9._]{3,30}$/.test(u))return['Pick a username of 3 or more letters, numbers, dots or underscores.','a-user'];
      const p=RDLSec.pwIssue(pw,val('a-email').toLowerCase(),val('a-name'));return p?[p,'a-pw']:pw!==$('#a-pw2',w).value?['The two passwords are not the same.','a-pw2']:!val('a-age')?['Please confirm that you are 16 or older.','a-age']:null}
  };
  function next(){const m=needs[['you','shop'][st.step]]();if(m)return say(...m);go({step:st.step+1})}
  function close(){if(!w)return;const x=w;w=null;if(REDUCED)x.remove();else x.animate([{opacity:1},{opacity:0}],{duration:320,easing:'ease-out',fill:'both'}).onfinish=()=>x.remove()}
  async function submit(sendCode){
    if(st.busy)return;const up=st.mode==='up',id=RDLSec.clean(up?val('a-email'):val('a-id'),254).toLowerCase().replace(/^@/,''),pw=$('#a-pw',w).value||'';
    const m=up?(st.type==='fan'&&needs.you())||needs.login():!id?['Enter your username or email.','a-id']:!pw?['Enter your password.','a-pw']:null;if(m)return say(...m);
    if(RDLSec.looksLikeBot('auth',$('#a-hp',w)))return say('Please try again.');
    const hold=RDLSec.lockedFor('e:'+id);if(hold)return say('Too many attempts. Try again in '+Math.ceil(hold/1000)+' seconds.');
    if(!RDLSec.limit('auth',10,60000))return say('Too many attempts. Wait a minute and try again.');
    const code=val('a-code'),biz=up&&st.type==='biz'?{name:RDLSec.clean(val('a-biz'),60),category:val('a-cat')||D.role,bio:RDLSec.clean(val('a-about'),150,true),agree:true}:null;keep();wait();
    const r=await api(up?'/register':'/login',up?{name:RDLSec.clean(val('a-name'),40),email:id,phone:RDLSec.clean(val('a-phone'),30),username:val('a-user').replace(/^@/,'').toLowerCase(),password:pw,news:!!val('a-news')}:{email:id,password:pw,code,send_code:sendCode===true});
    if(!w)return;
    if(r.ok&&r.json&&r.json.token){
      RDLSec.succeeded('e:'+id);const a=r.json.account||{};
      signIn({method:'email',id:a.email||id,name:a.name||'',email:a.email||'',phone:a.phone||'',token:r.json.token},!!biz);
      if(biz){const o=await api('/organiser',biz,r.json.token);loadSocial();if(o.ok&&o.json){S.org=o.json.organiser;close();openBusiness();ok('Welcome. Our team will check your business.')}else{close();fail(apiErr(o.json,'Your account is ready, but the business details were not saved. Please add them again.'));setTimeout(()=>A.orgnew(biz.category),500)}return}
      close();ok(up?'Welcome, '+(a.name||'').split(' ')[0]:'Logged in');if(!up)loadOrg().then(()=>{if(S.org&&S.prefs.who&&S.prefs.who!=='fan'&&!S.biz)openBusiness()});return}
    if(r.offline)return say('You need a connection for this. Please try again once you are online.');
    const two=!!(r.json&&r.json.code==='need_2fa'),msg=apiErr(r.json,up?'Could not create your account. Please try again.':'Wrong username, email or password.');
    if(r.status===401&&!(two&&!code))RDLSec.failed('e:'+id);
    if(two&&!st.code){st.code=true;st.busy='';st.err=msg;paint();$('#a-pw',w).value=pw;const c=$('#a-code',w);if(c)c.focus();return}
    say(msg,/username is/i.test(msg)?'a-user':'');
  }
  const H={
    go:()=>submit(),next,prev:()=>go({step:st.step-1}),sendcode:()=>submit(true),
    swap:()=>go({mode:st.mode==='in'?'up':'in',step:0,code:false}),type:b=>go({type:b.dataset.v}),role:b=>{D['a-cat']='';D.role=b.dataset.v;go({})},
    eye:b=>{const i=w.querySelector('#'+b.dataset.v),on=i.type==='password';i.type=on?'text':'password';b.textContent=on?'Hide':'Show';b.setAttribute('aria-label',on?'Hide password':'Show password')},
    forgot:()=>window.open(SITE_ORIGIN+'/account?forgot=1','_blank','noopener'),
    guest:()=>{signIn({method:'guest',id:'guest',name:''});close()}
  };
  /* o: {mode:'in'|'up', type:'fan'|'biz', role} */
  function show(o={}){
    if(w)return;
    st={mode:o.mode||'in',type:o.type||'fan',step:0,err:'',busy:'',code:false};D={role:o.role||'Event organiser'};RDLSec.formOpened('auth');
    const L=$('#layer');w=document.createElement('div');w.className='auth';
    w.innerHTML=`<div class="apanel"><div class="ahero">${logo(84)}</div><div class="abody"></div></div>`;
    L.appendChild(w);paint();
    w.addEventListener('click',e=>{const b=e.target.closest('[data-u]');if(b&&H[b.dataset.u]){e.preventDefault();H[b.dataset.u](b)}});
    w.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'&&e.target.type!=='checkbox'){const b=$('.btn',w);H[b.dataset.u]()}});
    if(!REDUCED)w.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:420,easing:SP,fill:'both'});
  }
  function logout(){try{['rdl_rl','rdl_as','rdl_prof','rdl_biz','rdl_bset'].forEach(k=>localStorage.removeItem(k));localStorage.removeItem(KA);sessionStorage.clear()}catch(e){}}
  return{user,token,call,expired,show,logout};
})();
function gateLogin(){RDLAuth.show()}
