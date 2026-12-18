/* Shared data. Events, merch, posts and stories are the real RnB Dancehall Lovers ones, filled in by
   site.js from the website (rnbdancehalllovers.co.zw). Reels and playlists are public music videos and playlists. */
const G={a:'linear-gradient(160deg,#ff5c7e,#f2994a)',b:'linear-gradient(160deg,#4fa8ff,#c11fd6)',c:'linear-gradient(160deg,#ffe95f,#ff7a6b)',d:'linear-gradient(160deg,#5fe3c0,#4fa8ff)'};
const COUNTRIES={
  ZW:{n:'Zimbabwe',sym:'$',cur:'USD',tag:'ZW'},
  ZA:{n:'South Africa',sym:'R',cur:'ZAR',tag:'ZA'},
  GB:{n:'United Kingdom',sym:'£',cur:'GBP',tag:'UK'},
  XX:{n:'Other country',sym:'$',cur:'USD',tag:'--'}
};
const T=(id,type,name,price,left,desc)=>({id,type,name,price,left,desc});
const EVENTS=[]; /* filled by site.js */
const DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function isoParts(iso){const m=iso.match(/(\d+)-(\d+)-(\d+)T(\d+):(\d+)/);return{y:+m[1],mo:+m[2]-1,d:+m[3],h:+m[4],mi:+m[5]}}
function fmtDate(iso){const p=isoParts(iso);const dt=new Date(Date.UTC(p.y,p.mo,p.d));return DN[dt.getUTCDay()]+' '+p.d+' '+MN[p.mo]}
function fmtTime(iso,add){const p=isoParts(iso);const h24=(p.h+(add||0))%24;const h=h24%12||12;return h+(p.mi?':'+String(p.mi).padStart(2,'0'):'')+(h24<12?' AM':' PM')}
function money(cc,n){const c=COUNTRIES[cc]||COUNTRIES.XX;return c.sym+n.toLocaleString('en-GB',n%1?{minimumFractionDigits:2,maximumFractionDigits:2}:{})}
/* Cheapest ticket still on sale; null when none is (all sold out, or prices not known yet). */
function lowest(e){const p=e.tiers.filter(t=>!t.unknown&&t.left>0).map(t=>t.price);return p.length?Math.min(...p):null}
const TYPE_LABEL={early:'Early access',ga:'Event',vip:'VIP',table:'Table'};
const SIZES={S:'Chest 96 cm',M:'Chest 102 cm',L:'Chest 108 cm',XL:'Chest 114 cm'};
const PRODUCTS=[]; /* filled by site.js */
const STORIES=[['Your story',G.a]]; /* the rest filled by site.js */
const NOTIFS=[];
const SAMPLE_POSTS=[]; /* the official account's posts, filled by site.js */
const SAMPLE_REELS=[ /* YouTube Shorts: party, R&B and dancehall crowds. All checked to allow embedding. */
 {id:'r1',u:'Dancehall Reels',g:G.c,cap:'Jamaica party vibes, the whole yard moving',likes:0,yt:'AW4gc954eG4'},
 {id:'r2',u:'R&B Reels',g:G.a,cap:'SWV had the whole room singing Weak',likes:0,yt:'Q7b7St3owO0'},
 {id:'r3',u:'Dancehall Reels',g:G.b,cap:'Sunset dancehall party',likes:0,yt:'fhqnelGtb2k'},
 {id:'r4',u:'R&B Reels',g:G.d,cap:'Slim of 112 and a crowd that knows every word',likes:0,yt:'meAYmjpC4qw'},
 {id:'r5',u:'Dancehall Reels',g:G.a,cap:'Spice live, dancehall royalty',likes:0,yt:'4F5q3f3HIhI'},
 {id:'r6',u:'R&B Reels',g:G.c,cap:'View from an R&B night out',likes:0,yt:'yJvlokYxFXQ'},
 {id:'r7',u:'Dancehall Reels',g:G.b,cap:'He took over the dance floor',likes:0,yt:'-MpTSrN6F-0'},
 {id:'r8',u:'R&B Reels',g:G.d,cap:'Take a Bow, everybody singing',likes:0,yt:'0m7gj1H4-v4'},
 {id:'r9',u:'Dancehall Reels',g:G.a,cap:'Alkaline lights up the place',likes:0,yt:'Spy0a0A7D4U'}
];
const PLAYLISTS=[
 {id:'37i9dQZF1DX4SBhb3fqCJd',k:'rnb',n:'RNB X',d:'Where R&B lives',g:G.a,img:'club'},
 {id:'37i9dQZF1DX2UgsUIg75Vg',k:'rnb',n:'Chilled R&B',d:'Slow, smooth R&B',g:G.c,img:'mic'},
 {id:'37i9dQZF1DXan38dNVDdl4',k:'dancehall',n:'Dancehall Official',d:'Dancehall and bashment',g:G.b,img:'dance'},
 {id:'37i9dQZF1DX7GUbRHVEX42',k:'dancehall',n:'Irie',d:'Reggae and island vibes',g:G.d,img:'pool'}
];
const STORY_TXT=['Share your night'],STORY_AGO=['Now'],STORY_ALT=['party']; /* the rest filled by site.js */

const SAMPLE_COMMENTS=[];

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
/* Photo keys: 'm:<id>' is a photo on the RnB Dancehall Lovers website; other keys are Unsplash photos in PH. */
const SITE_ORIGIN='https://rnbdancehalllovers.co.zw';
/* No stock photos: any old stock key resolves to a real photo from the RnB Dancehall Lovers events. */
const REAL_PH=[24,36,48,485,463,55,42,30,496,472,26,29,33,39,45,51,57,61,465,470,478,488,492,499];
const realKey=k=>{if(!PH[k])return k;let h=7;for(const c of k)h=(h*31+c.charCodeAt(0))>>>0;return 'm:'+REAL_PH[h%REAL_PH.length]};
const phUrl=(k,w)=>(k=realKey(k),/^(blob:|data:)/.test(k||'')?k:/^m:\d+$/.test(k||'')?`${SITE_ORIGIN}/media/${k.slice(2)}.webp${(w||640)<=480?'?size=thumb':''}`:PH[k]?`https://images.unsplash.com/photo-${PH[k][0]}?auto=format&fit=crop&w=${w||640}&q=70`:'');

