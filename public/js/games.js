/* Party games to play together, each on their own phone. The games belong to the services that run them; we list the good
   ones and open them inside the app. One person starts a room and shares its code, and everyone else types the code in.
   Only games that open inside another app, need no account and are free are here (all checked on 28 December 2026).
   im: a photo from Unsplash (free to use, no credit needed) that shows what the game is like, t: name, s: what you do, p: how many, k: kinds, u: address, x: for 18 and over */
Object.assign(I,{
  game:'<path d="M6 11h4M8 9v4M15 12h.01M18 10h.01"/><path d="M17.320 5H6.680a4 4 0 0 0-3.978 3.590C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.500-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.702-7.410A4 4 0 0 0 17.320 5z"/>'
});
const GF='https://gamefriday.party/',TP='https://tipsyplay.com/games/';
const GAMES=[
  {id:'karaoke',im:'1693835843843-82f691094f59',t:'Karaoke',s:'Queue songs and sing along',p:'Any number',k:'sing',u:'https://karaqueue.party/'},
  {id:'tune',im:'1616714109948-c74fe5029a4d',t:'Name that tune',s:'Guess the song from a snippet',p:'2 to 100',k:'sing guess',u:GF+'quiz'},
  {id:'likely',im:'1584721639492-b7635de6c508',t:'Most likely to',s:'Point at the one it fits',p:'3 to 20',k:'jokes',u:GF+'dead-giveaway'},
  {id:'gartic',im:'1663780887553-f61fb5caa1b0',t:'Gartic Phone',s:'Draw it, pass it on, laugh',p:'Up to 30',k:'draw jokes',u:'https://garticphone.com/'},
  {id:'never',im:'1782849206113-ff4e3708db57',t:'Never have I ever',s:'Own up or stay quiet',p:'2 to 12',k:'drinks jokes',u:TP+'never-have-i-ever.html',x:1},
  {id:'skribbl',im:'1623689493617-0459d80c13dc',t:'Skribbl',s:'One draws, everyone guesses',p:'Up to 20',k:'draw guess',u:'https://skribbl.io/'},
  {id:'punch',im:'1565148343401-5e4aa8f9c2cf',t:'Punchline',s:'The funniest answer wins',p:'3 to 12',k:'jokes',u:GF+'punchline'},
  {id:'kings',im:'1615229480528-6b8f0f663e33',t:'King’s cup',s:'Draw a card, follow the rule',p:'2 to 10',k:'drinks',u:TP+'kings-cup.html',x:1},
  {id:'herd',im:'1545407263-7ff5aa2ad921',t:'Moo-jority',s:'Think like everyone else',p:'3 to 20',k:'guess jokes',u:GF+'moo-jority'},
  {id:'wolf',im:'1572363420552-058bd41af8c7',t:'Werewolf',s:'Find the wolf before night falls',p:'3 to 18',k:'guess',u:GF+'werewolf'},
  {id:'chain',im:'1593280527195-3f0d612d90dc',t:'Chain reaction',s:'One word leads to the next',p:'3 to 16',k:'guess',u:GF+'chain-reaction'},
  {id:'draw',im:'1582298538104-fe2e74c27f59',t:'Drawdown',s:'Two teams race to guess',p:'4 to 16',k:'draw guess',u:GF+'drawdown'},
  {id:'mind',im:'1531379410502-63bfe8cdaf6f',t:'Mind meld',s:'One clue, how close can you get',p:'3 to 16',k:'guess',u:GF+'mind-meld'},
  {id:'truths',im:'1768915072645-424539933f86',t:'Two truths and a twist',s:'Spot the fib',p:'3 to 10',k:'drinks jokes',u:TP+'two-truths.html',x:1},
  {id:'rules',im:'1547638375-ebf04735d792',t:'Rule maker',s:'Make the rules, catch the slips',p:'4 to 10',k:'drinks',u:TP+'rule-maker.html',x:1},
  {id:'count',im:'1518281361980-b26bfd556770',t:'Category countdown',s:'Name one before time runs out',p:'3 to 10',k:'drinks guess',u:TP+'category-countdown.html',x:1},
  {id:'whisper',im:'1759096516326-b5e3dfeb77b5',t:'Whispers',s:'Broken telephone with drawings',p:'4 to 12',k:'draw jokes',u:GF+'whispers'},
  {id:'bingo',im:'1757689216934-8c7907b44a28',t:'Bingo',s:'The app calls the numbers',p:'Up to 100',k:'guess',u:GF+'bingo'}];
const gameCard=g=>`<button class="gmc" data-a="game" data-v="${g.id}"><img src="https://images.unsplash.com/photo-${g.im}?auto=format&fit=crop&w=400&h=640&q=70" alt="" loading="lazy" decoding="async"><b>${g.t}</b><small>${g.s}</small><em>${svg('user')}${g.p}${g.x?' · 18+':''}</em></button>`;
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
