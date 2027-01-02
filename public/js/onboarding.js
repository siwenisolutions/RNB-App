/* The start screen and the pages after it: three photo pages about the app, a song to try, then three quick questions.
   The answers are kept in S.prefs: the sound picks the kind of music and events shown first, the city puts its nights
   first on Home, and the plans put those shortcuts first. Photos are from our own nights (no posters). */
/* Daytime photos only (the owner's choice, 2 January 2027), and every photo is used once. */
const OB={start:[['m:684','m:688','m:656','m:722'],['m:651','m:698','m:667','m:617'],['m:634','m:678','m:713','m:660']],night:['m:601','m:687','m:593'],music:['m:676','m:463','m:673'],people:['m:645','m:625'],quiz:'m:671'};
const startCols=()=>`<div class="stcols" aria-hidden="true">${OB.start.map(c=>`<div>${c.concat(c).map(k=>`<img src="${phUrl(k,480)}" alt="" decoding="async">`).join('')}</div>`).join('')}</div><div class="stshade"></div><div class="stmid">${logo(170)}</div>`;
/* The opening screen stays up for anyone who is not logged in. */
function startScreen(sp){
  sp.removeAttribute('role');sp.removeAttribute('aria-label');sp.style.cursor='default';
  sp.insertAdjacentHTML('beforeend',`<div class="stgo"><h1>Welcome to R&amp;B Dancehall Lovers</h1><p>Events, tickets, music and your people.</p><button class="btn" data-o="start">Get started</button><button class="btn stin" data-o="login">Log in</button></div>`);
  sp.addEventListener('click',e=>{const b=e.target.closest('[data-o]');if(!b||sp.dataset.gone)return;sp.dataset.gone=1;
    if(b.dataset.o==='start')showOnboarding();else RDLAuth.show();
    if(REDUCED)sp.remove();else sp.animate([{opacity:1},{opacity:0}],{duration:360,easing:SP,fill:'both'}).onfinish=()=>sp.remove()});
}
const QUIZ=[
  {k:'sound',b:'Your sound',h:'What do you play on repeat?',t:'Pick your sound',o:[['rnb','R&amp;B','yel'],['dancehall','Dancehall','pink'],['all','Both','lime']]},
  {k:'city',b:'Your city',h:'Where do you go out?',t:'Pick your city',o:[['Harare','Harare','sky'],['Bulawayo','Bulawayo','pink'],['Johannesburg','Johannesburg','mint'],['','Somewhere else','']]},
  {k:'want',b:'Your plans',h:'What are you here for?',t:'Pick all that fit',many:1,o:[['tickets','Events and tickets'],['music','Music'],['reels','Reels and people'],['games','Party games'],['shop','Merch']]}];
function showOnboarding(){
  const w=document.createElement('div');w.className='onb';w.tabIndex=-1;
  const stk=(k,g,st)=>`<div class="stk" style="${st}">${bg(g,k,480)}</div>`;
  const page=(c,art,h,p,act,cls='',row='')=>`<section class="sl ${cls}" style="background:${c}"><div class="obtop"><span></span><button data-o="skip">Skip</button></div><div class="obart">${art}</div><h1>${h}</h1><p>${p}</p>${row}<div class="obact">${act}</div></section>`;
  const back=`<button class="obrd" data-o="back" aria-label="Back">${svg('back')}</button>`,next=c=>`<button class="btn" data-o="next" style="background:${c}">Next</button>`;
  const pin=(c,x,y)=>`<i class="obpin" style="left:${x}%;top:${y}%;background:var(--${c})"></i>`;
  w.innerHTML=`<div class="track">${
  page('var(--lime)',stk(OB.night[0],G.a,'left:2%;top:4%;width:44%;height:60%;transform:rotate(-8deg)')+stk(OB.night[1],G.c,'right:2%;top:0;width:46%;height:62%;transform:rotate(7deg)')+stk(OB.night[2],G.b,'left:20%;bottom:0;width:58%;height:40%;transform:rotate(-3deg)')+`<div class="oblogo">${logo(104)}</div>`,
    'Your night out, sorted.','Find every R&amp;B and dancehall night, get your ticket and walk in with a QR code.','<button class="btn" data-o="next" style="background:var(--yel)">Next</button>')}${
  page('#1b1030',`<div class="obss">${OB.music.map((k,i)=>`<div class="obsi ${i?'':'on'}">${bg(G.d,k,900)}</div>`).join('')}</div>`,
    'Press play.','R&amp;B and dancehall, from the classics to what is new this week.',back+next('var(--lime)'),'dk',`<button class="obpl" data-o="play" aria-label="Play a song"><span class="obar">${svg('music')}</span><span class="obtx"><b>Tap to play R&amp;B</b><em>30-second previews</em></span><span class="obic">${svg('play')}</span></button>`)}${
  page('var(--pink)',`<div class="obmap"><svg viewBox="0 0 320 330" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="#fff" stroke-linecap="round"><path d="M-10 250C60 210 90 120 170 140S290 60 340 40" stroke-width="22"/><path d="M-10 90C80 110 120 190 200 210S290 300 340 290" stroke-width="14"/><path d="M60-10C80 80 70 160 110 340" stroke-width="10"/><path d="M-10 250C60 210 90 120 170 140S290 60 340 40" stroke="#000" stroke-width="5" stroke-dasharray="1 12"/></g></svg><i class="obme"></i>${pin('yel',64,12)+pin('lime',14,52)+pin('sky',70,64)}</div>`,
    'Find the night near you.','See events on the map, how long it takes to get there, and get directions.',back+next('var(--yel)'))}${
  page('var(--sky)',stk(OB.people[0],G.b,'left:3%;top:2%;width:47%;height:66%;transform:rotate(-7deg)')+stk(OB.people[1],G.c,'right:2%;top:12%;width:45%;height:58%;transform:rotate(8deg)')+`<div class="obcards">${[['reels','Reels','pink'],['game','Games','yel'],['bag','Merch','lime']].map(([i,l,c])=>`<span><i style="background:var(--${c})">${svg(i)}</i>${l}</span>`).join('')}</div>`,
    'Post it, play it, wear it.','Share your night, start a party game with your friends and get the official merch.',back+next('var(--lime)'))}<section class="sl dk obq" style="background:#151515"><div class="obss"><div class="obsi on">${bg('#151515',OB.quiz,900)}</div></div><div class="obtop"><button class="obrd" data-o="back" aria-label="Back">${svg('back')}</button><button data-o="skip">Skip</button></div><div id="obq"></div></section></div><div class="obdots" aria-hidden="true"></div>`;
  $('#layer').appendChild(w);
  const SL=[...w.querySelectorAll('.sl')],N=SL.length,TR=$('.track',w),dots=$('.obdots',w),M=RDLMusic,pf={...S.prefs,want:[...S.prefs.want]};
  dots.innerHTML=SL.map(()=>'<i></i>').join('');
  let n=0,q=0,timer=0;
  const quiz=()=>{const s=QUIZ[q];$('#obq',w).innerHTML=`<span class="obtag">${s.b}</span><h1>${s.h}</h1><div class="obcard"><div class="row between"><b>${s.t}</b><span class="mute">${q+1} of ${QUIZ.length}</span></div>${s.many
    ?`<div class="obmany">${s.o.map(([v,l])=>`<button data-o="many" data-v="${v}" aria-pressed="${pf.want.includes(v)}">${l}</button>`).join('')}</div><button class="btn" data-o="done">Finish</button>`
    :s.o.map(([v,l,c])=>`<button class="btn" data-o="pick" data-v="${v}" style="background:${c?`var(--${c})`:'#f1f1f4'}">${l}</button>`).join('')}</div>`};
  /* The song belongs to its own page: leaving that page, or the pages altogether, stops it. */
  const go=i=>{const was=n;n=Math.max(0,Math.min(N-1,i));TR.style.transform=`translateX(${-n*100}%)`;SL.forEach((s,j)=>s.inert=j!==n);
    dots.classList.toggle('dk',SL[n].classList.contains('dk'));dots.querySelectorAll('i').forEach((d,j)=>d.classList.toggle('on',j===n));
    clearInterval(timer);if(n===1){M.load();if(!REDUCED){const ss=[...SL[1].querySelectorAll('.obsi')];let k=ss.findIndex(x=>x.classList.contains('on'));timer=setInterval(()=>{ss[k].classList.remove('on');k=(k+1)%ss.length;ss[k].classList.add('on')},3200)}}
    if(was===1&&n!==1)M.stop()};
  const finish=up=>{clearInterval(timer);if(n===1)M.stop();
    if(up){S.prefs=pf;S.genre=S.mf=pf.sound;store('rdl_prefs',pf)}
    try{localStorage.setItem('rdl_onboarded','1')}catch(e){}
    if(S.screen==='home')rerender();
    if(!RDLAuth.token())setTimeout(()=>RDLAuth.show(up?{mode:'up'}:{}),120);
    if(REDUCED)w.remove();else w.animate([{opacity:1},{opacity:0}],{duration:360,easing:SP,fill:'both'}).onfinish=()=>w.remove()};
  const prev=()=>{if(n===N-1&&q){q--;quiz()}else go(n-1)};
  const play=async()=>{if(M.cur>=0){M.toggle();return}
    const t=$('.obtx b',w);t.textContent='Loading songs…';await M.load();if(n!==1||!w.isConnected)return;
    const i=M.top.find(i=>M.tracks[i].url&&M.tracks[i].genre==='rnb')??M.top.find(i=>M.tracks[i].url);
    if(i===undefined){t.textContent='Songs could not load';return}M.play(i)};
  w.addEventListener('click',e=>{const b=e.target.closest('[data-o]');if(!b)return;const v=b.dataset.v;
    ({next:()=>go(n+1),back:prev,skip:()=>finish(),play,done:()=>finish(1),pick:()=>{pf[QUIZ[q].k]=v;q++;quiz()},
      many:()=>{pf.want=pf.want.includes(v)?pf.want.filter(x=>x!==v):[...pf.want,v];b.setAttribute('aria-pressed',pf.want.includes(v))}})[b.dataset.o]()});
  let x0=0,y0=0;
  w.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
  w.addEventListener('touchend',e=>{const t=e.changedTouches[0],dx=t.clientX-x0;if(Math.abs(dx)>60&&Math.abs(t.clientY-y0)<50)dx<0?go(n+1):prev()},{passive:true});
  quiz();go(0);
}
/* Keeps the song button on the "Press play" page in step with the music. */
function obSong(){const b=document.querySelector('.obpl'),M=RDLMusic,t=M.tracks[M.cur];if(!b||!t)return;
  $('.obtx b',b).textContent=t.title;$('.obtx em',b).textContent=t.artist;$('.obic',b).innerHTML=svg(M.playing?'pause':'play');
  if(t.art)$('.obar',b).innerHTML=`<img src="${esc(RDLSec.safeUrl(t.art,RDLSec.MEDIA_HOSTS))}" alt="">`;b.setAttribute('aria-label',(M.playing?'Pause ':'Play ')+t.title)}
const onboarded=()=>{try{return !!localStorage.getItem('rdl_onboarded')}catch(e){return false}};
