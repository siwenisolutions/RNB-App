/* 30-second previews from Apple Music and Deezer (their public, promotional previews): the songs on the first page,
   playlists kept fresh by Deezer's R&B and reggae editors, everything by an artist, and a search of the R&B, soul,
   reggae and dancehall in Apple's catalogue. We never host or download full songs. */
const RDLMusic=(function(){
  const SONGS=[
    ['Brent Faiyaz','Dead Man Walking','rnb'],['SZA','Kill Bill','rnb'],['Summer Walker','Playing Games','rnb'],['Usher','Yeah','rnb'],
    ['Beyonce','Love On Top','rnb'],['Daniel Caesar','Best Part','rnb'],['Chris Brown','Under The Influence','rnb'],
    ['Sean Paul','Temperature','dancehall'],['Koffee','Toast','dancehall'],['Shaggy','Boombastic','dancehall'],['Spice','So Mi Like It','dancehall'],['Beenie Man','Who Am I','dancehall']
  ];
  const QUERIES=SONGS.map(([a,t,g])=>[a+' '+t,g]);
  /* tracks: every song seen so far, only ever added to, so a song keeps its number. top: the songs on the first page.
     list: the songs playing goes through. */
  const M={tracks:[],top:[],list:null,state:'idle',cur:-1,playing:false,time:0,dur:30,onchange:()=>{},ontick:()=>{}};
  const audio=new Audio();audio.preload='none';
  function jsonp(url){
    return new Promise((res,rej)=>{
      const cb='itcb'+Math.random().toString(36).slice(2);
      const s=document.createElement('script');
      const done=()=>{delete window[cb];s.remove();clearTimeout(t)};
      const t=setTimeout(()=>{done();rej(new Error('timeout'))},9000);
      window[cb]=d=>{done();res(d)};
      s.onerror=()=>{done();rej(new Error('network'))};
      s.src=url+'&callback='+cb;document.head.appendChild(s);
    });
  }
  const withTimeout=(p,ms)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),ms))]);
  const fromItunes0=r=>r&&r.previewUrl?{id:'i'+r.trackId,title:r.trackName,artist:r.artistName,art:(r.artworkUrl100||'').replace('100x100','300x300'),url:r.previewUrl,link:r.trackViewUrl,explicit:r.trackExplicitness==='explicit',album:r.collectionName,year:String(r.releaseDate||'').slice(0,4),kind:r.primaryGenreName}:null;
  const fromDeezer0=r=>r&&r.preview?{id:'d'+r.id,title:r.title_short||r.title,artist:r.artist&&r.artist.name,art:r.album&&(r.album.cover_medium||r.album.cover),url:r.preview,link:r.link,explicit:!!r.explicit_lyrics,album:r.album&&r.album.title,year:'',kind:'',aid:r.artist&&+r.artist.id||0,alb:r.album&&+r.album.id||0,apic:r.artist&&r.artist.picture_medium||''}:null;
  /* Never trust third-party API data: plain-text titles and https links on known music hosts only. */
  const H=RDLSec.MEDIA_HOSTS,safe=t=>t&&(t.url=RDLSec.safeUrl(t.url,H))?Object.assign(t,{id:RDLSec.clean(t.id,40),title:RDLSec.clean(t.title,80),artist:RDLSec.clean(t.artist,60),art:RDLSec.safeUrl(t.art,H),link:RDLSec.safeUrl(t.link,H),album:RDLSec.clean(t.album||'',80),year:RDLSec.clean(t.year||'',4),kind:RDLSec.clean(t.kind||'',30),apic:RDLSec.safeUrl(t.apic||'',H)||''}):null;
  const fromItunes=r=>safe(fromItunes0(r)),fromDeezer=r=>safe(fromDeezer0(r));
  async function itunes(q){
    const u='https://itunes.apple.com/search?media=music&entity=song&limit=1&term='+encodeURIComponent(q);
    let d;
    try{d=await withTimeout(fetch(u).then(r=>r.json()),7000)}catch(e){d=await jsonp(u)}
    return fromItunes(d&&d.results&&d.results[0]);
  }
  async function deezer(q){
    const d=await jsonp('https://api.deezer.com/search?limit=1&output=jsonp&q='+encodeURIComponent(q));
    return fromDeezer(d&&d.data&&d.data[0]);
  }
  const seenAt=new Map();
  M.add=list=>list.filter(Boolean).map(t=>{let i=seenAt.get(t.id);if(i===undefined){i=M.tracks.push(t)-1;seenAt.set(t.id,i)}return i});
  /* A shelf is a list of songs that grows as someone scrolls. key: p<Deezer playlist>, a<Deezer artist>, b<Deezer album> or q<search>. */
  M.shelves={};
  M.shelf=key=>M.shelves[key]||(M.shelves[key]={key,idx:[],at:0,state:'idle',end:false});
  M.more=async function(key,genre,n=50){
    const s=M.shelf(key);if(s.state==='loading'||s.end)return s;s.state='loading';const id=key.slice(1);
    try{
      let got;
      if(key[0]==='q'){got=(await search(id)).map(t=>({...t,genre:genre||(/reggae|dancehall|dub|ska/i.test(t.kind)?'dancehall':'rnb')}));s.end=true}
      /* some songs have no preview, so pages are read until there is a handful to show */
      else{got=[];for(let k=0;k<4&&got.length<12&&!s.end;k++){const r=await jsonp('https://api.deezer.com/'+(key[0]==='p'?'playlist/'+id+'/tracks':key[0]==='b'?'album/'+id+'/tracks':'artist/'+id+'/top')+'?output=jsonp&limit='+n+'&index='+s.at);
        if(!r||!r.data)throw new Error('empty');s.at+=n;s.end=!r.next;/* an album's songs come without its name and cover, so they are taken from the song it was found through */
        const al=key[0]==='b'&&M.tracks.find(t=>t.alb===+id);got.push(...r.data.map(x=>al?{...x,album:{id:al.alb,title:al.album,cover_medium:al.art}}:x).map(fromDeezer).filter(Boolean).map(t=>({...t,genre})))}}
      M.add(got).forEach(i=>{if(!s.idx.includes(i))s.idx.push(i)});s.state='ok';
    }catch(e){s.state=s.idx.length?'ok':'err'}
    M.onchange();return s;
  };
  async function search(q){
    const u='https://itunes.apple.com/search?media=music&entity=song&limit=200&term='+encodeURIComponent(q);let d;
    try{d=await withTimeout(fetch(u).then(r=>r.json()),9000)}catch(e){d=await jsonp(u)}
    return (d.results||[]).filter(r=>/r&b|soul|reggae|dancehall|dub|ska|funk|motown|afro|world|african/i.test(r.primaryGenreName||'')).map(fromItunes).filter(Boolean);
  }
  /* Deezer's preview links stop working after a quarter of an hour; a new one is asked for when the song is played. */
  const stale=t=>{const m=/[?&]hdnea=exp=(\d+)/.exec(t.url||'');return !!m&&m[1]*1000<Date.now()+20000};
  async function renew(t){const r=await jsonp('https://api.deezer.com/track/'+t.id.slice(1)+'?output=jsonp');const n=fromDeezer(r);if(n)t.url=n.url}
  async function one([q,g]){
    let t=null;
    try{t=await itunes(q)}catch(e){}
    if(!t){try{t=await deezer(q)}catch(e){}}
    return t?{...t,genre:g}:null;
  }
  // Song list shown even when no preview service can be reached: tapping opens the song in Spotify
  const fallback=()=>SONGS.map(([a,t,g],i)=>({id:'f'+i,title:t,artist:a,art:'',url:'',link:'https://open.spotify.com/search/'+encodeURIComponent(a+' '+t),genre:g,explicit:false}));
  try{localStorage.removeItem('rdl_tracks')}catch(e){}
  /* Who made a song: the artist found through the song itself (names alone mix people up), their best-known songs, and the
     first lines of their Wikipedia page for the artists we play. Anything that cannot be found is simply left out. */
  const WIKI={'brent faiyaz':'Brent Faiyaz','sza':'SZA','summer walker':'Summer Walker','usher':'Usher (musician)','beyonce':'Beyoncé','daniel caesar':'Daniel Caesar','chris brown':'Chris Brown','sean paul':'Sean Paul','koffee':'Original Koffee','original koffee':'Original Koffee','shaggy':'Shaggy (musician)','spice':'Spice (musician)','beenie man':'Beenie Man'};
  const plain=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,'').trim();
  const mainArtist=s=>plain(String(s||'').split(/,| & | feat| ft\.? | x /i)[0]);
  M.about=async function(t){
    const who=mainArtist(t.artist),out={};
    const music=async()=>{
      const f=await jsonp('https://api.deezer.com/search?limit=8&output=jsonp&q='+encodeURIComponent(t.artist+' '+t.title.replace(/\s*[([].*/,'')));
      const hit=(f&&f.data||[]).find(r=>{const n=r.artist&&mainArtist(r.artist.name);return n&&(n===who||plain(r.title_short||r.title)===plain(t.title.replace(/\s*[([].*/,''))&&(who.endsWith(' '+n)||n.endsWith(' '+who)))}); /* some go by a longer name on one service */if(!hit)return;const id=+hit.artist.id;
      const [a,l]=await Promise.all([jsonp('https://api.deezer.com/artist/'+id+'?output=jsonp'),jsonp('https://api.deezer.com/artist/'+id+'/top?limit=6&output=jsonp').catch(()=>null)]);
      if(a&&a.name)out.artist={name:RDLSec.clean(a.name,60),pic:RDLSec.safeUrl(a.picture_xl||a.picture_big,H)||'',fans:+a.nb_fan||0};
      out.top=(l&&l.data||[]).map(fromDeezer).filter(x=>x&&plain(x.title)!==plain(t.title)).slice(0,5).map(x=>({...x,genre:t.genre}));
    };
    const words=async()=>{const title=WIKI[who];if(!title)return;
      const r=await withTimeout(fetch('https://en.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&exsentences=3&redirects=1&format=json&origin=*&titles='+encodeURIComponent(title)).then(r=>r.json()),8000);
      const p=Object.values(r.query.pages)[0];if(p&&p.extract){out.bio=RDLSec.clean(p.extract.replace(/\(\s+/g,'(').replace(/\s+/g,' '),700);out.wiki='https://en.wikipedia.org/wiki/'+encodeURIComponent(p.title.replace(/ /g,'_'))}};
    await Promise.all([music().catch(()=>{}),words().catch(()=>{})]);
    if(!out.artist&&out.bio)out.artist={name:t.artist,pic:'',fans:0};
    return out;
  };
  M.load=async function(){
    if(M.state==='loading'||M.state==='ok')return;
    M.state='loading';M.onchange();
    try{
      const c=JSON.parse(localStorage.getItem('rdl_tracks2')||'null');
      if(c&&Date.now()-c.t<864e5&&Array.isArray(c.d)&&c.d.length>=6){const kept=c.d.map(t=>Object.assign({},t,{title:RDLSec.clean(t.title,80),artist:RDLSec.clean(t.artist,60),album:RDLSec.clean(t.album||'',80),year:RDLSec.clean(t.year||'',4),kind:RDLSec.clean(t.kind||'',30),url:RDLSec.safeUrl(t.url,RDLSec.MEDIA_HOSTS)||'',art:RDLSec.safeUrl(t.art,RDLSec.MEDIA_HOSTS)||'',link:RDLSec.safeUrl(t.link,RDLSec.MEDIA_HOSTS)||''}));M.top=M.add(kept);M.state='ok';M.onchange();return}
    }catch(e){}
    const out=new Array(QUERIES.length);let next=0;
    const worker=async()=>{while(next<QUERIES.length){const i=next++;out[i]=await one(QUERIES[i])}};
    await Promise.all([worker(),worker(),worker(),worker()]);
    const got=out.filter(Boolean);
    if(got.length>=6){M.top=M.add(got);try{localStorage.setItem('rdl_tracks2',JSON.stringify({t:Date.now(),d:got}))}catch(e){}}
    else M.top=M.add(got.length?got:fallback());
    M.state='ok';M.onchange();
  };
  M.status='idle';M.volume=1;
  audio.setAttribute('playsinline','');audio.setAttribute('webkit-playsinline','');
  const say=s=>{if(M.status!==s){M.status=s;M.onchange()}};
  const mediaSession=t=>{if('mediaSession' in navigator){try{navigator.mediaSession.metadata=new MediaMetadata({title:t.title,artist:t.artist,artwork:t.art?[{src:t.art,sizes:'300x300'}]:[]});navigator.mediaSession.setActionHandler('nexttrack',()=>M.next());navigator.mediaSession.setActionHandler('previoustrack',()=>M.prev());navigator.mediaSession.setActionHandler('play',()=>M.toggle());navigator.mediaSession.setActionHandler('pause',()=>M.toggle())}catch(e){}}};
  const start=()=>{
    const p=audio.play();
    if(p&&p.then)p.then(()=>{M.playing=true;say('ok');M.onchange()}).catch(err=>{
      M.playing=false;
      if(err&&err.name==='NotAllowedError'){say('tap');M.onchange()}
      else if(err&&err.name==='AbortError'){/* a newer track replaced this one */}
      else recover(err);
    });
  };
  // If a preview will not load, try the same song from Deezer once, then skip it
  let tried={};
  async function recover(err){
    const t=M.tracks[M.cur];if(!t)return;
    if(!tried[t.id]){
      tried[t.id]=1;say('loading');
      try{const alt=await deezer(t.artist+' '+t.title);if(alt&&alt.url&&alt.url!==t.url&&M.tracks[M.cur]===t){t.url=alt.url;audio.src=alt.url;audio.load();start();return}}catch(e){}
    }
    say('error');M.playing=false;M.onchange();
    if(typeof toast==='function')toast('This preview will not play. Skipping.');
    setTimeout(()=>{if(M.status==='error'&&M.tracks.length>1)M.next()},900);
  }
  M.play=function(i,list){
    const t=M.tracks[i];if(!t)return;if(list)M.list=list;
    if(M.cur!==i&&stale(t)){audio.pause();M.cur=i;M.time=0;say('loading');M.onchange();renew(t).catch(()=>{}).then(()=>{if(M.cur===i){M.cur=-1;t.url=stale(t)?t.url.replace(/hdnea=exp=\d+/,'x=0'):t.url;M.play(i)}});return}
    if(!t.url){const l=RDLSec.safeUrl(t.link,RDLSec.MEDIA_HOSTS);if(l)window.open(l,'_blank','noopener,noreferrer');return}
    if(M.cur===i&&!audio.paused){return}
    if(M.cur!==i){audio.src=t.url;audio.load();M.cur=i;M.time=0;say('loading')}
    audio.volume=M.volume;
    start();
    mediaSession(t);
    M.onchange();
  };
  M.toggle=function(i,list){
    if(typeof i==='number'&&i!==M.cur){M.play(i,list);return}
    if(M.cur<0)return;
    if(audio.paused){audio.volume=M.volume;start()}else{audio.pause();M.playing=false;M.onchange()}
  };
  M.shuffle=false;M.repeat=false;
  const queue=()=>M.list&&M.list.length?M.list:M.top;
  M.next=function(){const q=queue(),n=q.length;if(!n)return;if(M.shuffle&&n>2){let i;do i=q[Math.floor(Math.random()*n)];while(i===M.cur);return M.play(i)}M.play(q[(q.indexOf(M.cur)+1)%n])};
  const over=()=>{if(M.repeat||M.looping&&M.looping()){audio.currentTime=0;return start()}M.next()};
  M.prev=function(){const q=queue(),n=q.length;if(!n)return;if(audio.currentTime>3){audio.currentTime=0;return}M.play(q[(Math.max(0,q.indexOf(M.cur))-1+n)%n])};
  M.seek=function(f){if(M.cur<0)return;try{audio.currentTime=Math.max(0,Math.min(M.dur,f*M.dur))}catch(e){}};
  M.setVolume=function(v){M.volume=Math.max(0,Math.min(1,v));audio.volume=M.volume};
  M.stop=function(){audio.pause();M.playing=false;M.cur=-1;M.status='idle';M.onchange()};
  audio.addEventListener('timeupdate',()=>{
    M.time=audio.currentTime;M.dur=Math.min(30,audio.duration||30);
    if(M.time>=30){over();return}
    M.ontick(M.time,M.dur);
  });
  audio.addEventListener('ended',over);
  audio.addEventListener('pause',()=>{M.playing=false;M.onchange()});
  audio.addEventListener('play',()=>{M.playing=true;M.onchange()});
  audio.addEventListener('playing',()=>say('ok'));
  audio.addEventListener('waiting',()=>say('loading'));
  audio.addEventListener('error',()=>{if(audio.src&&M.cur>=0)recover(audio.error)});
  return M;
})();
