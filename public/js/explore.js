/* Explore: opens from the search bar in the feed. People on top, then everything in the app below them
   (posts, reels, events, merch, music), the way the website's Explore page is split. Searching covers all of it. */
const EXK=[['all','All'],['posts','Posts'],['reels','Reels'],['events','Events'],['merch','Merch'],['music','Music']];
let exp=null; /* the open page: {pg,q,k,n,found} */
const exHit=(...t)=>!exp.q||t.join(' ').toLowerCase().includes(exp.q);
const exPeople=()=>[...new Set([OFFICIAL.name,...(S.sugs||[]),...(exp.q?PEOPLE.map(p=>p[0]).concat(exp.found):[])])].filter(n=>!S.blocked[n]&&n!=='You'&&!(S.who&&idOf(n)===S.who.id)&&exHit(n,personOf(n)[1]));
function exItems(){
  const pics=[],seen=new Set(),reels=[];
  /* a night's flyer is already there as an event, and a merch post as the item itself */
  S.posts.filter(p=>!p.ad&&!p.prod&&!(p.ev&&/^rdl-/.test(p.id))&&!S.hidden[p.id]&&!S.blocked[p.u]&&exHit(p.cap||'',dispName(p),p.loc||'')).forEach(p=>
    (p.media?[0]:p.slides||[p.img]).forEach((im,i)=>{if(p.media||im)pics.push({k:'posts',p,im,i})}));
  S.reels.forEach(r=>{const id=String(r.id).replace(/~\d+$/,'');if(seen.has(id)||S.blocked[r.u]||!exHit(r.cap||'',dispName(r)))return;seen.add(id);reels.push({k:'reels',r})});
  return{pics,reels,events:EVENTS.filter(e=>exHit(e.name,e.venue,e.city)).map(e=>({k:'events',e})),nights:PAST.filter(e=>e.photos.length>=4&&exHit(e.name,e.venue,e.city)),
    merch:PRODUCTS.map((m,i)=>({k:'merch',m,i})).filter(x=>exHit(x.m.n,x.m.k)),lists:PLAYLISTS.filter(l=>exHit(l.n,l.d)).map(l=>({k:'music',l})),songs:RDLMusic.tracks.map((t,i)=>({...t,i})).filter(t=>exHit(t.title,t.artist))};
}
/* All kinds together: photos, with a tall reel on each side in turn and an event, item or playlist in every fourth place. */
function exMix(d){
  const extra=[],kinds=[d.events,d.merch,d.lists];for(let i=0;kinds.some(l=>i<l.length);i++)kinds.forEach(l=>l[i]&&extra.push(l[i]));
  const p=d.pics.slice(),r=d.reels.slice(),out=[];
  while(p.length||r.length||extra.length)for(const c of 'pprpxrpppx'){const x=(c==='r'?r:c==='x'?extra:p).shift()||p.shift();if(x)out.push(x);else if(!p.length&&(r.length||extra.length))out.push((extra.length?extra:r).shift())}
  return out;
}
const exTile=x=>{
  const cap=(ic,t)=>`<i class="pk">${svg(ic)}</i>${t?`<span class="xcap">${t}</span>`:''}`;
  if(x.k==='posts'){const p=x.p;return `<button class="ptile" data-a="xpost" data-v="${esc(String(p.id))}|${x.i}" aria-label="Open post by ${esc(dispName(p))}">${p.media?(p.mtype==='video'?`<video src="${esc(p.media)}#t=0.1" muted playsinline preload="metadata" style="filter:${p.css||'none'}"></video>`:`<img src="${esc(p.media)}" alt="" loading="lazy">`):bg(p.g,x.im,300)}</button>`}
  if(x.k==='reels'){const r=x.r;return `<button class="ptile xr" data-a="ureel" data-v="${esc(String(r.id))}" aria-label="Play reel: ${esc(r.cap||dispName(r))}">${r.media?`<video src="${esc(r.media)}#t=0.1" muted playsinline preload="metadata" style="filter:${r.css||'none'}"></video>`:r.yt?`<img src="https://i.ytimg.com/vi/${r.yt}/hq2.jpg" alt="" loading="lazy">`:bg(r.g,r.img,400)}${cap('reels')}</button>`}
  if(x.k==='events')return `<button class="ptile" data-a="evinfo" data-v="${x.e.id}">${bg(x.e.g,x.e.img,400)}${cap('ticket',esc(x.e.name))}</button>`;
  if(x.k==='merch')return `<button class="ptile" data-a="prod" data-v="${x.i}">${bg(x.m.g,x.m.img,400)}${cap('bag',esc(x.m.n))}</button>`;
  return `<button class="ptile" data-a="plopen" data-v="${x.l.id}">${bg(x.l.g,x.l.img,400)}${cap('music',esc(x.l.n))}</button>`};
function exBody(){
  const d=exItems(),k=exp.k,ppl=exPeople(),many=l=>{exp.more=l.length>exp.n;return `<div class="pgrid xg ${k==='reels'?'tall':''}">${l.slice(0,exp.n).map(exTile).join('')}</div>`};
  let h=ppl.length&&k==='all'?`<h2 class="xh" style="color:var(--w4)">${hIc('user')}People</h2>`+(exp.q?ppl.slice(0,6).map(personRow).join(''):`<div class="rail xppl">${ppl.map((n,i)=>`<button data-a="puser" data-v="${esc(n)}"><span style="border-color:var(--w${i%5+1})">${pAv(gradFor(n),n,66)}</span><b>${esc(n)}</b></button>`).join('')}</div>`):'';
  const head=(ic,t)=>`<h2 class="xh" style="color:var(--w${HUE[ic]||4})">${hIc(ic)}${t}</h2>`,wrap=x=>`<div style="padding:0 16px">${x}</div>`;exp.more=false;
  const music=()=>(d.lists.length?head('music','Playlists')+`<div class="pgrid xg">${d.lists.map(exTile).join('')}</div>`:'')+(d.songs.length?head('play','Songs')+wrap(d.songs.map(songRow).join('')):'');
  let b='';
  if(k==='all'){const l=exMix(d);b=l.length?(ppl.length?head('grid',exp.q?'Results':'Everything'):'')+many(l):'';if(exp.q&&d.songs.length)b+=head('play','Songs')+wrap(d.songs.map(songRow).join(''))}
  else if(k==='posts')b=d.pics.length?many(d.pics):'';
  else if(k==='reels')b=d.reels.length?many(d.reels):'';
  else if(k==='events')b=(d.events.length?wrap(d.events.length===1?eventCard(d.events[0].e,true):`<div class="evg">${d.events.map(x=>eventCard(x.e)).join('')}</div>`):'')+(d.nights.length?head('cam2','Past nights')+wrap(`<div class="evg">${d.nights.map(nightCard).join('')}</div>`):'');
  else if(k==='merch')b=d.merch.length?`<div class="pgrid xg">${d.merch.map(exTile).join('')}</div>`:'';
  else b=music();
  return h+b||`<div class="pempty"><div class="pcirc">${svg('search','style="width:26px;height:26px"')}</div><b>Nothing found</b><span>${exp.q?'Check the spelling, or try another word.':'Nothing here yet.'}</span></div>`;
}
const exPaint=()=>{const l=exp&&exp.pg.w.querySelector('#xres');if(l)l.innerHTML=exBody()};
/* New people, follows or songs while the page is open */
function exploreFresh(){if(exp&&pages.includes(exp.pg))exPaint()}
function exploreMusic(){if(exp&&(exp.k==='music'||exp.q))exploreFresh()}
function openExplore(){
  exp={q:'',k:'all',n:45,found:[]};
  exp.pg=openPage('pexp',()=>({title:'Explore',html:`<label class="ask xask">${svg('search')}<input id="xq" type="search" placeholder="Search people, posts, reels, events" aria-label="Search everything" autocomplete="off" autocapitalize="off" enterkeyhint="search"></label>
   <div class="htags xk">${EXK.map(([k,l])=>`<button data-a="xkind" data-v="${k}" class="${k==='all'?'on':''}" aria-pressed="${k==='all'}">${l}</button>`).join('')}</div><div id="xres"></div>`}),{still:true});
  const w=exp.pg.w,b=w.querySelector('.pbody');let t;exPaint();if(RDLMusic.state==='idle')RDLMusic.load();
  w.querySelector('#xq').oninput=e=>{exp.q=e.target.value.trim().toLowerCase().replace(/^@/,'');exp.n=45;exp.found=[];exPaint();clearTimeout(t);
    const q=exp.q;if(q.length>1&&RDLAuth.token())t=setTimeout(async()=>{const r=await RDLAuth.call('/people?q='+encodeURIComponent(q));if(exp.q===q&&r.ok&&r.json){exp.found=r.json.people.map(nameOf);exploreFresh()}},350)};
  b.addEventListener('scroll',()=>{if(exp.more&&b.scrollTop+b.clientHeight>b.scrollHeight-900){exp.n+=45;exPaint()}},{passive:true});
}
Object.assign(A,{
  explore:openExplore,
  xkind:v=>{exp.k=v;exp.n=45;exp.pg.w.querySelectorAll('.xk button').forEach(b=>{const on=b.dataset.v===v;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});exPaint();const b=exp.pg.w.querySelector('.pbody');b.scrollTop=0},
  /* v: the post and which of its photos was tapped */
  xpost:async v=>{const [id,i]=v.split('|');await A.openpost(id);const c=pages[pages.length-1].w.querySelector('.pcar');if(c&&+i)c.scrollLeft=c.clientWidth*+i}
});
