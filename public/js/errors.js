/* Tells the team, through Sentry (project rnb-web-app), when the app breaks on someone's phone.
   Loaded first so it also sees errors in the other files. Sends the error, the screen's file and line, and the
   app version. Never a name, email, phone number, address or anything typed. */
(function(){
  'use strict';
  /* A file that did not arrive, or an old one beside a new one (just after an update): fetch them all fresh and open again.
     Once per visit, so a real fault never loops. */
  let mending=false;
  window.RDLMend=function(){
    try{if(mending||sessionStorage.getItem('rdl_mend'))return false;sessionStorage.setItem('rdl_mend','1')}catch(e){return false}
    mending=true;Promise.all([...document.scripts].filter(s=>s.src.startsWith(location.origin)).map(s=>fetch(s.src,{cache:'reload'}).catch(()=>{}))).then(()=>location.reload());return true;
  };
  window.addEventListener('error',e=>{if(e.target&&e.target.tagName==='SCRIPT'&&e.target.src.startsWith(location.origin))RDLMend()},true);
  if(!/(^|\.)(onrender\.com|rnbdancehalllovers\.co\.zw)$/.test(location.hostname))return;
  const URL_='https://o4512679584137216.ingest.de.sentry.io/api/4512679588921424/envelope/?sentry_version=7&sentry_client=rnb-web-app%2F1.0&sentry_key=150f73ba6fe9293633ae2e43be8d21ba';
  const me=document.currentScript,release='rnb-web-app@'+((me&&me.src.split('?v=')[1])||'0');
  const seen={};let sent=0;
  const scrub=v=>String(v==null?'':v).replace(/[^\s@"'<>()]+@[^\s@"'<>()]+\.[a-z]{2,}/gi,'[email]').replace(/\?[^\s:)]*/g,'').replace(/\+?\d[\d\s-]{7,}\d/g,'[number]').slice(0,300);
  /* Chrome writes "at name (file:1:2)", Safari and Firefox write "name@file:1:2". Sentry wants the oldest call first. */
  const frames=st=>String(st||'').split('\n').map(l=>/^\s*(?:at\s+)?(?:(.*?)\s*[(@])?(https?:\/\/.+?):(\d+):(\d+)\)?\s*$/.exec(l)).filter(Boolean).map(m=>({function:m[1]||undefined,filename:scrub(m[2]),lineno:+m[3],colno:+m[4],in_app:m[2].indexOf('/vendor/')<0})).reverse().slice(-30);
  function send(type,msg,st,handled){
    msg=scrub(msg);const k=type+msg;
    if(!msg||msg==='Script error.'||seen[k]||sent>=5)return;
    seen[k]=1;sent++;
    const f=frames(st),id=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
    const ev={event_id:id,timestamp:Date.now()/1000,platform:'javascript',level:'error',environment:'production',release,
      sdk:{name:'rnb-web-app',version:'1.0',settings:{infer_ip:'never'}},request:{url:location.origin+location.pathname,headers:{'User-Agent':navigator.userAgent}},
      exception:{values:[{type,value:msg,mechanism:{type:'generic',handled},stacktrace:f.length?{frames:f}:undefined}]}};
    try{fetch(URL_,{method:'POST',keepalive:true,credentials:'omit',referrerPolicy:'origin',body:JSON.stringify({event_id:id})+'\n{"type":"event"}\n'+JSON.stringify(ev)}).catch(()=>{})}catch(e){}
  }
  window.addEventListener('error',e=>{if(e.target&&e.target!==window)return;const x=e.error;send((x&&x.name)||'Error',(x&&x.message)||e.message,(x&&x.stack)||(e.filename?'at '+e.filename+':'+e.lineno+':'+e.colno:''),false)});
  window.addEventListener('unhandledrejection',e=>{const x=e.reason;if(x&&(x.name==='AbortError'||/^(Failed to fetch|Load failed|NetworkError)/.test(x.message||'')))return;send((x&&x.name)||'UnhandledRejection',(x&&x.message)||x,x&&x.stack,false)});
})();
