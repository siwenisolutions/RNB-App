/* Business accounts, by invitation from the team (CRM, Vendors). A business posts, shares reels and stories, and has
   its own profile. An approved business sends in its own products from the + button: the team checks each one and puts it
   live in the CRM (Vendors), and it then shows in Merch. Events are added by the R&B team only. Everything is kept on
   the server (/api/app/organiser). */
(function(){
  'use strict';
  ['rdl_acct','rdl_org','rdl_orgev','rdl_orgmerch'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});
  S.org=null;S.invited=false;S.orgItems=[];S.orders=[];
  let busy=false;
  async function loadOrg(){
    if(!RDLAuth.token()){if(S.org||S.invited){S.org=null;S.invited=false;S.orgItems=[];S.orders=[]}return}
    const r=await RDLAuth.call('/organiser');if(!r.ok||!r.json)return;
    const all=()=>JSON.stringify([S.org,S.invited,S.orgItems,S.orders]),sig=all();S.org=r.json.organiser;S.invited=r.json.invited===true;S.orgItems=r.json.items;S.orders=r.json.orders||[];sameDetails(r.json.same||[]);
    if(S.biz&&!S.as&&!S.org)return leaveBusiness(); /* the team closed it */
    if(sig!==all()&&['profile','bhome','borders','bhub'].includes(S.screen)&&!S.sheet&&!cr)rerender();
    if(S.biz&&S.screen==='home'&&S.org&&!loadOrg.done&&!S.sheet&&!cr&&!pages.length)openBusiness();if(S.screen)loadOrg.done=1; /* a business opens on its own side */
  }
  /* The same email or number on two profiles: asked once, in the middle of the screen. */
  let asking=false,askT=0;
  async function sameDetails(list){
    const no=load('rdl_same',[]),s=list.find(x=>!no.includes(x.kind+x.id)),who=(RDLAuth.user()||{}).id;clearTimeout(askT);if(!s||asking)return;
    /* never on top of something else: it waits until the person is just looking around */
    if(S.sheet||cr||pages.length||document.getElementById('splash')||document.querySelector('.onb,.auth,.dlg')){askT=setTimeout(()=>{if((RDLAuth.user()||{}).id===who)sameDetails(list)},2500);return}
    asking=true;const ven=s.kind==='vendor';
    const y=await confirmDlg({title:'You already have a profile',body:ven?s.name+' has the same '+s.by+' as '+S.org.name+'. Do you want to use that profile instead? Your posts, products and followers stay.':'The profile '+s.name+' has the same '+s.by+' as this one. Do you want to use that profile instead?',ok:'Use that profile',cancel:'Keep this one'});
    asking=false;
    if(!y||ven)store('rdl_same',no.concat(s.kind+s.id));
    if(!y)return;
    if(!ven)return RDLAuth.show({add:true});
    const r=await social('/organiser/join',{vendor:s.id});if(!r)return;
    if(r.joined){ok('You are now using '+r.name);feedSig='';loadSocial()}else toast('We asked our team to join them. They will check and do it.');
  }
  window.loadOrg=loadOrg; /* social.js calls it whenever the feed is loaded */
  const WORDS={waiting:'Waiting for the team',live:'Live',no:'Not approved',removed:'No longer on sale'};
  const when=i=>new Date(i.starts_at).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});

  Object.assign(A,{
    acctadd:()=>{closeSheet();setTimeout(()=>RDLAuth.show({add:true}),240)},
    acctgo:v=>{closeSheet();if(!RDLAuth.use(v))return fail('Please log in to that account again.');S.as=false;S.biz=false;S.org=null;S.orgItems=[];S.orders=[];changeSelf().then(()=>{A.tab('profile');ok('You are now '+(S.prof.handle?'@'+S.prof.handle:S.prof.name))})},
    acctuse:v=>{const on=v==='rnb';closeSheet();if(on!==S.as)actAs(on);else if(!on&&S.biz)leaveBusiness('profile')},
    switchacct:()=>{openSheet('acct');loadOrg().then(()=>{if(S.sheet&&S.sheet.type==='acct')refreshSheet()})},
    orgmerch:()=>S.org&&S.org.status==='yes'?openCreate('merch'):A.bnew(),
    orgnew:()=>{if(S.sheet)closeSheet();if(needAccount())return;setTimeout(openOrgForm,240)},
    orgitem:v=>{const i=S.orgItems.find(x=>x.id===+v);if(!i)return;if(i.status==='live'&&i.event_id&&EVENTS.some(e=>e.id===i.event_id))return A.evinfo(i.event_id);S.orgv=i.id;openSheet('orgitem')},
    orgdrop:async v=>{
      const i=S.orgItems.find(x=>x.id===+v);if(!i)return;
      if(!await confirmDlg({title:'Delete '+i.title+'?',body:i.status==='waiting'?'The team will not see it any more.':'It goes from your list.',ok:'Delete',danger:true}))return;
      if(!await social('/organiser/items/'+i.id,null,'DELETE'))return;
      S.orgItems=S.orgItems.filter(x=>x!==i);closeSheet();rerender();ok('Deleted');
    }
  });


  /* ---------- opening the business account you were invited to ---------- */
  window.BIZ_CATS=['Event organiser','Venue','Artist','DJ','Brand'];
  function openOrgForm(){
    const pg=openPage('orgnew',()=>({title:'Business',right:`<button class="btn sm" data-a="orgsave">Open</button>`,html:`<div style="padding:8px 20px 120px">
      <div style="text-align:center;margin:6px 0 18px"><span class="orgav big"><img src="logo.webp" alt=""></span><p class="mute" style="font-size:14px;line-height:1.45;margin:12px 10px 0">You are invited to run a business account. It has its own name, photo and followers, apart from your personal account. You can change these details later.</p></div>
      <div class="efl"><label for="og-n">Business or stage name</label><input id="og-n" maxlength="60" autocomplete="organization"></div>
      <div class="efl"><label for="og-c">Category</label><select id="og-c">${BIZ_CATS.map(c=>`<option>${c}</option>`).join('')}</select></div>
      <div class="efl"><label for="og-b">Bio</label><textarea id="og-b" maxlength="150" placeholder="What you run, where and when"></textarea></div>
      <label class="row" style="gap:10px;margin:14px 16px 0;font-size:14px;line-height:1.4;align-items:flex-start"><input id="og-ok" type="checkbox" style="width:20px;height:20px;flex:none;margin-top:1px;accent-color:#000"><span>I may run this business's account.</span></label>
    </div>`}));
    pg.w.dataset.org='1';
  }
  A.orgsave=async()=>{
    const w=document.querySelector('.ppage[data-org]');if(!w||busy)return;const v=id=>(w.querySelector('#'+id)||{}).value||'';
    const name=RDLSec.clean(v('og-n'),60),bio=RDLSec.clean(v('og-b'),150,true);
    if(name.length<2)return fail('Add the name of your business.');
    if(!w.querySelector('#og-ok').checked)return fail('Confirm that you can run this account.');
    const sb=RDLSec.spam(bio);if(sb)return fail('Bio: '+sb);
    busy=true;const r=await social('/organiser',{name,category:v('og-c'),bio,agree:true});busy=false;if(!r)return;
    S.org=r.organiser;S.invited=false;closePage(true);openBusiness();ok('Your business account is open');
  };

  /* ---------- a product of their own ---------- */
  const _crR=crRender;
  crRender=function(){
    if(!cr||cr.mode!=='merch')return _crR.apply(this,arguments);
    const f=cr.f||(cr.f={title:'',about:'',price:'',category:'clothing',sizes:'',file:null,img:''}),fld=(id,l,inner)=>`<div class="efl"><label for="${id}">${l}</label>${inner}</div>`;
    cr.w.className='create';
    cr.w.innerHTML=`${crBar(`<button class="crb" data-a="crclose" aria-label="Close">${svg('x','style="width:26px;height:26px"')}</button>`,'New product','<span class="crb"></span>')}
      <div class="crbody ofbody"><label class="orgimg" aria-label="Add a photo">${f.img?`<img src="${f.img}" alt="">`:`${svg('cam2','style="width:28px;height:28px"')}<b>Add a product photo</b><span>JPG, PNG, WebP or HEIC</span>`}<input id="of-img" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" hidden></label>
      ${fld('of-title','Product name',`<input id="of-title" maxlength="80" value="${esc(f.title)}">`)}
      <div class="ofrow">${fld('of-price','Price ($)',`<input id="of-price" inputmode="decimal" value="${esc(f.price)}">`)}${fld('of-category','Category',`<select id="of-category">${[['clothing','Clothing'],['headwear','Caps and hats'],['accessories','Accessories'],['drinkware','Cups and bottles']].map(([v,n])=>`<option value="${v}" ${v===f.category?'selected':''}>${n}</option>`).join('')}</select>`)}</div>
      ${fld('of-sizes','Sizes, if it has any',`<input id="of-sizes" maxlength="120" value="${esc(f.sizes)}" placeholder="S, M, L, XL">`)}
      ${fld('of-about','Description',`<textarea id="of-about" maxlength="1000">${esc(f.about)}</textarea>`)}
      <button class="btn" data-a="ofsend" style="margin-top:18px">Post</button>
      <p class="mute" style="font-size:13px;line-height:1.45;margin:12px 2px 0;text-align:center">Our team checks it, then it shows in Merch with your business name.</p></div>`;
  };
  const keep=()=>{if(cr&&cr.f)['title','about','price','category','sizes'].forEach(k=>{const x=cr.w.querySelector('#of-'+k);if(x)cr.f[k]=x.value})};
  document.addEventListener('input',e=>{if(cr&&e.target.id&&e.target.id.startsWith('of-'))keep()},true);
  document.addEventListener('change',e=>{
    if(!cr||e.target.id!=='of-img')return;const file=e.target.files[0];e.target.value='';if(!file)return;
    const bad=RDLSec.checkFile(file,'image');if(bad)return fail(bad);
    keep();if(cr.f.img)URL.revokeObjectURL(cr.f.img);cr.f.file=file;cr.f.img=URL.createObjectURL(file);crRender();
  });
  A.ofsend=async()=>{
    if(busy)return;keep();const f=cr.f,b=cr.w.querySelector('[data-a=ofsend]');
    if(!f.file)return fail('Add a photo.');
    if(f.title.trim().length<2)return fail('Give the product a name.');
    if(!(parseFloat(f.price)>0))return fail('Add the price in dollars.');
    busy=true;b.disabled=true;b.textContent='Posting...';
    try{
      const d=new FormData();d.append('photo',await photoFor(f.file,'',1600),'photo.jpg');['title','about','price','category','sizes'].forEach(k=>d.append(k,f[k]));
      const r=await social('/organiser/items',d);
      if(r){S.orgItems.unshift(r.item);URL.revokeObjectURL(f.img);closeCreate();S.screen==='bhome'?rerender():openBusiness();ok('Sent to our team to check')}
    }catch(e){fail('That photo could not be read. Try a JPG or PNG.')}
    busy=false;if(cr&&b){b.disabled=false;b.textContent='Post'}
  };

  /* ---------- sheets ---------- */
  const _sh=sheetHTML;
  sheetHTML=function(){
    const t=S.sheet&&S.sheet.type;
    if(t==='acct'){
      const me=S.prof,o=S.org,own=!S.as&&!S.biz,u=RDLAuth.user()||{},row=(on,to,av,b,s)=>`<button class="acrow ${on?'on':''}" data-a="acctuse" data-v="${to}" aria-pressed="${on}">${av}<span style="flex:1;min-width:0;text-align:left"><b>${b}</b><span class="mute">${s}</span></span>${on?svg('check','style="width:20px;height:20px;flex:none"'):''}</button>`;
      return `${row(own,'me',own?avatar(44,false):pAv(G.a,u.name||'Me',44),esc(own?me.handle:u.name||'Your account'),(own?esc(me.name)+' · ':'')+'Personal')}
      ${S.team?row(S.as,'rnb',pAv(G.b,OFFICIAL.name,44),esc(OFFICIAL.name)+tick(OFFICIAL.name),'Post, reply and share stories as R&amp;B'):''}
      ${o?`<button class="acrow ${S.biz&&!S.as?'on':''}" data-a="${S.as?'bizown':'biz'}">${o.photo?`<span class="orgav"><img src="${esc(SITE_ORIGIN+o.photo)}" alt="" style="object-fit:cover"></span>`:pAv(G.c,o.name,44)}<span style="flex:1;min-width:0;text-align:left"><b>${esc(o.name)}</b><span class="mute">${esc(o.category)} · ${o.status==='yes'?'Business':WORDS[o.status]}</span></span></button>`:''}
      ${RDLAuth.accounts().filter(a=>a.id!==u.id).map(a=>`<button class="acrow" data-a="acctgo" data-v="${esc(a.id)}"><span class="orgav">${a.photo?`<img src="${esc(a.photo)}" alt="" style="object-fit:cover">`:`<b class="acin">${esc((a.name||'M').charAt(0).toUpperCase())}</b>`}</span><span style="flex:1;min-width:0;text-align:left"><b>${esc(a.handle||a.name||'Account')}</b><span class="mute">${esc(a.name||'')} · Personal</span></span></button>`).join('')}
      <button class="acrow" data-a="acctadd"><span class="orgav acpl">${svg('plus')}</span><span style="flex:1;text-align:left"><b>Add account</b><span class="mute">Log in to another one, or make a new one</span></span></button>`;
    }
    if(t==='orgitem'){
      const i=S.orgItems.find(x=>x.id===S.orgv);if(!i)return '';
      return `<h2 class="sh-title">${esc(i.title)}</h2><img src="${SITE_ORIGIN+i.photo}" alt="" style="width:100%;max-height:300px;object-fit:cover;border-radius:20px">
      <p style="margin:14px 0 4px;font-weight:700">${WORDS[i.status]}</p>${i.note?`<p class="mute" style="font-size:14px;margin:0 0 6px">${esc(i.note)}</p>`:''}
      <p class="mute" style="font-size:14px;margin:0">${i.kind==='event'?when(i)+' · '+esc(i.venue)+'<br>'+i.tiers.map(x=>esc(x.name)+' $'+(x.price_cents/100)).join(', '):'$'+(i.price_cents/100).toFixed(2)}</p>
      ${i.status==='live'?'<p class="mute" style="font-size:13px;margin:12px 0 0">To change or cancel it, message the team.</p>':`<button class="orgdel" data-a="orgdrop" data-v="${i.id}">${svg('x','style="width:16px;height:16px"')}Delete</button>`}`;
    }
    return _sh.apply(this,arguments);
  };

  /* from the R&B account straight to your own business */
  A.bizown=()=>{closeSheet(true);actAs(false,true);openBusiness()};
  A.bizcrm=()=>openSiteWindow(SITE_ORIGIN+'/admin');

  if(S.screen)rerender();
})();
