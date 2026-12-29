// Turnaround Time: core helpers, mountain facts and weather. Plain script; everything hangs off TT.
var TT = globalThis.TT = globalThis.TT || {};
{
// ---------- Random numbers. The generator state lives in the save, so reloading never changes fate.
TT.S = null;
const R = TT.R = {
  next() { const s = TT.S; s.rng = (s.rng + 0x6D2B79F5) | 0; let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; },
  f(a, b) { return a + (b - a) * R.next(); },
  i(a, b) { return Math.floor(R.f(a, b + 1)); },
  p(x) { return R.next() < x; },
  n(m = 0, sd = 1) { const u = 1 - R.next(), v = R.next(); return m + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283185 * v); },
  pick(a) { return a[Math.floor(R.next() * a.length)]; },
  shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R.next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
};
const clamp = TT.clamp = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x));
TT.money = n => (n < 0 ? 'minus $' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US');
TT.ft = m => Math.round(m * 3.28084).toLocaleString('en-US') + ' feet';
TT.alt = m => TT.ft(m) + ' (' + Math.round(m).toLocaleString('en-US') + ' metres)';
TT.cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
TT.list = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
TT.plural = (n, w, ws) => n + ' ' + (n === 1 ? w : ws || w + 's');
TT.f = c => Math.round(c * 9 / 5 + 32);
TT.deg = c => { const f = TT.f(c); return (f < 0 ? 'minus ' + -f : f) + ' degrees Fahrenheit'; };
TT.degC = c => { c = Math.round(c); return (c < 0 ? 'minus ' + -c : c) + ' Celsius'; };

// ---------- Dates. Day 0 is April 1.
TT.date = d => d < 30 ? 'April ' + (d + 1) : d < 61 ? 'May ' + (d - 29) : 'June ' + (d - 60);
TT.weekday = (y, d) => ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date(y, 3, 1 + d).getDay()];
TT.clock = h => { h = ((h % 24) + 24) % 24; const H = Math.floor(h), m = Math.floor((h - H) * 60); return ((H + 11) % 12 + 1) + (m ? ':' + String(m).padStart(2, '0') : '') + (H < 12 ? ' AM' : ' PM'); };

// ---------- The mountain. Camps shift a little every year; these are published figures for the South Col route.
TT.PLACES = {
  bc: { n: 'Everest Base Camp', m: 5364, d: 'Tents spread along the moraine of the Khumbu Glacier, right at the foot of the Icefall. Everest\'s summit can\'t be seen from here.' },
  icefall: { n: 'Khumbu Icefall', d: 'About 2,000 feet of climbing through a moving, breaking glacier. Going up you pass the first ladders, then the broken blocks of the Popcorn, then the Football Field, a flatter resting place about halfway, then the Upper Icefall. Ice hangs above the route on Everest\'s West Shoulder.' },
  c1: { n: 'Camp 1', m: 5943, d: 'On the flat snow just above the Icefall, at the mouth of the Western Cwm.' },
  cwm: { n: 'Western Cwm', d: 'A long, gently rising glacier valley walled in by Everest, Lhotse and Nuptse. Hidden crevasses cross it. On a windless day the reflected sun can push it past 100 degrees Fahrenheit.' },
  c2: { n: 'Camp 2', m: 6400, d: 'Also called Advanced Base Camp, on the moraine under Everest\'s Southwest Face. It has its own kitchen tent. Helicopters can reach it in good weather.' },
  face: { n: 'Lhotse Face', d: 'A wall of hard blue ice at 40 to 50 degrees, climbed on fixed ropes. A slip while unclipped is almost never survived.' },
  c3: { n: 'Camp 3', m: 7162, d: 'Tent platforms chopped into the Lhotse Face. You clip in even to walk between tents.' },
  yb: { n: 'Yellow Band', m: 7467, d: 'A band of yellowish limestone across the face, the first real rock on the route.' },
  gs: { n: 'Geneva Spur', m: 7924, d: 'A steep rib of rock and snow, about 150 feet high, just before the South Col. Swiss climbers named it in 1952.' },
  c4: { n: 'South Col', m: 7986, d: 'A bare, windy saddle between Everest and Lhotse, and the site of Camp 4. Above it is what climbers call the death zone, beginning at 8,000 metres.' },
  tri: { n: 'Triangular Face', d: 'The steep snow and rock slope climbed in the dark between the South Col and the Balcony.' },
  bal: { n: 'the Balcony', m: 8382, d: 'A small platform on the Southeast Ridge where most climbers change oxygen bottles.' },
  ss: { n: 'the South Summit', m: 8690, d: 'A small dome of snow. The true summit comes into view here for the first time, across the ridge.' },
  ct: { n: 'the Cornice Traverse', m: 8760, d: 'A knife-edge ridge with a drop of about 8,000 feet on the Nepal side and about 11,000 feet on the Tibet side.' },
  hs: { n: 'the Hillary Step', m: 8770, d: 'Once a rock step of about 40 feet. Its shape changed after the 2015 earthquake and it is now easier, but it is still narrow, and queues still form there.' },
  top: { n: 'the summit', m: 8848.86, d: 'The top of the world: 29,031.7 feet, or 8,848.86 metres, as announced jointly by Nepal and China in 2020.' }
};
TT.LEGS = [
  ['Base Camp to Camp 1, through the Khumbu Icefall', '1.62 miles', '3 to 6 hours'],
  ['Camp 1 to Camp 2, up the Western Cwm', '1.74 miles', '2 to 3 hours'],
  ['Camp 2 to Camp 3, up the Lhotse Face', '1.64 miles', '3 to 6 hours'],
  ['Camp 3 to the South Col, over the Yellow Band and Geneva Spur', '0.8 miles', '3 to 6 hours'],
  ['South Col to the summit', 'about 1.07 miles', '6 to 9 hours or more'],
  ['Summit back to the South Col', 'about 1.07 miles', '3 to 7 hours']
];
TT.TREK = [
  { n: 'Phakding', m: 2610, t: 'You fly from Kathmandu to Lukla, at about 9,300 feet, then walk down to Phakding beside the Dudh Koshi river.' },
  { n: 'Namche Bazaar', m: 3440, t: 'High suspension bridges, then the long climb to Namche Bazaar, the horseshoe-shaped market town of the Khumbu.' },
  { n: 'Namche Bazaar', m: 3440, t: 'A day to acclimatize in Namche, with a walk up toward Khumjung and back down to sleep.' },
  { n: 'Tengboche', m: 3860, t: 'Through rhododendron forest to Tengboche and its monastery, with Ama Dablam standing over the ridge.' },
  { n: 'Dingboche', m: 4410, t: 'Above the tree line now, to the stone-walled fields of Dingboche.' },
  { n: 'Dingboche', m: 4410, t: 'A second acclimatization day, walking high above the village and sleeping low.' },
  { n: 'Lobuche', m: 4940, t: 'Past Thukla and up to the stone memorials for climbers who died on Everest and its neighbours. Everyone goes quiet there. Then on to Lobuche.' },
  { n: 'Everest Base Camp', m: 5364, t: 'Past Gorak Shep, the last lodges, and out over the rubble of the Khumbu Glacier to Base Camp.' }
];
// Summit-day route. hours = average climbing time up and down for a fit, acclimatized client on 3 to 4 litres a minute.
TT.UP = [
  { a: 'c4', b: 'bal', h: 4.0, dn: 1.3, risk: 1.0, n: 'the Triangular Face' },
  { a: 'bal', b: 'ss', h: 2.9, dn: 1.3, risk: 1.0, n: 'the Southeast Ridge' },
  { a: 'ss', b: 'ct', h: .3, dn: .3, risk: 2.6, n: 'the Cornice Traverse' },
  { a: 'ct', b: 'hs', h: .4, dn: .3, risk: 2.6, n: 'the Hillary Step' },
  { a: 'hs', b: 'top', h: .5, dn: .35, risk: 1.2, n: 'the summit slope' }
];
TT.UPH = TT.UP.reduce((s, x) => s + x.h, 0);
TT.where = pos => { // pos is in up-hours from the South Col
  if (pos <= 0.02) return { m: 7986, n: 'the South Col', seg: 0, at: 'c4' };
  let t = 0; for (let i = 0; i < TT.UP.length; i++) { const s = TT.UP[i]; if (pos < t + s.h - .02) {
      const f = (pos - t) / s.h, A = TT.PLACES[s.a], B = TT.PLACES[s.b]; if (f < .03 && i) return { m: A.m, n: A.n, seg: i, at: s.a };
      return { m: A.m + (B.m - A.m) * f, n: s.n, seg: i, f }; } t += s.h; }
  return { m: 8848.86, n: 'the summit', seg: 4, at: 'top' };
};

// ---------- Weather. A whole season is drawn at once from May climatology, then hidden behind imperfect forecasts.
const jetMean = d => { const k = [[-5, 78], [14, 66], [30, 52], [39, 45], [49, 37], [60, 29], [70, 24]]; for (let i = 1; i < k.length; i++) if (d <= k[i][0]) { const [a, x] = k[i - 1], [b, y] = k[i]; return x + (y - x) * (d - a) / (b - a); } return 24; };
TT.genWeather = () => {
  const W = [], N = 68, poor = R.p(.15); let ar = 0;
  const early = [R.i(35, 40), R.i(2, 4)], main = [R.i(43, 50), poor ? R.i(2, 4) : R.i(3, 8)];
  const late = [main[0] + main[1] + R.i(1, 3), R.p(.65) ? R.i(2, 4) : 0];
  const cyc = R.p(.15) ? R.i(47, 56) : -9;
  const inW = (d, w) => d >= w[0] && d < w[0] + w[1];
  for (let d = 0; d < N; d++) {
    ar = .68 * ar + R.n(0, 9.5);
    let w = Math.max(14, jetMean(d) + ar);
    if (inW(d, early)) w = Math.min(w, R.f(15, 25));
    if (inW(d, main)) w = Math.min(w, poor ? R.f(21, 31) : R.f(9, 23));
    if (inW(d, late)) w = Math.min(w, R.f(12, 26));
    let snow = R.p(d > 57 ? .55 : .24) ? Math.max(.5, R.n(d > 57 ? 6 : 3, 2.4)) : 0; // inches
    if (d >= cyc && d < cyc + 3) { snow = R.f(8, 18); w = Math.max(w, R.f(35, 55)); }
    W.push({ w, snow, t: -31.5 + 6.5 * Math.min(1, d / 48) + (d > 48 ? (d - 48) * .12 : 0) + R.n(0, 1.7),
      pm: R.p(d > 25 ? .16 : .08) ? R.i(12, 16) : 0, e: R.n(), e2: R.n(), squall: R.p(.035) ? R.f(4, 14) : -1 });
  }
  return { W, cyc, poor };
};
const hf = h => h < 7 ? .82 : h < 9 ? .92 : h < 11 ? 1.05 : h < 17 ? 1.28 : h < 20 ? 1.08 : .88;
TT.LV = { top: 1, c4: .74, c3: .48, c2: .25, c1: .2, bc: .12 };
TT.wxAt = (d, h, m = 8849) => { // conditions at an hour and elevation
  const dd = d + Math.floor(h / 24), H = ((h % 24) + 24) % 24, W = TT.S.wx.W, a = W[Math.min(dd, W.length - 1)], b = W[Math.min(dd + 1, W.length - 1)];
  const mix = H > 18 ? (H - 18) / 12 : H < 6 ? .5 + H / 12 : 1; // evenings slide toward tomorrow
  const base = H > 18 ? a.w * (1 - mix) + b.w * mix : H < 6 ? (W[Math.max(0, dd - 1)].w * (1 - mix) + a.w * mix) : a.w;
  let w = base * hf(H), snow = a.snow > 5 || (a.snow > 0 && H > 11), storm = 0;
  if (a.pm && H >= a.pm && H < a.pm + 5) { w += 12; snow = true; storm = 1; }
  if (a.squall >= 0 && H >= a.squall && H < a.squall + 4) { w += 24; snow = true; storm = 2; }
  const k = m >= 8800 ? 1 : m >= 7986 ? .74 + .26 * (m - 7986) / 863 : m >= 7162 ? .48 + .26 * (m - 7162) / 824 : m >= 6400 ? .25 + .23 * (m - 6400) / 762 : .12 + .13 * Math.max(0, m - 5364) / 1036;
  const t = a.t + (8849 - m) * .0075 + (H >= 9 && H < 17 ? 2.2 : H < 6 || H > 21 ? -2 : 0);
  w *= k; return { w, gust: w * 1.35, t, snow, storm, wc: TT.windchill(t, w), fft: TT.frost(t, w), dark: H < 5 || H >= 19 };
};
TT.windchill = (c, mph) => { const v = mph * 1.609; return v < 5 ? c : 13.12 + .6215 * c - 11.37 * v ** .16 + .3965 * c * v ** .16; };
TT.frost = (c, mph) => { const v = Math.max(8, mph * 1.609); return c > -10 ? 99 : clamp(((-24.5 * (.667 * v + 4.8)) + 2111) * (-4.8 - c) ** -1.668, 1, 99); };
// Forecast for day d as seen on day now. Errors shrink as the day gets close, with skill, and with a better service.
TT.forecast = (d, now) => {
  const S = TT.S, x = S.wx.W[Math.min(d, 67)], lead = Math.max(0, d - now), svc = { none: 1.45, standard: 1, premium: .68 }[S.inv.fc] || 1.2;
  const sk = 1.25 - S.me.sk.weather / 160, sd = (1.5 + 2.7 * lead) * svc * sk;
  const clim = jetMean(d), k = clamp(1 - lead * .055, .55, 1);
  const w = Math.max(6, x.w * k + clim * (1 - k) + x.e * sd * .8 + x.e2 * sd * .35);
  const conf = sd < 5 ? 'high' : sd < 11 ? 'fair' : 'low';
  const sn = x.snow + x.e2 * sd * .12;
  const pmSeen = x.pm && lead < 3 && (S.me.sk.weather + (S.inv.fc === 'premium' ? 25 : 0) + x.e * 18) > 45;
  return { d, w, lo: Math.max(5, w - sd), hi: w + sd, sd, conf, snow: sn > 6 ? 'heavy snow' : sn > 1.2 ? 'some snow' : 'mostly dry', pm: pmSeen, t: x.t + x.e2 * lead * .3 };
};
TT.fcLine = f => {
  const S = TT.S, sk = S.me.sk.weather; let s = `Summit winds about ${Math.round(f.w)} miles per hour, ${f.snow}`;
  if (sk >= 30) s += `. Likely range ${Math.round(f.lo)} to ${Math.round(f.hi)}`;
  if (sk >= 45) s += `, ${f.conf} confidence`;
  if (f.pm) s += '. Afternoon storms look likely';
  return s + '.';
};
}
