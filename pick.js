// Picks one workout for today from the weekly plan. Plain rules on what's saved on the phone: no AI, no forecast.
// It looks at: what was trained in the last few days, what's left in the week, what's sore, what usually gets
// finished, and exercises that keep getting skipped. Only days before today count, so the pick holds all day.
const AREA = { lowerPower: "legs", lowerStrength: "legs", popup: "legs", upperPush: "upper", upperPull: "upper", paddle: "upper", rotation: "core", core: "core" };
export const AREA_NAME = { legs: "legs", upper: "upper body", core: "core" };
const DAY = 864e5, noon = d => new Date(d + "T12:00:00"), gap = (a, b) => Math.round((noon(b) - noon(a)) / DAY);

// What was done on each day: sets ticked per exercise and per body area
export function history(log, lib) {
  const by = {};
  for (const k in log) {
    const d = k.slice(0, 10), id = k.slice(11), n = (log[k]?.s || []).filter(s => s && s.d).length; if (!n) continue;
    const h = by[d] ||= { d, ids: new Set(), area: {} }; h.ids.add(id);
    const a = AREA[lib[id]?.[2]]; if (a) h.area[a] = (h.area[a] || 0) + n;
  }
  return Object.values(by).sort((a, b) => a.d < b.d ? 1 : -1); // newest first
}
// The easy mobility session. A day of only these counts as rest, not as one of the week's workouts
const EASY = ["hipopen", "tspine", "ankle", "cobra", "slbalance", "deadbug"];
const isEasy = h => h.ids.size > 1 && [...h.ids].every(i => EASY.includes(i));
const areaOf = (e, lib) => AREA[lib[e[0]]?.[2]];
function shares(ex, lib) { const t = {}; let n = 0; for (const e of ex) { n += e[2]; const a = areaOf(e, lib); if (a) t[a] = (t[a] || 0) + e[2]; } for (const a in t) t[a] /= n || 1; return t; }
const mainArea = sh => Object.entries(sh).sort((a, b) => b[1] - a[1])[0]?.[0];
// Which planned session a past day was: the one sharing the most exercises, if it shares at least two
function match(h, sessions) { let best = -1, n = 1; sessions.forEach((s, i) => { const c = s.ex.filter(e => h.ids.has(e[0])).length; if (c > n) { n = c; best = i; } }); return best; }

// plan: the week's days. o: { log, plan, days, lib (id -> LIB row), rows (LIB), can(id) gear, space and age check, jump(id) and oneJump for young people, sore [], choose (plan index), full, today, monday, line(row) }
export function pickToday(o) {
  const { lib, today } = o, sore = o.sore || [], sessions = o.plan.map((p, i) => ({ ...p, i })).filter(p => p.ex.length);
  if (!sessions.length) return null;
  const past = history(o.log, lib).filter(h => h.d < today && !isEasy(h)), week = past.filter(h => h.d >= o.monday), known = past.map(h => ({ h, m: match(h, sessions) }));
  const easy = () => {
    const ids = EASY.filter(i => lib[i] && o.can(i) && !(sore.includes("core") && AREA[lib[i][2]] === "core") && !(sore.includes("upper") && AREA[lib[i][2]] === "upper"));
    return { d: "easy", name: "Easy mobility", ex: ids.map(i => o.line(lib[i])), easy: true };
  };
  let run = 0; for (let d = 1; past.some(h => gap(h.d, today) === d); d++) run++;
  const doneNow = new Set(known.filter(x => x.h.d >= o.monday && x.m >= 0).map(x => x.m)), chosen = o.choose != null ? sessions.findIndex(s => s.i === o.choose) : -1;
  let p, why, note = "";

  if (chosen >= 0) { p = sessions[chosen]; why = "You picked this one."; }
  else if (sore.includes("all")) return { p: easy(), why: "You're sore all over, so keep it easy today." };
  else if (week.length >= o.days) return { p: easy(), why: `That's your ${o.days === 1 ? "workout" : o.days + " workouts"} done this week, so here's an easy one.` };
  else if (run >= (o.days >= 6 ? 6 : 3)) return { p: easy(), why: `You've trained ${run} days in a row, so today's an easy one.` };
  else {
    const since = a => { const h = past.find(x => (x.area[a] || 0) >= 3); return h ? gap(h.d, today) : 99; };
    const score = (s, i) => {
      const sh = shares(s.ex, lib), tot = Object.values(sh).reduce((t, x) => t + x, 0) || 1; let v = doneNow.has(i) ? -6 : 0;
      for (const a in sh) { const g = since(a); v -= sh[a] * (sore.includes(a) ? 12 : g === 1 ? 5 : g === 2 ? 1.5 : 0); v += sh[a] / tot * Math.min(g, 8) * .3; }
      return v - i * .05; // otherwise keep the plan's own order
    };
    const k = sessions.map((s, i) => [score(s, i), i]).sort((a, b) => b[0] - a[0])[0][1]; p = sessions[k];
    const a = mainArea(shares(p.ex, lib)), other = Object.keys(AREA_NAME).find(x => x !== a && since(x) === 1), g = a ? since(a) : 99;
    why = !past.length ? "Your first workout, built from what you want to improve."
      : other ? `You trained ${AREA_NAME[other]} yesterday, so today's ${a ? "mostly " + AREA_NAME[a] : "something different"}.`
      : a && g >= 6 && g < 99 ? `It's been ${g} days since you trained ${AREA_NAME[a]}.`
      : week.length ? `Next up this week. You've done ${week.length} of ${o.days}.` : "First one of the week.";
  }

  const at = sessions.indexOf(p), used = new Set(p.ex.map(e => e[0])); let ex = p.ex.slice();
  // Skipped the last three times this session was done: swap for something similar, or leave it till last
  const goes = known.filter(x => x.m === at).slice(0, 3);
  if (goes.length === 3) for (const e of p.ex) {
    if (goes.some(x => x.h.ids.has(e[0]))) continue;
    const alt = o.rows.find(r => r[2] === lib[e[0]]?.[2] && !used.has(r[0]) && o.can(r[0])), i = ex.indexOf(e);
    if (alt) { used.add(alt[0]); ex[i] = o.line(alt); note = note || `Swapped out ${e[1].toLowerCase()}, since you usually leave it out.`; }
    else { ex.splice(i, 1); ex.push(e); }
  }
  // Sore areas come out of whatever was picked, and the gaps are filled from the rest of the plan
  const hit = sore.filter(a => AREA_NAME[a]);
  if (hit.length) {
    const n = ex.length; ex = ex.filter(e => !hit.includes(areaOf(e, lib)));
    for (const e of sessions.flatMap(s => s.ex)) { if (ex.length >= n) break; if (!used.has(e[0]) && !hit.includes(areaOf(e, lib)) && !(o.oneJump && o.jump(e[0]) && ex.some(x => o.jump(x[0])))) { used.add(e[0]); ex.push(e); } }
    const names = hit.map(a => AREA_NAME[a]).join(", ").replace(/, ([^,]*)$/, " and $1");
    if (ex.length < 3) return { p: easy(), why: `Your ${names} ${hit.length > 1 || hit[0] === "legs" ? "are" : "is"} sore, so keep it easy today.` };
    why = `Your ${names} ${hit.length > 1 || hit[0] === "legs" ? "are" : "is"} sore, so this leaves ${hit.length > 1 || hit[0] === "legs" ? "them" : "it"} alone.`;
  }
  // Usually finishing well short: cut to about what gets done
  const last = known.filter(x => x.m >= 0).slice(0, 3), all = ex.length;
  if (last.length === 3 && !o.full) {
    const r = last.reduce((t, x) => t + Math.min(1, x.h.ids.size / sessions[x.m].ex.length), 0) / 3, n = Math.max(3, Math.ceil(r * all));
    if (r < .7 && n < all) { ex = ex.slice(0, n); note = `Kept to ${n} exercises, about what you've been finishing.`; }
  }
  return { p: { ...p, name: hit.length ? mainName(ex, lib, p.name) : p.name, ex }, why, note, all };
}
function mainName(ex, lib, name) { const a = mainArea(shares(ex, lib)); return { legs: "Legs", upper: "Upper body", core: "Core and balance" }[a] || name; }
