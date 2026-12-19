/* Organiser accounts and ticket cancellation.
   An organiser account (for example RnB Dancehall Lovers itself) posts like a normal user and can also
   publish events with ticket tiers and merch, straight from the + button. No code changes needed.
   NOTE: roles live on this device until the backend exists. On the server, organiser accounts must be
   verified by staff and every publish must be checked against that role. */
(function(){
  'use strict';
  const CITY={Bulawayo:['ZW',-20.150,28.585],Harare:['ZW',-17.829,31.052],Johannesburg:['ZA',-26.204,28.047],London:['GB',51.507,-0.128]};
  const GR=[G.a,G.b,G.c,G.d];
  S.acct=load('rdl_acct','me');S.org=load('rdl_org',null);
  if(S.acct==='org'&&S.org){S.profMe=S.prof;S.prof=Object.assign({photo:'logo.png'},S.org)}else{S.acct='me';S.profMe=S.prof}
  window.otherAcct=()=>S.acct==='org'?S.profMe:(S.org||S.prof);

  /* ---------- saved organiser content ---------- */
  const OE='rdl_orgev',OM='rdl_orgmerch';
  load(OE,[]).forEach(e=>{if(!EVENTS.some(x=>x.id===e.id))EVENTS.push(e)});
  load(OM,[]).slice().reverse().forEach(p=>{if(!PRODUCTS.some(x=>x.sku===p.sku))PRODUCTS.unshift(p)});
  const saveEv=()=>store(OE,EVENTS.filter(e=>e.mine));
  const saveMerch=()=>store(OM,PRODUCTS.filter(p=>p.mine));

  async function toData(file,max){
    try{
      const bmp=await createImageBitmap(file,{imageOrientation:'from-image'}),s=Math.min(1,(max||900)/Math.max(bmp.width,bmp.height));
      const c=document.createElement('canvas');c.width=Math.round(bmp.width*s);c.height=Math.round(bmp.height*s);
      c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.8);
    }catch(e){return ''}
  }

  /* ---------- switching accounts ---------- */
  function useAcct(v){
    if(v===S.acct)return;
    if(v==='org'){if(!S.org)return;S.profMe=S.prof;S.prof=Object.assign({photo:'logo.png'},S.org)}
    else{S.org=Object.assign({},S.prof);store('rdl_org',S.org);S.prof=S.profMe||load('rdl_prof',S.prof)}
    S.acct=v;store('rdl_acct',v);closeAllPages();rerender();updateNav();
    ok(v==='org'?'Posting as '+S.org.name:'Back to your personal account');
  }
  // keep each account's profile in its own slot when it is edited
  ['pdone','saveprof'].forEach(k=>{const f=A[k];if(!f)return;A[k]=function(){const r=f.apply(this,arguments);if(S.acct==='org'){S.org=Object.assign({},S.prof);store('rdl_org',S.org);if(S.profMe)store('rdl_prof',S.profMe)}return r}});

  Object.assign(A,{
    switchacct:()=>openSheet('acct'),
    acctgo:v=>{closeSheet();setTimeout(()=>useAcct(v),220)},
    orgnew:()=>{closeSheet();setTimeout(openOrgForm,240)},
    orgevent:()=>{openCreate('event')},
    orgmerch:()=>{openCreate('merch')},
    tcancel:async v=>{
      const t=S.tix.find(x=>x.id===v);if(!t||t.cancelled)return;
      const e=EVENTS.find(x=>x.id===t.ev),tr=e&&(e.tiers.find(x=>x.id===t.tier)||e.tiers[0]);
      if(RDLQR.isUsed(t.id))return fail('This ticket was already scanned at the door.');
      const hrs=e?(new Date(e.iso)-Date.now())/36e5:99;
      if(hrs<24&&hrs>-12)return fail('Tickets can\'t be cancelled in the 24 hours before the event.');
      const paid=tr&&tr.price>0;
      const y=await confirmDlg({title:'Cancel this ticket?',body:(paid?'You\'ll get '+money(e.cc,tr.price)+' back to your original payment method within 5 to 10 working days.':'Your free spot will go to someone else.')+' The QR code stops working straight away.',ok:'Cancel ticket',cancel:'Keep ticket',danger:true});
      if(!y)return;
      t.cancelled=Date.now();if(tr)tr.left++;store('rdl_tix2',S.tix.slice(0,60));if(e&&e.mine)saveEv();
      rerender();updateNav();ok('Ticket cancelled');
      notify('ticket',paid?'Refund of '+money(e.cc,tr.price)+' started for '+e.name+'. Test mode, no money moves yet.':'Your spot at '+(e?e.name:'the event')+' was released.',{banner:false});
    },
    orgdelev:async v=>{
      const e=EVENTS.find(x=>x.id===+v);if(!e||!e.mine)return;
      const sold=S.tix.filter(t=>t.ev===e.id&&!t.cancelled).length;
      const y=await confirmDlg({title:'Cancel '+e.name+'?',body:'The event is removed from the app'+(sold?', and '+sold+' ticket'+(sold>1?'s are':' is')+' cancelled and refunded':'')+'. This can\'t be undone.',ok:'Cancel event',cancel:'Keep event',danger:true});
      if(!y)return;
      S.tix.forEach(t=>{if(t.ev===e.id&&!t.cancelled)t.cancelled=Date.now()});store('rdl_tix2',S.tix.slice(0,60));
      EVENTS.splice(EVENTS.indexOf(e),1);saveEv();closeSheet();if(S.screen==='event')tab('home');else rerender();updateNav();ok('Event cancelled');
    },
    orgdelmerch:async v=>{
      const p=PRODUCTS[+v];if(!p||!p.mine)return;
      const y=await confirmDlg({title:'Remove '+p.n+'?',body:'It disappears from the shop for everyone.',ok:'Remove',danger:true});if(!y)return;
      PRODUCTS.splice(+v,1);S.cart=S.cart.filter(i=>i.n!==p.n);saveMerch();closeSheet();rerender();updateNav();ok('Listing removed');
    }
  });

  /* ---------- create an organiser account ---------- */
  function openOrgForm(){
    const d={name:'RnB Dancehall Lovers',handle:'rnbdancehalllovers',cat:'Event organiser',bio:'',ok:false};
    const pg=openPage('orgnew',()=>({title:'Organiser account',right:`<button class="crb crnext" data-a="orgsave">Create</button>`,html:`<div style="padding:8px 20px 120px">
      <div style="text-align:center;margin:6px 0 18px"><span class="orgav big"><img src="logo.png" alt=""></span><p class="mute" style="font-size:14px;line-height:1.45;margin:12px 10px 0">An organiser account posts like everyone else, and can also publish events, ticket tiers and merch from the + button.</p></div>
      <div class="efl"><label for="og-n">Organisation name</label><input id="og-n" maxlength="40" value="${esc(d.name)}" autocomplete="organization"></div>
      <div class="efl"><label for="og-h">Username</label><input id="og-h" maxlength="30" value="${esc(d.handle)}" autocapitalize="off" autocomplete="off"></div>
      <div class="efl"><label for="og-c">Category</label><select id="og-c">${['Event organiser','Venue','Artist','DJ','Brand'].map(c=>`<option ${c===d.cat?'selected':''}>${c}</option>`).join('')}</select></div>
      <div class="efl"><label for="og-b">Bio</label><textarea id="og-b" maxlength="150" placeholder="What you run, where and when"></textarea></div>
      <label class="row" style="gap:10px;margin-top:14px;font-size:14px;line-height:1.4;align-items:flex-start"><input id="og-ok" type="checkbox" style="width:20px;height:20px;flex:none;margin-top:1px;accent-color:#c11fd6"><span>I'm authorised to run this organisation's account. Our team checks every organiser before they get a verified badge.</span></label>
    </div>`}));
    pg.w.dataset.org='1';
  }
  A.orgsave=()=>{
    const w=document.querySelector('.ppage[data-org]');if(!w)return;const v=id=>(w.querySelector('#'+id)||{}).value||'';
    const name=RDLSec.clean(v('og-n'),40),handle=RDLSec.handle(v('og-h')),bio=RDLSec.clean(v('og-b'),150,true);
    if(name.length<2)return fail('Add the organisation name.');
    if(handle.length<3)return fail('Usernames need at least 3 letters or numbers.');
    if(handle===(S.profMe||S.prof).handle)return fail('Pick a username that isn\'t your personal one.');
    if(!w.querySelector('#og-ok').checked)return fail('Confirm that you can run this account.');
    const sb=RDLSec.spam(bio);if(sb)return fail('Bio: '+sb);
    S.org={name,handle,cat:v('og-c'),bio,link:'',photo:'logo.png',pending:true,created:Date.now()};store('rdl_org',S.org);
    closePage(true);setTimeout(()=>useAcct('org'),300);
  };

  /* ---------- account sheet, organiser tools on sheets ---------- */
  const _sh=sheetHTML;
  sheetHTML=function(){
    const s=S.sheet,t=s&&s.type;
    if(t==='acct'){
      const me=S.acct==='me'?S.prof:S.profMe,org=S.acct==='org'?S.prof:S.org;
      const row=(v,av,h,sub)=>`<button class="acrow ${S.acct===v?'on':''}" data-a="acctgo" data-v="${v}">${av}<span style="flex:1;min-width:0;text-align:left"><b>${esc(h)}</b><span class="mute">${esc(sub)}</span></span>${S.acct===v?`<i class="acck">${svg('check','style="width:16px;height:16px;stroke-width:3"')}</i>`:''}</button>`;
      return `<h2 class="sh-title">Accounts</h2>${row('me',avatarFor(me),me.handle,me.name+' · Personal')}${org?row('org','<span class="orgav"><img src="logo.png" alt=""></span>',org.handle,org.name+' · '+(org.cat||'Organiser')+(org.pending?' · verification pending':'')):''}
      ${org?'':`<button class="btn" data-a="orgnew" style="margin-top:12px">${svg('plus','data-tg style="width:17px;height:17px;flex:none"')}Create organiser account</button><p class="mute" style="font-size:12px;text-align:center;margin:8px 0 0">For RnB Dancehall Lovers, venues, DJs and promoters</p>`}`;
    }
    let h=_sh.apply(this,arguments);
    if(t==='evinfo'){const e=EVENTS.find(x=>x.id===s.id);if(e&&e.mine&&S.acct==='org')h+=`<button class="orgdel" data-a="orgdelev" data-v="${e.id}">${svg('x','style="width:16px;height:16px"')}Cancel this event</button>`}
    if(t==='product'){const p=PRODUCTS[S.prod];if(p&&p.mine&&S.acct==='org')h+=`<button class="orgdel" data-a="orgdelmerch" data-v="${S.prod}">${svg('x','style="width:16px;height:16px"')}Remove this listing</button>`}
    return h;
  };
  function avatarFor(P){return P.photo?`<span class="pa" style="width:44px;height:44px;overflow:hidden"><img src="${esc(P.photo)}" alt="" style="width:100%;height:100%;object-fit:cover"></span>`:`<span class="pa" style="width:44px;height:44px;overflow:hidden;background:#0A0A0F"><img src="logo.png" alt="" style="width:100%;height:100%;object-fit:cover"></span>`}

  /* ---------- organiser dashboard on the profile ---------- */
  const _pr=SCREENS.profile;
  SCREENS.profile=function(){
    let h=_pr.apply(this,arguments);
    if(S.acct!=='org')return h;
    const evs=EVENTS.filter(e=>e.mine),mer=PRODUCTS.filter(p=>p.mine),sold=S.tix.filter(t=>!t.cancelled&&evs.some(e=>e.id===t.ev)).length;
    const dash=`<div class="orgdash rise" style="--i:3"><div class="row between"><b>${svg('sparkle','style="width:16px;height:16px;color:#c11fd6"')}Organiser tools</b>${S.org&&S.org.pending||S.prof.pending?'<span class="badge" style="background:#fff4c2;height:24px;font-size:11px">Verification pending</span>':''}</div>
      <div class="orgstats"><div><b>${evs.length}</b><span>Events</span></div><div><b>${sold}</b><span>Tickets sold</span></div><div><b>${mer.length}</b><span>Merch</span></div></div>
      <div class="row" style="gap:8px"><button class="btn" data-a="orgevent" style="flex:1;height:46px;background:#ff5c7e;color:#0A0A0F">${svg('ticket','data-tg style="width:17px;height:17px;flex:none"')}New event</button><button class="btn" data-a="orgmerch" style="flex:1;height:46px;background:#5fe3c0;color:#0A0A0F">${svg('bag','data-tg style="width:17px;height:17px;flex:none"')}New merch</button></div>
      ${evs.length?`<div class="orglist">${evs.map(e=>`<button class="orgli" data-a="evinfo" data-v="${e.id}"><span class="orgth">${bg(e.g,e.img,200)}</span><span style="flex:1;min-width:0;text-align:left"><b>${esc(e.name)}</b><span class="mute">${fmtDate(e.iso)} · ${esc(e.venue)}</span></span><em>${S.tix.filter(t=>t.ev===e.id&&!t.cancelled).length} sold</em></button>`).join('')}</div>`:''}</div>`;
    return h.replace('<div class="hs rise" style="--i:3;margin-top:16px;gap:16px',dash+'<div class="hs rise" style="--i:3;margin-top:16px;gap:16px');
  };

  /* ---------- create flow: Event and Merch ---------- */
  const _crR=crRender;
  crRender=function(){
    if(!cr||(cr.mode!=='event'&&cr.mode!=='merch'))return _crR.apply(this,arguments);
    if(S.acct!=='org'){cr.mode='post';return _crR.apply(this,arguments)}
    const f=cr.f||(cr.f={name:'',iso:'',venue:'',city:'Bulawayo',genre:'both',about:'',tiers:[{n:'Event ticket',p:'10',q:'100'}],price:'',k:'tees',t:'New',colors:['Black'],desc:'',mat:'',fit:'',care:'',img:''});
    const ev=cr.mode==='event',mark=(cond)=>cond?'selected':'';
    const photo=`<label class="orgimg" aria-label="Add a cover photo">${f.img?`<img src="${f.img}" alt="">`:`<span class="crico">${svg('img','style="width:28px;height:28px"')}</span><b>${ev?'Add a cover photo':'Add a product photo'}</b><span>JPG, PNG, WebP or HEIC</span>`}<input id="of-img" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" hidden></label>`;
    const fld=(id,l,inner)=>`<div class="efl"><label for="${id}">${l}</label>${inner}</div>`;
    const body=ev?`${photo}
      ${fld('of-name','Event name',`<input id="of-name" maxlength="60" value="${esc(f.name)}" placeholder="Velvet Riddim Nights">`)}
      ${fld('of-iso','Date and start time',`<input id="of-iso" type="datetime-local" value="${esc(f.iso)}">`)}
      ${fld('of-venue','Venue',`<input id="of-venue" maxlength="60" value="${esc(f.venue)}" placeholder="Skyline Rooftop">`)}
      ${fld('of-city','City',`<select id="of-city">${Object.keys(CITY).map(c=>`<option ${mark(c===f.city)}>${c}</option>`).join('')}</select>`)}
      ${fld('of-genre','Sound',`<select id="of-genre"><option value="both" ${mark(f.genre==='both')}>R&amp;B and dancehall</option><option value="rnb" ${mark(f.genre==='rnb')}>R&amp;B</option><option value="dancehall" ${mark(f.genre==='dancehall')}>Dancehall</option></select>`)}
      ${fld('of-about','About',`<textarea id="of-about" maxlength="300" placeholder="Line-up, dress code, what to expect">${esc(f.about)}</textarea>`)}
      <div class="row between" style="margin:18px 0 6px"><b class="hico" style="font-size:16px">${hIc('ticket','#ff5c7e')}Ticket tiers</b><button class="crpill" data-a="oftier">${svg('plus','style="width:14px;height:14px"')}Add tier</button></div>
      ${f.tiers.map((t,i)=>`<div class="oftier"><input id="of-tn-${i}" maxlength="30" value="${esc(t.n)}" placeholder="Tier name" aria-label="Tier name"><input id="of-tp-${i}" inputmode="decimal" value="${esc(t.p)}" placeholder="Price $" aria-label="Price in dollars"><input id="of-tq-${i}" inputmode="numeric" value="${esc(t.q)}" placeholder="Qty" aria-label="Number of tickets">${f.tiers.length>1?`<button data-a="oftierx" data-v="${i}" aria-label="Remove tier">${svg('x','style="width:16px;height:16px"')}</button>`:''}</div>`).join('')}
      <p class="mute" style="font-size:12px;margin:6px 2px 0">Price 0 makes a free RSVP tier. Names with Early, VIP or Table get their own filters.</p>`
    :`${photo}
      ${fld('of-name','Product name',`<input id="of-name" maxlength="40" value="${esc(f.name)}" placeholder="Velvet Tee">`)}
      <div class="row" style="gap:10px">${fld('of-price','Price ($)',`<input id="of-price" inputmode="decimal" value="${esc(f.price)}" placeholder="18">`)}${fld('of-k','Category',`<select id="of-k"><option value="tees" ${mark(f.k==='tees')}>Tee</option><option value="hoodies" ${mark(f.k==='hoodies')}>Hoodie</option><option value="caps" ${mark(f.k==='caps')}>Cap</option></select>`)}</div>
      ${fld('of-t','Label',`<select id="of-t">${['New','Hot','Drop 01','Tour','Limited'].map(x=>`<option ${mark(x===f.t)}>${x}</option>`).join('')}</select>`)}
      <div class="efl"><label>Colours</label><div class="row" style="gap:8px;flex-wrap:wrap;margin-top:6px">${COLS.map(([n,c])=>`<button class="ofcol ${f.colors.includes(n)?'on':''}" data-a="ofcol" data-v="${n}" aria-pressed="${f.colors.includes(n)}"><i style="background:${c}"></i>${n}</button>`).join('')}</div></div>
      ${fld('of-desc','Description',`<textarea id="of-desc" maxlength="300" placeholder="What makes it special">${esc(f.desc)}</textarea>`)}
      ${fld('of-mat','Material',`<input id="of-mat" maxlength="80" value="${esc(f.mat)}" placeholder="100% cotton, 220 gsm">`)}
      ${fld('of-fit','Fit',`<input id="of-fit" maxlength="80" value="${esc(f.fit)}" placeholder="Relaxed unisex fit">`)}
      ${fld('of-care','Care',`<input id="of-care" maxlength="80" value="${esc(f.care)}" placeholder="Machine wash cold">`)}`;
    const modes=[['post','Post','grid'],['story','Story','plus'],['reel','Reel','film'],['event','Event','ticket'],['merch','Merch','bag']];
    cr.w.className='create';
    cr.w.innerHTML=`${crBar(`<button class="crb" data-a="crclose" aria-label="Close">${svg('x','style="width:26px;height:26px"')}</button>`,ev?'New event':'New merch',`<button class="crb crnext" data-a="ofpublish">Publish</button>`)}
      <div class="crbody ofbody">${body}</div>
      <div class="crmode" role="tablist">${modes.map(([m,l,ic])=>`<button class="m-${m} ${cr.mode===m?'on':''}" data-a="crmode" data-v="${m}" role="tab" aria-selected="${cr.mode===m}">${svg(ic,'style="width:16px;height:16px"')}${l}</button>`).join('')}</div>`;
  };
  const COLS=[['Black','#0A0A0F'],['White','#f4f4f4'],['Pink','#ff5c7e'],['Lime','#aaff5f'],['Sky','#4fa8ff'],['Violet','#5b266c'],['Cream','#efece6'],['Mint','#5fe3c0']];
  const keep=()=>{if(!cr||!cr.f)return;const f=cr.f,w=cr.w,g=id=>{const el=w.querySelector('#'+id);return el?el.value:undefined};
    ['name','iso','venue','city','genre','about','price','k','t','desc','mat','fit','care'].forEach(k=>{const v=g('of-'+k);if(v!==undefined)f[k]=v});
    f.tiers.forEach((t,i)=>{const n=g('of-tn-'+i),p=g('of-tp-'+i),q=g('of-tq-'+i);if(n!==undefined){t.n=n;t.p=p;t.q=q}})};
  document.addEventListener('input',e=>{if(cr&&e.target.id&&e.target.id.startsWith('of-'))keep()},true);
  document.addEventListener('change',async e=>{
    if(!cr||e.target.id!=='of-img')return;const file=e.target.files[0];e.target.value='';if(!file)return;
    const bad=RDLSec.checkFile(file,'image');if(bad)return fail(bad);
    keep();cr.f.img=await toData(file,1000);if(!cr.f.img)fail('That photo could not be read. Try a JPG or PNG.');crRender();
  });
  Object.assign(A,{
    oftier:()=>{keep();if(cr.f.tiers.length>=6)return fail('Up to 6 tiers per event.');cr.f.tiers.push({n:'',p:'',q:''});crRender()},
    oftierx:v=>{keep();cr.f.tiers.splice(+v,1);crRender()},
    ofcol:v=>{keep();const c=cr.f.colors,i=c.indexOf(v);if(i<0){if(c.length>=6)return;c.push(v)}else if(c.length>1)c.splice(i,1);crRender()},
    ofpublish:()=>{
      if(S.acct!=='org')return fail('Switch to your organiser account to publish.');
      keep();const f=cr.f,c=s=>RDLSec.clean(s||'',80);
      if(!RDLSec.limit('orgpub',10,600000))return fail('You have published a lot in a short time. Try again in a few minutes.');
      if(cr.mode==='event'){
        const name=RDLSec.clean(f.name,60),venue=c(f.venue),about=RDLSec.clean(f.about,300,true),when=new Date(f.iso);
        if(name.length<3)return fail('Give the event a name.');
        if(!f.iso||isNaN(when)||when<Date.now()+36e5)return fail('Pick a start time at least an hour from now.');
        if(venue.length<2)return fail('Add the venue.');
        const sp=RDLSec.spam(name+' '+about,{links:1});if(sp)return fail(sp);
        const tiers=[];for(const [i,t] of f.tiers.entries()){const n=RDLSec.clean(t.n,30),p=Math.round(parseFloat(t.p)*100)/100,q=parseInt(t.q,10);
          if(n.length<2)return fail('Name every ticket tier.');if(!(p>=0&&p<=5000))return fail('Tier prices must be between $0 and $5,000.');if(!(q>=1&&q<=20000))return fail('Each tier needs 1 to 20,000 tickets.');
          const l=n.toLowerCase(),type=/early/.test(l)?'early':/table/.test(l)?'table':/vip/.test(l)?'vip':'ga';
          tiers.push(T('t'+i,type,n,p,q,type==='table'?'Reserved table':type==='vip'?'VIP access':'General entry'))}
        const [cc,lat,lng]=CITY[f.city]||CITY.Bulawayo,id=Date.now();
        const e={id,name,iso:f.iso.slice(0,16),city:f.city,cc,venue,lat:lat+(Math.random()-.5)*.02,lng:lng+(Math.random()-.5)*.02,genre:f.genre,g:GR[id%4],going:0,tiers,img:f.img||'',about:about||'',mine:true,org:S.prof.handle};
        EVENTS.push(e);saveEv();
        S.posts.unshift({id:'u'+id,u:'You',acct:'org',ts:Date.now(),loc:venue+', '+f.city,g:e.g,cap:'New event: '+name+'. '+fmtDate(e.iso)+', '+fmtTime(e.iso)+' at '+venue+'. Tickets are live.',likes:0,img:f.img||'',media:f.img||'',mtype:'image',ev:id,cta:'Get tickets',ad:true});
        closeCreate();ok('Event published');notify('ticket',name+' is live with '+tiers.length+' ticket tier'+(tiers.length>1?'s':'')+'.',{banner:false});
        setTimeout(()=>{S.tview='buy';tab('tickets')},250);
      }else{
        const name=RDLSec.clean(f.name,40),price=Math.round(parseFloat(f.price)*100)/100;
        if(name.length<2)return fail('Give the product a name.');
        if(!(price>0&&price<=2000))return fail('Price must be between $0.01 and $2,000.');
        const sp=RDLSec.spam(name+' '+f.desc,{links:0});if(sp)return fail(sp);
        const g=GR[PRODUCTS.length%4],p={k:f.k,n:name,p:price,t:f.t,g,img:f.img||'',desc:RDLSec.clean(f.desc,300,true)||name+' from '+S.prof.name+'.',colors:COLS.filter(x=>f.colors.includes(x[0])),mat:c(f.mat)||'Details coming soon',fit:c(f.fit)||'Unisex fit',care:c(f.care)||'Machine wash cold',sku:'ORG-'+Date.now().toString(36).toUpperCase(),mine:true};
        PRODUCTS.unshift(p);saveMerch();
        closeCreate();ok('Merch published');setTimeout(()=>{S.cat='all';tab('shop')},250);
      }
    }
  });
  const _mode=A.crmode;
  A.crmode=v=>{if((v==='event'||v==='merch')&&S.acct!=='org')return;if(cr&&(cr.mode==='event'||cr.mode==='merch'))keep();if(v==='event'||v==='merch'){cr.mode=v;crRender();return}return _mode(v)};

  if(S.screen)rerender();
})();
