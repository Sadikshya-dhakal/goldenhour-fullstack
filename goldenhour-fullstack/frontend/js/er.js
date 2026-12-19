// ER pre-arrival board and countdown timers
/* ---------- ER board ---------- */
function renderER(){
 $('erh').innerHTML=H.map(h=>`<option value="${h.id}" ${h.id===S.erh?'selected':''}>${h.name}</option>`).join('');
 const mine=S.trips.filter(a=>a.hid===S.erh&&a.status==='held');if(!mine.find(a=>a.id===S.erSel))S.erSel=mine[0]&&mine[0].id;
 $('inb').innerHTML=mine.length?mine.map(a=>`<tr data-t="${a.id}" class="cursor-pointer ${a.id===S.erSel?'sel':''}"><td class="mono">${a.id}${(S.hold&&a.id===S.hold.id)?' <span class="tag">NEW</span>':''}<div class="mt">from ${esc(a.from)}</div></td><td><span class="big cd" data-a="${a.arrive}"></span></td><td>${esc(a.ptype)}</td></tr>`).join(''):'<tr><td colspan="3" class="mt">No inbound units.</td></tr>';
 const a=mine.find(z=>z.id===S.erSel);
 $('erd').innerHTML=a?`<div class="kv"><div>Trip ID</div><div class="mono"><b>${a.id}</b></div><div>Coming from</div><div>${esc(a.from)}</div><div>Presentation</div><div>${esc(a.ptype)}</div></div>${H4}MIST</h4>${a.mist?mistHTML(a.mist):'<div class="mt">Awaiting paramedic report...</div>'}${H4}Prepare</h4><div class="chips">${a.req.map(k=>`<span class="chip ok">${capName(k)} ready</span>`).join('')}</div>${a.mist?a.mist.fl.filter(f=>f[0]==='wn').map(f=>`<div class="wn mt-2">&#9656; ${f[1]}</div>`).join(''):''}<div class="mt-4"><button class="b" id="arr" data-t="${a.id}">Mark patient arrived</button></div>`:'<span class="mt">Select a trip.</span>';
 tick()}
$('erh').onchange=e=>{S.erh=e.target.value;renderER()};
$('inb').onclick=e=>{const r=e.target.closest('tr[data-t]');if(r){S.erSel=r.dataset.t;renderER()}};
const mmss=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
function tick(){document.querySelectorAll('.cd').forEach(el=>{el.textContent=mmss(Math.max(0,Math.round((+el.dataset.a-Date.now())/1000)))});
 if(S.hold&&$('hexp'))$('hexp').textContent=mmss(Math.max(0,Math.round((S.hold.exp-Date.now())/1000)));
}
