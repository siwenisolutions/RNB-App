/* Your taste: what you play, watch, like and who you follow decide what comes first, and who is suggested.
   Songs played for 20 seconds and reels watched for 6 are sent to the website in small bundles (taste.js there),
   which finds the people who like the same things. Settings and privacy turns it off. Nothing is hidden by it:
   every post is still in the feed, only the order changes. */
S.close={};S.why={};
const HOUR=36e5;
/* How many hours newer a post counts as, for this person. */
function lift(p){
  const id=p.u==='You'?0:idOf(p.u),likes=nLikes(p.id)+2*nCmts(p.id);
  return (p.u!=='You'&&follows(p.u)?30:0)+Math.min(40,8*(S.close[id]||0))+Math.min(18,5*Math.log2(1+likes))-(isLiked(p.id)?12:0);
}
/* Newest and best matched first; never three in a row from one person when there is somebody else. */
function byTaste(list){
  const l=list.map(p=>[p,(p.ts||0)+lift(p)*HOUR]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]),out=[];
  while(l.length){const n=out.length,same=n>1&&out[n-1].u===out[n-2].u?out[n-1].u:null,i=same?l.findIndex(p=>p.u!==same):0;out.push(l.splice(i<0?0:i,1)[0])}
  return out;
}
/* Reels you liked lately say what you want more of: the same maker and the ones people like you liked come sooner. */
function tasteMix(l){return l.map((r,i)=>[r,i-3*Math.min(3,Math.log2(1+nLikes(r.id)))-(r.u!=='You'&&follows(r.u)?2:0)-4*Math.min(2,S.close[idOf(r.u)]||0)+(isLiked(r.id)?4:0)]).sort((a,b)=>a[1]-b[1]).map(x=>x[0])}
(function(){
  const sent=new Set();let q=[],key='',secs=0;
  const add=(kind,item)=>{const k=kind+item;if(!item||sent.has(k)||!RDLAuth.token()||S.as||S.who&&S.who.taste===false)return;sent.add(k);q.push({kind,item});if(q.length>=12)flush()};
  function flush(){if(!q.length||!RDLAuth.token())return;const items=q.splice(0,20);RDLAuth.call('/taste',{items})}
  setInterval(()=>{
    if(document.hidden)return;
    const t=RDLMusic.playing&&nowTrack(),reels=S.screen==='feed'&&S.fview==='reels'&&document.getElementById('reels');let k='',need=0,hit=null;
    if(t){k='s'+songKey(t);need=20;hit=()=>{add('song',songKey(t));add('artist',slugify(t.artist).slice(0,60))}}
    else if(reels){const s=[...reels.children].find(x=>{const r=x.getBoundingClientRect(),m=innerHeight/2;return r.top<m&&r.bottom>m}),rk=s&&s.dataset.rid?keyOf(s.dataset.rid):'';if(rk&&s.dataset.paused!=='1'){k='r'+rk;need=6;hit=()=>add('reel',rk)}}
    if(k!==key){key=k;secs=0}
    if(k){secs+=2;if(secs===need)hit()}
  },2000);
  setInterval(flush,60000);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
})();
