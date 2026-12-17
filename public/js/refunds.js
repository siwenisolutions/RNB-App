/* Refunds: cancelling a paid ticket starts a refund, using the policy most ticketing platforms use.
   - 7 or more days before the event: 100% back to the original payment method
   - 24 hours to 7 days before: 50% back to the original payment method
   - Under 24 hours, or already scanned: no cancellation
   - Or take 100% as RnB Dancehall Lovers credit at any time before the 24-hour cut-off, available instantly
   Card refunds take 5 to 10 working days and mobile money refunds up to 24 hours (TEST MODE completes in seconds).
   On the real backend this must call the payment provider's refund API and be confirmed by webhook. */
(function(){
  'use strict';
  S.refunds=load('rdl_refunds',[]);S.wallet=+load('rdl_wallet',0)||0;
  const saveR=()=>{store('rdl_refunds',S.refunds.slice(0,100));store('rdl_wallet',Math.round(S.wallet*100)/100)};
  const cents=n=>Math.round(n*100)/100;

  window.payInfo=(pw,price)=>{
    const k=RDLPay.kind(pw.method),lab=RDLPay.label(pw.method);
    const to=k==='card'&&pw.card?pw.card.brand+' •••• '+pw.card.last4:k==='mobile'?lab+' •••'+String(pw.phone||'').replace(/\D/g,'').slice(-3):k==='credit'?'RnB credit':lab;
    return{method:pw.method,kind:k,to,price,cc:pw.order.cc,at:Date.now()};
  };
  function policy(e){
    const hrs=(new Date(e.iso)-Date.now())/36e5;
    if(hrs<24)return{ok:false};
    return{ok:true,rate:hrs>=168?1:.5,days:Math.floor(hrs/24)};
  }
  function eta(kind){return kind==='mobile'?'within 24 hours':kind==='credit'?'instantly':'in 5 to 10 working days'}

  /* finish refunds that were processing (test mode: a few seconds) */
  function tick(){
    let ch=false;
    S.refunds.forEach(r=>{if(r.status==='processing'&&Date.now()-r.at>8000){r.status='refunded';r.done=Date.now();ch=true;
      notify('order','Refund of '+money(r.cc,r.amount)+' for '+r.ev+' sent to '+r.to+'.',{banner:true})}});
    if(ch){saveR();if(S.screen==='tickets')rerender();if(typeof repage==='function')repage('ppay')}
  }
  setInterval(tick,3000);tick();

  /* cancel = refund sheet */
  A.tcancel=async v=>{
    const t=S.tix.find(x=>x.id===v);if(!t||t.cancelled)return;
    const e=EVENTS.find(x=>x.id===t.ev),tr=e&&(e.tiers.find(x=>x.id===t.tier)||e.tiers[0]);
    if(RDLQR.isUsed(t.id))return fail('This ticket was already scanned at the door.');
    if(!e)return;
    const p=policy(e);if(!p.ok)return fail('Tickets can\'t be cancelled in the 24 hours before the event.');
    const price=t.pay?t.pay.price:(tr?tr.price:0);
    if(!price){
      const y=await confirmDlg({title:'Cancel this ticket?',body:'Your free spot will go to someone else, and the QR code stops working straight away.',ok:'Cancel ticket',cancel:'Keep ticket',danger:true});
      if(!y)return;voidTicket(t,tr,e);ok('Ticket cancelled');return;
    }
    S.rf={id:t.id,method:'orig'};openSheet('refund');
  };
  function voidTicket(t,tr,e){t.cancelled=Date.now();if(tr)tr.left++;store('rdl_tix2',S.tix.slice(0,60));if(e&&e.mine&&typeof saveEv==='function')saveEv();rerender();updateNav()}

  Object.assign(A,{
    rfm:v=>{S.rf.method=v;refreshSheet()},
    rfgo:()=>{
      const t=S.tix.find(x=>x.id===S.rf.id);if(!t||t.cancelled)return closeSheet();
      const e=EVENTS.find(x=>x.id===t.ev),tr=e&&(e.tiers.find(x=>x.id===t.tier)||e.tiers[0]),p=policy(e);
      if(!p.ok){closeSheet();return fail('The cancellation window has closed.')}
      if(!RDLSec.limit('refund',5,600000))return fail('Too many refund requests. Try again later.');
      const price=t.pay?t.pay.price:tr.price,credit=S.rf.method==='credit';
      const amount=cents(credit?price:price*p.rate),kind=credit?'credit':(t.pay?t.pay.kind:'card'),to=credit?'RnB credit':(t.pay?t.pay.to:'your original payment method');
      const r={id:'RF'+Date.now().toString(36).toUpperCase(),tix:t.id,ev:e.name,cc:e.cc,amount,price,rate:credit?1:p.rate,kind,to,status:credit?'refunded':'processing',at:Date.now(),done:credit?Date.now():0};
      S.refunds.unshift(r);if(credit)S.wallet=cents(S.wallet+amount);t.refund=r.id;saveR();
      voidTicket(t,tr,e);closeSheet();
      setTimeout(()=>openSheet('success',{msg:{title:credit?'Credit added':'Refund started',body:(credit?money(e.cc,amount)+' is in your RnB credit now. Use it at checkout.':money(e.cc,amount)+' is on its way to '+to+', '+eta(kind)+'.')+' Reference '+r.id+'.',cta:'close',ctaLabel:'Done'}}),300);
      notify('order',credit?'You got '+money(e.cc,amount)+' credit for '+e.name+'.':'Refund '+r.id+' of '+money(e.cc,amount)+' started for '+e.name+'.',{banner:false});
    }
  });

  /* organiser cancels an event: every paid ticket gets a full refund to its original payment method */
  const _del=A.orgdelev;
  if(_del)A.orgdelev=async function(v){
    const e=EVENTS.find(x=>x.id===+v);const before=S.tix.filter(t=>e&&t.ev===e.id&&!t.cancelled).map(t=>t.id);
    await _del.apply(this,arguments);
    if(!e||EVENTS.includes(e))return;
    before.forEach(id=>{const t=S.tix.find(x=>x.id===id);if(!t||!t.cancelled)return;const tr=e.tiers.find(x=>x.id===t.tier)||e.tiers[0],price=t.pay?t.pay.price:tr.price;if(!price)return;
      const r={id:'RF'+Date.now().toString(36).toUpperCase()+id.slice(-2),tix:id,ev:e.name,cc:e.cc,amount:price,price,rate:1,kind:t.pay?t.pay.kind:'card',to:t.pay?t.pay.to:'your original payment method',status:'processing',at:Date.now(),done:0};
      S.refunds.unshift(r);t.refund=r.id});
    saveR();store('rdl_tix2',S.tix.slice(0,60));
  };

  /* sheet: refund options and breakdown */
  const _sh=sheetHTML;
  sheetHTML=function(){
    if(!S.sheet||S.sheet.type!=='refund')return _sh.apply(this,arguments);
    const t=S.tix.find(x=>x.id===S.rf.id);if(!t)return '';
    const e=EVENTS.find(x=>x.id===t.ev),tr=e.tiers.find(x=>x.id===t.tier)||e.tiers[0],p=policy(e),price=t.pay?t.pay.price:tr.price;
    const credit=S.rf.method==='credit',amount=cents(credit?price:price*p.rate),kind=t.pay?t.pay.kind:'card',to=t.pay?t.pay.to:'Original payment method';
    const opt=(v,ic,title,sub,amt)=>`<button class="pay ${S.rf.method===v?'on':''}" data-a="rfm" data-v="${v}" aria-pressed="${S.rf.method===v}"><span class="plogo" style="color:#c11fd6">${svg(ic,'style="width:22px;height:22px"')}</span><span style="flex:1;text-align:left"><b style="display:block;font-size:15px">${title}</b><span class="mute" style="font-size:12px">${sub}</span></span><b style="font-size:15px;margin-right:8px">${amt}</b><i class="radio"></i></button>`;
    return `<h2 class="sh-title">Cancel and refund</h2>
    <div class="rfcard"><div class="row between"><b>${esc(e.name)}</b><span>${esc(tr.name)}</span></div><div class="mute" style="font-size:13px;margin-top:2px">${fmtDate(e.iso)} · ${p.days} day${p.days===1?'':'s'} away · Ticket ${esc(t.id)}</div></div>
    <div class="rfrows"><div><span>Ticket price</span><span>${money(e.cc,price)}</span></div><div><span>Refund rate</span><span>${credit?'100% as credit':p.rate===1?'100%':'50% (within 7 days of the event)'}</span></div><div class="tot"><span>You get back</span><span>${money(e.cc,amount)}</span></div></div>
    <div style="display:grid;gap:8px;margin:12px 0">${opt('orig','refresh','Refund to '+esc(to),'Arrives '+eta(kind),money(e.cc,cents(price*p.rate)))}${opt('credit','sparkle','RnB Dancehall Lovers credit','Instant, 100% of the price, for any ticket or merch',money(e.cc,price))}</div>
    <p class="mute" style="font-size:12px;line-height:1.45;margin:0 2px 12px">Full refunds up to 7 days before the event, 50% after that, and no cancellations in the last 24 hours. Your QR code stops working as soon as you confirm. Test mode: no real money moves.</p>
    <button class="btn" data-a="rfgo" style="background:#ff5c7e">${svg('check','data-tg style="width:17px;height:17px;flex:none"')}Cancel ticket and refund ${money(e.cc,amount)}</button>
    <button class="btn sec" data-a="close" style="margin-top:8px;background:var(--fill)">Keep my ticket</button>`;
  };

  /* refunds list on the Payments page */
  window.refundsHTML=()=>{
    const st=r=>r.status==='refunded'?'<span class="rfst ok">Refunded</span>':'<span class="rfst">Processing</span>';
    return `<div class="shd hico">${svg('refresh','data-hi style="width:16px;height:16px;color:#c11fd6"')}Refunds and credit</div>
    <div style="padding:0 16px 10px"><div class="rfwal"><span>RnB credit</span><b>$${S.wallet.toFixed(2)}</b></div>
    ${S.refunds.length?S.refunds.map(r=>`<div class="rfli"><div style="flex:1;min-width:0"><b>${esc(r.ev)}</b><span class="mute">${esc(r.to)} · ${new Date(r.at).toLocaleDateString('en-GB',{day:'numeric',month:'short'})} · ${esc(r.id)}</span></div><div style="text-align:right"><b>${money(r.cc,r.amount)}</b>${st(r)}</div></div>`).join(''):'<p class="mute" style="font-size:13px;margin:8px 0">No refunds yet.</p>'}</div>`;
  };

  /* credit as a payment method at checkout */
  const _mf=RDLPay.methodsFor,_k=RDLPay.kind,_l=RDLPay.label,_lg=RDLPay.logos;
  RDLPay.methodsFor=cc=>(S.wallet>0?[['credit','RnB credit','credit']]:[]).concat(_mf(cc));
  RDLPay.kind=id=>id==='credit'?'credit':_k(id);
  RDLPay.label=id=>id==='credit'?'RnB credit ($'+S.wallet.toFixed(2)+' available)':_l(id);
  RDLPay.logos=id=>id==='credit'?['logo.png']:_lg(id);
  const _sp=startPay;
  startPay=async function(){
    const pw=S.pw;if(!pw||pw.step!=='pick'||pw.method!=='credit')return _sp.apply(this,arguments);
    const tot=pw.order.total;if(S.wallet<tot)return fail('Not enough credit. You have $'+S.wallet.toFixed(2)+'.');
    S.wallet=cents(S.wallet-tot);saveR();await finishPay(pw);ok('Paid with RnB credit');
  };

  /* ticket card shows the refund status */
  const _mt=myTickets;
  myTickets=function(){
    let h=_mt.apply(this,arguments);
    S.tix.forEach(t=>{if(!t.refund)return;const r=S.refunds.find(x=>x.id===t.refund);if(!r)return;
      const tag='Cancelled '+fmtDate(new Date(t.cancelled).toISOString());
      h=h.replace(tag,(r.status==='refunded'?'Refunded ':'Refund processing · ')+money(r.cc,r.amount)+' to '+esc(r.to))});
    return h;
  };
})();
