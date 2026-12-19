// Main render(), event handlers and start-up (loaded last)
function render(){
 const rows=calc();
 if(!S.sel||!rows.find(r=>r.h.id===S.sel))S.sel=rows[0].h.id;
 const cur=rows.find(r=>r.h.id===S.sel);
 $('reqs').innerHTML=CAP.map(([k,l])=>`<span class="chip req ${S.req.has(k)?'on':''}" data-k="${k}">${l}</span>`).join('');
 const gps=[...rows].sort((a,b)=>a.free-b.free)[0];let c='';
 if(!rows.some(r=>r.ok))c=`<div class="note"><b>No hospital meets all requirements.</b> Remove a requirement or alert the control room for inter-hospital transfer.</div>`;
 else if(gps.miss.length&&gps.h.id!==rows[0].h.id)c=`<div class="note"><b>Nearest by distance: ${gps.h.short} (${Math.round(gps.free)} min).</b> Unsuitable: ${gps.miss.map(m=>capName(m)+' unavailable').join(', ')}. Recommended: <b>${rows[0].h.short}</b>, ${Math.round(rows[0].eta)} min.</div>`;
 else c=`<div class="note g">Best match is also the closest suitable option: <b>${rows[0].h.short}</b>.</div>`;
 $('callout').innerHTML=c;
 $('rkinfo').textContent=S.live?'time = distance x live traffic':'distance only';
 $('rank').innerHTML=rows.map((r,i)=>{const h=r.h;
  const chips=CAP.map(([k,l])=>{const n=(k==='icu'||k==='vent')?h[k]:null;return `<span class="chip ${S.req.has(k)?(h[k]>0?'ok':'no'):'xx'}">${l}${n!==null?' '+n:''}</span>`}).join('');
  return `<tr class="cursor-pointer ${h.id===S.sel?'sel':''} ${r.ok?'':'dim'}" data-h="${h.id}"><td><b>${i+1}. ${h.name}</b><div class="mt">${r.ok?'Meets all requirements':'<span class="bad">Missing: '+r.miss.map(capName).join(', ')+'</span>'} &middot; updated ${h.age} ago</div></td>
  <td><div class="eta">${Math.round(r.eta)}<span class="text-xs mt font-normal"> min</span></div><div class="${r.delay>2?'wn':'mt'}">${r.delay>0.5?'+'+Math.round(r.delay)+' traffic':'clear'}</div></td><td><div class="chips">${chips}</div></td></tr>`}).join('');
 const hb=$('holdbox');
 if(S.hold){const h=H.find(x=>x.id===S.hold.hid);hb.innerHTML=`<div class="kv"><div>Trip ID</div><div class="mono"><b>${S.hold.id}</b></div><div>Bed held at</div><div>${h.name}</div><div>Hold expires</div><div class="mono" id="hexp"></div><div>Status</div><div class="ok">Locked. Other units now see one ICU bed less.</div></div><div class="mt-3"><button class="b" id="rel">Release hold</button></div>`}
 else hb.innerHTML=`<div class="flex gap-3 items-center justify-between"><div>Selected: <b>${cur.h.short}</b> &middot; ETA ${Math.round(cur.eta)} min<div class="mt">${cur.ok?'Locks one ICU bed under a unique Trip ID for 20 min.':'This hospital is missing required capability.'}</div></div><button class="b p" id="hold" ${cur.h.icu<1?'disabled':''}>Hold bed</button></div>`;
 drawMap(cur);
 $('k1').textContent=Math.round(rows[0].eta)+' min';$('k2').textContent=rows.filter(r=>r.ok).length+' of '+H.length;$('k3').textContent=H.reduce((a,h)=>a+h.icu,0);$('k4').textContent=S.hold?1:0;
 renderCards();
}
/* ---------- events ---------- */
$('inc').innerHTML=['lakeside','chip','mahen','airport','pardi','phulbari','newroad'].map(k=>`<option value="${k}">${N[k][2]}</option>`).join('');
$('inc').onchange=e=>{S.inc=e.target.value;S.sel=null;render()};
$('trf').onchange=e=>{S.k=+e.target.value;render()};
$('mode').onchange=e=>{S.live=e.target.value==='live';render()};
$('ptype').onchange=e=>{S.req=new Set(PRE[e.target.value]);S.sel=null;render()};
document.addEventListener('click',e=>{
 const c=e.target.closest('.chip.req');if(c){const k=c.dataset.k;S.req.has(k)?S.req.delete(k):S.req.add(k);S.sel=null;render();return}
 const r=e.target.closest('[data-h]');if(r&&r.closest('#v-disp')){S.sel=r.dataset.h;render();return}
 if(e.target.id==='arr'){api('/trips/'+e.target.dataset.t+'/arrive',{method:'POST'}).catch(err=>alert(err.message));return}
 if(e.target.id==='hold'){const cur=calc().find(r=>r.h.id===S.sel);
  api('/trips',{method:'POST',body:JSON.stringify({hid:cur.h.id,from:N[S.inc][2],ptype:$('ptype').selectedOptions[0].text,req:[...S.req],etaMin:cur.eta})})
   .then(t=>{S.hold=t;S.erh=t.hid;sendMist();render()}).catch(err=>alert('Bed hold failed: '+err.message));return}
 if(e.target.id==='rel'){api('/trips/'+S.hold.id+'/release',{method:'POST'}).then(()=>{S.hold=null;render()}).catch(err=>alert(err.message))}
});
$('nav').onclick=e=>{const bt=e.target.closest('button');const v=bt&&bt.dataset.v;if(!v)return;
 [...$('nav').children].forEach(b=>b.classList.toggle('on',b===bt));
 ['disp','hosp','mist','er','admin'].forEach(x=>$('v-'+x).classList.toggle('hidden',x!==v));
 if(v==='er')renderER();if(v==='admin')renderAdmin();if(v==='disp'&&LM)setTimeout(()=>LM.invalidateSize(),50)};

setInterval(tick,1000);
render();
boot();
