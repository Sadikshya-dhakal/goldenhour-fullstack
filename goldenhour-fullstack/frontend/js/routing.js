// Traffic-aware routing and hospital ranking
const km=(a,b)=>{const A=N[a],B=N[b];return Math.hypot((A[0]-B[0])*111,(A[1]-B[1])*97.8)*1.3};
const fac=(b,live)=>live?1+(b-1)*S.k:1;
const col=f=>f<1.25?'#3b8f5a':f<1.6?'#d99a1c':'#c9372c';
function route(from,to,live){
 const d={},pv={},q=new Set(Object.keys(N));Object.keys(N).forEach(n=>d[n]=1e9);d[from]=0;
 while(q.size){let u=null;q.forEach(n=>{if(u===null||d[n]<d[u])u=n});q.delete(u);if(u===to)break;
  E.forEach(([a,b,f])=>{const v=a===u?b:b===u?a:null;if(!v||!q.has(v))return;const t=km(a,b)/40*60*fac(f,live);if(d[u]+t<d[v]){d[v]=d[u]+t;pv[v]=u}})}
 const p=[to];while(p[0]!==from&&pv[p[0]])p.unshift(pv[p[0]]);return{path:p,t:d[to]}}
function calc(){
 const rows=H.map(h=>{const r=route(S.inc,h.node,S.live);const free=route(S.inc,h.node,false).t;
  const miss=[...S.req].filter(c=>!h[c]);return{h,r,eta:r.t,delay:r.t-free,miss,ok:!miss.length,free}});
 rows.sort((a,b)=>(a.ok!==b.ok)?(a.ok?-1:1):a.eta-b.eta);return rows}
const capName=k=>CAP.find(x=>x[0]===k)[1];
