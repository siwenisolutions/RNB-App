/* Other people's profiles: photo, follow, posts, reels and tagged. Only what they really shared is shown. */
const slug=n=>n.toLowerCase().replace(/[^a-z0-9]+/g,'.').replace(/^\.|\.$/g,'');
const hsh=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
S.blocked={};S.utab='posts';
const personOf=n=>PEOPLE.find(q=>q[0]===n||q[1]===n)||[n,slug(n),[G.a,G.b,G.c,G.d][hsh(n)%4],'',0];
/* what they shared: the server's list for that profile, with the website's posts for the R&B account */
const userPosts=n=>{const own=S.posts.filter(p=>p.u===n&&!p.ad),c=S.pcache[n];if(!c)return own;const got=c.posts.filter(p=>p.kind!=='reel');return got.concat(own.filter(p=>!memberPost(p.id))).sort((a,b)=>b.ts-a.ts)};
const uinfo=q=>{const n=q[0],c=S.pcache[n],p=c?c.person:{},i=S.pinfo[n]||{},fol=p.followers??i.followers??0,ing=p.following||0;
  if(isOfficial(n))return{cat:p.category||'Music · Live events',bio:p.bio||(SITE.hero_text||'').replace(/\s+/g,' ').replace(/^OLD IS THE NEW VIBE\.\s*/,'').trim().slice(0,150)+'\n'+(SITE.address||'Zimbabwe'),fol,ing,link:p.link||SITE_ORIGIN,links:socialsOf(p.links,true)};
  return{cat:p.category||i.cat||'',bio:p.bio||'',fol,ing,link:p.link||'',links:p.links||{}}};
/* A profile as the server has it: who they are, what they shared and where they are tagged. */
S.pcache={};
async function loadPerson(ref){
  const r=await RDLAuth.call('/people/'+encodeURIComponent(ref));if(!r.ok||!r.json)return r.status===404?null:undefined;
  const d=r.json,n=d.person.me?'You':nameOf(d.person);S.pcache[n]={person:d.person,posts:d.posts.map(fromServer),tagged:d.tagged.map(fromServer)};return n;
}
const linkOf=l=>{const u=RDLSec.safeUrl(/^https?:/i.test(l)?l:'https://'+l);return u?`<a class="plinkt" href="${esc(u)}" target="_blank" rel="noopener noreferrer nofollow ugc">${esc(l.replace(/^https?:\/\//,''))}</a>`:''};
const tileU=p=>`<button class="ptile" data-a="upview" data-v="${p.id}" aria-label="Open post">${p.media?(p.mtype==='video'?`<video src="${p.media}" muted playsinline preload="metadata" style="filter:${p.css||'none'}"></video>`:`<img src="${p.media}" alt="">`):bg(p.g,p.img,400)}${p.slides&&p.slides.length>1?`<i class="pk">${svg('layers','style="width:14px;height:14px"')}</i>`:''}</button>`;
const userPage=name=>()=>{
  const q=personOf(name),n=q[0],I=uinfo(q),tab=S.utab,posts=userPosts(n),fl=follows(n),c=S.pcache[n],off=isOfficial(n);
  const reels=(c?c.posts:S.reels.filter(r=>r.u===n)).filter(r=>r.kind==='reel').concat(off?S.reels.filter((r,i,l)=>r.off&&l.findIndex(x=>x.yt===r.yt&&x.ext===r.ext)===i):[]);
  const empty=(ic,t,s)=>`<div class="pempty"><div class="pcirc">${svg(ic,'style="width:26px;height:26px"')}</div><b>${t}</b><span>${s}</span></div>`;
  let body='';
  if(!c)body=empty('grid','Loading...','');
  else if(tab==='posts')body=posts.length?`<div class="pgrid">${posts.map(p=>off&&!p.media?(p.slides||[p.img]).filter(Boolean).map(k=>`<button class="ptile" data-a="upview" data-v="${p.id}" aria-label="Open photo">${bg(p.g,k,300)}</button>`).join(''):tileU(p)).join('')}</div>`:empty('cam2','No posts yet','When '+esc(n)+' shares photos, they appear here.');
  else if(tab==='reels')body=!reels.length?empty('reels','No reels yet','When '+esc(n)+' shares reels, they appear here.'):`<div class="pgrid">${reels.map(r=>`<button class="ptile rl" data-a="${r.media&&!r.off?'openpost':'ureel'}" data-v="${r.id}" aria-label="Open reel">${r.media?`<video src="${r.media}#t=0.1" muted playsinline preload="metadata" style="filter:${r.css||'none'}"></video>`:r.yt?`<div class="ph" style="background:${r.g}"></div><img src="https://i.ytimg.com/vi/${r.yt}/hq2.jpg" alt="" loading="lazy">`:`<div class="ph" style="background:${r.g}"></div><span class="ptxt">${esc(r.cap||'')}</span>`}<i class="pk">${svg('play','style="width:12px;height:12px"')}</i></button>`).join('')}</div>`;
  else body=c.tagged.length?`<div class="pgrid">${c.tagged.map(p=>tileU(p).replace('data-a="upview"','data-a="openpost"')).join('')}</div>`:empty('tag','No tagged posts','Photos of '+esc(n)+' will appear here.');
  const st=(v,l,a)=>`<button class="pst" ${a?`data-a="ulist" data-v="${a}:${esc(n)}"`:''}><b>${fmtN(v)}</b><span>${l}</span></button>`;
  return{title:esc(q[1]),right:off?'':`<button class="circ" data-a="umore" data-v="${esc(n)}" aria-label="More options">${svg('menu')}</button>`,html:`<div class="pgp">
  <div class="pfh"><button data-a="ustory" data-v="${esc(n)}" aria-label="View story" class="uring">${pAv(q[2],n,82)}</button><div style="flex:1;min-width:0"><b class="pfn">${esc(n)}${tick(n)}</b><div class="pfs">${st(posts.length+(c?c.posts.filter(p=>p.kind==='reel').length:0),'posts')}${st(I.fol,'followers','followers')}${st(I.ing,'following','following')}</div></div></div>
  <div class="pfb"><div>@${esc(q[1])}</div>${I.cat?`<div class="mute">${esc(I.cat)}</div>`:''}${I.bio?`<div style="white-space:pre-line">${rich(I.bio)}</div>`:''}${I.link?linkOf(I.link):''}</div>${socialRow(I.links)}
  <div class="row" style="gap:8px;margin-top:14px">${S.blocked[n]?`<button class="pbtn" data-a="unblock" data-v="${esc(n)}">Unblock</button>`:canFollow(n)||!S.who?`<button class="pbtn ${fl?'':'dk'}" data-a="pfbtn" data-v="${esc(n)}">${fl?'Following':c&&c.person.follows_you?'Follow back':'Follow'}</button>`:''}<button class="pbtn" data-a="ushare" data-v="${esc(n)}">Share profile</button><button class="pbtn sq1" data-a="pfind" aria-label="Find people">${svg('userplus')}</button></div>
  <div class="ptabs" role="tablist">${[['posts','grid','Posts'],['reels','reels','Reels'],['tagged','tag','Tagged']].map(([c,ic,l])=>`<button class="${tab===c?'on':''}" data-a="utab" data-v="${c}" role="tab" aria-selected="${tab===c}" aria-label="${l}">${svg(ic,'style="width:24px;height:24px"')}</button>`).join('')}</div>${body}</div>`}};
Object.assign(A,{
 /* v: a name, or @username from a tag, a search or a link */
 puser:async v=>{const me=S.prof;if(v==='You'||v===me.handle||v==='@'+me.handle){closeAllPages();if(S.sheet)closeSheet();S.screen!=='profile'&&tab('profile');return}
  if(S.sheet)closeSheet();
  let q=v[0]==='@'?PEOPLE.find(x=>x[1]===v.slice(1).toLowerCase()):personOf(v);
  if(!q||!q[4]){const n=await loadPerson(v[0]==='@'?v:'@'+personOf(v)[1]);if(!n){toast(n===null?'That profile is not there':'You are offline. Please try again.');return}if(n==='You')return A.puser(n);q=personOf(n)}
  if(S.who&&q[4]===S.who.id)return A.puser('You');
  const n=q[0];S.utab='posts';const pg=openPage('pusr',userPage(n));pg.w.dataset.live='pusr';
  const got=await loadPerson(q[4]);if(got===null){closePage(true);toast('That profile is not there')}else repage('pusr')},
 ulist:v=>{const i=v.indexOf(':'),n=v.slice(i+1);openPeople(v.slice(0,i),n)},
 utab:v=>{S.utab=v},
 ushare:n=>{S.umu=n;A.um('share')},
 unblock:async n=>{if(await setBlock(n,false)){toast('Unblocked '+n);if(await loadPerson(idOf(n)))repage('pusr')}},
 /* Reels, opening on the chosen one */
 ureel:v=>{closeAllPages();if(S.sheet)closeSheet(true);const same=x=>String(x.id).replace(/~\d+$/,'')===String(v).replace(/~\d+$/,''),r=S.reels.find(same);if(r){S.reels=[r].concat(S.reels.filter(x=>x!==r));S.rpick=r.id}S.fview='reels';
  if(S.screen==='feed'&&S.stack.length<=1){curEl.innerHTML='';rerender()}else tab('feed')},
 /* one post on its own, by its key: from an alert, a tag or a link */
 openpost:async v=>{
  let p=postBy(v)||S.posts.concat(S.reels).find(x=>keyOf(x.id)===v);
  if(!p){const st=S.stories.find(x=>x.key===v);if(st){const i=st.mine?0:STORIES.findIndex(s=>s[0]===nameOf(st.author));if(i>=0){closeAllPages();return openStory(i)}}
   toast('That post is no longer there');return}
  if(p.yt||p.ext||p.off)return A.ureel(p.id);
  const id=p.id,pg=openPage('pone',()=>{const x=postBy(id);return{title:'Post',html:`<div style="padding:0 20px 90px">${x?postHTML(x,0):'<div class="pempty"><b>That post is no longer there</b></div>'}</div>`}});pg.w.dataset.live='pone';return id},
 ustory:v=>{const i=STORIES.findIndex(s=>s[0]===v);if(i<1){toast('No story right now');return}closeAllPages();setTimeout(()=>openStory(i),50)},
 upview:v=>{const p=postBy(v);if(!p)return;const n=p.u;
  const pg=openPage('pusv',()=>({title:'Posts',html:`<div style="padding:0 20px 90px">${userPosts(n).map((x,i)=>postHTML(x,i)).join('')}</div>`,after:w=>{const el=w.querySelector(`[data-pid="${v}"]`);if(el&&!w.dataset.ps){w.dataset.ps=1;el.scrollIntoView()}}}));pg.w.dataset.live='pusv'},
 umore:v=>{S.umu=v;openSheet('umore')},
 um:async v=>{const n=S.umu,q=personOf(n);
  if(v==='link'){closeSheet();const l=location.origin+location.pathname+'#u-'+q[1];try{await navigator.clipboard.writeText(l);setTimeout(()=>ok('Link copied'),250)}catch(e){setTimeout(()=>toast(l),250)}}
  else if(v==='share'){closeSheet();setTimeout(()=>{S.shp=null;const l=location.origin+location.pathname+'#u-'+q[1];if(navigator.share)navigator.share({title:n+' on RnB Dancehall Lovers',url:l}).catch(()=>{});else toast(l)},250)}
  else if(v==='report'){closeSheet();setTimeout(()=>{window.open('https://wa.me/263771674200?text='+encodeURIComponent('Hello, I want to report the profile '+n+' in the app.'),'_blank','noopener')},250)}
  else if(v==='block'){closeSheet();setTimeout(async()=>{if(S.blocked[n])return A.unblock(n);
    const y=await confirmDlg({title:'Block '+n+'?',body:'You will not see each other, and they cannot comment on your posts or follow you. They will not be told.',ok:'Block',danger:true});if(!y||!await setBlock(n,true))return;closePage(true);toast('Blocked '+n)},260)}}
});
const _sh3=sheetHTML;sheetHTML=function(){
  const t=S.sheet&&S.sheet.type;
  if(t==='umore'){const n=S.umu,it=(ic,l,v,d)=>`<button class="mrow ${d?'dng':''}" data-a="um" data-v="${v}">${svg(ic,'style="width:22px;height:22px"')}<span>${l}</span></button>`;
    return `<h2 class="sh-title">${esc(n)}</h2>${it('share','Share this profile','share')}${it('link','Copy profile link','link')}${it('flag',S.blocked[n]?'Unblock':'Block',  'block',1)}${it('flag','Report','report',1)}`}
  return _sh3.apply(this,arguments)};
