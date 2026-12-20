/* The payment receipt slip, after the reference design: a confetti heading, dashed
   tear lines, the ID / amount / date, who paid, and a barcode. Mirrors the website's
   receipt (see common.js) so tickets and merch show the same thing on both sides.
   Never says a payment went through unless the caller passes that wording. */
const RDLReceipt=(function(){
  function seeded(text){
    let h=2166136261;
    for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619)>>>0}
    return function(){h^=h<<13;h>>>=0;h^=h>>>17;h^=h<<5;h>>>=0;return h};
  }
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function barcode(text){
    const src=String(text||'RNB'),rnd=seeded(src);
    let bars='';
    for(let i=0;i<54;i++)bars+='<i style="width:'+(1+rnd()%3)+'px"></i>';
    return '<div class="rc-barcode"><div class="rc-bars" aria-hidden="true">'+bars+'</div>'
      +'<span class="rc-digits">'+esc(src.replace(/\D/g,'').slice(0,14)||'0')+'</span></div>';
  }
  function cell(label,value,cls){
    if(!value)return '';
    return '<div class="rc-cell '+(cls||'')+'"><span class="rc-label">'+esc(label)+'</span><b class="rc-value">'+esc(value)+'</b></div>';
  }
  function html(o){
    o=o||{};
    const grid='<div class="rc-grid">'
      +cell(o.idLabel||'ORDER ID',o.id)
      +cell('Amount',o.amountText,'end')
      +cell(o.whenLabel||'DATE & TIME',o.whenText,'wide')
      +'</div>';
    const pay=o.payer
      ?'<div class="rc-pay"><span class="rc-dots" aria-hidden="true"><i></i><i></i></span>'
        +'<div class="rc-pay-txt"><b>'+esc(o.payer)+'</b>'+(o.payLine?'<small>'+esc(o.payLine)+'</small>':'')+'</div></div>'
      :'';
    return '<div class="rc'+(o.tone?' rc-'+o.tone:'')+'">'
      +'<div class="rc-top"><span class="rc-badge" aria-hidden="true"></span>'
      +'<h3 class="rc-thanks">'+esc(o.title||'Thank you!')+'</h3>'
      +(o.sub?'<p class="rc-sub">'+esc(o.sub)+'</p>':'')+'</div>'
      +'<div class="rc-tear" aria-hidden="true"></div>'
      +'<div class="rc-body">'+grid+pay+'</div>'
      +'<div class="rc-tear" aria-hidden="true"></div>'
      +'<div class="rc-foot">'+barcode(o.code||o.id||'RNB')+'</div>'
      +'</div>';
  }
  return {html,barcode};
})();
