// Summit day, hour by hour, from the South Col to the top and back.
{
const R = TT.R, clamp = TT.clamp, H = () => TT.UPH;
const FL = { 0: .5, 2: .9, 3: 1, 4: 1.08, 6: 1.16 };
TT.BOT = 1200; // litres in a full 4-litre cylinder at 300 bar
const P = c => TT.S.P[c.id];
const hours = c => c.flow ? c.o2 / (c.flow * 60) : 99;
TT.o2h = hours;
TT.launch = (t, hour, turn, flow) => {
  const S = TT.S, k = S.stock, ps = TT.tripPeople(t), cl = ps.filter(p => p.k === 'client' && p.kind !== 'camp2'), you = ps.find(p => p.k === 'you'), sh = ps.filter(p => p.k === 'staff');
  const want = cl.reduce((s, p) => s + TT.LEVELS[p.lv].o2 - 3, 0) + (sh.length + (you ? 1 : 0)) * 2, night = cl.length; const avail = Math.max(0, k.o2c4 - night), q = want ? Math.min(1, avail / want) : 1;
  const a = []; const mk = (p, o2, x) => ({ id: p.id, k: p.k, pos: 0, dir: 1, st: 'up', o2: Math.round(o2 * q * TT.BOT), flow, en: clamp(100 - p.fat * .72), cold: 0, vit: 100, hace: p.cond === 'hace' || p.cond === 'hape' ? 30 : p.cond === 'ams' ? 15 : 0, sp: 1, ...x });
  cl.forEach(p => a.push(mk(p, TT.LEVELS[p.lv].o2 - 3)));
  const cs = a.slice().sort((x, y) => P(x).fit + P(x).tech - P(y).fit - P(y).tech); // weakest get help first
  const pair = t.pair || {}; const free = sh.slice().sort((x, y) => y.climb - x.climb);
  for (const c of cs) { let s = pair[c.id] && free.find(x => x.id === pair[c.id]); if (!s) s = free.find(x => !Object.values(pair).includes(x.id)) || free[0]; if (s) { free.splice(free.indexOf(s), 1); a.push(mk(s, 2, { w: c.id, flow: 2 })); } }
  if (you) { const c = cs[0]; a.push(mk(you, 2, { w: c ? c.id : null, flow: 2 })); }
  const extra = free.slice(); S.push = { t: t.id, d: S.day, h: hour, dep: hour, turn, a, sb: [], cr: TT.crowd(S.day + 1), rep: [], storm: !!TT.wxAt(S.day, hour, 8600).storm, asked: {}, short: q < .98, n: 0 };
  extra.forEach(s => { if (S.push.a.filter(x => x.w && x.k === 'staff').length < cl.reduce((n, p) => n + TT.LEVELS[p.lv].ratio, 0) && cs.length) { const c = cs.find(c => TT.LEVELS[P(c).lv].ratio > S.push.a.filter(x => x.w === c.id && x.k === 'staff').length); if (c) { S.push.a.push(mk(s, 2, { w: c.id, flow: 2 })); return; } } S.push.sb.push(s.id); });
  k.o2c4 -= Math.min(k.o2c4, Math.round(want * q)); S.used = (S.used || 0) + Math.round(want * q);
  const f = TT.forecast(S.day + 1, S.day); S.push.fc = f.w;
  S.push.f0 = f.w; S.push.a.forEach(c => { const p = P(c); TT.note(p, `left the South Col at ${TT.clock(hour)}`); if (p.k !== 'client') return; if (p.acc < 5650) TT.flag(p, 'acc'); if (f.w > 33) TT.flag(p, 'wind'); if (q < .9) TT.flag(p, 'o2'); if (p.cond && p.seen) TT.flag(p, 'sick'); if (p.fit < 38 || p.tech < 28) TT.flag(p, 'unfit'); if (turn > 37) TT.flag(p, 'late'); if (!S.push.a.some(x => x.w === c.id)) TT.flag(p, 'alone'); if (p.fat > 62) TT.flag(p, 'tired'); });
  say(`${TT.clock(hour)}. Headlamps on. ${TT.list(cl.map(p => p.first))} leave${cl.length === 1 ? 's' : ''} the tents at the South Col and start${cl.length === 1 ? 's' : ''} up the Triangular Face.`);
  if (S.push.cr > 110) say('A long line of lights is already moving above them.');
};
const say = t => TT.S.push.rep.push(t);
TT.solo = () => TT.S.push && TT.S.push.a.find(c => c.k === 'you' && c.solo && TT.active(c));
TT.climbers = () => TT.S.push.a.filter(c => c.k === 'client');
const partners = c => TT.S.push.a.filter(x => (x.w === c.id || c.tie && x.w === c.tie) && x.st !== 'dead' && x.st !== 'left');
TT.partners = partners;
TT.active = c => c.st !== 'dead' && c.st !== 'col' && c.st !== 'left';
const speed = (c, w, queue) => { const p = P(c), def = clamp((5880 - p.acc) / 700, 0, 1.2); let v = .62 + .45 * p.fit / 100 + .18 * p.tech / 100;
  v *= c.o2 > 0 ? FL[c.flow] : .52; v *= c.en < 15 ? .55 : c.en < 30 ? .8 : 1; v *= 1 - .22 * def; if (w.w > 28) v *= Math.max(.45, 1 - (w.w - 28) / 85); if (w.snow) v *= .88; if (c.hurt) v *= .45; if (c.hace > 45) v *= .7; if (p.hid && p.hid[0] === 'asthma') v *= .93; return Math.max(.12, v * (1 - queue)); };
TT.speedOf = speed;
TT.depF = d => d < 20.5 ? .35 : d < 22 ? .85 : d < 23.5 ? 1 : .8;
const adv = (pos, t, dir, v) => { // walk t hours at speed v along the ridge
  let g = 0; while (t > 1e-4 && g++ < 30) { let a = 0, i = 0; for (; i < 5; i++) { const s = TT.UP[i]; if (dir > 0 ? pos < a + s.h - 1e-6 : pos <= a + s.h + 1e-6) break; a += s.h; } if (i > 4) break; const s = TT.UP[i], rate = dir > 0 ? v : v * s.h / s.dn, left = dir > 0 ? a + s.h - pos : pos - a; if (left < 1e-6 && dir < 0) { if (i === 0) return 0; pos -= 1e-5; continue; } const need = left / rate; if (need > t) return pos + dir * rate * t; t -= need; pos += dir * left; if (pos <= 0) return 0; if (dir > 0 && pos >= H() - 1e-6) return H(); } return pos; };
TT.eta = (c, dir = 1) => { const S = TT.S, w = TT.wxAt(S.push.d, S.push.h, 8500), v = speed(c, w, dir > 0 ? .12 : .04); let t = 0, a = 0; for (const s of TT.UP) { const lo = a, hi = a + s.h; a = hi; if (dir > 0) t += Math.max(0, hi - Math.max(lo, c.pos)) / v; else t += Math.max(0, Math.min(hi, c.pos) - lo) / s.h * s.dn / v; } return t; };
TT.downFrom = c => TT.eta(c, -1);
const tired = c => c.en < 13 ? 'close to collapse' : c.en < 24 ? 'very weak' : c.en < 40 ? 'tiring' : c.en < 60 ? 'steady' : 'strong';
TT.cline = c => { const p = P(c), w = TT.where(c.pos); if (c.st === 'dead') return `${p.first} has died.`; if (c.st === 'col') return `${c.k === 'you' ? 'You are' : p.first + ' is'} back at ${TT.base()}${c.top ? ', after reaching the summit' : ''}.`;
  const o = hours(c), pr = partners(c).map(x => P(x).first); let s = `${c.k === 'you' ? 'You' : p.first}: ${w.at === 'top' ? 'on the summit' : (w.at ? 'at ' : 'on ') + w.n}, ${TT.ft(w.m)}, ${c.st === 'stuck' ? 'not moving' : c.st === 'wait' ? 'waiting' : c.dir > 0 ? 'climbing' : 'coming down'}, ${tired(c)}`;
  if (c.st !== 'stuck') s += c.pr > .3 ? ', stuck in a queue' : ''; if (c.hace > 40) s += ', confused'; if (c.cold > 20) s += ', hands and feet numb'; if (c.hurt) s += ', injured';
  s += c.o2 <= 0 ? '. Out of oxygen' : `. Oxygen for about ${o < 1.5 ? 'an hour' : Math.round(o) + ' hours'}`; s += pr.length ? `. With ${TT.list(pr)}.` : '. Alone.'; return s; };
TT.pushWx = () => { const S = TT.S, U = S.push, lead = TT.climbers().concat(TT.solo() || []).filter(TT.active).sort((a, b) => b.pos - a.pos)[0]; const m = lead ? TT.where(lead.pos).m : 7986, w = TT.wxAt(U.d, U.h, m); return `${TT.cap(TT.f(w.t) < 0 ? 'minus ' + -TT.f(w.t) : '' + TT.f(w.t))} degrees Fahrenheit, wind ${Math.round(w.w)} miles per hour, gusts to ${Math.round(w.gust)}. Wind chill minus ${Math.abs(TT.f(w.wc))}. Bare skin freezes in about ${w.fft < 1.5 ? 'a minute' : Math.round(w.fft) + ' minutes'}. ${w.storm ? 'Storm.' : w.snow ? 'Snowing.' : w.dark ? 'Clear and dark.' : 'Clear.'}`; };

const obey = (c, bonus = 0) => { const S = TT.S, p = P(c); let x = .62 + S.me.sk.lead / 260 + p.trust / 330 + (p.expect ? .16 : 0) - p.fever / 175 - (c.pos > H() - 1.4 ? .18 : 0) + (c.en < 30 ? .12 : 0) + bonus + (S.push.nt && c.k === 'client' ? TT.ntObey(c) : 0); if (S.push.a.some(a => a.k === 'you' && a.w === c.id && a.st !== 'dead')) x += .18; if (partners(c).some(a => P(a).role === 'guide')) x += .1; return R.p(clamp(x, .12, .985)); };
TT.turnBack = (c, force) => { const p = P(c); if (c.dir < 0) return 'Already on the way down.';
  if (c.k === 'you') { c.dir = -1; c.st = 'down'; TT.note(p, `turned round alone at ${TT.where(c.pos).n}`); TT.xp('mountain', 1); return 'You stop. You look up for a moment longer than you meant to. Then you turn round and start down.'; } if (force || obey(c)) { c.dir = -1; c.st = 'down'; partners(c).forEach(x => { x.dir = -1; x.st = 'down'; }); TT.note(p, `turned round at ${TT.where(c.pos).n}`); { const U = TT.S.push, me = partners(c).find(x => x.k === 'you'); if (me && !me.top && !U.offered && !U.storm && c.pos > 1 && me.en > 20 && partners(c).some(x => x.k === 'staff')) { U.offered = 1; TT.ask('alone', { c: c.id }); } } TT.xp('lead', 1); TT.S.res.turned++; const t = TT.fill(R.pick(['A long pause on the radio. Then {n}: "Copy. Coming down."', '{n} doesn\'t answer. Then you hear {his} partner: "We are turning. {He} is all right."', '"Understood," says {n}, and you can hear what it costs {him}.']), p); say(`${p.first} turns round at ${TT.where(c.pos).n}, ${TT.ft(TT.where(c.pos).m)}.`); return t; } TT.S.q.unshift({ id: 'refuse', d: { c: c.id } }); return TT.fill('{n} refuses.', p); };
const find = id => TT.S.push.a.find(c => c.id === id);
TT.findC = find;
TT.setFlow = (c, f) => { c.flow = f; };

const oneDie = (c, cause) => { const S = TT.S, p = P(c); c.st = 'dead'; const w = TT.where(c.pos); TT.die(p, cause, { m: w.m, place: w.at === 'top' ? 'the slope just below the summit' : w.n, h: S.push.h, top: c.top, with: partners(c).map(x => P(x).first) }); const mate = c.tie && find(c.tie); partners(c).forEach(x => { x.w = mate && TT.active(mate) ? mate.id : null; x.dir = -1; x.st = 'down'; x.en -= 8; }); if (mate) mate.tie = null; c.tie = null; };
const wake = c => { c.st = 'down'; c.dir = -1; c.en = Math.max(c.en, 15); say(TT.fill('{n} is on {his} feet again, moving down one step at a time.', P(c))); };
TT.tick = () => {
  const S = TT.S, U = S.push; if (!U || S.q.length) return; U.rep = []; U.h++; U.n++; if (U.nt) TT.ntHour(); const depF = TT.depF(U.dep), qf = clamp(U.cr / 270, 0, 1.3) * depF;
  const stormNow = TT.wxAt(U.d, U.h, 8600).storm;
  if (stormNow && !U.storm) { U.storm = true; say(stormNow === 2 ? 'Without warning the wind rises to a roar and the cloud closes in. Nothing in the forecast showed this.' : 'Cloud boils up from the valleys and it begins to snow hard. The afternoon storm has arrived.'); U.a.forEach(c => { if (TT.active(c)) TT.note(P(c), stormNow === 2 ? 'was caught by a storm no forecast had shown' : 'was high on the mountain when an afternoon storm arrived'); }); if (TT.climbers().concat(TT.solo() || []).some(c => TT.active(c) && c.dir > 0)) TT.ask('storm', {}); }
  if (!stormNow) U.storm = false;
  for (const c of U.a) {
    if (!TT.active(c)) continue; const p = P(c), w0 = TT.where(c.pos), W = TT.wxAt(U.d, U.h, w0.m), cl = c.k === 'client', high = w0.m > 7990;
    if (!cl && c.w) { const m = find(c.w); if (m && TT.active(m)) { c.en -= 2.1 * (1.4 - p.fit / 100) + (m.st === 'stuck' ? 3 : 0); c.o2 = Math.max(0, c.o2 - c.flow * 60); c.cold += Math.max(0, -W.wc - 44) / 14; c.pos = m.pos; c.dir = m.dir; if (c.o2 <= 0) c.vit -= 2; hazard(c, p, w0, W, .2); if (c.st !== 'dead' && c.vit < 25) { c.w = null; c.dir = -1; c.st = 'down'; say(`${p.first} has to go down.`); } continue; } if (m && m.st === 'col') { c.st = 'col'; c.pos = 0; continue; } c.w = null; }
    // movement
    let q = 0; if (c.dir > 0 && c.st === 'up') { q = qf * [.28, .22, .3, .62, .2][w0.seg] * R.f(.6, 1.3); } else if (c.dir < 0 && w0.seg >= 2) q = qf * .3; c.pr = q;
    const solo = !cl && c.solo, sk = S.me.sk.mountain; let lost = 1;
    if (solo && c.st !== 'stuck' && R.p(Math.max(0, 60 - sk) / 60 * (W.dark || W.snow ? .17 : .1))) { lost = .4; c.en -= 3; c.cold += 2; say(R.pick(['You follow a line of old rope for twenty minutes before you realize it isn\'t the one you want. You go back.', 'You can\'t find the next anchor. You stand still, breathe, and look for it slowly, and time goes by.', 'Your goggles ice over and you clip into something you\'re not sure of. It takes a long while to put right.'])); TT.note(p, 'lost time finding the route alone'); }
    let v = speed(c, W, clamp(q, 0, .85)) * lost * (U.nt ? TT.ntPace(c) : 1); const was = c.pos; if (U.nt && c.tie) { const m = find(c.tie); if (m && TT.active(m) && m.dir === c.dir && m.st !== 'stuck') v = Math.min(v, speed(m, W, clamp(q, 0, .85)) * TT.ntPace(m)); }
    if (c.st === 'up' || c.st === 'down') { c.pos = adv(c.pos, U.nt ? TT.ntTime(c) : c.top === U.h - 1 ? .6 : 1, c.dir, v); if (U.nt && cl) TT.ntGate(c, was, v); }
    if (c.st === 'stuck') stuck(c, p);
    if (c.st === 'dead') continue;
    partners(c).forEach(x => x.pos = c.pos);
    // oxygen, energy, cold
    const idle = c.st === 'stuck' || q > .35; c.o2 = Math.max(0, c.o2 - c.flow * 60 * (c.st === 'stuck' ? .6 : 1) * (U.nt && cl ? TT.ntUse(c) : 1)); if (R.p(.0015)) { c.o2 *= .4; say(TT.fill('One of {n}\'s bottles turns out to be half empty.', p)); }
    c.en -= (c.dir > 0 ? 4.5 : 3) * (1.45 - p.fit / 100) * (c.o2 > 0 ? (c.flow > 3 ? .92 : c.flow < 3 ? 1.08 : 1) : 1.7) * (W.w > 32 ? 1.25 : 1) * (idle ? .7 : 1); c.en = Math.max(0, c.en);
    c.cold += Math.max(0, -W.wc - 33) / 7.5 * (idle ? 1.7 : 1) * (c.o2 > 0 ? 1 : 1.5) * (c.en < 25 ? 1.35 : 1) * (p.hid && p.hid[0] === 'frost' ? 1.5 : 1) * (cl || c.solo ? 1 : .6);
    if (high) { const def = clamp((5880 - p.acc) / 700, 0, 1.3); if (c.hace > 0) { c.hace += (c.dir < 0 ? 3 : 9) * (c.o2 > 0 ? .8 : 1.8); if (c.hace > 40 && !c.toldH) { c.toldH = true; say(TT.fill('{n} is slurring {his} words and can\'t find {his} own zip. ' + (partners(c)[0] ? P(partners(c)[0]).first + ' thinks it is the brain swelling, HACE.' : 'It sounds like HACE.'), p)); TT.note(p, 'showed clear signs of HACE'); if (c.dir > 0 && c.k === 'client') TT.ask('hace', { c: c.id }); else if (c.dir > 0 && c.solo) { say(TT.turnBack(c)); } } } else if (R.p((.0016 + def * .016) * (c.o2 > 0 ? 1 : 5) / p.adapt)) c.hace = 12; }
    if (c.o2 <= 0 && !c.out && c.pos > .05) { c.out = true; say(`${p.first} is out of oxygen at ${TT.ft(TT.where(c.pos).m)}.`); TT.note(p, `ran out of oxygen at ${TT.ft(TT.where(c.pos).m)}`); if (cl && c.pos > 0) TT.ask('o2out', { c: c.id }); } if (c.o2 > 0) c.out = false;
    if (c.o2 <= 0 && high) c.vit -= cl ? 7 / p.adapt : c.solo ? 5 : 2.5; if (c.cold > 32) c.vit -= (c.cold - 28) * .6; if (c.hace > 65) c.vit -= 6; if (c.cold > 20 && !c.toldC) { c.toldC = true; say(TT.fill('{n} can\'t feel {his} fingers.', p)); TT.note(p, 'lost feeling in fingers and toes'); }
    if (c.vit <= 0) { oneDie(c, c.hace > 65 ? 'hace2' : c.cold > 30 ? 'exposure' : 'exhaust'); continue; }
    if (TT.lhHour(c) === 'dead') { say(`Stones come down the couloir without a sound. A voice on the radio says ${p.first}'s name, twice.`); oneDie(c, 'lhrock'); continue; }
    hazard(c, p, w0, W, cl ? 1 : solo ? (partners(c).length ? .7 : 1.5) + Math.max(0, 60 - sk) / 13 : .3); if (c.st === 'dead') continue;
    if ((cl || solo) && c.st !== 'stuck' && c.pos > 0 && (c.en < 10 && R.p(.3) || c.hace > 72 && R.p(.35) || R.p(.0007 * (p.hid && p.hid[0] === 'heart' ? 9 : 1)))) { c.st = 'stuck'; partners(c).forEach(x => x.st = 'down'); say(TT.fill(`{n} sits down in the snow at ${TT.ft(TT.where(c.pos).m)} and does not get up.`, p)); TT.note(p, `collapsed at ${TT.ft(TT.where(c.pos).m)}`); TT.ask(solo ? 'mestuck' : c.tie ? 'pair2' : 'stuck', { c: c.id }); continue; }
    // milestones
    const seg0 = w0.seg, w1 = TT.where(c.pos), pass = x => was < x && c.pos >= x && c.dir > 0; let acc = 0;
    if (cl && c.dir > 0) for (const s of TT.UP) { acc += s.h; if (pass(acc) && s.b !== 'top') { if (s.b === 'bal') { say(`${p.first} reaches the Balcony, ${TT.ft(8382)}, and changes to a fresh bottle.`); TT.note(p, `reached the Balcony at ${TT.clock(U.h)}`); } else if (s.b === 'ss') { say(`${p.first} is on the South Summit, ${TT.ft(8690)}. The true summit is in sight.`); TT.note(p, `reached the South Summit at ${TT.clock(U.h)}`); } } }
    if (c.dir > 0 && c.pos >= H() - 1e-6 && !c.top) { c.top = U.h; c.dir = -1; c.st = 'down'; partners(c).forEach(x => { x.top = U.h; x.dir = -1; }); if (U.mt === 'lhotse') TT.lhTop(c); else if (solo) { S.me.summits++; S.stood = true; S.res.summits++; S.tot.summits++; p.summits = (p.summits || 0) + 1; TT.note(p, `reached the summit alone at ${TT.clock(U.h)}`); TT.xp('mountain', 4); mine(null); } else { summit(c, p); if (U.nt) TT.ntTop(c); } }
    if (c.dir < 0 && c.pos <= 1e-6) { c.st = 'col'; c.pos = 0; partners(c).forEach(x => { x.st = 'col'; x.pos = 0; x.w2 = c.id; }); if (cl) { say(`${p.first} is back at ${TT.base()}, at ${TT.clock(U.h)}.`); TT.note(p, `got back to ${TT.base()} at ${TT.clock(U.h)}`); } else if (solo) { say(`You unclip from the last rope and walk into camp at ${TT.base()}. It's ${TT.clock(U.h)}. Someone puts a cup in your hands.`); TT.note(p, 'got back to ' + TT.base()); } }
  }
  if (U.nt) TT.ntChecks(); else checks(); if (!TT.S.q.length && !U.a.some(TT.active)) U.over = true;
};
const summit = (c, p) => { const S = TT.S, ws = partners(c); p.summits++; S.res.cs++; S.res.summits += 1 + ws.length; S.tot.cs++; S.tot.summits += 1 + ws.length; ws.forEach(x => { P(x).summits++; TT.note(P(x), 'reached the summit'); if (x.k === 'you') { S.me.summits++; S.stood = true; } else S.res.ss++; }); TT.note(p, `reached the summit at ${TT.clock(S.push.h)}`);
  say(TT.fill(`${TT.clock(S.push.h)}. {n} is standing on the summit of Everest` + (ws.length ? ` with ${TT.list(ws.map(x => x.k === 'you' ? 'you' : P(x).first))}` : '') + `, ${TT.ft(8848.86)} up. `, p) + TT.fill({ brother: 'The brass key stays in {his} pocket after all. "He\'d want it back," {he} says.', seven: '{He} doesn\'t take a photograph. {He} just looks.', illness: 'Over the radio you hear {him} laughing, and then not laughing.', split: '"Tell them I\'m coming home," {he} says.', charity: '{He} holds up a drawing by thirty children until the wind takes one corner of it.', saver: '"Twenty-two years," says {n}. "Four minutes. Fair trade."', famous: 'The camera battery has died. {n} says {he} has never been so happy about anything.', again: '"It\'s smaller than I thought," {n} says, and {his} voice goes.', child: '{He} puts one glove on the snow and says a name.', first: '{n} sings something. You don\'t know the words, but you know the tune.' }[p.mot] || TT.MOTIVES[p.mot].top || '', p)); if (ws.some(x => x.k === 'you')) mine(c); };
TT.withWho = t => t.w.length ? 'with ' + TT.list(t.w) : 'alone';
// Your own summit: its own message, a line in the season log, and a permanent record
const mine = c => { const S = TT.S, U = S.push, n = S.me.summits, d = U.d + Math.floor(U.h / 24), cl = c ? P(c).first : '', th = n === 1 ? 'first' : n % 10 === 1 && n % 100 !== 11 ? n + 'st' : n % 10 === 2 && n % 100 !== 12 ? n + 'nd' : n % 10 === 3 && n % 100 !== 13 ? n + 'rd' : n + 'th';
  (S.me.tops = S.me.tops || []).push({ y: S.year, d, h: U.h, w: c ? TT.partners(c).filter(x => x.k !== 'you').map(x => P(x).first).concat(cl) : [] });
  const k = S.me.tops.length; const feel = !c ? (n === 1 ? 'You take the last step, and there are no more to take. For years this was a line on a map and a number on an invoice. ' : '') + R.pick(['There is nobody to take a photograph and nobody to tell. You say it out loud anyway, to the wind.', 'It\'s very quiet up here with no one to look after. You think about the client you sent down, and hope they\'re drinking something hot.']) : n === 1 ? `You take the last step, and there are no more to take. For years this was a line on a map and a number on an invoice. ${cl} is laughing, or crying, it's hard to tell through the mask, and so are you.` : k === 1 && !S.heir && n - 1 === { guide: 5, sherpa: 7 }[S.bg] ? `You've stood here before, on other people's expeditions. This time the name on the tents is yours. ${cl} grabs your sleeve and doesn't let go, and you find you don't want them to.` : TT.wxAt(U.d, U.h).dark ? R.pick([`It's still dark. There are more stars than you ever remember from below, and a thin line of light starting in the east. You and ${cl} stand very close together and don't say anything.`, `Your headlamp finds the prayer flags first, then ${cl}'s face. There's no view yet, only the wind, and the feeling of there being nothing higher to climb.`]) : R.pick([`It never gets ordinary. All around you the peaks stand up out of the haze, and ${cl} keeps turning in a slow circle, trying to see every one of them.`, `You check ${cl}'s oxygen, then your own, then the time. Only after that do you look up. Lhotse, Makalu, Cho Oyu, all of them below you.`, `You think of everyone who should be here and isn't. Then you turn ${cl} round by the shoulders to face the view.`]);
  say(`You are standing on the summit of Everest, ${TT.ft(8848.86)} up. It's your ${th} time. ${feel} You check your watch. The way down is still to come.`); TT.log(`You reached the summit of Everest ${TT.withWho(S.me.tops[k - 1])}, your ${th} time.`); };
const hazard = (c, p, w0, W, k) => { if (c.pos <= 0 || c.st === 'dead') return; const s = TT.UP[w0.seg]; let q = (c.dir > 0 ? .00028 : .0009) * s.risk * (1.6 - p.tech / 100) * (1 + Math.max(0, 50 - c.en) / 45) * (W.w > 35 ? 1.8 : 1) * (c.o2 <= 0 ? 2.4 : 1) * (W.dark ? 1.15 : 1) * k * (TT.S.push.nt && c.dir < 0 ? TT.S.push.nt.hz : 1); if (c.st === 'stuck') q *= .2;
  if (R.p(q)) { if (R.p(.66)) { say(`A voice on the radio: "${p.first} has fallen."`); oneDie(c, 'ridgefall'); } else { c.hurt = true; c.en -= 12; c.dir = -1; if (c.st !== 'stuck') c.st = 'down'; partners(c).forEach(x => { x.dir = -1; }); say(TT.fill('{n} slips and slides thirty feet before the rope holds. {He} is hurt, but {he} can stand.', p)); TT.note(p, `fell and was injured at ${TT.ft(w0.m)}`); } } };
const stuck = (c, p) => { const S = TT.S, k = S.me.sk.rescue + (TT.owns('store') ? 28 : 0), ps = partners(c); if (c.eta > 0) { c.eta -= 1; if (c.eta <= 0) { c.o2 += 2400; c.helpers = (c.sent || []).filter(i => S.P[i] && !S.P[i].dead).length; say(`The rescue party reaches ${p.first} with fresh oxygen.`); TT.note(p, 'was reached by a rescue party'); } }
  const n = ps.length + (c.helpers || 0); c.vit -= (c.o2 > 0 ? 3.5 : 8) + (n ? 0 : 5); if (c.vit <= 0) return oneDie(c, c.cold > 26 ? 'exposure' : c.hace > 60 ? 'hace2' : 'exhaust');
  if (n >= 2) { c.dir = -1; c.pos = adv(c.pos, 1, -1, .34 + k / 500); S.push.a.filter(x => x.w === c.id).forEach(x => x.en -= 2); if (R.p(.12)) say(`They are lowering ${p.first} rope-length by rope-length. ${TT.ft(TT.where(c.pos).m)} now.`); }
  if (n && R.p((.12 + k / 420 + (c.o2 > 0 ? .1 : -.05) + (c.dex ? .15 : 0)) * (c.vit > 40 ? 1 : .5))) { c.hace *= .5; wake(c); }
  // rescuers take real risks
  (c.sent || []).forEach(i => { const r = S.P[i]; if (r && !r.dead && c.helpers && R.p(.0018)) TT.die(r, 'rescue', { m: TT.where(c.pos).m, place: TT.where(c.pos).n, h: S.push.h, other: p.first }); }); };
const checks = () => { const S = TT.S, U = S.push; if (S.q.length) return;
  for (const c of TT.climbers()) { if (!TT.active(c) || c.dir < 0 || c.st === 'stuck') continue; const p = P(c), k = U.asked[c.id] = U.asked[c.id] || {}, up = TT.eta(c), dn = TT.downFrom({ ...c, pos: H() }) * 1.05, now = TT.downFrom(c) * 1.1, o = hours(c);
    if (U.h >= U.turn && (!k.turn || U.h >= k.turn + 1)) { k.turn = U.h; TT.ask('turn', { c: c.id }); continue; }
    if (!k.o2 && o < now + 1) { k.o2 = 1; TT.ask('o2low', { c: c.id, bad: 1 }); continue; }
    if (!k.plan && c.pos >= TT.UP[0].h && (o < up + dn || U.h + up > U.turn + .4)) { k.plan = 1; TT.ask('slow', { c: c.id }); continue; }
    if (!k.weak && c.en < 30 && c.pos < H() - .5) { k.weak = 1; TT.ask('weak', { c: c.id }); continue; }
    if (!k.reg && R.p(.011)) { k.reg = 1; TT.ask('reg', { c: c.id }); }
  }
  soloCheck();
  if (S.q.length) return;
  if (!U.str && U.n > 4 && U.cr > 40 && R.p(.022)) { const c = TT.climbers().find(c => TT.active(c) && c.pos > 2); if (c) { U.str = 1; TT.ask('stranger', { c: c.id }); } } };
const soloCheck = TT.soloCheck = () => { const S = TT.S, U = S.push, m = TT.solo(); if (m && m.dir > 0 && m.st === 'up' && !S.q.length) { const k = U.asked.you = U.asked.you || {}, o = hours(m), dn = TT.downFrom(m) * 1.1;
    if (U.h >= U.turn && (!k.turn || U.h >= k.turn + 1)) { k.turn = U.h; TT.ask('me', { r: 'turn' }); } else if (!k.o2 && o < dn + 1) { k.o2 = 1; TT.ask('me', { r: 'o2' }); } else if (!k.weak && m.en < 32) { k.weak = 1; TT.ask('me', { r: 'weak' }); } } };
TT.finishPush = () => { const S = TT.S, U = S.push, t = S.trips.find(x => x.id === U.t); const ids = U.a.map(c => c.id).concat(U.sb);
  for (const c of U.a) { const p = P(c); if (p.dead) continue; p.fat = clamp(96 - c.en * .55); if (c.cold > 20) { p.fb = c.cold; if (!p.cond) { p.cond = 'frost'; p.sev = clamp(c.cold * 2, 20, 90); p.seen = true; } TT.note(p, 'came down with frostbite'); } if (c.k === 'staff') TT.nip(p, clamp(.004 + c.cold * .003, 0, .08), U.f0 > 33 ? 'wind' : null); if (c.hace > 40) { p.cond = 'hace'; p.sev = 45; p.seen = true; } if (c.hurt && !p.cond) { p.cond = 'injury'; p.sev = 45; p.seen = true; } if (c.top && U.mt !== 'lhotse') { p.topY = S.year; p.done = true; p.evAbs = U.d * 24 + c.top; } p.trust = clamp(p.trust + (c.top ? 12 : 2)); p.acc = Math.max(p.acc, 6100); }
  TT.useO2(TT.climbers().filter(c => c.st !== 'dead').length); TT.xp('mountain', U.a.some(c => c.k === 'you') ? 6 : 2.5); TT.xp('weather', 1.5); TT.xp('rescue', .8);
  if (t) { if (U.mt !== 'lhotse') t.i++; t.done = true; t.order = 'hold'; } S.push = null; TT.dayCore(ids); };
}
