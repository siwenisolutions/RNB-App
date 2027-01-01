/* Party games to play together, each on their own phone. The games belong to the services that run them; we list the good
   ones and open them inside the app. One person starts a room and shares its code, and everyone else types the code in.
   Only games from established makers that open inside another app and need no account to play are here (all checked on
   29 December 2026). BombParty and PopSauce open and make
   a room, but the test browser could not load their game screen, not even on jklm.fun itself: check on a phone. Kahoot and Jackbox are for joining: the host starts the game on their own Kahoot account or Jackbox pack.
   im: a photo from Unsplash (free to use, no credit needed) that shows what the game is like, z: a closer crop of it if needed, t: name, s: what you do, p: how many, k: kinds, u: address,
   d: the maker's own app on Google Play and the App Store, for people who would rather download it (checked on 1 January 2027; never a copy by someone else).
   2048 and Hextris are open source and kept in public/games, with their licences, so they work with no other site. */
Object.assign(I,{
  down:'<path d="M12 4v11M7.500 10.500L12 15l4.500-4.500M5 20h14"/>',
  game:'<path d="M6 11h4M8 9v4M15 12h.01M18 10h.01"/><path d="M17.320 5H6.680a4 4 0 0 0-3.978 3.590C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.500-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.702-7.410A4 4 0 0 0 17.320 5z"/>'
});
const JK='https://jklm.fun/',ML='https://musiclab.chromeexperiments.com/';
const GAMES=[
  {id:'codenames',im:'1768915072645-424539933f86',t:'Codenames',s:'Two spy teams, one-word clues',p:'4 or more',k:'word',u:'https://codenames.game/',d:['com.czechgames.codenamesdigital','1055650930']},
  {id:'gartic',im:'1663780887553-f61fb5caa1b0',t:'Gartic Phone',s:'Draw it, pass it on, laugh',p:'Up to 30',k:'draw',u:'https://garticphone.com/'},
  {id:'kahoot',im:'1531379410502-63bfe8cdaf6f',t:'Kahoot!',s:'Join a live quiz',p:'Use a PIN',k:'quiz',u:'https://kahoot.it/',d:['no.mobitroll.kahoot.android','1131203560']},
  {id:'bomb',im:'1593280527195-3f0d612d90dc',t:'BombParty',s:'Beat the word bomb',p:'2 to 16',k:'word',u:JK},
  {id:'skribbl',im:'1623689493617-0459d80c13dc',t:'Skribbl',s:'One draws, everyone guesses',p:'Up to 20',k:'draw',u:'https://skribbl.io/'},
  {id:'sauce',im:'1605712916345-6ef6bcc2e29c',t:'PopSauce',s:'Name what is in the picture',p:'2 to 100',k:'quiz',u:JK},
  {id:'jackbox',im:'1582298538104-fe2e74c27f59',t:'Jackbox',s:'Join a friend’s game',p:'Use a code',k:'quiz draw',u:'https://jackbox.tv/'},
  {id:'jam',im:'1549007953-2f2dc0b24019',t:'Letter Jam',s:'Find your secret letters',p:'2 to 6',k:'word',u:'https://letterjam.game/'},
  {id:'piano',im:'1552422530-9b41dc72286b',z:'&crop=focalpoint&fp-x=.68&fp-y=.9&fp-z=2.2',t:'Shared Piano',s:'One piano, all of you',p:'Up to 10',k:'music',u:ML+'Shared-Piano/'},
  {id:'song',im:'1685654061661-f14076f53a2e',t:'Song Maker',s:'Make a tune and share it',p:'Just you',k:'music solo',u:ML+'Song-Maker/'},
  {id:'alchemy',im:'1645387492358-28f0753d47cf',t:'Little Alchemy 2',s:'Mix and discover',p:'Just you',k:'solo',u:'https://littlealchemy2.com/',d:['com.recloak.littlealchemy2','1214190989']},
  {id:'rhythm',im:'1708961465136-e24550f3acd5',t:'Rhythm',s:'Build a beat on the drums',p:'Just you',k:'music solo',u:ML+'Rhythm/'},
  {id:'g2048',im:'1558403565-783711d410e3',t:'2048',s:'Join the tiles, reach 2048',p:'Just you',k:'solo',u:'/games/2048/'},
  {id:'hextris',im:'1632923880506-3cb16de6f61a',t:'Hextris',s:'Spin and match colours',p:'Just you',k:'solo',u:'/games/hextris/'}];
const gameCard=g=>`<button class="gmc" data-a="game" data-v="${g.id}"><img src="https://images.unsplash.com/photo-${g.im}?auto=format&fit=crop${g.z||''}&w=300&h=420&q=70" alt="" loading="lazy" decoding="async"><b>${g.t}</b><small>${g.s}</small><em>${svg('user')}${g.p}</em></button>`;
const gamesRow=()=>`${secHead('game','Party games','games','',undefined,'Play with your friends tonight')}<div class="rail gmr rise" style="--i:2">${GAMES.map(gameCard).join('')}</div>`;
S.gk='all';
const gamesPage=()=>({title:'Party games',html:`<p class="gmi">One person starts a room and shares the code. Everyone plays on their own phone. Solo games are just for you. Play online, or download the games that have their own app.</p>
  <div class="htags">${[['all','All'],['word','Word games'],['draw','Drawing'],['quiz','Quizzes'],['music','Music'],['solo','Solo']].map(([k,l])=>`<button class="${S.gk===k?'on':''}" data-a="gkind" data-v="${k}" aria-pressed="${S.gk===k}">${l}</button>`).join('')}</div>
  <div class="gmg">${GAMES.filter(g=>S.gk==='all'||g.k.split(' ').includes(S.gk)).map(gameCard).join('')}</div>
  <p class="spn">These games are made by others: Codenames and Letter Jam by Czech Games Edition, Gartic Phone by Onrizon, BombParty and PopSauce by Sparklin Labs, Skribbl by ticedev, Shared Piano, Song Maker and Rhythm by Google, Little Alchemy 2 by Recloak, 2048 by Gabriele Cirulli, Hextris by Logan Engstrom and Garrett Finucane, plus Kahoot! and Jackbox.</p>`});
function openGame(g){
  if(RDLMusic.playing)RDLMusic.toggle();
  const pg=openPage('pgame',()=>({title:g.t,right:`<button class="btn sm" data-a="gshare" data-v="${g.id}">Invite</button>`,html:`${g.d?`<div class="gmd"><span>You are playing online</span><button class="btn sm" data-a="gameapp" data-v="${g.id}">${svg('down')}Download</button></div>`:''}<iframe class="gmf" title="${esc(g.t)}" src="${g.u}" allow="autoplay; fullscreen; clipboard-write; web-share" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals allow-pointer-lock" referrerpolicy="strict-origin-when-cross-origin"></iframe>`}),{still:true});
  pg.w.classList.add('gmp');
}
Object.assign(A,{
  games:()=>{const pg=openPage('pgames',gamesPage);pg.w.dataset.live='pgames'},gkind:v=>{S.gk=v},
  game:v=>{const g=GAMES.find(x=>x.id===v);if(g)openGame(g)},
  gameapp:v=>{const d=GAMES.find(x=>x.id===v).d;window.open(/iPhone|iPad|Macintosh/.test(navigator.userAgent)?'https://apps.apple.com/app/id'+d[1]:'https://play.google.com/store/apps/details?id='+d[0],'_blank','noopener')},
  gshare:async v=>{const g=GAMES.find(x=>x.id===v),d={title:g.t,text:g.k.includes('solo')?'Try '+g.t+'.':'Play '+g.t+' with me. I will send you the room code or link.',url:new URL(g.u,location.href).href};try{if(navigator.share)await navigator.share(d);else{await navigator.clipboard.writeText(d.text+' '+d.url);ok('Link copied')}}catch(e){}}
});
