/* Other people's profiles: photo, follow, posts, reels and tagged. Only what they really shared is shown. */
const slug=n=>n.toLowerCase().replace(/[^a-z0-9]+/g,'.').replace(/^\.|\.$/g,'');
const hsh=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
S.blocked=load('rdl_blocked',{});S.utab='posts';
const personOf=n=>PEOPLE.find(q=>q[0]===n||q[1]===n)||[n,slug(n),[G.a,G.b,G.c,G.d][hsh(n)%4],'',0];
const userPosts=n=>S.posts.filter(p=>p.u===n&&!p.ad);
const uinfo=q=>{const n=q[0],h=hsh(n);
  if(isOfficial(n)){const bio=(SITE.hero_text||'OLD IS THE NEW VIBE.').replace(/\s+/g,' ').replace(/^OLD IS THE NEW VIBE\.\s*/,'Old is the new vibe. ').trim();return{cat:'Music · Live events',bio:bio.slice(0,150)+'\n'+(SITE.address||'Zimbabwe'),fol:S.follow[n]?1:0,ing:0,link:SITE_ORIGIN.replace('https://','')}}
  return{cat:'Member',bio:'',fol:S.follow[n]?1:0,ing:0}};
const tileU=p=>`<button class="ptile" data-a="upview" data-v="${p.id}" aria-label="Open post">${p.media?(p.mtype==='video'?`<video src="${p.media}" muted playsinline preload="metadata" style="filter:${p.css||'none'}"></video>`:`<img src="${p.media}" alt="">`):bg(p.g,p.img,400)}${p.slides&&p.slides.length>1?`<i class="pk">${svg('layers','style="width:14px;height:14px"')}</i>`:''}</button>`;
const userPage=name=>()=>{
  const q=personOf(name),n=q[0],I=uinfo(q),tab=S.utab,posts=userPosts(n),fl=!!S.follow[n];
  const reels=isOfficial(n)?S.reels.filter((r,i,l)=>r.off&&l.findIndex(x=>x.yt===r.yt&&x.ext===r.ext)===i):S.reels.filter(r=>r.u===n);
  const empty=(ic,t,s)=>`<div class="pempty"><div class="pcirc">${svg(ic,'style="width:26px;height:26px"')}</div><b>${t}</b><span>${s}</span></div>`;
  let body='';
  const offPh=isOfficial(n)?posts.flatMap(p=>(p.slides||[p.img]).filter(Boolean).map(k=>({p,k}))):null;
  if(tab==='posts'&&offPh&&offPh.length)body=`<div class="pgrid">${offPh.map(x=>`<button class="ptile" data-a="upview" data-v="${x.p.id}" aria-label="Open photo">${bg(x.p.g,x.k,300)}</button>`).join('')}</div>`;
  else if(tab==='posts')body=posts.length?`<div class="pgrid">${posts.map(tileU).join('')}</div>`:empty('cam2','No posts yet','When '+esc(n)+' shares photos, they appear here.');
  else if(tab==='reels')body=!reels.length?empty('film','No reels yet','When '+esc(n)+' shares reels, they appear here.'):`<div class="pgrid">${reels.map(r=>`<button class="ptile rl" data-a="ureel" aria-label="Open reel">${r.media?`<video src="${r.media}" muted playsinline preload="metadata" style="filter:${r.css||'none'}"></video>`:r.yt?`<div class="ph" style="background:${r.g}"></div><img src="https://i.ytimg.com/vi/${r.yt}/hq2.jpg" alt="">`:bg(r.g,r.img,400)}<i class="pk">${svg('play','style="width:12px;height:12px"')}</i></button>`).join('')}</div>`;
  else body=empty('tag','No tagged posts','Photos of '+esc(n)+' will appear here.');
  return{title:esc(q[1]),right:`<button class="crb" data-a="umore" data-v="${esc(n)}" aria-label="More options">${svg('menu','style="width:24px;height:24px"')}</button>`,html:`<div style="padding:8px 20px 90px">
  <div class="row" style="gap:20px;align-items:center"><button data-a="ustory" data-v="${esc(n)}" aria-label="View story" class="uring">${pAv(q[2],n,80)}</button><div class="row" style="flex:1;justify-content:space-around"><div class="pst"><b>${posts.length}</b><span>posts</span></div><div class="pst"><b>${fmtN(I.fol)}</b><span>followers</span></div><div class="pst"><b>${I.ing}</b><span>following</span></div></div></div>
  <div style="margin-top:12px"><div style="font-weight:800;font-size:15px">${esc(n)}</div><div class="mute" style="font-size:13px;margin-top:1px">${esc(I.cat)}</div><div style="font-size:14px;margin-top:4px;line-height:1.35;white-space:pre-line">${esc(I.bio)}</div></div>
  <div class="row" style="gap:8px;margin-top:14px"><button class="pbtn ${fl?'':'dk'}" data-a="pfbtn" data-v="${esc(n)}" style="${fl?'':'background:#c11fd6;color:#fff'}">${fl?svg('check','data-tg style="width:17px;height:17px;flex:none"')+'Following':svg('userplus','data-tg style="width:17px;height:17px;flex:none"')+'Follow'}</button><button class="pbtn sq1" data-a="pfind" aria-label="Discover people" style="background:#aaff5f">${svg('userplus','style="width:18px;height:18px"')}</button></div>
  <div class="ptabs" role="tablist">${[['posts','grid','Posts'],['reels','film','Reels'],['tagged','tag','Tagged']].map(([c,ic,l])=>`<button class="${tab===c?'on':''}" data-a="utab" data-v="${c}" role="tab" aria-selected="${tab===c}" aria-label="${l}">${svg(ic,'style="width:24px;height:24px"')}</button>`).join('')}</div>${body}</div>`}};
Object.assign(A,{
 puser:v=>{const me=S.prof;if(v==='You'||v===me.handle||v===me.name){closeAllPages();if(S.sheet)closeSheet();S.screen!=='profile'&&tab('profile');return}
  const go=()=>{const q=personOf(v);if(S.blocked[q[0]]){toast('You blocked '+q[0]);return}S.utab='posts';const pg=openPage('pusr',userPage(q[0]));pg.w.dataset.live='pusr'};
  if(S.sheet){closeSheet();setTimeout(go,260)}else go()},
 utab:v=>{S.utab=v},
 ureel:()=>{closeAllPages();S.fview='reels';tab('feed')},
 ustory:v=>{const i=STORIES.findIndex(s=>s[0]===v);if(i<1){toast('No story right now');return}closeAllPages();setTimeout(()=>openStory(i),50)},
 upview:v=>{const p=postBy(v);if(!p)return;const n=p.u;
  const pg=openPage('pusv',()=>({title:'Posts',html:`<div style="padding:0 20px 90px">${userPosts(n).map((x,i)=>postHTML(x,i)).join('')}</div>`,after:w=>{const el=w.querySelector(`[data-pid="${v}"]`);if(el&&!w.dataset.ps){w.dataset.ps=1;el.scrollIntoView()}}}));pg.w.dataset.live='pusv'},
 umore:v=>{S.umu=v;openSheet('umore')},
 um:async v=>{const n=S.umu,q=personOf(n);
  if(v==='link'){closeSheet();const l=location.origin+location.pathname+'#u-'+q[1];try{await navigator.clipboard.writeText(l);setTimeout(()=>ok('Link copied'),250)}catch(e){setTimeout(()=>toast(l),250)}}
  else if(v==='share'){closeSheet();setTimeout(()=>{S.shp=null;const l=location.origin+location.pathname+'#u-'+q[1];if(navigator.share)navigator.share({title:n+' on RnB Dancehall Lovers',url:l}).catch(()=>{});else toast(l)},250)}
  else if(v==='report'){closeSheet();setTimeout(()=>{window.open('https://wa.me/263771674200?text='+encodeURIComponent('Hello, I want to report the profile '+n+' in the app.'),'_blank','noopener')},250)}
  else if(v==='block'){closeSheet();setTimeout(async()=>{if(S.blocked[n]){delete S.blocked[n];store('rdl_blocked',S.blocked);rerender();toast('Unblocked '+n);return}
    const y=await confirmDlg({title:'Block '+n+'?',body:'Their posts will be hidden from your feed.',ok:'Block',danger:true});if(!y)return;S.blocked[n]=1;store('rdl_blocked',S.blocked);closePage(true);rerender();toast('Blocked '+n)},260)}}
});
const _sh3=sheetHTML;sheetHTML=function(){
  const t=S.sheet&&S.sheet.type;
  if(t==='umore'){const n=S.umu,it=(ic,l,v,d)=>`<button class="mrow ${d?'dng':''}" data-a="um" data-v="${v}">${svg(ic,'style="width:22px;height:22px"')}<span>${l}</span></button>`;
    return `<h2 class="sh-title">${esc(n)}</h2>${it('share','Share this profile','share')}${it('link','Copy profile link','link')}${it('flag',S.blocked[n]?'Unblock':'Block',  'block',1)}${it('flag','Report','report',1)}`}
  return _sh3.apply(this,arguments)};
