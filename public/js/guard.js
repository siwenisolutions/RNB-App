/* Guard layer: wraps user actions with validation, spam/bot limits and safe-data checks.
   Loaded last so it can wrap the actions defined in the other files. */
(function(){
  'use strict';
  const say=m=>{if(typeof fail==='function')fail(m)};
  const field=id=>document.getElementById(id);

  /* Comments: clean text, spam/scam filter, 6 per minute and 40 per hour. */
  const _send=A.send;
  A.send=function(){
    const i=field('cin');if(!i)return;
    const v=RDLSec.clean(i.value,300,true);if(!v)return;
    const s=RDLSec.spam(v);if(s)return say(s);
    if(!RDLSec.limit('cmt',6,60000)||!RDLSec.limit('cmt-h',40,3600000))return say('You are commenting too fast. Take a short break.');
    i.value=v;return _send.apply(this,arguments);
  };

  /* Direct messages: same filters, 10 per minute. No links to people you just met. */
  const _dm=A.dmsend;
  if(_dm)A.dmsend=function(){
    const i=field('dmin');if(!i)return;
    const v=RDLSec.clean(i.value,500,true);if(!v)return;
    const s=RDLSec.spam(v);if(s)return say(s);
    if(!RDLSec.limit('dm',10,60000))return say('Slow down a little before sending more messages.');
    i.value=v;return _dm.apply(this,arguments);
  };

  /* Follows: 30 per minute stops follow-spam bots. */
  const _fb=A.pfbtn;
  if(_fb)A.pfbtn=function(v){
    if(!S.follow[v]&&!RDLSec.limit('follow',30,60000))return say('You are following people too fast. Try again in a minute.');
    return _fb.apply(this,arguments);
  };

  /* Profile edits: clean names, block impersonation handles and unsafe links. */
  function checkProfile(name,handle,bio,link){
    name=RDLSec.clean(name,40);if(name.length<2)return{err:'Add your name.'};
    const h=RDLSec.handle(handle);if(h.length<3)return{err:'Usernames need at least 3 letters or numbers.'};
    if(RDLSec.reservedHandle(h))return{err:'That username is reserved. Pick another one.'};
    bio=RDLSec.clean(bio||'',150,true);const sb=RDLSec.spam(bio,{links:0});if(sb)return{err:'Bio: '+sb};
    let l=RDLSec.clean(link||'',100);
    if(l){if(!/^https?:\/\//i.test(l))l='https://'+l;l=RDLSec.safeUrl(l);if(!l)return{err:'That link is not valid.'}}
    return{name,handle:h,bio,link:l};
  }
  const _pd=A.pdone;
  if(_pd)A.pdone=function(){
    const pg=pages.find(p=>p.key==='pedit');if(!pg)return;const d=pg.d;
    const r=checkProfile(d.name,d.handle,d.bio,d.link);if(r.err)return say(r.err);
    d.name=r.name;d.handle=r.handle;d.bio=r.bio;d.link=r.link;d.cat=RDLSec.clean(d.cat||'',40);
    return _pd.apply(this,arguments);
  };
  const _sp=A.saveprof;
  if(_sp)A.saveprof=function(){
    const n=field('pfn'),h=field('pfh'),b=field('pfb');
    const r=checkProfile(n&&n.value,h&&h.value,b&&b.value,'');if(r.err)return say(r.err);
    if(n)n.value=r.name;if(h)h.value=r.handle;if(b)b.value=r.bio;
    return _sp.apply(this,arguments);
  };

  /* Posts and stories: clean captions, filter scams, 5 posts per 10 minutes. */
  if(typeof crShareNow==='function'){
    const _cs=crShareNow;
    crShareNow=function(){
      const c=cr&&cr.w;if(!c)return;
      const cap=c.querySelector('#crcap'),txt=c.querySelector('#crtext');
      if(cap){cap.value=RDLSec.clean(cap.value,2200,true);const s=RDLSec.spam(cap.value,{links:1});if(s)return say(s)}
      if(txt){txt.value=RDLSec.clean(txt.value,120)}
      if(!RDLSec.limit('post',5,600000))return say('You have posted a lot in a short time. Try again in a few minutes.');
      return _cs.apply(this,arguments);
    };
  }

  /* Tickets: anti-scalping. At most 10 tickets per event per account, and 5 checkout attempts per 10 minutes. */
  const _buy=A.buy;
  A.buy=function(){
    try{
      const e=ev(),held=(S.tix||[]).filter(t=>t.ev===e.id).reduce((n,t)=>n+(t.adm>1?1:1),0);
      if(held+(S.qty||1)>10)return say('You can hold up to 10 tickets for one event.');
    }catch(err){}
    if(!RDLSec.limit('checkout',5,600000))return say('Too many checkout attempts. Wait a few minutes and try again.');
    return _buy.apply(this,arguments);
  };
  if(typeof startPay==='function'){
    const _sp2=startPay;
    startPay=function(){
      if(!RDLSec.limit('pay',6,600000))return say('Too many payment attempts. Wait 10 minutes and try again.');
      return _sp2.apply(this,arguments);
    };
  }
  /* Card form: wipe card details when the payment sheet closes. */
  if(typeof closeSheet==='function'){
    const _cl=closeSheet;
    closeSheet=function(){RDLSec.wipeCards();return _cl.apply(this,arguments)};
  }

  /* Search boxes: cap length so huge pastes cannot freeze the app. */
  document.addEventListener('input',e=>{const t=e.target;if(t&&t.type==='search'&&t.value.length>80)t.value=t.value.slice(0,80)},true);
})();
