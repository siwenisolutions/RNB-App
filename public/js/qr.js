/* Draws a ticket's QR code. The code itself comes from the website, which also checks it at the door. */
const RDLQR=(function(){
  function svg(text){
    try{
      const q=qrcode(0,'M');q.addData(text);q.make();
      const n=q.getModuleCount();let d='';
      for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))d+=`M${c} ${r}h1v1h-1z`;
      return `<svg viewBox="-2 -2 ${n+4} ${n+4}" width="100%" height="100%" shape-rendering="crispEdges" role="img" aria-label="Ticket QR code"><rect x="-2" y="-2" width="${n+4}" height="${n+4}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
    }catch(e){return '<div style="padding:8px;font-size:11px">QR unavailable</div>'}
  }
  return{svg};
})();
