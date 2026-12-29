// Illness and injury: symptoms first, then an examination, then a choice of treatments from a limited medicine chest.
{
const R = TT.R, clamp = TT.clamp, F = TT.fill, S_ = () => TT.S, PR = TT.PR, PP = id => TT.S.P[id], money = TT.money, pl = TT.plural;
Object.assign(TT.CN, { ams: 'altitude sickness', hape: 'HAPE, fluid on the lungs', hace: 'HACE, swelling of the brain', gut: 'a stomach infection', cough: 'a high-altitude cough', frost: 'frostbite', virus: 'flu', chest: 'a chest infection', tooth: 'an infected tooth', snowb: 'snow blindness' });
const INJ = [['a sprained ankle', 1], ['a badly bruised shoulder', 1], ['a deep cut on the hand', 1], ['two cracked ribs', 2], ['a strained back', 1], ['a broken wrist', 3], ['a torn knee ligament', 3], ['a broken ankle', 3], ['a head injury', 4]];
const inj = p => { if (!p.sub) { const pool = INJ.filter(x => p.sev < 40 ? x[1] < 3 : p.sev < 60 ? x[1] < 4 : x[1] > 2); [p.sub, p.grade] = R.pick(pool); } return p.sub; };
const SURE = ['injury', 'frost', 'snowb', 'tooth'];
const known = p => p.dx || SURE.includes(p.cond);
TT.cname = p => p.cond === 'injury' ? inj(p) : known(p) ? TT.CN[p.cond] : p.guess ? 'what may be ' + TT.CN[p.guess] : 'symptoms nobody has explained yet';
TT.SEV = p => p.sev > 72 ? 'very serious' : p.sev > 50 ? 'serious' : p.sev > 28 ? 'moderate' : 'mild';
// ---- the medicine chest
const KIT = { basic: { abx: 2, dex: 1, nif: 0, dia: 2, pain: 4, bag: 0 }, full: { abx: 5, dex: 4, nif: 3, dia: 6, pain: 9, bag: 1 } };
TT.KITN = { abx: 'antibiotics', dex: 'dexamethasone, for brain swelling', nif: 'nifedipine, for fluid on the lungs', dia: 'acetazolamide, for altitude sickness', pain: 'strong painkillers' };
TT.kit = () => { const S = S_(); if (!S.kit) S.kit = { ...KIT[S.inv.med] }; return S.kit; };
const use = k => { const c = TT.kit(); if (!c[k]) return false; c[k]--; return true; };
TT.restock = () => { const S = S_(), c = TT.kit(); TT.pay(1100, 'Rescue and medical'); S.kitDue = S.day + 3; };
TT.rules = () => { const q = S_().pol; if (!q.sick) q.sick = 'auto'; if (!q.minor) q.minor = 'doctor'; return q; };
// ---- what it looks like. The first signs of different illnesses overlap on purpose.
const SIGNS = {
  ams: ['a pounding headache', 'no appetite', 'nausea', 'poor sleep'], hape: ['breathlessness, even sitting still', 'a wet cough', 'grey lips', 'a tight chest'], hace: ['a pounding headache', 'stumbling on flat ground', 'answers that don\'t quite make sense', 'vomiting'],
  gut: ['cramps', 'vomiting', 'no appetite', 'many trips to the toilet tent'], cough: ['a dry, hacking cough', 'sore ribs from coughing', 'a raw throat'], chest: ['a wet cough', 'a fever', 'breathlessness on the way to the mess tent', 'chills'], virus: ['a fever', 'aching all over', 'a pounding headache', 'a sore throat'] };
const LIKE = { ams: ['virus', 'hace', 'gut'], hape: ['chest', 'cough'], hace: ['ams', 'virus'], gut: ['ams'], cough: ['chest', 'hape'], chest: ['hape', 'cough', 'virus'], virus: ['ams', 'chest'] };
const sat = p => { const h = TT.ALT[p.at] || 5364, base = h < 5600 ? 83 : h < 6100 ? 79 : h < 6700 ? 74 : 66; return Math.round(clamp(base - (p.cond === 'hape' ? 8 + p.sev * .22 : p.cond === 'hace' ? 4 + p.sev * .08 : p.cond === 'chest' ? 3 + p.sev * .09 : p.cond === 'ams' ? 2 : 0) + ((p.n && p.n.fit) || 0), 40, 92)); };
const bad = c => c === 'hape' || c === 'hace';
// ---- how well each treatment works on the illness the person really has
const EFF = { rest: { ams: 9, gut: 6, cough: 5, virus: 10, chest: 3, injury: 6, snowb: 12 }, dia: { ams: 20, hace: 3 }, dex: { hace: 26, ams: 14 }, nif: { hape: 20 }, o2: { hape: 16, hace: 8, ams: 14, chest: 5 }, bag: { hape: 22, hace: 20, ams: 18 }, abx: { gut: 26, chest: 32, tooth: 24, injury: 4 }, fluid: { gut: 14, virus: 9, ams: 4 }, steam: { cough: 13, virus: 4, chest: 3 }, strap: { injury: 15 }, warm: { frost: 28 }, patch: { snowb: 45 }, pull: { tooth: 70 } };
const apply = (p, k) => { const v = (EFF[k] || {})[p.cond] || 0, sk = .8 + S_().me.sk.medicine / 170 + (p.at === 'bc' && TT.has('doctor') ? TT.eff('doctor') / 330 : 0); p.sev = clamp(p.sev - v * sk, 6); p.asked2 = S_().day; p.fu = S_().day + (bad(p.cond) || p.sev > 60 ? 1 : 3); TT.xp('medicine', 1.2); p.tx = k; TT.note(p, 'was treated for ' + TT.cname(p)); return v; };
const down = (p, quiet) => { const S = S_(), t = S.trips.find(t => t.id === p.trip), e = t && t.esc.map(PP).find(x => x && !x.dead && x.id !== p.id), many = t && t.esc.filter(i => !PP(i).dead).length > 1; TT.leaveTrip(p); p.haul = null; if (!TT.moveTo(p, 'bc')) return false; if (e && many) { TT.leaveTrip(e); TT.moveTo(e, 'bc'); } p.sev = Math.max(10, p.sev - (bad(p.cond) ? 22 : 9)); TT.xp('rescue', quiet ? .4 : 1.5); TT.note(p, 'was brought down to Base Camp ill'); return true; };
const fly = p => { const S = S_(), W = TT.wxAt(S.day, 8, TT.ALT[p.at] || 5364); return W.w < 28 && S.wx.W[S.day].snow < 4; };
const evacOpt = (p, l) => { const c = p.k === 'staff' ? 4500 : 2500, S = S_(); return { l: `${l} (${money(c)} after insurance)`, tag: 'evac', f: () => { if (p.k === 'client') TT.rep('success', -.7); if (p.k === 'staff') p.loy = clamp(p.loy + 7); if (p.cond === 'frost') p.fb = Math.max(0, p.fb - 25); TT.evac(p, 'was flown out ill'); return F('The helicopter lifts off, dips, and is gone down the valley. {n} is safe, and {his} season is over.', p); } }; };
const Q = (p, a, b) => F(a, p) + (b ? ' ' + F(b, p) : '');

PR.ill = d => { const S = S_(), p = PP(d.p); if (!p || p.dead || p.gone || !p.cond) return null; const c = p.cond, hi = p.at !== 'bc' && p.at !== 'lob', dr = !hi && TT.has('doctor'), kit = TT.kit(), o = [], him = F('{him}', p); p.asked2 = S.day; if (c === 'injury') inj(p);
  const where = hi ? 'at ' + TT.PLACES[p.at].n.replace('South Col', 'the South Col') : 'at Base Camp';
  // First look
  if (!known(p) && !p.guess) {
    const s = R.shuffle(SIGNS[c]).slice(0, p.sev > 45 ? 3 : 2); if (!p.sg) p.sg = s;
    const text = [`${p.first} is ${where} and isn't well. ${F('{He} has', p)} ${TT.list(p.sg)}. ${F('{His}', p)} blood oxygen reads ${sat(p)} percent${hi ? '' : ', when about 80 to 85 is usual here'}.`, S.day - (p.since || S.day) > 1 ? F('{He} admits it started {when} days ago.', p).replace('{when}', S.day - p.since) : '', p.k === 'staff' ? F('"It\'s nothing, boss," {he} says. {He} is looking at {his} boots.', p) : F('"I\'m sure it\'s just the altitude," {he} says.', p)].filter(Boolean);
    const exam = (acc, r) => { const right = R.p(acc); TT.xp('medicine', 1.5); if (right) { p.dx = true; p.guess = null; } else p.guess = R.pick(LIKE[c] || ['ams']); TT.S.q.unshift({ id: 'ill', d: { p: p.id } }); return r; };
    const acc = .42 + S.me.sk.medicine / 170 + (dr ? TT.eff('doctor') / 260 : 0) + p.sev / 500;
    o.push({ l: hi ? `Examine ${him} over the radio, step by step` : `Examine ${him} properly${S.time > 0 ? ', using an hour of your day' : ''}`, tag: 's', f: () => { if (!hi && S.time > 0) S.time--; return exam(clamp(acc - (hi ? .15 : 0), .2, .97), hi ? 'You talk the person beside ' + him + ' through it: the pulse, the breathing, a walk along a straight line.' : F('Lungs, eyes, temperature, a walk heel to toe along a straight rope. {He} answers every question, eventually.', p)); } });
    if (dr) o.push({ l: `Leave it to ${dr.first}`, tag: undefined, f: () => exam(clamp(.4 + TT.eff('doctor') / 170, .3, .95), `${dr.first} disappears into the medical tent with ${him} for half an hour.`) });
    if (hi) o.push({ l: `Don't wait to find out. Bring ${him} down now`, f: () => down(p) ? F('Whatever it was, it eases with every thousand feet.', p) : null }); else o.push({ l: 'Send ' + him + ' down to the villages to be safe, for four days', f: () => { p.low = 4; p.haul = null; if (p.trip) TT.leaveTrip(p); TT.pay(300, 'Rescue and medical'); return F('Thick air helps nearly everything. {n} goes slowly, with a porter and a flask.', p); } });
    o.push({ l: 'Give it a night', tag: 'r', f: () => { p.fu = S.day + 1; TT.flag(p, 'wait'); return F('You tell {him} to drink something and come back in the morning.', p); } });
    return { title: `${p.first} is unwell`, text, opts: o }; }
  // Treatment
  const g = known(p) ? c : p.guess, nm = TT.cname(p), sure = known(p); const text = [`${p.first}, ${where}, has ${nm}. It looks ${TT.SEV(p)}.` + (g !== 'injury' && !SURE.includes(g) ? ` Blood oxygen is ${sat(p)} percent.` : '') + (sure ? '' : ' You can\'t be certain.')];
  if (p.tx && S.day > (p.txd || 0)) text.push(p.sev < (p.sev0 || 99) - 6 ? F('{He} is better than when you last looked.', p) : p.sev > (p.sev0 || 0) + 4 ? F('{He} is worse than when you last looked.' + (sure ? '' : ' It may not be what you thought.'), p) : F('Nothing much has changed since you last looked.', p));
  p.sev0 = p.sev; p.txd = S.day;
  text.push(dr ? `${dr.first} says: "${{ ams: 'Nobody goes higher with this. That\'s the whole treatment. The rest is comfort.', hape: 'This is the one that kills strong people. Lower, tonight, whatever else we do.', hace: 'We have hours, not days. Down.', gut: 'Fluids first. And keep the spoons away from everyone else.', cough: 'It won\'t heal in this air. It\'ll crack a rib before it heals up here.', chest: 'It needs a proper course of antibiotics, and patience.', virus: 'It\'ll pass. My worry is who gets it next.', frost: 'Warm it once, properly, and never let it freeze again.', tooth: 'I can pull it. Nobody is going to enjoy that.', snowb: 'Two days in the dark, and new goggles.', injury: p.grade > 3 ? 'I don\'t play games with heads. I\'d want a scan.' : p.grade > 2 ? 'That\'s a hospital injury, not a strapping injury.' : 'Strap it, rest it, and look again.' }[g]}"` : hi ? 'Going down is the one medicine that always helps.' : 'You go through the chest, and then the book.');
  if (!fly(p) && (!hi || p.at !== 'c4')) text.push('No helicopter can fly in this weather. That may change tomorrow.');
  const T = (l, k, stock, r, extra) => { if (stock && !kit[stock]) return; o.push({ l: l + (stock ? `, ${kit[stock]} left` : ''), tag: extra && extra.tag, f: () => { if (stock) use(stock); const v = apply(p, k); if (extra && extra.f) extra.f(); if (!sure && !v && R.p(.6)) p.fu = S.day + 1; return F(r, p); } }); };
  const oxygen = (r, tag) => { const st = S.stock, k = hi ? (p.at === 'c4' ? 'o2c4' : 'o2c2') : 'o2b'; if (st[k] > 1) T('Put ' + him + ' on bottled oxygen, using 2 bottles', 'o2', null, r, { tag, f: () => { st[k] -= 2; } }); };
  if (hi) {
    o.push({ l: `Bring ${him} down to Base Camp`, tag: 's', f: () => down(p) ? F('It takes most of the day. By the bottom of the Icefall {n} looks a little more like {himself}.', p) : null });
    if ((p.at === 'c2' || p.at === 'c3') && fly(p)) o.push(evacOpt(p, `Call a helicopter to ${p.at === 'c2' ? 'Camp 2' : 'Camp 3, using a long line'}`));
    const hold = { f: () => { p.treat = true; if (g === 'ams' || bad(g) || !sure) TT.flag(p, 'treat'); } };
    if (g === 'hace' || g === 'ams') T('Inject dexamethasone and stay put tonight', 'dex', 'dex', 'It works fast, which is the danger of it. {He} feels well enough to argue.', hold); if (g === 'hape') T('Give nifedipine and stay put tonight', 'nif', 'nif', 'Someone sits up with {him} and counts every breath.', hold);
    if (['injury', 'cough', 'gut', 'snowb', 'frost', 'tooth'].includes(g)) T('Strong painkillers, and carry on', 'pain', 'pain', '{He} says it\'s much better. That\'s what painkillers are for.', { tag: 'r', f: () => { p.work = true; p.sev = clamp(p.sev + 5); TT.flag(p, 'sick'); } });
    oxygen('The mask goes on. {His} colour comes back.'); o.push({ l: 'Let ' + him + ' rest there and look again tomorrow', tag: g === 'injury' || bad(g) ? undefined : 'r', f: () => { p.fu = S.day + 1; hold.f(); return F('{He} is wrapped up and left to sleep, with someone checking on the hour.', p); } });
  } else {
    if (g === 'ams') { T('Rest, water, and nothing higher for now', 'rest', null, '{He} is under orders to be bored.', { tag: 's' }); T('Give acetazolamide', 'dia', 'dia', 'It\'s the usual medicine. {His} fingers tingle and {he} complains about it, which is a good sign.'); }
    if (g === 'hape') { if (kit.bag) T('Zip ' + him + ' into the pressure bag for the night', 'bag', null, 'You take turns at the foot pump until dawn. Inside the bag it\'s a village four thousand feet lower down.', { tag: 's', f: () => TT.high().filter(x => x.at === 'bc').slice(0, 3).forEach(x => x.fat = clamp(x.fat + 5)) }); T('Give nifedipine', 'nif', 'nif', '{His} breathing slows. Yours does too.', { tag: kit.bag ? undefined : 's' }); oxygen('Two litres a minute, all night. By morning {his} lips are the right colour.', !kit.bag && !kit.nif ? 's' : undefined); }
    if (g === 'hace') { T('Inject dexamethasone', 'dex', 'dex', 'Within a few hours {he} can tell you what day it is. {He} is wrong by one. You\'ll take it.', { tag: 's' }); if (kit.bag) T('Use the pressure bag', 'bag', null, '{He} fights it, and then sleeps. You pump until your legs shake.', { tag: kit.dex ? undefined : 's' }); oxygen('It helps a little.', !kit.dex && !kit.bag ? 's' : undefined); }
    if (g === 'gut') { T('Fluids and salts, sipped all day', 'fluid', null, 'Slow, dull, and it works more often than not.', { tag: 's' }); T('Give antibiotics', 'abx', 'abx', 'By the next evening {he} is asking about dinner.'); }
    if (g === 'cough') { T('Steam, lozenges, and a scarf over the mouth', 'steam', null, 'It sounds like a very old accordion, and then a slightly less old one.', { tag: 's' }); T('Give antibiotics in case it\'s an infection', 'abx', 'abx', 'You hand over a course, and hope.'); }
    if (g === 'chest') { T('Give antibiotics', 'abx', 'abx', '{He} is told to finish every last one. {He} is watched while {he} does.', { tag: 's' }); T('Steam and rest', 'steam', null, 'It might be enough. It might not.', { tag: kit.abx ? undefined : 's' }); }
    if (g === 'virus') { T('Bed, fluids and patience', 'fluid', null, '{n} sleeps, sweats, and sleeps again.', { tag: 's' }); }
    if (g === 'virus' || g === 'gut') if (!p.iso) o.push({ l: 'Give ' + him + ' a separate tent, bowl and spoon', f: () => { p.iso = true; p.morale = clamp(p.morale - 5); apply(p, 'rest'); return F('{n} waves from behind a line of rope. Meals are left at the border.', p); } });
    if (g === 'frost') { T('Rewarm the fingers in warm water, properly, once', 'warm', null, 'It takes forty minutes and hurts more than the cold ever did. {He} grips the edge of the table and swears in a whisper.', { tag: 's', f: () => { p.fb = Math.max(0, p.fb - 14); p.nofreeze = true; } }); }
    if (g === 'tooth') { if (kit.pain) T('Pull the tooth', 'pull', 'pain', 'There\'s a sound that everyone in the mess tent hears. Afterward {n} keeps it in a film canister.', { tag: 's', f: () => { p.morale = clamp(p.morale - 6); } }); T('Give antibiotics', 'abx', 'abx', 'The swelling goes down. The tooth is still in there, thinking.', { tag: kit.pain ? undefined : 's' }); }
    if (g === 'snowb') T('Cover both eyes for two days', 'patch', null, 'Someone guides {him} to meals and describes the view, with increasing imagination.', { tag: 's' });
    if (g === 'injury') { if (p.grade < 3) T('Strap it and rest', 'strap', null, 'Tape, a cushion, and orders to keep still.', { tag: 's' }); else o.push({ l: 'Splint it and see how it heals here', tag: 'r', f: () => { apply(p, 'strap'); p.poor = true; TT.flag(p, 'sick'); return F('It\'s a neat job. {He} thanks you. You both look at it doubtfully.', p); } }); T('Strong painkillers, and let ' + him + ' carry on', 'pain', 'pain', '"See?" says {n}. "Fine."', { f: () => { p.work = true; p.sev = clamp(p.sev + 7); TT.flag(p, 'sick'); }, tag: undefined }); }
    if (!p.low && !(g === 'injury' && p.grade > 2)) o.push({ l: 'Send ' + him + ' down to the lower villages for four days ($300)', tag: undefined, f: () => { p.low = 4; p.haul = null; if (p.trip) TT.leaveTrip(p); TT.pay(300, 'Rescue and medical'); p.fu = S.day + 5; return F('Thick air, trees, a real bed. {n} walks down with a porter and a book.', p); } });
    if (fly(p)) o.push(evacOpt(p, g === 'injury' && p.grade > 2 ? 'Send ' + him + ' to hospital by helicopter' : 'Send ' + him + ' home by helicopter')); if (g === 'injury' && p.grade > 2) { if (fly(p)) o[o.length - 1].tag = 's'; else o.push({ l: 'Keep ' + him + ' comfortable and call again tomorrow', tag: 's', f: () => { p.fu = S.day + 1; return F('Someone sits with {him} and reads aloud, badly, on purpose.', p); } }); }
    if (!sure) o.push({ l: `Examine ${him} again`, f: () => { p.guess = null; if (S.time > 0) S.time--; const acc = .5 + S.me.sk.medicine / 150 + (dr ? TT.eff('doctor') / 230 : 0); if (R.p(clamp(acc, .3, .98))) p.dx = true; else p.guess = R.pick(LIKE[c] || ['ams']); S.q.unshift({ id: 'ill', d: { p: p.id } }); return 'You start again from the beginning, and try to forget what you thought last time.'; } });
    if (p.k === 'staff' && p.role !== 'cook' && p.sev < 45 && !bad(g) && TT.rules().sick !== 'auto') o.push({ l: 'Let ' + him + ' keep carrying', tag: undefined, f: () => { p.work = true; TT.flag(p, 'sick'); return F('"Thank you, boss," says {n}, as if you\'d done {him} a favour.', p); } });
  }
  return { title: `${p.first}: ${sure ? nm : 'possibly ' + TT.CN[g]}`, text, opts: o }; };
TT.FLAGS.wait = [6, '{He} had been ill for some time before anyone looked into it.'];

// Nearly well: back to work, or not yet?
PR.fit = d => { const S = S_(), p = PP(d.p); if (!p || p.dead || p.gone || !p.cond || p.at !== 'bc') return null; const nm = TT.cname(p), cl = p.k === 'client', risk = p.grade > 1 || ['chest', 'hape', 'hace'].includes(p.cond); return { title: `${p.first} wants to get back to it`, text: [F(`{n} is nearly over ${nm}. {He} says {he} is ready${cl ? ', and has counted the days left in the season for you' : ', and has already packed a load'}.`, p), risk ? 'This is the sort of thing that comes back if it\'s hurried.' : 'It has healed well so far.'], opts: [
    { l: 'A few more easy days first', tag: 's', f: () => { p.okd = true; return F('{He} doesn\'t like it. {He} does it.', p); } },
    { l: 'Let ' + F('{him}', p) + ' go back now', tag: 'r', f: () => { const c = p.cond, g = p.grade, s = p.sub; TT.cure(p, true); p.fat = clamp(p.fat + 8); p.morale = clamp(p.morale + 7); if (R.p(risk ? .38 : .15)) p.back = { c, d: S.day + R.i(3, 6), g, s }; return F('{n} is up and dressed before you\'ve finished the sentence.', p); } },
    ...(cl ? [{ l: 'Clear ' + F('{him}', p) + ' to climb, but only as far as Camp 2 this year', f: () => { TT.cure(p, true); p.cap2 = true; p.done = true; p.trust = clamp(p.trust - 5); p.fever = clamp(p.fever - 20); TT.rep('safety', 1); return F('{He} takes it better than you feared. "Camp 2 is higher than anyone I know has ever been," {he} says.', p); } }] : [])] }; };
TT.cure = (p, quiet) => { const nm = TT.cname(p), was = p.seen; if (p.poor && p.grade > 2) { p.fit = clamp(p.fit - 10); } Object.assign(p, { cond: null, sev: 0, treat: false, asked2: 0, dx: false, guess: null, sg: null, sub: null, tx: null, since: null, work: false, iso: false, fu: 0, worst: 0, okd: false, poor: false, sev0: null, seen: true }); if (was && !quiet) TT.log(TT.fillMe(`{n} has recovered from ${nm}.`, p)); };

// Called every evening for each person, after the basic changes in the engine
TT.healthDay = p => { const S = S_(), rl = TT.rules(), h = TT.ALT[p.at] || 5364;
  if (p.back && S.day >= p.back.d && !p.cond) { p.cond = p.back.c; p.sub = p.back.s; p.grade = p.back.g; p.sev = R.i(38, 58); p.dx = true; p.seen = true; p.back = null; TT.log(TT.fillMe('{n} went back too soon, and it has come back.', p)); TT.ask('ill', { p: p.id }); return; }
  if (!p.cond) { // the less common things
    const q = R.next(); if (q < .0016) O2(p, 'chest', 30, 55); else if (q < .0024) O2(p, 'tooth', 35, 60); else if (h > 5900 && q < .0024 + .005) O2(p, 'snowb', 30, 50); else if (q > .9988) O2(p, 'virus', 28, 48);
    if (p.cond && SURE.includes(p.cond)) { p.seen = true; TT.ask('ill', { p: p.id }); } return; }
  if (!p.since) p.since = S.day; p.worst = Math.max(p.worst || 0, p.sev);
  if (p.at === 'bc' && !p.low && !p.iso && (p.cond === 'virus' || p.cond === 'gut')) TT.inCamp().forEach(x => { if (!x.cond && x.id !== p.id && R.p((p.cond === 'virus' ? .017 : .008) * (TT.owns('shower') ? .7 : 1))) { O2(x, p.cond, 20, 42); } });
  if (p.cond === 'cough' && p.sev > 66 && R.p(.12)) { p.cond = 'injury'; p.sub = 'two cracked ribs, from coughing'; p.grade = 2; p.sev = 46; p.seen = true; TT.log(TT.fillMe('{n} coughed so hard in the night that {he} cracked two ribs.', p)); TT.ask('ill', { p: p.id }); return; }
  if (p.cond === 'injury' && p.grade === 4 && p.at !== 'bc') p.sev = clamp(p.sev + 6);
  const mild = p.sev < 46 && !bad(p.cond) && !(p.grade > 2);
  // Staff who are ill come off the mountain without you having to ask, if that rule is on
  if (rl.sick === 'auto' && p.k === 'staff' && ['sherpa', 'sirdar', 'guide'].includes(p.role)) {
    if (!p.seen && R.p(.45)) { p.seen = true; TT.xp('medicine', .5); }
    if (p.seen && p.at !== 'bc' && p.at !== 'lob') { const t = S.trips.find(t => t.id === p.trip), alone = t && t.ids.length && t.esc.filter(i => !PP(i).dead).length < 2; if (!alone) { if (down(p, true)) TT.log(TT.fillMe('{n} was ill at a higher camp and came straight down to rest, under your sick rule.', p)); else return; } } }
  if (!p.seen) return;
  if (!p.told2) { /* first time it is noticed */ }
  const auto = p.at === 'bc' && mild && (rl.minor === 'doctor' || rl.sick === 'auto' && p.k === 'staff');
  if (auto) { if (!p.dx && R.p(.7)) p.dx = true; if (!p.tx) { p.tx = 'rest'; p.sev = clamp(p.sev - 5, 6); TT.log(TT.fillMe(`{n} has ${TT.cname(p)}, ${TT.SEV(p)}. {He} is resting at Base Camp${TT.has('doctor') ? ', and ' + TT.has('doctor').first + ' is looking after {him}' : ''}.`, p)); } }
  else if (!p.asked2 || p.fu && S.day >= p.fu || !p.fu && S.day - p.asked2 > 2) { if (!p.low && !S.q.some(q => q.d.p === p.id && q.id === 'ill')) { p.fu = 0; TT.ask('ill', { p: p.id }); } }
  if (p.at === 'bc' && !p.low && p.worst > 54 && p.sev < 24 && !p.okd && !p.trip) { p.okd = true; TT.ask('fit', { p: p.id }); } };
const O2 = (p, c, a, b) => { p.cond = c; p.sev = R.i(a, b); p.seen = false; p.dx = false; p.guess = null; p.since = TT.S.day; };
TT.healthKit = { apply, sat, down, fly, inj, LIKE, SIGNS };
TT.patients = () => TT.people().filter(p => p.cond && p.seen);
}
