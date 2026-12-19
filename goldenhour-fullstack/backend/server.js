// GoldenHour EMS backend: REST API + realtime (Socket.IO). Data is stored in data.json.
const express = require('express');
const http = require('http');
const path = require('path');
const fs = require('fs');
const { Server } = require('socket.io');

const PORT = process.env.PORT || 3000;
const FILE = path.join(__dirname, 'data.json');
const HOLD_MS = 20 * 60 * 1000;
const now = () => Date.now();
const clean = (s, n = 200) => String(s == null ? '' : s).replace(/[<>&"'`]/g, '').slice(0, n);

function seed() {
  const t = now();
  const mk = (id, name, icu, vent, ct, cath, blood) => ({ id, name, icu, vent, ct, cath, blood, updatedAt: t });
  return {
    counter: 2300,
    hospitals: [
      mk('manipal', 'Manipal Teaching Hospital', 3, 2, 1, 1, 1),
      mk('gmc', 'Gandaki Medical College Hospital', 0, 1, 1, 0, 1),
      mk('wrh', 'Western Regional Hospital', 1, 0, 1, 0, 1),
      mk('fishtail', 'Fishtail Hospital', 2, 1, 1, 0, 0),
      mk('charak', 'Charak Memorial Hospital', 4, 3, 1, 0, 1)
    ],
    trips: [
      { id: 'TRP-PKR-2214', hid: 'manipal', from: 'Airport', ptype: 'Chest pain / STEMI', req: ['cath', 'icu'], arrive: t + 7 * 60000, exp: t + HOLD_MS, status: 'held', createdAt: t,
        mist: { mech: 'Collapsed at home, chest pain 40 min', inj: [], v: { hr: 104, bp: [146, 92], spo2: 96 }, tr: ['aspirin', 'oxygen', 'ecg'], fl: [] } },
      { id: 'TRP-PKR-2231', hid: 'manipal', from: 'Lakeside', ptype: 'Suspected stroke', req: ['ct', 'icu'], arrive: t + 13 * 60000, exp: t + HOLD_MS, status: 'held', createdAt: t,
        mist: { mech: 'Sudden weakness, slurred speech', inj: [], v: { hr: 88, bp: [182, 104], spo2: 97, gcs: 14 }, tr: ['oxygen'], fl: [] } }
    ]
  };
}
function load() { try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { return seed(); } }
let db = load();
const save = () => fs.writeFile(FILE, JSON.stringify(db), () => {});
const hosp = id => db.hospitals.find(h => h.id === id);
const snap = () => ({ hospitals: db.hospitals, trips: db.trips.slice(-100) });

const app = express();
app.use(express.json({ limit: '50kb' }));
const server = http.createServer(app);
const io = new Server(server);
const push = () => { save(); io.emit('state', snap()); };

app.get('/api/state', (req, res) => res.json(snap()));

// ER staff update capacity
app.patch('/api/hospitals/:id', (req, res) => {
  const h = hosp(req.params.id);
  if (!h) return res.status(404).json({ error: 'Unknown hospital' });
  for (const k of ['icu', 'vent']) if (k in req.body) {
    const n = Math.floor(Number(req.body[k]));
    if (!(n >= 0 && n <= 99)) return res.status(400).json({ error: k + ' must be 0-99' });
    h[k] = n;
  }
  for (const k of ['ct', 'cath', 'blood']) if (k in req.body) h[k] = req.body[k] ? 1 : 0;
  h.updatedAt = now();
  push();
  res.json(h);
});

// Atomic bed hold: Node handles one request at a time, so two ambulances cannot take the last bed.
app.post('/api/trips', (req, res) => {
  const b = req.body || {};
  const h = hosp(b.hid);
  if (!h) return res.status(404).json({ error: 'Unknown hospital' });
  if (h.icu < 1) return res.status(409).json({ error: 'No ICU bed left at ' + h.name + '. Another unit may have just taken it.' });
  const eta = Math.min(Math.max(Number(b.etaMin) || 0, 0), 120);
  h.icu -= 1; h.updatedAt = now();
  db.counter += 1;
  const trip = {
    id: 'TRP-PKR-' + db.counter, hid: h.id, from: clean(b.from, 60), ptype: clean(b.ptype, 60),
    req: (Array.isArray(b.req) ? b.req : []).filter(k => ['icu', 'vent', 'ct', 'cath', 'blood'].includes(k)),
    arrive: now() + eta * 60000, exp: now() + HOLD_MS, status: 'held', createdAt: now(), mist: null
  };
  db.trips.push(trip);
  push();
  res.status(201).json(trip);
});

app.post('/api/trips/:id/mist', (req, res) => {
  const t = db.trips.find(x => x.id === req.params.id);
  if (!t) return res.status(404).json({ error: 'Unknown trip' });
  const m = (req.body && req.body.mist) || {};
  const strs = a => (Array.isArray(a) ? a : []).slice(0, 20).map(x => clean(x, 40));
  const v = m.v || {}; const num = x => (Number.isFinite(+x) ? +x : undefined);
  t.mist = {
    mech: clean(m.mech, 300), inj: strs(m.inj), tr: strs(m.tr),
    v: { hr: num(v.hr), spo2: num(v.spo2), rr: num(v.rr), gcs: num(v.gcs), bp: Array.isArray(v.bp) && v.bp.length === 2 ? [num(v.bp[0]), num(v.bp[1])] : undefined },
    fl: (Array.isArray(m.fl) ? m.fl : []).slice(0, 10).map(f => [['bad', 'wn', 'mt'].includes(f[0]) ? f[0] : 'mt', clean(f[1], 120)])
  };
  push();
  res.json(t);
});

app.post('/api/trips/:id/release', (req, res) => {
  const t = db.trips.find(x => x.id === req.params.id);
  if (!t) return res.status(404).json({ error: 'Unknown trip' });
  if (t.status !== 'held') return res.status(409).json({ error: 'Trip is ' + t.status });
  t.status = 'released'; const h = hosp(t.hid); h.icu += 1; h.updatedAt = now();
  push();
  res.json(t);
});

app.post('/api/trips/:id/arrive', (req, res) => {
  const t = db.trips.find(x => x.id === req.params.id);
  if (!t) return res.status(404).json({ error: 'Unknown trip' });
  if (t.status !== 'held') return res.status(409).json({ error: 'Trip is ' + t.status });
  t.status = 'arrived'; // the bed stays used by the patient
  push();
  res.json(t);
});

// Auto-release holds that expire (patient never arrived)
setInterval(() => {
  let changed = false;
  db.trips.forEach(t => {
    if (t.status === 'held' && t.exp < now()) { t.status = 'expired'; const h = hosp(t.hid); h.icu += 1; h.updatedAt = now(); changed = true; }
  });
  if (changed) push();
}, 5000);

io.on('connection', socket => socket.emit('state', snap()));

app.use(express.static(path.join(__dirname, '..', 'frontend')));
server.listen(PORT, () => console.log('GoldenHour running at http://localhost:' + PORT));
