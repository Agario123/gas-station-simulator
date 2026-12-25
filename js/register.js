// The register screen: scan, check IDs, set pumps, take the money.
import { scale } from './scale.js';
import { sound } from './sound.js';

const money = c => (c < 0 ? '-$' : '$') + (Math.abs(c) / 100).toFixed(2);
const day = d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const COINS = [[2000, '$20'], [1000, '$10'], [500, '$5'], [100, '$1'], [25, '25¢']];
const tall = { can: 0.18, bottle: 0.29, bag: 0.27, cup: 0.17, pack: 0.2, dog: 0.08 };   // so labels sit on top of things
const states = { empty: 'Empty', coming: 'Empty', parked: 'Car here', ready: 'On', fueling: 'Pumping', broken: 'Broken' };

export function makeRegister({ photo, coin, shift, panel, tags, notify, close }) {
  let sale = null, tab = 'sale', shownFor = '', open = false;
  const lines = () => sale.v.order.lines;
  const kept = () => lines().filter(l => l.scanned && !l.refused);
  // Discounts are for store items only, never gas. Always a round number of quarters, in the customer's favor
  const goods = () => kept().reduce((n, l) => n + (l.propane ? 0 : l.price), 0), gasTank = () => kept().reduce((n, l) => n + (l.propane ? l.price : 0), 0);
  const saved = () => Math.min(goods(), Math.ceil(goods() * sale.off / 100 / 25) * 25);
  const total = () => goods() - saved() + gasTank() + sale.fuel.reduce((n, f) => n + f.amount, 0);
  const needsId = () => lines().some(l => l.id && l.scanned) && !sale.checked;

  function begin(v) {
    sale = { v, fuel: [], step: v.asking ? 'propane' : 'scan', off: 0, checked: !!v.c.regular, words: v.asking ? v.propane.ask : v.ask, given: 0, hand: [], pump: null };
    v.sale = sale; tab = 'sale'; shift.serving = v; v.until = 0;
  }
  function finish(done) {
    const v = sale.v, { totals } = shift;
    if (done.paid) totals.sales += done.paid;
    if (done.paid || done.free) totals.served++;
    if (v.fix && !lines().some(l => l.refused)) done.words = v.c.fix.start;
    v.done = done; v.say(done.words, 5); v.sale = null; sale = null; shift.serving = null; tab = 'sale'; coin.hide();
    shift.changed(); draw();
  }
  // The mouth moves whenever they say something new at the counter
  let said = '';
  const speak = () => { if (sale && sale.words !== said) { said = sale.words; sale.v.words = said; sale.v.spoke = shift.time; } };
  const paid = (extra = 0) => {
    const v = sale.v, sum = total(), fuel = sale.fuel[0]?.amount ?? 0;
    let words = v.c.thanks;
    if (extra > 0) { shift.totals.sales -= extra; notify(`You gave ${money(extra)} too much change. The drawer is short.`); words = 'Oh! Uh, thanks. Bye!'; }
    else if (!v.c.bet && !sale.wrong && ((v.wants && sale.off) || (v.waited < 45 && Math.random() < 0.5))) { const tip = [25, 50, 100, 200][Math.floor(Math.random() * 4)] * (shift.charm ? 2 : 1); shift.totals.tips += tip; notify(`${v.name} left you a ${money(tip)} tip.`); }
    if (sale.sold && !v.order.id.good) { shift.totals.fines += 5000; notify(`${v.order.id.why} You got a $50 fine.`); }
    finish({ paid: sum, fuel, words });
  };

  // ---- Double or nothing, for anyone who has a 'bet' in their data ----
  const any = list => list[Math.floor(Math.random() * list.length)];
  const tipAt = wins => total() * (2 ** wins - 1);   // he pays double for every win, the rest is yours
  function call(side) {
    const mine = sale, { bet } = sale.v.c, result = Math.random() < 0.5 ? 'heads' : 'tails';   // a fair coin
    if (sale.step !== 'bet') return;
    Object.assign(sale, { step: 'flip', called: side, hold: true, words: any(bet.flip) });
    coin.flip(result, () => {
      mine.result = result; mine.v.spoke = shift.time;
      if (result === side) { mine.wins++; const top = mine.wins >= bet.wins; mine.step = top ? 'won' : 'bet'; mine.words = top ? bet.top : any(bet.win); sound.win(); }
      else { mine.step = 'lost'; mine.words = any(bet.lose); sound.lose(); }
      draw();
    });
  }
  const betting = () => sale.v.c.bet && !sale.wrong && !sale.noBet;
  function settle() {
    const { bet } = sale.v.c, sum = total(), won = sale.step !== 'lost', change = won ? tipAt(sale.wins) : -sum;
    shift.totals.tips += change;
    notify(won ? `${sale.v.name} paid ${money(sum + change)}. You keep ${money(change)}!` : `You covered ${sale.v.name}'s ${money(sum)} out of your tips.`);
    if (won) sound.cash(); else sound.tap();
    finish({ paid: sum, fuel: sale.fuel[0]?.amount ?? 0, words: won ? bet.paid : bet.free });
  }

  const actions = {
    // Propane: go out and fill it first, and ring it up after
    propane(yes) { const v = sale.v; v.answer = yes; v.ready = false; v.sale = null; sale = null; shift.serving = null; if (yes === 'yes') { sound.card(); close(); } else sound.tap(); },
    call, settle,
    nobet() { sale.noBet = true; actions.total(); sale.words = `${sale.v.c.bet.no} ${sale.words}`; },
    tab(name) { tab = name; if (sale) sale.pump = null; },
    scan(i) {
      const l = lines()[i]; if (!l || l.scanned || sale.step !== 'scan') return;
      l.scanned = true; l.mesh.visible = false; sound.scan();
      if (l.id && !sale.asked && !sale.checked) { sale.asked = true; sale.words = 'Here, my ID.'; }
    },
    discount() { sale.choosing = true; sound.tap(); },
    off(percent) {
      sale.choosing = false; sound.tap(); if (percent === sale.off) return;
      sale.off = percent; if (percent) { sale.words = sale.v.c.deal?.yes ?? any(['Oh, nice! Thank you.', 'Really? Thanks!', 'Well, that made my day.']); sale.v.spoke = shift.time; }
    },
    odds() { shift.askOdds(sale.v); sale.words = sale.v.words; },
    fix() { shift.askFix(sale.v); sale.words = sale.v.words; },
    card() { sale.step = 'id'; sound.tap(); },
    sell() { sale.checked = true; sale.sold = true; sale.step = 'scan'; sale.words = 'Thank you.'; sale.v.spoke = shift.time; sound.tap(); },
    refuse() {
      sale.checked = true; sale.step = 'scan'; sound.tap();
      for (const l of lines()) if (l.id) { l.refused = true; l.scanned = true; l.mesh.visible = false; }
      const { good, why } = sale.v.order.id;
      sale.wrong = good; sale.words = good ? 'What? My ID is fine!' : 'Aw, come on. Fine.';
      notify(good ? 'That ID was fine. You turned down a good customer.' : `Good call. ${why}`);
    },
    pump(n) { if (sale?.step === 'scan') { sale.pump = n; sound.tap(); } },
    gas(amount) { sale.fuel = [{ pump: sale.pump, amount }]; sale.pump = null; tab = 'sale'; sound.scan(); },
    nogas() { sale.fuel = []; sound.tap(); },
    total() {
      const { gas, pump } = sale.v.order, f = sale.fuel[0];
      if (gas && !f) { sale.words = `Don't forget $${gas / 100} on pump ${pump}.`; sound.wrong(); return; }
      if (f && (f.pump !== pump || f.amount !== gas)) { sale.words = gas ? `No, I said $${gas / 100} on pump ${pump}.` : "I didn't ask for gas."; sound.wrong(); return; }
      const sum = total();
      if (!sum && kept().length) { sound.cash(); finish({ free: true, words: '' }); return; }
      if (!sum) { finish({ words: 'Guess I got nothing then. Bye.' }); return; }
      if (betting()) { sale.step = 'bet'; sale.wins = 0; sale.words = any(sale.v.c.bet.offer).replace('{sum}', money(sum)); sound.tap(); return; }
      sale.step = 'pay'; sound.tap();
      if (sale.v.order.cash) {
        sale.given = sale.v.given ??= [500, 1000, 2000, 4000, 5000, 6000, 8000, 10000, 12000, 15000, 20000].find(b => b >= sum) ?? Math.ceil(sum / 2000) * 2000;
        sale.words = `Here's ${money(sale.given)}.`;
      } else sale.words = "I'll use my card.";
    },
    charge() { if (sale.step !== 'pay') return; sale.step = 'wait'; sound.card(); const mine = sale; setTimeout(() => { if (sale === mine) { sound.cash(); paid(); } }, 900); },
    coin(c) { sale.hand.push(c); sound.tap(); },
    undo() { sale.hand.pop(); sound.tap(); },
    give() {
      const due = sale.given - total(), hand = sale.hand.reduce((a, b) => a + b, 0);
      if (hand < due) { sale.words = `I think that's ${money(due - hand)} short.`; sound.wrong(); return; }
      sound.cash(); paid(hand - due);
    },
    close() { close(); },
  };

  const button = (act, label, { arg = '', look = '', off = false } = {}) => `<button data-act="${act}" data-arg="${arg}" class="${look}"${off ? ' disabled' : ''}>${label}</button>`;
  function pumpPad() {
    const choosing = sale?.step === 'scan';
    if (sale?.pump) return `<h3>How much on pump ${sale.pump}?</h3><div class="grid three">${[10, 20, 30, 40, 50].map(d => button('gas', `$${d}`, { arg: d * 100 })).join('')}${button('back', 'Back')}</div>`;
    return `<p class="hint">${choosing ? 'Tap a pump to put gas on it.' : 'Gas paid for in the store goes on here, while you ring them up.'}</p><div class="grid pumps">${shift.pumps.map(p =>
      button('pump', `<b>${p.number}</b><small${p.state === 'fueling' ? ` data-live="${p.number}"` : ''}>${states[p.state]}</small>`, { arg: p.number, look: p.state, off: !(choosing && p.state === 'parked') })).join('')}</div>`;
  }
  actions.back = () => { sale.pump = null; };
  function ticket() {
    const rows = lines().map((l, i) => !l.scanned ? `<li><span>${l.name}</span>${button('scan', 'Scan', { arg: i, look: 'scan' })}</li>` : `<li class="${l.refused ? 'no' : ''}"><span>${l.name}</span><span>${l.refused ? 'Not sold' : money(l.price)}</span></li>`).join('')
      + sale.fuel.map(f => `<li><span>Gas, pump ${f.pump}</span><span>${money(f.amount)} ${button('nogas', '×', { look: 'x' })}</span></li>`).join('');
    const less = saved() ? `<li class="less"><span>${sale.off}% off store items</span><span>${money(-saved())}</span></li>` : '';
    return `<ul class="ticket">${rows + less || '<li class="none">Nothing scanned yet</li>'}</ul><div class="sum"><span>Total</span><span>${money(total())}</span></div>`;
  }
  function body() {
    if (tab === 'pumps') return pumpPad();
    if (!sale) return '<p class="hint">Nobody is ready at the counter. You can step away, or watch the pumps.</p>';
    const { step } = sale;
    if (step === 'propane') { const n = sale.v.propane.n; return `<h3>${n > 1 ? `${n} propane tanks` : 'A propane tank'} to fill</h3><p class="hint">Fill ${n > 1 ? 'them' : 'it'} at the cage around the left side of the store, then come back and ring it up.</p><div class="row">${button('propane', 'Not now', { arg: 'no' })}${button('propane', 'Meet me out there', { arg: 'yes', look: 'main' })}</div>`; }
    if (sale.choosing && step === 'scan') return `<h3>Discount for ${sale.v.name}</h3><p class="hint">Store items only, not gas or propane. Rounded up to the next quarter.</p>
      <div class="grid three">${[10, 20, 30, 40, 50].map(n => button('off', `${n}%`, { arg: n, look: n === sale.off ? 'gold' : '' })).join('')}${button('off', 'None', { arg: 0 })}</div>`;
    if (step === 'id') {
      const { id } = sale.v.order, limit = new Date(); limit.setFullYear(limit.getFullYear() - 21);
      return `<div class="idcard"><img src="${photo(id.look)}" alt="Photo on the ID"><dl><dt>Name</dt><dd>${id.name}</dd><dt>Born</dt><dd>${day(id.born)}</dd><dt>Expires</dt><dd>${day(id.until)}</dd></dl></div>
        <p class="hint">Today is ${day(new Date())}. They must be born by <b>${day(limit)}</b>. Check the photo and the expiration too.</p>
        <div class="row">${button('refuse', "Don't sell")}${button('sell', 'Sell it')}</div>`;
    }
    if (step === 'bet') {
      const sum = total(), { wins } = sale, keep = tipAt(wins);
      return `<h3>${wins ? `It was ${sale.result}. You're up ${money(keep)}!` : 'Double or nothing'}</h3>
        <div class="odds"><p><b>Call it right</b>He pays ${money(sum * 2 ** (wins + 1))}, and ${money(tipAt(wins + 1))} of it is your tip.</p><p class="bad"><b>Call it wrong</b>He pays nothing. ${wins ? 'You lose that tip and cover' : 'You cover'} his ${money(sum)}.</p></div>
        <div class="grid two">${button('call', 'Heads', { arg: 'heads', look: 'gold' })}${button('call', 'Tails', { arg: 'tails', look: 'gold' })}</div>
        <div class="row">${wins ? button('settle', `Take the ${money(keep)}`, { look: 'main' }) : button('nobet', 'No bet, just pay')}</div>`;
    }
    if (step === 'flip') return `<h3>You called ${sale.called}</h3><p class="hint">Watch the coin.</p>`;
    if (step === 'won' || step === 'lost') return `<h3>It was ${sale.result}. ${step === 'won' ? `You win ${money(tipAt(sale.wins))}!` : 'You lose.'}</h3><p class="hint">${step === 'won' ? `He owed ${money(total())} and pays ${money(total() * 2 ** sale.wins)}.` : `You called ${sale.called}. His ${money(total())} comes out of your tips.`}</p>
        <div class="row">${button('settle', step === 'won' ? 'Take the money' : 'A deal is a deal', { look: 'main' })}</div>`;
    if (step === 'pay' && sale.v.order.cash) {
      const due = sale.given - total(), hand = sale.hand.reduce((a, b) => a + b, 0);
      return `<div class="sum"><span>Total</span><span>${money(total())}</span></div><div class="sum small"><span>They gave you</span><span>${money(sale.given)}</span></div>
        <div class="sum change"><span>Change to give</span><span>${money(due)}</span></div><div class="sum small"><span>In your hand</span><span>${money(hand)}</span></div>
        <div class="grid five">${COINS.map(([c, n]) => button('coin', n, { arg: c, look: c > 25 ? 'bill' : 'coin' })).join('')}</div>
        <div class="row">${button('undo', 'Put one back', { off: !sale.hand.length })}${button('give', due ? 'Give change' : 'Done', { look: 'main', off: due > 0 && !hand })}</div>`;
    }
    if (step === 'pay' || step === 'wait') return `${ticket()}<div class="row">${button('charge', step === 'wait' ? 'Reading card…' : 'Take card', { look: 'main', off: step === 'wait' })}</div>`;
    const left = lines().filter(l => !l.scanned).length, id = needsId();
    const hint = left ? 'Tap the things on the counter, or their Scan buttons.' : id ? 'Beer and wine need an ID.' : sale.v.order.gas && !sale.fuel.length ? `They want $${sale.v.order.gas / 100} on pump ${sale.v.order.pump}. Use the Pumps tab.` : '';
    const { fix } = sale.v, the = t => (t.places ? 'the ' : '') + t.name;
    const odds = shift.canOdds(sale.v) ? button('odds', `Odds and Ends, ${sale.v.name}?`, { look: 'gold' }) : '';
    const help = odds + (shift.canFix(sale.v) ? button('fix', `Quick Fix: ${the(shift.trouble.worst())}`, { look: 'gold' }) : fix ? `<p class="hint">${sale.v.name} will fix ${the(fix)} after this.</p>` : '');
    return `${ticket()}${help}${hint ? `<p class="hint">${hint}</p>` : ''}<div class="row">${goods() ? button('discount', sale.off ? `${sale.off}% off` : 'Discount') : ''}${id ? button('card', 'Check ID', { look: left ? '' : 'main' }) : ''}${button('total', 'Total', { look: id || left ? '' : 'main', off: !!left || id })}</div>`;
  }
  // A button must not be replaced while a finger is on it, or the tap gets lost
  let touching = false;
  panel.addEventListener('pointerdown', () => { touching = true; });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => setTimeout(() => { touching = false; }, 60));
  function draw(now = true) {
    if (!open) return;
    speak();
    for (const el of panel.querySelectorAll('[data-live]')) el.textContent = money(Math.floor(shift.pumps[el.dataset.live - 1].pumped));
    if (touching && !now) return;
    const html = `<header><div><strong>${sale ? sale.v.name : 'Register'}</strong><p>${sale ? `“${sale.words}”` : 'Ready for the next customer'}</p></div>${button('close', 'Step away')}</header>
      <nav>${button('tab', 'Sale', { arg: 'sale', look: tab === 'sale' ? 'on' : '' })}${button('tab', 'Pumps', { arg: 'pumps', look: tab === 'pumps' ? 'on' : '' })}</nav><div class="body">${body()}</div>`;
    if (html !== shownFor) { shownFor = html; panel.innerHTML = html; }
    const wanted = sale?.step === 'scan' ? lines().map((l, i) => [l, i]).filter(([l]) => !l.scanned) : [];
    const key = wanted.map(([, i]) => i).join() + (sale?.v.name ?? '');
    if (tags.dataset.key !== key) {
      tags.dataset.key = key;
      tags.innerHTML = wanted.map(([l, i]) => button('scan', l.name, { arg: i })).join('');
    }
  }
  const tap = e => {
    const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    const { act, arg } = b.dataset; actions[act](arg === '' || isNaN(arg) ? arg : +arg); draw();
  };
  panel.addEventListener('click', tap); tags.addEventListener('click', tap);

  return {
    get open() { return open; },
    get sale() { return sale; },
    show() {
      open = true; panel.hidden = tags.hidden = false;
      tab = 'sale';
      this.update();
    },
    hide() { open = false; panel.hidden = tags.hidden = true; shift.serving = null; shownFor = ''; tags.dataset.key = ''; },
    // A tap on the 3D view: scans the thing closest to the finger
    tapAt(x, y, place) {
      if (!open || sale?.step !== 'scan') return;
      let best = -1, near = 75;
      lines().forEach((l, i) => { if (l.scanned) return; const q = l.mesh.position, at = place({ x: q.x, y: q.y + tall[l.shape] / 2, z: q.z }), d = Math.hypot(at.x - x, at.y - y); if (d < near) { near = d; best = i; } });
      if (best >= 0) { actions.scan(best); draw(); }
    },
    // place(mesh) says where something is on the screen
    update(place) {
      if (!open) return;
      const v = shift.front();
      if (sale && sale.v !== v) sale = null;
      if (v && !v.done && !sale) { if (v.sale) { sale = v.sale; } else begin(v); }
      shift.serving = sale?.v ?? null;
      draw(false);
      if (!place || !sale) return;
      // Labels sit on top of their things, never cover each other, and never slide under the panel
      const box = panel.getBoundingClientRect(), right = box.left > 100 ? box.left : innerWidth;
      const all = [...tags.children].reverse().map(b => {
        const l = lines()[+b.dataset.arg], q = l.mesh.position;
        return { b, w: b.offsetWidth * scale.ui, ...place({ x: q.x, y: q.y + tall[l.shape], z: q.z }) };
      }).sort((m, n) => m.x - n.x);
      let edge = 0; for (const t of all) { t.x = Math.max(t.x, edge + t.w / 2 + 6); edge = t.x + t.w / 2; }
      edge = right; for (const t of all.reverse()) { t.x = Math.min(t.x, edge - t.w / 2 - 6); edge = t.x - t.w / 2; }
      for (const t of all) t.b.style.transform = `translate(${(t.x / scale.ui).toFixed(1)}px,${(t.y / scale.ui).toFixed(1)}px) translate(-50%,-108%)`;
    },
  };
}
