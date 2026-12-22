// Clip coach: measures a surfer's movement from pose landmarks tracked on their own phone, then turns it into
// plain feedback, drills and gym picks. Works with no server. The AI coach adds to it when it's switched on.
// Frames: [{ t: ms, lm: [[x, y, visibility] x 33] (0 to 1) or null }]. dims: [video width, video height].

const D = 180 / Math.PI;
const median = a => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function angle(a, b, c) { const v1 = [a.x - b.x, a.y - b.y], v2 = [c.x - b.x, c.y - b.y], n = Math.hypot(...v1) * Math.hypot(...v2); return n ? Math.acos(Math.max(-1, Math.min(1, (v1[0] * v2[0] + v1[1] * v2[1]) / n))) * D : 180; }

// One frame's body measures, or null when the body isn't clear enough
export function measure(lm, w, h) {
  if (!lm) return null;
  const P = i => ({ x: lm[i][0] * w, y: lm[i][1] * h, v: lm[i][2] ?? 1 });
  const core = [11, 12, 23, 24, 25, 26, 27, 28].map(P);
  if (core.filter(p => p.v > 0.4).length < 6) return null;
  const vis = lm.filter(l => (l[2] ?? 1) > 0.5).map(l => l[1]);
  const size = vis.length ? (Math.max(...vis) - Math.min(...vis)) : 0;
  const left = [11, 23, 25, 27].reduce((s, i) => s + P(i).v, 0) >= [12, 24, 26, 28].reduce((s, i) => s + P(i).v, 0);
  const s = i => P(left ? i : i + 1);
  const sh = s(11), hip = s(23), kn = s(25), an = s(27);
  const midSh = { x: (P(11).x + P(12).x) / 2, y: (P(11).y + P(12).y) / 2 }, midHip = { x: (P(23).x + P(24).x) / 2, y: (P(23).y + P(24).y) / 2 };
  const dx = midSh.x - midHip.x, dy = midSh.y - midHip.y;
  const torso = Math.atan2(Math.abs(dx), -dy) * D; // 0 upright, 90 flat, above 90 head lower than hips
  const kneeL = angle(P(23), P(25), P(27)), kneeR = angle(P(24), P(26), P(28));
  const leg = (dist(P(23), P(25)) + dist(P(25), P(27)) + dist(P(24), P(26)) + dist(P(26), P(28))) / 2;
  const stance = leg ? dist(P(27), P(28)) / leg : 0;
  const ear = P(left ? 7 : 8), nose = P(0);
  const head = ear.v > 0.3 && nose.v > 0.3 ? Math.atan2(nose.y - ear.y, Math.abs(nose.x - ear.x) || 1) * D : null; // degrees below level
  const hipY = (P(23).y + P(24).y) / 2, armsLow = P(15).y > hipY && P(16).y > hipY;
  const shin = (dist(P(25), P(27)) + dist(P(26), P(28))) / 2;
  const kneeDown = [[25, 27], [26, 28]].some(([k, a]) => P(k).y > P(a).y - shin * 0.25) && torso > 25;
  return { size, torso, knee: Math.min(kneeL, kneeR), stance, head, armsLow, kneeDown, hipAboveKnee: hip.y < kn.y, footBelowKnee: an.y > kn.y, sh, hip, kn, an, nose, ear, leg };
}

// Whole-clip measures and the moments worth showing
export function analyse(frames, dims, where = "land") {
  const [w, h] = dims, all = frames.map(f => ({ t: f.t, m: measure(f.lm, w, h) }));
  const got = all.filter(f => f.m), found = frames.length ? got.length / frames.length : 0;
  const size = median(got.map(f => f.m.size)) || 0;
  const standing = got.filter(f => f.m.torso < 70 && f.m.hipAboveKnee && f.m.footBelowKnee && f.m.knee > 60);
  const lying = got.filter(f => f.m.torso > 75);
  const out = { frames: frames.length, found: +found.toFixed(2), size: +size.toFixed(2), standing: standing.length, lying: lying.length, at: {} };
  if (standing.length >= 3) {
    out.knee = Math.round(median(standing.map(f => f.m.knee)));
    out.torso = Math.round(median(standing.map(f => f.m.torso)));
    out.stance = +median(standing.map(f => f.m.stance)).toFixed(2);
    const hd = standing.map(f => f.m.head).filter(x => x != null); if (hd.length >= 3) out.head = Math.round(median(hd));
    out.armsLow = +(standing.filter(f => f.m.armsLow).length / standing.length).toFixed(2);
    const pick = (fn) => standing.reduce((b, f) => (fn(f) > fn(b) ? f : b), standing[0]).t;
    out.at.stiff = pick(f => f.m.knee); out.at.hunch = pick(f => f.m.torso); out.at.narrow = pick(f => -f.m.stance); out.at.wide = pick(f => f.m.stance);
    if (out.head != null) out.at.eyes = pick(f => f.m.head ?? -99);
    out.at.arms = (standing.find(f => f.m.armsLow) || standing[0]).t;
    out.at.stance = standing[standing.length >> 1].t;
  }
  // Pop-up: from the last frame lying on the board to the first frame standing in a stance
  if (lying.length >= 2 && standing.length >= 2) {
    const firstUp = standing.find(f => f.t > lying[0].t && f.m.stance > 0.35 && f.m.torso < 55 && f.m.knee > 80);
    if (firstUp) {
      const lastDown = [...lying].reverse().find(f => f.t < firstUp.t);
      out.pop = +((firstUp.t - lastDown.t) / 1000).toFixed(2);
      out.knees = got.some(f => f.t > lastDown.t && f.t < firstUp.t && f.m.kneeDown);
      out.at.pop = lastDown.t; out.at.knees = (got.find(f => f.t > lastDown.t && f.t < firstUp.t && f.m.kneeDown) || lastDown).t;
    }
  }
  out.confidence = confidence(out, where);
  return out;
}

export function confidence(m, where) {
  let c = m.found >= 0.7 && m.size >= 0.35 ? "high" : m.found >= 0.45 && m.size >= 0.18 ? "medium" : "low";
  if (where === "surf" && c === "high") c = "medium";
  return c;
}

// What each finding means and what builds it. gym ids come from the app's exercise library.
export const FIX = {
  stiff: { fix: "Bend your knees more. Aim for a low, springy stance with your knees about halfway bent.", drill: "Pop up and hold a low stance for 3 seconds, 10 times.", gym: ["goblet", "bwsquat", "splitsq", "ankle"], ghost: "knee" },
  hunch: { fix: "Chest up. Bend at your knees and ankles, not at your waist.", drill: "Stance holds with a broomstick along your back: head, upper back and hips touching it.", gym: ["rdl", "sldl", "tspine", "plank"], ghost: "torso" },
  narrow: { fix: "Feet wider, a bit more than shoulder-width, so you're stable.", drill: "Tape two lines on the floor at your stance width and pop up onto them.", gym: ["splitsq", "hipopen", "slbalance"], ghost: "narrow" },
  wide: { fix: "Feet a little closer, about shoulder-width, so you can shift your weight.", drill: "Tape two lines on the floor at your stance width and pop up onto them.", gym: ["slbalance", "ankle", "hipopen"], ghost: "wide" },
  eyes: { fix: "Look where you want to go, not down at your feet or board.", drill: "Pick a target ahead and keep your eyes on it through every pop-up or turn.", gym: ["crossstep", "slbalance"], ghost: "eyes" },
  arms: { fix: "Hands up and out in front for balance, with your front hand leading.", drill: "Stance holds and skate pumps with your front hand pointing where you're going.", gym: ["chop", "tspine", "rotthrow"], ghost: "arms" },
  slow: { fix: "Get up faster: hands under your chest, then one quick move to your feet.", drill: "10 pop-ups on land against a 1-second count.", gym: ["popup", "expush", "popupburpee"], ghost: null },
  knees: { fix: "A knee touched down on the way up. Work towards one smooth move from chest to feet.", drill: "Pop-ups from a push-up position, no knees, 3 sets of 8.", gym: ["popup", "expush", "pushup"], ghost: "knee" }
};

// Plain feedback from the measures. Each line says what was seen; nothing is guessed when it wasn't measured.
export function feedback(m) {
  const good = [], fix = [];
  if (m.knee != null) {
    if (m.knee > 160) fix.push(["stiff", `Your legs were nearly straight (knees at about ${m.knee}°).`]);
    else good.push(`Good knee bend in your stance (about ${m.knee}°).`);
  }
  if (m.torso != null) {
    if (m.torso > 50 && (m.knee == null || m.knee > 120)) fix.push(["hunch", `You bent over at the waist (chest about ${m.torso}° forward).`]);
    else good.push("Chest up and balanced over your feet.");
  }
  if (m.stance != null) {
    if (m.stance < 0.5) fix.push(["narrow", "Your feet were close together."]);
    else if (m.stance > 1.3) fix.push(["wide", "Your feet were very wide apart."]);
    else good.push("Feet a good width apart.");
  }
  if (m.head != null) {
    if (m.head > 40) fix.push(["eyes", "Your head was tipped down, looking at your feet."]);
    else good.push("Head up, looking ahead.");
  }
  if (m.armsLow != null && m.armsLow > 0.6) fix.push(["arms", "Your hands hung below your hips most of the time."]);
  if (m.pop != null) {
    if (m.knees) fix.unshift(["knees", "A knee touched down during the pop-up."]);
    if (m.pop >= 1.3) fix.unshift(["slow", `The pop-up took about ${m.pop} seconds.`]);
    else good.unshift(`Quick pop-up: about ${m.pop} seconds${m.knees ? "" : ", no knees"}.`);
  }
  return { good: good.slice(0, 3), fix: fix.slice(0, 3).map(([k, seen]) => ({ k, seen, ...FIX[k] })) };
}

// A short text summary for the AI coach, so it can use what was measured
export function metricsText(m) {
  const l = [`Body tracked in ${Math.round(m.found * 100)}% of frames; body about ${Math.round(m.size * 100)}% of the frame height.`];
  if (m.knee != null) l.push(`Stance: knee angle about ${m.knee} degrees (180 = straight), chest lean about ${m.torso} degrees from upright, feet apart ${m.stance} x leg length${m.head != null ? `, head tipped ${m.head} degrees below level` : ""}${m.armsLow > 0.6 ? ", hands below hips most of the time" : ""}.`);
  if (m.pop != null) l.push(`Pop-up from lying to standing took about ${m.pop} s${m.knees ? ", a knee touched down" : ""}.`);
  return l.join(" ");
}
