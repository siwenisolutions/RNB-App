/* Likes, comments and people's posts. There is one copy, in the website's database, reached through /api/app,
   so the web app, Android and iPhone all show the same ones. Nothing here is kept only on the phone. */
S.likes={};S.comments={};S.count={likes:{},comments:{}};S.mposts=[];S.mreels=[];S.stories=[];S.commented=0;
['rdl_likes','rdl_cmts','rdl_scmt','rdl_follow','rdl_blocked','rdl_psaved'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});
/* The one name a post has in all three apps (the server's appfeed.js explains them). */
const keyOf=id=>{id=String(id).replace(/~\d+$/,'');let m;
  if(/^u\d{1,9}$|^s-[a-z0-9-]{2,46}$/.test(id))return id; /* a member's post, or a song (player.js) */
  if((m=/^rdl-([ftm])(\d+)$/.exec(id)))return m[1]+m[2];
  if((m=/^rdl-p(\d+)(?:-(\d+))?$/.exec(id)))return 'p'+m[1]+'-'+(m[2]||0);
  if((m=/^rdl-g(?:-(\d+))?$/.exec(id)))return 'g'+(m[1]||0);
  if((m=/^sr-((?:tt|yt)-[\w-]+|v\d+)$/.exec(id)))return m[1];
  const r=S.reels.find(x=>String(x.id).replace(/~\d+$/,'')===id);return r&&r.yt?'yt-'+r.yt:''};
const isLiked=id=>!!S.likes[keyOf(id)],nLikes=id=>S.count.likes[keyOf(id)]||0,nCmts=id=>S.count.comments[keyOf(id)]||0;
const memberPost=id=>/^u\d{1,9}$/.test(String(id));

/* Asks for a login when there is none. True means "stop here". */
const needAccount=()=>{if(RDLAuth.token())return false;if(S.sheet)closeSheet();gateLogin();return true};
async function social(path,body,method){
  const r=await RDLAuth.call(path,body,method);if(leftTeam(r))return null;
  if(r.status===401){RDLAuth.expired();gateLogin()}
  else if(!r.ok)fail(r.offline?'You are offline. Please try again.':(r.json&&r.json.error)||'That did not work. Please try again.');
  return r.ok?r.json||{}:null;
}

/* ---- people ---- */
/* S.who: this person on the server (id, followers, following). S.as: acting as the R&B account. S.team: may switch to it.
   On the business side (S.biz, business.js) the business is an account of its own, and everything below is that account's. */
S.who=null;S.team=false;S.as=load('rdl_as',0)===1;S.saves={};S.alerts=[];S.pinfo={};S.sugs=null;
const actingAs=()=>S.as?'official':S.biz?'business':'';
/* The R&B or business account is no longer yours to run: back to yourself. */
function leftTeam(r){if(!(r.status===403&&r.json&&r.json.code==='not_team'))return false;fail(r.json.error);if(S.as)actAs(false,true);else if(S.biz)leaveBusiness();return true}
/* Everything on screen belongs to one account, so changing account starts it again. */
function changeSelf(){
  Object.assign(S,{who:null,alerts:[],saves:{},follow:{},blocked:{},stories:[],raw:[],myStories:[],oldStories:[],likes:{},close:{},why:{},sugs:null,ptab:'posts'});feedSig='';closeAllPages();placeStories();placeFeed([]);
  return loadSocial().then(()=>{rerender();refreshBadges()});
}
function actAs(on,quiet){
  if(on&&!S.team)return;S.as=!!on;if(on)store('rdl_as',1);else try{localStorage.removeItem('rdl_as')}catch(e){}
  if(S.biz){bizOff();S.stack=['profile'];mount('profile','tab')}
  changeSelf().then(()=>{if(!quiet)ok('You are now '+(S.as?OFFICIAL.name:S.prof.name))});
}
const idOf=n=>n==='You'?(S.who?S.who.id:0):personOf(n)[4];
const follows=n=>!!S.follow[personOf(n)[0]];
const canFollow=n=>n!=='You'&&idOf(n)>0&&!(S.who&&idOf(n)===S.who.id);
/* The blue tick is only for the R&B account itself. */
const tick=n=>isOfficial(personOf(n)[0])||(n==='You'&&S.as)?`<i class="vtick" role="img" aria-label="Official account">${svg('check','style="width:9px;height:9px;stroke-width:4"')}</i>`:'';
async function toggleFollow(n){
  n=personOf(n)[0];if(needAccount())return;const id=idOf(n),on=!follows(n);if(!id)return;
  if(!on&&!await confirmDlg({title:'Unfollow '+n+'?',body:'They will not be told.',ok:'Unfollow',danger:true}))return;
  const put=v=>{if(v)S.follow[n]=1;else delete S.follow[n];if(S.who)S.who.following+=v?1:-1};
  put(on);paintFollow();
  const r=await social('/people/'+id+'/follow',{on});if(!r){put(!on);paintFollow();return}
  feedSig='';S.pinfo[n]={...S.pinfo[n],followers:r.followers};if(S.pcache[n])S.pcache[n].person.followers=r.followers;paintFollow();if(on)ok('Following '+n);
}
function paintFollow(){
  if(S.screen!=='feed'||S.fview!=='reels')rerender();
  document.querySelectorAll('.reel').forEach(sec=>{const r=S.reels.find(x=>x.id===sec.dataset.rid),b=sec.querySelector('.rfol');if(b&&r){const on=follows(r.u);b.classList.toggle('on',on);b.innerHTML=folL(on)}});
  repage('pusr');repage('pfol');if(S.sheet&&S.sheet.type==='notif')refreshSheet();exploreFresh();
}
async function setBlock(n,on){
  if(needAccount())return false;const id=idOf(n);if(!id||!await social('/people/'+id+'/block',{on}))return false;
  if(on){S.blocked[n]=1;delete S.follow[n]}else delete S.blocked[n];delete S.pcache[n];feedSig='';loadSocial();return true;
}
const isSaved=id=>!!S.saves[keyOf(id)];
async function setSave(id,on){const k=keyOf(id);if(!k||needAccount())return false;const put=v=>{if(v)S.saves[k]=true;else delete S.saves[k]};put(on);if(!await social('/saves',{post:k,on})){put(!on);return false}feedSig='';return true}

const nameOf=a=>{if(a.official){const q=PEOPLE[0];q[4]=a.id;q[1]=a.handle||q[1];q[3]=a.photo?SITE_ORIGIN+a.photo:'';return q[0]}
  const raw=(a.name||'Member').trim(),s=slug(raw);
  /* nobody can pass as the official account, and two people with one name stay two people */
  let n=raw==='You'||(s.includes('dancehall')&&s.includes('lovers'))?'Member '+a.id:raw;
  const q0=PEOPLE.find(q=>q[0]===n);if(q0&&q0[4]!==a.id)n+=' '+a.id;
  let q=PEOPLE.find(x=>x[4]===a.id);
  if(!q){q=[n,a.handle||slug(n),[G.a,G.b,G.c,G.d][a.id%4],'',a.id];PEOPLE.push(q)}
  if(a.handle)q[1]=a.handle;if('followers' in a)S.pinfo[q[0]]={followers:a.followers,cat:a.category};
  q[3]=a.photo?SITE_ORIGIN+a.photo:'';return q[0]};

/* ---- the feed ---- */
const mediaOf=m=>({url:SITE_ORIGIN+'/media/'+m.id+(m.mime.startsWith('image/')?'.webp':'')+(m.k?'?k='+m.k:''),type:m.mime.startsWith('video/')?'video':'image',css:m.filter||''});
function fromServer(p){
  const ms=p.media.map(mediaOf),f=ms[0]||{},e=p.event_id?EVENTS.concat(PAST).find(x=>x.id===p.event_id):null,pr=p.product_id?PRODUCTS.find(x=>x.siteId===p.product_id):null;
  return{id:p.key,kind:p.kind,u:p.mine?'You':nameOf(p.author),ts:Date.parse(p.at),loc:p.place,g:[G.a,G.b,G.c,G.d][p.id%4],cap:p.caption,track:p.track||undefined,
    ev:e&&!e.past?e.id:undefined,prod:pr?pr.siteId:undefined,nocomment:p.no_comments||undefined,tagged:p.tagged||[],media:f.url,mtype:f.type,css:f.css,medias:ms.length>1?ms:null,img:f.url?'':(e||pr||{}).img||'',textOnly:false,feed:p.in_feed}
}
function placeFeed(raw){
  const all=raw.map(fromServer);S.raw=raw;
  S.mposts=all.filter(p=>p.feed);S.mreels=all.filter(p=>p.kind==='reel');
  refreshPosts();S.reels=S.mreels.concat(S.reels.filter(r=>!memberPost(r.id)));
}
/* ---- stories: everyone sees one for 24 hours; your own older ones stay in your archive ---- */
const DAY=864e5;
function storyFrame(p){const m=p.media[0]&&mediaOf(p.media[0]);
  return{id:p.key,n:p.id,ts:Date.parse(p.at),mine:p.mine,track:p.track||undefined,ev:p.event_id||0,...(m?{url:m.url,type:m.type,css:m.css,text:p.caption}:{type:'text',bg:TXT_BG[(p.look||0)%TXT_BG.length],body:p.caption})}}
function placeStories(){
  const official=STORIES[1]&&STORIES[1][0]===OFFICIAL.name?2:1;STORIES.length=official;
  Object.keys(STORY_FR).forEach(k=>{if(+k>=official)delete STORY_FR[k]});
  const own=S.stories.filter(p=>p.mine).map(storyFrame),by=new Map();
  S.myStories=own.filter(f=>Date.now()-f.ts<DAY);S.oldStories=own.filter(f=>Date.now()-f.ts>=DAY);
  STORY_AGO[0]=S.myStories.length?relAgo(S.myStories[S.myStories.length-1].ts):'Now';
  S.stories.filter(p=>!p.mine&&Date.now()-Date.parse(p.at)<DAY).forEach(p=>{const n=nameOf(p.author);if(!by.has(n))by.set(n,[]);by.get(n).push(storyFrame(p))});
  /* R&B's own stories open its ring, in front of the flyers and photos from the website */
  if(by.has(OFFICIAL.name)){const fr=by.get(OFFICIAL.name),web=(STORY_FR[1]||[]).filter(f=>!memberPost(f.id));by.delete(OFFICIAL.name);if(official<2)STORIES.push([OFFICIAL.name,G.b,storyPic(fr[0])]);STORY_FR[1]=fr.concat(web);STORY_AGO[1]=relAgo(fr[fr.length-1].ts)}
  else if(STORY_FR[1])STORY_FR[1]=STORY_FR[1].filter(f=>!memberPost(f.id));
  [...by.entries()].sort((a,b)=>b[1][b[1].length-1].ts-a[1][a[1].length-1].ts).forEach(([n,fr])=>{const i=STORIES.length,q=PEOPLE.find(x=>x[0]===n)||[];
    STORIES.push([n,q[2]||G.b,storyPic(fr[fr.length-1])]);STORY_FR[i]=fr;STORY_AGO[i]=relAgo(fr[fr.length-1].ts)});
}
/* The small picture for a story ring: a photo, or nothing (the colour shows) for a video or words. */
const storyPic=f=>f&&f.type==='image'?'m:'+/\/media\/(\d+)/.exec(f.url)[1]:'';
const storySeen=i=>{const fr=i===0?S.myStories:STORY_FR[i]||[],l=fr[fr.length-1];return !!(l&&S.seen[l.id])};
async function removeStory(id){const r=await social('/posts/'+String(id).slice(1),null,'DELETE');if(!r)return false;S.stories=S.stories.filter(p=>p.key!==id);feedSig='';placeStories();return true}
const takeProfile=p=>{S.who={id:p.id,official:p.official,followers:p.followers,following:p.following,tags:p.tags,taste:p.taste,links:p.links};S.prof={name:p.name,handle:p.handle,bio:p.bio,cat:p.category,link:p.link,links:p.links||{},photo:p.photo?SITE_ORIGIN+p.photo:''};store('rdl_prof',S.prof);if(!actingAs())RDLAuth.note({handle:p.handle,name:p.name,photo:S.prof.photo})};
let feedBusy=false,feedSig='';
async function loadSocial(){
  if(feedBusy)return;feedBusy=true;if(window.loadOrg)loadOrg();const as=actingAs(),r=await RDLAuth.call('/feed');feedBusy=false;
  if(as!==actingAs())return loadSocial(); /* switched account meanwhile */
  if(leftTeam(r))return;
  const d=r.ok&&r.json;if(!d||!d.posts)return;
  const sig=JSON.stringify(d);if(sig===feedSig)return;feedSig=sig;
  S.likes=Object.fromEntries(d.liked.map(k=>[k,true]));S.count={likes:d.likes,comments:d.comments};S.commented=d.commented;if(d.me&&S.pset.private!==d.private){S.pset.private=d.private;store('rdl_pset',S.pset)}
  if(d.official)nameOf(d.official);
  S.team=d.team;S.follow={};d.following.forEach(a=>S.follow[nameOf(a)]=1);S.blocked={};d.blocked.forEach(a=>S.blocked[nameOf(a)]=1);S.saves=Object.fromEntries(d.saved.map(k=>[k,true]));S.alerts=d.alerts;S.pcache={};S.close=d.close||{};
  S.alertsSeen=false;if(d.profile)takeProfile(d.profile);else S.who=null;
  refreshBadges();if(S.sheet&&S.sheet.type==='notif')refreshSheet();
  S.stories=d.stories||[];placeStories();
  placeFeed(d.posts);
  if(['feed','profile','bhome'].includes(S.screen)&&S.fview!=='reels'&&!S.sheet&&!cr&&!pages.some(p=>p.key==='pedit')){rerender();repage()}
  if(!S.sugs){S.sugs=[];RDLAuth.call('/people').then(r=>{if(r.ok&&r.json){S.sugs=r.json.people.map(a=>{const n=nameOf(a);if(a.why)S.why[n]=esc(a.why);return n});exploreFresh();if(S.screen==='feed'&&S.fview==='posts'&&!S.sheet&&!cr)rerender()}})}
}
/* A shared link goes straight to what it points to, without the intro: #u-name a profile, #post-id a post. */
function openLinked(){
  const m=/^#(u|post)-(.+)$/.exec(decodeURIComponent(location.hash||''));if(!m)return false;
  history.replaceState(null,'',location.pathname+location.search);tab('feed');
  (async()=>{for(let i=0;i<40&&!feedSig;i++)await new Promise(r=>setTimeout(r,200)); /* the feed is still loading */
    if(m[1]==='u')A.puser('@'+m[2]);else A.openpost(keyOf(m[2])||m[2])})();
  return true;
}
document.addEventListener('DOMContentLoaded',loadSocial);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)loadSocial()});

/* ---- likes ---- */
async function setLike(id,on){
  const k=keyOf(id);if(!k||needAccount())return false;
  const put=(v,n)=>{if(v)S.likes[k]=true;else delete S.likes[k];S.count.likes[k]=n};
  const was=isLiked(id),n=nLikes(id);if(was===on)return true;
  put(on,Math.max(0,n+(on?1:-1)));
  social('/likes',{post:k,on}).then(r=>{if(r)S.count.likes[k]=r.likes;else{put(was,n);rerender();repage()}});
  return true;
}

/* ---- comments ---- */
async function loadComments(id){
  const k=keyOf(id);if(!k)return;const r=await RDLAuth.call('/comments?post='+encodeURIComponent(k));
  if(!r.ok||!r.json){if(!S.comments[k])S.comments[k]=[];return}
  S.comments[k]=r.json.comments;S.count.comments[k]=r.json.comments.length;
}

/* ---- sharing a post ---- */
/* The chosen look is painted into the photo itself, so it is the same on every phone. */
const LOOK={
  brightness:v=>[v,0,0,0,v,0,0,0,v,0],contrast:v=>[v,0,0,0,v,0,0,0,v,127.5*(1-v)],
  saturate:v=>[.213+.787*v,.715-.715*v,.072-.072*v,.213-.213*v,.715+.285*v,.072-.072*v,.213-.213*v,.715-.715*v,.072+.928*v,0],
  grayscale:v=>LOOK.saturate(1-Math.min(1,v)),
  sepia:v=>{const s=1-Math.min(1,v);return[.393+.607*s,.769-.769*s,.189-.189*s,.349-.349*s,.686+.314*s,.168-.168*s,.272-.272*s,.534-.534*s,.131+.869*s,0]},
  'hue-rotate':v=>{const a=v*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return[.213+c*.787-s*.213,.715-c*.715-s*.715,.072-c*.072+s*.928,.213-c*.213+s*.143,.715+c*.285+s*.14,.072-c*.072-s*.283,.213-c*.213-s*.787,.715-c*.715+s*.715,.072+c*.928+s*.072,0]}
};
function paintLook(ctx,w,h,css){
  const steps=[...String(css||'').matchAll(/([a-z-]+)\((-?[\d.]+)/g)].filter(m=>LOOK[m[1]]&&!(+m[2]===1&&/^(bri|con|sat)/.test(m[1]))).map(m=>LOOK[m[1]](+m[2]));
  if(!steps.length)return;
  const im=ctx.getImageData(0,0,w,h),d=im.data,lim=x=>x<0?0:x>255?255:x;
  for(let i=0;i<d.length;i+=4){let r=d[i],g=d[i+1],b=d[i+2];
    for(const m of steps){const x=lim(m[0]*r+m[1]*g+m[2]*b+m[9]),y=lim(m[3]*r+m[4]*g+m[5]*b+m[9]);b=lim(m[6]*r+m[7]*g+m[8]*b+m[9]);r=x;g=y}
    d[i]=r;d[i+1]=g;d[i+2]=b}
  ctx.putImageData(im,0,0);
}
async function photoFor(file,css,side){
  const bmp=await createImageBitmap(file),s=Math.min(1,side/Math.max(bmp.width,bmp.height)),c=document.createElement('canvas');
  c.width=Math.round(bmp.width*s);c.height=Math.round(bmp.height*s);const x=c.getContext('2d');
  x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(bmp,0,0,c.width,c.height);paintLook(x,c.width,c.height,css);
  return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('photo')),'image/jpeg',.85));
}
/* o: {kind, caption, place, ev, prod, track, nocomment, inFeed, items:[{type,file,css}]}. Gives back the post, or null when it was not shared. */
async function publishPost(o){
  const f=new FormData(),filters=[];
  try{
    for(const it of o.items){
      if(it.type==='video'){f.append('files',it.file,'video.'+(/quicktime/.test(it.file.type)?'mov':/webm/.test(it.file.type)?'webm':'mp4'));f.append('files_thumb',new Blob([]),'none.jpg');filters.push(it.css||'')}
      else{f.append('files',await photoFor(it.file,it.css,1600),'photo.jpg');f.append('files_thumb',await photoFor(it.file,it.css,480),'thumb.jpg');filters.push('')}
    }
  }catch(e){fail('That photo could not be read. Please choose another one.');return null}
  const put=(k,v)=>{if(v!=null&&v!=='')f.append(k,String(v))};
  put('kind',o.kind||'post');put('tags',o.tags);put('caption',o.caption);put('place',o.place);put('event_id',o.ev||'');put('product_id',o.prod);
  put('track',o.track?JSON.stringify(o.track):'');put('no_comments',o.nocomment?1:'');put('in_feed',o.inFeed===false?0:'');put('filters',JSON.stringify(filters));
  if(o.look!=null)put('look',o.look);
  const r=await social('/posts',f);if(!r)return null;
  if(o.kind==='story'){feedSig='';S.stories=S.stories.concat(r.post);placeStories();return r.post}
  feedSig='';placeFeed([r.post].concat(S.raw||[]));S.fresh=r.post.key;refreshPosts();
  return r.post;
}
async function editPost(id,change){
  const r=await social('/posts/'+String(id).slice(1),change,'PUT');if(!r)return false;
  const p=(S.raw||[]).find(x=>x.key===id);if(p){if('caption' in change)p.caption=change.caption;if('no_comments' in change)p.no_comments=change.no_comments}
  feedSig='';placeFeed(S.raw);return true;
}
async function removePost(id){
  const r=await social('/posts/'+String(id).slice(1),null,'DELETE');if(!r)return false;
  feedSig='';placeFeed(S.raw.filter(x=>x.key!==id));return true;
}
