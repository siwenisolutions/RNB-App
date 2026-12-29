/* Party games to play together, each on their own phone. The games belong to the services that run them; we list the good
   ones and open them inside the app. One person starts a room and shares its code, and everyone else types the code in.
   Only games that open inside another app, need no account and are free are here (all checked on 28 December 2026).
   im: a photo from our nights that suits it, y: how far down it to look (34 if left out), t: name, s: what you do, p: how many, ic: picture, k: kinds, u: address, x: for 18 and over */
Object.assign(I,{
  game:'<path d="M6 11h4M8 9v4M15 12h.01M18 10h.01"/><path d="M17.320 5H6.680a4 4 0 0 0-3.978 3.590C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.500-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.702-7.410A4 4 0 0 0 17.320 5z"/>',
  brush:'<path d="M9.060 11.900 17.130 3.830a2.850 2.850 0 1 1 4.030 4.030l-8.060 8.080"/><path d="M7.070 14.940c-1.660 0-3 1.350-3 3.020 0 1.330-2.500 1.520-2 2.020 1.080 1.100 2.490 2.020 4 2.020 2.200 0 4-1.800 4-4.040a3.010 3.010 0 0 0-3-3.020z"/>',
  cup:'<path d="M8 22h8M12 11v11M19 3l-7 8-7-8Z"/>',wolf:'<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',phone:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
  dice:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8.500 8.500h.01M15.500 15.500h.01M12 12h.01"/>',laugh:'<circle cx="12" cy="12" r="10"/><path d="M18 13a6 6 0 0 1-12 0zM9 9h.01M15 9h.01"/>',hand:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'
});
const GF='https://gamefriday.party/',TP='https://tipsyplay.com/games/';
const GAMES=[
  {id:'karaoke',im:'m:650',t:'Karaoke',s:'Queue songs and sing along',p:'Any number',ic:'mic',k:'sing',u:'https://karaqueue.party/'},
  {id:'tune',im:'m:24',t:'Name that tune',s:'Guess the song from a snippet',p:'2 to 100',ic:'music',k:'sing guess',u:GF+'quiz'},
  {id:'likely',im:'m:485',t:'Most likely to',s:'Point at the one it fits',p:'3 to 20',ic:'hand',k:'jokes',u:GF+'dead-giveaway'},
  {id:'gartic',im:'m:499',t:'Gartic Phone',s:'Draw it, pass it on, laugh',p:'Up to 30',ic:'phone',k:'draw jokes',u:'https://garticphone.com/'},
  {id:'never',im:'m:33',t:'Never have I ever',s:'Own up or stay quiet',p:'2 to 12',ic:'cup',k:'drinks jokes',u:TP+'never-have-i-ever.html',x:1},
  {id:'skribbl',im:'m:42',y:12,t:'Skribbl',s:'One draws, everyone guesses',p:'Up to 20',ic:'brush',k:'draw guess',u:'https://skribbl.io/'},
  {id:'punch',im:'m:55',t:'Punchline',s:'The funniest answer wins',p:'3 to 12',ic:'laugh',k:'jokes',u:GF+'punchline'},
  {id:'kings',im:'m:472',t:'King’s cup',s:'Draw a card, follow the rule',p:'2 to 10',ic:'crown',k:'drinks',u:TP+'kings-cup.html',x:1},
  {id:'herd',im:'m:884',y:60,t:'Moo-jority',s:'Think like everyone else',p:'3 to 20',ic:'userplus',k:'guess jokes',u:GF+'moo-jority'},
  {id:'wolf',im:'m:912',t:'Werewolf',s:'Find the wolf before night falls',p:'3 to 18',ic:'wolf',k:'guess',u:GF+'werewolf'},
  {id:'chain',im:'m:640',t:'Chain reaction',s:'One word leads to the next',p:'3 to 16',ic:'link',k:'guess',u:GF+'chain-reaction'},
  {id:'draw',im:'m:902',t:'Drawdown',s:'Two teams race to guess',p:'4 to 16',ic:'edit',k:'draw guess',u:GF+'drawdown'},
  {id:'mind',im:'m:29',t:'Mind meld',s:'One clue, how close can you get',p:'3 to 16',ic:'sparkle',k:'guess',u:GF+'mind-meld'},
  {id:'truths',im:'m:470',t:'Two truths and a twist',s:'Spot the fib',p:'3 to 10',ic:'flag',k:'drinks jokes',u:TP+'two-truths.html',x:1},
  {id:'rules',im:'m:668',t:'Rule maker',s:'Make the rules, catch the slips',p:'4 to 10',ic:'dice',k:'drinks',u:TP+'rule-maker.html',x:1},
  {id:'count',im:'m:57',t:'Category countdown',s:'Name one before time runs out',p:'3 to 10',ic:'clk',k:'drinks guess',u:TP+'category-countdown.html',x:1},
  {id:'whisper',im:'m:862',y:48,t:'Whispers',s:'Broken telephone with drawings',p:'4 to 12',ic:'chat',k:'draw jokes',u:GF+'whispers'},
  {id:'bingo',im:'m:837',t:'Bingo',s:'The app calls the numbers',p:'Up to 100',ic:'grid',k:'guess',u:GF+'bingo'}];
const gameCard=(g,i)=>`<button class="gmc c${i%6}" data-a="game" data-v="${g.id}"><span class="gmp1"${g.y?` style="--y:${g.y}%"`:''}>${bg(G.b,g.im,480)}</span><i>${svg(g.ic)}</i><b>${g.t}</b><small>${g.s}</small><em>${svg('user')}${g.p}${g.x?' · 18+':''}</em></button>`;
const gamesRow=()=>`${secHead('game','Party games','games','')}<div class="rail gmr rise" style="--i:2">${GAMES.slice(0,9).map(gameCard).join('')}</div>`;
S.gk='all';
const gamesPage=()=>({title:'Party games',html:`<p class="gmi">One person starts a room and shares the code. Everyone plays on their own phone.</p>
  <div class="htags">${[['all','All'],['sing','Karaoke and music'],['jokes','For laughs'],['guess','Guessing'],['draw','Drawing'],['drinks','Drinking games']].map(([k,l])=>`<button class="${S.gk===k?'on':''}" data-a="gkind" data-v="${k}" aria-pressed="${S.gk===k}">${l}</button>`).join('')}</div>
  <div class="gmg">${GAMES.map((g,i)=>[g,i]).filter(([g])=>S.gk==='all'||g.k.split(' ').includes(S.gk)).map(([g,i])=>gameCard(g,i)).join('')}</div>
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
