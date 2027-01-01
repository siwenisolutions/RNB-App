/* R&B Dancehall Lovers only: runs after phone.js, before the web app. */
if (window.top === window) {
  /* These fill the top of the screen, behind the clock. */
  window.__phoneHero = '.hero,#evmap';
  /* Links to an event or a piece of merch on the website open the same page here. */
  window.__phoneLink = async u => {
    const x = new URL(u), e = /^\/events\/(\d+)/.exec(x.pathname), item = +x.searchParams.get('item');
    for (let i = 0; i < 40; i++) {
      if (e && EVENTS.some(y => y.id === +e[1])) return A.event(e[1]);
      if (!e && item) { const n = PRODUCTS.findIndex(p => p.siteId === item); if (n > -1) { A.tab('shop'); return A.prod(n); } }
      if (!e && !item) return A.tab('shop');
      await new Promise(f => setTimeout(f, 300));
    }
    if (!e) A.tab('shop');
  };
  /* The phone reminds people of the events they hold a ticket for. */
  window.__phoneApp = tell => {
    let was; const look = () => { const ids = [...new Set(S.tix.filter(t => !t.cancelled && t.status !== 'used').map(t => String(t.ev)))].sort(), now = ids.join(); if (now !== was) { was = now; tell({ a: 'tickets', ids }); } };
    look(); setInterval(look, 20000);
  };
}
