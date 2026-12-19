// Map drawing (Leaflet if loaded, otherwise SVG) and hospital cards
/* ---------- maps ---------- */
const px=(la,lo)=>[(lo-83.935)/0.09*800,(28.240-la)/0.055*560];
let LM,LG,tok=0;
function drawMap(cur){window.L?drawL(cur):drawSVG(cur);$('mapmode').textContent=window.L?'OpenStreetMap, live road routing':'Schematic map (open the downloaded file for real map tiles)'}
function drawSVG(cur){
 const P=k=>px(N[k][0],N[k][1]);const lk=px(28.213,83.943);
 let s=`<svg class="map" viewBox="0 0 800 560" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Schematic map of Pokhara"><rect width="800" height="560" fill="#eef0ee"/><ellipse cx="${lk[0]}" cy="${lk[1]}" rx="107" ry="150" fill="#b9d6ea" stroke="#8fb2c8"/><text x="22" y="270" fill="#5d7e92" font-size="13" font-style="italic">Phewa Lake</text>`;
 E.forEach(([a,b])=>{const A=P(a),B=P(b);s+=`<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="#fff" stroke-width="11" stroke-linecap="round"/>`});
 E.forEach(([a,b,f])=>{const A=P(a),B=P(b);s+=`<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="${col(fac(f,S.live))}" stroke-width="5" stroke-linecap="round"/>`});
 const p=route(S.inc,cur.h.node,S.live).path;
 s+=`<polyline points="${p.map(n=>P(n).join(',')).join(' ')}" fill="none" stroke="#1a56db" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round"/>`;
 Object.keys(N).forEach(k=>{if(!H.some(h=>h.node===k)&&k!==S.inc){const v=P(k);s+=`<circle cx="${v[0]}" cy="${v[1]}" r="3" fill="#fff" stroke="#64748b"/><text x="${v[0]+7}" y="${v[1]+15}" font-size="11" fill="#475569">${N[k][2]}</text>`}});
 H.forEach(h=>{const v=P(h.node);const ok=![...S.req].some(c=>!h[c]);const on=h.id===cur.h.id;
  s+=`<g data-h="${h.id}" style="cursor:pointer"><rect x="${v[0]-11}" y="${v[1]-11}" width="22" height="22" rx="3" fill="${ok?'#059669':'#7b8791'}" stroke="${on?'#1a56db':'#fff'}" stroke-width="${on?3:2}"/><path d="M${v[0]-5} ${v[1]}h10M${v[0]} ${v[1]-5}v10" stroke="#fff" stroke-width="2.4"/><text x="${v[0]+15}" y="${v[1]-9}" font-size="12" font-weight="600" fill="#0f172a" paint-order="stroke" stroke="#eef0ee" stroke-width="3">${h.short}</text></g>`});
 const iv=P(S.inc);s+=`<circle cx="${iv[0]}" cy="${iv[1]}" r="10" fill="none" stroke="#dc2626" stroke-width="2" opacity=".5"><animate attributeName="r" values="8;18;8" dur="2s" repeatCount="indefinite"/></circle><circle cx="${iv[0]}" cy="${iv[1]}" r="6" fill="#dc2626" stroke="#fff" stroke-width="2"/><text x="${iv[0]-14}" y="${iv[1]+25}" font-size="12" font-weight="700" fill="#dc2626" paint-order="stroke" stroke="#eef0ee" stroke-width="3">AMB-07</text></svg>`;
 $('map').innerHTML=s}
function drawL(cur){
 if(!LM){LM=L.map('map');L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap contributors'}).addTo(LM);LM.fitBounds([[28.186,83.945],[28.236,84.02]]);LG=L.layerGroup().addTo(LM)}
 LG.clearLayers();
 E.forEach(([a,b,f])=>L.polyline([[N[a][0],N[a][1]],[N[b][0],N[b][1]]],{color:col(fac(f,S.live)),weight:5,opacity:.8}).addTo(LG));
 const p=route(S.inc,cur.h.node,S.live).path;const ll=p.map(n=>[N[n][0],N[n][1]]);
 const line=L.polyline(ll,{color:'#1a56db',weight:4,dashArray:'2 8'}).addTo(LG);
 const my=++tok;fetch('https://router.project-osrm.org/route/v1/driving/'+p.map(n=>N[n][1]+','+N[n][0]).join(';')+'?overview=full&geometries=geojson').then(r=>r.json()).then(j=>{if(my!==tok||!j.routes||!j.routes[0])return;LG.removeLayer(line);L.geoJSON(j.routes[0].geometry,{style:{color:'#1a56db',weight:5}}).addTo(LG)}).catch(()=>{});
 H.forEach(h=>{const v=N[h.node];const ok=![...S.req].some(c=>!h[c]);
  L.marker([v[0],v[1]],{icon:L.divIcon({className:'',html:`<div class="hm ${ok?'bg-emerald-600':'bg-slate-500'}">+</div>`,iconSize:[26,26],iconAnchor:[13,13]})}).on('click',()=>{S.sel=h.id;render()}).bindTooltip(h.short,{permanent:true,direction:'right',offset:[12,0]}).addTo(LG)});
 L.circleMarker([N[S.inc][0],N[S.inc][1]],{radius:8,color:'#fff',weight:2,fillColor:'#dc2626',fillOpacity:1}).bindTooltip('AMB-07',{permanent:true,direction:'bottom'}).addTo(LG)}
/* ---------- hospital cards ---------- */
const PH=h=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 160"><rect width="400" height="160" fill="#dbeafe"/><rect y="128" width="400" height="32" fill="#cbd5e1"/><rect x="120" y="40" width="160" height="88" fill="#fff" stroke="#94a3b8"/><rect x="60" y="70" width="60" height="58" fill="#e2e8f0"/><rect x="280" y="70" width="60" height="58" fill="#e2e8f0"/><path d="M200 55v34M183 72h34" stroke="#dc2626" stroke-width="9"/><g fill="#93c5fd"><rect x="135" y="100" width="18" height="14"/><rect x="165" y="100" width="18" height="14"/><rect x="217" y="100" width="18" height="14"/><rect x="247" y="100" width="18" height="14"/></g></svg>`);
function renderCards(){$('hcards').innerHTML=H.map(h=>`<div class="pn !mb-0"><img src="img/${h.id}.jpg" alt="${h.name}" class="h-36 w-full object-cover bg-slate-200" onerror="this.onerror=null;this.src=PH()"><div class="pb"><div class="font-semibold text-base text-blue-950">${h.name}</div><div class="mt mb-2">${h.area}, Pokhara &middot; updated ${h.age} ago</div><div class="chips mb-2">${CAP.map(([k,l])=>`<span class="chip ${h[k]>0?'ok':'no'}">${l}${(k==='icu'||k==='vent')?' '+h[k]:''}</span>`).join('')}</div><div class="mt mb-3">${h.spec}</div><a class="b" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${N[h.node][0]},${N[h.node][1]}">Open in Google Maps</a></div></div>`).join('')}
