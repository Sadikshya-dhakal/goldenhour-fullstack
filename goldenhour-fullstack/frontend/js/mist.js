// Voice/text to MIST report parsing and sanity checks
/* ---------- MIST ---------- */
const SAMPLE='Motorcycle accident near Lakeside, rider hit by a bus. Head injury with bleeding, suspected chest and left leg fracture. Pulse 128, BP 88 over 54, SpO2 89, GCS 11. Given oxygen, IV fluids started, neck collar and leg splint applied.';
$('sample').onclick=()=>{$('speech').value=SAMPLE};
let rec=null;
$('mic').onclick=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){$('micmsg').textContent='Voice input is not supported in this browser. Type or load the sample.';return}
 if(rec){rec.stop();return}rec=new SR();rec.lang='en-US';rec.continuous=true;rec.interimResults=false;
 rec.onresult=e=>{$('speech').value+=e.results[e.results.length-1][0].transcript+'. '};
 rec.onend=()=>{rec=null;$('mic').textContent='Start voice input';$('micmsg').textContent=''};
 rec.onerror=()=>{$('micmsg').textContent='Microphone blocked or unavailable.'};
 rec.start();$('mic').textContent='Stop listening';$('micmsg').textContent='Listening...'};
const pick=(s,l)=>l.filter(w=>s.includes(w));
function parse(t){const s=t.toLowerCase();let x;const v={};
 if(x=s.match(/(?:hr|heart rate|pulse)\D{0,6}(\d{2,3})/))v.hr=+x[1];
 if(x=s.match(/(?:bp|pressure)\D{0,6}(\d{2,3})\s*(?:\/|over|by)\s*(\d{2,3})/))v.bp=[+x[1],+x[2]];
 if(x=s.match(/(?:spo2|spo 2|saturation|sat)\D{0,6}(\d{2,3})/))v.spo2=+x[1];
 if(x=s.match(/(?:rr|resp\w*(?: rate)?)\D{0,6}(\d{1,2})/))v.rr=+x[1];
 if(x=s.match(/gcs\D{0,4}(\d{1,2})/))v.gcs=+x[1];
 const sents=t.split(/(?<=[.!?])\s+/);const mk=['accident','rta','motorcycle','bike','fell','fall','burn','assault','stab','gunshot','collapsed','chest pain','weakness','slurred'];
 const mech=sents.find(z=>mk.some(k=>z.toLowerCase().includes(k)))||'Not stated';
 const inj=pick(s,['head','skull','neck','chest','rib','abdomen','pelvis','femur','leg','arm','fracture','bleeding','laceration','unconscious','burn']);
 const tr=pick(s,['oxygen','iv fluids','fluids','splint','tourniquet','collar','aspirin','ecg','dressing','bvm','intubat']);
 const fl=[];
 if(v.hr&&(v.hr>220||v.hr<20))fl.push(['bad','Heart rate '+v.hr+' looks implausible. Re-check.']);
 if(v.spo2&&v.spo2>100)fl.push(['bad','SpO2 above 100 is impossible. Re-check.']);
 if(v.bp&&v.bp[0]<=v.bp[1])fl.push(['bad','Systolic is not higher than diastolic. Re-check BP.']);
 if(v.spo2&&v.spo2<90)fl.push(['wn','Hypoxia: SpO2 '+v.spo2+'%']);
 if(v.bp&&v.bp[0]<90)fl.push(['wn','Hypotension: systolic '+v.bp[0]]);
 if(v.gcs&&v.gcs<=8)fl.push(['wn','GCS '+v.gcs+': airway at risk']);
 if(!tr.length)fl.push(['mt','No treatment mentioned.']);
 if(v.hr==null||v.bp==null||v.spo2==null)fl.push(['mt','Missing vitals: '+[v.hr==null&&'pulse',v.bp==null&&'BP',v.spo2==null&&'SpO2'].filter(Boolean).join(', ')]);
 return{mech,inj,v,tr,fl}}
function mistHTML(m){const v=m.v;const vit=[v.hr!=null&&'HR '+v.hr,v.bp&&'BP '+v.bp[0]+'/'+v.bp[1],v.spo2!=null&&'SpO2 '+v.spo2+'%',v.rr!=null&&'RR '+v.rr,v.gcs!=null&&'GCS '+v.gcs].filter(Boolean).join(' &middot; ')||'Not stated';
 return `<div class="kv"><div><b>M</b> Mechanism</div><div>${esc(m.mech)}</div><div><b>I</b> Injuries</div><div>${esc(m.inj.join(', '))||'Not stated'}</div><div><b>S</b> Signs / vitals</div><div class="mono">${vit}</div><div><b>T</b> Treatment</div><div>${esc(m.tr.join(', '))||'None given'}</div></div>`}
const H4='<h4 class="mt text-[11px] font-semibold uppercase tracking-wide mt-4 mb-1.5">';
$('parse').onclick=()=>{const t=$('speech').value.trim();if(!t)return;const m=parse(t);S.mist=m;
 $('mistout').innerHTML=mistHTML(m)+H4+'Sanity check</h4>'+(m.fl.length?m.fl.map(f=>`<div class="${f[0]}">&#9656; ${f[1]}</div>`).join(''):'<div class="ok">No issues found.</div>')+`<div class="mt mt-3">${S.hold?'Attached to '+S.hold.id+' and sent to the ER board.':'Hold a bed on the Dispatch tab to send this to a hospital.'}</div>`;
 $('mstat').textContent=S.hold?'sent':'draft';sendMist()};
