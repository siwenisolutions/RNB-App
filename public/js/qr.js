/* Ticket QR: signed payloads + SVG rendering. DEMO signing key lives in the client, so
   this is a prototype. For real gate control, sign and verify on a server (one-time use). */
const RDLQR=(function(){
  const KEY='rdl-demo-signing-key';
  async function sig(str){
    try{
      if(window.crypto&&crypto.subtle){
        const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(KEY),{name:'HMAC',hash:'SHA-256'},false,['sign']);
        const s=await crypto.subtle.sign('HMAC',k,new TextEncoder().encode(str));
        return [...new Uint8Array(s)].slice(0,8).map(b=>b.toString(16).padStart(2,'0')).join('');
      }
    }catch(e){}
    let h=0x811c9dc5;const s=KEY+str;
    for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}
    return ('00000000'+h.toString(16)).slice(-8)+'00000000';
  }
  async function make(t){const p=['RDL1',t.id,t.ev,t.tier,t.adm].join('|');return p+'|'+await sig(p)}
  function svg(text){
    try{
      const q=qrcode(0,'M');q.addData(text);q.make();
      const n=q.getModuleCount();let d='';
      for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))d+=`M${c} ${r}h1v1h-1z`;
      return `<svg viewBox="-2 -2 ${n+4} ${n+4}" width="100%" height="100%" shape-rendering="crispEdges" role="img" aria-label="Ticket QR code"><rect x="-2" y="-2" width="${n+4}" height="${n+4}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
    }catch(e){return '<div style="padding:8px;font-size:11px">QR unavailable</div>'}
  }
  const usedKey='rdl_used';
  function usedMap(){try{return JSON.parse(localStorage.getItem(usedKey)||'{}')}catch(e){return {}}}
  async function verify(text){
    const p=String(text||'').trim().split('|');
    if(p.length!==6||p[0]!=='RDL1')return{status:'invalid',why:'Not an RNB ticket'};
    const body=p.slice(0,5).join('|');
    if((await sig(body))!==p[5])return{status:'invalid',why:'Signature does not match'};
    const info={id:p[1],ev:+p[2],tier:p[3],adm:+p[4]};
    const u=usedMap();
    if(u[info.id])return{status:'used',info,at:u[info.id]};
    return{status:'valid',info};
  }
  function markUsed(id){const u=usedMap();u[id]=Date.now();try{localStorage.setItem(usedKey,JSON.stringify(u))}catch(e){}}
  function isUsed(id){return !!usedMap()[id]}
  return{make,svg,verify,markUsed,isUsed};
})();
