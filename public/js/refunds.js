/* Refunds: cancelling a paid ticket starts a refund, using the policy most ticketing platforms use.
   - 7 or more days before the event: 100% back to the original payment method
   - 24 hours to 7 days before: 50% back to the original payment method
   - Under 24 hours, or already scanned: no cancellation
   - Or take 100% as RnB Dancehall Lovers credit at any time before the 24-hour cut-off, available instantly
   Card refunds take 5 to 10 working days and mobile money refunds up to 24 hours (TEST MODE completes in seconds).
   On the real backend this must call the payment provider's refund API and be confirmed by webhook. */
(function(){
  'use strict';
  S.refunds=(load('rdl_refunds',[])||[]).filter(r=>r&&r.real);S.wallet=0;store('rdl_refunds',S.refunds);store('rdl_wallet',0);
  const saveR=()=>{store('rdl_refunds',S.refunds.slice(0,100));store('rdl_wallet',Math.round(S.wallet*100)/100)};
  const cents=n=>Math.round(n*100)/100;

  window.payInfo=(pw,price)=>{
    const k=RDLPay.kind(pw.method),lab=RDLPay.label(pw.method);
    const to=k==='card'&&pw.card?pw.card.brand+' •••• '+pw.card.last4:k==='mobile'?lab+' •••'+String(pw.phone||'').replace(/\D/g,'').slice(-3):k==='credit'?'RnB credit':lab;
    return{method:pw.method,kind:k,to,price,cc:pw.order.cc,at:Date.now()};
  };
  /* Country rules.
     Zimbabwe: Consumer Protection Act [Chapter 14:44] s20, and South Africa: Consumer Protection Act 68 of 2008 s17.
       You may cancel any advance booking. The seller may keep only a reasonable cancellation charge, and no charge at all
       if you can't attend because of a death or hospitalisation. Our charge scales with how close the event is.
     United Kingdom: the 14-day cancellation right in the Consumer Contracts Regulations 2013 does not cover leisure
       services for a specific date, so refunds follow our own policy: full refund up to 7 days before, none after. */
  const RULES={
    ZW:{law:'Zimbabwe Consumer Protection Act, section 20',tiers:[[168,1],[48,.9],[0,.75]],medical:true},
    ZA:{law:'South African Consumer Protection Act, section 17',tiers:[[168,1],[48,.9],[0,.75]],medical:true},
    GB:{law:'UK Consumer Contracts Regulations 2013 (no legal cancellation right for dated events)',tiers:[[168,1]],medical:false}
  };
  const rule=cc=>RULES[cc]||RULES.ZW;
  function policy(e){
    const hrs=(new Date(e.iso)-Date.now())/36e5,R=rule(e.cc),days=Math.max(0,Math.floor(hrs/24));
    if(hrs<=0)return{ok:false,hrs,days,R,why:'This event has already started.'};
    const tier=R.tiers.find(([h])=>hrs>=h);
    if(!tier)return{ok:false,hrs,days,R,why:'In the UK, tickets can be refunded up to 7 days before the event. The event is '+(days?days+' day'+(days===1?'':'s'):Math.ceil(hrs)+' hours')+' away.'};
    return{ok:true,rate:S.rf&&S.rf.medical&&R.medical?1:tier[1],base:tier[1],hrs,days,R};
  }
  function rateLabel(p,e){
    if(S.rf&&S.rf.medical&&p.R.medical)return '100% (no charge for death or hospitalisation)';
    const r=p.base;if(r===1)return '100% (7 or more days before)';
    return Math.round(r*100)+'% ('+(r>=.9?'2 to 7 days before':'under 48 hours before')+')';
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
  A.tcancel=v=>{
    const t=S.tix.find(x=>x.id===v);if(!t||t.cancelled)return;
    const e=EVENTS.find(x=>x.id===t.ev);if(!e)return;
    const tr=e.tiers.find(x=>x.id===t.tier)||e.tiers[0],price=t.pay?t.pay.price:(tr?tr.price:0),p=policy(e);
    const mode=RDLQR.isUsed(t.id)?'used':!p.ok?'blocked':!price?'free':'refund';
    S.rf={id:t.id,method:'orig',mode};openSheet('refund');
  };
  function voidTicket(t,tr,e){t.cancelled=Date.now();if(tr)tr.left++;store('rdl_tix2',S.tix.slice(0,60));if(e&&e.mine&&typeof saveEv==='function')saveEv();rerender();updateNav()}

  Object.assign(A,{
    rfm:v=>{S.rf.method=v;refreshSheet()},
    rfmed:()=>{S.rf.medical=!S.rf.medical;refreshSheet()},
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

  /* pop-up: the refund amount up front, then the choice */
  A.rffree=()=>{const t=S.tix.find(x=>x.id===S.rf.id);if(!t)return closeSheet();const e=EVENTS.find(x=>x.id===t.ev),tr=e&&(e.tiers.find(x=>x.id===t.tier)||e.tiers[0]);voidTicket(t,tr,e);closeSheet();ok('Ticket cancelled. Your spot was released.')};
  const _sh=sheetHTML;
  sheetHTML=function(){
    if(!S.sheet||S.sheet.type!=='refund')return _sh.apply(this,arguments);
    const t=S.tix.find(x=>x.id===S.rf.id);if(!t)return '';
    const e=EVENTS.find(x=>x.id===t.ev),tr=e.tiers.find(x=>x.id===t.tier)||e.tiers[0],p=policy(e),price=t.pay?t.pay.price:tr.price,mode=S.rf.mode;
    const head=(amt,label,sub,col)=>`<div class="rfhero" style="--c:${col}"><span class="rfring">${svg(mode==='refund'?'refresh':mode==='free'?'ticket':'lock','style="width:30px;height:30px"')}</span><div class="rflab">${label}</div><div class="rfamt">${amt}</div><div class="rfsub">${sub}</div></div>`;
    const tick=`<div class="rfcard"><div class="row between"><b>${esc(e.name)}</b><span>${esc(tr.name)}</span></div><div class="mute" style="font-size:12px;margin-top:2px">${fmtDate(e.iso)}, ${fmtTime(e.iso)} · Ticket ${esc(t.id)}</div></div>`;
    if(mode==='used')return head(money(e.cc,0),'No refund','This ticket was already scanned at the door.','#5f5f6b')+tick+`<button class="btn" data-a="close" style="margin-top:14px">Got it</button>`;
    if(mode==='blocked'){const h=Math.max(0,Math.round((new Date(e.iso)-Date.now())/36e5));
      return head(money(e.cc,0),'No refund available',esc(p.why||''),'#5f5f6b')+tick+`<p class="mute rfnote">${esc(p.R.law)}. Can't make it? Message the organiser about transferring your ticket to a friend.</p><button class="btn" data-a="close" style="margin-top:4px">Keep my ticket</button>`;}
    if(mode==='free')return head(money(e.cc,0),'Free ticket','Nothing to refund. Your spot goes to someone on the waiting list.','#4fa8ff')+tick+`<button class="btn" data-a="rffree" style="margin-top:14px;background:#ff5c7e">${svg('x','data-tg style="width:17px;height:17px;flex:none"')}Cancel my spot</button><button class="btn sec" data-a="close" style="margin-top:8px;background:var(--fill)">Keep my ticket</button>`;
    const credit=S.rf.method==='credit',amount=cents(credit?price:price*p.rate),kind=t.pay?t.pay.kind:'card',to=t.pay?t.pay.to:'your original payment method';
    const opt=(v,title,sub,amt)=>`<button class="rfopt ${S.rf.method===v?'on':''}" data-a="rfm" data-v="${v}" aria-pressed="${S.rf.method===v}"><i class="radio"></i><span style="flex:1;text-align:left;min-width:0"><b>${title}</b><span>${sub}</span></span><b>${amt}</b></button>`;
    return head(money(e.cc,amount),'You\'ll get back',credit?'As RnB credit, available instantly':'To '+esc(to)+', '+eta(kind),'#ff5c7e')+tick+
    `<div class="rfrows"><div><span>Ticket price</span><span>${money(e.cc,price)}</span></div><div><span>Refund rate</span><span>${credit?'100% as credit':rateLabel(p,e)}</span></div>${!credit&&p.rate<1?`<div><span>Cancellation charge</span><span>${money(e.cc,cents(price-amount))}</span></div>`:''}<div class="tot"><span>Refund</span><span>${money(e.cc,amount)}</span></div></div>
    <div style="display:grid;gap:6px;margin:12px 0 8px">${opt('orig','Original payment','Arrives '+eta(kind),money(e.cc,cents(price*p.rate)))}${opt('credit','RnB credit','Instant, 100%',money(e.cc,price))}</div>
    ${p.R.medical?`<label class="rfmed"><input type="checkbox" data-a="rfmed" ${S.rf.medical?'checked':''}><span>I can't attend because of a death or hospitalisation. No charge applies. We may ask for proof.</span></label>`:''}
    <p class="mute rfnote">Policy: ${esc(p.R.law)}. ${p.R.medical?'Full refund 7 or more days before, 90% from 2 to 7 days, 75% in the last 48 hours.':'Full refund up to 7 days before, no refunds after that.'} Your QR code stops working when you confirm. Test mode: no real money moves.</p>
    <button class="btn" data-a="rfgo" style="background:#ff5c7e">${svg('check','data-tg style="width:17px;height:17px;flex:none"')}Cancel and refund ${money(e.cc,amount)}</button>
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
