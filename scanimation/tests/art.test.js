const ok=(c,m)=>{if(!c)throw new Error(m)};
const paths=p=>p.evaluate(()=>{window.__sb.setArt('paths')});
// draws pose (i,j) at W x H and returns {mean luminance, pixel(x,y)}
const render=(p,i,j,G,W=320,H=180)=>p.evaluate(([i,j,G,W,H])=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');__sb.S.G=G;__sb.drawPose(x,i,j,G,W,H);
  const d=x.getImageData(0,0,W,H).data;let L=0;const cols=new Set();for(let k=0;k<d.length;k+=4){L+=.2126*d[k]+.7152*d[k+1]+.0722*d[k+2];if(cols.size<3)cols.add(d[k]+','+d[k+1]+','+d[k+2])}
  const[ex,ey]=__sb.emberAt(i,j,G,W,H);let best=null;for(let y=Math.max(0,Math.round(ey)-3);y<=Math.min(H-1,Math.round(ey)+3);y++)for(let xx=Math.max(0,Math.round(ex)-3);xx<=Math.min(W-1,Math.round(ex)+3);xx++){const k=(y*W+xx)*4;if(!best||d[k]>best[0])best=[d[k],d[k+1],d[k+2]]}
  return{L:L/(W*H),cols:[...cols],ember:best}},[i,j,G,W,H]);
module.exports=[
 ['pathOf names each path',async p=>{await paths(p);const r=await p.evaluate(()=>[[0,0],[6,3],[3,0],[5,1],[3,3],[1,5],[0,3]].map(([i,j])=>__sb.pathOf(i,j,7)));ok(r.join()==='none,evo,hand,eye,centre,none,evo',r.join())}],
 ['the eye is shut in exactly one diagonal pose',async p=>{await paths(p);const r=await p.evaluate(()=>[7,5,9].map(__sb.eyeShutK));ok(r.join()==='2,1,3',r.join())}],
 ['off-path poses are background only',async p=>{await paths(p);const r=await render(p,0,0,7);ok(r.cols.length===1&&r.cols[0]==='11,11,12',JSON.stringify(r.cols))}],
 ['fist is darker than open hand in grayscale',async p=>{await paths(p);const a=await render(p,3,0,7),b=await render(p,3,6,7);ok(b.L<a.L,`fist ${b.L} open ${a.L}`)}],
 ['the ember glows amber in every evolution pose and at the centre',async p=>{await paths(p);for(let i=0;i<7;i++){if(i===0)continue;const r=await render(p,i,3,7);const[R,G,B]=r.ember;ok(R>180&&G>80&&G<200&&B<120,`pose ${i}: ${r.ember}`)}}],
 ['the ember is the pupil on the eye path (open poses)',async p=>{await paths(p);for(const k of[1,3]){const r=await render(p,3+k,3-k,7);const[R,G,B]=r.ember;ok(R>180&&G>80&&G<200&&B<120,`k=${k}: ${r.ember}`)}}],
];
