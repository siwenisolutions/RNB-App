# Draws the party game pictures in public/games. Run: python3 tools/game-art.py
import math,os,random
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public','games');os.makedirs(OUT,exist_ok=True)
Y,P,S,O,M,L='#FFE95F','#FF7FA8','#5CC8FF','#FFA63D','#5FE3C0','#C4A1FF';LM='#B6F54B';K='#16121f'
SK=['#7a4a2c','#5d3621','#94603c','#c98d5f']
def c(x,y,r,f,e=''):return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}" {e}/>'
def r(x,y,w,h,f,rx=0,e=''):return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{f}" {e}/>'
def el(x,y,a,b,f,e=''):return f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="{f}" {e}/>'
def p(d,f='none',st='',w=0,e=''):return f'<path d="{d}" fill="{f}"'+(f' stroke="{st}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"' if st else '')+f' {e}/>'
def t(x,y,s,sz,f,e=''):return f'<text x="{x}" y="{y}" font-family="Arial Black,Helvetica Neue,Roboto,Arial,sans-serif" font-weight="900" font-size="{sz}" fill="{f}" text-anchor="middle" {e}>{s}</text>'
def g(inner,x=0,y=0,a=0,s=1):return f'<g transform="translate({x} {y}) rotate({a}) scale({s})">{inner}</g>'
def rays(x,y,f,n=14,o=.16):
    d=''
    for i in range(n):
        a=2*math.pi*i/n;b=a+math.pi/n;d+=f'M{x} {y}L{x+520*math.cos(a):.0f} {y+520*math.sin(a):.0f}L{x+520*math.cos(b):.0f} {y+520*math.sin(b):.0f}Z'
    return p(d,f,e=f'opacity="{o}"')
def conf(seed,cols,n=26,y1=250):
    R=random.Random(seed);o=''
    for i in range(n):
        x,y=R.randint(4,296),R.randint(6,y1);f=R.choice(cols)
        o+=c(x,y,R.choice([2.5,3.5]),f) if i%3==0 else r(x,y,5,10,f,2,f'transform="rotate({R.randint(0,180)} {x} {y})"')
    return o
def note(x,y,f,s=1,a=0):return g(el(-9,20,9,7,f,'transform="rotate(-20 -9 20)"')+el(17,14,9,7,f,'transform="rotate(-20 17 14)"')+p('M-1 19V-14L25 -20V13',st=f,w=5)+p('M-1 -14L25 -20V-10L-1 -4Z',f),x,y,a,s)
def face(x,y,s=1,sk=0,hair='afro',shirt=P,m='smile',eye='open',look=0,a=0):
    k=SK[sk];d={0:'#54301b',1:'#3e2314',2:'#6f4429',3:'#a26c43'}[sk];h='#1c1216';o=''
    if hair=='afro':o+=c(0,-16,58,h)+c(-40,-2,28,h)+c(40,-2,28,h)+c(-24,-52,26,h)+c(24,-52,26,h)
    if hair=='long':o+=p('M-48 -10C-58 -78 58 -78 48 -10L58 84C40 96 34 70 34 40H-34C-34 70 -40 96 -58 84Z',h)
    if hair=='bun':o+=c(0,-66,24,h)
    o+=p('M-74 132C-74 78 -46 64 0 64S74 78 74 132V330H-74Z',shirt)+p('M-16 38H16V66C16 82 -16 82 -16 66Z',d)
    o+=c(-41,4,10,k)+c(41,4,10,k)+p('M-41 -8C-41 -58 41 -58 41 -8V10C41 40 20 53 0 53S-41 40 -41 10Z',k)
    if hair in('long','bun'):o+=p('M-43 -4C-48 -66 48 -66 43 -4C32 -30 10 -36 -8 -36C-24 -34 -38 -24 -43 -4Z',h)
    if hair=='fade':o+=p('M-42 -8C-46 -62 46 -62 42 -8L38 -24C20 -34 -20 -34 -38 -24Z',h)
    if hair=='cap':o+=p('M-44 -14C-44 -66 44 -66 44 -14Z',O)+p('M-46 -18H60C70 -18 70 -8 58 -8H-46Z','#d9731a')
    if hair=='afro':o+=p('M-42 -6C-44 -52 44 -52 42 -6C30 -30 -30 -30 -42 -6Z',h)
    ex=look*5
    if eye=='open':o+=''.join(el(q,2,9,10,'#fff')+c(q+ex,3,5.5,K)+c(q+ex+2,1,1.8,'#fff') for q in(-17,17))
    if eye=='shut':o+=p('M-27 4Q-17 -7 -8 4M8 4Q17 -7 27 4',st=K,w=4.5)
    if eye=='wide':o+=''.join(c(q,0,12,'#fff')+c(q+ex,1,5,K) for q in(-18,18))
    if eye=='wink':o+=el(-17,2,9,10,'#fff')+c(-16,3,5.5,K)+p('M8 4Q17 -5 27 4',st=K,w=4.5)
    o+=p('M-26 -14Q-17 -20 -9 -15M9 -15Q17 -20 26 -14' if eye!='wide' else 'M-28 -20Q-18 -28 -9 -21M9 -21Q18 -28 28 -20',st=h,w=4)
    o+=p('M-4 16Q0 20 4 16',st=d,w=3.5)
    if m=='smile':o+=p('M-15 27Q0 41 15 27',st=K,w=4)
    if m=='laugh':o+=p('M-20 23H20C20 47 -20 47 -20 23Z','#4a0f1c')+p('M-17 23H17V29H-17Z','#fff')+el(0,39,9,4.5,'#ff6b81')
    if m=='sing':o+=el(0,33,12,14,'#4a0f1c')+el(0,41,7,5,'#ff6b81')
    if m=='o':o+=el(0,33,8,10,'#4a0f1c')
    if m=='flat':o+=p('M-11 31H11',st=K,w=4)
    return g(o,x,y,a,s)
def hand(x,y,a,s,sk,sl):
    k=SK[sk];return g(r(-120,-19,96,38,sl,12)+r(-46,-14,34,28,k,8)+r(-24,-20,50,42,k,16)+r(10,-20,52,15,k,7.5)+p('M4 -2H24M4 8H24',st='#0003',w=3)+r(-10,-28,28,14,k,7,'transform="rotate(-18 0 -20)"'),x,y,a,s)
def card(x,y,a,s,inner,f='#fff',w=78,h=108):return g(r(-w/2+4,-h/2+5,w,h,'#0003',11)+r(-w/2,-h/2,w,h,f,11)+inner,x,y,a,s)
def heart(f,s=1,x=0,y=0):return g(p('M0 18C-30 -4 -18 -24 -4 -18Q0 -16 0 -10Q0 -16 4 -18C18 -24 30 -4 0 18Z',f),x,y,0,s)
def spade(f,s=1,x=0,y=0):return g(p('M0 -20C-30 4 -20 20 -5 13L-9 24H9L5 13C20 20 30 4 0 -20Z',f),x,y,0,s)
def bub(x,y,w,h,f,tail=1):
    return r(x,y,w,h,f,18)+p(f'M{x+(28 if tail>0 else w-28)} {y+h-3}l{-14*tail} 22l{32*tail} -20Z',f)
def pencil(x,y,a,s=1,f=Y):return g(p('M0 0L-11 -26H11Z','#f3cfa0')+p('M0 0L-4.500 -10H4.500Z',K)+r(-11,-112,22,86,f)+r(-3.500,-112,7,86,'#0002')+r(-11,-124,22,13,'#cfd3da')+r(-11,-141,22,18,P,6),x,y,a,s)
def save(n,b1,b2,body,cx=50,cy=30):
    open(f'{OUT}/{n}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 480"><defs><radialGradient id="b" cx="{cx}%" cy="{cy}%" r="85%"><stop stop-color="{b1}"/><stop offset="1" stop-color="{b2}"/></radialGradient></defs><rect width="300" height="480" fill="url(#b)"/>{body}</svg>')

# karaoke: singer under lights with the words on a screen
mic=lambda x,y,a,s=1:g(p('M-9 24L-6 104H6L9 24Z','#2b2734')+r(-14,12,28,15,'#8d93a3',5)+c(0,-6,24,'#d8dce6')+p('M-22 -14H22M-24 -4H24M-20 7H20M-10 -27V14M2 -30V17M13 -26V13',st='#9aa1b3',w=2.500)+el(-8,-15,6,4,'#fff'),x,y,a,s)
save('karaoke','#8f3cff','#2a0b5e',p('M20 0L-40 330H150Z','#fff3',)+p('M280 0L150 330H350Z','#fff3')+p('M150 0L70 350H240Z','#fff2')+
 r(34,34,232,96,'#120626',16)+r(34,34,232,96,'none',16,f'stroke="{P}" stroke-width="5"')+r(58,58,120,14,Y,7)+r(186,58,54,14,'#ffffff59',7)+r(58,88,70,14,'#ffffff59',7)+r(136,88,96,14,'#ffffff59',7)+
 p('M0 340Q150 300 300 340V480H0Z','#ff5fa2')+face(140,196,1.12,0,'afro',Y,'sing','shut',a=-6)+mic(196,238,38,1.05)+p('M250 490Q226 350 164 298',st='#ffd21f',w=36)+c(155,292,21,SK[0])+p('M143 283L160 277M142 293L162 288M145 303L163 299',st='#0004',w=3)+note(48,176,Y,1.1,-12)+note(250,160,M,1.2,12)+note(34,248,P,.8,8)+conf(1,[Y,P,M,S],16,330))
# name that tune
save('tune','#ff9d5c','#d81e6a',rays(150,150,'#fff')+c(150,150,112,'#17131f')+''.join(c(150,150,q,'none','stroke="#ffffff24" stroke-width="2"') for q in(100,90,80,70,60))+p('M150 150L232 70A115 115 0 0 1 262 130Z','#ffffff1f')+p('M150 150L68 230A115 115 0 0 1 38 170Z','#ffffff1f')+c(150,150,48,Y)+t(150,174,'?',68,K)+
 g(c(0,0,15,'#e8ebf2')+c(0,0,6,'#8d93a3')+p('M0 0L16 84L-14 118',st='#e8ebf2',w=8)+r(-26,108,24,32,'#fff',6,'transform="rotate(28 -14 118)"'),262,40)+
 ''.join(r(20+i*22,290-h/2,12,h,'#fff',6) for i,h in enumerate([18,40,64,34,80,52,96,60,30,72,44,20]))+note(40,52,'#fff',1.1,-14)+note(252,226,Y,1,10))
# most likely to
save('likely','#ffe26b','#ff8a1f',rays(150,160,'#fff',16,.3)+face(150,158,1.2,2,'bun',S,'o','wide')+hand(68,96,24,.95,1,P)+hand(232,96,156,.95,3,M).replace('scale(0.95)','scale(.95 -.95)')+hand(62,226,-22,.95,0,L)+hand(238,226,202,.95,1,LM).replace('scale(0.95)','scale(.95 -.95)')+
 p('M150 22V4M118 28L110 12M182 28L190 12',st=K,w=6))
# gartic phone: a drawing changes as phones pass it on
def phone(x,y,a,inner,f):return g(r(-46,-80,100,168,'#0003',20)+r(-50,-84,100,168,K,20)+r(-43,-73,86,146,'#fff',12)+r(-14,-80,28,5,'#444',3)+inner+r(-34,46,68,18,f,9),x,y,a)
cat=c(0,-14,25,'none',f'stroke="{K}" stroke-width="4.500"')+p('M-22 -26L-24 -50L-8 -38M22 -26L24 -50L8 -38M-9 -16V-14M9 -16V-14M-5 -6Q0 -1 5 -6M-14 -5L-36 -9M-14 0L-34 4M14 -5L36 -9M14 0L34 4',st=K,w=4.5)
blob=p('M-30 14C-42 -20 -20 -46 2 -36C30 -52 42 -14 28 10C20 26 -20 28 -30 14Z','#ffd9a8',K,4.5)+p('M-12 -34L-20 -52M10 -38L22 -54M-10 -14V-10M12 -16V-12M-12 4Q2 -8 16 4M-10 22V34M12 22V34',st=K,w=4.5)
save('gartic','#74e6ff','#2a63e8',conf(4,['#fff',Y,P],18,320)+phone(88,132,-10,cat,LM)+phone(212,186,10,blob,P)+p('M104 252C120 300 176 306 196 284',st=Y,w=9)+p('M180 276L202 280L194 302',st=Y,w=9)+pencil(148,82,32,.62,O)+t(238,74,'?!',46,'#fff','transform="rotate(12 238 74)"'))
# never have I ever: a clink and a confession card
def glass(x,y,a,f,s=1):return g(p('M-34 -56H34L24 52C23 60 -23 60 -24 52Z','#ffffff59')+p('M-29 -26H29L22 50C21 56 -21 56 -22 50Z',f)+el(0,-26,29,6,'#fff6')+r(-14,-14,16,16,'#fff8',4,'transform="rotate(18 -6 -6)"')+r(2,6,15,15,'#fff7',4,'transform="rotate(-14 9 14)"')+p('M-26 -46L-20 34',st='#fffb',w=5),x,y,a,s)
save('never','#17d3a5','#06594f',rays(150,110,'#fff')+glass(98,142,18,O,1.25)+glass(202,142,-18,P,1.25)+''.join(c(*q) for q in[(150,44,8,Y),(128,26,6,O),(174,22,7,P),(150,10,5,'#fff'),(112,46,5,P),(190,48,5,Y)])+p('M150 70V54M132 72L122 60M168 72L178 60',st='#fff',w=6)+card(150,262,-4,1.15,t(0,-14,'NEVER',21,K)+t(0,8,'HAVE I',21,K)+t(0,30,'EVER…',21,'#d81e5b'),w=112,h=92))
# skribbl: drawing with guesses coming in
save('skribbl','#b893ff','#5a23c8',r(34,64,232,190,'#0003',14)+r(30,58,232,190,'#fff',14)+
 p('M96 208V150C96 118 146 118 146 150V208',M,K,6)+p('M96 178H78V156M146 170H166V146',st=K,w=20)+p('M96 178H78V156M146 170H166V146',st=M,w=10)+p('M112 150V160M130 142V152M114 186V194M130 176V186',st=K,w=4)+p('M54 212H214',st=O,w=7)+c(222,96,17,Y,f'stroke="{K}" stroke-width="5"')+p('M222 68V62M250 96H256M242 76L248 70M194 96H188M202 76L196 70',st=K,w=5)+
 pencil(204,212,38,1,P)+r(82,22,136,32,K,16)+''.join(r(98+i*22,40,14,5,'#fff',2) for i in range(5))+bub(22,262,104,38,Y)+t(74,288,'TREE?',20,K)+bub(168,254,112,40,LM,-1)+t(224,281,'CACTUS!',19,K))
# punchline
save('punch','#ffd84a','#f0541e',rays(150,150,'#fff',18,.28)+bub(18,34,104,56,'#fff')+t(70,72,'HA!',34,'#e0301e')+bub(186,18,98,52,K,-1)+t(235,54,'HA!',32,Y)+face(150,176,1.35,1,'fade','#2b59ff','laugh','shut',a=7)+p('M96 182Q84 196 94 206Q106 198 96 182ZM208 194Q198 208 208 218Q220 210 208 194Z','#6fd6ff')+t(262,130,'HA',24,'#fff','transform="rotate(14 262 130)"')+t(34,142,'HA',24,'#fff','transform="rotate(-14 34 142)"'))
# king's cup: the cup in a ring of cards
def pc(v,red,suit):f='#e0243f' if red else K;return t(-24,-28,v,22,f)+(heart(f,1.25,0,8) if suit=='h' else spade(f,1.25,0,8))
ring='';vs=[('K',1,'h'),('7',0,'s'),('Q',1,'h'),('2',0,'s'),('J',1,'h'),('9',0,'s'),('A',1,'h'),('5',0,'s')]
for i,v in enumerate(vs):
    a=i*45;ring+=card(150+106*math.sin(math.radians(a)),160-106*math.cos(math.radians(a)),a,.86,pc(*v))
save('kings','#ff5c86','#7d0f3f',ring+c(150,160,66,'#5a0a2f66')+g(p('M-40 -40H40L30 54C28 64 -28 64 -30 54Z','#e0243f')+el(0,-40,40,10,'#fff')+el(0,-39,33,7,'#ffb13d')+p('M-36 -6H36L34 14H-34Z','#fff5')+p('M-34 -52L-42 -94L-18 -76L0 -104L18 -76L42 -94L34 -52Z',Y,'#d99a00',4)+c(-42,-96,6,'#fff')+c(0,-107,7,'#fff')+c(42,-96,6,'#fff')+c(0,-68,6,'#e0243f'),150,176,0,.98))
# moo-jority: a herd and one that thinks differently
def cow(x,y,s,f='#fff',sp=K,m=1,a=0):return g(p('M-34 -32C-56 -46 -60 -66 -50 -74C-46 -56 -34 -50 -24 -46ZM34 -32C56 -46 60 -66 50 -74C46 -56 34 -50 24 -46Z','#f0dcae')+el(-52,-18,20,11,sp,'transform="rotate(18 -52 -18)"')+el(52,-18,20,11,sp,'transform="rotate(-18 52 -18)"')+p('M-38 -26C-38 -58 38 -58 38 -26L32 30C30 56 -30 56 -32 30Z',f)+p('M6 -50C30 -52 40 -38 37 -14C22 -8 4 -22 6 -50Z',sp)+el(0,32,35,23,'#ffb3c6')+el(-12,28,5,7,'#a8475f')+el(12,28,5,7,'#a8475f')+p('M-13 42Q0 51 13 42' if m else 'M-9 45H9',st='#a8475f',w=3.5)+el(-15,-10,8,9,'#fff',f'stroke="{K}" stroke-width="2"')+el(15,-10,8,9,'#fff')+c(-14,-8,4.500,K)+c(14,-8,4.500,K),x,y,a,s)
save('herd','#8fe0ff','#2f9be8',c(246,44,26,Y)+el(60,54,34,13,'#fff')+el(84,44,24,14,'#fff')+el(190,72,28,10,'#fffb')+p('M0 150Q80 110 160 140T300 126V480H0Z','#6cd45a')+cow(64,146,.72)+cow(150,134,.72)+cow(236,146,.72)+p('M0 240Q150 206 300 240V480H0Z','#4dbb43')+cow(88,234,1.02,a=-4)+cow(212,234,1.02,P,'#c42e69',0,5))
# werewolf
house=lambda x,y,s,f:g(p('M-30 0V-34L0 -60L30 -34V0Z',f)+r(-14,-30,12,14,Y,2)+r(5,-30,12,14,Y,2)+r(-6,-12,12,12,'#000a'),x,y,0,s)
stars=''.join(c(random.Random(i).randint(6,294),random.Random(i+90).randint(6,170),random.Random(i+40).choice([1.2,2]),'#fff') for i in range(34))
wolf=p('M118 262C112 226 124 200 146 184C150 160 156 146 168 134L166 112L182 126C194 118 206 104 214 78L222 84C224 98 220 112 214 122C220 130 212 146 198 156C196 176 204 200 200 262H184L178 224C168 230 156 230 148 224L142 262ZM118 262C96 258 84 236 90 214C98 232 110 238 126 234Z','#0d0a1c')
save('wolf','#4b48b8','#0c0a26',stars+c(172,122,86,'#fff4c7')+c(140,96,13,'#eadb9f')+c(206,160,17,'#eadb9f')+c(190,70,8,'#eadb9f')+p('M0 90Q60 74 104 96T200 200Q120 178 0 196Z','#ffffff0f')+p('M0 280Q70 240 150 254T300 236V480H0Z','#1b1642')+wolf+p('M60 262Q150 240 250 262L300 300V480H0V300Z','#141033')+house(46,300,1,'#2b2460')+house(96,318,.85,'#372e78')+house(256,306,1,'#2b2460')+c(196,120,2.500,'#ff4040'))
# chain reaction
def tile(x,y,s,f,a):return g(r(-68,-21,144,52,'#0004',14)+r(-72,-26,144,52,f,14)+r(-72,-26,144,14,'#fff4',7)+t(0,11,s,28,K),x,y,a)
lk=lambda x,y,a:g(r(-13,-24,26,48,'none',13,'stroke="#eef1f7" stroke-width="8"'),x,y,a)
save('chain','#2ee0a8','#0a5f7a',rays(150,150,'#fff',12,.12)+lk(136,86,-20)+lk(160,112,30)+lk(166,166,24)+lk(142,194,-28)+lk(138,250,-24)+lk(160,276,26)+tile(116,52,'FIRE',O,-6)+tile(184,140,'WORK',Y,5)+tile(116,222,'SHOP',P,-5)+tile(184,306,'?',"#fff",5)+p('M34 116l14 -24l-4 18h16l-16 26l4 -20z',Y)+p('M252 60l14 -24l-4 18h16l-16 26l4 -20z',Y))
# drawdown: two teams race
save('draw','#ff5c7e','#ff5c7e',p('M176 0H300V480H88Z','#2f7bff')+p('M184 -10L88 490',st='#fff',w=9)+
 g(r(-56,-46,112,92,'#fff',12)+p('M-30 24L-30 -2L0 -26L30 -2V24Z',Y,K,5)+r(-8,4,16,20,K),76,92,-7)+g(r(-56,-46,112,92,'#fff',12)+p('M-34 22L-4 -22L14 6L22 -6L38 22Z',M,K,5)+c(26,-24,9,O),224,92,7)+
 face(70,232,.86,0,'bun',Y,'laugh')+face(232,232,.86,1,'cap',LM,'laugh')+pencil(118,130,30,.55,Y)+pencil(186,128,-34,.55,LM)+
 p('M164 118L118 192H146L130 256L192 168H160L178 118Z',Y,K,6))
# mind meld
hd=lambda f:p('M-6 74V46C-34 48 -40 40 -38 24L-52 18L-38 -8C-40 -56 -4 -72 26 -66C66 -58 74 -18 56 8C46 24 48 48 54 74Z',f)
wed='';cols=[P,O,Y,LM,Y,O,P]
for i,f in enumerate(cols):
    a0=math.pi+i*math.pi/7;a1=a0+math.pi/7;wed+=p(f'M150 292L{150+92*math.cos(a0):.1f} {292+92*math.sin(a0):.1f}A92 92 0 0 1 {150+92*math.cos(a1):.1f} {292+92*math.sin(a1):.1f}Z',f)
save('mind','#7d6bff','#2a1470',rays(150,92,'#fff',14,.1)+g(hd(S),236,122,0,1.02)+f'<g transform="translate(64 122) scale(-1.02 1.02)">{hd(P)}</g>'+
 p('M106 72C130 40 170 40 194 72',st=Y,w=6,e='stroke-dasharray="2 13"')+g(c(0,-10,27,Y)+p('M-11 12H11V26H-11Z','#dfe3ec')+p('M-8 -8L-3 2L3 -8L8 2',st=O,w=4)+p('M0 -48V-58M-34 -30L-42 -38M34 -30L42 -38',st=Y,w=6),150,96)+
 p('M50 292A100 100 0 0 1 250 292Z','#fff')+wed+p('M150 292L178 222',st=K,w=9)+c(150,292,14,K))
# two truths and a twist
tick=p('M-20 2L-6 17L22 -16',st='#fff',w=11);cross=p('M-16 -16L16 16M16 -16L-16 16',st='#fff',w=11)
def tc(x,y,a,f,i,s=1.12):return card(x,y,a,s,c(0,-16,31,f)+g(i,0,-16,0,.95)+r(-26,28,52,7,'#d5d8e0',3)+r(-18,40,36,7,'#d5d8e0',3),w=92,h=126)
save('truths','#ff8fc0','#a5146b',rays(150,130,'#fff',14,.14)+tc(66,120,-14,'#1fbf6b',tick)+tc(234,120,14,'#1fbf6b',tick)+tc(150,104,0,'#e0243f',cross,1.25)+
 face(150,262,1.0,3,'long',Y,'smile','wink')+p('M150 276L196 270',st='#a26c43',w=9))
# rule maker
save('rules','#5ab4ff','#173f9e',g(r(-76,-100,160,214,'#0003',16)+r(-82,-106,160,214,'#b9763d',16)+r(-70,-90,136,186,'#fffdf4',8)+r(-34,-118,64,28,'#8d93a3',9)+t(-2,-52,'RULES',28,'#d81e5b')+''.join(c(-52,-24+i*32,8,[P,O,M,L][i])+r(-36,-29+i*32,[84,66,90,54][i],10,'#c9cdd8',5) for i in range(4)),132,142,-6)+
 g(r(-9,-6,18,120,'#8a4f22',8)+r(-42,-36,84,42,'#a8642f',8)+r(-52,-40,16,50,Y,6)+r(36,-40,16,50,Y,6),232,158,-34,1)+
 g(r(-27,-27,54,54,'#fff',12)+''.join(c(*q,5.500,'#e0243f') for q in[(-13,-13),(13,13),(0,0),(13,-13),(-13,13)]),54,262,-16)+g(r(-24,-24,48,48,Y,11)+''.join(c(*q,5,K) for q in[(-11,-11),(11,11)]),114,290,14)+p('M262 60L276 44M246 48L250 28M276 78L294 74',st=Y,w=6))
# category countdown
def ic(x,y,f,i):return c(x+3,y+4,33,'#0003')+c(x,y,33,f)+g(i,x,y)
apple=p('M0 -8C-18 -20 -26 2 -14 16C-8 22 -4 18 0 18S8 22 14 16C26 2 18 -20 0 -8Z','#fff')+p('M0 -9Q0 -20 8 -22',st='#fff',w=4)
globe=c(0,0,18,'none','stroke="#fff" stroke-width="4"')+p('M-18 0H18M0 -18C-12 -8 -12 8 0 18C12 8 12 -8 0 -18',st='#fff',w=3.5)
paw=el(0,8,12,10,'#fff')+c(-15,-4,5.500,'#fff')+c(-6,-13,5.500,'#fff')+c(6,-13,5.500,'#fff')+c(15,-4,5.500,'#fff')
save('count','#ffb648','#d6300f',rays(150,160,'#fff',20,.2)+r(136,28,28,28,'#e8ebf2',5)+r(122,18,56,18,'#fff',8)+r(222,64,24,16,'#e8ebf2',5,'transform="rotate(45 234 72)"')+c(150,156,102,'#fff')+c(150,156,86,'#2a1420')+p('M150 156L150 70A86 86 0 1 1 68 182Z','#ff3d5e')+t(150,194,'3',108,'#fff')+
 ic(42,64,'#1fbf6b',apple)+ic(262,216,'#2f7bff',globe)+ic(40,262,'#9b4dff',paw)+ic(250,300,'#ff5c9a',g(note(0,0,'#fff',.8),-5,0)))
# whispers
save('whisper','#a08bff','#3c1d8f',bub(28,24,124,84,'#fff')+g(cat,88,76,0,.72)+bub(176,34,102,74,Y,-1)+g(blob,226,76,0,.68)+p('M158 60L170 66L158 74',st='#fff',w=6)+
 face(92,204,1.12,1,'long',P,'o','open',1,8)+face(214,212,1.12,2,'fade',M,'laugh','wide',-1,-4)+g(r(-15,-26,30,48,SK[1],14)+p('M-6 -22V-2M4 -22V-2',st='#0003',w=3),150,236,16)+p('M170 206Q178 214 170 224M162 196Q180 214 162 236',st='#fff',w=0.1))
# bingo
def ball(x,y,R,f,n):return c(x+3,y+5,R,'#0003')+c(x,y,R,f)+c(x,y,R*.6,'#fff')+t(x,y+R*.24,n,R*.66,K)+el(x-R*.4,y-R*.62,R*.26,R*.14,'#fff9','transform="rotate(-30 %s %s)"'%(x-R*.4,y-R*.62))
gr='';nums=[[7,22,41,53,68],[12,19,38,49,71],[3,27,0,58,64],[15,30,44,46,75]];hit={(0,0),(1,1),(2,2),(3,3),(0,3),(2,0),(1,4)}
for i,q in enumerate('BINGO'):gr+=t(-72+i*36,-62,q,28,[P,O,'#12b866','#2f7bff','#9b4dff'][i])
for a in range(4):
    for b in range(5):
        X,Z=-72+b*36,-34+a*36;gr+=r(X-16,Z-16,32,32,'#f1f1f6',7)+(c(X,Z,14,P)+p(f'M{X-6} {Z}l4 5l8 -10',st='#fff',w=4) if (a,b) in hit else t(X,Z+6,nums[a][b],16,K))
save('bingo','#d08bff','#6a17c9',rays(150,170,'#fff',16,.14)+g(r(-98,-94,204,202,'#0003',18)+r(-104,-100,204,202,'#fff',18)+gr,154,166,-5)+ball(52,48,34,O,7)+ball(246,42,38,LM,22)+ball(264,262,34,S,58)+ball(44,282,38,Y,75))
