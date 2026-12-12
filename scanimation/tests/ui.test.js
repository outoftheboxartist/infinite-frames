const ok=(c,m)=>{if(!c)throw new Error(m)};
const click=(p,a)=>p.click(`#artSeg button[data-a="${a}"]`);
// share of fully clear pixels inside the window of a front test patch, plus one opaque pixel's colour
const frontStats=p=>p.evaluate(async()=>{__sb.S.rock=false;const c=await __sb.buildPrint('front',true),x=c.getContext('2d'),ov=Math.max(__sb.S.ov,.3)*__sb.S.dpi|0,w=c.width-2*ov,d=x.getImageData(ov,ov,w,w).data;let open=0,op=null;
  for(let k=0;k<d.length;k+=4){if(d[k+3]===0)open++;else if(!op&&d[k+3]===255)op=[d[k],d[k+1],d[k+2]]}return{share:open/(d.length/4),op}});
module.exports=[
 ['picking Three paths sets the TV defaults and hides slit controls',async p=>{await click(p,'paths');const r=await p.evaluate(()=>{const S=__sb.S;return[S.winW,S.winH,S.lpi,S.G,...['#oneOpts','#multiOpts','#modeSeg'].map(s=>document.querySelector(s).offsetParent===null),document.querySelector('#pathOpts').offsetParent!==null]});ok(r.join()==='16,9,6,7,true,true,true,true',r.join())}],
 ['front grid lets through about 1/49 and is printed in the grid colour',async p=>{await click(p,'paths');await p.fill('#gridC','#112233');await p.dispatchEvent('#gridC','input');const r=await frontStats(p);ok(Math.abs(r.share-1/49)<.1/49,'share '+r.share);ok(r.op.join()==='17,34,51','colour '+r.op)}],
 ['changing the grid size redraws the preview with the ember straight on',async p=>{await click(p,'paths');await p.selectOption('#G','5');const r=await p.evaluate(()=>{const S=__sb.S;S.rock=false;S.ang=S.angY=0;__sb.changed();const pv=document.querySelector('#pv'),[x,y]=__sb.emberAt(2,2,5,pv.width,pv.height),d=pv.getContext('2d').getImageData(Math.round(x),Math.round(y),1,1).data;return[S.G,d[0],d[2]]});ok(r[0]===5&&r[1]>60&&r[1]>2*r[2],r.join())}],
 ['going back to Butterfly restores slits',async p=>{await click(p,'paths');await click(p,'fly');const r=await frontStats(p),N=await p.evaluate(()=>__sb.S.N);ok(Math.abs(r.share-1/N)<.15/N,'share '+r.share+' N '+N);const vis=await p.evaluate(()=>document.querySelector('#modeSeg').offsetParent!==null);ok(vis,'mode controls hidden')}],
 ['tiny grid holes warn',async p=>{await click(p,'paths');await p.selectOption('#G','9');await p.fill('#lpi','40');await p.dispatchEvent('#lpi','input');await p.selectOption('#dpi','200');const t=await p.textContent('#status');ok(/under 2 printer pixels/.test(t),t)}],
];
