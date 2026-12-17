/* One checkout system (Paynow) behind the scenes. The country of the payer decides which
   methods are offered. In production the country must come from the server (for example the
   Cloudflare CF-IPCountry header) so it cannot be changed in the browser, and payments must be
   started and confirmed by a backend that holds the Paynow integration key. */
const RDLPay=(function(){
  const ALL=[
    ['ecocash','EcoCash','mobile'],['onemoney','OneMoney','mobile'],['innbucks','InnBucks','mobile'],['omari',"O'mari",'mobile'],
    ['zimswitch','ZimSwitch','card'],['card','Visa / Mastercard','card']
  ];
  function methodsFor(cc){return cc==='ZW'?ALL:ALL.filter(m=>m[0]==='card')}
  function kind(id){const m=ALL.find(x=>x[0]===id);return m?m[2]:'card'}
  function label(id){const m=ALL.find(x=>x[0]===id);return m?m[1]:id}
  /* Real brand artwork lives in /pay. OneMoney has no official artwork available, so it shows as text. */
  const LOGOS={ecocash:['pay/ecocash.svg'],onemoney:[],innbucks:['pay/innbucks.svg'],omari:['pay/omari.webp'],zimswitch:['pay/zimswitch.svg'],card:['pay/visa.svg','pay/mastercard.webp']};
  const logos=id=>LOGOS[id]||[];
  const NAMES={ZW:'Zimbabwe',ZA:'South Africa',GB:'the UK',XX:'your country'};
  const name=cc=>NAMES[cc]||NAMES.XX;
  function guess(){
    const tz=(Intl.DateTimeFormat().resolvedOptions().timeZone)||'';
    const reg=((navigator.language||'').split('-')[1]||'').toUpperCase();
    if(tz==='Africa/Harare'||reg==='ZW')return'ZW';
    if(tz==='Africa/Johannesburg'||reg==='ZA')return'ZA';
    if(tz==='Europe/London'||reg==='GB')return'GB';
    return'XX';
  }
  const detect=guess;
  /* Where the buyer is: looked up from their connection (no choice offered), with the phone's
     time zone and language as a backup. In production this must come from the server so it cannot be faked. */
  async function locate(){
    try{const c=sessionStorage.getItem('rdl_cc');if(c)return c}catch(e){}
    let cc=guess();
    try{
      const r=await Promise.race([fetch('https://api.country.is/').then(x=>x.json()),new Promise((_,j)=>setTimeout(()=>j(0),4000))]);
      const c=r&&r.country;
      if(c&&/^[A-Z]{2}$/.test(c))cc=(c==='ZW'||c==='ZA'||c==='GB')?c:'XX';
    }catch(e){}
    try{sessionStorage.setItem('rdl_cc',cc)}catch(e){}
    return cc;
  }
  /* Simulated: mobile money waits for an approval prompt, cards redirect to a hosted page. */
  function pay(o){
    const ms=kind(o.method)==='mobile'?3200:2400;
    return new Promise(res=>setTimeout(()=>res({ok:true,ref:'PN'+Date.now().toString(36).toUpperCase()}),ms));
  }
  return{methodsFor,kind,label,detect,locate,logos,name,pay};
})();
