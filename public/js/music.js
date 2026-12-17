/* 30-second previews from the Apple iTunes Search API (public, promotional previews).
   We never host or download full songs. Each preview is capped at 30 seconds. */
const RDLMusic=(function(){
  const SONGS=[
    ['Brent Faiyaz','Dead Man Walking','rnb'],['SZA','Kill Bill','rnb'],['Summer Walker','Playing Games','rnb'],['Usher','Yeah','rnb'],
    ['Beyonce','Love On Top','rnb'],['Daniel Caesar','Best Part','rnb'],['Chris Brown','Under The Influence','rnb'],
    ['Sean Paul','Temperature','dancehall'],['Koffee','Toast','dancehall'],['Shaggy','Boombastic','dancehall'],['Spice','So Mi Like It','dancehall'],['Beenie Man','Who Am I','dancehall']
  ];
  const QUERIES=SONGS.map(([a,t,g])=>[a+' '+t,g]);
  const M={tracks:[],state:'idle',cur:-1,playing:false,time:0,dur:30,onchange:()=>{},ontick:()=>{}};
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
  const fromItunes=r=>r&&r.previewUrl?{id:'i'+r.trackId,title:r.trackName,artist:r.artistName,art:(r.artworkUrl100||'').replace('100x100','300x300'),url:r.previewUrl,link:r.trackViewUrl,explicit:r.trackExplicitness==='explicit'}:null;
  const fromDeezer=r=>r&&r.preview?{id:'d'+r.id,title:r.title_short||r.title,artist:r.artist&&r.artist.name,art:r.album&&(r.album.cover_medium||r.album.cover),url:r.preview,link:r.link,explicit:!!r.explicit_lyrics}:null;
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
  async function one([q,g]){
    let t=null;
    try{t=await itunes(q)}catch(e){}
    if(!t){try{t=await deezer(q)}catch(e){}}
    return t?{...t,genre:g}:null;
  }
  // Song list shown even when no preview service can be reached: tapping opens the song in Spotify
  const fallback=()=>SONGS.map(([a,t,g],i)=>({id:'f'+i,title:t,artist:a,art:'',url:'',link:'https://open.spotify.com/search/'+encodeURIComponent(a+' '+t),genre:g,explicit:false}));
  M.load=async function(){
    if(M.state==='loading'||M.state==='ok')return;
    M.state='loading';M.onchange();
    try{
      const c=JSON.parse(localStorage.getItem('rdl_tracks')||'null');
      if(c&&Date.now()-c.t<864e5&&c.d.length>=6){M.tracks=c.d;M.state='ok';M.onchange();return}
    }catch(e){}
    const out=new Array(QUERIES.length);let next=0;
    const worker=async()=>{while(next<QUERIES.length){const i=next++;out[i]=await one(QUERIES[i])}};
    await Promise.all([worker(),worker(),worker(),worker()]);
    const got=out.filter(Boolean);
    if(got.length>=6){M.tracks=got;try{localStorage.setItem('rdl_tracks',JSON.stringify({t:Date.now(),d:got}))}catch(e){}}
    else M.tracks=got.length?got:fallback();
    M.state='ok';M.onchange();
  };
  M.play=function(i){
    const t=M.tracks[i];if(!t)return;
    if(!t.url){window.open(t.link,'_blank','noopener');return}
    if(M.cur===i&&!audio.paused){return}
    if(M.cur!==i){audio.src=t.url;M.cur=i;M.time=0}
    audio.play().then(()=>{M.playing=true;M.onchange()}).catch(()=>{M.playing=false;M.onchange()});
    if('mediaSession' in navigator){try{navigator.mediaSession.metadata=new MediaMetadata({title:t.title,artist:t.artist,artwork:t.art?[{src:t.art,sizes:'300x300'}]:[]});navigator.mediaSession.setActionHandler('nexttrack',()=>M.next());navigator.mediaSession.setActionHandler('previoustrack',()=>M.prev())}catch(e){}}
    M.onchange();
  };
  M.toggle=function(i){
    if(typeof i==='number'&&i!==M.cur){M.play(i);return}
    if(M.cur<0)return;
    if(audio.paused){audio.play().then(()=>{M.playing=true;M.onchange()}).catch(()=>{})}else{audio.pause();M.playing=false;M.onchange()}
  };
  M.next=function(){if(!M.tracks.length)return;M.play((M.cur+1)%M.tracks.length)};
  M.prev=function(){if(!M.tracks.length)return;M.play((M.cur-1+M.tracks.length)%M.tracks.length)};
  M.seek=function(f){if(M.cur<0)return;audio.currentTime=Math.max(0,Math.min(M.dur,f*M.dur))};
  M.stop=function(){audio.pause();M.playing=false;M.cur=-1;M.onchange()};
  audio.addEventListener('timeupdate',()=>{
    M.time=audio.currentTime;M.dur=Math.min(30,audio.duration||30);
    if(M.time>=30){M.next();return}
    M.ontick(M.time,M.dur);
  });
  audio.addEventListener('ended',()=>M.next());
  audio.addEventListener('pause',()=>{M.playing=false;M.onchange()});
  audio.addEventListener('play',()=>{M.playing=true;M.onchange()});
  return M;
})();
