// Talks to the backend: REST calls + realtime updates over Socket.IO
const socket=window.io?io():null;
const ago=t=>{const m=Math.round((Date.now()-t)/60000);return m<1?'<1 min':m+' min'};
const setConn=ok=>{$('conn').textContent=ok?'Live: connected to server':'Offline: server not reachable'};
async function api(path,opt){
 const r=await fetch('/api'+path,Object.assign({headers:{'Content-Type':'application/json'}},opt));
 const j=await r.json().catch(()=>({}));
 if(!r.ok)throw new Error(j.error||('HTTP '+r.status));
 return j}
function applyState(st){
 st.hospitals.forEach(x=>{const h=H.find(y=>y.id===x.id);if(h){['icu','vent','ct','cath','blood'].forEach(k=>h[k]=x[k]);h.age=ago(x.updatedAt)}});
 S.trips=st.trips;
 if(S.hold){const t=st.trips.find(x=>x.id===S.hold.id);if(!t||t.status!=='held')S.hold=null}}
function onState(){
 render();
 if(!$('v-er').classList.contains('hidden'))renderER();
 if(!$('v-admin').classList.contains('hidden'))renderAdmin()}
function sendMist(){if(S.hold&&S.mist)api('/trips/'+S.hold.id+'/mist',{method:'POST',body:JSON.stringify({mist:S.mist})}).catch(()=>{})}
async function boot(){try{applyState(await api('/state'));setConn(true);onState()}catch(e){setConn(false)}}
if(socket){
 socket.on('connect',()=>setConn(true));
 socket.on('disconnect',()=>setConn(false));
 socket.on('state',st=>{applyState(st);onState()})}
