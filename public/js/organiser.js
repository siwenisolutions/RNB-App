/* Organiser accounts. A member asks for one; the team approves it in the CRM. An organiser sends in events
   and merch from the + button; the team checks each one and puts it live on the website, and it then shows
   here like every other event or product. Everything is kept on the server (/api/app/organiser). */
(function(){
  'use strict';
  ['rdl_acct','rdl_org','rdl_orgev','rdl_orgmerch'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});
  S.org=null;S.orgItems=[];
  const approved=()=>!!S.org&&S.org.status==='yes';
  let busy=false;
  async function loadOrg(){
    if(!RDLAuth.token()){if(S.org){S.org=null;S.orgItems=[]}return}
    const r=await RDLAuth.call('/organiser');if(!r.ok||!r.json)return;
    const sig=JSON.stringify([S.org,S.orgItems]);S.org=r.json.organiser;S.orgItems=r.json.items;
    if(sig!==JSON.stringify([S.org,S.orgItems])&&S.screen==='profile'&&!S.sheet&&!cr)rerender();
  }
  window.loadOrg=loadOrg; /* social.js calls it whenever the feed is loaded */
  const WORDS={waiting:'Waiting for the team',live:'Live',no:'Not approved',removed:'No longer on sale'};
  const when=i=>new Date(i.starts_at).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});

  Object.assign(A,{
    acctuse:v=>{const on=v==='rnb';closeSheet();if(on!==S.as)actAs(on)},
    switchacct:()=>{openSheet('acct');loadOrg().then(()=>{if(S.sheet&&S.sheet.type==='acct')refreshSheet()})},
    orgnew:()=>{if(S.sheet)closeSheet();if(needAccount())return;setTimeout(openOrgForm,240)},
    orgevent:()=>openCreate('event'),
    orgmerch:()=>openCreate('merch'),
    orgitem:v=>{const i=S.orgItems.find(x=>x.id===+v);if(!i)return;if(i.status==='live'&&i.event_id&&EVENTS.some(e=>e.id===i.event_id))return A.evinfo(i.event_id);S.orgv=i.id;openSheet('orgitem')},
    orgdrop:async v=>{
      const i=S.orgItems.find(x=>x.id===+v);if(!i)return;
      if(!await confirmDlg({title:'Delete '+i.title+'?',body:i.status==='waiting'?'The team will not see it any more.':'It goes from your list.',ok:'Delete',danger:true}))return;
      if(!await social('/organiser/items/'+i.id,null,'DELETE'))return;
      S.orgItems=S.orgItems.filter(x=>x!==i);closeSheet();rerender();ok('Deleted');
    }
  });

  /* ---------- asking for an organiser account ---------- */
  function openOrgForm(){
    const d=S.org||{name:'',category:'Event organiser',bio:''};
    const pg=openPage('orgnew',()=>({title:'Organiser account',right:`<button class="btn sm" data-a="orgsave">Send</button>`,html:`<div style="padding:8px 20px 120px">
      <div style="text-align:center;margin:6px 0 18px"><span class="orgav big"><img src="logo.png" alt=""></span><p class="mute" style="font-size:14px;line-height:1.45;margin:12px 10px 0">Organisers can send in events with tickets, and merch. Our team checks your account first, then each thing you send.</p></div>
      <div class="efl"><label for="og-n">Organisation name</label><input id="og-n" maxlength="60" value="${esc(d.name)}" autocomplete="organization"></div>
      <div class="efl"><label for="og-c">Category</label><select id="og-c">${['Event organiser','Venue','Artist','DJ','Brand'].map(c=>`<option ${c===d.category?'selected':''}>${c}</option>`).join('')}</select></div>
      <div class="efl"><label for="og-b">Bio</label><textarea id="og-b" maxlength="150" placeholder="What you run, where and when">${esc(d.bio)}</textarea></div>
      <label class="row" style="gap:10px;margin-top:14px;font-size:14px;line-height:1.4;align-items:flex-start"><input id="og-ok" type="checkbox" style="width:20px;height:20px;flex:none;margin-top:1px;accent-color:#000"><span>I'm authorised to run this organisation's account.</span></label>
    </div>`}));
    pg.w.dataset.org='1';
  }
  A.orgsave=async()=>{
    const w=document.querySelector('.ppage[data-org]');if(!w||busy)return;const v=id=>(w.querySelector('#'+id)||{}).value||'';
    const name=RDLSec.clean(v('og-n'),60),bio=RDLSec.clean(v('og-b'),150,true);
    if(name.length<2)return fail('Add the organisation name.');
    if(!w.querySelector('#og-ok').checked)return fail('Confirm that you can run this account.');
    const sb=RDLSec.spam(bio);if(sb)return fail('Bio: '+sb);
    busy=true;const r=await social('/organiser',{name,category:v('og-c'),bio,agree:true});busy=false;if(!r)return;
    S.org=r.organiser;closePage(true);rerender();ok('Sent. We will let you know.');
  };

  /* ---------- sheets ---------- */
  const _sh=sheetHTML;
  sheetHTML=function(){
    const t=S.sheet&&S.sheet.type;
    if(t==='acct'){
      const me=S.prof,o=S.org,u=RDLAuth.user()||{},row=(on,to,av,b,s)=>`<button class="acrow ${on?'on':''}" data-a="acctuse" data-v="${to}" aria-pressed="${on}">${av}<span style="flex:1;min-width:0;text-align:left"><b>${b}</b><span class="mute">${s}</span></span>${on?svg('check','style="width:20px;height:20px;flex:none"'):''}</button>`;
      return `${row(!S.as,'me',S.as?pAv(G.a,u.name||'Me',44):avatar(44,false),esc(S.as?u.name||'Your account':me.handle),(S.as?'':esc(me.name)+' · ')+'Personal')}
      ${S.team?row(S.as,'rnb',pAv(G.b,OFFICIAL.name,44),esc(OFFICIAL.name)+tick(OFFICIAL.name),'Post, reply and share stories as R&amp;B'):''}
      ${o?`<div class="acrow"><span class="orgav"><img src="logo.png" alt=""></span><span style="flex:1;min-width:0;text-align:left"><b>${esc(o.name)}</b><span class="mute">${esc(o.category)} · ${o.status==='yes'?'Approved':WORDS[o.status]}</span></span></div>`:''}
      ${!S.as&&(!o||o.status==='no')?`<button class="btn" data-a="orgnew" style="margin-top:12px">${svg('plus','data-tg style="width:17px;height:17px;flex:none"')}${o?'Ask again':'Ask for an organiser account'}</button><p class="mute" style="font-size:12px;text-align:center;margin:8px 0 0">For venues, DJs and promoters</p>`:''}`;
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

  /* ---------- business side: chips on the profile, and the Business Hub ---------- */
  const hasBiz=()=>S.as||approved();
  window.bizChips=on=>!RDLAuth.token()||!(S.team||hasBiz()||S.prefs.who&&S.prefs.who!=='fan')?'':`<div class="htags rise" style="--i:1"><button class="${on==='me'?'on':''}" data-a="bizme">${svg(S.as?'check':'user')}${esc(S.as?OFFICIAL.name:'Me')}</button>${hasBiz()?`<button class="${on==='biz'?'on':''}" data-a="biz">${svg('grid')}Business Hub</button>`:S.org?`<button data-a="switchacct">${svg('store')}${esc(S.org.name)}</button>`:`<button data-a="orgnew">${svg('store')}Open a business account</button>`}${S.team?`<button data-a="switchacct">${svg('refresh')}Switch account</button>`:''}</div>`;
  const stat=(n,l)=>`<div class="tile"><span>${l}</span><b>${fmtN(n)}</b></div>`;
  function hubPage(){
    const t=S.hubt||'over',l=S.orgItems,live=k=>l.filter(i=>i.kind===k&&i.status==='live').length,sold=l.reduce((n,i)=>n+i.sold,0),wait=l.filter(i=>i.status==='waiting').length;
    const mine=S.posts.concat(S.mreels).filter(p=>(p.u==='You'||S.as&&isOfficial(p.u))&&!p.ad),sum=f=>mine.reduce((n,p)=>n+f(p.id),0);
    const items=k=>{const x=l.filter(i=>!k||i.kind===k);return x.length?x.map(i=>`<button class="hc" data-a="orgitem" data-v="${i.id}"><span class="orgth">${bg(G.a,i.photo?'m:'+/\d+/.exec(i.photo)[0]:'',200)}</span><span style="flex:1;min-width:0"><b>${esc(i.title)}</b><small>${WORDS[i.status]}${i.kind==='event'&&i.status==='live'?' · '+i.sold+' sold':''}</small></span>${svg('arrow')}</button>`).join(''):`<div class="empty">Nothing here yet.</div>`};
    const acts=S.as?[['compose','Post now'],['newstory','Add a story']]:[['orgevent','New event'],['orgmerch','New merch']];
    const card=`<div class="hubc"><span>${S.as?'Followers':'Tickets sold'}</span><strong>${fmtN(S.as?(S.who?S.who.followers:0):sold)}</strong><div class="two"><div><span>${S.as?'Likes':'Events live'}</span><b>${fmtN(S.as?sum(nLikes):live('event'))}</b></div><div><span>${S.as?'Comments':'Merch live'}</span><b>${fmtN(S.as?sum(nCmts):live('merch'))}</b></div></div><div class="row" style="gap:8px">${acts.map(([a,x])=>`<button class="btn inv" data-a="${a}">${x}</button>`).join('')}</div></div>`;
    const tabs=S.as?[]:[['over','Overview'],['event','Events'],['merch','Merch']];
    const body=S.as?`${secHead('heart','Your posts')}<div class="tiles">${stat(mine.length,'Posts')}${stat(S.alerts.length,'New activity')}</div>${secHead('store','Tickets, merch and sales')}<button class="hc" data-a="bizcrm"><span class="hci">${svg('grid')}</span><span style="flex:1"><b>Open the CRM</b><small>Events, prices, orders and money</small></span>${svg('arrow')}</button>`
      :t==='over'?`${secHead('bolt','Needs you today')}${wait?`<div class="hc"><span class="hci">${svg('clk')}</span><span><b>${wait} waiting for our team</b><small>We check each one before it goes live</small></span></div>`:'<div class="hc"><span>Nothing is waiting for you.</span></div>'}${secHead('store','Everything you sent')}${items('')}`:items(t);
    return{title:'Business Hub',html:`<div class="pgp">${bizChips('biz')}${tabs.length?`<div class="htags">${tabs.map(([v,x])=>`<button class="${t===v?'on':''}" data-a="hubt" data-v="${v}">${x}</button>`).join('')}</div>`:''}${t==='over'||S.as?card:''}${body}</div>`};
  }
  Object.assign(A,{
    biz:()=>{if(pages.some(p=>p.key==='biz'))return;S.hubt='over';const pg=openPage('biz',hubPage);pg.w.dataset.live='biz';loadOrg().then(()=>repage('biz'))},
    bizme:()=>{if(pages.some(p=>p.key==='biz'))closePage(true)},hubt:v=>{S.hubt=v},bizcrm:()=>openSiteWindow(SITE_ORIGIN+'/admin')
  });

  /* ---------- new event, new merch ---------- */
  const _crR=crRender;
  crRender=function(){
    if(!cr||(cr.mode!=='event'&&cr.mode!=='merch'))return _crR.apply(this,arguments);
    if(!approved()){cr.mode='post';return _crR.apply(this,arguments)}
    const f=cr.f||(cr.f={title:'',starts_at:'',venue:'',city:'',about:'',tiers:[{name:'General',price:'',qty:'100'}],price:'',category:'clothing',sizes:'',file:null,img:''});
    const ev=cr.mode==='event',fld=(id,l,inner)=>`<div class="efl"><label for="${id}">${l}</label>${inner}</div>`;
    const photo=`<label class="orgimg" aria-label="Add a photo">${f.img?`<img src="${f.img}" alt="">`:`<span class="crico">${svg('img','style="width:28px;height:28px"')}</span><b>${ev?'Add the flyer':'Add a product photo'}</b><span>JPG, PNG, WebP or HEIC</span>`}<input id="of-img" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" hidden></label>`;
    const body=ev?`${photo}
      ${fld('of-title','Event name',`<input id="of-title" maxlength="120" value="${esc(f.title)}">`)}
      ${fld('of-starts_at','Date and start time (Zimbabwe time)',`<input id="of-starts_at" type="datetime-local" value="${esc(f.starts_at)}">`)}
      ${fld('of-venue','Venue',`<input id="of-venue" maxlength="80" value="${esc(f.venue)}">`)}
      ${fld('of-city','City',`<input id="of-city" maxlength="40" value="${esc(f.city)}" placeholder="Harare">`)}
      ${fld('of-about','About',`<textarea id="of-about" maxlength="1000" placeholder="Line-up, dress code, what to expect">${esc(f.about)}</textarea>`)}
      <div class="row between" style="margin:18px 0 6px"><b class="hico" style="font-size:16px">${hIc('ticket')}Tickets</b><button class="crpill" data-a="oftier">${svg('plus','style="width:14px;height:14px"')}Add ticket</button></div>
      ${f.tiers.map((t,i)=>`<div class="oftier"><input id="of-tn-${i}" maxlength="40" value="${esc(t.name)}" placeholder="Name" aria-label="Ticket name"><input id="of-tp-${i}" inputmode="decimal" value="${esc(t.price)}" placeholder="Price $" aria-label="Price in dollars"><input id="of-tq-${i}" inputmode="numeric" value="${esc(t.qty)}" placeholder="How many" aria-label="Number of tickets">${f.tiers.length>1?`<button data-a="oftierx" data-v="${i}" aria-label="Remove ticket">${svg('x','style="width:16px;height:16px"')}</button>`:''}</div>`).join('')}`
    :`${photo}
      ${fld('of-title','Product name',`<input id="of-title" maxlength="80" value="${esc(f.title)}">`)}
      <div class="row" style="gap:10px">${fld('of-price','Price ($)',`<input id="of-price" inputmode="decimal" value="${esc(f.price)}">`)}${fld('of-category','Category',`<select id="of-category">${[['clothing','Clothing'],['headwear','Caps and hats'],['accessories','Accessories'],['drinkware','Cups and bottles']].map(([v,n])=>`<option value="${v}" ${v===f.category?'selected':''}>${n}</option>`).join('')}</select>`)}</div>
      ${fld('of-sizes','Sizes, if it has any',`<input id="of-sizes" maxlength="120" value="${esc(f.sizes)}" placeholder="S, M, L, XL">`)}
      ${fld('of-about','Description',`<textarea id="of-about" maxlength="1000">${esc(f.about)}</textarea>`)}`;
    cr.w.className='create';
    cr.w.innerHTML=`${crBar(`<button class="crb" data-a="crclose" aria-label="Close">${svg('x','style="width:26px;height:26px"')}</button>`,ev?'New event':'New merch',`<button class="crb crnext" data-a="ofsend">Send</button>`)}
      <div class="crbody ofbody">${body}<p class="mute" style="font-size:13px;margin:16px 2px 0">Our team checks this before it goes live.</p></div>`;
  };
  const keep=()=>{if(!cr||!cr.f)return;const f=cr.f,g=id=>{const x=cr.w.querySelector('#'+id);return x?x.value:undefined};
    ['title','starts_at','venue','city','about','price','category','sizes'].forEach(k=>{const v=g('of-'+k);if(v!==undefined)f[k]=v});
    f.tiers.forEach((t,i)=>{const n=g('of-tn-'+i);if(n!==undefined){t.name=n;t.price=g('of-tp-'+i);t.qty=g('of-tq-'+i)}})};
  document.addEventListener('input',e=>{if(cr&&e.target.id&&e.target.id.startsWith('of-'))keep()},true);
  document.addEventListener('change',e=>{
    if(!cr||e.target.id!=='of-img')return;const file=e.target.files[0];e.target.value='';if(!file)return;
    const bad=RDLSec.checkFile(file,'image');if(bad)return fail(bad);
    keep();if(cr.f.img)URL.revokeObjectURL(cr.f.img);cr.f.file=file;cr.f.img=URL.createObjectURL(file);crRender();
  });
  Object.assign(A,{
    oftier:()=>{keep();if(cr.f.tiers.length>=6)return fail('Up to 6 ticket types per event.');cr.f.tiers.push({name:'',price:'',qty:''});crRender()},
    oftierx:v=>{keep();cr.f.tiers.splice(+v,1);crRender()},
    ofsend:async()=>{
      if(busy)return;keep();const f=cr.f,kind=cr.mode,b=cr.w.querySelector('.crnext');
      if(!f.file)return fail('Add a photo.');
      busy=true;b.textContent='Sending...';
      try{
        const d=new FormData(),put=(k,v)=>d.append(k,v);
        put('photo',await photoFor(f.file,'',1600),'photo.jpg');put('photo_thumb',await photoFor(f.file,'',480),'thumb.jpg');
        put('kind',kind);['title','starts_at','venue','city','about','price','category','sizes'].forEach(k=>put(k,f[k]));put('tiers',JSON.stringify(f.tiers));
        const r=await social('/organiser/items',d);
        if(r){S.orgItems.unshift(r.item);URL.revokeObjectURL(f.img);closeCreate();S.screen==='profile'?rerender():tab('profile');ok('Sent. We will let you know.')}
      }catch(e){fail('That photo could not be read. Try a JPG or PNG.')}
      busy=false;if(cr&&b)b.textContent='Send';
    }
  });
  if(S.screen)rerender();
})();
