/* Instagram-style profile: header, highlights, tabs, followers/following, edit profile, menu, settings, activity, archive, saved, post viewer. */
Object.assign(I,{
 menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',film:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 9h16M9 4l3 5M14 4l3 5"/>',
 tag:'<path d="M4 4h8l8 8-8 8-8-8z"/><circle cx="8.5" cy="8.5" r="1.3"/>',userplus:'<circle cx="10" cy="8" r="4"/><path d="M3 20c0-4 3-6 7-6M18 8v6M15 11h6"/>',
 chev:'<path d="M6 9l6 6 6-6"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',arch:'<rect x="4" y="4" width="16" height="5" rx="1"/><path d="M5 9v10h14V9M10 13h4"/>',
 cam2:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',logout:'<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>'
});
const PEOPLE=[[OFFICIAL.name,OFFICIAL.handle,G.b,'',0]]; /* name, handle, colour, photo, id: the official account, then people who post or comment (social.js) */

S.follow={}; /* name: 1, from the server (social.js) */
S.pset=load('rdl_pset',{private:false,sound:true});
S.prof=Object.assign({cat:'',link:'',photo:''},S.prof);
const fmtN=n=>n>=1e6?(n/1e6).toFixed(1).replace(/\.0$/,'')+'M':n>=1e4?Math.round(n/1e3)+'K':n>=1e3?(n/1e3).toFixed(1).replace(/\.0$/,'')+'K':String(n);
const avatar=(sz,ring,extra='')=>{const P=S.prof,inner=P.photo?`<img src="${P.photo}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`:S.as?`<img src="logo.webp" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%;background:#000">`:svg('user',`style="width:${Math.round(sz*.42)}px;height:${Math.round(sz*.42)}px;color:#fff"`);
  return `<span class="pav2 ${ring?'ring':''}" style="width:${sz}px;height:${sz}px;${extra}"><span class="pnn">${inner}</span></span>`};
const pAv=(g,n,sz=48)=>`<span class="pa" style="width:${sz}px;height:${sz}px;background:${isOfficial(n)?'#000':g};font-size:${Math.round(sz/2.7)}px;position:relative;overflow:hidden">${esc(n.slice(0,1))}${(src=>src?`<img src="${esc(src)}" alt="" loading="lazy" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover" data-rm>`:'')((PEOPLE.find(x=>x[0]===n)||[])[3]||(isOfficial(n)?'logo.webp':''))}</span>`;
const myItems=()=>S.posts.filter(p=>(p.u==='You'||S.as&&!p.ad&&isOfficial(p.u))&&p.kind!=='reel') /* the R&B account also has the website's posts */.map(p=>({id:p.id,kind:'post',p})).concat(S.reels.filter(r=>r.u==='You').map(r=>({id:r.id,kind:'reel',p:r}))).sort((a,b)=>b.p.ts-a.p.ts);

/* ---- page overlays ---- */
const pages=[];
function openPage(key,render,o={}){
  const L=document.getElementById('layer'),w=document.createElement('div');w.className='ppage';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
  const pg={key,w,render,o};pages.push(pg);L.appendChild(w);paint(pg);
  if(!REDUCED)w.animate([{transform:'translateX(100%)'},{transform:'none'}],{duration:380,easing:SP});
  return pg;
}
function paint(pg){if(pg.o.still&&pg.w.firstChild)return;const st=pg.w.querySelector('.pbody'),y=st?st.scrollTop:0,r=pg.render();
  pg.w.setAttribute('aria-label',String(r.title).replace(/<[^>]*>/g,''));pg.w.innerHTML=`<div class="shh">${logo(LOGO_H)}<b>${pg.key==='pusr'||pg.key==='pfol'&&pg.tab!=='discover'||r.title.includes('<')?r.title:(r.title)}</b>${r.right||''}<button class="circ" data-a="pgback" aria-label="Back">${svg('back')}</button></div><div class="pbody">${r.html}</div>`;
  const n=pg.w.querySelector('.pbody');if(n)n.scrollTop=y;if(r.after)r.after(pg.w)}
function repage(key){pages.forEach(p=>{if(!key||p.key===key)paint(p)})}
async function closePage(force){
  const pg=pages[pages.length-1];if(!pg)return;
  if(!force&&pg.o.guard&&pg.o.guard()){const y=await confirmDlg({title:'Discard changes?',body:'Your edits to this page will be lost.',ok:'Discard',cancel:'Keep editing',danger:true});if(!y)return}
  pages.pop();
  if(REDUCED){pg.w.remove();return}
  pg.w.animate([{transform:'none'},{transform:'translateX(100%)'}],{duration:280,easing:SP,fill:'both'}).onfinish=()=>pg.w.remove();
}
const closeAllPages=()=>{while(pages.length){pages.pop().w.remove()}};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&pages.length&&!document.querySelector('.dlg,.sheet,.create'))closePage()});
document.addEventListener('click',e=>{const b=e.target.closest('.ppage [data-a]'),pp=b&&b.closest('.ppage'),live=pp&&pp.dataset.live;if(live)setTimeout(()=>repage(live),0)},true);

/* ---- profile screen ---- */
SCREENS.profile=function(){
  const P=S.prof,tab=S.ptab,items=myItems(),posts=items.filter(i=>i.kind==='post'),reels=items.filter(i=>i.kind==='reel'),has=S.myStories.length;
  const stat=(n,l,a)=>`<button class="pst" ${a?`data-a="pfollow" data-v="${a}"`:''}><b>${n}</b><span>${l}</span></button>`;
  const tile=(i,rl)=>{const p=i.p,m=i.kind==='reel'?{url:p.media,type:'video',css:p.css}:p.medias&&p.medias[0]?p.medias[0]:p.media?{url:p.media,type:p.mtype||'image',css:p.css}:null;
    return `<button class="ptile ${rl?'rl':''}" data-a="pview" data-v="${i.id}" aria-label="Open ${i.kind}">${m?(m.type==='video'?`<video src="${m.url}" muted playsinline preload="metadata" style="filter:${m.css||'none'}"></video>`:`<img src="${m.url}" alt="" style="filter:${m.css||'none'}">`):p.img?bg(p.g,p.img,300):`<div class="ph" style="background:${p.g}"></div><span class="ptxt">${esc(p.cap||'')}</span>`}${i.kind==='reel'?`<i class="pk">${svg('play','style="width:12px;height:12px"')}</i>`:p.medias&&p.medias.length>1?`<i class="pk">${svg('layers','style="width:14px;height:14px"')}</i>`:''}</button>`};
  const empty=(ic,t,s,cta)=>`<div class="pempty"><div class="pcirc">${svg(ic,'style="width:26px;height:26px"')}</div><b>${t}</b><span>${s}</span>${cta||''}</div>`;
  let body='';
  if(tab==='posts')body=posts.length?`<div class="pgrid">${posts.map(i=>tile(i)).join('')}</div>`:empty('cam2','Share photos','When you share photos, they appear on your profile.',`<button class="plink" data-a="compose">Share your first photo</button>`);
  else if(tab==='reels')body=reels.length?`<div class="pgrid">${reels.map(i=>tile(i,true)).join('')}</div>`:empty('reels','Share reels','Short videos you share appear here.',`<button class="plink" data-a="compose">Create your first reel</button>`);
  else{const t=(S.pcache.You||{}).tagged||[];body=t.length?`<div class="pgrid">${t.map(p=>tileU(p).replace('data-a="upview"','data-a="openpost"')).join('')}</div>`:empty('tag','Photos and videos of you','When people tag you in photos and videos, they appear here.')}
  return `${topBar(roundBtn('plus','compose','Create')+roundBtn('menu','pmenu','Menu'))}
  <div class="pfh rise" style="--i:1"><button data-a="pavatar" class="pfa" aria-label="${has?'View your story':'Add a story'}">${avatar(88,has)}<i class="pplus">${svg('plus')}</i></button><div style="flex:1;min-width:0"><b class="pfn">${S.pset.private?svg('lock','style="width:15px;height:15px"'):''}${esc(P.name)}${tick('You')}</b><div class="pfs">${stat(fmtN(items.length),'posts')}${stat(fmtN(S.who?S.who.followers:0),'followers','followers')}${stat(fmtN(S.who?S.who.following:0),'following','following')}</div></div></div>
  <div class="pfb rise" style="--i:2"><div>@${esc(P.handle)}</div>${P.cat?`<div class="mute">${esc(P.cat)}</div>`:''}${P.bio?`<div style="white-space:pre-line">${rich(P.bio)}</div>`:`<button class="mute" data-a="editprof">Add a bio</button>`}${P.link?linkOf(P.link):''}</div>${socialRow(socialsOf(P.links,S.as))}
  <div class="row rise" style="--i:2;gap:8px;margin-top:14px"><button class="pbtn" data-a="editprof">Edit profile</button><button class="pbtn" data-a="sharemine">Share profile</button><button class="pbtn sq1" data-a="pfind" aria-label="Find people">${svg('userplus')}</button></div>
  ${S.myStories.length?`<div class="stries rise" style="--i:3;margin-top:14px"><button class="stry me" data-a="newstory"><span class="ringo">${svg('plus')}</span><b>New</b></button><button class="stry" data-a="story" data-v="0"><span class="ringo"><span class="ringi">${bg(G.a,storyPic(S.myStories[0]),160)}</span></span><b>Stories</b></button></div>`:''}
  <div class="ptabs rise" style="--i:3" role="tablist">${[['posts','grid','Posts'],['reels','reels','Reels'],['tagged','tag','Tagged']].map(([c,i,l])=>`<button class="${tab===c?'on':''}" data-a="ptab" data-v="${c}" role="tab" aria-selected="${tab===c}" aria-label="${l}">${svg(i,'style="width:24px;height:24px"')}</button>`).join('')}</div>${body}`;
};
Object.assign(A,{
  ptab:v=>{S.ptab=v;rerender();if(v==='tagged'&&S.who)loadPerson(S.who.id).then(n=>{if(n&&S.screen==='profile'&&!S.sheet&&!cr)rerender()})},
  sharemine:async()=>{if(needAccount())return;const url=location.origin+location.pathname+'#u-'+S.prof.handle;if(navigator.share){try{await navigator.share({title:S.prof.name+' on RnB Dancehall Lovers',url})}catch(e){}return}try{await navigator.clipboard.writeText(url);ok('Link copied')}catch(e){toast(url)}},
  pavatar:()=>{if(S.myStories.length)A.story('0');else openCreate('story')},
  pfind:()=>openPeople('discover'),
  pview:v=>{const items=myItems(),i=items.findIndex(x=>String(x.id)===String(v));if(i<0)return;
    const pg=openPage('pview',()=>({title:'Posts',html:`<div style="padding:0 20px 90px">${myItems().map(x=>x.kind==='reel'?`<div class="card" data-pid="${x.id}" style="height:440px;margin-top:18px;border-radius:32px;cursor:default"><video src="${x.p.media}" controls playsinline loop style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:${x.p.css||'none'}"></video></div>`:postHTML(x.p,S.posts.indexOf(x.p))).join('')||'<div class="pempty"><b>Nothing here</b></div>'}</div>`,after:w=>{const el=w.querySelector(`[data-pid="${v}"]`);if(el&&!w.dataset.ps){w.dataset.ps=1;el.scrollIntoView()}}}));
    pg.w.dataset.live='pview'},
  pgback:()=>closePage(),
  pmenu:()=>openSheet('pmenu'),
  pfollow:v=>{if(!needAccount())openPeople(v)},
  pftab:v=>{const pg=pages.find(p=>p.key==='pfol');if(pg)peopleTab(pg,v)},
  pfbtn:v=>toggleFollow(v),
  editprof:()=>{
    if(needAccount())return;if(!S.who){toast('You are offline. Please try again.');return}
    const P=S.prof,d={name:P.name,handle:P.handle,bio:P.bio,cat:P.cat,link:P.link,photo:P.photo,links:{...socialsOf(P.links,S.as)}},L0=JSON.stringify(d.links);
    const dirty=()=>d.name!==P.name||d.handle!==P.handle||d.bio!==P.bio||d.cat!==P.cat||d.link!==P.link||d.photo!==P.photo||JSON.stringify(d.links)!==L0;
    const pg=openPage('pedit',()=>({title:actingAs()==='business'?'Business profile':'Edit profile',right:`<button class="btn sm" data-a="pdone">Done</button>`,
      html:`<div style="text-align:center;padding:22px 0 10px"><span style="display:inline-block">${d.photo?`<span class="pav2" style="width:96px;height:96px"><span class="pnn"><img src="${d.photo}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%"></span></span>`:avatar(96,false)}</span><label class="plink" style="display:flex;align-items:center;width:max-content;margin:12px auto 0;cursor:pointer">Change profile photo<input id="pphoto" type="file" accept="image/*" hidden></label></div>
      <div class="efl"><label for="pe-n">Name</label><input id="pe-n" value="${esc(d.name)}" maxlength="40" autocomplete="off"></div><div class="efl"><label for="pe-h">Username</label><input id="pe-h" value="${esc(d.handle)}" maxlength="30" autocapitalize="off" autocomplete="off"></div><p class="unote" id="pe-hn" role="status"></p><div class="efl"><label for="pe-c">Category</label>${actingAs()==='business'?`<select id="pe-c">${BIZ_CATS.map(c=>`<option ${c===d.cat?'selected':''}>${c}</option>`).join('')}</select>`:`<input id="pe-c" value="${esc(d.cat)}" maxlength="40">`}</div><div class="efl"><label for="pe-b">Bio</label><textarea id="pe-b" maxlength="150" rows="3">${esc(d.bio)}</textarea></div><div class="efl"><label for="pe-l">Link</label><input id="pe-l" value="${esc(d.link)}" maxlength="80" placeholder="Add link" autocapitalize="off"></div>${S.who.links?socialForm(d.links):''}`,
      after:w=>{const m={'pe-n':'name','pe-h':'handle','pe-c':'cat','pe-b':'bio','pe-l':'link'};
        Object.keys(m).forEach(id=>{const el=w.querySelector('#'+id);if(el)el.oninput=()=>{d[m[id]]=el.value;if(id==='pe-h')checkName(el,w.querySelector('#pe-hn'),P.handle)}});
        w.querySelectorAll('[data-social]').forEach(el=>{el.oninput=()=>{d.links[el.dataset.social]=el.value.trim()}});
        const f=w.querySelector('#pphoto');if(f)f.onchange=()=>{const file=f.files[0];if(!file)return;const bad=RDLSec.checkFile(file,'image');if(bad){f.value='';fail(bad);return}const im=new Image(),u=URL.createObjectURL(file);im.onload=()=>{const c=document.createElement('canvas'),s=Math.min(im.width,im.height),z=256;c.width=c.height=z;c.getContext('2d').drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,z,z);d.photo=c.toDataURL('image/jpeg',.82);URL.revokeObjectURL(u);paint(pg)};im.src=u}}}),{guard:dirty});
    pg.d=d;
  },
  pdone:()=>{const pg=pages.find(p=>p.key==='pedit');if(!pg)return;const d=pg.d;
    if(!d.name.trim()){fail('Add your name');return}
    const h=d.handle.trim().replace(/^@/,'').replace(/[^a-zA-Z0-9._]/g,'').toLowerCase();if(!h){fail('Pick a username');return}
    if(pg.busy)return;pg.busy=true;const b=pg.w.querySelector('[data-a=pdone]');if(b)b.textContent='Saving...';
    social('/profile',{name:d.name.trim(),handle:h,bio:d.bio.trim(),category:d.cat.trim(),link:d.link.trim(),...(S.who.links?{links:d.links}:{}),...(d.photo!==S.prof.photo?{photo:d.photo}:{})},'PUT').then(r=>{pg.busy=false;if(!r){if(b)b.textContent='Done';return}
      takeProfile(r.profile);if(actingAs()==='business')loadOrg();feedSig='';if(pages[pages.length-1]===pg)closePage(true);rerender();ok('Profile updated')})},
  pset:async v=>{if(v==='tagging'){if(needAccount()||!S.who||!await social('/privacy',{tags:!S.who.tags}))return;S.who.tags=!S.who.tags;feedSig='';repage('pset');toast(S.who.tags?'People can tag you':'People can no longer tag you');return}
    if(v==='taste'){if(needAccount()||!S.who)return;const on=S.who.taste===false;if(!await social('/privacy',{taste:on}))return;S.who.taste=on;S.sugs=null;if(!on){S.close={};S.why={}}feedSig='';loadSocial();repage('pset');toast(on?'Your taste is used again':'Turned off, and what was kept is deleted');return}
    if(v==='private'&&(needAccount()||!await social('/privacy',{private:!S.pset.private})))return;S.pset[v]=!S.pset[v];store('rdl_pset',S.pset);repage('pset');
    if(v==='private')toast(S.pset.private?'Account is now private':'Account is now public')},
  pitem:v=>{closeSheet();setTimeout(()=>({
    settings:()=>{const pg=openPage('pset',settingsPage);pg.w.dataset.live='pset'},
    activity:()=>openPage('pact',activityPage),
    archive:()=>openPage('parc',archivePage),
    saved:()=>{const pg=openPage('psav',savedPage);pg.w.dataset.live='psav'},
    tickets:()=>A.viewticket(),
    pay:()=>openSiteWindow(SITE_ORIGIN+'/account?view=payments'),
    notif:()=>A.notif(),
    biz:()=>A.biz(),
    switch:()=>A.switchacct(),
    invite:()=>A.shareprof(),
    about:()=>openPage('pabt',aboutPage),
    logout:async()=>{const y=await confirmDlg({title:'Log out of '+(S.prof.handle?'@'+S.prof.handle:'this device')+'?',body:RDLAuth.accounts().length>1?'Your other accounts stay logged in.':'Your tickets stay saved on this device.',ok:'Log out',danger:true});if(y){RDLAuth.logout();closeAllPages();ok('Logged out');setTimeout(()=>location.reload(),900)}}
  })[v](),260)}
});
/* ---- lists of people: followers, following, and finding someone. All from the server. ---- */
const personRow=n=>{const p=personOf(n);return `<div class="prw"><button class="row" data-a="puser" data-v="${esc(p[0])}" style="gap:12px;flex:1;min-width:0;text-align:left">${pAv(p[2],p[0])}<div style="flex:1;min-width:0"><b>${esc(p[1])}${tick(n)}</b><span>${S.why[p[0]]||esc(p[0])}</span></div></button>${canFollow(n)||!S.who?`<button class="fbtn ${follows(n)?'on':''}" data-a="pfbtn" data-v="${esc(p[0])}">${folL(follows(n))}</button>`:''}</div>`};
function peopleList(pg){
  const none=(t,s)=>`<div class="pempty"><div class="pcirc">${svg('userplus','style="width:26px;height:26px"')}</div><b>${t}</b><span>${s}</span></div>`,q=pg.q.trim().toLowerCase().replace(/^@/,'');
  if(pg.tab==='discover'&&!q&&!pg.found)return `<div class="mk hico" style="padding:6px 16px">${hIc('userplus')}Suggested for you</div>`+((S.sugs||[]).filter(n=>!S.blocked[n]&&(!S.who||idOf(n)!==S.who.id)).map(personRow).join('')||none('Nobody new yet','People show up here when they join.'));
  if(!pg.list)return none('Loading...','');
  const l=pg.tab==='discover'?pg.list:pg.list.filter(n=>!q||(n+personOf(n)[1]).toLowerCase().includes(q));
  return l.map(personRow).join('')||(q?none('No one found','Check the spelling, or try their username.'):pg.tab==='followers'?none('No followers yet','People who follow '+(pg.who==='You'?'you':esc(pg.who))+' appear here.'):none('Not following anyone yet','People '+(pg.who==='You'?'you follow':esc(pg.who)+' follows')+' appear here.'));
}
const paintPeople=pg=>{const l=pg.w.querySelector('#pflist');if(l)l.innerHTML=peopleList(pg)};
async function peopleTab(pg,tab){
  pg.tab=tab;pg.q='';pg.list=null;pg.found=false;paint(pg);if(tab==='discover')return;
  const r=await RDLAuth.call('/people/'+idOf(pg.who)+'/'+tab);if(pg.tab!==tab)return;
  if(!r.ok||!r.json){fail('That could not be loaded. Please try again.');pg.list=[]}else pg.list=r.json.people.map(nameOf);paintPeople(pg);
}
/* tab: followers, following or discover; who: whose list */
function openPeople(tab,who='You'){
  const pg=openPage('pfol',()=>{const p=pages[pages.length-1].key==='pfol'&&!pages[pages.length-1].tab?Object.assign(pages[pages.length-1],{tab,who,q:'',list:null}):pg;const d=p.tab==='discover',I=p.who==='You'?{fol:S.who?S.who.followers:0,ing:S.who?S.who.following:0}:uinfo(personOf(p.who));
    return{title:d?'Find people':esc(p.who==='You'?S.prof.handle:personOf(p.who)[1]),html:`${d?'':`<div class="ftabs">${[['followers',I.fol],['following',I.ing]].map(([t,n])=>`<button class="${p.tab===t?'on':''}" data-a="pftab" data-v="${t}">${fmtN(n)} ${t==='followers'&&n===1?'follower':t}</button>`).join('')}</div>`}<div style="padding:10px 16px 0">${askBar('pfq',d?'Name or username':'Search','Search people',p.q,'autocapitalize="off"')}</div><div id="pflist">${peopleList(p)}</div>`,
    after:w=>{const q=w.querySelector('#pfq');q.oninput=()=>{p.q=q.value;if(p.tab!=='discover')return paintPeople(p);clearTimeout(p.t);if(!q.value.trim()){p.found=false;p.list=null;return paintPeople(p)}
      p.t=setTimeout(async()=>{const v=p.q.trim();if(!v||needAccount())return;p.found=true;p.list=null;paintPeople(p);const r=await social('/people?q='+encodeURIComponent(v));if(p.q.trim()!==v)return;p.list=r?r.people.map(nameOf):[];paintPeople(p)},350)}}}});
  if(tab!=='discover')peopleTab(pg,tab);
}
const rowL=(t,sub,right)=>`<div class="srow"><div style="flex:1;min-width:0"><b>${t}</b>${sub?`<span>${sub}</span>`:''}</div>${right||''}</div>`;
const SWL={private:'Private account',tagging:'Allow tagging',taste:'People with my taste',sound:'Sounds'};
const sw=(on,a,v)=>`<button class="crsw ${on?'on':''}" data-a="${a}" data-v="${v}" role="switch" aria-checked="${on}" aria-label="${SWL[v]||v}"><i></i></button>`;
function settingsPage(){return{title:'Settings and privacy',html:`${actingAs()?`<div class="mute" style="padding:16px;font-size:14px;line-height:1.4">You are using the ${esc(bizName())} account. Switch back to your own account to change its privacy or delete it.</div>`:`<div class="shd hico">${hIc('lock')}Account privacy</div>${rowL('Private account','Only you can see your posts and profile',sw(S.pset.private,'pset','private'))}<div class="shd hico">${hIc('chat')}How others interact</div>${rowL('Allow tagging','Let people tag you in posts',sw(!!(S.who&&S.who.tags),'pset','tagging'))}${rowL('People with my taste','Use what I like, play and watch to suggest people and order my feed',sw(!!(S.who&&S.who.taste!==false),'pset','taste'))}`}<div class="shd hico">${hIc('gear')}App</div>${rowL('Reels sound on by default','',sw(S.pset.sound,'pset','sound'))}<button class="srow" data-a="pitem" data-v="notif"><div style="flex:1;text-align:left"><b>Notifications</b></div>${svg('arrow','style="width:16px;height:16px"')}</button><div class="shd hico">${hIc('arch')}Data on this device</div><button class="srow" data-a="pclear"><div style="flex:1;text-align:left"><b style="color:#d70015">Clear saved data</b><span>Removes tickets and settings stored here</span></div></button>${RDLAuth.token()&&!S.as?`<button class="srow" data-a="delacct"><div style="flex:1;text-align:left"><b style="color:#d70015">Delete my account</b><span>Removes your account, posts, comments and likes for good</span></div></button>`:''}`}}
const activityPage=()=>({title:'Your activity',html:`${rowL('Likes',"Posts and reels you've liked",`<b>${Object.keys(S.likes).length}</b>`)}${rowL('Comments','Comments you have written',`<b>${S.commented}</b>`)}${rowL('Tickets','Tickets on this device',`<b>${S.tix.length}</b>`)}${rowL('Saved events','',`<b>${Object.values(S.saved).filter(Boolean).length}</b>`)}${rowL('Stories shared','Active in your story',`<b>${S.myStories.length}</b>`)}`});
const archivePage=()=>({title:'Archive',html:S.oldStories.length?`<div class="pgrid" style="margin:0">${S.oldStories.slice().reverse().map(m=>`<div class="ptile rl">${m.type==='text'?`<div style="position:absolute;inset:0;background:${m.bg};color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center;text-align:center;padding:10px">${esc(m.body)}</div>`:m.type==='video'?`<video src="${m.url}" muted playsinline preload="metadata" style="filter:${m.css}"></video>`:`<img src="${m.url}" alt="" style="filter:${m.css}">`}</div>`).join('')}</div>`:`<div class="pempty"><div class="pcirc">${svg('arch','style="width:26px;height:26px"')}</div><b>Your stories live here</b><span>Stories you share are kept in your archive after they expire.</span></div>`});
let savedPage=()=>{const l=EVENTS.filter(e=>S.saved[e.id]);return{title:'Saved',html:l.length?`<div style="display:grid;gap:10px;padding:14px 16px">${l.map(e=>`<button class="row" data-a="event" data-v="${e.id}" style="gap:12px;background:#fff;border-radius:var(--r-lg);padding:10px;box-shadow:var(--sh-sm);text-align:left"><span style="position:relative;width:54px;height:54px;border-radius:14px;overflow:hidden;flex:none">${bg(e.g,e.img,160)}</span><span style="flex:1;min-width:0"><b style="display:block;font-size:15px">${esc(e.name)}</b><span class="mute" style="font-size:12px">${fmtDate(e.iso)} · ${esc(e.venue)}</span></span></button>`).join('')}</div>`:`<div class="pempty"><div class="pcirc">${svg('bookmark','style="width:26px;height:26px"')}</div><b>Nothing saved yet</b><span>Tap the bookmark on an event to save it here.</span></div>`}};
const aboutPage=()=>({title:'About',html:`${rowL('RnB Dancehall Lovers','R&B and dancehall events, tickets and merch','')}${rowL('Built by','Siweni Innovative Solutions','')}`});
A.pclear=async()=>{const y=await confirmDlg({title:'Clear saved data?',body:'This deletes your tickets, notifications and settings on this device.',ok:'Clear data',danger:true});if(!y)return;try{Object.keys(localStorage).filter(k=>/^rdl_/.test(k)&&k!=='rdl_onboarded').forEach(k=>localStorage.removeItem(k))}catch(e){}ok('Data cleared');setTimeout(()=>location.reload(),800)};
A.delacct=()=>openSheet('delacct');
A.delacctgo=async()=>{const i=document.getElementById('dapw'),pw=i&&i.value;if(!pw)return fail('Enter your password first');
  const r=await RDLAuth.call('/delete-account',{password:pw});if(!r.ok)return fail((r.json&&r.json.error)||'That did not work. Please try again.');
  closeSheet();RDLAuth.logout();closeAllPages();ok('Your account is deleted');setTimeout(()=>location.reload(),1200)};
/* ---- menu sheet ---- */
const _sh=sheetHTML;sheetHTML=function(){
  if(S.sheet&&S.sheet.type==='delacct')return `<h2 class="sh-title">Delete my account</h2><div style="font-size:14px;line-height:1.4;margin-bottom:12px">Your account, posts, comments and likes are removed for good. Tickets you already bought still work.</div><input id="dapw" type="password" placeholder="Your password" aria-label="Your password" autocomplete="current-password" style="width:100%;height:50px;border-radius:25px;border:0;background:var(--fill);padding:0 18px;font:inherit;font-size:16px;outline:0"><button class="btn" data-a="delacctgo" style="margin-top:12px;background:#d70015;color:#fff">Delete my account</button>`;
  if(S.sheet&&S.sheet.type==='pmenu'){
    const it=(ic,l,v)=>`<button class="mrow" data-a="pitem" data-v="${v}">${svg(ic,'style="width:22px;height:22px"')}<span>${l}</span></button>`;
    return `${RDLAuth.token()?it('refresh','Switch accounts','switch'):''}${it('gear','Settings and privacy','settings')}${it('clock','Your activity','activity')}${it('arch','Archive','archive')}${it('bookmark','Saved','saved')}${it('ticket','Your tickets','tickets')}${it('lock','Tickets and payments','pay')}${it('bell','Notifications','notif')}${S.org||S.as?it('store','My business','biz'):S.invited?it('store','Open your business account','biz'):''}${it('userplus','Invite friends','invite')}${it('flag','About','about')}${it('logout','Log out','logout')}`;
  }
  return _sh.apply(this,arguments);
};
