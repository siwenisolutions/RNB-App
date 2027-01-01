# Uses the built Android app the way a tester would, on a fresh phone in Harare, logged out, so
# nothing is added to the live website. Every step is written
# down as passed or failed with a picture (shots/tester), and one failed step does not stop the rest.
import os, re, subprocess, time
P, A = 'zw.co.rnbdancehalllovers.app.debug', 'zw.co.rnbdancehalllovers.app.MainActivity'
OUT = 'shots/tester'; os.makedirs(OUT, exist_ok=True)
log, n = [], 0

def adb(*a, wait=40, raw=False):
    try: r = subprocess.run(['adb', *a], capture_output=True, timeout=wait).stdout; return r if raw else r.decode('utf8', 'ignore')
    except subprocess.TimeoutExpired: return b'' if raw else ''

def tree():
    for _ in range(4):
        adb('shell', 'rm', '-f', '/sdcard/u.xml'); adb('shell', 'uiautomator', 'dump', '/sdcard/u.xml')
        t = adb('exec-out', 'cat', '/sdcard/u.xml')
        if '<node' in t: break
        time.sleep(1)
    out = []
    for m in re.finditer(r'<node [^>]*>', t):
        g = lambda k: (re.search(k + r'="([^"]*)"', m[0]) or [0, ''])[1].replace('&amp;', '&').replace('&#10;', ' ').replace('&quot;', '"')
        b = list(map(int, re.findall(r'\d+', g('bounds')))) or [0] * 4
        out.append(dict(t=g('text'), d=g('content-desc'), b=b, on=g('enabled') == 'true', c=g('class'), p=g('package'), click=g('clickable') == 'true'))
    return out

def find(text, where=None, part=False):
    T = where or tree()
    for exact in (True, False):
        for x in T:
            for s in (x['t'], x['d']):
                if s and (s.lower() == text.lower() if exact else s.lower().startswith(text.lower()) or part and text.lower() in s.lower()): return x
def see(text, wait=12, part=True):
    end = time.time() + wait
    while True:
        x = find(text, part=part)
        if x or time.time() > end: return x
        time.sleep(1)
def press(x): adb('shell', 'input', 'tap', str((x['b'][0] + x['b'][2]) // 2), str((x['b'][1] + x['b'][3]) // 2)); time.sleep(1.6)
def tap(text, wait=12):
    x = see(text, wait, part=False)
    if x: press(x)
    return bool(x)
def swipe(up=True, hard=False):
    a, b = (1700, 700) if up else (700, 1900)
    adb('shell', 'input', 'swipe', '540', str(a), '540', str(b), '120' if hard else '450'); time.sleep(1.2)
def scroll(text, tries=16):
    for _ in range(tries):
        x = find(text)
        if x and 260 < x['b'][1] and x['b'][3] < 2050: return x
        swipe()
def top():
    for _ in range(7): swipe(False, True)
def check(name, ok):
    global n; n += 1
    png = adb('exec-out', 'screencap', '-p', raw=True)
    if png: open(f"{OUT}/{n:02d}-{re.sub('[^A-Za-z0-9]+', '-', name)}.png", 'wb').write(png)
    log.append(f"CHECK|{'PASS' if ok else 'FAIL'}|{name}"); print(log[-1], flush=True)
    open('shots/tester.txt', 'w').write('\n'.join(log) + '\n')
def typing(field, text):
    x = see(field, 6, part=False)
    if not x: return False
    press(x); adb('shell', 'input', 'text', text.replace(' ', '%s')); time.sleep(.8); return True
def back(): adb('shell', 'input', 'keyevent', '4'); time.sleep(1.5)
def hide(): 
    if 'mInputShown=true' in adb('shell', 'dumpsys', 'input_method'): back()
def start(): adb('shell', 'am', 'start', '-W', '-n', f'{P}/{A}'); time.sleep(6)
def front(): return P in adb('shell', 'dumpsys', 'activity', 'activities').split('ResumedActivity', 1)[-1][:300]

adb('shell', 'settings', 'put', 'global', 'hide_error_dialogs', '1')
for k in ('window_animation_scale', 'transition_animation_scale', 'animator_duration_scale'): adb('shell', 'settings', 'put', 'global', k, '0')
adb('install', '-r', 'android/app/build/outputs/apk/debug/app-debug.apk', wait=180)
adb('emu', 'geo', 'fix', '31.052', '-17.829'); adb('logcat', '-c'); time.sleep(15)
def page(name): tap(name); time.sleep(5)

start(); time.sleep(10); check('Welcome opens', see('Skip', 30) or see('Get started', 3))
if not tap('Skip', 4): tap('Get started', 4); tap('Skip', 6)
for _ in range(12):
    if see('Feed', 2, part=False): break
    if not any(tap(w, 1) for w in ('Both', 'Harare', 'All ages', 'Friends', 'With friends', 'Any', 'Everything', 'Finish', 'Continue', 'Next', 'Start')): swipe()
check('Questions lead to Home', see('Find your night', 30)); time.sleep(20)

check('Home with its picture', see('Say less')); check('Home shows what is on', scroll('What')); check('Home shows merch', scroll('Official merch')); check('Home shows playlists', scroll('Playlists')); top()
typing('Search events', 'qqzz'); hide(); check('Search says when nothing matches', scroll('No event matches', 5)); adb('shell', 'am', 'force-stop', P); start(); typing('Search events', 'bulawayo'); hide(); check('Search finds a past night', see('Bulawayo, Are You Ready', 8) or scroll('Bulawayo', 4)); adb('shell', 'am', 'force-stop', P); start(); top()

page('Tickets'); check('Tickets open', see('Your next night out')); x = scroll('Tickets not', 1) or find('from $', part=True) or find('See', part=True)
adb('shell', 'am', 'start', '-W', '-a', 'android.intent.action.VIEW', '-d', 'https://rnbdancehalllovers.co.zw/events/6', P); time.sleep(10)
check('A website link opens the event page', see('Shutdown')); check('Event page has its button', see('See all photos', 3) or see('Checkout', 2) or see('Tickets not on sale', 2) or see('Reserve', 2) or see('Sold out', 2)); tap('Back')
adb('shell', 'am', 'start', '-W', '-a', 'android.intent.action.VIEW', '-d', 'https://rnbdancehalllovers.co.zw/shop?item=2', P); time.sleep(10)
check('A website link opens the merch page', see('Ask on WhatsApp') or see('Checkout', 2)); tap('Back'); start()

page('Merch'); check('Merch opens', see('Official merch')); tap('Headwear'); check('Merch filter works', see('Cap')); check('Vendors are listed', scroll('Vendors') or scroll('Sell at our nights', 3)); top()
page('Feed'); check('Feed opens', see('Relive the night')); scroll('Latest posts'); swipe(); x = scroll('Like', 4); x and press(x); time.sleep(2); check('Liking asks you to log in', see('Log in', 6)); back()
if not front(): start()
page('Feed'); top(); tap('Music'); time.sleep(20); check('Music opens', see('Get in the mood') or see('Made for our nights')); swipe(); tap('Play', 6); time.sleep(8); check('A song plays', see('Pause', 8)); tap('Close', 3); top()
tap('Reels'); time.sleep(10); check('Reels open', front()); back()
if not front(): start()
page('Map'); time.sleep(12); check('Map opens', see('Find a party'))
page('Profile'); check('Profile opens', see('Your profile')); tap('Log in or create'); check('Log in opens', see('Email', 8)); tap('Create an account', 4); check('Sign up asks for age', see('16 or older')); back(); back()
if not front(): start()
page('Profile'); tap('Tickets and payments'); time.sleep(8); check('Tickets and payments open in the in-app browser', any(w in adb('shell', 'dumpsys', 'activity', 'activities').split('ResumedActivity', 1)[-1][:300] for w in ('CustomTab', 'chrom'))); adb('shell', 'am', 'force-stop', 'com.android.chrome'); start()
page('Profile'); check('Contact details are in the app', scroll('Contact') or scroll('Instagram', 3)); check('Privacy policy is in the app', scroll('Privacy and cookies'))

page('Home'); top(); den = int((re.search(r'(\d+)', adb('shell', 'wm', 'density')) or [0, '420'])[1]) / 160
small = [f"{y['t'] or y['d']} {round((y['b'][2]-y['b'][0])/den)}x{round((y['b'][3]-y['b'][1])/den)}" for y in tree() if y['click'] and y['p'] == P and min(y['b'][2]-y['b'][0], y['b'][3]-y['b'][1]) / den < 43 and 300 < y['b'][1] and y['b'][3] < 1900 and y['b'][0] > 0 and y['b'][2] < 1080]
check('Buttons on Home are big enough' + (': ' + '; '.join(small[:5]) if small else ''), not small)
adb('shell', 'settings', 'put', 'system', 'font_scale', '1.5'); time.sleep(4); check('Home with large text', see('Find your night', 15)); adb('shell', 'settings', 'put', 'system', 'font_scale', '1.0'); time.sleep(3)
adb('shell', 'svc', 'wifi', 'disable'); adb('shell', 'svc', 'data', 'disable'); adb('shell', 'am', 'force-stop', P); start(); check('Opens without internet', see('Find your night')); adb('shell', 'svc', 'wifi', 'enable'); adb('shell', 'svc', 'data', 'enable'); time.sleep(8)
mem = re.search(r'TOTAL PSS:\s+(\d+)|TOTAL:?\s+(\d+)', adb('shell', 'dumpsys', 'meminfo', P)); used = int(mem[1] or mem[2]) // 1024 if mem else 0; check(f"Memory in use {used or '?'} MB", 0 < used < 400)
crash = [l for l in adb('logcat', '-d').splitlines() if 'FATAL EXCEPTION' in l or ('AndroidRuntime' in l and ' E ' in l)]
open('shots/crash.txt', 'w').write('\n'.join(crash[:60])); check('No crashes during the whole test', not crash)
bad = [l.split('|')[2] for l in log if '|FAIL|' in l]; log.append(f"CHECK|DONE|{n} steps, {len(bad)} failed: {'; '.join(bad)}"); print(log[-1]); open('shots/tester.txt', 'w').write('\n'.join(log) + '\n')
