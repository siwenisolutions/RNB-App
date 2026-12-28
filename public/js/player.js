/* The full-screen player: the controls first, then the song's live chat, lyrics, the artist and the song's details.
   "Live chat" opens the listening room: the song on top, everyone's messages under it in colours of their own, and how many people are there.
   Messages are ordinary comments on the song (social.js), passed on at once by the website's rooms (room.js there). */
const slugify=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s*[([].*?[)\]]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
/* One chat per song, whichever service the preview comes from */
const songKey=t=>('s-'+slugify(t.artist)+'-'+slugify(t.title)).slice(0,48);
const nowTrack=()=>RDLMusic.tracks[RDLMusic.cur];
const nowSheet=()=>S.sheet&&(S.sheet.type==='player'||S.sheet.type==='room')?S.sheet.type:'';
const hereL=()=>!room.n?'Live chat':room.n===1?'Just you here':room.n+' listening';
const bigArt=t=>songArt({...t,art:String(t.art||'').replace('300x300','600x600').replace('250x250','500x500')});
const chatOf=t=>(S.comments[songKey(t)]||[]).filter(c=>c.mine||!S.blocked[nameOf(c.author)]);

/* ---------- the live line ---------- */
const room={ws:null,key:'',n:0,tries:0};
function roomSync(){
  const t=nowSheet()&&nowTrack(),key=t?songKey(t):'';if(key===room.key)return;
  clearInterval(room.beat);clearTimeout(room.again);room.key=key;room.n=0;room.tries=0;if(room.ws){const w=room.ws;room.ws=null;try{w.close(1000)}catch(e){}}
  if(!key)return;S.cmt=key;roomJoin();loadComments(key).then(()=>roomPaint(true));songAbout(t);
}
function roomJoin(){
  const key=room.key;let w;try{w=new WebSocket(SITE_ORIGIN.replace(/^http/,'ws')+'/api/app/listen?song='+encodeURIComponent(key))}catch(e){return}
  room.ws=w;
  w.onopen=()=>{room.tries=0;clearInterval(room.beat);room.beat=setInterval(()=>{if(w.readyState===1)w.send('ping')},45000)};
  w.onmessage=e=>{if(w!==room.ws||e.data==='pong')return;let d;try{d=JSON.parse(e.data)}catch(x){return}
    if(typeof d.n==='number')room.n=d.n;const l=S.comments[key]||(S.comments[key]=[]);
    if(d.say&&!l.some(c=>c.id===d.say.id)){const me=S.who&&d.say.author.id===S.who.id;l.push(me?{...d.say,mine:true}:d.say);roomPaint(true)}
    else{if(d.gone)S.comments[key]=l.filter(c=>c.id!==d.gone);roomPaint()}};
  w.onclose=()=>{if(w!==room.ws)return;clearInterval(room.beat);room.ws=null;room.n=0;roomPaint();
    if(room.key===key&&room.tries<6)room.again=setTimeout(()=>{if(room.key!==key)return;roomJoin();loadComments(key).then(()=>roomPaint())},Math.min(30000,1500*2**room.tries++))};
}
function roomPaint(down){if(!nowSheet())return;const l=document.getElementById('rmsgs'),low=l&&l.scrollHeight-l.scrollTop-l.clientHeight<120;refreshSheet();const n=document.getElementById('rmsgs');if(n&&(down&&low||down&&!room.seen)){n.scrollTop=n.scrollHeight;room.seen=1}}
/* The same song goes round while people are talking about it */
RDLMusic.looping=()=>nowSheet()==='room';

/* ---------- about the song and the artist ---------- */
const about={};
async function songAbout(t){const k=songKey(t);if(about[k])return;about[k]={};about[k]=await RDLMusic.about(t);if(nowSheet())refreshSheet()}
const outLink=(u,t)=>`<a class="pil" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${t}${svg('ext')}</a>`;
function songCards(t){
  const i=about[songKey(t)]||{},a=i.artist,q=encodeURIComponent(t.artist+' '+t.title),c=chatOf(t).slice(-2),facts=[['Album',t.album],['Released',t.year],['Genre',t.kind||(t.genre==='rnb'?'R&B':t.genre==='dancehall'?'Dancehall':'')]].filter(f=>f[1]);
  return `<section class="pcd pch"><div class="row between"><h3>${svg('chat')}Live chat</h3><button class="va" data-a="room">Open</button></div>
    ${c.map(m=>chatLine(m,true)).join('')||'<p>Nobody has said anything about this song yet.</p>'}<button class="psay" data-a="room" data-v="say">Say something about this song</button></section>
  <section class="pcd ply" style="${songVars(t)}"><h3>${svg('txt')}Lyrics</h3><p>Follow the words to ${esc(t.title)}.</p>${outLink('https://www.musixmatch.com/search?query='+q,'Read the lyrics on Musixmatch')}</section>
  ${a?`<section class="pcd par">${a.pic?`<img src="${esc(a.pic)}" alt="${esc(a.name)}" loading="lazy">`:''}<div><h3>About the artist</h3><b>${esc(a.name)}</b>${a.fans?`<em>${a.fans.toLocaleString('en-US')} fans on Deezer</em>`:''}${i.bio?`<p>${esc(i.bio)}</p>${outLink(i.wiki,'More on Wikipedia')}`:''}</div></section>`:''}
  ${i.top&&i.top.length?`<section class="pcd"><h3>${svg('music')}More from ${esc(t.artist)}</h3>${i.top.map((x,n)=>`<button class="srw" data-a="pmoreby" data-v="${n}" aria-label="Play ${esc(x.title)}">${songArt(x)}<span class="srt"><b>${esc(x.title)}</b><em>${esc(x.album||x.artist)}</em></span>${svg('play')}</button>`).join('')}</section>`:''}
  <section class="pcd"><h3>${svg('disc')}About this song</h3>${facts.map(([l,v])=>`<div class="row between pfa2"><span>${l}</span><b>${esc(String(v))}</b></div>`).join('')}${t.link?outLink(t.link,'Hear the full song in '+(/deezer/.test(t.link)?'Deezer':'Apple Music')):''}</section>`;
}

/* ---------- the listening room ---------- */
function chatLine(c,short){
  const n=c.mine?(S.as?OFFICIAL.name:S.prof.handle):nameOf(c.author),off=c.author.official,star=off||c.dj;
  return `<div class="rml ${star?'star':'b'+hsh(n)%5}">${c.mine&&!S.as?avatar(38,false):pAv(gradFor(n),n,38)}<div><b ${c.mine?'':`data-a="puser" data-v="${esc(n)}"`}>${off?esc(n)+tick(n):'@'+esc(c.author.handle||n)}${c.dj?'<u>DJ</u>':''}</b><p>${short?esc(c.text):rich(c.text)}</p>${short?'':`<small>${ago(Date.parse(c.at))}<button data-a="${c.mine||S.as?'cdel':'creport'}" data-v="${c.id}">${c.mine||S.as?'Delete':'Report'}</button></small>`}</div></div>`;
}
const bars=t=>{let h=hsh(songKey(t));return Array.from({length:42},()=>{h=(h*1103515245+12345)>>>0;return `<i style="height:${24+h%76}%"></i>`}).join('')};
function roomHTML(t){
  const M=RDLMusic,k=songKey(t),l=S.comments[k],msgs=chatOf(t),f=Math.min(1,M.time/(M.dur||30))*100,b=bars(t),on=isLiked(k);
  return `<div class="rmw" style="${songVars(t)}"><div class="rmh">${bigArt(t)}<div class="rmt"><button data-a="roomback" aria-label="Back to the player">${svg('back')}</button><span class="rmn" role="status">${svg('user')}${hereL()}</span><button data-a="shtrack" aria-label="Share song">${svg('up2')}</button></div>
    <div class="rmi"><b>${esc(t.title)}</b><em>${esc(t.artist)}</em><div class="rmp"><button data-a="ptoggle" aria-label="${M.playing?'Pause':'Play'}">${svg(M.playing?'pause':'play')}</button><span class="wf" id="wf" style="--v:${f}%"><span>${b}</span><span>${b}</span><input id="pseek" type="range" min="0" max="1000" value="${Math.round(f*10)}" aria-label="Seek"></span><span id="ptime">${mmss(M.time)}</span></div></div></div>
  <div class="rms" id="rmsgs"><h3>Live chat</h3>${!l?'<p class="rme">Loading the chat...</p>':msgs.map(c=>chatLine(c)).join('')||'<p class="rme">Be the first to say something about this song.</p>'}</div>
  <div class="rmb"><input id="rin" placeholder="${RDLAuth.token()?'Say something':'Log in to say something'}" aria-label="Say something" maxlength="300" autocomplete="off" enterkeyhint="send"><button data-a="roomlike" class="${on?'on':''}" aria-label="Like this song" aria-pressed="${on}">${svg('heart')}</button><button data-a="roomsay" class="go" aria-label="Send">${svg('up')}</button></div></div>`;
}
function playerHTML(t){
  const M=RDLMusic,f=Math.min(1,M.time/(M.dur||30));
  return `<div class="npb" style="${songVars(t)}"></div><div class="npm1" style="${songVars(t)}">
    <div class="npt"><button data-a="close" aria-label="Minimise player">${svg('chev')}</button><button class="npl2" data-a="room">${svg('chat')}${hereL()}</button><button data-a="shtrack" aria-label="Share song">${svg('share')}</button></div>
    <div class="npa" id="npa">${bigArt(t)}</div>
    <div class="npi"><span><b>${esc(t.title)}</b><em>${t.explicit?'<u>E</u>':''}${esc(t.artist)}</em></span><button data-a="pstop" aria-label="Stop and close player">${svg('x')}</button></div>
    <input id="pseek" class="rng" type="range" min="0" max="1000" value="${Math.round(f*1000)}" aria-label="Seek" style="--v:${f*100}%"><div class="row between npm"><span id="ptime">${mmss(M.time)}</span><span>${M.status==='loading'?'Loading':M.status==='tap'?'Tap play to start':'30-second preview'}</span><span id="prem">-${mmss(Math.max(0,(M.dur||30)-M.time))}</span></div>
    <div class="npc"><button data-a="pshuf" class="${M.shuffle?'on':''}" aria-label="Shuffle" aria-pressed="${!!M.shuffle}">${svg('shuf')}</button><button data-a="pprev" aria-label="Previous">${svg('prev')}</button><button data-a="ptoggle" class="main" aria-label="${M.playing?'Pause':'Play'}">${svg(M.playing?'pause':'play')}</button><button data-a="pnext" aria-label="Next">${svg('next')}</button><button data-a="prep" class="${M.repeat?'on':''}" aria-label="Repeat this song" aria-pressed="${!!M.repeat}">${svg('rep')}</button></div></div>
    ${songCards(t)}`;
}
const _shN=sheetHTML;sheetHTML=function(){const k=nowSheet();if(!k)return _shN.apply(this,arguments);const t=nowTrack();return !t?'':k==='room'?roomHTML(t):playerHTML(t)};
const _osN=openSheet;openSheet=function(){const r=_osN.apply(this,arguments);roomSync();return r};
const _csN=closeSheet;closeSheet=function(){const r=_csN.apply(this,arguments);setTimeout(()=>{if(!nowSheet())roomSync()},350);return r};
const _pcN=paintComments;paintComments=function(){_pcN.apply(this,arguments);if(nowSheet())refreshSheet()};
Object.assign(I,{txt:'<path d="M4 6h16M4 10h11M4 14h16M4 18h9"/>',disc:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.500"/>',up2:'<path d="M12 15V4M8 7.500 12 3.500l4 4M5 12v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>'});
async function roomSay(){
  const i=document.getElementById('rin'),t=nowTrack();if(!i||!t||needAccount())return;const k=songKey(t),text=RDLSec.clean(i.value,300,true);if(!text)return i.focus();
  const sp=RDLSec.spam(text);if(sp)return fail(sp);i.value='';room.seen=0;
  const r=await social('/comments',{post:k,text});if(!r){if(document.getElementById('rin'))document.getElementById('rin').value=text;return}
  const l=S.comments[k]||(S.comments[k]=[]),had=l.find(c=>c.id===r.comment.id);if(had)had.mine=true;else l.push(r.comment);S.commented++;roomPaint(true);
}
Object.assign(A,{
  room:v=>{room.seen=0;openSheet('room');roomPaint(true);if(v==='say'&&RDLAuth.token())setTimeout(()=>{const i=document.getElementById('rin');if(i)i.focus()},480)},
  roomback:()=>openSheet('player'),roomsay:roomSay,
  roomlike:async()=>{const t=nowTrack();if(!t)return;const k=songKey(t);if(await setLike(k,!isLiked(k)))refreshSheet()},
  pmoreby:v=>{const t=nowTrack(),x=t&&(about[songKey(t)]||{}).top[+v];if(x){playTrack(x);const b=document.querySelector('.np .sbody');if(b)b.parentNode.scrollTop=0}}
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='rin'){e.preventDefault();roomSay()}});
