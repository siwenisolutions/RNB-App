/* Live link to the website: fetches the public /api/app feed, keeps a copy for offline use,
   and provides the in-app window used for ticket pages. */

function openSiteWindow(url,title){
  if(!/^https:\/\//.test(url))return;
  /* Our own website keeps the login safe by never opening inside another page, so it gets its own window. */
  if(url.startsWith(SITE_ORIGIN+'/')){window.open(url,'_blank','noopener');return}
  const w=document.createElement('div');
  w.setAttribute('role','dialog');w.setAttribute('aria-label',title||'Website');
  w.style.cssText='position:fixed;inset:0;z-index:9999;background:#fff;display:flex;flex-direction:column';
  w.innerHTML=`<div style="display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid #eee;background:#fff">
    <button data-x style="font-weight:700;font-size:15px;padding:8px 12px">Close</button>
    <div style="flex:1;text-align:center;font-weight:700;font-size:15px"></div>
    <a data-o target="_blank" rel="noopener noreferrer" style="font-size:13px;font-weight:700;padding:8px 12px">Open in browser</a></div>
    <iframe style="flex:1;border:0;width:100%" referrerpolicy="no-referrer" allow="payment"></iframe>`;
  w.children[0].children[1].textContent=title||'';
  w.querySelector('[data-o]').href=url;
  w.querySelector('iframe').src=url;
  w.querySelector('[data-x]').onclick=()=>w.remove();
  document.body.appendChild(w);
}
/* The feed: the post you just shared, then upcoming nights, then everyone's posts and the official ones, newest first. */
function refreshPosts(){if(typeof S==='undefined'||!S.posts)return;const top=p=>p.id===S.fresh||p.acct==='org'?2:p.pin?1:0;
  S.posts=S.posts.filter(p=>p.acct==='org').concat(S.mposts||[],SAMPLE_POSTS).sort((a,b)=>top(b)-top(a)||b.ts-a.ts)}
async function syncSite(){
  try{
    const c=new AbortController(),t=setTimeout(()=>c.abort(),8000);
    const r=await fetch(SITE_ORIGIN+'/api/app',{signal:c.signal,cache:'no-cache'});clearTimeout(t);
    if(!r.ok)return;
    const d=await r.json();
    if(!d||!d.events)return;
    localStorage.setItem('rdl_site',JSON.stringify(d));
    const before=JSON.stringify([EVENTS.length,PAST.length,SAMPLE_POSTS.length,PRODUCTS.length]);
    try{const c2=new AbortController(),t2=setTimeout(()=>c2.abort(),8000);const r2=await fetch(SITE_ORIGIN+'/api/app/photos',{signal:c2.signal,cache:'no-cache'});clearTimeout(t2);
      if(r2.ok){const a=await r2.json();if(a&&a.events){ALLPH.events=a.events;ALLPH.gallery=a.gallery||[];localStorage.setItem('rdl_allph',JSON.stringify(ALLPH))}}}catch(e){}
    applySite(d);refreshPosts();
    if(S.screen&&!S.sheet&&typeof rerender==='function'&&JSON.stringify([EVENTS.length,PAST.length,SAMPLE_POSTS.length,PRODUCTS.length])!==before)rerender();
  }catch(e){}
}
syncSite();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncSite()});
