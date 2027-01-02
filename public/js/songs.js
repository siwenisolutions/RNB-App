/* The music pages, on our light screens: featured playlists, a fan of covers to flick through, round cards for the big
   playlists, numbered picks, and a wall of albums. Rows of songs come from playlists that
   Deezer's editors keep fresh (music.js), everything by an artist is one tap away, and the search goes through all the
   R&B, soul, reggae and dancehall in Apple's catalogue. Previews only: full songs play in Spotify, Apple Music or Deezer. */

/* ---------- the colours of a cover, so the player always matches what is playing ---------- */
const COVER={};
function coverOf(t){
  const k=t&&t.art;if(!k)return null;if(k in COVER)return COVER[k];COVER[k]=null;
  const im=new Image();im.crossOrigin='anonymous';
  im.onload=()=>{try{
    const n=24,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,n,n);
    /* the hue most of the picture's colour is in, strong colours counting more than greys */
    const d=x.getImageData(0,0,n,n).data,bin=Array.from({length:18},()=>[0,0,0]);let all=0;
    for(let i=0;i<d.length;i+=4){const r=d[i]/255,g=d[i+1]/255,b=d[i+2]/255,hi=Math.max(r,g,b),lo=Math.min(r,g,b),df=hi-lo;if(df<.06)continue;
      const h=(hi===r?((g-b)/df+6)%6:hi===g?(b-r)/df+2:(r-g)/df+4)*60,s=df/(1-Math.abs(hi+lo-1)||1),w=df*(.3+hi),q=bin[Math.floor(h/20)%18];q[0]+=w;q[1]+=h*w;q[2]+=Math.min(1,s)*w;all+=w}
    const top=bin.reduce((a,b)=>b[0]>a[0]?b:a);
    COVER[k]=all/(n*n)<.035?{h:0,s:0}:{h:Math.round(top[1]/top[0]),s:top[2]/top[0]};RDLMusic.onchange();
  }catch(e){}};
  im.src=k;return null;
}
/* --t: a light wash for the page. --a: the strong one, for buttons with black icons on them. */
function songVars(t){const c=coverOf(t);if(!c)return '--t:#e9e8ee;--a:#ffe95f';const s=Math.round(45+c.s*45);return c.s?`--t:hsl(${c.h} ${s}% 84%);--a:hsl(${c.h} ${Math.max(72,s)}% 68%)`:'--t:#dcdce2;--a:#ffe95f'}

/* ---------- pieces ---------- */
const songArt=t=>`<span class="sart">${svg('music')}${t.art?`<img src="${esc(RDLSec.safeUrl(t.art,RDLSec.MEDIA_HOSTS))}" alt="" loading="lazy">`:''}</span>`;
const eqBars='<i class="eq"><u></u><u></u><u></u></i>';
const songRow=(t,key)=>{const M=RDLMusic,on=M.cur===t.i;return `<button class="srw ${on?'on':''} ${on&&M.playing?'':'still'}" data-a="track" data-v="${t.i}${typeof key==='string'?'~'+esc(key):''}" aria-label="${on&&M.playing?'Pause':'Play'} ${esc(t.title)} by ${esc(t.artist)}">${songArt(t)}<span class="srt"><b>${on?eqBars:''}${esc(t.title)}</b><em>${t.explicit?'<u>E</u>':''}${esc(t.artist)}</em></span>${svg(on&&M.playing?'pause':'play')}</button>`};
const cover=(act,v,im,n,d,round)=>`<button class="scv ${round?'round':''}" data-a="${act}" data-v="${v}">${im}<b>${n}</b><em>${d}</em></button>`;
const songAt=i=>({...RDLMusic.tracks[i],i});
/* key (see M.shelf), kind of music, name, line under it */
const SHELVES=[
  ['p2021225582','rnb','Fresh R&B','New songs every week'],['p3120984686','dancehall','Dancehall','The biggest riddims'],['p1999466402','rnb','R&B hits','What everyone plays'],
  ['p5752833402','dancehall','Zim dancehall','From right here'],['p1699545511','rnb','R&B rewind','The ones you know by heart'],['p2021626162','rnb','2000s R&B','Early 2000s'],
  ['p10560864442','dancehall','Bashment','For the dance floor'],['p15102274843','rnb','90s R&B','Old school'],['p4975764148','rnb','Slow jams','Late at night'],
  ['p1503415633','dancehall','Reggae hits','Easy and warm'],['p888509571','rnb','R&B club jams','Turn it up'],['p3196481502','rnb','Chill R&B','Take it slow'],
  ['p2042023484','dancehall','New reggae','Just out'],['p1314725125','rnb','R&B essentials','Start here'],['p1786922822','rnb','R&B new gen','The next names'],
  ['p2448918882','dancehall','Reggae essentials','The classics'],['p2221494902','dancehall','80s reggae','Lovers rock and roots']];
/* the first ten are shown on the Music page, all of them on the View all page */
const NAMES=['Usher','SZA','Beyoncé','Chris Brown','Tems','Vybz Kartel','Popcaan','Sean Paul','Winky D','Killer T','Mary J. Blige','Summer Walker','Brent Faiyaz','H.E.R.','Aaliyah','TLC','Boyz II Men','Jodeci','SWV','Ashanti','Ne-Yo','Trey Songz','Jazmine Sullivan','Alicia Keys','Shenseea','Spice','Beenie Man','Buju Banton','Shaggy','Konshens','Busy Signal','Mavado','Koffee','Freeman HKD','Seh Calaz','Soul Jah Love','Enzo Ishall','Nutty O','Holy Ten'];
const nameBtns=l=>l.map(n=>`<button data-a="musfind" data-v="${esc(n)}">${esc(n)}</button>`).join('');
const openArtists=()=>openPage('pnms',()=>({title:'Artists',html:`<div class="sgl">${secHead('user','All artists','','','','Tap a name to find their songs')}<div class="nms">${nameBtns([...NAMES].sort((a,b)=>a.localeCompare(b)))}</div></div>`}));

/* ---------- the first page ---------- */
S.msq='';S.msn=30;
function musicHTML(){
  const M=RDLMusic,segs=[['all','All'],['rnb','R&B'],['dancehall','Dancehall']],mine=g=>S.mf==='all'||g===S.mf;
  const head=`${secHead('search','Search','','','','Look up any R&amp;B or dancehall song or artist')}${askBar('musq','Search songs and artists','Search R&B and dancehall songs and artists',S.msq,'enterkeyhint="search"')}${feedBtns()}`;
  if(S.msq.trim())return `<div class="spf">${head}<div id="musres">${findHTML()}</div></div>`;
  const lists=PLAYLISTS.filter(p=>mine(p.k)),T=M.top.map(songAt).filter(t=>mine(t.genre));
  const wait=(n,r)=>Array(n).fill(`<span class="skel scv ${r?'round':''}"><span class="sart"></span></span>`).join('');
  const shelves=SHELVES.filter(s=>mine(s[1])),who=[],seen={};
  shelves.forEach(([k])=>M.shelf(k).idx.forEach(i=>{const t=M.tracks[i];if(t.aid&&t.apic&&!seen[t.aid]){seen[t.aid]=1;who.push(t)}}));
  const row=([k,,n,d])=>{const s=M.shelf(k);if(s.state==='err')return '';
    return `<section data-shelf="${k}">${secHead('music',esc(n),'songs',k,'See all',esc(d))}<div class="rail">${s.idx.length?s.idx.slice(0,14).map(songAt).map(t=>cover('track',t.i+'~'+k,songArt(t),esc(t.title),esc(t.artist))).join(''):wait(3)}</div></section>`};
  const artists=who.length?`<section>${secHead('user','Popular artists','','','','Tap a face for all their songs')}<div class="rail">${who.slice(0,24).map(t=>cover('artist',t.aid,songArt({art:t.apic}),esc(t.artist),'Artist',true)).join('')}</div></section>`:'';
  const [fresh,...rest]=shelves,hot=rest.slice(0,5),rows=rest.slice(5),albs=albumsOf(shelves);
  setTimeout(watchShelves,80);
  return `<div class="spf rise" style="--i:1">${head}
  <div class="htags">${segs.map(([c,l])=>`<button class="${S.mf===c?'on':''}" data-a="mf" data-v="${c}" aria-pressed="${S.mf===c}">${esc(l)}</button>`).join('')}</div>
  ${secHead('sparkle','Made for our nights','','','','Playlists that play in full with Spotify')}<div class="rail ftr">${lists.map(featCard).join('')}</div>
  ${secHead('user','More artists','artists','',undefined,'Tap a name to find their songs')}<div class="nms">${nameBtns(NAMES.slice(0,10))}</div>
  ${fanHTML(fresh)}
  ${secHead('bolt','Hot today','','','','Big playlists, kept fresh by music editors')}<div class="rail">${hot.map(roundCard).join('')}</div>
  ${T.length?secHead('heart','Our picks','','','','The songs we never leave out')+`<div class="rail">${T.map(pickCard).join('')}</div>`:''}
  ${artists}
  ${albs.length>5?secHead('disc','Albums','albums','',undefined,'Tap a cover to hear what is on it')+`<div class="alw rise">${albs.slice(0,9).map(albCard).join('')}</div>`:''}
  ${rows.map(row).join('')}
  ${shelves.some(s=>M.shelf(s[0]).state!=='err')?'':`<div class="mnote"><b>Songs could not load</b><span>Check your connection and try again.</span><button class="btn" data-a="musicretry">${svg('refresh')}Try again</button></div>`}
  <p class="spn">Songs are 30-second previews from Apple Music and Deezer. Full songs play in Spotify, Apple Music or Deezer.</p></div>`;
}

/* A playlist of ours: its words above a wide photo of our nights. */
const featCard=p=>`<button class="ftc" data-a="plopen" data-v="${p.id}" aria-label="Open the playlist ${esc(p.n)}"><small>Our playlist</small><b>${esc(p.n)}</b><em>${p.k==='rnb'?'R&amp;B':'Dancehall'}</em><span class="fti">${bg(p.g,p.img,700)}<i>${esc(p.d)}</i><u>${svg('play')}</u></span></button>`;

/* The fan: covers of the freshest playlist spread like cards in a hand. Tap or swipe to bring one to the front. */
S.fan=0;let fanCur=-1;
const fanList=()=>{const s=SHELVES.find(x=>S.mf==='all'||x[1]===S.mf);return RDLMusic.shelf(s[0]).idx.slice(0,15)};
function fanHTML([k,,n,d]){
  const M=RDLMusic,L=fanList(),s=M.shelf(k);if(s.state==='err')return '';
  /* when the music moves on by itself, the fan follows */
  if(M.cur!==fanCur){fanCur=M.cur;const at=L.indexOf(M.cur);if(at>=0)S.fan=at}
  const f=Math.min(S.fan,Math.max(0,L.length-1)),t=L.length?songAt(L[f]):null,on=t&&M.cur===t.i&&M.playing;
  return `<section data-shelf="${k}">${secHead('music',esc(n),'songs',k,'See all',esc(d)+', swipe the covers')}
  <div class="fan" id="fan">${L.map((i,x)=>{const n=L.length,o=n>6?(x-f+n+(n>>1))%n-(n>>1):x-f,c=songAt(i);return `<button class="${Math.abs(o)>3?'off':''}" style="--o:${o};--d:${Math.abs(o)};z-index:${20-Math.abs(o)}" data-a="fan" data-v="${x}" ${Math.abs(o)>3?'tabindex="-1" aria-hidden="true"':''} aria-label="${esc(c.title)} by ${esc(c.artist)}">${bigArt(c)}</button>`}).join('')||'<span class="skel"></span>'}</div>
  <div class="fnt">${t?`<em>${esc(t.artist)}</em><b>${esc(t.title)}</b><small>${esc(t.album||'Single')} · ${f+1} of ${L.length}</small>`:'<em>Loading songs</em><b>&nbsp;</b><small>&nbsp;</small>'}</div>
  <div class="fnc"><button data-a="fanstep" data-v="-1" aria-label="Previous song">${svg('prev')}</button><button class="main" data-a="fan" data-v="${f}" aria-label="${on?'Pause':'Play'}">${svg(on?'pause':'play')}</button><button data-a="fanstep" data-v="1" aria-label="Next song">${svg('next')}</button></div>
  ${t?`<a class="fns" href="https://open.spotify.com/search/${encodeURIComponent(t.artist+' '+t.title)}" target="_blank" rel="noopener noreferrer">${svg('ext')}Full song on Spotify</a>`:''}</section>`;
}
function fanTo(x,play){const L=fanList(),M=RDLMusic;if(!L.length)return;S.fan=x=(x%L.length+L.length)%L.length;if(play){fanCur=L[x];M.toggle(L[x],L)}else rerender()}
let fanX=null,fanSwiped=0;
document.addEventListener('pointerdown',e=>{fanX=e.target.closest('#fan')?[e.clientX,e.clientY]:null},true);
document.addEventListener('pointerup',e=>{if(!fanX)return;const x=e.clientX-fanX[0];fanX=null;if(Math.abs(x)<30)return;fanSwiped=Date.now();fanTo(S.fan-Math.sign(x)*Math.max(1,Math.round(Math.abs(x)/90)),RDLMusic.playing&&fanList().includes(RDLMusic.cur))},true);
document.addEventListener('dragstart',e=>{if(e.target.closest&&e.target.closest('#fan'))e.preventDefault()});

/* A big playlist as a round cover with the faces of the people on it. */
function roundCard([k,g,n,d]){
  const s=RDLMusic.shelf(k);if(s.state==='err')return '';
  const L=s.idx.map(songAt),f=[],seen={};L.forEach(t=>{if(t.apic&&!seen[t.aid]&&f.length<4){seen[t.aid]=1;f.push(t)}});
  return `<button class="rdc" data-shelf="${k}" data-a="songs" data-v="${k}" aria-label="Open ${esc(n)}"><span class="rdi">${songArt({art:L[0]?L[0].art:''})}${f.slice(1).map((t,x)=>`<img class="f${x}" src="${esc(t.apic)}" alt="" loading="lazy">`).join('')}<u>${svg('play')}Play</u></span><small>${g==='rnb'?'R&amp;B':'Dancehall'} playlist</small><b>${esc(n)}</b><em>${esc(d)}</em></button>`;
}
const pickCard=(t,x)=>{const M=RDLMusic,on=M.cur===t.i&&M.playing;return `<button class="pkc" data-a="track" data-v="${t.i}" aria-label="${on?'Pause':'Play'} ${esc(t.title)} by ${esc(t.artist)}">${bigArt(t)}<i>${x+1}</i><u>${svg(on?'pause':'play')}</u><span><b>${esc(t.title)}</b><em>${esc(t.artist)}</em></span></button>`};

/* ---------- the wall of albums ---------- */
function albumsOf(shelves){const M=RDLMusic,seen={},out=[];shelves.forEach(([k])=>M.shelf(k).idx.forEach(i=>{const t=M.tracks[i];if(t.alb&&t.art&&!seen[t.alb]){seen[t.alb]=1;out.push(t)}}));return out}
const albCard=t=>`<button data-a="album" data-v="${t.alb}" aria-label="${esc(t.album)} by ${esc(t.artist)}">${songArt(t)}</button>`;
const alb={tab:'albums',q:'',az:false,big:false,w:null,at:0};
function albumsHTML(){
  const q=alb.q.trim().toLowerCase(),has=(...x)=>!q||x.join(' ').toLowerCase().includes(q),by=f=>(a,b)=>f(a).localeCompare(f(b));
  let l,h;
  if(alb.tab==='albums'){l=albumsOf(SHELVES).filter(t=>has(t.album,t.artist));if(alb.az)l.sort(by(t=>t.album));
    h=l.map(t=>alb.big?`<button data-a="album" data-v="${t.alb}">${songArt(t)}<b>${esc(t.album)}</b><em>${esc(t.artist)}</em></button>`:albCard(t)).join('')}
  else{l=SHELVES.filter(s=>has(s[2],s[3]));if(alb.az)l=[...l].sort(by(s=>s[2]));
    h=l.map(s=>`<button data-shelf="${s[0]}" data-a="songs" data-v="${s[0]}" aria-label="${esc(s[2])}">${songArt({art:(RDLMusic.tracks[RDLMusic.shelf(s[0]).idx[0]]||{}).art})}<b>${esc(s[2])}</b>${alb.big?`<em>${esc(s[3])}</em>`:''}</button>`).join('')}
  return `<div class="abt"><button class="circ" data-a="albsort" aria-pressed="${alb.az}" aria-label="${alb.az?'Stop sorting A to Z':'Sort A to Z'}">${svg('sort')}</button><div class="abs">${[['albums','Albums'],['lists','Playlists']].map(([c,n])=>`<button class="${alb.tab===c?'on':''}" data-a="albtab" data-v="${c}" aria-pressed="${alb.tab===c}">${n}</button>`).join('')}</div><button class="circ" data-a="albbig" aria-pressed="${alb.big}" aria-label="${alb.big?'Smaller covers':'Bigger covers with names'}">${svg('grid')}</button></div>
  ${askBar('albq','Search albums and playlists','Search albums and playlists',alb.q)}
  <p class="abn">${l.length} ${alb.tab==='albums'?'albums':'playlists'}${alb.az?', A to Z':''}</p>
  ${l.length?`<div class="alw ${alb.big?'big':''} ${alb.tab}">${h}</div>`:nothing('disc','Nothing found','Try another name.')}`;
}
/* every scroll towards the end reads one more playlist, which brings new albums */
function albMore(){const s=SHELVES[alb.at];if(!s)return;alb.at++;if(RDLMusic.shelf(s[0]).state==='idle')RDLMusic.more(s[0],s[1],25);else albMore()}
function albFresh(){const b=alb.w&&pages.some(x=>x.key==='palb')&&alb.w.querySelector('.pbody');if(b)patch(b,albumsHTML())}
function openAlbums(){
  alb.q='';const pg=openPage('palb',()=>({title:'',html:albumsHTML()}),{still:true});alb.w=pg.w;pg.w.classList.add('spot');pg.w.setAttribute('aria-label','Albums and playlists');
  alb.at=0;for(let i=0;i<6;i++)albMore();
  pg.w.querySelector('.pbody').addEventListener('scroll',e=>{const b=e.target;if(b.scrollHeight-b.scrollTop-b.clientHeight<500)albMore()},{passive:true});
}
document.addEventListener('input',e=>{if(e.target.id==='albq'){alb.q=RDLSec.clean(e.target.value,60);albFresh()}});

/* A row is asked for only when it is about to be seen, to save people's data. */
let shelfIO=null;
function watchShelves(){
  if(shelfIO)shelfIO.disconnect();if(!curEl||S.screen!=='feed'||S.fview!=='music')return;
  shelfIO=new IntersectionObserver(l=>l.forEach(e=>{if(!e.isIntersecting)return;const k=e.target.dataset.shelf,s=SHELVES.find(x=>x[0]===k);shelfIO.unobserve(e.target);if(s&&RDLMusic.shelf(k).state==='idle')RDLMusic.more(k,s[1],25)}),{root:curEl,rootMargin:'300px'});
  curEl.querySelectorAll('[data-shelf]').forEach(e=>{if(RDLMusic.shelf(e.dataset.shelf).state==='idle')shelfIO.observe(e)});
}

/* ---------- search ---------- */
const findKey=()=>'q'+S.msq.trim().toLowerCase();
function findHTML(){
  const k=findKey(),s=RDLMusic.shelf(k);
  if(!s.idx.length)return s.state==='ok'?nothing('music','No songs found','Check the spelling, or try the artist’s name. Only R&B, soul, reggae and dancehall are here.'):s.state==='err'?`<div class="mnote"><b>The search did not work</b><span>Check your connection and try again.</span><button class="btn" data-a="musicretry">${svg('refresh')}Try again</button></div>`:`<p class="mute mwait">Searching…</p>`;
  return s.idx.slice(0,S.msn).map(i=>songRow(songAt(i),k)).join('')+(s.idx.length>S.msn?`<button class="btn sec mmore" data-a="musmore">Show more</button>`:'');
}
let findT=0;
document.addEventListener('input',e=>{if(e.target.id!=='musq')return;S.msq=RDLSec.clean(e.target.value,60);S.msn=30;clearTimeout(findT);
  if(!S.msq.trim())return rerender();const r=document.getElementById('musres');if(!r)rerender();else r.innerHTML=findHTML();
  findT=setTimeout(()=>{const k=findKey();if(S.msq.trim().length>1)RDLMusic.more(k)},450)});

/* ---------- every song in a playlist, or by an artist ---------- */
let songsPg=null;
function songsHTML(){
  const p=songsPg,M=RDLMusic,s=M.shelf(p.key),L=s.idx.map(songAt),f=L[0]||{};
  return `<div class="plh" style="${songVars(p.art?{art:p.art}:f)}">${songArt({art:p.art||f.art||''})}<h1>${esc(p.t)}</h1><p>${esc(p.d||'')}</p><div class="row plb"><button class="btn" data-a="songsplay" ${L.length?'':'disabled'}>${svg('play')}Play</button><button class="btn sec" data-a="songsplay" data-v="shuffle" ${L.length?'':'disabled'}>${svg('shuf')}Shuffle</button></div></div>
  <div class="sgl">${L.map(t=>songRow(t,p.key)).join('')}${s.state==='err'?'<p class="mute mwait">These songs could not load. Check your connection.</p>':s.end?'':'<p class="mute mwait">Loading songs…</p>'}</div>`;
}
function songsFresh(){const b=songsPg&&pages.some(x=>x.key==='psongs')&&songsPg.w.querySelector('.pbody');if(b)patch(b,songsHTML())}
function openSongs(o){
  songsPg=o;const pg=openPage('psongs',()=>({title:'',html:songsHTML()}),{still:true});o.w=pg.w;pg.w.classList.add('spot');pg.w.setAttribute('aria-label',o.t);
  if(!RDLMusic.shelf(o.key).idx.length)RDLMusic.more(o.key,o.g);
  pg.w.querySelector('.pbody').addEventListener('scroll',e=>{const b=e.target;if(b.scrollHeight-b.scrollTop-b.clientHeight<700)RDLMusic.more(o.key,o.g)},{passive:true});
}
/* One of our Spotify playlists. The songs come from Spotify's own player, so the page is drawn once and left alone. */
function openPlaylist(id){
  const p=PLAYLISTS.find(x=>x.id===id);if(!p)return;if(RDLMusic.playing)RDLMusic.toggle();
  const pg=openPage('ppl',()=>({title:'',html:`<div class="plh"><span class="sart">${bg(p.g,p.img,700)}</span><h1>${esc(p.n)}</h1><p>${esc(p.d)}</p><a class="btn" href="https://open.spotify.com/playlist/${p.id}" target="_blank" rel="noopener noreferrer">${svg('ext')}Open in Spotify</a></div>
    <iframe title="${esc(p.n)} on Spotify" src="https://open.spotify.com/embed/playlist/${p.id}?utm_source=generator" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe><p class="spn">Sign in to Spotify in the player to hear full songs.</p>`}),{still:true});
  pg.w.classList.add('spot');pg.w.setAttribute('aria-label',p.n);
}
Object.assign(A,{
  fan:v=>{if(Date.now()-fanSwiped<350)return;v=+v;fanTo(v,v===S.fan||RDLMusic.playing)},
  fanstep:v=>fanTo(S.fan+ +v,RDLMusic.playing),
  artists:openArtists,albums:openAlbums,albsort:()=>{alb.az=!alb.az;albFresh()},albbig:()=>{alb.big=!alb.big;albFresh()},
  albtab:v=>{alb.tab=v;if(v==='lists')SHELVES.forEach(s=>{if(RDLMusic.shelf(s[0]).state==='idle')RDLMusic.more(s[0],s[1],25)});albFresh()},
  album:id=>{const t=RDLMusic.tracks.find(x=>x.alb===+id);if(t)openSongs({key:'b'+t.alb,g:t.genre,t:t.album,d:t.artist,art:t.art.replace('250x250','500x500')})},
  plopen:openPlaylist,
  songs:k=>{const s=SHELVES.find(x=>x[0]===k);if(s)openSongs({key:k,g:s[1],t:s[2],d:s[3]})},
  artist:id=>{const t=RDLMusic.tracks.find(x=>x.aid===+id);if(t)openSongs({key:'a'+t.aid,g:t.genre,t:t.artist,d:'Artist',art:t.apic.replace('250x250','500x500')})},
  songsplay:v=>{const M=RDLMusic,l=M.shelf(songsPg.key).idx;if(!l.length)return;M.shuffle=v==='shuffle';const i=v==='shuffle'?l[Math.floor(Math.random()*l.length)]:l[0];M.cur===i?M.toggle():M.play(i,l)},
  musfind:n=>{if(pages.length)closePage(true);S.msq=n;S.msn=30;RDLMusic.more(findKey());rerender();curEl.scrollTop=0},
  musmore:()=>{S.msn+=40;const r=document.getElementById('musres');if(r)r.innerHTML=findHTML()},
  musicretry:()=>{const M=RDLMusic;Object.values(M.shelves).forEach(s=>{if(s.state==='err'){s.state='idle';s.end=false}});if(S.msq.trim())M.more(findKey());if(M.state!=='ok'){M.state='idle';M.load()}rerender()}
});
