/* The business side, laid out like Mukoto's: Home, Map, Reels, Orders and Business Hub. For businesses the team
   invited, each an account of its own beside its owner's personal one, and for the R&B team. Every figure is a real order (organiser.js loads them). */
S.biz=load('rdl_biz',0)===1;S.bset=load('rdl_bset',{});S.btab='over';S.border='waiting';S.bper=7;S.bq='';S.bpf='all';
const inBiz=()=>S.biz&&!!RDLAuth.token()&&(S.as||!!S.org);
const bizName=()=>S.as?OFFICIAL.name:S.org?S.org.name:'';
const inUsd=c=>'$'+(c/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const chipB=(t,k)=>`<span class="stc ${k}">${t}</span>`;
const O_ST={waiting:['Not paid yet','warn'],paid:['Paid','ok'],cancelled:['Cancelled','bad']},I_ST={waiting:['Being checked','warn'],live:['Live','ok'],no:['Not approved','bad'],removed:['Off sale','bad']};
const METHOD={card:'Card',visa:'Card',mastercard:'Card',ecocash:'EcoCash',innbucks:'InnBucks',onemoney:'OneMoney',cash:'Cash',credit:'Account credit',manual:'Paid to the team',reserve:'Reserved'};
const methodOf=o=>METHOD[o.method]||(o.method?o.method[0].toUpperCase()+o.method.slice(1):'Other');
const unitsOf=l=>l.reduce((n,o)=>n+o.lines.reduce((m,x)=>m+x.qty,0),0),moneyOf=l=>l.reduce((n,o)=>n+o.total_cents,0);
const DAYMS=864e5,midnight=()=>new Date().setHours(0,0,0,0),onDay=(l,i)=>{const a=midnight()-i*DAYMS;return l.filter(o=>{const t=Date.parse(o.at);return t>=a&&t<a+DAYMS})};
const dayName=(i,o)=>i?new Date(midnight()-i*DAYMS+432e5).toLocaleDateString('en-GB',o||{weekday:'short',day:'numeric'}):'Today';
const soldOf=i=>S.orders.filter(o=>o.state==='paid').reduce((n,o)=>n+o.lines.reduce((m,x)=>m+(x.item===i.id?x.qty:0),0),0);
/* What this business has: what it sent in, or everything in the app for the R&B team. */
const bizItems=()=>S.as?EVENTS.map(e=>({id:'e'+e.id,kind:'event',title:e.name,photo:e.img,status:'live',sub:fmtDate(e.iso)+' · '+e.venue,price:offerPrice(e),a:'evinfo',v:e.id})).concat(PRODUCTS.map((p,i)=>({id:'p'+i,kind:'merch',title:p.n,photo:p.img,status:p.inStock?'live':'removed',sub:p.t,price:p.p?'$'+p.p:'No price yet',a:'prod',v:i})))
  :S.orgItems.map(i=>({id:i.id,kind:i.kind,title:i.title,photo:i.photo?'m:'+/\d+/.exec(i.photo)[0]:'',status:i.status,sub:i.kind==='event'?new Date(i.starts_at).toLocaleDateString('en-GB',{day:'numeric',month:'short'})+' · '+i.venue:'Merch',price:i.kind==='event'?'from '+inUsd(Math.min(...i.tiers.map(t=>t.price_cents))):inUsd(i.price_cents),sold:Math.max(i.sold||0,soldOf(i)),a:'orgitem',v:i.id}));
const bizTop=()=>topBar(roundBtn('pin','tab','Map','map')+bell()+meBtn());
const bizState=()=>!S.as&&S.org&&S.org.status==='waiting'?`<div class="hc"><span class="hci dk">${svg('clk')}</span><span><b>Our team is checking your business</b><small>You will get an email. After that you can post and send in events and merch. You can set up your profile now.</small></span></div>`:'';
/* A small line chart, drawn here so it needs no library. */
function lineChart(sets,h,labels,fmt=n=>n){
  const max=Math.max(1,...sets.flatMap(s=>s[1])),n=sets[0][1].length,x=i=>n<2?0:i/(n-1)*100,y=v=>(h-10)-(v/max)*(h-20);
  const every=Math.ceil(n/6);
  return `<div class="lch"><span>${fmt(max)}</span><svg viewBox="0 0 100 ${h}" preserveAspectRatio="none" style="height:${h}px" role="img" aria-label="${sets.map(s=>s[0]).join(', ')} by day">${[0,.5,1].map(f=>`<line x1="0" x2="100" y1="${y(max*f)}" y2="${y(max*f)}" stroke="#e5e5ea" vector-effect="non-scaling-stroke"/>`).join('')}${sets.map(([l,v,c],k)=>{const p=v.map((q,i)=>x(i)+' '+y(q)).join(' L');return `${k||sets.length>1?'':`<path d="M0 ${y(0)} L${p} L100 ${y(0)}Z" fill="${c}" opacity=".1"/>`}<path d="M${p}" fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`}).join('')}</svg>${labels?`<div class="lcl">${labels.map((l,i)=>i%every===0||n<8?`<i>${l}</i>`:'').join('')}</div>`:''}${sets.length>1?`<div class="lck">${sets.map(s=>`<i><s style="background:${s[2]}"></s>${esc(s[0])}</i>`).join('')}</div>`:''}</div>`;
}
const itemCard=i=>{const [t,k]=I_ST[i.status];return `<button class="bpr" data-a="${i.a}" data-v="${i.v}"><span class="bpt"><span class="orgth">${bg(G.a,i.photo,200)}</span>${chipB(t,k)}</span><b>${esc(i.title)}</b><small>${esc(i.sub)}</small><span class="row between"><span>Price</span><b>${esc(i.price)}</b></span>${i.sold==null?'':`<span class="row between"><span>Sold</span><b>${i.sold}</b></span>`}</button>`};
const orderRow=o=>{const [t,k]=O_ST[o.state];return `<div class="hc bor"><span class="ini">${esc(o.customer.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase())}</span><span style="flex:1;min-width:0"><b>${esc(o.customer)}</b><small>${o.lines.map(l=>esc(l.qty+' × '+l.name+(l.size?' ('+l.size+')':''))).join('<br>')}</small><small>${esc(o.ref.slice(-8))} · ${new Date(o.at).toLocaleDateString('en-GB',{day:'numeric',month:'short'})}, ${methodOf(o)}</small></span><span class="bom"><b>${inUsd(o.total_cents)}</b>${chipB(t,k)}</span></div>`};
const crmCard=t=>`<button class="hc" data-a="bizcrm"><span class="hci dk">${svg('card')}</span><span style="flex:1"><b>${t}</b><small>The R&amp;B team’s orders and money are kept in the CRM</small></span>${svg('arrow')}</button>`;
const nothing=(ic,t,s,a,l)=>`<div class="pempty"><div class="pcirc">${svg(ic,'style="width:26px;height:26px"')}</div><b>${t}</b><span>${s}</span>${a?`<button class="plink" data-a="${a}">${l}</button>`:''}</div>`;
const canSend=()=>S.as||!!S.org&&S.org.status==='yes';
/* DJs start with their music, everyone else with an event */
const isDj=()=>!!S.org&&/DJ|Artist/.test(S.org.category);

SCREENS.bhome=function(){
  const items=bizItems(),open=S.orders.filter(o=>o.state==='waiting').length,mine=S.posts.concat(S.mreels).some(p=>p.u==='You');
  const steps=S.as?[]:[['clk','Get approved',S.org.status==='yes'?'You are in':'Our team is on it',S.org.status==='yes','bhtab','more'],
    ...(isDj()?[]:[['ticket','Send in your first event','Flyer, date, venue and tickets',items.some(i=>i.kind==='event'),'orgevent'],['bag','Add something to sell','Caps, jerseys, anything of yours',items.some(i=>i.kind==='merch'),'orgmerch']]),
    ['user','Add a profile photo','So fans know it is you',!!S.prof.photo,'editprof'],['reels',isDj()?'Share your first set':'Share a reel or photo',isDj()?'A clip of you playing':'Show people your last night',mine,'compose']];
  const done=steps.filter(s=>s[3]).length,all=EVENTS.map(e=>['evinfo',e.id,e.img,e.name,offerPrice(e),fmtDate(e.iso)]).concat(PRODUCTS.map((p,i)=>['prod',i,p.img,p.n,p.p?'$'+p.p:'Ask for the price',p.t]));
  return `${bizTop()}<h1 class="hey rise" style="--i:1">${hue(esc(bizName()))}</h1>
  <div class="stries rise" style="--i:1;margin-bottom:14px"><button class="stry me" data-a="bnew"><span class="ringo">${svg('plus')}</span><b>Add</b></button>${items.map(i=>`<button class="stry" data-a="${i.a}" data-v="${i.v}"><span class="ringo"><span class="ringi">${bg(G.a,i.photo,200)}</span></span><b>${esc(i.title)}</b></button>`).join('')}</div>
  ${bizState()}
  ${steps.length&&done<steps.length&&!S.bset.hide?`<div class="row between bhd rise" style="--i:1"><b>Get your business ready</b><span><small>${done} of ${steps.length} done</small> <button class="va" data-a="bhide">Hide</button></span></div><div class="rail rise" style="--i:1">${steps.map(([ic,t,s,ok,a,v])=>`<button class="bst ${ok?'done':''}" data-a="${a}" ${v?`data-v="${v}"`:''}><span class="hci dk">${svg(ok?'check':ic)}</span><b>${t}</b><small>${s}</small></button>`).join('')}</div>`:''}
  <button class="hc bnx rise" style="--i:2" data-a="tab" data-v="borders"><span style="flex:1"><small>Up next</small><b>${S.as?'Orders and sales':open+' open order'+(open===1?'':'s')}</b></span>${svg('arrow')}</button>
  ${all.length?secHead('bolt','On sale in the app')+`<div class="rail">${all.map(([a,v,im,n,p,t])=>`<button class="evc bmk" data-a="${a}" data-v="${v}">${bg(G.b,im,500)}<i class="evw">${esc(t)}</i><span class="evt"><b>${esc(n)}</b><em>${esc(p)}</em></span></button>`).join('')}</div>`:''}
  ${secHead('grid',S.as?'Events and merch':'My events and merch')}${items.length?`<div class="bpg">${items.map(itemCard).join('')}</div>`:nothing(isDj()?'music':'ticket','Nothing here yet',canSend()?'Send in an event or something to sell. Our team checks it, then it goes live.':'You can add things here once your business is approved.',canSend()?'bnew':'',canSend()?'Add something':'')}`;
};
SCREENS.borders=function(){
  if(S.as)return `${topBar(pageTitle('ticket','Orders'))}${crmCard('Open orders in the CRM')}`;
  const by=s=>S.orders.filter(o=>o.state===s),q=S.bq.toLowerCase(),l=by(S.border).filter(o=>!q||(o.ref+' '+o.customer+' '+o.lines.map(x=>x.name).join(' ')).toLowerCase().includes(q));
  return `${topBar(pageTitle('ticket','Orders'))}<div class="htags rise" style="--i:1">${[['waiting','Waiting'],['paid','Paid'],['cancelled','Cancelled']].map(([k,t])=>`<button class="${S.border===k?'on':''}" data-a="border" data-v="${k}" aria-pressed="${S.border===k}">${t} ${by(k).length}</button>`).join('')}</div>
  <label class="ask rise" style="--i:1">${svg('search')}<input id="boq" type="search" placeholder="Search order, name or item" aria-label="Search orders" autocomplete="off" value="${esc(S.bq)}"></label>
  <div id="bolist">${l.length?l.map(orderRow).join(''):nothing('ticket',q?'No orders match':'No orders here','New orders for your events and merch appear here.')}</div>`;
};
SCREENS.bhub=function(){
  const T=S.btab,L=S.orders,paid=L.filter(o=>o.state==='paid'),wait=L.filter(o=>o.state==='waiting'),N=S.bper,in7=(l,n,from=0)=>l.filter(o=>{const t=Date.parse(o.at),a=midnight()-(n-1+from)*DAYMS;return t>=a&&t<a+n*DAYMS}),days=[...Array(N)].map((_,i)=>N-1-i);
  const labels=days.map(i=>dayName(i,{day:'numeric',month:'short'})),items=bizItems(),posts=S.posts.concat(S.mreels).filter(p=>(p.u==='You'||S.as&&isOfficial(p.u))&&!p.ad);
  const delta=(a,b)=>b?chipB((a>=b?'Up ':'Down ')+Math.round(Math.abs(a-b)/b*100)+'%',a>=b?'ok':'bad'):'',per=`<span class="bseg">${[7,30].map(n=>`<button class="${N===n?'on':''}" data-a="bper" data-v="${n}">${n} days</button>`).join('')}</span>`;
  const acts=S.as?[['compose','Post now'],['newstory','Add a story'],['bizcrm','Open CRM']]:isDj()?[['compose','Share a set'],['orgevent','New event'],['orgmerch','New merch']]:[['orgevent','New event'],['orgmerch','New merch'],['bhtab','Payments','money']];
  const btns=`<div class="row bac">${acts.map(([a,t,v])=>`<button class="btn inv" data-a="${a}" ${v?`data-v="${v}"`:''}>${t}</button>`).join('')}</div>`,reach=f=>posts.reduce((n,p)=>n+f(p.id),0);
  let b='';
  if(T==='over'&&S.as)b=`<div class="hubc"><span>Followers</span><strong>${fmtN(S.who?S.who.followers:0)}</strong><div class="two"><div><span>Likes</span><b>${fmtN(reach(nLikes))}</b></div><div><span>Comments</span><b>${fmtN(reach(nCmts))}</b></div></div>${btns}</div>${secHead('store','Tickets, merch and sales')}${crmCard('Open the CRM')}`;
  else if(T==='over'){
    const now=in7(paid,N),old=in7(paid,N,N),todo=[[wait.length,'waiting for payment','borders','clk'],[S.orgItems.filter(i=>i.status==='waiting').length,'being checked by our team','bitems','store'],[S.orgItems.filter(i=>i.status==='no').length,'not approved','bitems','flag']].filter(x=>x[0]);
    const kpi=(t,v,s)=>`<div class="hc kpi"><small>${t}</small><b>${v}</b>${lineChart([[t,s,'#1a73e0']],56)}</div>`,d=f=>days.map(i=>f(onDay(paid,i)));
    b=`<div class="hubc"><span>Sales, last ${N} days</span><div class="row between"><strong>${inUsd(moneyOf(now))}</strong>${delta(moneyOf(now),moneyOf(old))}</div><div class="two"><div><span>Orders paid</span><b>${now.length}</b></div><div><span>Waiting for payment</span><b>${inUsd(moneyOf(in7(wait,N)))}</b></div></div>${btns}</div>
    ${secHead('card','Day by day')}<div class="rail">${[...Array(7)].map((_,i)=>{const o=onDay(paid,i);return `<div class="hc bdy"><small>${dayName(i)}</small><b>${inUsd(moneyOf(o))}</b><small>${o.length} order${o.length===1?'':'s'}</small></div>`}).join('')}</div>
    ${secHead('bolt','Needs you today')}${todo.map(([n,t,a,ic])=>`<button class="hc" data-a="${a}"><span class="hci">${svg(ic)}</span><b style="flex:1">${n} ${t}</b>${svg('arrow')}</button>`).join('')||'<div class="hc"><span class="mute">Nothing is waiting for you.</span></div>'}
    <div class="hc bch"><div class="row between"><b>Sales trend</b>${per}</div>${lineChart([['Sales',d(moneyOf),'#e0245e']],150,labels,inUsd)}</div>
    ${secHead('ticket','Orders at a glance')}<div class="rail">${kpi('Orders',now.length,d(x=>x.length))}${kpi('Items sold',unitsOf(now),d(unitsOf))}${kpi('Average order',inUsd(now.length?Math.round(moneyOf(now)/now.length):0),d(x=>x.length?moneyOf(x)/x.length:0))}</div>`}
  else if(T==='items'){
    const q=S.bq.toLowerCase();let l=items.filter(i=>!q||i.title.toLowerCase().includes(q));if(S.bpf==='top')l=l.filter(i=>i.sold).sort((x,y)=>y.sold-x.sold);if(S.bpf==='event'||S.bpf==='merch')l=l.filter(i=>i.kind===S.bpf);
    b=`<div class="row" style="gap:8px"><label class="ask" style="flex:1;margin:0">${svg('search')}<input id="biq" type="search" placeholder="Search your events and merch" aria-label="Search your events and merch" autocomplete="off" value="${esc(S.bq)}"></label>${roundBtn('plus','bnew','Add an event or merch')}</div><div class="btb">${[['all','All'],['event','Events'],['merch','Merch'],...(S.as?[]:[['top','Top selling']])].map(([k,t])=>`<button class="${S.bpf===k?'on':''}" data-a="bpf" data-v="${k}">${t}</button>`).join('')}</div><div id="bilist">${l.length?`<div class="bpg">${l.map(itemCard).join('')}</div>`:nothing('bag','Nothing to show',S.bpf==='top'?'Your best sellers appear here after your first sale.':'Things you send in appear here.')}</div>`}
  else if(T==='money'){
    if(S.as)b=crmCard('Open payments in the CRM');else{
    const kinds=[...new Set(paid.map(methodOf))],C=['#1a73e0','#d45500','#0f8a45','#a21caf','#e0245e','#000'],w=[6,5,4,3,2,1,0];
    b=`<div class="hc bch"><b>Money paid, last 7 days</b>${lineChart(kinds.length?kinds.map((m,k)=>[m,w.map(i=>moneyOf(onDay(paid,i).filter(o=>methodOf(o)===m))),C[k%6]]):[['Paid',w.map(()=>0),C[0]]],150,w.map(i=>dayName(i,{weekday:'short'})),inUsd)}</div>
    ${secHead('card','How people paid')}${kinds.length?`<div class="rail">${kinds.map(m=>{const o=paid.filter(x=>methodOf(x)===m);return `<div class="hc bdy"><small>${esc(m)}</small><b>${inUsd(moneyOf(o))}</b><small>${o.length} order${o.length===1?'':'s'}</small></div>`}).join('')}</div>`:'<div class="hc"><span class="mute">Nothing has been paid yet.</span></div>'}
    ${secHead('ticket','Transactions','tab','borders')}${paid.slice(0,10).map(orderRow).join('')||'<div class="hc"><span class="mute">No transactions yet.</span></div>'}<p class="mute" style="font-size:13px;line-height:1.45;margin:14px 4px">Shows the last 60 days. Fans pay through the R&amp;B Dancehall Lovers checkout. Ask the team when your money is paid out.</p>`}}
  else if(T==='reach'){
    const top=posts.filter(p=>nLikes(p.id)+nCmts(p.id)).sort((x,y)=>nLikes(y.id)+nCmts(y.id)-nLikes(x.id)-nCmts(x.id)).slice(0,5),st=(n,l)=>`<div class="tile"><span>${l}</span><b>${fmtN(n)}</b></div>`;
    b=`<div class="tiles">${st(S.who?S.who.followers:0,'Followers')}${st(posts.length,'Posts and reels')}${st(reach(nLikes),'Likes')}${st(reach(nCmts),'Comments')}</div>${secHead('heart','Your best posts')}${top.map(p=>`<button class="hc" data-a="openpost" data-v="${esc(String(p.id))}"><span class="orgth">${p.media?p.mtype==='video'?`<video src="${esc(p.media)}#t=0.1" muted playsinline preload="metadata" class="phimg"></video>`:`<img class="phimg" src="${esc(p.media)}" alt="">`:bg(p.g,p.img,200)}</span><span style="flex:1;min-width:0"><b>${esc((p.cap||'Post').split('\n')[0].slice(0,50))}</b><small>${nLikes(p.id)} likes · ${nCmts(p.id)} comments</small></span>${svg('arrow')}</button>`).join('')||nothing('reels','No likes yet','Share a reel or a photo so people can find you.','compose','Share something')}`}
  else{
    const row=(ic,t,a,v)=>`<button class="mrow" data-a="${a}" ${v?`data-v="${v}"`:''}>${svg(ic,'style="width:22px;height:22px"')}<span style="flex:1">${t}</span>${svg('arrow','style="width:16px;height:16px"')}</button>`,grp=(t,h)=>`<p class="bgp">${t}</p><div class="bml">${h}</div>`;
    b=grp('Your account',row('store','Business profile','tab','profile')+row('user',S.as?'Edit profile':'Edit business profile','editprof')+row('bell','Notifications','notif')+(S.team?row('refresh','Switch account','switchacct'):''))
     +grp('Your business',row('ticket','Orders','tab','borders')+row('bag','Events and merch','bhtab','items')+(S.as?row('card','Open the CRM','bizcrm'):row('userplus','Customers','bcust'))+row('reels','Your reels and posts','tab','profile'))
     +grp('Support',row('chat','Message the team','bhelp'))+grp('This app',row('home','Go to the fan side','bizme')+row('logout','Log out','pitem','logout'))}
  return `${bizTop()}<h1 class="hey rise" style="--i:1">${hue('Business Hub')}</h1><div class="htags rise" style="--i:1">${[['over','Overview'],['items','Events and merch'],['money','Payments'],['reach','Reach'],['more','More']].map(([k,t])=>`<button class="${T===k?'on':''}" data-a="bhtab" data-v="${k}" aria-pressed="${T===k}">${t}</button>`).join('')}</div>${T==='over'?bizState():''}${b}`;
};
/* Turns the business side on. Someone who was invited fills in the business details first. */
function openBusiness(){
  if(S.sheet)closeSheet(true);
  if(!RDLAuth.token())return RDLAuth.show();
  if(!S.org&&!S.as)return S.invited?A.orgnew():toast('Business accounts are by invitation. Message our team if you would like one.');
  const was=S.biz;S.biz=true;store('rdl_biz',1);S.btab='over';S.stack=['bhome'];
  if(!was&&!S.as){const o=S.org;S.prof={name:o.name,handle:'',bio:o.bio,cat:o.category,link:'',photo:o.photo?SITE_ORIGIN+o.photo:''};changeSelf()}else{closeAllPages();loadOrg()}
  mount('bhome','tab');
}
const bizOff=()=>{S.biz=false;try{localStorage.removeItem('rdl_biz')}catch(e){}};
function leaveBusiness(to='home'){
  bizOff();S.stack=[to];
  if(S.as)closeAllPages();else{S.prof={name:(RDLAuth.user()||{}).name||'You',handle:'',bio:'',cat:'',link:'',photo:''};changeSelf()}
  mount(to,'tab');
}
Object.assign(A,{
  biz:()=>openBusiness(),bizme:()=>leaveBusiness('profile'),
  bhide:()=>{S.bset.hide=1;store('rdl_bset',S.bset);rerender()},
  bhtab:v=>{S.btab=v;S.bq='';if(S.screen!=='bhub'){S.stack=['bhub'];mount('bhub','tab')}else{rerender();curEl.scrollTop=0}},
  bitems:()=>A.bhtab('items'),borders:()=>{S.border='waiting';tab('borders')},border:v=>{S.border=v;rerender()},bper:v=>{S.bper=+v;rerender()},bpf:v=>{S.bpf=v;rerender()},
  bnew:()=>{if(!canSend())return toast(S.org&&S.org.status==='waiting'?'Our team is still checking your business.':'Your business has to be approved first.');openSheet('bnew')},
  bcust:()=>{const by={};S.orders.filter(o=>o.state==='paid').forEach(o=>{const c=by[o.customer]=by[o.customer]||{n:0,t:0};c.n++;c.t+=o.total_cents});const l=Object.entries(by).sort((a,b)=>b[1].t-a[1].t);
    openPage('bcust',()=>({title:'Customers',html:`<div class="pgp">${l.map(([n,c])=>`<div class="hc"><span class="ini">${esc(n.split(' ').map(w=>w[0]).join('').toUpperCase())}</span><span style="flex:1"><b>${esc(n)}</b><small>${c.n} order${c.n===1?'':'s'}</small></span><b>${inUsd(c.t)}</b></div>`).join('')||nothing('user','No customers yet','People who buy from you appear here.')}</div>`}))},
  bhelp:()=>{const n=String(SITE.phone||'').replace(/\D/g,'');if(n)window.open('https://wa.me/'+n+'?text='+encodeURIComponent('Hi, this is '+bizName()+' from the app.'),'_blank','noopener,noreferrer');else toast(SITE.email||'Message R&B Dancehall Lovers on Instagram')}
});
const _shB=sheetHTML;sheetHTML=function(){
  if(!S.sheet||S.sheet.type!=='bnew')return _shB.apply(this,arguments);
  const r=(ic,t,s,a)=>`<button class="hc" data-a="bgo" data-v="${a}"><span class="hci dk">${svg(ic)}</span><span style="flex:1"><b>${t}</b><small>${s}</small></span>${svg('arrow')}</button>`;
  return `<h2 class="sh-title">Add something</h2>${S.as?r('card','Event or merch','Made in the CRM, then shown here','bizcrm'):r('ticket','New event','Flyer, date, venue and tickets','orgevent')+r('bag','New merch','Photo, price and sizes','orgmerch')}${r('reels','Post or reel','Shown in the feed','compose')}${r('plus','Story','Gone after 24 hours','newstory')}`;
};
A.bgo=v=>{closeSheet();setTimeout(()=>A[v](),260)};
document.addEventListener('input',e=>{const id=e.target.id;if(id!=='boq'&&id!=='biq')return;S.bq=e.target.value;const t=document.createElement('template');t.innerHTML=SCREENS[S.screen]();const l=id==='boq'?'#bolist':'#bilist',n=t.content.querySelector(l),o=curEl.querySelector(l);if(n&&o)o.innerHTML=n.innerHTML});
