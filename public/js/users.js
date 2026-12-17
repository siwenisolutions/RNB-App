/* Other people's profiles: Instagram-style page with stats, follow, message, highlights, grid / reels / tagged, post viewer, more menu. All data is fictional demo content. */
const slug=n=>n.toLowerCase().replace(/[^a-z0-9]+/g,'.').replace(/^\.|\.$/g,'');
const hsh=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
S.blocked=load('rdl_blocked',{});S.dm=load('rdl_dm',{});S.utab='posts';
const BIOS={'Nomsa':['Fan and party planner','Harare. Table of 4 enthusiast.\nDancehall on weekends.'],'Tendai':['Singer','R&B vocalist. Johannesburg.\nNew set loading.'],'DJ Zola':['DJ','Slow jams to bashment.\nResident at Skyline Rooftop.\nBookings open.'],'Skyline Rooftop':['Venue','Bulawayo CBD rooftop.\nGolden hour, live DJs, tables.\nDoors open at 8.'],'Lindiwe':['Dancer','Dance floor till the lights come on.'],'Tafara':['Producer','Beats and basslines. Harare.'],'Mandla':['Selector','Dancehall is a language.'],'Rudo':['Singer','Soft R&B and soul covers.'],'Sipho':['Music lover','Collecting vibes, one night at a time.'],'Chipo':['Dance coach','Dancehall classes every Thursday.']};
const CAPS=['Last night was something else.','Rehearsal energy.','Golden hour on the roof.','Who is pulling up this Friday?','New set, new sound.','Behind the scenes.','Crowd on fire.','Slow jams only.','Throwback to the best night.','Dance floor never lies.'];
const KEYS=['dance','party','crowd','fest','fest2','mic','mic2','pool','dj','dj2','club'];
const UPOSTS=window.UPOSTS=[];
const personOf=n=>PEOPLE.find(q=>q[0]===n||q[1]===n)||(()=>{const q=[n,slug(n),[G.a,G.b,G.c,G.d][hsh(n)%4]];PEOPLE.push(q);return q})();
const ensureUser=q=>{const n=q[0];if(UPOSTS.some(p=>p.u===n))return;const h=hsh(n),c=3+h%4;
  for(let i=0;i<c;i++){const key=KEYS[(h+i*3)%KEYS.length];UPOSTS.push({id:'u-'+slug(n)+'-'+i,u:n,g:q[2],img:key,cap:CAPS[(h+i)%CAPS.length]+(i%2?' #rnb':' #dancehall'),likes:60+(h*(i+3))%900,meta:(BIOS[n]?'Bulawayo':'Harare')+' · '+(i+2)+'d',slides:i===1?[key,KEYS[(h+5)%KEYS.length]]:undefined})}};
PEOPLE.forEach(ensureUser);
const userPosts=n=>S.posts.filter(p=>p.u===n&&!p.ad).concat(UPOSTS.filter(p=>p.u===n));
const uinfo=q=>{const n=q[0],h=hsh(n),b=BIOS[n]||['Music lover','R&B and dancehall.'];return{cat:b[0],bio:b[1],fol:300+h%9000+(S.follow[n]?1:0),ing:80+h%400}};
const tileU=p=>`<button class="ptile" data-a="upview" data-v="${p.id}" aria-label="Open post">${bg(p.g,p.img,400)}${p.slides&&p.slides.length>1?`<i class="pk">${svg('layers','style="width:14px;height:14px"')}</i>`:''}</button>`;
const userPage=name=>()=>{
  const q=personOf(name),n=q[0],I=uinfo(q),tab=S.utab,posts=userPosts(n),fl=!!S.follow[n];
  const reels=S.reels.slice(hsh(n)%3,hsh(n)%3+2);
  const empty=(ic,t,s)=>`<div class="pempty"><div class="pcirc">${svg(ic,'style="width:26px;height:26px"')}</div><b>${t}</b><span>${s}</span></div>`;
  let body='';
  if(tab==='posts')body=posts.length?`<div class="pgrid">${posts.map(tileU).join('')}</div>`:empty('cam2','No posts yet','When '+esc(n)+' shares photos, they appear here.');
  else if(tab==='reels')body=`<div class="pgrid">${reels.map(r=>`<button class="ptile rl" data-a="ureel" aria-label="Open reel">${bg(r.g,r.img,400)}<i class="pk">${svg('play','style="width:12px;height:12px"')}</i></button>`).join('')}</div>`;
  else body=empty('tag','No tagged posts','Photos of '+esc(n)+' will appear here.');
  const hl=[['Nights',0],['Crew',1],['Merch',2]];
  return{title:esc(q[1]),right:`<button class="crb" data-a="umore" data-v="${esc(n)}" aria-label="More options">${svg('menu','style="width:24px;height:24px"')}</button>`,html:`<div style="padding:8px 20px 90px">
  <div class="row" style="gap:20px;align-items:center"><button data-a="ustory" data-v="${esc(n)}" aria-label="View story" class="uring">${pAv(q[2],n,80)}</button><div class="row" style="flex:1;justify-content:space-around"><div class="pst"><b>${posts.length}</b><span>posts</span></div><div class="pst"><b>${fmtN(I.fol)}</b><span>followers</span></div><div class="pst"><b>${I.ing}</b><span>following</span></div></div></div>
  <div style="margin-top:12px"><div style="font-weight:800;font-size:15px">${esc(n)}</div><div class="mute" style="font-size:13px;margin-top:1px">${esc(I.cat)}</div><div style="font-size:14px;margin-top:4px;line-height:1.35;white-space:pre-line">${esc(I.bio)}</div><div class="mute" style="font-size:13px;margin-top:6px">Followed by <b style="color:#0A0A0F">${esc(n==='Nomsa'?'djzola':'nomsa.k')}</b>, <b style="color:#0A0A0F">${esc(n==='Tendai'?'djzola':'tendai.m')}</b> and ${3+hsh(n)%20} others</div></div>
  <div class="row" style="gap:8px;margin-top:14px"><button class="pbtn ${fl?'':'dk'}" data-a="pfbtn" data-v="${esc(n)}" style="${fl?'':'background:#0095F6;color:#fff'}">${fl?svg('check','data-tg style="width:17px;height:17px;flex:none"')+'Following':svg('userplus','data-tg style="width:17px;height:17px;flex:none"')+'Follow'}</button><button class="pbtn" data-a="umsg" data-v="${esc(n)}">${svg('chat','data-tg style="width:17px;height:17px;flex:none"')}Message</button><button class="pbtn sq1" data-a="pfind" aria-label="Discover people" style="background:#aaff5f">${svg('userplus','style="width:18px;height:18px"')}</button></div>
  <div class="hs" style="margin-top:16px;gap:16px;padding-bottom:2px">${hl.map(([l,x])=>`<button class="hl" data-a="ustory" data-v="${esc(n)}"><span class="hlc">${bg(q[2],KEYS[(hsh(n)+x*4)%KEYS.length],160)}</span><span>${l}</span></button>`).join('')}</div>
  <div class="ptabs" role="tablist">${[['posts','grid','Posts'],['reels','film','Reels'],['tagged','tag','Tagged']].map(([c,ic,l])=>`<button class="${tab===c?'on':''}" data-a="utab" data-v="${c}" role="tab" aria-selected="${tab===c}" aria-label="${l}">${svg(ic,'style="width:24px;height:24px"')}</button>`).join('')}</div>${body}</div>`}};
Object.assign(A,{
 puser:v=>{const me=S.prof;if(v==='You'||v===me.handle||v===me.name){closeAllPages();if(S.sheet)closeSheet();S.screen!=='profile'&&tab('profile');return}
  const go=()=>{const q=personOf(v);ensureUser(q);if(S.blocked[q[0]]){toast('You blocked '+q[0]);return}S.utab='posts';const pg=openPage('pusr',userPage(q[0]));pg.w.dataset.live='pusr'};
  if(S.sheet){closeSheet();setTimeout(go,260)}else go()},
 utab:v=>{S.utab=v},
 ureel:()=>{closeAllPages();S.fview='reels';tab('feed')},
 ustory:v=>{const i=STORIES.findIndex(s=>s[0]===v);closeAllPages();setTimeout(()=>openStory(i>0?i:1+hsh(v)%(STORIES.length-1)),50)},
 upview:v=>{const p=postBy(v);if(!p)return;const n=p.u;
  const pg=openPage('pusv',()=>({title:'Posts',html:`<div class="pvhead">${pAv(personOf(n)[2],n,34)}<div><b>${esc(personOf(n)[1])}</b><span>${esc(n)}</span></div></div><div style="padding:0 20px 90px">${userPosts(n).map((x,i)=>postHTML(x,i)).join('')}</div>`,after:w=>{const el=w.querySelector(`[data-pid="${v}"]`);if(el&&!w.dataset.ps){w.dataset.ps=1;el.scrollIntoView()}}}));pg.w.dataset.live='pusv'},
 umsg:v=>{S.dmu=v;openSheet('dm')},
 dmsend:()=>{const i=document.getElementById('dmin'),t=i&&i.value.trim();if(!t)return;(S.dm[S.dmu]=S.dm[S.dmu]||[]).push([t,Date.now()]);store('rdl_dm',S.dm);i.value='';refreshSheet();const l=document.getElementById('dmlist');if(l)l.scrollTop=l.scrollHeight;const n=document.getElementById('dmin');if(n)n.focus()},
 umore:v=>{S.umu=v;openSheet('umore')},
 um:async v=>{const n=S.umu,q=personOf(n);
  if(v==='link'){closeSheet();const l=location.origin+location.pathname+'#u-'+q[1];try{await navigator.clipboard.writeText(l);setTimeout(()=>ok('Link copied'),250)}catch(e){setTimeout(()=>toast(l),250)}}
  else if(v==='share'){closeSheet();setTimeout(()=>{S.shp=null;const l=location.origin+location.pathname+'#u-'+q[1];if(navigator.share)navigator.share({title:n+' on RnB Dancehall Lovers',url:l}).catch(()=>{});else toast(l)},250)}
  else if(v==='report'){closeSheet();setTimeout(()=>{ok('Thanks for letting us know');notify('info','We got your report and will review the account.',{banner:false})},250)}
  else if(v==='block'){closeSheet();setTimeout(async()=>{if(S.blocked[n]){delete S.blocked[n];store('rdl_blocked',S.blocked);rerender();toast('Unblocked '+n);return}
    const y=await confirmDlg({title:'Block '+n+'?',body:'Their posts will be hidden from your feed.',ok:'Block',danger:true});if(!y)return;S.blocked[n]=1;store('rdl_blocked',S.blocked);closePage(true);rerender();toast('Blocked '+n)},260)}}
});
const _sh3=sheetHTML;sheetHTML=function(){
  const t=S.sheet&&S.sheet.type;
  if(t==='dm'){const n=S.dmu,q=personOf(n),th=S.dm[n]||[];
    return `<div class="row" style="gap:12px;margin-bottom:10px">${pAv(q[2],n,44)}<div><b>${esc(q[1])}</b><div class="mute" style="font-size:13px">${esc(n)}</div></div></div><div id="dmlist" style="height:240px;overflow:auto;display:flex;flex-direction:column;gap:6px;padding:6px 2px">${th.length?th.map(m=>`<div style="align-self:flex-end;max-width:78%;background:#0095F6;color:#fff;border-radius:20px 20px 6px 20px;padding:9px 14px;font-size:14px;line-height:1.3">${esc(m[0])}</div>`).join(''):`<div class="pempty" style="margin:auto"><b>Say hi to ${esc(n)}</b><span>Messages stay on this device in this demo.</span></div>`}</div>
    <div class="row" style="gap:10px;margin-top:10px"><input id="dmin" placeholder="Message..." aria-label="Message" maxlength="300" autocomplete="off" style="flex:1;height:46px;border-radius:23px;background:var(--fill);padding:0 16px;font-size:15px"><button class="circ" data-a="dmsend" aria-label="Send" style="background:#0095F6;color:#fff;box-shadow:none">${svg('send','style="width:20px;height:20px"')}</button></div>`}
  if(t==='umore'){const n=S.umu,it=(ic,l,v,d)=>`<button class="mrow ${d?'dng':''}" data-a="um" data-v="${v}">${svg(ic,'style="width:22px;height:22px"')}<span>${l}</span></button>`;
    return `<h2 class="sh-title">${esc(n)}</h2>${it('share','Share this profile','share')}${it('link','Copy profile link','link')}${it('flag',S.blocked[n]?'Unblock':'Block',  'block',1)}${it('flag','Report','report',1)}`}
  return _sh3.apply(this,arguments)};
