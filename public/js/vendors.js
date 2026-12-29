/* Vendors on the Merch and Tickets pages: the stalls and business accounts our team approved (VENDORS, site.js).
   The website says which page each one belongs on. Anyone can apply for a stall from here. */
const vPic=(v,sz)=>v.photo&&/^\/api\/app\/people\//.test(v.photo)?`<span class="pa" style="width:${sz}px;height:${sz}px;overflow:hidden"><img src="${esc(SITE_ORIGIN+v.photo)}" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover"></span>`:pAv([G.a,G.b,G.c][(+String(v.key).slice(1)||0)%3],v.name,sz);
const vLine=v=>[v.kind,v.city].filter(Boolean).map(esc).join(' · ');
const vCash=c=>'$'+(c/100).toFixed(2).replace(/\.00$/,'');
function vendorsHTML(where){
  const all=VENDORS.filter(v=>v[where]),open=S.vall===where,list=open?all:all.slice(0,5),st=where==='tickets'&&EVENTS.filter(e=>e.stall).sort((a,b)=>a.stall-b.stall)[0];
  return secHead('store','Vendors',all.length>5?'vall':'',where,open?'Show less':'View all',where==='merch'?'Businesses that sell with us':'Food, drinks and stalls at our nights')
  +list.map(v=>`<button class="acrow" data-a="vendor" data-v="${esc(v.key)}">${vPic(v,48)}<span style="flex:1;min-width:0;text-align:left"><b>${esc(v.name)}</b><span class="mute">${vLine(v)}</span></span>${svg('go','style="width:18px;height:18px;flex:none"')}</button>`).join('')
  +(st?`<div class="vapp"><span style="flex:1;min-width:0"><b>Trade at ${esc(st.name)}</b><span>Stalls from ${vCash(st.stall)}</span></span><button class="btn sm" data-a="stall" data-v="${st.id}" style="flex:none">Book a stall</button></div>`
  :`<div class="vapp"><span style="flex:1;min-width:0"><b>Sell at our nights</b><span>Tell us about your business. Our team looks at every application.</span></span><button class="btn sm" data-a="vapply" style="flex:none">Apply</button></div>`);
}
Object.assign(A,{
  vall:w=>{S.vall=S.vall===w?'':w;rerender()},
  vendor:k=>{if(VENDORS.some(v=>v.key===k))openSheet('vendor',{k})},
  vapply:()=>openSiteWindow(SITE_ORIGIN+'/vendor#apply'),
  stall:id=>openSiteWindow(SITE_ORIGIN+'/events/'+(+id)+'?vendors=1'),
  vprof:h=>A.puser('@'+h)
});
const _shV=sheetHTML;sheetHTML=function(){
  if(!S.sheet||S.sheet.type!=='vendor')return _shV.apply(this,arguments);
  const v=VENDORS.find(x=>x.key===S.sheet.k);if(!v)return '';
  const pic=(g,i)=>`<span style="position:relative;width:48px;height:48px;border-radius:14px;overflow:hidden;flex:none">${bg(g,i,160)}</span>`;
  const row=(a,id,p,b,s)=>`<button class="acrow" data-a="${a}" data-v="${id}">${p}<span style="flex:1;min-width:0;text-align:left"><b>${esc(b)}</b><span class="mute">${esc(s)}</span></span></button>`;
  const part=(ic,t,h)=>`<b class="hico" style="font-size:16px;margin:16px 0 10px">${hIc(ic)}${t}</b>${h}`;
  const evs=EVENTS.filter(e=>(v.event_ids||[]).includes(e.id)),prods=PRODUCTS.map((p,i)=>({p,i})).filter(x=>(v.product_ids||[]).includes(x.p.siteId)),items=v.items||[];
  return `<div class="row" style="gap:14px">${vPic(v,64)}<div style="min-width:0"><h2 class="sh-title" style="margin:0">${esc(v.name)}</h2><div class="mute" style="font-size:14px;margin-top:2px">${vLine(v)}</div></div></div>
  ${v.about?`<p style="font-size:15px;line-height:1.5;margin:14px 0 0;white-space:pre-line">${esc(v.about)}</p>`:''}
  ${evs.length?part('ticket','Find them at',evs.map(e=>row('evinfo',e.id,pic(e.g,e.img),e.name,fmtDate(e.iso)+' · '+e.venue)).join('')):''}
  ${prods.length?part('bag','In our shop',prods.map(({p,i})=>row('prod',i,pic(p.g,p.img),p.n,!p.inStock?'Sold out':p.p?'$'+p.p:'Ask for the price')).join('')):''}
  ${items.length?part('store','What they sell',`<div style="background:#fff;border-radius:22px;padding:2px 16px">${items.map(i=>`<div class="vit"><span>${esc(i.name)}</span>${i.price_cents>0?`<b>${vCash(i.price_cents)}</b>`:''}</div>`).join('')}</div>`):''}
  ${v.handle?`<button class="btn" data-a="vprof" data-v="${esc(v.handle)}" style="margin-top:16px">See profile</button>`:''}`;
};
if(S.screen)rerender();
