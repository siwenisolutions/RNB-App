/* Instagram-style posts: header with more menu, double-tap like, save, real comments (add, like, reply, delete), share, caption expand, edit/delete own posts. Keeps the existing card look. */
Object.assign(S.likes,load('rdl_likes',{}));
const SC=load('rdl_cmts',{});Object.keys(SC).forEach(k=>{S.comments[k]=SC[k]});
S.psaved=load('rdl_psaved',{});S.hidden={};S.capx={};
const saveCm=()=>store('rdl_cmts',S.comments);
const postBy=id=>S.posts.find(p=>String(p.id)===String(id))||S.reels.find(p=>String(p.id)===String(id))||(window.UPOSTS||[]).find(p=>String(p.id)===String(id));
const isMe=p=>p&&p.u==='You';
const sameAcct=p=>(p.acct||'me')===(S.acct||'me');
const dispName=p=>isMe(p)?(sameAcct(p)?S.prof.handle:(typeof otherAcct==='function'?otherAcct().handle:S.prof.handle)):p.u;
const gradFor=n=>{const q=PEOPLE.find(x=>x[0]===n);return q?q[2]:G.b};
const cms=id=>{if(!S.comments[id])S.comments[id]=/^u/.test(String(id))?[]:SAMPLE_COMMENTS.map((c,i)=>[c[0],c[1],Date.now()-(i+1)*5400000,0]);return S.comments[id]};
const postLink=id=>location.origin+location.pathname+'#post-'+id;
const headAv=p=>isMe(p)?(sameAcct(p)?avatar(44,S.myStories.length>0):(p.acct==='org'?`<span class="pa orgav" style="width:44px;height:44px"><img src="logo.png" alt=""></span>`:pAv(G.d,dispName(p),44))):pAv(gradFor(p.u),p.u,44);
const meta=p=>p.ts?((p.loc?p.loc+' · ':'')+ago(p.ts)):p.meta;

S.sgx=load('rdl_sgx',{});
const rich=t=>esc(t).replace(/(^|\s)(#[\w]+|@[\w.]+)/g,'$1<span class="ptag">$2</span>');
const split=p=>{if(p.ts)return[p.loc||'',ago(p.ts)];const a=(p.meta||'').split(' · ');return a.length>1?[a.slice(0,-1).join(' · '),a[a.length-1]]:['',a[0]||'']};
const likeLine=(p,liked)=>{const n=p.likes+(liked?1:0);if(n<=0)return '<b>Be the first to like this</b>';const f=liked?S.prof.handle:'nomsa.k';return `Liked by <b>${esc(f)}</b> and <b>${k(Math.max(n-1,0))} others</b>`};
postHTML=function(p,i){
  if(S.hidden[p.id]||(S.blocked&&S.blocked[p.u]))return '';
  const liked=!!S.likes[p.id],list=cms(p.id),saved=!!S.psaved[p.id],open=!!S.capx[p.id],off=!!p.nocomment,[loc,when]=split(p),sl=p.slides&&p.slides.length>1,n=sl?p.slides.length:(p.medias?p.medias.length:1);
  const one=m=>m.type==='video'?`<video src="${m.url}" muted loop playsinline controls style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:${m.css||'none'}"></video>`:`<img src="${m.url}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:${m.css||'none'}">`;
  let media;
  if(p.medias&&p.medias.length>1)media=`<div class="pcar" tabindex="0" role="group" aria-label="Photos, swipe for more">${p.medias.map(m=>`<div class="pslide">${one(m)}</div>`).join('')}</div><span class="pcnt">1/${p.medias.length}</span>`;
  else if(sl)media=`<div class="pcar" tabindex="0" role="group" aria-label="Photos, swipe for more">${p.slides.map((s,x)=>x<2?`<div class="pslide">${bg(x?G[['a','b','c','d'][x%4]]:p.g,s,900)}</div>`:`<div class="pslide" data-lz="${esc(s)}" data-lg="${x%4}"><div class="ph" style="background:${G[['a','b','c','d'][x%4]]}"></div></div>`).join('')}</div><span class="pcnt">1/${p.slides.length}</span>`;
  else if(p.media)media=one({url:p.media,type:p.mtype==='video'?'video':'image',css:p.css});
  else media=bg(p.g,p.img,900);
  const btn='height:40px;border-radius:20px;padding:0 14px;font-weight:700;gap:6px;background:rgba(255,255,255,.88);';
  const last=list[list.length-1];
  const who=`<button class="ighwho" data-a="puser" data-v="${esc(p.u)}" aria-label="Open ${esc(dispName(p))} profile">${headAv(p)}<span class="ighn"><span class="row" style="gap:6px"><b>${esc(dispName(p))}</b></span><span class="mute ighl">${p.ad&&!p.acct?'Sponsored':esc(loc)}</span></span></button>`;
  const AC=['#ff5c7e','#4fa8ff','#5fe3c0','#ffe95f','#aaff5f','#c11fd6'],ac=AC[[...String(p.u)].reduce((h,c)=>h+c.charCodeAt(0),0)%AC.length];
  return `<div class="ig rise" data-pid="${p.id}" style="--i:${Math.min(2+i,8)};margin-top:18px;--ac:${ac}"><div class="row" style="gap:10px">${who}${!isMe(p)&&!p.ad&&!S.follow[p.u]?`<button class="igfol" data-a="pfbtn" data-v="${esc(p.u)}">${svg('userplus','data-tg style="width:15px;height:15px;flex:none"')}Follow</button>`:''}<button class="pmore" data-a="pmore" data-v="${p.id}" aria-label="More options"><i></i><i></i><i></i></button></div>
  <div class="card pmedia ${n>1?'car':''}" data-dbl="${p.id}" style="height:${p.media||!p.textOnly?'330':'180'}px;margin-top:12px;border-radius:32px;cursor:default">${media}<div class="ovl"></div>
   ${p.textOnly&&!p.media&&!p.img?`<div class="ptxt">${rich(p.cap)}</div>`:`<div class="pcapt ${open?'open':''}" data-a="pcap" data-v="${p.id}" style="position:absolute;left:18px;right:18px;bottom:${n>1?78:62}px;color:#fff;font-size:15px;line-height:1.35;cursor:pointer"><b>${esc(dispName(p))}</b> ${rich(p.cap)}</div>`}
   ${n>1?`<span class="pdots">${Array.from({length:n},(_,x)=>`<i class="${x?'':'on'}"></i>`).join('')}</span>`:''}
   <div class="row igrow" style="position:absolute;left:14px;right:14px;bottom:14px;gap:8px"><button data-a="like" data-v="${p.id}" aria-pressed="${liked}" aria-label="Like" class="row pa1 ${liked?'on':''}" style="${btn}padding:0 14px;background:${liked?'#fff':'rgba(255,255,255,.88)'};color:${liked?'var(--red)':'#0A0A0F'}"><span class="heart ${liked?'on':''}" style="display:flex">${svg('heart',`style="width:18px;height:18px;fill:${liked?'currentColor':'none'}"`)}</span>${k(p.likes+(liked?1:0))}</button><button data-a="comments" data-v="${p.id}" aria-label="Comments" class="row pa2" style="${btn}">${svg('chat','style="width:18px;height:18px"')}${list.length}</button><button data-a="sharepost" data-v="${p.id}" aria-label="Share" class="row pa3" style="${btn}padding:0 12px">${svg('share','style="width:18px;height:18px"')}</button><button data-a="psave" data-v="${p.id}" aria-pressed="${saved}" aria-label="${saved?'Unsave':'Save'}" class="row pa4 ${saved?'on':''}" style="${btn}padding:0 12px;margin-left:auto;background:${saved?'#fff':'rgba(255,255,255,.88)'}">${svg('bookmark',`style="width:18px;height:18px;fill:${saved?'#0A0A0F':'none'}"`)}</button></div></div>
  ${p.ad&&p.cta?`<button class="igcta" data-a="evinfo" data-v="${p.ev}"><span>${esc(p.cta)}</span>${svg('arrow','style="width:18px;height:18px"')}</button>`:''}
  <div class="igb"><button class="iglk" data-a="plikes" data-v="${p.id}">${svg('heart','style="width:14px;height:14px;fill:#ff5c7e;color:#ff5c7e;flex:none"')}${likeLine(p,liked)}</button>
  ${off?'<div class="mute" style="font-size:13px;margin-top:4px">Comments are turned off</div>':`${list.length?`<button class="igvc" data-a="comments" data-v="${p.id}">View all ${list.length} comment${list.length===1?'':'s'}</button><div class="igcm"><b>${esc(last[0])}</b> ${esc(last[1])}</div>`:''}<div class="igadd" data-a="comments" data-v="${p.id}" role="button" tabindex="0">${avatar(24,false)}<span>Add a comment...</span></div>`}
  <div class="igts">${esc(when||'')}</div></div></div>`;
};
/* ---- actions ---- */
const burst=el=>{const h=document.createElement('div');h.className='bheart';h.innerHTML=svg('heart','style="width:84px;height:84px;fill:#fff"');el.appendChild(h);if(REDUCED){setTimeout(()=>h.remove(),500);return}h.animate([{opacity:0,transform:'translate(-50%,-50%) scale(.4)'},{opacity:1,transform:'translate(-50%,-50%) scale(1.15)',offset:.35},{opacity:1,transform:'translate(-50%,-50%) scale(1)',offset:.6},{opacity:0,transform:'translate(-50%,-60%) scale(1)'}],{duration:800,easing:'ease-out'}).onfinish=()=>h.remove()};
let lastTap={t:0,id:''};
document.addEventListener('pointerup',e=>{const m=e.target.closest('[data-dbl]');if(!m||e.target.closest('button,video,a'))return;
  const now=Date.now(),id=m.dataset.dbl;
  if(lastTap.id===id&&now-lastTap.t<320){lastTap.t=0;burst(m);if(!S.likes[id]){S.likes[id]=true;store('rdl_likes',S.likes);buzz(25);setTimeout(()=>{rerender();repage()},0)}}else lastTap={t:now,id}},true);
A.like=v=>{S.likes[v]=!S.likes[v];store('rdl_likes',S.likes);rerender()};
A.psave=v=>{S.psaved[v]=!S.psaved[v];store('rdl_psaved',S.psaved);rerender();S.psaved[v]?ok('Saved to your profile'):toast('Removed from saved')};
A.plikes=v=>{S.lk=v;openSheet('plikes')};
A.sgx=v=>{S.sgx[v]=1;store('rdl_sgx',S.sgx);rerender()};
A.pcap=v=>{S.capx[v]=!S.capx[v];rerender()};
A.comments=v=>{const p=postBy(v);if(p&&p.nocomment){toast('Comments are turned off for this post');return}S.cmt=v;S.reply='';openSheet('comments')};
A.send=()=>{const i=document.getElementById('cin'),v=i&&i.value.trim();if(!v)return;
  cms(S.cmt).push([S.prof.handle,v,Date.now(),0,'me']);saveCm();i.value='';S.reply='';refreshSheet();rerender();repage();
  const l=document.getElementById('clist');if(l)l.scrollTop=l.scrollHeight;const n=document.getElementById('cin');if(n)n.focus()};
A.clike=v=>{const c=cms(S.cmt)[+v];if(c){c[3]=c[3]?0:1;saveCm();refreshSheet()}};
A.creply=v=>{const c=cms(S.cmt)[+v];if(!c)return;S.reply='@'+c[0]+' ';refreshSheet();const n=document.getElementById('cin');if(n){n.value=S.reply;n.focus()}};
A.cdel=async v=>{const l=cms(S.cmt),c=l[+v];if(!c)return;const y=await confirmDlg({title:'Delete comment?',body:'This cannot be undone.',ok:'Delete',danger:true});if(!y)return;l.splice(+v,1);saveCm();refreshSheet();rerender();repage();toast('Comment deleted')};
A.sharepost=v=>{S.shp=v||S.shp;S.sent={};openSheet('share')};
A.shsend=v=>{S.sent[v]=1;refreshSheet();ok('Sent to '+v)};
A.shlink=async()=>{const l=postLink(S.shp);try{await navigator.clipboard.writeText(l);closeSheet();setTimeout(()=>ok('Link copied'),250)}catch(e){closeSheet();setTimeout(()=>toast(l),250)}};
A.shnat=async()=>{const p=postBy(S.shp)||{cap:''};const d={title:'RnB Dancehall Lovers',text:p.cap,url:postLink(S.shp)};if(navigator.share){try{await navigator.share(d);closeSheet()}catch(e){}}else A.shlink()};
A.shwapost=()=>{const p=postBy(S.shp)||{cap:''};closeSheet();window.open('https://wa.me/?text='+encodeURIComponent((p.cap?p.cap+'\n':'')+postLink(S.shp)),'_blank','noopener,noreferrer')};
A.pmore=v=>{S.mp=v;openSheet('pmore')};
A.pm=async v=>{const p=postBy(S.mp);if(!p)return;
  if(v==='save'){closeSheet();setTimeout(()=>A.psave(p.id),250)}
  else if(v==='link'){S.shp=p.id;A.shlink()}
  else if(v==='share'){closeSheet();setTimeout(()=>A.sharepost(p.id),260)}
  else if(v==='follow'){const n=p.u;closeSheet();setTimeout(async()=>{if(S.follow[n]){const y=await confirmDlg({title:'Unfollow '+n+'?',body:'You will stop seeing their posts in your feed.',ok:'Unfollow',danger:true});if(!y)return;S.follow[n]=0}else{S.follow[n]=1;ok('Following '+n)}store('rdl_follow',S.follow);rerender()},260)}
  else if(v==='hide'){closeSheet();S.hidden[p.id]=1;rerender();setTimeout(()=>toast('We will show fewer posts like this',{action:'Undo',fn:()=>{delete S.hidden[p.id];rerender()}}),250)}
  else if(v==='report'){S.sheet.sub='report';refreshSheet()}
  else if(v==='nocomm'){p.nocomment=!p.nocomment;closeSheet();rerender();repage();setTimeout(()=>toast(p.nocomment?'Commenting turned off':'Commenting turned on'),250)}
  else if(v==='edit'){S.sheet.sub='edit';refreshSheet()}
  else if(v==='delete'){closeSheet();setTimeout(async()=>{const y=await confirmDlg({title:'Delete post?',body:'This post will be removed from your profile and the feed.',ok:'Delete',danger:true});if(!y)return;const at=S.posts.indexOf(p);S.posts.splice(at,1);rerender();repage();toast('Post deleted',{action:'Undo',fn:()=>{S.posts.splice(at,0,p);rerender();repage()}})},260)}
};
A.preport=v=>{closeSheet();setTimeout(()=>{ok('Thanks for letting us know');notify('info','We got your report and will review the post.',{banner:false})},250)};
A.pcapsave=()=>{const p=postBy(S.mp),t=document.getElementById('pcapt');if(!p||!t)return;p.cap=t.value.trim();closeSheet();rerender();repage();setTimeout(()=>ok('Caption updated'),250)};
/* ---- sheets ---- */
const _sh2=sheetHTML;sheetHTML=function(){
  const t=S.sheet&&S.sheet.type;
  if(t==='comments'){
    const p=postBy(S.cmt),list=cms(S.cmt);
    const row=(c,i)=>`<div class="crw">${c[4]==='me'||c[0]===S.prof.handle?avatar(36,false):`<span data-a="puser" data-v="${esc(c[0])}" style="display:flex;cursor:pointer">${pAv(gradFor(c[0]),c[0],36)}</span>`}<div style="flex:1;min-width:0"><div style="font-size:14px"><b data-a="puser" data-v="${esc(c[0])}" style="cursor:pointer">${esc(c[0])}</b> <span class="mute" style="font-size:12px">${ago(c[2]||Date.now())}</span></div><div style="font-size:14px;color:var(--ink2);margin-top:1px;word-wrap:break-word">${esc(c[1])}</div><div class="row" style="gap:14px;margin-top:4px"><button class="clk" data-a="creply" data-v="${i}">Reply</button>${c[4]==='me'?`<button class="clk" data-a="cdel" data-v="${i}">Delete</button>`:''}</div></div><button class="cheart ${c[3]?'on':''}" data-a="clike" data-v="${i}" aria-pressed="${!!c[3]}" aria-label="Like comment">${svg('heart',`style="width:16px;height:16px;fill:${c[3]?'currentColor':'none'}"`)}${c[3]?'<span>1</span>':''}</button></div>`;
    return `<h2 class="sh-title">Comments</h2><div id="clist" style="max-height:320px;overflow:auto;display:grid;gap:14px;padding:4px 0">${list.map(row).join('')||'<div class="pempty" style="padding:24px 0"><b>No comments yet</b><span>Start the conversation.</span></div>'}</div>
    <div class="row" style="gap:10px;margin-top:12px">${avatar(36,false)}<input id="cin" placeholder="Add a comment as ${esc(S.prof.handle)}" aria-label="Add a comment" maxlength="300" autocomplete="off" style="flex:1;min-width:0;height:46px;border-radius:23px;border:0;background:var(--fill);padding:0 16px;font:inherit;font-size:16px;outline:0"><button class="btn" data-a="send" style="width:auto;height:46px;padding:0 20px;font-size:15px">${svg('send','data-tg style="width:17px;height:17px;flex:none"')}Post</button></div>`;
  }
  if(t==='plikes'){
    const pp=postBy(S.lk),n=pp?pp.likes+(S.likes[pp.id]?1:0):0;
    return `<h2 class="sh-title">Likes</h2><div class="mute" style="font-size:13px;margin:-6px 0 10px">${n.toLocaleString()} like${n===1?'':'s'}</div><div style="display:grid;gap:12px;max-height:380px;overflow:auto">${(S.likes[S.lk]?[[S.prof.name,S.prof.handle,G.d,1]]:[]).concat(PEOPLE.slice(0,8).map(q=>[q[0],q[1],q[2],0])).map(q=>`<div class="row" style="gap:12px"><span class="row" ${q[3]?'':`data-a="puser" data-v="${esc(q[0])}"`} style="gap:12px;flex:1;min-width:0;cursor:pointer">${q[3]?avatar(44,false):pAv(q[2],q[0],44)}<div style="flex:1;min-width:0"><div style="font-weight:700;font-size:14px">${esc(q[1])}</div><div class="mute" style="font-size:13px">${esc(q[0])}</div></div></span>${q[3]?'':`<button class="pbtn" data-a="pfbtn" data-v="${esc(q[0])}" style="flex:none;width:auto;padding:0 16px;height:34px;${S.follow[q[0]]?'':'background:#c11fd6;color:#fff'}">${S.follow[q[0]]?svg('check','data-tg style="width:17px;height:17px;flex:none"')+'Following':svg('userplus','data-tg style="width:17px;height:17px;flex:none"')+'Follow'}</button>`}</div>`).join('')}</div>`;
  }
  if(t==='share'){
    const p=postBy(S.shp);
    return `<h2 class="sh-title">Share</h2><div class="hs" style="gap:14px;margin:0 -20px 14px;padding:0 20px">${PEOPLE.slice(0,6).map(q=>`<button class="shp" data-a="shsend" data-v="${esc(q[0])}" ${S.sent&&S.sent[q[0]]?'disabled':''}>${pAv(q[2],q[0],56)}<span>${esc(q[0].split(' ')[0])}</span><em>${S.sent&&S.sent[q[0]]?svg('check','data-tg style="width:13px;height:13px;flex:none"')+'Sent':svg('send','data-tg style="width:13px;height:13px;flex:none"')+'Send'}</em></button>`).join('')}</div>
    <div style="display:grid;gap:8px"><button class="pay" data-a="shlink">${svg('link')}<span>Copy link</span></button><button class="pay" data-a="shnat">${svg('share')}<span>Share to...</span></button><button class="pay" data-a="shwapost">${svg('chat')}<span>WhatsApp</span></button></div>`;
  }
  if(t==='pmore'){
    const p=postBy(S.mp);if(!p)return '';const it=(ic,l,v,d)=>`<button class="mrow ${d?'dng':''}" data-a="pm" data-v="${v}">${svg(ic,'style="width:22px;height:22px"')}<span>${l}</span></button>`;
    if(S.sheet.sub==='report')return `<h2 class="sh-title">Report</h2><div class="mute" style="font-size:13px;margin-bottom:6px">Why are you reporting this post?</div>${['Spam','Nudity or sexual content','Hate speech or symbols','Violence or dangerous organizations','Scam or fraud','False information','I just do not like it'].map(r=>`<button class="mrow" data-a="preport" data-v="${r}"><span style="flex:1">${r}</span>${svg('arrow','style="width:16px;height:16px"')}</button>`).join('')}`;
    if(S.sheet.sub==='edit')return `<h2 class="sh-title">Edit caption</h2><textarea id="pcapt" maxlength="300" aria-label="Caption">${esc(p.cap)}</textarea><button class="btn" data-a="pcapsave" style="margin-top:12px">${svg('check','data-tg style="width:17px;height:17px;flex:none"')}Done</button>`;
    return isMe(p)?`${it('bookmark',S.psaved[p.id]?'Unsave':'Save','save')}${it('link','Copy link','link')}${it('share','Share','share')}${it('chat',p.nocomment?'Turn on commenting':'Turn off commenting','nocomm')}${it('gear','Edit caption','edit')}${it('x','Delete','delete',1)}`
     :`${it('bookmark',S.psaved[p.id]?'Unsave':'Save','save')}${it('link','Copy link','link')}${it('share','Share','share')}${it('userplus',S.follow[p.u]?'Unfollow '+esc(p.u):'Follow '+esc(p.u),'follow')}${it('x','Not interested','hide')}${it('flag','Report','report',1)}`;
  }
  return _sh2.apply(this,arguments);
};
/* profile: saved posts in the Saved page */
const _sav=savedPage;savedPage=function(){const r=_sav();const sp=S.posts.filter(p=>S.psaved[p.id]);
  if(sp.length)r.html=(r.html.includes('pempty')?'':r.html)+`<div class="shd hico">${hIc('grid','#ff5c7e')}Posts</div><div style="display:grid;gap:10px;padding:0 16px 14px">${sp.map(p=>`<div class="row" style="gap:12px;background:#fff;border-radius:var(--r-lg);padding:10px;box-shadow:var(--sh-sm)"><span style="position:relative;width:54px;height:54px;border-radius:14px;overflow:hidden;flex:none">${p.media?`<img src="${p.media}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">`:bg(p.g,p.img,160)}</span><span style="flex:1;min-width:0"><b style="display:block;font-size:14px">${esc(dispName(p))}</b><span class="mute" style="font-size:12px;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(p.cap)}</span></span></div>`).join('')}</div>`;
  return r};

/* Long photo carousels (up to 40 photos) only load the pictures around the one being viewed, so the feed stays light on phones. */
function lzFill(c){
  const i=Math.round(c.scrollLeft/Math.max(1,c.clientWidth));
  [...c.children].slice(i,i+3).forEach(d=>{const k=d.dataset&&d.dataset.lz;if(!k)return;d.removeAttribute('data-lz');d.innerHTML=bg(G[['a','b','c','d'][(+d.dataset.lg||0)]],k,900)})
}
