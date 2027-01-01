import importlib.util, os, time
s = importlib.util.spec_from_file_location('t', os.path.join(os.path.dirname(__file__), 'android-tester.py')); t = importlib.util.module_from_spec(s); s.loader.exec_module(t)
from types import SimpleNamespace
g = globals(); [g.__setitem__(k, v) for k, v in vars(t).items() if callable(v) and not k.startswith('_')]
now = lambda: js('return S.screen')
# How many colours the top of the real screen shows: a map has many, a blank page a few.
def colours():
    import io; from PIL import Image
    i = Image.open(io.BytesIO(adb('exec-out', 'screencap', '-p', raw=True))).convert('RGB'); i = i.crop((0, 400, i.width, 1100)); c = len(i.getcolors(1 << 24)); print('COLOURS', c); return c
def tab(name): js("document.querySelector('#nav [data-v=\"%s\"]').click()" % name); time.sleep(3)

# Someone who has not logged in sees the welcome page each time the app starts, as in the web app.
def again():
    start()
    if see('Get started', 4): go('Log in', 'Look around'); go('Look around', 'Find your night')

begin(); start(); check('Start screen opens', see('Get started', 30)); check('The pages open', go('Get started', 'Your night out, sorted'))
for _ in range(4): tap('Next', 3)
check('The questions open', see('What do you play on repeat')); check('The clock is white on a dark photo', js('return __phone.dark') is True); tap('Both'); tap('Harare'); tap('Finish'); time.sleep(3); check('Sign up opens', see('Create account')); tap('Log in', 4); check('Sign up or log in, or look around', see('Look around')); check('Home opens', go('Look around', 'Find your night')); time.sleep(8)
js('document.querySelector(".screen.cur").scrollTo?.(0,0)'); check('Home with its photo', now() == 'home')
for w in ('Party games', 'Right now', 'Official merch', 'Past nights', 'Playlists'): check('Home has ' + w, see(w, 6))
tap('Notifications'); check('Notifications open', see('Notifications') and js("return !!document.querySelector('.sheet.ig')")); back(); check('Back closes notifications', not js("return !!document.querySelector('.sheet')"))
js('A.games()'); time.sleep(2); check('Party games open', see('One person starts a room')); js("A.game('g2048')"); time.sleep(4); check('2048 opens', js("return !!document.querySelector('.gmf')")); back(); back()
tab('tickets'); check('Tickets open', now() == 'tickets'); tap('My tickets'); check('My tickets open', see('No tickets yet') or see('QR', 2))
tab('shop'); check('Merch opens', see('Official merch')); tap('Caps'); time.sleep(1); check('Merch kinds work', js('return S.cat') == 'caps'); js('A.prod(0)'); time.sleep(2); check('A piece of merch opens', js('return S.sheet&&S.sheet.type') == 'product'); back()
tab('feed'); time.sleep(4); check('Feed opens', see('Relive the night')); js("A.fview('music')"); time.sleep(12); check('Music opens', see('Get in the mood')); js("A.fview('posts')")
js('A.explore()'); time.sleep(2); check('Explore opens', js("return document.querySelectorAll('.ppage').length") == 1); back()
tab('profile'); check('Profile opens', now() == 'profile'); js('A.pmenu()'); time.sleep(1.5); check('Menu opens', js("return !!document.querySelector('.sheet')")); back()
js("navigator.share({title:'Test',text:'Hello',url:location.href})"); time.sleep(3); check('Sharing opens the phone’s own list', not front() or 'hooser' in focus()); back(); start()
js("const a=document.createElement('a');a.download='Ticket test.txt';a.href=URL.createObjectURL(new Blob(['hello']));a.click()"); time.sleep(3); check('A file is saved to Downloads', 'Ticket test' in adb('shell', 'ls', '/sdcard/Download'))
js("window.open('https://rnbdancehalllovers.co.zw/account?view=payments','_blank','noopener')"); time.sleep(8); check('Our website opens in the in-app browser', not front()); adb('shell', 'am', 'force-stop', 'com.android.chrome'); start()
adb('shell', 'am', 'start', '-W', '-a', 'android.intent.action.VIEW', '-d', 'https://rnbdancehalllovers.co.zw/shop?item=2', t.P); time.sleep(8); connect(); check('A merch link opens that piece', js('return S.sheet&&S.sheet.type') == 'product'); back()
tab('home'); js("window.scrollTo(0,0)"); small = js("return [...document.querySelectorAll('.cur button')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&r.top>0&&r.bottom<innerHeight&&Math.min(r.width,r.height)<43}).map(b=>(b.getAttribute('aria-label')||b.textContent).trim().slice(0,20)+' '+Math.round(b.offsetWidth)+'x'+Math.round(b.offsetHeight)).slice(0,6).join('; ')"); check('Buttons are big enough' + (': ' + small if small else ''), not small)
adb('shell', 'svc', 'wifi', 'disable'); adb('shell', 'svc', 'data', 'disable'); adb('shell', 'am', 'force-stop', t.P); again(); check('Opens without internet', see('Find your night')); js("A.games();A.game('g2048')"); time.sleep(3); check('2048 plays without internet', js("const d=document.querySelector('.gmf').contentDocument;return !!(d&&d.querySelector('.tile'))")); adb('shell', 'svc', 'wifi', 'enable'); adb('shell', 'svc', 'data', 'enable'); back(); back(); time.sleep(4)
check('Back on Home leaves the app', (js('return S.screen') == 'home', back(), not front())[-1]); again()
# Last: pages drawn by other companies, video and the map. This test machine has no graphics card and sometimes stops on them.
tab('map'); time.sleep(4); ok = system('While using the app|Only this time|Allow'); check('Asks for location in the phone’s own words', ok); time.sleep(20); print('MAP', js("""const m=document.querySelector('#exmap')&&document.querySelector('#exmap')._map;if(!m||!m.on)return 'no map';const er=[];m.on('error',e=>er.push(String(e.error&&e.error.message||e.error).slice(0,160)));const n=()=>{try{return m.queryRenderedFeatures({layers:['road']}).length}catch(e){return 0}};const t=Date.now();window.__roads=0;while(Date.now()-t<30000&&!(window.__roads=n()))await new Promise(f=>setTimeout(f,1000));return JSON.stringify({roads:window.__roads,ms:Date.now()-t,zoom:m.getZoom(),at:m.getCenter(),source:m.isSourceLoaded('omt'),tiles:m.areTilesLoaded(),er})""")); check('Map opens with its streets on the screen', see('Find a party') and js('return window.__roads>0') and colours() > 60); adb('shell', 'input', 'keyevent', '3'); time.sleep(4); adb('shell', 'am', 'start', '-n', f'{os.environ["APP"]}/{os.environ["ACTIVITY"]}'); time.sleep(6); check('The map is still there after leaving the app', colours() > 60); back(); check('Back goes home', now() == 'home')
tab('feed'); js("A.fview('reels')"); time.sleep(12); check('Reels open', js('return S.fview') == 'reels'); js("A.fview('posts')")
js('A.games()'); js("A.game('kahoot')"); time.sleep(8); check('Kahoot plays online', see('You are playing online')); tap('Download'); time.sleep(4); check('Download opens the Play Store or its page', not front()); again()
finish()
