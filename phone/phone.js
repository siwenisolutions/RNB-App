/* The bridge between the web app and the phone it runs on. Android and iPhone both run this file before the web app
   starts, so the screens are the web app's own and only what a browser cannot do here is passed to the phone.
   The same file is used in the R&B app and in Mukoto. Change it in one place and copy it to the other.
   Web to phone: {a:'share'|'save'|'open'|'clock'|'news'|'notice'|'tickets'|'place'|'placeoff'|'ready', ...}
   Phone to web: __phone.edges(top,bottom), .place(id,lat,lng,acc,err), .news(state), .back(), .say(text) */
(() => {
  if (window.top !== window || window.__phone) return;
  const start = window.__phoneStart || {}, android = !!window.phoneApp;
  const tell = m => { const t = JSON.stringify(m); try { android ? phoneApp.postMessage(t) : webkit.messageHandlers.phoneApp.postMessage(t); } catch (e) {} };
  const put = (o, k, value) => { try { Object.defineProperty(o, k, { value, configurable: true, writable: true }); } catch (e) {} };
  const P = put(window, '__phone', {}) || window.__phone;
  put(navigator, 'standalone', true);
  /* The files are inside the app already, so a second saved copy would only go out of date. */
  try { delete Navigator.prototype.serviceWorker; } catch (e) {}

  /* How much of the top and bottom the phone's own clock and buttons cover. */
  P.edges = (t, b) => { const s = document.documentElement && document.documentElement.style; if (s) { s.setProperty('--sat', t + 'px'); s.setProperty('--sab', b + 'px'); } };
  if (android) { P.edges(start.top || 0, start.bottom || 0); document.addEventListener('DOMContentLoaded', () => P.edges(start.top || 0, start.bottom || 0)); }

  /* iPhone only: files the page asks for later (the map, the logo, icons) are inside the app and handed over here. */
  if (window.__phoneFiles) {
    const F = window.__phoneFiles, made = {}; delete window.__phoneFiles;
    const mine = v => { let u; try { u = new URL(v, location.href); } catch (e) { return v; } const f = u.origin === location.origin && F[u.pathname]; if (!f) return v; return made[u.pathname] = made[u.pathname] || URL.createObjectURL(new Blob([Uint8Array.from(atob(f[1]), c => c.charCodeAt(0))], { type: f[0] })); };
    for (const C of [HTMLScriptElement, HTMLImageElement]) { const d = Object.getOwnPropertyDescriptor(C.prototype, 'src'); Object.defineProperty(C.prototype, 'src', { ...d, set(v) { d.set.call(this, mine(v)); } }); }
    /* A stylesheet is put into the page itself: the page's own rules allow that, and not a stylesheet from elsewhere. */
    const add = Node.prototype.appendChild, css = n => { if (!(n instanceof HTMLLinkElement) || n.rel !== 'stylesheet') return null; const f = F[new URL(n.href, location.href).pathname]; if (!f) return null; const s = document.createElement('style'); s.textContent = new TextDecoder().decode(Uint8Array.from(atob(f[1]), c => c.charCodeAt(0))); setTimeout(() => n.onload && n.onload()); return s; };
    Node.prototype.appendChild = function (n) { const s = css(n); return s ? (add.call(this, s), n) : add.call(this, n); };
    const swap = e => e.querySelectorAll && [e, ...e.querySelectorAll('img[src]')].forEach(i => { if (i.tagName !== 'IMG') return; const v = i.getAttribute('src'); if (v && !/^(https?|data|blob):/.test(v)) i.src = v; });
    new MutationObserver(l => l.forEach(m => m.type === 'attributes' ? swap(m.target) : m.addedNodes.forEach(swap))).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
  }

  /* ----- sharing, saving and opening ----- */
  if (android) {
    put(navigator, 'canShare', d => !(d && d.files && d.files.length));
    put(navigator, 'share', async d => { tell({ a: 'share', t: [d.title !== d.text && d.text ? '' : d.title, d.text, d.url].filter(Boolean).join(' ') }); });
    const open = window.open.bind(window);
    window.open = (u, ...r) => { if (!u) return open(u, ...r); tell({ a: 'open', u: new URL(u, location.href).href }); return null; };
  }
  /* A page may not read its own "blob:" address back (its safety rules), so the file itself is remembered for a while. */
  const made = new Map(), give = URL.createObjectURL.bind(URL);
  URL.createObjectURL = o => { const u = give(o); if (o instanceof Blob) { made.set(u, o); if (made.size > 30) made.delete(made.keys().next().value); } return u; };
  const save = a => {
    let b = made.get(a.href); const f = new FileReader();
    if (!b && a.href.startsWith('data:')) { const [h, d] = a.href.split(/,(.*)/s), t = h.slice(5).split(';'); b = new Blob([h.endsWith(';base64') ? Uint8Array.from(atob(d), c => c.charCodeAt(0)) : decodeURIComponent(d)], { type: t[0] }); }
    if (!b) return;
    f.onload = () => tell({ a: 'save', n: a.download || 'File', t: (b.type || 'application/octet-stream').split(';')[0], d: String(f.result).split(',')[1] }); f.readAsDataURL(b);
  };
  const ours = a => a.hasAttribute('download') && /^(blob|data):/.test(a.href), click = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () { return ours(this) ? void save(this) : click.call(this); };
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[download]'); if (a && ours(a)) { e.preventDefault(); save(a); } }, true);

  /* ----- where the phone is: asked for once, by the phone itself (iPhone; Android's browser part asks the same way) ----- */
  if (!android) {
    const W = {}; let n = 0;
    P.place = (id, lat, lng, acc, err) => {
      const w = W[id]; if (!w) return; if (w.once) delete W[id];
      if (err) w.no && w.no({ code: err, message: '', PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 });
      else w.ok({ coords: { latitude: lat, longitude: lng, accuracy: acc, altitude: null, altitudeAccuracy: null, heading: null, speed: null }, timestamp: Date.now() });
    };
    const ask = (once, ok, no) => { const id = ++n; W[id] = { once, ok, no }; tell({ a: 'place', id, once }); return id; };
    put(navigator, 'geolocation', { getCurrentPosition: (ok, no) => void ask(true, ok, no), watchPosition: (ok, no) => ask(false, ok, no), clearWatch: id => { delete W[id]; tell({ a: 'placeoff', id }); } });
  }

  /* ----- notifications, where the app has them ----- */
  if (start.news) {
    let state = start.news, wait = [];
    P.news = s => { state = s; wait.splice(0).forEach(f => f(s)); };
    const N = function (title, o) { tell({ a: 'notice', t: title, d: (o && o.body) || '' }); };
    Object.defineProperty(N, 'permission', { get: () => state });
    N.requestPermission = () => new Promise(f => { wait.push(f); tell({ a: 'news' }); });
    put(window, 'Notification', N);
  }

  /* ----- the clock at the top and the phone's buttons at the bottom: white over a dark picture, black over a light page ----- */
  const shade = c => { const m = /rgba?\(([\d.]+), ?([\d.]+), ?([\d.]+)(?:, ?([\d.]+))?/.exec(c); return !m || (m[4] !== undefined && +m[4] < .5) ? null : (m[1] * 299 + m[2] * 587 + m[3] * 114) / 1000 < 140; };
  const darkAt = y => {
    for (const e of document.elementsFromPoint(innerWidth * .3, y)) {
      if (/^(IMG|VIDEO|IFRAME)$/.test(e.tagName)) return true; if (e.tagName === 'CANVAS') return false;
      const s = getComputedStyle(e); if (+s.opacity < .5) continue;
      if (s.backgroundImage.includes('url(')) return true;
      const k = shade(s.backgroundImage) ?? shade(s.backgroundColor); if (k !== null) return k;
    }
    return false;
  };
  /* A page that has been scrolled does not show through behind the clock. A picture header, a map or a video still fills the whole screen. */
  const strip = document.createElement('div'); strip.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:2147483000;pointer-events:none;display:none;height:' + (android ? 'var(--sat)' : 'env(safe-area-inset-top)'); strip.setAttribute('aria-hidden', 'true');
  const cover = () => {
    for (let e = document.elementFromPoint(innerWidth / 2, 6); e; e = e.parentElement) {
      if (e.tagName === 'CANVAS' || e.tagName === 'VIDEO' || e.tagName === 'IFRAME') return '';
      const s = getComputedStyle(e), page = e === document.documentElement || e === document.body, box = page ? document.scrollingElement : e;
      if (page || /auto|scroll/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 4) {
        if (box.scrollTop < 8 || box.scrollTop + box.clientHeight < innerHeight * .8 && box.clientHeight < innerHeight * .8) return '';
        const h = box.querySelector(window.__phoneHero || '.hero'); if (h && h.getBoundingClientRect().bottom > 56) return '';
        for (let b = page ? document.getElementById('app') || document.body : box; b; b = b.parentElement) { const c = getComputedStyle(b).backgroundColor, k = shade(c); if (k !== null) return k ? '' : c; }
        return '#fff';
      }
      if (s.position === 'fixed') return '';
    }
    return '';
  };
  let was = null; setInterval(() => { if (document.hidden || !document.body) return; if (!strip.parentNode) document.body.appendChild(strip);
    const c = cover(); strip.style.display = c ? 'block' : 'none'; strip.style.background = c;
    const d = !c && darkAt(6), f = darkAt(innerHeight - 6); if (was !== d + '|' + f) { was = d + '|' + f; P.dark = d; tell({ a: 'clock', dark: d, foot: f }); } }, 350);

  /* ----- Android's back button and the iPhone's swipe from the edge: press the Back or Close that is on top ----- */
  const seen = b => { const r = b.getBoundingClientRect(); if (!r.width || r.bottom < 1 || r.top > innerHeight - 1 || r.right < 1 || r.left > innerWidth - 1) return false; const t = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2))); return !!t && (b === t || b.contains(t)); };
  const all = s => [...document.querySelectorAll(s)], name = b => (b.getAttribute('aria-label') || b.textContent).trim();
  P.back = () => {
    const box = all('[role="alertdialog"],.dlg').filter(x => x.getBoundingClientRect().width).pop();
    if (box) { const b = [...box.querySelectorAll('button')].filter(seen), no = b.find(x => /^(cancel|not now|go back|keep|no|later|close|ok|got it)/i.test(name(x))); if (no) no.click(); else if (b.length === 1) b[0].click(); return true; }
    const B = all('button,a,[role="button"]'), back = B.filter(b => /^(back|go back|back to .*)$/i.test(name(b))), close = B.filter(b => /^(close|close .*|dismiss)$/i.test(name(b)) && !/^dismiss$/i.test(name(b)));
    const b = back.find(seen) || close.find(seen); if (b) { b.click(); return true; }
    const scrim = all('.scrim[data-a="close"]').pop(); if (scrim) { scrim.click(); return true; }
    /* The button can be scrolled out of sight: look for it in the page that fills the middle of the screen. */
    for (let e = document.elementFromPoint(innerWidth / 2, innerHeight / 2); e && e !== document.body; e = e.parentElement) { const x = back.find(y => e.contains(y) && y.offsetWidth) || (e.matches('[role="dialog"]') && close.find(y => e.contains(y) && y.offsetWidth)); if (x) { x.click(); return true; } }
    const home = document.querySelector('#nav button'); if (home && home.offsetWidth && !home.matches('.on,[aria-current]')) { home.click(); return true; }
    return false;
  };
  P.say = t => { try { toast(t); } catch (e) {} };

  /* ----- this app's own extras, written by the app ----- */
  addEventListener('load', () => { tell({ a: 'ready' }); if (window.__phoneApp) __phoneApp(tell); });
})();
