// The company, the season and the days at Base Camp.
{
const R = TT.R, clamp = TT.clamp, $ = TT.money;
TT.SK = { mountain: 'Mountaineering', weather: 'Weather reading', medicine: 'Medicine', lead: 'Leadership', logistics: 'Logistics', people: 'Judging people', negotiate: 'Negotiation', market: 'Marketing', rescue: 'Rescue' };
TT.SKD = { mountain: 'Your own climbing, safer trips for your clients, and better rope coaching.', weather: 'Narrower forecasts, and warnings of afternoon storms.', medicine: 'Spotting illness early and treating it well.', lead: 'Morale, trust, and whether people obey when you say turn round.', logistics: 'Cheaper supplies, faster stocking of camps, fewer things forgotten.', people: 'Clearer reads on clients and staff.', negotiate: 'Lower wages when hiring, and more and bigger sponsors.', market: 'More applicants, willing to pay more.', rescue: 'Better odds when things go wrong up high.' };
TT.BG = {
  guide: { n: 'Former high-altitude guide', d: 'You guided on this mountain for years. Strong climber, trusted by staff, with very little money.', sk: { mountain: 48, weather: 34, medicine: 24, lead: 32, logistics: 22, people: 28, negotiate: 14, market: 14, rescue: 36 }, cash: 45000, rep: [54, 52, 56, 14], permit: true },
  sherpa: { n: 'Sherpa climber starting your own company', d: 'You grew up in the Khumbu and have carried for other people\'s companies long enough. Staff are loyal and you know the mountain. Overseas clients haven\'t heard of you. You need no permit to climb.', sk: { mountain: 52, weather: 38, medicine: 18, lead: 32, logistics: 32, people: 24, negotiate: 16, market: 8, rescue: 38 }, cash: 38000, rep: [54, 50, 72, 8], permit: false },
  doctor: { n: 'Expedition doctor', d: 'You spent six seasons in Base Camp medical tents. You see illness coming. Selling holidays is another matter.', sk: { mountain: 24, weather: 24, medicine: 58, lead: 28, logistics: 22, people: 34, negotiate: 16, market: 10, rescue: 32 }, cash: 60000, rep: [60, 48, 54, 12], permit: true },
  business: { n: 'Business owner', d: 'You built and sold a company, and fell for the mountains late. You have cash and can sell anything. The mountain doesn\'t care.', sk: { mountain: 12, weather: 12, medicine: 10, lead: 28, logistics: 38, people: 28, negotiate: 42, market: 44, rescue: 8 }, cash: 120000, rep: [48, 48, 46, 24], permit: true },
  officer: { n: 'Army mountain officer', d: 'You ran a mountain warfare school. People follow you and rescues run like clockwork. Clients find you a little cold.', sk: { mountain: 38, weather: 28, medicine: 24, lead: 50, logistics: 36, people: 14, negotiate: 18, market: 8, rescue: 50 }, cash: 55000, rep: [56, 50, 52, 12], permit: true }
};
TT.LEVELS = { essential: { n: 'Essential', o2: 5, ratio: 1, d: '5 oxygen bottles each, one climbing Sherpa per client on the summit push. Cheapest to run, with the least in reserve.', t: 0 },
  full: { n: 'Full support', o2: 7, ratio: 1, d: '7 oxygen bottles each, one climbing Sherpa per client, better food and tents expected.', t: 8 },
  premium: { n: 'Premium', o2: 9, ratio: 2, d: '9 oxygen bottles each and two climbing Sherpas per client. Clients expect the best of everything.', t: 30 } };
TT.TURNS = ['Summer', 'Autumn', 'Winter', 'March, the final month'];
TT.INS = { legal: ['Legal minimum', 300, 15000], better: ['Better cover', 900, 45000], family: ['Full family cover', 1900, 120000] };
TT.FOOD = { basic: ['Basic', 700], good: ['Good', 1300], best: ['Excellent', 2300] };
TT.TENT = { old: ['Older tents', 0], good: ['Good tents', 6000], best: ['New tents plus a spare set', 13000] };
TT.FC = { none: ['Free forecasts only', 0], standard: ['Professional forecaster', 2500], premium: ['Two professional forecasters, compared daily', 6500] };
TT.MED = { basic: ['Basic first-aid kit', 800], full: ['Full kit with a pressure bag', 4500] };

TT.xp = (k, a) => { const S = TT.S, o = S.me.sk[k]; S.me.sk[k] = clamp(o + a * (1 - o / 112), 1, 100); S.me.gain[k] = (S.me.gain[k] || 0) + S.me.sk[k] - o; if (k === 'mountain' && S.P.you) S.P.you.tech = S.P.you.climb = S.me.sk[k]; };
TT.chk = (k, d = 50) => R.p(clamp(.5 + (TT.S.me.sk[k] - d) / 100, .05, .95));
TT.pay = (n, why) => { const S = TT.S; S.cash -= n; S.led[why] = (S.led[why] || 0) - n; };
TT.earn = (n, why) => TT.pay(-n, why);
TT.log = t => { const S = TT.S; S.log.push({ d: S.day, t }); if (S.log.length > 220) S.log.shift(); };
TT.ask = (id, d = {}) => TT.S.q.push({ id, d });
TT.rep = (k, a) => { const r = TT.S.rep; r[k] = clamp(r[k] + a); };
TT.people = () => { const S = TT.S; return [...S.cl, ...S.st].map(i => S.P[i]).filter(p => p && !p.dead && !p.gone); };
TT.clients = () => TT.people().filter(p => p.k === 'client');
TT.staff = () => TT.people().filter(p => p.k === 'staff');
TT.high = () => TT.staff().filter(p => p.role === 'sherpa' || p.role === 'sirdar' || p.role === 'guide');
// The best healthy person in a job leads it. Extra people in the same job help too, each a bit less than the last.
const KEY = { cook: 'craft', manager: 'craft', doctor: 'med', sirdar: 'judge' }, SHARE = [1, .35, .2, .1, .05];
TT.crewOf = r => TT.staff().filter(p => p.role === r && !p.cond).sort((a, b) => (b[KEY[r] || 'climb'] || 0) - (a[KEY[r] || 'climb'] || 0));
TT.has = r => TT.crewOf(r)[0];
TT.eff = r => TT.crewOf(r).reduce((s, p, i) => s + p[KEY[r]] * (SHARE[i] || 0), 0);
TT.hours = () => { const m = TT.crewOf('manager').length; return 4 + (m > 0) + (m > 2); };
TT.note = (p, t) => { p.tl = p.tl || []; p.tl.push({ y: TT.S.year, d: TT.S.day, h: TT.S.push ? TT.S.push.h : null, t }); if (p.tl.length > 40) p.tl.shift(); };
TT.flag = (p, k) => { p.fl = p.fl || []; if (!p.fl.includes(k)) p.fl.push(k); };
TT.mood = (a, who) => (who || TT.people()).forEach(p => p.morale = clamp(p.morale + a));

TT.newGame = o => {
  const b = TT.BG[o.bg], S = TT.S = { v: 1, rng: (Date.now() ^ (Math.random() * 1e9)) | 0, nid: 0, id: 'c' + Date.now().toString(36), name: o.name, g: o.g, co: o.co, bg: o.bg, year: 2027, phase: 'off', turn: 2, slots: 3, day: -1,
    cash: b.cash + 120000, loan: 120000, rate: .07, fix1: true, lic: 100, rep: { safety: b.rep[0], success: b.rep[1], staff: b.rep[2], fame: b.rep[3] }, me: { sk: { ...b.sk }, gain: {}, permit: false, summits: o.bg === 'guide' ? 5 : o.bg === 'sherpa' ? 7 : 0 },
    P: {}, cl: [], st: [], apps: [], pool: [], mem: [], hist: [], q: [], log: [], led: {}, trips: [], offer: null, tot: { summits: 0, cs: 0 }, rule: 2029, seenEv: {} };
  if (o.seed) S.rng = o.seed;
  S.rule = R.i(2028, 2031);
  resetSeason(); mkRivals();
  S.P.you = { id: 'you', k: 'you', name: S.name, first: S.name.split(' ')[0], g: o.g || 'm', age: 41, from: '', fit: 72, exp: 70, tech: b.sk.mountain, climb: b.sk.mountain, judge: 70, med: b.sk.medicine, hon: 100, fever: 20, trust: 100, morale: 75, adapt: 1.1, tr: [], kin: {}, n: {}, know: 20 };
  TT.resetBody(S.P.you); S.P.you.fat = 0;
  const s0 = o.bg === 'sherpa' ? 12 : 0;
  for (const r of ['sirdar', 'sherpa', 'sherpa', 'sherpa', 'sherpa', 'cook', o.bg === 'doctor' ? 'manager' : 'doctor']) { const p = TT.newStaff(r, s0); p.loy += o.bg === 'sherpa' ? 20 : o.bg === 'guide' ? 10 : 0; S.P[p.id] = p; S.st.push(p.id); }
  mkPool(); TT.beginTurn(true); return S;
};
const resetSeason = () => { const S = TT.S; S.inv = { o2: 0, reg: 2, food: 'good', tent: 'good', fc: 'standard', med: 'full', ins: 'better', drone: false, bought: false }; S.pol = { pace: 'steady', ice: 'early' }; S.stock = { g2: 0, o2b: 0, o2c2: 0, o2c4: 0, g4: 0 }; S.res = { summits: 0, cs: 0, ss: 0, deaths: 0, other: 0, mtn: 0, crowd: 0, turned: 0 }; S.trips = []; S.push = null; S.led = {}; S.booked = {}; S.fam = {}; S.paused = 0; };
const RV = [['Meridian High Expeditions', 'large, expensive and famous'], ['Kestrel Ridge Guides', 'small, careful and quietly respected'], ['Blue Khata Expeditions', 'run from Kathmandu by three cousins, and very good'], ['Tenfold Altitude', 'cheap, crowded and always short of something'], ['Ostermark Alpine', 'strict, punctual and slightly smug']];
const mkRivals = () => { TT.S.riv = RV.map(([n, d], i) => ({ n, d, rel: 50 + R.i(-8, 8), q: [70, 80, 74, 34, 72][i], size: [16, 6, 12, 18, 8][i] })); };
const addPool = r => { const S = TT.S, p = TT.newStaff(r, (S.rep.staff - 50) * .35 + (TT.owns('school') ? 7 : 0)); p.ask = p.wage = Math.round(p.ask * (1 + S.rep.fame / 280) * (TT.season().t === 'crowd' ? 1.12 : 1) / 100) * 100; S.P[p.id] = p; S.pool.push(p.id); };
// There is always at least one person of every kind looking for work, whoever you hire or lose
TT.fillPool = () => { const S = TT.S; if (S.phase !== 'off') return; Object.keys(TT.ROLES).forEach(r => { if (!S.pool.some(i => S.P[i] && S.P[i].role === r)) addPool(r); }); };
const mkPool = () => { const S = TT.S; S.pool.forEach(i => { if (!S.st.includes(i)) delete S.P[i]; }); S.pool = []; ['sherpa', 'sherpa', 'sherpa', 'sherpa', 'sirdar', 'guide', 'cook', 'doctor', 'manager', R.pick(['guide', 'sirdar', 'cook', 'doctor', 'manager'])].forEach(addPool); };
TT.maxClients = () => clamp(4 + Math.floor((TT.S.year - 2027) * .75) + Math.floor(TT.S.rep.fame / 28), 4, 12);
TT.nextPlace = () => { // what it takes to be allowed one more client
  const S = TT.S, now = TT.maxClients(); if (now >= 12) return 'You can take 12 clients, the most any company can.';
  const at = 28 * (Math.floor(S.rep.fame / 28) + 1), yr = y => Math.floor((y - 2027) * .75); let y = S.year + 1; while (yr(y) <= yr(S.year)) y++;
  return (at <= 84 ? `To earn your next client place, reach ${at} fame. You have ${Math.floor(S.rep.fame)}. Otherwise` : 'Your fame has earned all the places it can.') + (at <= 84 ? `, experience will bring one in ${y}.` : ` Experience will bring your next one in ${y}.`); };
TT.beginTurn = first => { const S = TT.S; TT.season(); S.slots = 3; if (!first) mkPool(); if (S.offer && S.turn < 4) mkApps(); if (S.turn === 3) { S.lastCall = true; } };
const mkApps = () => {
  const S = TT.S; S.apps.forEach(i => { if (!S.cl.includes(i)) delete S.P[i]; }); S.apps = [];
  const L = TT.LEVELS[S.offer.lv], n = clamp(Math.round(4 + S.rep.fame / 16 + S.me.sk.market / 28 + (S.mkt || 0) + R.n(0, 1)), 2, 11); S.mkt = 0;
  const T = 44 + S.rep.fame * .13 + S.rep.success * .11 + S.rep.safety * .17 + S.me.sk.market * .08 + L.t; let lost = 0;
  for (let i = 0; i < n; i++) { const w = (T + R.n(0, 9)) * 1000; if (w < S.offer.price) { lost++; continue; } const p = TT.newClient((S.rep.fame + S.rep.safety - 70) * .16 + (S.offer.price - 55000) / 4000); if (TT.owns('centre')) { p.fit = clamp(p.fit + 6); p.tech = clamp(p.tech + 8); } if (S.year >= S.rule) { if (!p.seven && R.p(.7)) { p.seven = true; p.exp = Math.max(p.exp, 42); } } S.P[p.id] = p; S.apps.push(p.id); }
  S.lostApps = lost; if (TT.moreApps) TT.moreApps();
};
TT.openBookings = (lv, price, x = {}) => { TT.S.offer = { lv, price, ...x }; mkApps(); };
TT.nextTurn = () => { const S = TT.S; S.turn++; TT.beginTurn(); };
TT.useSlot = () => { const S = TT.S; if (S.slots < 1) return false; S.slots--; return true; };
TT.OFFACT = {
  course: { n: 'Take a course', cost: 3000, d: 'Pick one skill to study.' },
  market: { n: 'Run a marketing campaign', cost: 6000, d: 'More fame, and more applicants next time.' , f() { const g = R.f(2, 5) * (1 + TT.S.me.sk.market / 80); TT.rep('fame', g); TT.S.mkt = 2; TT.xp('market', 3.5); return 'Talks, films and a lot of handshakes. Your name is a little better known, and more people should apply next month.'; } },
  sponsor: { n: 'Look for a sponsor', cost: 0, d: 'Depends on your fame and negotiation.', f() { const S = TT.S; TT.xp('negotiate', 3); if (S.spons) return 'You already have a sponsor for this season.'; if (R.p(.22 + S.me.sk.negotiate / 170 + S.rep.fame / 170)) { const v = Math.round((8 + S.rep.fame * .35 + S.me.sk.negotiate * .15) * R.f(.7, 1.3)) * 1000; TT.earn(v, 'Sponsors'); S.spons = R.pick(['a jacket maker', 'a watch company', 'a coffee brand', 'an outdoor retailer']); return `You sign ${S.spons} for ${$(v)}. They'd like people to reach the summit, and they'd like nobody to die.`; } return 'Lunches, promises, and no signature.'; } },
  visit: { n: 'Visit your staff at home', cost: 1200, d: 'Tea, families, and listening. Builds loyalty.', f() { const a = TT.staff(); a.forEach(p => { p.loy = clamp(p.loy + R.f(4, 9)); p.know += 2; }); TT.rep('staff', 2.5); TT.xp('people', 2); TT.xp('lead', 1); const p = R.pick(a); return p ? TT.fill(`You walk up the valley from house to house. At {n}'s, {his} ${p.kin.rel} ${p.kin.name} fills your cup before it's half empty, and asks you, politely, how safe the Icefall was last year.`, p) : 'A quiet walk up the valley.'; } },
  work: { n: 'Guide treks for income', cost: 0, d: 'Reliable, modest money, and it keeps you fit.', f() { const v = R.i(7, 12) * 1000; TT.earn(v, 'Trekking work'); TT.xp('mountain', 1.5); TT.xp('lead', 1); return `Three weeks of trekkers, blisters and card games. You bring home ${$(v)}.`; } },
  train: { n: 'Run a training camp for your staff', cost: 5000, d: 'Rope work, rescue and first aid. Everyone gets better.', f() { TT.staff().forEach(p => { p.climb = clamp(p.climb + R.f(1, 3)); p.tech = p.climb; p.judge = clamp(p.judge + R.f(1, 3)); p.med = clamp(p.med + R.f(1, 4)); p.loy = clamp(p.loy + 3); }); TT.rep('staff', 2); TT.xp('rescue', 3); return 'A week of hauling each other out of crevasses. By the end your team moves like one animal.'; } }
};
// Lasting investments in the company
TT.INV = {
  link: ['Satellite link at Base Camp', 25000, 'Everyone can call home whenever they like. Morale recovers faster.'],
  store: ['Rescue store at the South Col', 60000, 'Oxygen, a sled and medicine kept ready every spring. Better odds when someone collapses.'],
  centre: ['Client training centre', 70000, 'New clients arrive fitter and better at rope work.'],
  school: ['Climbing school in the Khumbu', 85000, 'Your staff improve faster every year, and new hires are better.'],
  clinic: ['Clinic in the valley', 110000, 'Illness is caught sooner, and villagers are treated free all year.'],
  fund: ['Fund for staff families', 130000, 'Schooling and support for the family of anyone hurt or killed. The most loyal staff in the Khumbu.']
};
TT.owns = k => !!(TT.S.own && TT.S.own[k]);
TT.invest = k => { const S = TT.S; S.own = S.own || {}; S.own[k] = S.year; TT.pay(TT.INV[k][1], 'Investments'); if (k === 'fund') { TT.staff().forEach(p => p.loy = clamp(p.loy + 15)); TT.rep('staff', 12); } if (k === 'clinic') TT.rep('staff', 6); if (k === 'school') TT.rep('staff', 5); };
TT.study = k => { TT.pay(3000, 'Courses'); TT.xp(k, 8); };

// Interviews: honesty decides what you hear, your skill decides what you notice.
TT.QS = { fit: 'How have you been training?', exp: 'What have you climbed?', health: 'Any medical history I should know about?', turn: 'What if I tell you to turn round an hour from the top?', why: 'Why Everest?', home: 'What does your family think?' };
TT.interview = (p, k) => {
  const S = TT.S, sk = S.me.sk.people, F = t => TT.fill(t, p); p.asked.push(k); p.know++; TT.xp('people', .35); let a, h = '';
  const see = d => R.p(clamp(.25 + sk / 130 - d, .08, .95));
  if (k === 'fit') { const say = p.hon > 55 ? p.fit : Math.min(96, p.fit + 22); a = say > 75 ? '"Six days a week, two of them with a heavy pack. I\'ve had a coach for eighteen months."' : say > 55 ? '"Hills most weekends, stairs with a pack on weekdays. I could do more."' : say > 38 ? '"I run a bit. Work has been difficult. I\'ll ramp up."' : '"I\'ll be honest, not enough. I\'ve got until April, haven\'t I?"'; if (say > p.fit + 10 && see(0)) h = 'You notice the breathing after one flight of stairs. {He} is not as fit as {he} says.'; else if (see(-.1)) p.n.fit *= .4; }
  if (k === 'exp') { const say = p.hon > 50 ? p.exp : Math.min(95, p.exp + 24); a = say > 72 ? '"Two 8,000-metre peaks, plus Aconcagua and Denali. I like the slow parts."' : say > 52 ? `"${p.seven ? 'A 7,000-metre peak in Nepal two years ago, and ' : 'Aconcagua, and '}a few seasons in the Alps."` : say > 30 ? '"Kilimanjaro, Mont Blanc, and a winter skills course."' : '"Treks, mostly. I learn quickly."'; if (say > p.exp + 10 && see(0)) h = '{He} can\'t quite describe the camps on the mountain {he} says {he} climbed.'; else p.n.exp *= .4; }
  if (k === 'health') { if (p.hid && (p.told || p.hon > 60 && R.p(.6))) { p.told = true; a = `"There's one thing. I've had ${p.hid[1]}. My doctor has signed me off."`; } else { a = '"Nothing at all. Healthy as a horse."'; if (p.hid && R.p(clamp(.15 + sk / 220 + S.me.sk.medicine / 160, .1, .9))) { h = 'The answer came too fast. {He} is keeping something back about {his} health.'; p.sus = true; } } }
  if (k === 'turn') { const v = p.fever; a = v < 38 ? '"Then we turn round. I\'d buy you a beer for it."' : v < 58 ? '"I\'d hate it. I\'d do it."' : v < 74 ? '"I suppose I\'d want to talk about it."' : p.hon > 60 ? '"Honestly? I don\'t think I could."' : '"Of course. You\'re the boss."'; if (v >= 74 && p.hon <= 60 && see(0)) h = 'The smile stops at {his} mouth. You don\'t believe {him}.'; p.n.fever *= .5; }
  if (k === 'why') { a = 'You ask, and then you let the silence do its work. ' + F(TT.MOTIVES[p.mot].why); p.trust += 3; }
  if (k === 'home') { a = p.kin.kids ? `"${TT.cap(p.kin.name)} says {he}'ll believe I'm coming home when I'm in the kitchen. The ${p.kin.kids > 1 ? 'kids think' : 'little one thinks'} it's brilliant."`.replace('{he}', p.kin.g === 'f' ? 'she' : 'he') : `"My ${p.kin.rel} ${p.kin.name} asked me not to. Then ${p.kin.g === 'f' ? 'she' : 'he'} bought me a hat."`; p.trust += 3; p.fever = clamp(p.fever - 2); }
  p.ans = p.ans || {}; p.ans[k] = [F(a), F(h)]; return p.ans[k];
};
TT.sign = (p, lh) => { const S = TT.S; if (TT.used() + TT.size(p) > TT.maxClients()) return false; S.cl.push(p.id); S.apps = S.apps.filter(i => i !== p.id); p.price = TT.priceOf(p) + (lh ? 25000 : 0); p.lv = p.kind === 'camp2' ? 'camp2' : S.offer.lv; p.lh = !!lh; p.wantL = false; TT.earn(p.price * .5, 'Client fees'); return true; };
TT.unsign = p => { const S = TT.S; TT.pay(p.price * .5, 'Client fees'); S.cl = S.cl.filter(i => i !== p.id); delete S.P[p.id]; TT.rep('fame', -.5); };
TT.hire = p => { const S = TT.S; S.st.push(p.id); S.pool = S.pool.filter(i => i !== p.id); TT.fillPool(); };
TT.letGo = p => { const S = TT.S; S.st = S.st.filter(i => i !== p.id); delete S.P[p.id]; TT.rep('staff', -1); TT.staff().forEach(x => x.loy = clamp(x.loy - 3)); };
TT.haggle = p => { p.hag = true; TT.xp('negotiate', 1.2); if (TT.chk('negotiate', 45)) { p.wage = Math.round(p.ask * R.f(.86, .94) / 100) * 100; return TT.fill(`{n} thinks about it and agrees to ${$(p.wage)}.`, p); } if (R.p(.25)) { p.off = true; TT.S.pool = TT.S.pool.filter(i => i !== p.id); TT.fillPool(); return TT.fill('{n} thanks you for the tea, and takes a job with another company.', p); } p.loy -= 4; return TT.fill('{n} shakes {his} head. The price is the price.', p); };
TT.raise = p => { p.wage = Math.round(p.wage * 1.1 / 100) * 100; p.loy = clamp(p.loy + 9); p.raised = TT.S.year; TT.rep('staff', .6); };

// Supplies
const lg = () => 1 - TT.S.me.sk.logistics / 900;
TT.o2need = () => { const S = TT.S, c = TT.clients(), h = TT.high(); return c.reduce((s, p) => s + TT.LEVELS[p.lv].o2, 0) + Math.min(h.length, Math.ceil(c.reduce((s, p) => s + TT.LEVELS[p.lv].ratio, 0)) + 1) * 4 + 5 + (c.filter(p => p.lh).length + (S.me.permitL ? 1 : 0)) * 5 + (S.inv.o2early ? c.filter(p => p.lv === 'premium').length * 2 : 0); };
TT.bill = () => {
  const S = TT.S, i = S.inv, c = TT.clients().length, st = TT.staff(), n = c + st.length + 1, fg = st.filter(p => p.role === 'guide' && !p.local).length, k = lg(), b = [];
  const kept = TT.clients().filter(p => p.permit).length, c2 = TT.clients().filter(p => p.kind === 'camp2').length, lh = TT.clients().filter(p => p.lh).length, e = c - c2;
  b.push(['Climbing permits for ' + TT.plural(e, 'Everest client') + (fg ? ' and ' + TT.plural(fg, 'foreign guide') : '') + ', $15,000 each' + (kept ? ', with ' + kept + ' already paid last year' : ''), (e + fg - kept) * 15000]);
  if (c2) b.push(['Climbing permits for ' + TT.plural(c2, 'Camp 2 client') + ', $3,000 each', c2 * 3000]);
  if (lh) b.push(['Climbing permits for Lhotse, ' + TT.plural(lh, 'client') + ', $3,000 each', lh * 3000]);
  if (S.me.permitL) b.push(['Your own climbing permit for Lhotse', 3000]);
  if (S.me.permit && TT.BG[S.bg].permit) b.push(['Your own climbing permit', 15000]);
  b.push(['Garbage deposit, returned if your camps are left clean', c * 4000]);
  b.push(['Icefall route, ropes and official fees', 1500 * c + 2000]);
  b.push(['Flights, yaks and porters', Math.round((3000 * c + 600 * st.length) * k)]);
  b.push([`Oxygen: ${i.o2} bottles`, Math.round(i.o2 * 520 * k)]);
  b.push([`Spare masks and regulators: ${i.reg}`, i.reg * 650]);
  b.push(['Food: ' + TT.FOOD[i.food][0].toLowerCase(), Math.round(TT.FOOD[i.food][1] * n * k)]);
  b.push([TT.TENT[i.tent][0], TT.TENT[i.tent][1]]); b.push([TT.FC[i.fc][0], TT.FC[i.fc][1]]); b.push([TT.MED[i.med][0], TT.MED[i.med][1]]);
  b.push(['Staff insurance: ' + TT.INS[i.ins][0].toLowerCase(), TT.INS[i.ins][1] * st.length]);
  if (i.drone) b.push(['Cargo drones over the Icefall', 14000]);
  b.push(['Office, booking and running costs for the year', 4000 + 3000 * c + 10000 * Math.max(0, c - 5)]);
  return b;
};
// What each client must pay for the season to cover its costs, with a full team and ordinary supplies
TT.breakEven = (lv, n = TT.maxClients()) => { const S = TT.S, L = TT.LEVELS[lv], st = TT.staff(), k = lg(), hi = TT.high().length, extra = Math.max(0, Math.ceil(n * L.ratio) + 1 - hi), m = st.length + extra; const wages = st.reduce((s, p) => s + p.wage, 0) + extra * 6500, o2 = (n * L.o2 + (Math.ceil(n * L.ratio) + 1) * 4 + 5) * 520 * k;
  const each = 15000 + 1500 + 3000 * k + 1300 * k + 3000 + 400, fixed = wages + 2000 + 600 * m * k + 1300 * (m + 1) * k + 6000 + 2500 + 4500 + 1300 + 900 * m + 4000 + 10000 * Math.max(0, n - 5) + 1500 + o2 + n * L.ratio * .8 * 1500 + S.loan * S.rate; return Math.ceil((each + fixed / n) / 1000) * 1000; };
// Costs were too high before December 28, 2026. Companies started earlier get the difference back, once.
TT.upgrade = () => { const S = TT.S; if (S.fix1) return ''; S.fix1 = true; S.rate = .07; const one = n => 12000 + 3300 * n; let v = S.hist.reduce((s, h) => s + one(h.n), 0); if (['trek', 'bc', 'close'].includes(S.phase)) v += one(S.cl.length); if (S.phase === 'over' || !v) return ''; v = Math.round(v / 1000) * 1000; S.cash += v; return `Running costs were set too high, and they're lower now. Your company has been refunded ${$(v)} for the seasons you've already paid for. You have ${$(S.cash)}.`; };
TT.depart = () => {
  const S = TT.S, i = S.inv;
  TT.clients().forEach(p => TT.earn(p.price * .5, 'Client fees'));
  TT.bill().forEach(([n, v]) => TT.pay(v, n.includes('permit') ? 'Permits' : n.startsWith('Garbage') ? 'Garbage deposit' : n.startsWith('Oxygen') ? 'Oxygen' : n.startsWith('Staff ins') ? 'Staff insurance' : n.startsWith('Office') ? 'Running costs' : 'Supplies and logistics'));
  TT.clients().forEach(p => p.permit = false); TT.staff().forEach(p => TT.pay(p.wage, 'Wages'));
  TT.xp('logistics', 4); S.stock = { g2: 0, o2b: i.o2, o2c2: 0, o2c4: 0, g4: 0 }; TT.season(); S.wx = TT.genWeather(); TT.shapeWx(); S.deal = {};
  TT.people().concat(S.P.you).forEach(p => { TT.resetBody(p); if (p.local) p.acc = 4500; p.fl = []; p.tl = []; p.att = 0; });
  const ice = TT.shapeIce(clamp(Math.round(R.n(13, 3.5)), 8, 20)); let top = Math.max(35, ice + 17); while (S.wx.W[top].w > 26 && top < 48) top++;
  S.route = { ice, c3: ice + 6, col: ice + 12, top, end: 58 }; TT.shapeRoute();
  S.phase = 'trek'; S.day = 0; S.ti = 0; S.extra = 0; S.log = []; S.passOK = null; S.er = false; S.c2done = 0; TT.people().concat(S.P.you).forEach(p => { p.lhDone = p.lhNo = p.both = p.tested = p.go3 = p.slow = false; p.evAbs = 0; p._t = p._o = null; }); TT.awayNow(); TT.kathmandu(); S.kit = null; S.kitDue = 0; TT.planEvents(); TT.trekScene();
};
TT.ins = () => TT.INS[TT.S.inv.ins];

// ---------- Trek
TT.trekScene = () => { const S = TT.S; if (!S.trekEv) TT.planEvents(); if (S.trekEv.includes(S.ti)) { S.trekEv = S.trekEv.filter(x => x !== S.ti); const e = TT.pickEvent('trek'); if (e) TT.ask('event', e); } };
TT.trekNext = rest => {
  const S = TT.S; if (!rest && TT.passAsk()) return; const st = TT.trekList()[S.ti]; S.day++; S.time = 4;
  if (!rest) TT.passDay(st); TT.people().concat(S.P.you).forEach(p => { if (p.away) return; p.acc += Math.max(0, st.m - p.acc) * .42 * p.adapt; if (st.m > p.acc + 900 && !p.cond && R.p(.08 / p.adapt)) { p.cond = 'ams'; p.sev = R.i(18, 38); p.seen = true; p.dx = true; } else if (p.cond) { p.sev -= rest ? 22 : 8; if (p.sev < 5) TT.cure(p, true); } p.know += .12; });
  if (rest) { S.extra++; TT.pay(350 * TT.people().length / 4, 'Supplies and logistics'); TT.mood(1); }
  else { S.ti++; if (S.ti >= TT.trekList().length) { S.phase = 'bc'; S.day = Math.max(S.day, 8); TT.sirdarSays(); TT.log('The team reaches Base Camp. Everest itself is hidden behind its own shoulder.'); if (!S.hist.length || R.p(.4)) TT.ask('puja', {}); else { TT.mood(4); TT.log('The puja is held on a clear, still morning. Flour, rice, juniper smoke, and permission asked.'); } return; } }
  TT.trekScene();
};

// ---------- Stocking the camps
TT.need = () => { const S = TT.S, c = TT.clients().length, h = TT.high().length; let o = 0; TT.clients().filter(p => !p.home).forEach(p => o += TT.LEVELS[p.lv].o2 - 1); const rt = TT.clients().filter(p => !p.home).reduce((s, p) => s + TT.LEVELS[p.lv].ratio, 0); o += Math.min(h, rt + 1) * 4 + 2 + (TT.clients().filter(p => p.lh && !p.home).length + (S.me.permitL ? 1 : 0)) * 5; const ec = TT.clients().filter(p => p.kind !== 'camp2').length; return { g2: 9 + c * 2, g4: 2 + Math.ceil(ec * .6), o2: Math.min(o, S.inv.o2 - 1) }; };
TT.stockPct = () => { const S = TT.S, n = TT.need(), k = S.stock, u = S.used || 0; return { c2: clamp(100 * k.g2 / n.g2), c4: clamp(100 * (Math.min(1, k.g4 / n.g4) * .3 + Math.min(1, (k.o2c4 + u) / Math.max(1, n.o2)) * .7)) }; };
const CAP = { off: -1, gentle: 22, steady: 40, hard: 62 };
const cross = (p, k, dir) => { // one trip through a dangerous section; returns true if the person can continue
  const S = TT.S, W = S.wx.W[S.day], late = S.day > 45 ? 1 + (S.day - 45) * .05 : 1, snowy = W.snow > 5 ? 1.7 : 1; const sir = TT.eff('sirdar'), skill = (1.55 - p.tech / 100) * (p.k === 'client' ? 1.06 - S.me.sk.mountain / 500 : sir ? 1.06 - sir / 700 : 1.12), tired = 1 + p.fat / 75;
  const base = k === 'ice' ? .0011 * late * (S.pol.ice === 'late' ? 1.6 : 1) : k === 'cwm' ? .0003 : .0015 * (dir < 0 ? 1.3 : 1) * TT.faceRisk();
  if (k === 'ice') S._in.push(p.id);
  p.fat = clamp(p.fat + (k === 'ice' ? 8 : k === 'cwm' ? 5 : 11) * (dir < 0 ? .55 : 1) * (1.45 - p.fit / 100) * (TT.yearType() === 'snow' ? 1.18 : 1) * (k === 'face' && S.pol.face === 'night' ? 1.2 : 1));
  if (R.p(base * skill * tired * snowy * (p.cond ? 1.6 : 1) * TT.recRisk(p) * (p.scar || 1))) { TT.accident(p, k, dir); return !p.dead; } return true;
};
const icefallDay = () => { // a serac collapse threatens whoever is inside
  const S = TT.S; const inside = [...new Set(S._in)].map(i => S.P[i]).filter(p => !p.dead); const W = S.wx.W[S.day], late = S.day > 45 ? 1 + (S.day - 45) * .05 : 1;
  if (!R.p(.013 * late * (S.pol.ice === 'late' ? 1.6 : 1) * (W.snow > 5 ? 1.5 : 1))) return;
  if (!inside.length) { TT.log('A serac came down in the Icefall this morning. None of your people were inside. You counted twice.'); return; }
  const hit = inside.filter(() => R.p(.13)); if (!hit.length) { TT.log(`A serac collapsed in the Icefall while ${TT.plural(inside.length, 'of your people was', 'of your people were')} inside. All answered the radio. The last one took four minutes.`); inside.forEach(p => { p.morale = clamp(p.morale - 5); TT.note(p, 'was in the Icefall when a serac collapsed nearby, and came through unhurt'); }); return; }
  hit.forEach(p => { const r = R.next(); if (r < .42) TT.die(p, 'serac'); else { p.cond = 'injury'; p.sev = R.i(35, 75); p.seen = true; TT.note(p, 'was hurt when a serac collapsed in the Icefall'); TT.log(TT.fill('{n} was hit by ice when a serac collapsed in the Icefall. {He} is alive, and hurt.', p)); TT.bad(p, 'ice'); TT.ask('ill', { p: p.id }); } });
};
TT.accident = (p, k, dir) => {
  const S = TT.S, r = R.next(), dead = { ice: .2, cwm: .12, face: .27 }[k];
  if (r < dead) return TT.die(p, k === 'ice' ? 'crevasse' : k === 'cwm' ? 'crevasse2' : R.p(TT.yearType() === 'dry' ? .72 : .35) ? 'rockfall' : 'facefall');
  if (r < dead + .3) { p.cond = 'injury'; p.sev = R.i(25, 65); p.seen = true; TT.note(p, 'was injured ' + (k === 'ice' ? 'in the Icefall' : k === 'cwm' ? 'in the Western Cwm' : 'on the Lhotse Face')); TT.log(TT.fill(k === 'ice' ? '{n} fell at a ladder crossing in the Icefall and was held by the rope, but {he} is hurt.' : k === 'cwm' ? '{n} broke through a snow bridge in the Western Cwm. The rope held, but {he} is hurt.' : '{n} was hit by falling ice on the Lhotse Face.', p)); TT.bad(p, k); TT.ask('ill', { p: p.id }); return; }
  p.morale = clamp(p.morale - 7); TT.note(p, 'had a close call ' + (k === 'face' ? 'on the Lhotse Face' : 'in the Icefall')); TT.log(TT.fill(k === 'ice' ? 'A ladder shifted under {n} in the Icefall. The safety line did its job.' : k === 'cwm' ? '{n} went through a snow bridge to the waist and was hauled out, laughing a bit too much.' : '{n} slipped on the ice of the Lhotse Face and was held by one clip.', p));
};
const carries = () => {
  const S = TT.S, rt = S.route, n = TT.need(), k = S.stock, W = S.wx.W[S.day], cap = CAP[S.pol.pace]; if (S.day < rt.ice || S.paused > 0) { return; }
  const boost = 1 + S.me.sk.logistics / 300 + TT.eff('manager') / 170;
  if (S.inv.drone && W.w < 60 && W.snow < 3) k.dr = (k.dr || 0) + 1; 
  const team = TT.high().filter(p => p.role !== 'guide' && !p.trip && !p.low && !(p.cond && p.seen && !p.work) && p.at === 'bc' && !TT.grounded(p)).sort((a, b) => a.fat - b.fat);
  // people already on a high carry
  TT.high().filter(p => p.haul).forEach(p => { const j = p.haul; j.d++;
    if (p.cond && p.seen && !p.work || S.pol.pace === 'off' && j.d < 4) { if (cross(p, 'cwm', -1)) cross(p, 'ice', -1); if (!p.dead) p.at = 'bc'; p.haul = null; return; }
    if (j.d < 4) { if (W.snow > 6 || TT.wxAt(S.day, 9, 7600).w > 42 || S.day < rt.col) { p.fat = clamp(p.fat - 4); return; } if (!cross(p, 'face', 1)) return; if (!cross(p, 'face', -1)) return; TT.nip(p, TT.wxAt(S.day, 6, 7600).wc < -38 ? .006 : .0015); for (let l = R.p(boost - 1) ? 2 : 1; l > 0; l--) { if (k.g4 < n.g4 && k.g2 >= n.g2 * .6) k.g4++; else { const m = Math.min(4, k.o2c2, Math.max(0, n.o2 - k.o2c4 - (S.used || 0))); k.o2c2 -= m; k.o2c4 += m; } } }
    else { if (cross(p, 'cwm', -1) && cross(p, 'ice', -1)) p.at = 'bc'; p.haul = null; } });
  if (cap < 0 || W.snow > 7) return;
  for (const p of team) { if (p.fat > cap || p.dead) continue;
    const wantO2 = Math.max(0, n.o2 - k.o2c4 - k.o2c2 - (S.used || 0)), left2 = n.g2 - k.g2;
    if (left2 > 0 || wantO2 > 0 && k.o2b > 0) { if (!(cross(p, 'ice', 1) && cross(p, 'cwm', 1))) continue; const lift = R.p(boost - 1) ? 2 : 1;
      for (let l = 0; l < lift; l++) { if (k.g2 < n.g2 && (k.g2 < n.g2 * .7 || k.o2b < 1 || wantO2 < 1)) k.g2++; else { const m = Math.min(4, k.o2b, Math.max(1, wantO2)); k.o2b -= m; k.o2c2 += m; } }
      if (S.inv.drone && k.dr > 0 && k.g2 < n.g2) { k.g2++; k.dr -= .5; }
      if (cross(p, 'cwm', -1)) cross(p, 'ice', -1);
    } else if (S.day >= rt.col - 1 && (k.g4 < n.g4 || k.o2c4 + (S.used || 0) < n.o2) && k.o2c2 + (n.g4 - k.g4) > 0 && team.filter(x => x.haul).length < 4) { if (cross(p, 'ice', 1) && cross(p, 'cwm', 1)) { p.haul = { d: 1 }; p.at = 'c2'; } }
  }
};

// ---------- Trips: rotations and summit pushes
const ORDER = ['bc', 'c1', 'c2', 'c3', 'c4'], SEG = ['ice', 'cwm', 'face', 'face'];
TT.ALT = { bc: 5364, c1: 5943, c2: 6400, c3: 7162, c4: 7986, lob: 5400 };
TT.PLANS = {
  prac: { n: 'Icefall practice, up to the Football Field and back', days: ['bc'], d: 'One day. Ladders and rope work, halfway up the Icefall.' },
  lob: { n: 'Climb Lobuche East, 6,119 metres', days: ['lob', 'lob', 'bc'], d: 'Three days on a smaller peak down the valley. Real altitude without entering the Icefall. $600 per person.' },
  rot1: { n: 'First rotation: a night at Camp 1, two at Camp 2', days: ['c1', 'c2', 'c2', 'bc'], d: 'Four days, two trips through the Icefall.' },
  rot2: { n: 'Second rotation: Camp 2, touching Camp 3', days: ['c2', 'c2', 'c2t', 'bc'], d: 'Four days. Climbs the Lhotse Face to Camp 3 and comes back to sleep at Camp 2.' },
  rot2s: { n: 'Second rotation: Camp 2, sleeping at Camp 3', days: ['c2', 'c2', 'c3', 'bc'], d: 'Four days, including a hard night at 7,162 metres without oxygen. Best preparation, higher risk of altitude illness.' },
  push: { n: 'Summit push', days: ['c2', 'c2', 'c3', 'c4', 'SUM', 'c2', 'bc'], d: 'About a week. Camp 2, a rest day, Camp 3, the South Col, then the summit that night.' }
};
TT.canGo = (type, ids) => { const S = TT.S, r = S.route, d = S.day + 1, a = ids.map(i => S.P[i]);
  if (S.paused > 0) return 'You\'ve paused climbing.';
  if (type !== 'lob' && d < r.ice) return 'The Icefall Doctors haven\'t finished the route to Camp 1 yet.';
  if ((type === 'rot2' || type === 'rot2s') && d + 2 < r.c3) return 'The ropes aren\'t fixed to Camp 3 yet.';
  if (type === 'long') { if (TT.stockPct().c2 < 40) return 'Camp 2 needs to be at least 40 percent stocked before people can live there that long.'; if (d + 5 < r.c3) return 'The ropes won\'t be fixed to Camp 3 in time.'; }
  if (type === 'push') { if (d + 4 < r.top) return `The ropes won't be fixed to the summit in time. They're expected around ${TT.date(r.top)}.`; if (d + 5 > r.end) return 'There isn\'t enough time to get back before the Icefall route closes on May 29.'; if (S.stock.g4 < 1) return 'There are no tents at the South Col yet.'; }
  if (d + 4 > r.end) return 'The Icefall route closes on May 29. It\'s too late to start.'; return ''; };
TT.escorts = (type, n) => type === 'push' ? Math.max(1, n) : type === 'prac' || type === 'lob' ? 1 : Math.max(1, Math.ceil(n / 2));
TT.freeHigh = () => TT.high().filter(p => !p.trip && !p.low && !(p.cond && p.seen) && p.at === 'bc');
TT.startTrip = (type, ids, esc, extra = {}) => { const S = TT.S, t = { id: 't' + (++S.nid), type, ids: ids.slice(), esc: esc.slice(), i: 0, order: 'go', ...extra }; S.trips.push(t); [...ids, ...esc].forEach(i => { const p = S.P[i]; p.trip = t.id; p.haul = null; }); if (type === 'lob') TT.pay(600 * ids.length, 'Supplies and logistics'); if (type === 'push') ids.concat(esc).forEach(i => S.P[i].att = (S.P[i].att || 0) + 1); return t; };
TT.tripPeople = t => [...t.ids, ...t.esc].map(i => TT.S.P[i]).filter(p => p && !p.dead);
TT.leaveTrip = p => { const S = TT.S; if (p.at === 'lob') p.at = 'bc'; S.trips.forEach(t => { t.ids = t.ids.filter(i => i !== p.id); t.esc = t.esc.filter(i => i !== p.id); }); S.trips = S.trips.filter(t => t.ids.length + t.esc.length); p.trip = null; };
const moveTo = (p, to) => { if (p.at === 'lob') p.at = 'bc'; let a = ORDER.indexOf(p.at), b = ORDER.indexOf(to); while (a !== b) { const dir = b > a ? 1 : -1, s = SEG[dir > 0 ? a : a - 1]; if (!cross(p, s, dir)) return false; a += dir; p.at = ORDER[a]; } return true; };
TT.moveTo = moveTo;
const trips = () => {
  const S = TT.S; for (const t of S.trips.slice()) { const P = TT.PLANS[t.type], step = P.days[t.i], ps = TT.tripPeople(t); if (!ps.length) { S.trips = S.trips.filter(x => x !== t); continue; }
    if (step === 'SUM' && t.order === 'go') t.order = 'wait';
    if (t.order === 'hold') { t.order = 'go'; continue; }
    if (t.order === 'back') { t.order = 'go'; ps.forEach(p => { if (p.trip === t.id) moveTo(p, 'c2'); }); t.i = 2; t.hold = true; t.c2w = 0; continue; }
    if (t.order === 'wait') { t.order = 'go'; if (ps[0].at === 'c2') t.c2w = (t.c2w || 0) + 1; t.waited = (t.waited || 0) + 1; ps.forEach(p => { p.fat = clamp(p.fat - (p.at === 'c4' ? -9 : p.at === 'c3' ? -2 : p.at === 'c2' && t.c2w > 2 ? -2.5 : 5)); }); if (ps[0].at === 'c4') useO2(ps.length); continue; }
    if (t.order === 'down') { const low = ps[0].at === 'c4' || ps[0].at === 'c3' ? 'c2' : 'bc'; ps.forEach(p => moveTo(p, low)); t.i = P.days.length - 1; t.order = 'go'; t.abandoned = true; if (low === 'bc') endTrip(t); continue; }
    if (step === 'lob') { ps.forEach(p => { p.at = 'lob'; p.fat = clamp(p.fat + (t.i ? 9 : 4)); if (t.i) { p.acc += Math.max(0, 6100 - p.acc) * .2 * p.adapt; p.tech = clamp(p.tech + 1.5); p.exp = clamp(p.exp + 1); } }); if (t.i) TT.log(`Your group stands on Lobuche East, 20,075 feet, with Everest across the valley.`); }
    else if (t.type === 'prac') { ps.forEach(p => { cross(p, 'ice', 1); if (p.dead) return; p.fat = clamp(p.fat + 1); p.tech = clamp(p.tech + R.f(2, 4)); p.acc += Math.max(0, 5650 - p.acc) * .18; }); }
    else if (step === 'c2t') ps.forEach(p => { if (cross(p, 'face', 1) && cross(p, 'face', -1)) { p.acc += Math.max(0, 7162 - p.acc) * .13 * p.adapt; p.tech = clamp(p.tech + 1.5); } });
    else { if (step === 'bc') ps.forEach(p => { if (p.at === 'lob') p.at = 'bc'; }); ps.forEach(p => { if (p.trip === t.id) moveTo(p, step); }); if (S.inv.o2early && t.type === 'push' && !t.done && (step === 'c3' || step === 'c4')) { const pr = ps.filter(p => p.lv === 'premium' && !p.dead); if (pr.length && S.stock.o2b >= pr.length) { S.stock.o2b -= pr.length; pr.forEach(p => p.fat = clamp(p.fat - 7)); } } }
    t.i++; if (t.i >= P.days.length || (step === 'bc')) endTrip(t);
  }
};
const useO2 = n => { const k = TT.S.stock, u = Math.min(k.o2c4, n); k.o2c4 -= u; TT.S.used = (TT.S.used || 0) + u; return u; };
TT.useO2 = useO2;
const endTrip = t => { const S = TT.S, ps = TT.tripPeople(t); TT.tripDone(t, ps); ps.forEach(p => { p.trip = null; p.at = 'bc'; p.know += 1.2; if (t.type !== 'push' && !t.abandoned) { p[t.type] = true; p.exp = clamp(p.exp + 1.5); } }); S.trips = S.trips.filter(x => x !== t); if (t.type !== 'push') { TT.log(`${TT.list(ps.filter(p => p.k !== 'staff').map(p => p.k === 'you' ? 'You' : p.first))} back at Base Camp.`); TT.xp('lead', .8); TT.xp('mountain', ps.some(p => p.k === 'you') ? 2.5 : .5); } };

// ---------- Health
TT.CN = { ams: 'altitude sickness', hape: 'fluid on the lungs, called HAPE', hace: 'swelling of the brain, called HACE', gut: 'a stomach illness', cough: 'a bad high-altitude cough', injury: 'an injury', frost: 'frostbite' };
const health = p => {
  if (p.away) return; const S = TT.S, h = TT.ALT[p.at] || 5364, doc = TT.has('doctor'), dmed = TT.eff('doctor'), eff = p.o2sleep ? h - 1500 : h; const gap = eff - (p.acc + 1080);
  if (eff > p.acc) p.acc += (eff - p.acc) * .155 * p.adapt * (.75 + p.fit / 300); else p.acc -= (p.acc - Math.max(5364, eff)) * .009;
  if (p.at === 'bc') { p.fat = clamp(p.fat - (p.low ? 17 : 11) * (.7 + p.fit / 200) * (S.inv.food === 'best' ? 1.15 : S.inv.food === 'basic' ? .85 : 1) * (TT.has('cook') ? .9 + TT.eff('cook') / 550 : .75) * (.84 + p.morale / 420) * (TT.owns('lounge') ? 1.07 : 1)); p.fb = Math.max(0, p.fb - 4); }
  else p.fat = clamp(p.fat + (h > 7000 ? 6 : h > 6300 ? 0 : -3) + (S.inv.tent === 'old' ? 3 : S.inv.tent === 'best' ? -2 : 0));
  if (!p.cond) {
    const g = Math.max(0, gap) / 800; const hx = p.hid && p.hid[0];
    let q = (.0035 + g * .3) / p.adapt; if (hx === 'hape' && h > 6000) q *= 2.2;
    if (R.p(q)) { const sev = R.next(); p.cond = h > 5900 && sev < .07 + g * .3 + (hx === 'hape' ? .25 : 0) ? (R.p(.6) ? 'hape' : 'hace') : 'ams'; p.sev = R.i(18, 40); p.seen = false; }
    else if (R.p(.007 * (TT.owns('shower') ? .75 : 1) * (S.inv.food === 'basic' ? 2 : S.inv.food === 'best' ? .6 : 1) * (TT.has('cook') ? Math.max(.45, 1.3 - TT.eff('cook') / 180) : 2))) { p.cond = 'gut'; p.sev = R.i(20, 50); p.seen = false; }
    else if (R.p((h > 5900 ? .02 : .007) * (hx === 'asthma' ? 3 : 1))) { p.cond = 'cough'; p.sev = R.i(20, 45); p.seen = false; }
    else if (hx === 'knee' && h > 6000 && R.p(.02)) { p.cond = 'injury'; p.sev = 30; p.seen = false; }
    else if (hx === 'heart' && h > 6000 && R.p(.004)) { TT.die(p, 'heart'); return; }
  } else {
    const up = h > 5600, c = p.cond, med = 1 + (doc ? dmed / 160 : 0) + S.me.sk.medicine / 260; let d;
    if (c === 'ams') d = up ? 9 : -14 * med; else if (c === 'hape' || c === 'hace') d = up ? (p.treat ? 9 : 17) : p.low ? -26 : (p.seen ? -15 * med : 4); else if (c === 'gut') d = -15 * med; else if (c === 'injury' && p.grade > 2) d = up ? 5 : -2.2 * med; else if (c === 'chest' || c === 'tooth') d = up ? 8 : p.tx === 'abx' || p.tx === 'pull' ? -11 * med : 2; else if (c === 'cough') d = up ? 4 : -6 * med * (p.low ? 2 : 1); else if (c === 'frost') d = -4; else d = up ? 4 : -7 * med;
    if (p.low) d -= 8; if (p.work) d += 7; p.sev += d; if (c === 'ams' && up && p.sev > 62) { p.cond = R.p(.55) ? 'hape' : 'hace'; p.sev = 42; p.seen = false; p.dx = false; p.guess = null; p.sg = null; p.fu = 0; p.asked2 = 0; TT.note(p, 'untreated altitude sickness worsened'); }
    if (p.sev <= 5) TT.cure(p);
    else if (p.sev >= 100) { if (c === 'hape' || c === 'hace') { TT.die(p, c); return; } p.sev = 95; }
    if (!p.seen && p.cond) { const skill = (TT.owns('clinic') ? .14 : 0) + .22 + S.me.sk.medicine / 210 + (doc && p.at === 'bc' ? dmed / 220 : 0) + p.hon / 420 + p.sev / 220; if (R.p(skill) || p.sev > 62) { p.seen = true; TT.xp('medicine', 1.4); } else if (R.p(.6)) TT.log(TT.fill(R.pick(['{n} left most of dinner tonight.', '{n} was slow to answer when spoken to.', '{n} went to bed early and said {he} was fine.', 'Someone heard {n} coughing in the night. {He} said it was the dry air.', '{n} laughed a bit late at a joke.', '{n} sat down to put on {his} boots, and stayed sitting.', '{n} asked what day it was, twice.']), p)); }
  }
  TT.healthDay(p); if (p.dead || p.gone) return;
  if (p.low > 0) { p.low--; if (!p.low) TT.log(TT.fill('{n} walks back up into Base Camp from the lower villages.', p)); }
  if (p.fat > 78 && p.at !== 'bc') TT.note(p, `was close to exhausted at ${p.at === 'c4' ? 'the South Col' : TT.PLACES[p.at] ? TT.PLACES[p.at].n : 'camp'}`);
};
TT.evac = (p, why) => { const S = TT.S, d = TT.staff().includes(p); TT.leaveTrip(p); p.haul = null; p.home = true; p.gone = true; p.why = why; TT.pay(d ? 4500 : 2500, 'Rescue and medical'); };

// ---------- A day
TT.crowd = d => { const S = TT.S; if (d < S.route.top || d > 58) return 0; const w = S.wx.W[d].w; const g = clamp((36 - w) / 22, 0, 1); const ck = TT.crowdK(), t = Math.exp(-(((d - ck.mid) / ck.w) ** 2)); return Math.round(270 * ck.k * (S.deal && S.deal.cut || 1) * g * (.12 + .88 * t) * (.7 + .3 * ((S.wx.W[d].e + 3) / 6))); };
TT.dayCore = skip => {
  const S = TT.S; S.day++; S.time = 4; S._in = []; TT.arrivals(); const r = S.route, D = S.day;
  if (D === r.ice) TT.log('The Icefall Doctors have finished the route. The Khumbu Icefall is open to Camp 1.');
  if (D === r.c3) TT.log('Ropes are fixed to Camp 3 on the Lhotse Face.');
  if (D === r.col) TT.log('Ropes are fixed to the South Col.');
  if (D === r.top) TT.log('The rope-fixing team has reached the summit. The route to the top is open.');
  if (D === r.top - 1 && TT.high().length) S.riv.forEach(x => x.rel = clamp(x.rel + 1));
  if (S.paused > 0) S.paused--; if (S.kitDue && D >= S.kitDue) { S.kitDue = 0; const k = TT.kit(); k.abx += 3; k.dex += 2; k.nif += 2; k.dia += 3; k.pain += 4; TT.log('The medical supplies you ordered have arrived.'); }
  carries(); trips(); icefallDay();
  TT.people().concat(S.P.you.dead ? [] : [S.P.you]).forEach(p => { if (skip && skip.includes(p.id)) return; p.o2sleep = (p.at === 'c3' || p.at === 'c4') && S.trips.some(t => t.id === p.trip && t.type === 'push'); health(p); if (!p.dead) { p.know += .1; p.morale = clamp(p.morale + (64 + S.me.sk.lead * .08 + (TT.has('cook') ? 0 : -8) + (TT.owns('link') ? 5 : 0) + (TT.owns('lounge') ? 4 : 0) + (TT.owns('shower') ? 3 : 0) + (S.inv.food === 'best' ? 7 : S.inv.food === 'basic' ? -9 : 0) - p.morale) * .05 + (p.at === 'bc' ? 0 : -.6)); } });
  // others on the mountain
  const cr = TT.crowd(D); S.res.crowd += Math.round(cr * .85); if (R.p(.045 + cr / 900)) { S.res.other++; const cause = R.pick(['a fall on the Lhotse Face', 'exhaustion above the South Col', 'an avalanche in the Icefall', 'altitude sickness at Camp 3', 'a fall near the South Summit', 'a crevasse fall in the Icefall'].filter((_, i) => D >= r.col || i === 2 || i === 5)); TT.log(`News on the radio: a climber from another team has died. The cause is given as ${cause}. Base Camp is quiet tonight.`); TT.mood(-2); }
  if (cr > 40) TT.log(`About ${Math.round(cr / 10) * 10} people from all teams went for the summit today.`);
  if (!S.evPlan) TT.planEvents(); if (S.evPlan.length && D >= S.evPlan[0] && S.q.length < 2) { S.evPlan.shift(); const e = TT.pickEvent('bc'); if (e) TT.ask('event', e); } TT.sagaDay();
  if (TT.yearType() === 'closed' && !S.sn.shut && D >= S.sn.day) { TT.closeMountain(); return; }
  S.time = S.P.you.trip || S.P.you.gone ? 0 : TT.hours();
  evening();
};
const evening = () => { const S = TT.S, D = S.day, f = TT.forecast(D + 1, D);
  for (const t of S.trips) { const P = TT.PLANS[t.type], step = P.days[t.i], ps = TT.tripPeople(t); if (!ps.length || !step) continue; if (TT.lhAsk(t)) continue;
    if (t.type === 'push' && step !== 'bc' && !t.abandoned && !t.done && t.i > 0) { if (step === 'SUM') { if (ps[0].at === 'c4') TT.ask('launch', { t: t.id }); } else if (!TT.keepHolding(t)) TT.ask('pushday', { t: t.id }); }
    else if (t.type === 'push' && (t.abandoned || t.done)) { /* heading down */ }
    else if (t.type !== 'lob' && t.type !== 'prac' && t.i > 0 && step !== 'bc' && (f.snow === 'heavy snow' || step.startsWith('c3') && f.w > 70 || step === 'c2t' && f.w > 70)) TT.ask('tripday', { t: t.id }); }
  if (D === 53 && S.phase === 'bc') { if (!S.hist.length || S.trips.length) TT.ask('closing', {}); else TT.log('The Icefall Doctors confirm that the route will close on May 29.'); }
};
TT.evening = evening;
TT.nextDay = () => { const S = TT.S; if (S.q.length || S.push) return; TT.dayCore(); if (S.day >= S.route.end && !S.push) { S.trips.slice().forEach(t => { TT.tripPeople(t).forEach(p => moveTo(p, 'bc')); endTrip(t); }); TT.high().forEach(p => { p.haul = null; p.at = 'bc'; }); S.phase = 'close'; } };
TT.quiet = () => { const S = TT.S; return !S.q.length && S.phase === 'bc' && !S.push; };

// ---------- Talking with people
TT.talkOpts = p => { const o = []; if (p.k === 'client') { if (p.beat < TT.MOTIVES[p.mot].b.length && (p.lastBeat !== TT.S.day)) o.push(['story', TT.fill('Sit and talk with {n}', p)]); o.push(['feel', TT.fill('Ask how {n} is really feeling', p)]); if (TT.PLACES[p.at] && p.at === 'bc') o.push(['coach', 'Practise rope and ladder skills together']); if (!p.expect) o.push(['expect', 'Talk through the turnaround rule']); }
  else { if (p.beat < 3 && p.lastBeat !== TT.S.day) o.push(['story', TT.fill('Sit and talk with {n}', p)]); o.push(['feel', TT.fill('Ask how {n} is really feeling', p)]); if (!p.praised || TT.S.day - p.praised > 6) o.push(['praise', TT.fill('Thank {n} properly for {his} work', p)]); } return o; };
TT.talk = (p, k) => { const S = TT.S; S.time--; p.know += .8; TT.xp('people', .5);
  if (k === 'story') { p.lastBeat = S.day; TT.S.q.unshift({ id: 'beat', d: { p: p.id } }); return ''; }
  if (k === 'feel') { TT.xp('medicine', .3); if (p.cond && !p.seen) { if (R.p(.3 + p.hon / 200 + p.trust / 260 + S.me.sk.medicine / 300)) { p.seen = true; TT.ask('ill', { p: p.id }); return TT.fill('{n} says {he} is fine. You wait. Then {he} tells you the truth.', p); } return TT.fill('"Fine," says {n}. "Really." Something about it bothers you.', p); } return TT.fill(p.fat > 60 ? '"Tired in my bones," {n} admits. "I could use a few days doing nothing."' : p.morale < 45 ? '"Low," {n} says. "I miss home. It helps that you asked."' : p.fat > 32 ? '"A bit worn, but good. Sleeping all right."' : '"Good," says {n}, and you believe it. "Strong, actually."', (p.morale = clamp(p.morale + 3), p)); }
  if (k === 'coach') { p.tech = clamp(p.tech + R.f(2, 4.5) * (1 + S.me.sk.mountain / 120)); p.trust = clamp(p.trust + 2); TT.xp('mountain', .8); TT.xp('lead', .5); return TT.fill(R.pick(['You practise clipping past anchors with gloves on, over and over, until {n} can do it with {his} eyes shut.', 'You lay a ladder across two boulders and make {n} cross it in crampons twenty times. By the end {he} is bored, which was the idea.', 'An hour of rappelling off an ice block behind the mess tent. {n} makes one bad mistake, and will never make it again.']), p); }
  if (k === 'expect') { p.expect = true; const g = 8 + S.me.sk.lead * .14 + p.trust * .06; p.fever = clamp(p.fever - g); p.trust = clamp(p.trust + 1); TT.xp('lead', 1.2); TT.note(p, 'agreed to the turnaround rule with you at Base Camp'); return TT.fill(p.fever > 55 ? 'You explain it plainly: when the time comes you turn round, wherever you are. {n} nods. You\'d like the nod to have been slower.' : 'You explain it plainly: when the time comes you turn round, wherever you are. {n} repeats it back in {his} own words, and gets it right.', p); }
  p.praised = S.day; p.loy = clamp(p.loy + 4); p.morale = clamp(p.morale + 7); TT.xp('lead', .8); return TT.fill('You tell {n} exactly what {he} did well, and why it mattered. {He} looks at {his} boots and says it was nothing. It wasn\'t nothing, and now you both know it.', p); };
TT.groupAct = { rest: { n: 'Hold a movie and cards night', c: 200, t: 'A bedsheet, a borrowed projector, and a film nobody finishes because the generator does. Everyone goes to bed happier.', f() { TT.mood(6); TT.xp('lead', .8); } }, brief: { n: 'Give the whole team a safety briefing', c: 0, t: 'You walk through oxygen, turnaround times, and what to do if the radio goes quiet. Someone asks a good question. That\'s always a good sign.', f() { TT.clients().forEach(p => { p.fever = clamp(p.fever - 3); p.tech = clamp(p.tech + .8); }); TT.xp('lead', 1.2); TT.S.briefed = TT.S.day; } }, wx: { n: 'Study the weather charts', c: 0, t: 'You sit with the charts and compare them with what the sky actually did. Slowly it starts to make a kind of sense.', f() { TT.xp('weather', 2.2); } } };
TT.status = p => { const S = TT.S, a = []; const pl = p.low > 0 ? 'Resting in the lower villages' : p.at === 'lob' ? 'At Lobuche East high camp' : 'At ' + (TT.PLACES[p.at] || TT.PLACES.bc).n.replace('Everest ', '').replace('South Col', 'the South Col'); a.push(pl); a.push(TT.words.tired(p.fat)); if (p.cond && p.seen) a.push('has ' + TT.cname(p) + ', ' + TT.SEV(p)); if (p.haul) a.push('carrying loads to the South Col'); return a.join(', '); };
TT.ready = p => p.acc >= 5880 ? 'well acclimatized' : p.acc >= 5650 ? 'fairly well acclimatized' : p.acc >= 5450 ? 'partly acclimatized' : 'not acclimatized for higher camps yet';
}
