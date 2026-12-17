/* 30-second previews from the Apple iTunes Search API (public, promotional previews).
   We never host or download full songs. Each preview is capped at 30 seconds. */
const RDLMusic=(function(){
  const QUERIES=[
    ['Brent Faiyaz Dead Man Walking','rnb'],['SZA Kill Bill','rnb'],['Summer Walker Playing Games','rnb'],['Usher Yeah','rnb'],
    ['Beyonce Love On Top','rnb'],['Daniel Caesar Best Part','rnb'],['Chris Brown Under The Influence','rnb'],
    ['Sean Paul Temperature','dancehall'],['Koffee Toast','dancehall'],['Shaggy Boombastic','dancehall'],['Spice So Mi Like It','dancehall'],['Beenie Man Who Am I','dancehall']
  ];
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
  M.load=async function(){
    if(M.state==='loading'||M.state==='ok')return;
    M.state='loading';M.onchange();
    try{
      const rs=await Promise.all(QUERIES.map(([q,g])=>jsonp('https://itunes.apple.com/search?media=music&entity=song&limit=1&term='+encodeURIComponent(q)).then(d=>{
        const r=d&&d.results&&d.results[0];
        return r&&r.previewUrl?{id:String(r.trackId),title:r.trackName,artist:r.artistName,art:(r.artworkUrl100||'').replace('100x100','300x300'),url:r.previewUrl,link:r.trackViewUrl,genre:g,explicit:r.trackExplicitness==='explicit'}:null;
      }).catch(()=>null)));
      M.tracks=rs.filter(Boolean);
      M.state=M.tracks.length?'ok':'err';
    }catch(e){M.state='err'}
    M.onchange();
  };
  M.play=function(i){
    const t=M.tracks[i];if(!t)return;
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
