# Uses the built Android app on a test phone in Harare the way a tester would, logged out, so nothing is added to the
# live website. The screens are the web app's own; buttons are found and pressed inside them, with the phone's own
# back button, keyboard, permissions and links around them. Every step is written down with a picture (shots/tester).
import json, os, re, subprocess, sys, time, urllib.request
import websocket
P, A = os.environ['APP'], os.environ['ACTIVITY']
OUT = 'shots/tester'; os.makedirs(OUT, exist_ok=True)
log, n, ws = [], 0, None

def adb(*a, wait=40, raw=False):
    try: r = subprocess.run(['adb', *a], capture_output=True, timeout=wait).stdout; return r if raw else r.decode('utf8', 'ignore')
    except subprocess.TimeoutExpired: return b'' if raw else ''
def connect(tries=40):
    global ws; ws = None
    for _ in range(tries):
        try:
            pid = adb('shell', 'pidof', P).split()[0]; adb('forward', 'tcp:9222', f'localabstract:webview_devtools_remote_{pid}')
            t = [x for x in json.load(urllib.request.urlopen('http://localhost:9222/json', timeout=5)) if x['type'] == 'page' and x['url'].startswith(os.environ['ORIGIN'])]
            ws = websocket.create_connection(t[0]['webSocketDebuggerUrl'], timeout=25, suppress_origin=True); return True
        except Exception as e: last = e; time.sleep(1.5)
    print('no page:', last); return False
ids = 0
def js(code, again=True):
    global ids; ids += 1
    try:
        ws.send(json.dumps(dict(id=ids, method='Runtime.evaluate', params=dict(expression='(async()=>{' + code + '})()', awaitPromise=True, returnByValue=True, userGesture=True))))
        while True:
            m = json.loads(ws.recv())
            if m.get('id') == ids: r = m.get('result', {}); return r.get('result', {}).get('value') if 'exceptionDetails' not in r else print('JS', code[:80], r['exceptionDetails'].get('exception', {}).get('description', '')[:200])
    except Exception as e:
        print('lost the page:', e)
        if again and connect(6): return js(code, False)
FIND = "const edge=n=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue(n))||0;const vis=b=>{const r=b.getBoundingClientRect();if(!r.width||!r.height)return false;const s=getComputedStyle(b);return s.visibility!=='hidden'},nm=b=>(b.getAttribute('aria-label')||b.textContent||b.placeholder||'').replace(/\\s+/g,' ').trim().toLowerCase(),T=%s.toLowerCase(),all=[...document.querySelectorAll('button,a,input,[role=button],[data-a]')].filter(vis),hit=e=>{const r=e.getBoundingClientRect(),y=r.top+r.height/2;if(y<edge('--sat')||y>innerHeight-edge('--sab')-4)return false;const h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return!!h&&(h===e||e.contains(h)||h.contains(e))},some=all.filter(b=>!b.closest('[inert]')&&nm(b).startsWith(T)),el=some.find(b=>nm(b)===T&&hit(b))||some.find(hit)||some.find(b=>nm(b)===T)||some[0];"
# Seen means in front, where a finger could touch it. Pages waiting behind another one do not count.
SEE = "const edge=n=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue(n))||0;const T=%s.toLowerCase(),E=[...document.querySelectorAll('body *')].filter(e=>{if(!e.getBoundingClientRect().width)return false;return [...e.childNodes].some(n=>n.nodeType===3&&n.textContent.toLowerCase().includes(T))||(e.children.length<6&&e.textContent.length<T.length+60&&e.textContent.toLowerCase().includes(T))||((e.getAttribute('aria-label')||'')+' '+(e.placeholder||'')).toLowerCase().includes(T)}).reverse().slice(0,14);const hit=e=>{const r=e.getBoundingClientRect(),y=r.top+r.height/2;if(y<edge('--sat')||y>innerHeight-edge('--sab')-4)return false;const h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return!!h&&(h===e||e.contains(h)||h.contains(e)&&h.textContent.length<e.textContent.length+80)};if(E.some(hit))return true;for(const e of E){if(e.closest('[inert]'))continue;e.scrollIntoView({block:'center',inline:'nearest'});await new Promise(f=>setTimeout(f,150));if(hit(e))return true}return false"
def see(text, wait=12):
    end = time.time() + wait
    while True:
        if js(SEE % json.dumps(text)): return True
        if time.time() > end: return False
        time.sleep(.7)
def spot(text): return js(FIND % json.dumps(text) + "if(!el)return null;if(!hit(el))el.scrollIntoView({block:'center',inline:'nearest'});await new Promise(f=>setTimeout(f,350));const r=el.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,devicePixelRatio,r.width,r.height]")
def tap(text, wait=10):          # a real finger on the real screen
    end = time.time() + wait
    while True:
        r = spot(text)
        if r: adb('shell', 'input', 'tap', str(round(r[0] * r[2])), str(round(r[1] * r[2]))); time.sleep(1.6); return True
        if time.time() > end: return False
        time.sleep(.7)
def go(text, after):             # pressed again if the page was still sliding in
    for _ in range(4):
        time.sleep(1); tap(text, 5)
        if see(after, 4): return True
    return False
def typing(field, text): return tap(field, 6) and (adb('shell', 'input', 'text', text.replace(' ', '%s')), time.sleep(1), True)[-1]
def hide():
    if 'mInputShown=true' in adb('shell', 'dumpsys', 'input_method'): adb('shell', 'input', 'keyevent', '4'); time.sleep(1)
def back(): adb('shell', 'input', 'keyevent', '4'); time.sleep(1.6)
def focus(): return (re.search(r'mCurrentFocus=.*', adb('shell', 'dumpsys', 'window')) or [''])[0]
def front(): return P in focus()
def start(*extra): adb('shell', 'am', 'start', '-W', '-n', f'{P}/{A}', *extra); time.sleep(3); return connect()
def system(text):                # the phone's own questions, which are not part of the page
    adb('shell', 'uiautomator', 'dump', '/sdcard/u.xml'); t = adb('exec-out', 'cat', '/sdcard/u.xml')
    m = re.search(r'text="(?:%s)"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' % text, t, re.I)
    if m: a = list(map(int, m.groups())); adb('shell', 'input', 'tap', str((a[0] + a[2]) // 2), str((a[1] + a[3]) // 2)); time.sleep(2)
    return bool(m)
def check(name, ok):
    global n; n += 1
    if not ok and 'device' not in adb('get-state'): log.append(f'CHECK|PHONE|{name}: the test phone itself stopped'); open('shots/tester.txt', 'w').write('\n'.join(log) + '\n'); sys.exit(1)
    png = adb('exec-out', 'screencap', '-p', raw=True)
    if png: open(f"{OUT}/{n:02d}-{re.sub('[^A-Za-z0-9]+', '-', name)[:60]}.png", 'wb').write(png)
    log.append(f"CHECK|{'PASS' if ok else 'FAIL'}|{name}"); print(log[-1], flush=True); open('shots/tester.txt', 'w').write('\n'.join(log) + '\n')
def finish():
    mem = re.search(r'TOTAL PSS:\s+(\d+)', adb('shell', 'dumpsys', 'meminfo', P)); check(f"Memory in use {int(mem[1]) // 1024 if mem else '?'} MB", bool(mem) and int(mem[1]) < 600000)
    crash = [l for l in (adb('logcat', '-d', '-b', 'crash') + adb('logcat', '-d')).splitlines() if re.search(r'FATAL EXCEPTION|Fatal signal|render process gone', l)]
    open('shots/crash.txt', 'w').write('\n'.join(crash[:60])); open('shots/log.txt', 'w').write(adb('logcat', '-d', '-t', '1500')); check('No crashes during the whole test', not crash)
    bad = [l.split('|')[2] for l in log if '|FAIL|' in l]; log.append(f"CHECK|DONE|{n} steps, {len(bad)} failed: {'; '.join(bad)}"); print(log[-1]); open('shots/tester.txt', 'w').write('\n'.join(log) + '\n')
def begin():
    adb('shell', 'settings', 'put', 'global', 'hide_error_dialogs', '1')
    for k in ('window_animation_scale', 'transition_animation_scale', 'animator_duration_scale'): adb('shell', 'settings', 'put', 'global', k, '0')
    adb('install', '-r', 'android/app/build/outputs/apk/debug/app-debug.apk', wait=180)
    for _ in range(3): adb('emu', 'geo', 'fix', '31.052', '-17.829'); time.sleep(1)
    # This test machine has no graphics card: ask for the lightest way of drawing.
    adb('shell', "echo '_ --disable-gpu-rasterization --num-raster-threads=1 --disable-accelerated-2d-canvas' > /data/local/tmp/webview-command-line")
    adb('logcat', '-c'); time.sleep(8)
    open('shots/webview.txt', 'w').write(adb('shell', 'dumpsys', 'webviewupdate'))
