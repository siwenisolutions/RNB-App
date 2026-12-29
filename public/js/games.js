/* Party games to play together, each on their own phone. The games belong to the services that run them; we list the good
   ones and open them inside the app. One person starts a room and shares its code, and everyone else types the code in.
   Only games that open inside another app, need no account and are free are here (all checked on 28 December 2026).
   id: also the name of its picture in games/, t: name, s: what you do, p: how many, k: kinds, u: address, x: for 18 and over */
Object.assign(I,{
  game:'<path d="M6 11h4M8 9v4M15 12h.01M18 10h.01"/><path d="M17.320 5H6.680a4 4 0 0 0-3.978 3.590C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.500-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.702-7.410A4 4 0 0 0 17.320 5z"/>'
});
const GF='https://gamefriday.party/',TP='https://tipsyplay.com/games/';
const GAMES=[
  {id:'karaoke',t:'Karaoke',s:'Queue songs and sing along',p:'Any number',k:'sing',u:'https://karaqueue.party/'},
  {id:'tune',t:'Name that tune',s:'Guess the song from a snippet',p:'2 to 100',k:'sing guess',u:GF+'quiz'},
  {id:'likely',t:'Most likely to',s:'Point at the one it fits',p:'3 to 20',k:'jokes',u:GF+'dead-giveaway'},
  {id:'gartic',t:'Gartic Phone',s:'Draw it, pass it on, laugh',p:'Up to 30',k:'draw jokes',u:'https://garticphone.com/'},
  {id:'never',t:'Never have I ever',s:'Own up or stay quiet',p:'2 to 12',k:'drinks jokes',u:TP+'never-have-i-ever.html',x:1},
  {id:'skribbl',t:'Skribbl',s:'One draws, everyone guesses',p:'Up to 20',k:'draw guess',u:'https://skribbl.io/'},
  {id:'punch',t:'Punchline',s:'The funniest answer wins',p:'3 to 12',k:'jokes',u:GF+'punchline'},
  {id:'kings',t:'King’s cup',s:'Draw a card, follow the rule',p:'2 to 10',k:'drinks',u:TP+'kings-cup.html',x:1},
  {id:'herd',t:'Moo-jority',s:'Think like everyone else',p:'3 to 20',k:'guess jokes',u:GF+'moo-jority'},
  {id:'wolf',t:'Werewolf',s:'Find the wolf before night falls',p:'3 to 18',k:'guess',u:GF+'werewolf'},
  {id:'chain',t:'Chain reaction',s:'One word leads to the next',p:'3 to 16',k:'guess',u:GF+'chain-reaction'},
  {id:'draw',t:'Drawdown',s:'Two teams race to guess',p:'4 to 16',k:'draw guess',u:GF+'drawdown'},
  {id:'mind',t:'Mind meld',s:'One clue, how close can you get',p:'3 to 16',k:'guess',u:GF+'mind-meld'},
  {id:'truths',t:'Two truths and a twist',s:'Spot the fib',p:'3 to 10',k:'drinks jokes',u:TP+'two-truths.html',x:1},
  {id:'rules',t:'Rule maker',s:'Make the rules, catch the slips',p:'4 to 10',k:'drinks',u:TP+'rule-maker.html',x:1},
  {id:'count',t:'Category countdown',s:'Name one before time runs out',p:'3 to 10',k:'drinks guess',u:TP+'category-countdown.html',x:1},
  {id:'whisper',t:'Whispers',s:'Broken telephone with drawings',p:'4 to 12',k:'draw jokes',u:GF+'whispers'},
  {id:'bingo',t:'Bingo',s:'The app calls the numbers',p:'Up to 100',k:'guess',u:GF+'bingo'}];
const gameCard=g=>`<button class="gmc" data-a="game" data-v="${g.id}"><img src="games/${g.id}.svg" alt="" loading="lazy" decoding="async"><b>${g.t}</b><small>${g.s}</small><em>${svg('user')}${g.p}${g.x?' · 18+':''}</em></button>`;
const gamesRow=()=>`${secHead('game','Party games','games','')}<div class="rail gmr rise" style="--i:2">${GAMES.slice(0,9).map(gameCard).join('')}</div>`;
S.gk='all';
const gamesPage=()=>({title:'Party games',html:`<p class="gmi">One person starts a room and shares the code. Everyone plays on their own phone.</p>
  <div class="htags">${[['all','All'],['sing','Karaoke and music'],['jokes','For laughs'],['guess','Guessing'],['draw','Drawing'],['drinks','Drinking games']].map(([k,l])=>`<button class="${S.gk===k?'on':''}" data-a="gkind" data-v="${k}" aria-pressed="${S.gk===k}">${l}</button>`).join('')}</div>
  <div class="gmg">${GAMES.filter(g=>S.gk==='all'||g.k.split(' ').includes(S.gk)).map(gameCard).join('')}</div>
  <p class="spn">These games are made and run by others: Game Friday, Gartic Phone, Skribbl, KaraQueue and TipsyPlay.</p>`});
function openGame(g){
  if(RDLMusic.playing)RDLMusic.toggle();
  const pg=openPage('pgame',()=>({title:g.t,right:`<button class="btn sm" data-a="gshare" data-v="${g.id}">Invite</button>`,html:`<iframe class="gmf" title="${esc(g.t)}" src="${g.u}" allow="autoplay; fullscreen; clipboard-write; web-share" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals allow-pointer-lock" referrerpolicy="strict-origin-when-cross-origin"></iframe>`}),{still:true});
  pg.w.classList.add('gmp');
}
Object.assign(A,{
  games:()=>{const pg=openPage('pgames',gamesPage);pg.w.dataset.live='pgames'},gkind:v=>{S.gk=v},
  game:async v=>{const g=GAMES.find(x=>x.id===v);if(!g)return;
    if(g.x&&!load('rdl_18',0)){if(!await confirmDlg({title:'Are you 18 or older?',body:'This is a drinking game. It works just as well with water or juice, and anyone can pass. Never drink and drive.',ok:'Yes, I am 18 or older',cancel:'No'}))return;store('rdl_18',1)}
    openGame(g)},
  gshare:async v=>{const g=GAMES.find(x=>x.id===v),d={title:g.t,text:'Play '+g.t+' with me. I will send you the room code.',url:g.u};try{if(navigator.share)await navigator.share(d);else{await navigator.clipboard.writeText(d.text+' '+d.url);ok('Link copied')}}catch(e){}}
});
