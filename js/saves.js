// The three save files. They live in this browser, on this device.
const SLOTS = [1, 2, 3], key = n => `gas-save-${n}`;
const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
const put = (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } };
const read = n => { try { const d = JSON.parse(get(key(n))); return d && typeof d === 'object' ? d : null; } catch { return null; } };

export function makeSaves(hot = {}) {
  const last = Number(get('gas-slot'));
  let slot = SLOTS.includes(last) ? last : 1, leaving = false;
  let data = read(slot);
  // Bunker discoveries from before there were save files go into the first one
  if (!last && !data) try { const bunker = JSON.parse(get('bunker')); if (bunker) data = { bunker }; } catch { /* nothing to bring over */ }
  // When the page itself was just updated, carry on with the game that was open
  if (hot.clock && (hot.slot ? hot.slot === slot && hot.when >= (data?.when ?? 0) : !data?.when)) data = hot;
  else if (data) delete data.playing;
  const write = more => !leaving && put(key(slot), JSON.stringify({ ...more, when: Date.now() }));
  return {
    slots: SLOTS, read, write, data,
    get slot() { return slot; },
    get leaving() { return leaving; },
    // Only the bunker's part, for when the rest should stay as it was
    patch: more => write({ ...read(slot), ...more }),
    // Switch to another save file, or start a new game in it. The page starts again, so nothing is left over from the old game
    open(n, fresh) {
      if (fresh && !put(key(n), JSON.stringify({ when: Date.now() }))) return false;
      if (!put('gas-slot', n)) return false;
      leaving = true; location.reload(); return true;
    },
    start: () => put('gas-slot', slot),
  };
}
