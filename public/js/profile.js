/* Instagram-style profile: header, highlights, tabs, followers/following, edit profile, menu, settings, activity, archive, saved, post viewer. */
Object.assign(I,{
 menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',film:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 9h16M9 4l3 5M14 4l3 5"/>',
 tag:'<path d="M4 4h8l8 8-8 8-8-8z"/><circle cx="8.5" cy="8.5" r="1.3"/>',userplus:'<circle cx="10" cy="8" r="4"/><path d="M3 20c0-4 3-6 7-6M18 8v6M15 11h6"/>',
 chev:'<path d="M6 9l6 6 6-6"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',arch:'<rect x="4" y="4" width="16" height="5" rx="1"/><path d="M5 9v10h14V9M10 13h4"/>',
 cam2:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',logout:'<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>'
});
const PEOPLE=[['Nomsa','nomsa.k',G.d],['Tendai','tendai.m',G.a],['DJ Zola','djzola',G.b],['Skyline Rooftop','skylinebyo',G.c],['Lindiwe','lindi.w',G.d],['Tafara','tafara_x',G.a],['Mandla','mandla.beats',G.b],['Rudo','rudo.sings',G.c],['Sipho','sipho.vibes',G.d],['Chipo','chipo.dance',G.a]];
const HIGHL=[['Nights',1],['Crew',2],['Merch',3]];
S.follow=load('rdl_follow',{});
S.pset=load('rdl_pset',{private:false,activity:true,sound:true,tagging:true});
S.prof=Object.assign({cat:'Music · Live events',link:'',photo:''},S.prof);
const fmtN=n=>n>=1e6?(n/1e6).toFixed(1).replace(/\.0$/,'')+'M':n>=1e4?Math.round(n/1e3)+'K':n>=1e3?(n/1e3).toFixed(1).replace(/\.0$/,'')+'K':String(n);
const nFollowing=()=>PEOPLE.filter(p=>S.follow[p[0]]).length;
const avatar=(sz,ring,extra='')=>{const P=S.prof,inner=P.photo?`<img src="${P.photo}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`:`<span style="font-size:${Math.round(sz/3)}px">${esc(ini())}</span>`;
  return `<span class="pav2 ${ring?'ring':''}" style="width:${sz}px;height:${sz}px;${extra}"><span class="pnn">${inner}</span></span>`};
const pAv=(g,n,sz=48)=>`<span class="pa" style="width:${sz}px;height:${sz}px;background:${g};font-size:${Math.round(sz/2.7)}px;position:relative;overflow:hidden">${esc(n.slice(0,1))}<img src="${phUrl(avKey(n),Math.max(sz*3,160))}" alt="" loading="lazy" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover" data-rm></span>`;
const myItems=()=>S.posts.filter(p=>p.u==='You'&&(p.acct||'me')===(S.acct||'me')).map(p=>({id:p.id,kind:'post',p})).concat(S.reels.filter(r=>r.u==='You').map(r=>({id:r.id,kind:'reel',p:r}))).sort((a,b)=>String(b.id).localeCompare(String(a.id)));

/* ---- page overlays ---- */
const pages=[];
function openPage(key,render,o={}){
  const L=document.getElementById('layer'),w=document.createElement('div');w.className='ppage';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
  const pg={key,w,render,o};pages.push(pg);L.appendChild(w);paint(pg);
  if(!REDUCED)w.animate([{transform:'translateX(100%)'},{transform:'none'}],{duration:380,easing:SP});
  return pg;
}
function paint(pg){const st=pg.w.querySelector('.pbody'),y=st?st.scrollTop:0,r=pg.render();
  pg.w.setAttribute('aria-label',String(r.title).replace(/<[^>]*>/g,''));pg.w.innerHTML=`<div class="crbar"><button class="crb" data-a="pgback" aria-label="Back">${svg('back','style="width:26px;height:26px"')}</button><b class="crt">${r.title}</b><span class="pright">${r.right||''}</span></div><div class="pbody">${r.html}</div>`;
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
    return `<button class="ptile ${rl?'rl':''}" data-a="pview" data-v="${i.id}" aria-label="Open ${i.kind}">${m?(m.type==='video'?`<video src="${m.url}" muted playsinline preload="metadata" style="filter:${m.css||'none'}"></video>`:`<img src="${m.url}" alt="" style="filter:${m.css||'none'}">`):`<div class="ph" style="background:${p.g}"></div><span class="ptxt">${esc(p.cap||'')}</span>`}${i.kind==='reel'?`<i class="pk">${svg('play','style="width:12px;height:12px"')}</i>`:p.medias&&p.medias.length>1?`<i class="pk">${svg('layers','style="width:14px;height:14px"')}</i>`:''}</button>`};
  const empty=(ic,t,s,cta)=>`<div class="pempty"><div class="pcirc">${svg(ic,'style="width:26px;height:26px"')}</div><b>${t}</b><span>${s}</span>${cta||''}</div>`;
  let body='';
  if(tab==='posts')body=posts.length?`<div class="pgrid">${posts.map(i=>tile(i)).join('')}</div>`:empty('cam2','Share photos','When you share photos, they appear on your profile.',`<button class="plink" data-a="compose">Share your first photo</button>`);
  else if(tab==='reels')body=reels.length?`<div class="pgrid">${reels.map(i=>tile(i,true)).join('')}</div>`:empty('film','Share reels','Short videos you share appear here.',`<button class="plink" data-a="compose">Create your first reel</button>`);
  else body=empty('tag','Photos and videos of you','When people tag you in photos and videos, they appear here.');
  return `<div class="phero rise" style="--i:0"><div class="phl">${bg(EVENTS[1].g,EVENTS[1].img,700)}</div><div class="phl gmv" style="background:linear-gradient(100deg,rgba(95,227,192,.94) 0%,rgba(95,227,192,.62) 40%,rgba(95,227,192,.12) 75%,rgba(79,168,255,.35) 100%)"></div><div class="row between"><div class="row" style="gap:10px;min-width:0">${logo(LOGO_H)}<button class="phd" data-a="switchacct" aria-label="Account">${S.pset.private?svg('lock','style="width:16px;height:16px"'):''}<b>${esc(P.handle)}</b>${svg('chev','style="width:16px;height:16px"')}</button></div><div class="row" style="gap:6px"><button class="circ" data-a="compose" aria-label="Create">${svg('plus')}</button><button class="circ" data-a="pmenu" aria-label="Menu">${svg('menu')}</button></div></div>
  <div class="row rise" style="--i:1;gap:22px;margin-top:16px;align-items:center"><button data-a="pavatar" aria-label="${has?'View your story':'Add a story'}" style="position:relative;flex:none">${avatar(86,has)}<i class="pplus">${svg('plus','style="width:13px;height:13px;stroke-width:3"')}</i></button><div class="row" style="flex:1;justify-content:space-around">${stat(fmtN(items.length),'posts')}${stat('0','followers','followers')}${stat(fmtN(nFollowing()),'following','following')}</div></div>
  <div class="rise" style="--i:2;margin-top:12px"><div style="font-weight:800;font-size:15px">${esc(P.name)}</div><div class="mute" style="font-size:13px;margin-top:1px">${esc(P.cat)}</div>${P.bio?`<div style="font-size:14px;margin-top:4px;line-height:1.35;white-space:pre-line">${esc(P.bio)}</div>`:''}${P.link&&RDLSec.safeUrl(/^https?:/i.test(P.link)?P.link:'https://'+P.link)?`<a class="plinkt" href="${esc(RDLSec.safeUrl(/^https?:/i.test(P.link)?P.link:'https://'+P.link))}" target="_blank" rel="noopener noreferrer nofollow ugc">${esc(P.link)}</a>`:''}</div><div class="row rise" style="--i:2;gap:8px;margin-top:16px"><button class="pbtn dk" data-a="editprof">${svg('edit','data-tg style="width:17px;height:17px;flex:none"')}Edit profile</button><button class="pbtn" data-a="shareprof">${svg('share','data-tg style="width:17px;height:17px;flex:none"')}Share profile</button><button class="pbtn sq1" data-a="pfind" aria-label="Discover people">${svg('userplus','style="width:18px;height:18px"')}</button></div><div class="ovedge"></div></div>
  <div class="hs rise" style="--i:3;margin-top:16px;gap:16px;padding-bottom:2px"><button class="hl" data-a="newstory"><span class="hlc new">${svg('plus','style="width:26px;height:26px"')}</span><span>New</span></button>${S.myStories.length?`<button class="hl" data-a="story" data-v="0"><span class="hlc">${bg(G.a,S.myStories[0].url,160)}</span><span>Stories</span></button>`:''}</div>
  <div class="ptabs rise" style="--i:3" role="tablist">${[['posts','grid','Posts'],['reels','film','Reels'],['tagged','tag','Tagged']].map(([c,i,l])=>`<button class="${tab===c?'on':''}" data-a="ptab" data-v="${c}" role="tab" aria-selected="${tab===c}" aria-label="${l}">${svg(i,'style="width:24px;height:24px"')}</button>`).join('')}</div>${body}`;
};
Object.assign(A,{
  ptab:v=>{S.ptab=v;rerender()},
  pavatar:()=>{if(S.myStories.length)A.story('0');else openCreate('story')},
  switchacct:()=>toast('You have one account on this device'),
  pfind:()=>A.pfollow('discover'),
  pview:v=>{const items=myItems(),i=items.findIndex(x=>String(x.id)===String(v));if(i<0)return;
    const pg=openPage('pview',()=>({title:'Posts',html:`<div style="padding:0 20px 90px">${myItems().map(x=>x.kind==='reel'?`<div class="card" data-pid="${x.id}" style="height:440px;margin-top:18px;border-radius:32px;cursor:default"><video src="${x.p.media}" controls playsinline loop style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:${x.p.css||'none'}"></video></div>`:postHTML(x.p,S.posts.indexOf(x.p))).join('')||'<div class="pempty"><b>Nothing here</b></div>'}</div>`,after:w=>{const el=w.querySelector(`[data-pid="${v}"]`);if(el&&!w.dataset.ps){w.dataset.ps=1;el.scrollIntoView()}}}));
    pg.w.dataset.live='pview'},
  pgback:()=>closePage(),
  pmenu:()=>openSheet('pmenu'),
  pfollow:v=>{const tab=v==='following'?'following':v==='discover'?'discover':'followers';
    const pg=openPage('pfol',()=>{
      const list=tab==='following'?PEOPLE.filter(p=>S.follow[p[0]]):tab==='discover'?PEOPLE:[],rows=(q)=>list.filter(p=>!q||(p[0]+p[1]).toLowerCase().includes(q)).map(p=>`<div class="prw"><button class="row" data-a="puser" data-v="${esc(p[0])}" style="gap:12px;flex:1;min-width:0;text-align:left">${pAv(p[2],p[0])}<div style="flex:1;min-width:0"><b>${esc(p[1])}</b><span>${esc(p[0])}</span></div></button><button class="fbtn ${S.follow[p[0]]?'on':''}" data-a="pfbtn" data-v="${esc(p[0])}">${folL(S.follow[p[0]])}</button></div>`).join('')||(tab==='followers'?'<div class="pempty"><div class="pcirc">'+svg('userplus','style="width:26px;height:26px"')+'</div><b>No followers yet</b><span>When people follow you, they appear here.</span></div>':tab==='following'?'<div class="pempty"><b>Not following anyone yet</b><span>Find people in Discover.</span></div>':'<div class="pempty"><b>No results</b></div>');
      return{title:esc(S.prof.handle),html:`<div class="ftabs"><button class="${tab==='followers'?'on':''}" data-a="pftab" data-v="followers">0 followers</button><button class="${tab==='following'?'on':''}" data-a="pftab" data-v="following">${nFollowing()} following</button></div><label class="exsearch" style="margin:10px 16px"><span style="display:flex">${svg('search','style="width:18px;height:18px"')}</span><input id="pfq" type="search" placeholder="Search" aria-label="Search people" autocomplete="off"></label><div id="pflist">${tab==='discover'?'<div class="mk hico" style="padding:6px 16px">'+hIc('userplus','#c11fd6')+'Suggested for you</div>':''}${rows('')}</div>`,after:w=>{const q=w.querySelector('#pfq');if(q)q.oninput=()=>{w.querySelector('#pflist').innerHTML=rows(q.value.trim().toLowerCase())}}};
    });pg.w.dataset.live='pfol';pg.tab=tab},
  pftab:v=>{const pg=pages.find(p=>p.key==='pfol');if(!pg)return;closeAllPagesNoAnim('pfol');A.pfollow(v)},
  pfbtn:async v=>{if(S.follow[v]){const y=await confirmDlg({title:'Unfollow '+v+'?',body:'You will stop seeing their posts in your feed.',ok:'Unfollow',danger:true});if(!y)return;S.follow[v]=0}else{S.follow[v]=1;ok('Following '+v)}store('rdl_follow',S.follow);repage('pfol');repage('pusr');rerender()},
  editprof:()=>{
    const P=S.prof,d={name:P.name,handle:P.handle,bio:P.bio,cat:P.cat,link:P.link,photo:P.photo};
    const dirty=()=>d.name!==P.name||d.handle!==P.handle||d.bio!==P.bio||d.cat!==P.cat||d.link!==P.link||d.photo!==P.photo;
    const pg=openPage('pedit',()=>({title:'Edit profile',right:`<button class="crb crnext" data-a="pdone">Done</button>`,
      html:`<div style="text-align:center;padding:22px 0 10px"><span style="display:inline-block">${d.photo?`<span class="pav2" style="width:96px;height:96px"><span class="pnn"><img src="${d.photo}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%"></span></span>`:avatar(96,false)}</span><label class="plink" style="display:block;margin-top:10px;cursor:pointer">Change profile photo<input id="pphoto" type="file" accept="image/*" hidden></label></div>
      <div class="efl"><label for="pe-n">Name</label><input id="pe-n" value="${esc(d.name)}" maxlength="40" autocomplete="off"></div><div class="efl"><label for="pe-h">Username</label><input id="pe-h" value="${esc(d.handle)}" maxlength="30" autocapitalize="off" autocomplete="off"></div><div class="efl"><label for="pe-c">Category</label><input id="pe-c" value="${esc(d.cat)}" maxlength="40"></div><div class="efl"><label for="pe-b">Bio</label><textarea id="pe-b" maxlength="150" rows="3">${esc(d.bio)}</textarea></div><div class="efl"><label for="pe-l">Link</label><input id="pe-l" value="${esc(d.link)}" maxlength="80" placeholder="Add link" autocapitalize="off"></div>`,
      after:w=>{const m={'pe-n':'name','pe-h':'handle','pe-c':'cat','pe-b':'bio','pe-l':'link'};
        Object.keys(m).forEach(id=>{const el=w.querySelector('#'+id);if(el)el.oninput=()=>{d[m[id]]=el.value}});
        const f=w.querySelector('#pphoto');if(f)f.onchange=()=>{const file=f.files[0];if(!file)return;const bad=RDLSec.checkFile(file,'image');if(bad){f.value='';fail(bad);return}const im=new Image(),u=URL.createObjectURL(file);im.onload=()=>{const c=document.createElement('canvas'),s=Math.min(im.width,im.height),z=256;c.width=c.height=z;c.getContext('2d').drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,z,z);d.photo=c.toDataURL('image/jpeg',.82);URL.revokeObjectURL(u);paint(pg)};im.src=u}}}),{guard:dirty});
    pg.d=d;
  },
  pdone:()=>{const pg=pages.find(p=>p.key==='pedit');if(!pg)return;const d=pg.d;
    if(!d.name.trim()){fail('Add your name');return}
    const h=d.handle.trim().replace(/^@/,'').replace(/[^a-zA-Z0-9._]/g,'').toLowerCase();if(!h){fail('Pick a username');return}
    S.prof={...S.prof,name:d.name.trim(),handle:h,bio:d.bio.trim(),cat:d.cat.trim(),link:d.link.trim(),photo:d.photo};
    try{store('rdl_prof',S.prof)}catch(e){}
    closePage(true);rerender();ok('Profile updated')},
  pset:v=>{S.pset[v]=!S.pset[v];store('rdl_pset',S.pset);repage('pset');
    if(v==='private')toast(S.pset.private?'Account is now private':'Account is now public');
    if(v==='activity')toast(S.pset.activity?'Activity status on':'Activity status off')},
  pitem:v=>{closeSheet();setTimeout(()=>({
    settings:()=>{const pg=openPage('pset',settingsPage);pg.w.dataset.live='pset'},
    activity:()=>openPage('pact',activityPage),
    archive:()=>openPage('parc',archivePage),
    saved:()=>{const pg=openPage('psav',savedPage);pg.w.dataset.live='psav'},
    tickets:()=>A.viewticket(),
    pay:()=>openPage('ppay',payPage),
    notif:()=>A.notif(),
    invite:()=>A.shareprof(),
    about:()=>openPage('pabt',aboutPage),
    logout:async()=>{const y=await confirmDlg({title:'Log out of this device?',body:'Your tickets and posts stay saved on this device.',ok:'Log out',danger:true});if(y){RDLAuth.logout();closeAllPages();ok('Logged out');setTimeout(()=>location.reload(),900)}}
  })[v](),260)}
});
function closeAllPagesNoAnim(key){const i=pages.findIndex(p=>p.key===key);if(i>=0){pages.splice(i,1)[0].w.remove()}}
const rowL=(t,sub,right)=>`<div class="srow"><div style="flex:1;min-width:0"><b>${t}</b>${sub?`<span>${sub}</span>`:''}</div>${right||''}</div>`;
const SWL={private:'Private account',tagging:'Allow tagging',activity:'Show activity status',sound:'Sounds'};
const sw=(on,a,v)=>`<button class="crsw ${on?'on':''}" data-a="${a}" data-v="${v}" role="switch" aria-checked="${on}" aria-label="${SWL[v]||v}"><i></i></button>`;
function settingsPage(){return{title:'Settings and privacy',html:`<div class="shd hico">${hIc('lock','#c11fd6')}Account privacy</div>${rowL('Private account','Only people you approve can see your posts',sw(S.pset.private,'pset','private'))}<div class="shd hico">${hIc('chat','#4fa8ff')}How others interact</div>${rowL('Allow tagging','Let people tag you in posts',sw(S.pset.tagging,'pset','tagging'))}${rowL('Show activity status','Let followers see when you are active',sw(S.pset.activity,'pset','activity'))}<div class="shd hico">${hIc('gear','#5fe3c0')}App</div>${rowL('Reels sound on by default','',sw(S.pset.sound,'pset','sound'))}<button class="srow" data-a="pitem" data-v="notif"><div style="flex:1;text-align:left"><b>Notifications</b></div>${svg('arrow','style="width:16px;height:16px"')}</button><div class="shd hico">${hIc('arch','#ff5c7e')}Data on this device</div><button class="srow" data-a="pclear"><div style="flex:1;text-align:left"><b style="color:#d70015">Clear saved data</b><span>Removes tickets, posts and settings stored here</span></div></button>`}}
const activityPage=()=>({title:'Your activity',html:`${rowL('Likes',"Posts and reels you've liked",`<b>${Object.values(S.likes).filter(Boolean).length}</b>`)}${rowL('Comments','Comments you have written',`<b>${Object.values(S.comments).reduce((n,l)=>n+l.filter(c=>c[0]==='You').length,0)}</b>`)}${rowL('Tickets','Tickets on this device',`<b>${S.tix.length}</b>`)}${rowL('Saved events','',`<b>${Object.values(S.saved).filter(Boolean).length}</b>`)}${rowL('Stories shared','Active in your story',`<b>${S.myStories.length}</b>`)}`});
const archivePage=()=>({title:'Archive',html:S.myStories.length?`<div class="pgrid" style="margin:0">${S.myStories.map(m=>`<div class="ptile rl">${m.type==='video'?`<video src="${m.url}" muted playsinline preload="metadata" style="filter:${m.css}"></video>`:`<img src="${m.url}" alt="" style="filter:${m.css}">`}</div>`).join('')}</div>`:`<div class="pempty"><div class="pcirc">${svg('arch','style="width:26px;height:26px"')}</div><b>Your stories live here</b><span>Stories you share are kept in your archive after they expire.</span></div>`});
let savedPage=()=>{const l=EVENTS.filter(e=>S.saved[e.id]);return{title:'Saved',html:l.length?`<div style="display:grid;gap:10px;padding:14px 16px">${l.map(e=>`<button class="row" data-a="event" data-v="${e.id}" style="gap:12px;background:#fff;border-radius:var(--r-lg);padding:10px;box-shadow:var(--sh-sm);text-align:left"><span style="position:relative;width:54px;height:54px;border-radius:14px;overflow:hidden;flex:none">${bg(e.g,e.img,160)}</span><span style="flex:1;min-width:0"><b style="display:block;font-size:15px">${esc(e.name)}</b><span class="mute" style="font-size:12px">${fmtDate(e.iso)} · ${esc(e.venue)}</span></span></button>`).join('')}</div>`:`<div class="pempty"><div class="pcirc">${svg('bookmark','style="width:26px;height:26px"')}</div><b>Nothing saved yet</b><span>Tap the bookmark on an event to save it here.</span></div>`}};
const payPage=()=>({title:'Payments and refunds',html:`${rowL('Your region',RDLPay.name(S.country),'')}${rowL('Mobile money','EcoCash, OneMoney, InnBucks, O\u2019mari (Zimbabwe)','')}${rowL('Cards','Visa and Mastercard, ZimSwitch','')}<div class="mute" style="padding:14px 16px;font-size:13px;line-height:1.4">We pick your options automatically from where you are. Payments in this demo are simulated and nothing is charged.</div>${typeof refundsHTML==='function'?refundsHTML():''}`});
const aboutPage=()=>({title:'About',html:`${rowL('RnB Dancehall Lovers','R&B and dancehall events, tickets and merch','')}${rowL('Built by','Siweni Innovative Solutions','')}<div class="mute" style="padding:14px 16px;font-size:13px;line-height:1.4">Events, venues and people shown are fictional sample data. Photos are from Unsplash. Payment brand logos belong to their owners.</div>`});
A.pclear=async()=>{const y=await confirmDlg({title:'Clear saved data?',body:'This deletes your tickets, notifications, profile and settings on this device.',ok:'Clear data',danger:true});if(!y)return;try{Object.keys(localStorage).filter(k=>/^rdl_/.test(k)&&k!=='rdl_onboarded').forEach(k=>localStorage.removeItem(k))}catch(e){}ok('Data cleared');setTimeout(()=>location.reload(),800)};
/* ---- menu sheet ---- */
const _sh=sheetHTML;sheetHTML=function(){
  if(S.sheet&&S.sheet.type==='pmenu'){
    const it=(ic,l,v)=>`<button class="mrow" data-a="pitem" data-v="${v}">${svg(ic,'style="width:22px;height:22px"')}<span>${l}</span></button>`;
    return `<div class="mhd">${esc(S.prof.handle)}</div>${it('gear','Settings and privacy','settings')}${it('clock','Your activity','activity')}${it('arch','Archive','archive')}${it('bookmark','Saved','saved')}${it('ticket','Your tickets','tickets')}${it('lock','Payments and refunds','pay')}${it('bell','Notifications','notif')}${it('userplus','Invite friends','invite')}${it('flag','About','about')}${it('logout','Log out','logout')}`;
  }
  return _sh.apply(this,arguments);
};
