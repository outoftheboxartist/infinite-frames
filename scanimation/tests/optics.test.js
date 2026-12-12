const ok=(c,m)=>{if(!c)throw new Error(m)};
const paths=p=>p.evaluate(()=>{window.__sb.setArt('paths')});
module.exports=[
 ['straight on shows the centre pose for G=5,7,9',async p=>{await paths(p);const r=await p.evaluate(()=>[5,7,9].map(G=>{__sb.S.G=G;return __sb.visiblePose(0,0)}));ok(JSON.stringify(r)==='[[2,2],[3,3],[4,4]]',JSON.stringify(r))}],
 ['small right tilt moves to i=c+1, small up tilt to j=c-1',async p=>{await paths(p);const r=await p.evaluate(()=>{__sb.S.G=7;const S=__sb.S,step=Math.atan(1/S.lpi/S.G/S.gap)*180/Math.PI*1.1;return[__sb.visiblePose(step,0),__sb.visiblePose(0,step)]});ok(JSON.stringify(r)==='[[4,3],[3,2]]',JSON.stringify(r))}],
 ['extreme tilts stay in range',async p=>{await paths(p);const r=await p.evaluate(()=>[[30,30],[-30,-30],[30,-30]].map(a=>__sb.visiblePose(...a)));ok(r.flat().every(v=>Number.isInteger(v)&&v>=0&&v<7),JSON.stringify(r))}],
 ['front grid open share is about 1/G^2',async p=>{await paths(p);const s=await p.evaluate(()=>{const M=__sb.pixelMaps(600,600,300,0,0,600,600);let n=0;for(const v of M.open)n+=v;return n/M.open.length});ok(Math.abs(s-1/49)<0.3/49,String(s))}],
 ['back map uses all G*G poses',async p=>{await paths(p);const n=await p.evaluate(()=>new Set(__sb.pixelMaps(600,600,300,0,0,600,600).pose).size);ok(n===49,String(n))}],
 ['the centre pose is centred: a little under half a pose either way stays centre, and each path end is reachable',async p=>{await paths(p);const r=await p.evaluate(()=>{__sb.S.G=7;const S=__sb.S,a=k=>Math.atan(k/S.lpi/S.G/S.gap)*180/Math.PI;
   return[__sb.visiblePose(a(.45),a(.45)),__sb.visiblePose(-a(.45),-a(.45)),__sb.visiblePose(0,-a(3)),__sb.visiblePose(0,a(3)),__sb.visiblePose(-a(3),0),__sb.visiblePose(a(3),0)]});
   ok(JSON.stringify(r)==='[[3,3],[3,3],[3,6],[3,0],[0,3],[6,3]]',JSON.stringify(r))}],
 ['straight on from the viewing distance, every hole looks onto the centre pose (print matches preview)',async p=>{await paths(p);const r=await p.evaluate(()=>{const S=__sb.S,W=600,H=600,P=300/S.lpi,M=__sb.pixelMaps(W,H,300,0,0,W,H),G=S.G,c=(G-1)>>1;let n=0,hit=0;
   // the eye at the viewing distance sees front point x on the back at x*stretch, which is pose gridPoseAt(x/P) because the back pitch is P*stretch
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=y*W+x;if(M.open[k]){n++;const[i,j]=__sb.gridPoseAt((x+.5-W/2)/P,(y+.5-H/2)/P,G);if(i===c&&j===c)hit++}}return hit/n});ok(r===1,String(r))}],
];
