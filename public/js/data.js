/* Sample data. Venues and events are fictional; coordinates are city centres. */
const G={a:'linear-gradient(160deg,#ff5c7e,#f2994a)',b:'linear-gradient(160deg,#4fa8ff,#c11fd6)',c:'linear-gradient(160deg,#ffe95f,#ff7a6b)',d:'linear-gradient(160deg,#5fe3c0,#4fa8ff)'};
const COUNTRIES={
  ZW:{n:'Zimbabwe',sym:'$',cur:'USD',tag:'ZW'},
  ZA:{n:'South Africa',sym:'R',cur:'ZAR',tag:'ZA'},
  GB:{n:'United Kingdom',sym:'£',cur:'GBP',tag:'UK'},
  XX:{n:'Other country',sym:'$',cur:'USD',tag:'--'}
};
const T=(id,type,name,price,left,desc)=>({id,type,name,price,left,desc});
const EVENTS=[
 {id:1,name:'Velvet Riddim Nights',iso:'2026-12-18T20:00',city:'Bulawayo',cc:'ZW',venue:'Skyline Rooftop',lat:-20.1560,lng:28.5850,genre:'both',g:G.a,going:248,
  tiers:[T('early','early','Early access',8,12,'Doors 7 PM, first 100 guests'),T('ga','ga','Event ticket',10,140,'General entry'),T('vip','vip','VIP',25,40,'Fast lane and VIP deck'),T('table','table','Table of 4',80,6,'Reserved table, bottle service')]},
 {id:2,name:'Sunset Yard Sessions',iso:'2026-12-19T16:00',city:'Bulawayo',cc:'ZW',venue:'City Park Lawn',lat:-20.1500,lng:28.5790,genre:'dancehall',g:G.c,going:132,
  tiers:[T('ga','ga','Free entry',0,500,'RSVP to get your QR code')]},
 {id:3,name:'Slow Jam Sundays',iso:'2026-12-20T18:00',city:'Harare',cc:'ZW',venue:'Hillside Lounge',lat:-17.8252,lng:31.0335,genre:'rnb',g:G.b,going:91,
  tiers:[T('early','early','Early access',4,20,'Doors 5 PM'),T('ga','ga','Event ticket',5,120,'General entry'),T('table','table','Table of 4',50,8,'Reserved table')]},
 {id:4,name:'Christmas Day Splash',iso:'2026-12-25T14:00',city:'Bulawayo',cc:'ZW',venue:'Pool Deck',lat:-20.1620,lng:28.5900,genre:'dancehall',g:G.d,going:310,
  tiers:[T('early','early','Early access',10,30,'Splash zone priority'),T('ga','ga','Event ticket',15,200,'General entry'),T('vip','vip','VIP',35,50,'Cabana access'),T('table','table','Table of 4',120,10,'Poolside table')]},
 {id:5,name:'Boxing Day Sound Clash',iso:'2026-12-26T19:00',city:'Harare',cc:'ZW',venue:'The Warehouse',lat:-17.8300,lng:31.0500,genre:'dancehall',g:G.c,going:204,
  tiers:[T('ga','ga','Event ticket',12,180,'General entry'),T('vip','vip','VIP',30,40,'Front of stage'),T('table','table','Table of 4',100,6,'Reserved table')]},
 {id:6,name:'NYE Countdown Bash',iso:'2026-12-31T22:00',city:'Bulawayo',cc:'ZW',venue:'Skyline Rooftop',lat:-20.1560,lng:28.5850,genre:'both',g:G.a,going:402,
  tiers:[T('early','early','Early access',15,25,'Midnight toast included'),T('ga','ga','Event ticket',20,260,'General entry'),T('vip','vip','VIP',45,60,'VIP deck'),T('table','table','Table of 4',160,8,'Rooftop table')]},
 {id:7,name:'Harbour Lights R&B Night',iso:'2026-12-31T21:00',city:'Cape Town',cc:'ZA',venue:'The Pier Room',lat:-33.9180,lng:18.4233,genre:'rnb',g:G.b,going:276,
  tiers:[T('early','early','Early access',180,15,'Doors 8 PM'),T('ga','ga','Event ticket',250,220,'General entry'),T('vip','vip','VIP',550,30,'Harbour view deck'),T('table','table','Table of 4',1800,5,'Reserved table')]},
 {id:8,name:'Joburg Dancehall Sundown',iso:'2027-01-09T15:00',city:'Johannesburg',cc:'ZA',venue:'Rooftop 88',lat:-26.2050,lng:28.0400,genre:'dancehall',g:G.c,going:188,
  tiers:[T('ga','ga','Event ticket',200,250,'General entry'),T('vip','vip','VIP',450,40,'Sunset deck'),T('table','table','Table of 4',1500,6,'Reserved table')]},
 {id:9,name:'Velvet Riddim London',iso:'2027-01-16T21:00',city:'London',cc:'GB',venue:'The Underpass',lat:51.4613,lng:-0.1156,genre:'both',g:G.a,going:356,
  tiers:[T('early','early','Early access',12,20,'First release'),T('ga','ga','Event ticket',18,300,'General entry'),T('vip','vip','VIP',40,40,'Fast lane and lounge'),T('table','table','Table of 4',240,8,'Reserved booth')]},
 {id:10,name:'Northern Slow Jam',iso:'2027-01-30T20:00',city:'Manchester',cc:'GB',venue:'Warehouse Nine',lat:53.4794,lng:-2.2453,genre:'rnb',g:G.b,going:142,
  tiers:[T('ga','ga','Event ticket',15,200,'General entry'),T('vip','vip','VIP',35,30,'Balcony'),T('table','table','Table of 4',200,5,'Reserved booth')]}
];
const DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function isoParts(iso){const m=iso.match(/(\d+)-(\d+)-(\d+)T(\d+):(\d+)/);return{y:+m[1],mo:+m[2]-1,d:+m[3],h:+m[4],mi:+m[5]}}
function fmtDate(iso){const p=isoParts(iso);const dt=new Date(Date.UTC(p.y,p.mo,p.d));return DN[dt.getUTCDay()]+' '+p.d+' '+MN[p.mo]}
function fmtTime(iso,add){const p=isoParts(iso);const h24=(p.h+(add||0))%24;const h=h24%12||12;return h+(p.mi?':'+String(p.mi).padStart(2,'0'):'')+(h24<12?' AM':' PM')}
function money(cc,n){const c=COUNTRIES[cc]||COUNTRIES.XX;return c.sym+n.toLocaleString('en-GB',n%1?{minimumFractionDigits:2,maximumFractionDigits:2}:{})}
function lowest(e){return Math.min(...e.tiers.map(t=>t.price))}
const TYPE_LABEL={early:'Early access',ga:'Event',vip:'VIP',table:'Table'};
const SIZES={S:'Chest 96 cm',M:'Chest 102 cm',L:'Chest 108 cm',XL:'Chest 114 cm'};
const PRODUCTS=[
 {k:'tees',n:'Velvet Tee',p:18,t:'New',g:G.a,desc:'Soft boxy tee with the Velvet Riddim wave print on the chest and the RNB mark on the back.',colors:[['Black','#0A0A0F'],['Pink','#ff5c7e'],['Cream','#efece6']],mat:'100% combed cotton, 220 gsm',fit:'Relaxed unisex fit. Size down for a closer cut.',care:'Machine wash cold, inside out. Do not tumble dry.',sku:'RDL-TEE-01'},
 {k:'hoodies',n:'Riddim Hoodie',p:40,t:'Drop 03',g:G.b,desc:'Heavyweight hoodie with a double-lined hood, kangaroo pocket and embroidered chest logo.',colors:[['Violet','#5b266c'],['Black','#0A0A0F'],['Sky','#4fa8ff']],mat:'80% cotton, 20% polyester fleece, 380 gsm',fit:'Oversized unisex fit. True to size for a roomy look.',care:'Machine wash cold. Hang dry to keep the print sharp.',sku:'RDL-HOOD-03'},
 {k:'caps',n:'Dancehall Cap',p:14,t:'Hot',g:G.c,desc:'Six-panel cap with a flat embroidered logo and a curved brim.',colors:[['Yellow','#ffe95f'],['Black','#0A0A0F'],['Coral','#ff7a6b']],mat:'Cotton twill, metal buckle strap',fit:'One size. Adjustable strap fits most heads.',care:'Spot clean with a damp cloth.',sku:'RDL-CAP-02'},
 {k:'tees',n:'Slow Jam Tee',p:18,t:'Tour',g:G.d,desc:'Tour tee with the Slow Jam lineup on the back and a small wave mark on the front.',colors:[['Mint','#5fe3c0'],['Black','#0A0A0F'],['White','#ffffff']],mat:'100% combed cotton, 200 gsm',fit:'Regular unisex fit.',care:'Machine wash cold. Iron inside out.',sku:'RDL-TEE-04'}
];
const STORIES=[['Your story',G.a],['DJ Zola',G.b],['Skyline',G.c],['Nomsa',G.d],['Tendai',G.a]];
const NOTIFS=[['Nomsa is going to Velvet Riddim Nights','2m ago'],['Early access for NYE Countdown Bash is open','1h ago'],['New drop: Riddim Hoodie is live','Yesterday']];
const SAMPLE_POSTS=[
 {id:'p1',u:'DJ Zola',meta:'Skyline Rooftop, Bulawayo · 2h',g:G.a,cap:'Soundcheck done. Tomorrow the roof is ours. Who is pulling up? #velvetriddim #rnb @skylinebyo',likes:1200,slides:['dj','dj2','crowd']},
 {id:'p2',u:'Skyline Rooftop',meta:'Bulawayo CBD · 5h',g:G.c,cap:'Doors open at 8. Golden hour, slow jams, zero stress. Table of 4 still available.',likes:864,slides:['pool','party']},
 {id:'p3',u:'Nomsa',meta:'Harare · 1d',g:G.b,cap:'Table of 4 sorted for Boxing Day. Come early. #dancehall #boxingday',likes:412},
 {id:'p4',u:'Skyline Rooftop',meta:'Sponsored',g:G.c,cap:'Velvet Riddim Nights. Friday on the rooftop. Early access tickets are almost gone.',likes:2300,ad:true,ev:1,cta:'Get tickets',slides:['party']},
 {id:'p5',u:'Tendai',meta:'Johannesburg · 2d',g:G.a,cap:'Mic check, one two. New R&B set loading. #rnb #livemusic',likes:640,slides:['mic','mic2']},
 {id:'p6',u:'Lindiwe',meta:'Bulawayo · 3d',g:G.d,cap:'Some nights you just stay on the floor till the lights come on.',likes:305,slides:['club']},
 {id:'p7',u:'Mandla',meta:'Harare · 4d',g:G.b,cap:'Dancehall is not a genre, it is a language.',likes:198,slides:['fest2','fest','dance']}
];
const SAMPLE_REELS=[
 {id:'r1',u:'R&B Reels',g:G.a,cap:'10 R&B songs that deserved to be bigger hits',likes:0,yt:'DsC7yzhFSDc'},
 {id:'r2',u:'Dancehall Reels',g:G.c,cap:'Old school dancehall moves',likes:0,yt:'k_RC0g3H1mU'},
 {id:'r3',u:'R&B Reels',g:G.b,cap:'Top 10 best R&B songs of the 2020s',likes:0,yt:'AlBD61dIP_c'},
 {id:'r4',u:'Dancehall Reels',g:G.d,cap:'Can you feel this Jamaican rhythm?',likes:0,yt:'LaNwC7CvSMw'},
 {id:'r5',u:'R&B Reels',g:G.a,cap:'10 R&B songs labels rejected before they became hits',likes:0,yt:'M7MDTcOOnto'},
 {id:'r6',u:'Dancehall Reels',g:G.b,cap:'Dancehall dancer showcase',likes:0,yt:'ImXK-uhz7xg'}
];
const PLAYLISTS=[
 {id:'37i9dQZF1DX4SBhb3fqCJd',k:'rnb',n:'RNB X',d:'Where R&B lives',g:G.a,img:'club'},
 {id:'37i9dQZF1DX2UgsUIg75Vg',k:'rnb',n:'Chilled R&B',d:'Slow, smooth R&B',g:G.c,img:'mic'},
 {id:'37i9dQZF1DXan38dNVDdl4',k:'dancehall',n:'Dancehall Official',d:'Dancehall and bashment',g:G.b,img:'dance'},
 {id:'37i9dQZF1DX7GUbRHVEX42',k:'dancehall',n:'Irie',d:'Reggae and island vibes',g:G.d,img:'pool'}
];
const STORY_TXT=['Share your night','Soundcheck at Skyline. Doors at 8.','Rooftop lights going on','Dance class tonight','Mic check, one two'];
const STORY_AGO=['Now','2h','4h','7h','9h'];
const STORY_ALT=['party','fest','crowd','club','dj2'];

const SAMPLE_COMMENTS=[['Nomsa','See you on the roof'],['Tendai','Table of 4 is sorted'],['Kay','Who is DJing the slow set?']];

/* Photos: Unsplash (hotlinked, free licence). key -> [photo id, photographer, page id] */
const PH={
 dance:['1695128881846-7b5de5d5f32d','Vladyslav Tobolenko','T5VGMbeYYUE'],
 party:['1762237874410-17ddf6c782a1','Ani Augustine','5zL2N_E_tkQ'],
 crowd:['1731194807352-402a0130adb5','Aleksandr Popov','poCJoKaymlU'],
 fest:['1684348406379-950ef79e81c9','Daniela Becerra','SvwmxHVO9ko'],
 fest2:['1520095972714-909e91b038e5','Krists Luhaers','DSB1MZWsGco'],
 mic:['1507676385008-e7fb562d11f8','Brunxs','dtqlaz4HyHw'],
 mic2:['1527261834078-9b37d35a4a32','Matthias Wagner','QrqeusbpFMM'],
 pool:['1562866470-3774249bef10','Jed Villejo','tEnL33Z0-Ho'],
 dj:['1679746556827-a4722297a613','Aleksandr Popov','fa5QQ63u5W4'],
 dj2:['1574155376612-bfa4ed8aabfd','A J.','r3XvSBEQQLo'],
 club:['1545128485-c400e7702796','Pim Myten','m41k1lTzjVM'],
 hoodie:['1797406579333-32985cf2f01f','Sajin Bhattarai','n7U1mBi1gzs'],
 tee:['1628157588553-5eeea00af15c','Leio McLaren','L2dTmhQzx4Q'],
 cap:['1792273440287-7091bad79938','Volodymyr Kozhevnikov','q_fan6CdgWI'],
 av1:['1632765854612-9b02b6ec2b15','Good Faces',''],
 av2:['1589156191108-c762ff4b96ab','Jeffery Erhunse',''],
 av3:['1527203561188-dae1bc1a417f','Jessica Felicio',''],
 av4:['1593351799227-75df2026356b','Divine Effiong',''],
 av5:['1632765866070-3fadf25d3d5b','Good Faces',''],
 av6:['1763757321139-e7e4de128cd9','Dion Martins',''],
 av7:['1570158268183-d296b2892211','Lucas Gouvea',''],
 av8:['1531901599143-df5010ab9438','Prince Akachi',''],
 av9:['1596580817363-a4a8f67d4bc8','Dorrell Tibbs',''],
 av10:['1606459249576-f00b2e5e0917','Dorrell Tibbs',''],
 av11:['1584119164246-461d43e9bab3','Justin Essah',''],
 tee2:['1778480977007-e1ff1a547984','Deny Hill','cUAZ_GS-xV4']
};
const AVMAP={'Nomsa':'av1','Tendai':'av7','DJ Zola':'av8','Skyline Rooftop':'club','Lindiwe':'av2','Tafara':'av9','Mandla':'av10','Rudo':'av3','Sipho':'av11','Chipo':'av4','Kay':'av5'};
const avKey=n=>AVMAP[n]||'av'+(1+[...String(n)].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7)%11);
const phUrl=(k,w)=>/^(blob:|data:)/.test(k||'')?k:PH[k]?`https://images.unsplash.com/photo-${PH[k][0]}?auto=format&fit=crop&w=${w||640}&q=70`:'';
const EV_IMG=['dance','fest','mic','pool','dj','dj2','party','fest2','crowd','mic2'];
EVENTS.forEach((e,i)=>{e.img=EV_IMG[i]});
['tee','hoodie','cap','tee2'].forEach((k,i)=>{PRODUCTS[i].img=k});
['club','dj','dance','party','mic'].forEach((k,i)=>{STORIES[i][2]=k});
SAMPLE_POSTS.forEach(p=>{if(p.slides)p.img=p.slides[0]});SAMPLE_POSTS[2].img='crowd';
['dj2','pool','mic','fest','dance','party'].forEach((k,i)=>{SAMPLE_REELS[i].img=k});
