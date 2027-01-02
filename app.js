// Surf Fit Coach — plan, logging and live camera form coaching for surfers.
import { COACHES, LOOK_OPTIONS, coachById, line, avatar } from "./coaches.js";
import { DEMOS, demoFor, drawDemo, poseAt } from "./demo.js";
import * as acct from "./account.js?v=4";
import { LV, SRC, SK, CP, LEVELTXT, TAGS, BREAKS, REGION_WORDS } from "./pathway.js";
import { pickFor, searchUrl } from "./videos.js?v=5";
import { pickToday } from "./pick.js?v=1";
import { analyse, feedback, metricsText, measure, FIX } from "./clips.js?v=1";
const MP = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";

/* ---------------- Surf coach switch ----------------
   false = fitness for surfers only. true = the surf coach is back: Pathway tab, surf week, surf and skate log,
   Clip coach and the surf-skill questions in setup. Nothing is deleted while it's off: saved pathway progress,
   surf logs and clips stay on the phone and keep syncing (SYNC_KEYS in account.js), ready for when it's on. */
const SURF_COACH = false;
// Spoken voice: false = the app never speaks (no greeting, mentor lines or workout cues, and no voice settings), whatever a phone has saved.
// Anything that was only spoken shows as text instead. Beeps stay. Turn back on once the real mentor voices are ready.
const VOICE = false;

const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// Opening the app with #first-page on the address always starts at the welcome screen, like a brand new person.
// It keeps its answers in memory only and has no account, so what's saved on the phone is never read, changed or synced.
const FRESH = location.hash === "#first-page", tryOut = new Map();
addEventListener("hashchange", () => { if (FRESH !== (location.hash === "#first-page")) location.reload(); });
const acctOn = () => !FRESH && acct.enabled();
const store = {
  get(k, d) { if (FRESH) return tryOut.has(k) ? JSON.parse(tryOut.get(k)) : d; try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { if (FRESH) { tryOut.set(k, JSON.stringify(v)); return; } try { localStorage.setItem(k, JSON.stringify(v)); } catch {} if (acct.SYNC_KEYS.includes(k)) { try { localStorage.setItem("sfc-updated", String(Date.now())); } catch {} queuePush(); } }
};
/* ---------------- Account and cloud save ---------------- */
let acctUser = null, pushT = 0, acc = null;
const snapshot = () => Object.fromEntries(acct.SYNC_KEYS.map(k => [k, store.get(k, null)]));
function queuePush() { if (!acctUser) return; clearTimeout(pushT); pushT = setTimeout(() => acct.push(snapshot(), +localStorage.getItem("sfc-updated") || Date.now()).catch(() => {}), 2000); }
// After sign-in: newer cloud copy wins and reloads once; otherwise this phone's copy is saved up.
async function syncAfterSignIn() {
  const cloud = await acct.pull().catch(() => null), local = +localStorage.getItem("sfc-updated") || 0;
  if (cloud && cloud.data && Date.parse(cloud.updated_at) > local) {
    for (const k of acct.SYNC_KEYS) { const v = cloud.data[k]; if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); }
    localStorage.setItem("sfc-updated", String(Date.parse(cloud.updated_at)));
    if (!sessionStorage.getItem("sfc-synced")) { sessionStorage.setItem("sfc-synced", "1"); location.reload(); return true; }
  } else if (localStorage.getItem("sfc-profile")) await acct.push(snapshot(), local || Date.now()).catch(() => {});
  return false;
}

/* ---------------- Coach ---------------- */
let coachSel = store.get("sfc-coach", null);
const C = () => coachById(coachSel?.id || "tia");
const myLook = () => ({ ...(C().look || {}), ...(coachSel?.look || {}) });

/* ---------------- Recorded coach voices (from ElevenLabs, when present) ---------------- */
let AUD = null; fetch("audio/manifest.json").then(r => r.json()).then(j => { AUD = j; }).catch(() => {});
const aEl = new Audio(); let aq = [], aId = "";
function hasClips(keys, id = C().id) { const m = AUD?.[id]; return !!m && keys.every(k => m[k]); }
function nextClip() { const k = aq.shift(); if (!k) return; aEl.src = `audio/${aId}/${k}.mp3`; aEl.onended = nextClip; aEl.play().catch(() => {}); }
function playKeys(keys, id = C().id) { if (!VOICE) return; aEl.pause(); aq = keys.slice(); aId = id; nextClip(); }
// Speak recorded clips if this coach has them all, otherwise fall back to the phone voice.
function sayK(keys, text, force) { if (!VOICE) return; if (hasClips(keys)) { try { speechSynthesis.cancel(); } catch {} playKeys(keys); } else say(text, force); }

/* ---------------- Plan ---------------- */
// [id, name, sets, reps, rest seconds, live coach key or null, cue]
// AI coach server (see worker/README.md). Leave empty until it's deployed; then gear photos, space scans and clip feedback switch on.
const AI_API = "https://wayfinder-ai-coach.nolanhnz.workers.dev";
const GEAR_API = AI_API ? AI_API + "/gear" : "";
async function readGear(dataUrl) {
  if (!GEAR_API || !ob) return;
  ob.gearMsg = "Checking your photo for gear..."; drawOnb();
  try {
    const r = await fetch(GEAR_API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image: dataUrl }) });
    if (!r.ok) throw 0;
    const { gear = [], seen = "" } = await r.json();
    if (!ob) return;
    ob.a.gear = [...new Set([...(ob.a.gear || []).filter(g => g !== "Just my body" || !gear.length), ...gear])];
    ob.gearMsg = gear.length ? `Spotted: ${seen || gear.join(", ")}. I've ticked ${gear.join(", ")} for you.` : "I couldn't spot any gear in that one. Your ticked gear still counts.";
  } catch { if (ob) ob.gearMsg = "Couldn't read that photo right now. Your ticked gear still counts."; }
  if (ob) drawOnb();
}
let PLAN = [
  { d: "Mon", name: "Lower power + legs", ex: [
    ["boxjump", "Box jumps or jump squats", 4, "5", 90, "squat", "Land soft, full reset each rep."],
    ["squat", "Back squat or trap bar deadlift", 4, "5", 120, "squat", "Heavy. Drive up fast."],
    ["lunge", "Walking lunges", 3, "10/side", 60, null, "Long stride, chest up."],
    ["rdl", "Romanian deadlift", 3, "10", 60, "hinge", "Hinge, soft knees, flat back."]] },
  { d: "Tue", name: "Upper power + paddle", ex: [
    ["slam", "Med ball slams", 4, "5", 60, null, "Reach tall, slam hard."],
    ["expush", "Explosive push-ups", 4, "5", 60, "pushup", "Hands leave the floor."],
    ["pullup", "Pull-ups", 4, "6-8", 90, null, "Full hang to chin over bar."],
    ["row", "Dumbbell row", 3, "10-12", 60, null, "Pull to the hip."],
    ["dbpress", "Dumbbell bench press", 3, "10-12", 60, null, "Control down, push fast."]] },
  { d: "Wed", name: "Surf + mobility", rest: true, ex: [] },
  { d: "Thu", name: "Lower + rotation", ex: [
    ["broad", "Broad jumps", 4, "5", 90, null, "Stick the landing."],
    ["popup", "Surf pop-ups", 3, "8", 60, "popup", "Snap to stance, chest up."],
    ["goblet", "Goblet squat", 3, "10", 60, "squat", "Sit deep between the knees."],
    ["sldl", "Single-leg RDL", 3, "8/side", 60, "hinge", "Balance and hamstrings."],
    ["chop", "Cable woodchops", 3, "10/side", 45, null, "Rotate through the trunk."]] },
  { d: "Fri", name: "Upper size", ex: [
    ["pullup2", "Pull-ups or lat pulldown", 4, "8-12", 75, null, "Slow on the way down."],
    ["incline", "Incline dumbbell press", 4, "8-12", 75, null, "Upper chest."],
    ["pushup", "Push-ups to finish", 3, "max", 60, "pushup", "Straight body line."],
    ["lateral", "Lateral raises", 3, "12-15", 45, null, "Light, strict."]] },
  { d: "Sat", name: "Long surf", rest: true, ex: [] },
  { d: "Sun", name: "Full rest", rest: true, ex: [] }
];

/* ---------------- Plan builder: makes the week from the user's answers ---------------- */
// [id, name, category, equipment (gym|db|bands|bar|medball|cardio|box|body), sets, reps, rest s, live key, cue, kind (power|strength|size)]
const LIB = [
 ["boxjump","Box jumps","lowerPower","box",4,"5",90,"squat","Land soft, full reset each rep.","power"],
 ["jumpsq","Jump squats","lowerPower","body",4,"6",75,"squat","Explode up, land quiet.","power"],
 ["broad","Broad jumps","lowerPower","body",4,"5",90,null,"Stick the landing like an air.","power"],
 ["bounds","Lateral bounds","lowerPower","body",3,"6/side",60,null,"Jump sideways, stick on one leg.","power"],
 ["kbswing","Kettlebell swings","lowerPower","db",4,"12",60,"hinge","Snap the hips, arms just guide.","power"],
 ["trapdl","Trap bar deadlift","lowerStrength","gym",4,"5",120,"hinge","Heavy. Drive up fast.","strength"],
 ["backsq","Back squat","lowerStrength","gym",4,"5",120,"squat","Brace, sit deep, drive up.","strength"],
 ["goblet","Goblet squat","lowerStrength","db",3,"10",60,"squat","Sit deep between the knees.","size"],
 ["splitsq","Bulgarian split squat","lowerStrength","db",3,"8/side",60,null,"Front knee tracks over toes. Bottom-turn strength.","strength"],
 ["rdl","Romanian deadlift","lowerStrength","db",3,"10",60,"hinge","Hinge, soft knees, flat back.","size"],
 ["sldl","Single-leg RDL","lowerStrength","body",3,"8/side",60,"hinge","Balance and hamstrings.","strength"],
 ["bwsquat","Tempo bodyweight squat","lowerStrength","body",3,"15",45,"squat","3 seconds down, fast up.","size"],
 ["bandsq","Banded squat","lowerStrength","bands",3,"15",45,"squat","Push the knees out against the band.","size"],
 ["pullup","Pull-ups","upperPull","bar",4,"6-8",90,null,"Full hang to chin over bar. Paddle power.","strength"],
 ["latpd","Lat pulldown","upperPull","gym",4,"8-12",75,null,"Pull elbows to ribs.","size"],
 ["dbrow","Dumbbell row","upperPull","db",3,"10",60,null,"Pull to the hip.","size"],
 ["bandrow","Band row","upperPull","bands",3,"15",45,null,"Squeeze the shoulder blades.","size"],
 ["invrow","Inverted row (table or bar)","upperPull","body",3,"10",60,null,"Body straight, chest to the edge.","strength"],
 ["expush","Explosive push-ups","upperPush","body",4,"5",60,"pushup","Hands leave the floor. Pop-up power.","power"],
 ["pushup","Push-ups","upperPush","body",3,"12",60,"pushup","Straight body line, chest to the floor.","size"],
 ["dbpress","Dumbbell bench press","upperPush","db",3,"10",60,null,"Control down, push fast.","size"],
 ["incline","Incline dumbbell press","upperPush","db",3,"10",60,null,"Upper chest.","size"],
 ["bandpress","Band chest press","upperPush","bands",3,"15",45,null,"Punch forward, slow return.","size"],
 ["paddlepull","Band paddle pulls","paddle","bands",3,"60 s",45,null,"Lie face down, alternate arms like paddling.","strength"],
 ["swimmer","Prone swimmers","paddle","body",3,"12",45,null,"Lift chest, sweep arms like a stroke.","strength"],
 ["facepull","Band pull-aparts and face pulls","paddle","bands",3,"15",45,null,"Shoulder health for paddling.","size"],
 ["rowerg","Row intervals","paddle","cardio",1,"10 min",60,null,"30 s hard, 30 s easy.","strength"],
 ["chinup","Chin-ups","paddle","bar",4,"6-10",90,null,"Full hang to chest at the bar. The base of paddle strength.","strength"],
 ["pronepd","Prone cable pulldown","paddle","gym",3,"10-12",60,null,"Lie face down on a bench in front of the cable, chest up, pull elbows to your ribs. Closest gym move to the paddle angle.","size"],
 ["incrow","Incline prone dumbbell row","paddle","db",3,"10",60,null,"Chest on a bench at 30 degrees, pull to the hips, squeeze at the top.","size"],
 ["strarm","Straight-arm cable pulldown","paddle","gym",3,"12",60,null,"Arms long, sweep the bar down to your thighs like the catch and pull of a stroke.","strength"],
 ["bandburst","Band paddle bursts","paddle","bands",6,"30 s",30,null,"Face down on a bench or Swiss ball, band anchored ahead. Paddle flat out, alternate arms, long reach.","power"],
 ["superman","Superman holds","paddle","body",3,"20 s",30,null,"Chest, arms and legs off the floor. This is your paddle position, so own it.","strength"],
 ["cobra","Cobra lifts","paddle","body",3,"12",30,null,"Hands by your ribs, lift the chest with your back, not your arms. Keeps your chest up when you paddle.","strength"],
 ["ytw","Prone Y-T-W raises","paddle","db",3,"8 each",45,null,"Face down on an incline bench, light weights, thumbs up. Shoulders that last.","strength"],
 ["skierg","Ski erg or row: 20 on, 10 off","paddle","cardio",1,"8 rounds",60,null,"20 s flat out, 10 s easy. Short and hard, like sprinting for a set wave.","power"],
 ["swimsprint","Freestyle sprints","paddle","pool",8,"25 m",30,null,"Flat out for 25 m, rest, go again. High elbow, long reach.","power"],
 ["paddleswim","Swim with hand paddles","paddle","pool",4,"100 m",45,null,"Hand paddles add pull. Long, smooth strokes.","strength"],
 ["popup","Surf pop-ups","popup","body",3,"8",60,"popup","Snap to stance, chest up, no knees.","power"],
 ["popupburpee","Pop-up burpees","popup","body",3,"8",60,"popup","Land in your surf stance every rep.","power"],
 ["medslam","Med ball slams","rotation","medball",4,"6",60,null,"Reach tall, slam hard.","power"],
 ["rotthrow","Rotational med ball throws","rotation","medball",3,"8/side",60,null,"Power from the hips, like a snap.","power"],
 ["chop","Cable or band woodchops","rotation","bands",3,"10/side",45,null,"Rotate through the trunk. Top turns.","strength"],
 ["russian","Russian twists","rotation","body",3,"20",45,null,"Rotate shoulders, not just arms.","strength"],
 ["plank","Plank","core","body",3,"45 s",45,null,"Squeeze glutes, ribs down.","strength"],
 ["deadbug","Dead bugs","core","body",3,"10/side",45,null,"Low back stays flat.","strength"],
 ["kneeraise","Hanging knee raises","core","bar",3,"12",45,null,"Curl the hips up, no swinging.","strength"],
 ["copen","Copenhagen plank","core","body",3,"20 s/side",45,null,"Inner thigh strength for carves.","strength"],
 ["slbalance","Single-leg balance reach","balance","body",3,"8/side",30,null,"Stay tall, reach long. Board control.","strength"],
 ["crossstep","Cross-step footwork drill","balance","body",3,"60 s",30,null,"Walk a taped line without looking down.","strength"],
 ["calf","Single-leg calf raises","balance","body",3,"12/side",45,null,"Full stretch, pause at the top. Ankle strength.","strength"],
  ["lbcross","Longboard cross-step walk","longboard","body",3,"6 lengths",30,null,"Tape a 9 ft board on the floor. Cross one foot over the other to the nose, then back. Eyes ahead, soft knees, quiet arms.","strength"],
  ["hang5","Hang five holds","longboard","body",3,"20 s/side",30,null,"Front toes over a step edge, weight forward, knees soft, chest tall. Your noseriding stance.","strength"],
  ["dropknee","Drop-knee lunge turns","longboard","body",3,"8/side",45,"lunge","Back knee tucks in behind the front knee, shoulders turn, drive up. The longboard turn shape.","strength"],
  ["soleus","Bent-knee calf raises","longboard","body",3,"15/side",30,"calf","Knees bent like your trim stance. Ankles that hold you on the nose.","strength"],
  ["toegrip","Towel toe grips and arch lifts","longboard","body",2,"30 s/side",20,null,"Scrunch a towel with your toes, then lift your arch. Stronger feet for footwork.","strength"],
  ["lbpivot","Step-back pivot drill","longboard","body",3,"6/side",30,null,"Step back to the tail, sink low, swing the shoulders to pivot, step forward again. Smooth, no rush.","strength"],
 ["ankle","Knee-to-wall ankle mobility","mobility","body",2,"10/side",30,null,"Drive the knee past the toes, heel down.","strength"],
 ["hipopen","90/90 hip switches","mobility","body",2,"8/side",30,null,"Open hips for low stances.","strength"],
 ["tspine","Thoracic rotations","mobility","body",2,"10/side",30,null,"Rotation for turns and paddling.","strength"],
 ["circuit","Finisher: swings, burpees, mountain climbers","conditioning","body",1,"10 min",60,null,"40 s on, 20 s off.","power"],
 ["burpee","Burpees","conditioning","body",4,"10",45,null,"Chest to floor, jump at the top.","power"],
 ["climber","Mountain climbers","conditioning","body",3,"40 s",30,null,"Hips low, knees fast.","power"],
 ["bikeint","Bike or rower sprints","conditioning","cardio",1,"8 x 20 s",60,null,"All out 20 s, easy 40 s.","power"],
 ["sled","Sled push","conditioning","gym",4,"20 m",90,null,"Low angle, drive the legs.","power"],
 ["dbcomplex","Dumbbell complex","conditioning","db",3,"6 each",90,null,"Deadlift, row, clean, press, squat. No putting it down.","power"],
 ["skater","Skater hops","conditioning","body",3,"30 s",30,null,"Side to side, stick each one.","power"],
 ["zone2","Easy run, bike or swim","conditioning","body",1,"20-40 min",0,null,"Conversational pace. Builds the engine.","strength"]
];
const SESS = {
  lower: ["Lower power + legs", ["lowerPower", "lowerStrength", "lowerStrength", "balance", "core", "mobility", "lowerPower", "core", "balance"]],
  upper: ["Upper power + paddle", ["upperPush", "upperPull", "paddle", "upperPush", "upperPull", "core", "paddle", "rotation", "mobility"]],
  rotation: ["Lower + rotation", ["lowerPower", "rotation", "lowerStrength", "rotation", "balance", "core", "popup", "mobility", "lowerStrength"]],
  full: ["Full body surf strength", ["lowerPower", "upperPull", "lowerStrength", "upperPush", "rotation", "core", "paddle", "balance", "mobility"]],
  skills: ["Surf skills + conditioning", ["popup", "balance", "rotation", "lowerPower", "core", "paddle", "conditioning", "mobility", "balance"]],
  mobility: ["Mobility + core", ["mobility", "mobility", "core", "balance", "core", "mobility", "balance", "core", "mobility"]],
  size: ["Upper size + paddle", ["upperPull", "upperPush", "upperPull", "upperPush", "paddle", "core", "rotation", "paddle", "mobility"]],
  paddle: ["Paddle speed", ["paddle", "paddle", "upperPull", "paddle", "paddle", "core", "paddle", "paddle", "mobility"]]
};
const WEEK = { 1: [["full"]], 2: [["lower"], ["upper"]], 3: [["lower"], ["upper"], ["rotation"]], 4: [["lower"], ["upper"], ["rotation"], ["size"]], 5: [["lower"], ["upper"], ["skills"], ["rotation"], ["size"]], 6: [["lower"], ["upper"], ["skills"], ["rotation"], ["size"], ["mobility"]], 7: [["lower"], ["upper"], ["skills"], ["rotation"], ["size"], ["mobility"], ["mobility"]] };
const DAYSET = { 1: [0], 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5], 7: [0, 1, 2, 3, 4, 5, 6] };
const DN = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
function gearSet(p) {
  const g = (p || {}).gear || [], eq = new Set(["body"]);
  if (g.includes("Full gym")) ["gym", "db", "bands", "bar", "medball", "cardio", "box"].forEach(x => eq.add(x));
  const GEAR = { "Dumbbells or kettlebells": "db", "Resistance bands": "bands", "Pull-up bar": "bar", "Medicine ball": "medball", "Rower, bike or ski erg": "cardio", "Box, bench or step": "box", "Pool or ocean swims": "pool" };
  for (const k in GEAR) if (g.includes(k)) eq.add(GEAR[k]);
  if (ageBand(p) === "kid") { for (const x of [...eq]) if (!["body", "bands", "pool", "db"].includes(x)) eq.delete(x); }
  return eq;
}
// Age groups, matched to the Surfing NZ divisions. Old answers from before Dec 2026 map to the nearest new group.
const AGE_OLD = { "Under 13": "Under 12", "13 to 17": "15 to 17", "18 to 29": "18 to 34", "30 to 44": "35 to 44", "45 to 59": "45 to 54", "60+": "55+" };
function ageBand(p) {
  const a = AGE_OLD[(p || {}).age] || (p || {}).age;
  return { "Under 12": "kid", "12 to 14": "spurt", "15 to 17": "teen", "45 to 54": "master", "55+": "senior" }[a] || "adult";
}
const JUMPS = ["boxjump", "jumpsq", "broad", "bounds", "skater"];
function buildPlan(p) {
  const g = p.gear || [];
  const eq = new Set(["body"]);
  if (g.includes("Full gym")) ["gym", "db", "bands", "bar", "medball", "cardio", "box"].forEach(x => eq.add(x));
  const GEAR = { "Dumbbells or kettlebells": "db", "Resistance bands": "bands", "Pull-up bar": "bar", "Medicine ball": "medball", "Rower, bike or ski erg": "cardio", "Box, bench or step": "box", "Pool or ocean swims": "pool" };
  for (const k in GEAR) if (g.includes(k)) eq.add(GEAR[k]);
  const band = ageBand(p), young = band === "kid", spurt = band === "spurt", teen = band === "teen" || spurt, older = band === "master" || band === "senior", senior = band === "senior";
  if (young) { const keep = ["body", "bands", "pool", "db"].filter(x => eq.has(x)); eq.clear(); keep.forEach(x => eq.add(x)); eq.add("body"); }
  const goals = new Set(p.goals || []), boost = pickBoosts(p);
  if (older && !boost.includes("mobility")) boost.push("mobility"); if (older) boost.push("balance", "lowerPower"); if (spurt && !boost.includes("mobility")) boost.unshift("mobility");
  if (!(p.focus === "Just getting super fit")) boost.push(...breakBoost(p));
  const wk = (p.weak || "").toLowerCase();
  if (/breath|cardio|fitness|puff|stamina|engine/.test(wk)) boost.unshift("conditioning");
  if (/upper|arm|chest|shoulder|push/.test(wk)) boost.unshift("upperPush", "upperPull");
  if (/paddle/.test(wk)) boost.unshift("paddle");
  if (/pop.?up|slow to my feet/.test(wk)) boost.unshift("popup");
  if (/leg|squat|knee/.test(wk)) boost.unshift("lowerStrength");
  if (/core|abs|back/.test(wk)) boost.unshift("core");
  if (/stiff|tight|mobil|flex/.test(wk)) boost.unshift("mobility"); if (/duck/.test(wk)) boost.unshift("paddle", "upperPush"); if (/bottom/.test(wk)) boost.unshift("lowerStrength"); if (/overall|strength/.test(wk)) boost.unshift("lowerStrength", "upperPull", "upperPush"); if (/balance|wobbl/.test(wk)) boost.unshift("balance"); if (/weight|lean|fat/.test(wk)) boost.unshift("conditioning");
  if (/backhand|turn|snap|cutback/.test(wk)) boost.unshift("rotation");
  const n = { "15 minutes": 3, "30 minutes": 4, "45 minutes": 6, "60 minutes": 7, "90 minutes": 9 }[p.length] || 6;
  const days = Math.min(7, Math.max(1, parseInt(p.days, 10) || 3)), beginner = p.skillLevel === "Beginner" || p.level === "Beginner";
  const fit = p.focus === "Just getting super fit";
  if (fit || goals.has("Get super fit") || goals.has("Cardio and endurance") || goals.has("General fitness")) boost.unshift("conditioning");
  const FITNAME = { lower: "Legs + power", upper: "Upper body", rotation: "Full body + core", full: "Full body", skills: "Conditioning", size: "Upper body size", mobility: "Mobility + core", paddle: "Pull strength + engine" };
  const SWAP = { popup: "conditioning", paddle: "upperPull", balance: "core" };
  const plan = DN.map(d => ({ d, name: fit ? "Rest or active recovery" : "Surf or rest", rest: true, ex: [] }));
  const week = WEEK[days].map(x => x[0]);
  if (boost.includes("paddle") && days >= 2) { const at = week.indexOf("size") >= 0 ? week.indexOf("size") : week.indexOf("upper"); if (at >= 0) week[at] = "paddle"; }
  week.forEach((type, wi) => {
    let [title, slotsBase] = SESS[type];
    if (fit) { title = FITNAME[type]; slotsBase = slotsBase.map(c => SWAP[c] || c); }
    const slots = [...new Set([...[...new Set(boost)].slice(0, 3), ...slotsBase])].concat(slotsBase).slice(0, 40);
    const used = new Set(), ex = type === "paddle" && !fit ? paddleSession(p) : [];
    // Clip focus: up to 2 exercises from a clip review lead each session until it ends
    if (SURF_COACH && !(type === "paddle" && !fit) && p.clipFocus && p.clipFocus.until >= ymd(now)) {
      const fids = p.clipFocus.ids.filter(i => LIBBY[i] && eq.has(LIBBY[i][3]) && !(p.space?.avoid || []).includes(i));
      for (let k = 0; k < Math.min(2, fids.length); k++) {
        const id = fids[(wi * 2 + k) % fids.length]; if (used.has(id)) continue; used.add(id);
        let [, name, , , sets, reps, rest, live, cue] = LIBBY[id]; if (beginner || young || spurt) sets = Math.max(2, sets - 1);
        ex.push([id, name, sets, reps, rest, live, cue]);
      }
    }
    for (const cat of type === "paddle" && !fit ? [] : slots) {
      if (ex.length >= n) break;
      const opts = LIB.filter(x => x[0] !== "circuit" && x[2] === cat && eq.has(x[3]) && !used.has(x[0]) && !(p.space?.avoid || []).includes(x[0]) && !(young && x[9] === "power" && x[2] === "lowerStrength") && !(senior && JUMPS.includes(x[0])) && !((spurt || young) && JUMPS.includes(x[0]) && ex.some(e => JUMPS.includes(e[0]))));
      if (!opts.length) continue;
      const pick = opts[(wi + ex.length) % opts.length]; used.add(pick[0]);
      let [id, name, , , sets, reps, rest, live, cue, kind] = pick;
      if (beginner || young || spurt) sets = Math.max(2, sets - 1);
      if (n <= 3) sets = Math.min(sets, 3);
      if (young && pick[3] === "db") cue += " Light weight, with an adult watching.";
      if (goals.has("Build muscle") && kind !== "power" && /^\d+$/.test(reps)) reps = "8-12";
      if (teen && /^5$/.test(reps) && kind === "strength") reps = "8";
      ex.push([id, name, sets, reps, rest, live, cue]);
    }
    if ((goals.has("Get leaner") || fit) && n >= 6 && !used.has("circuit")) ex.push(["circuit", "Finisher: swings, burpees, mountain climbers", 1, "10 min", 60, null, "40 s on, 20 s off."]);
    plan[DAYSET[days][wi]] = { d: DN[DAYSET[days][wi]], name: title, ex };
  });
  return plan;
}

const LIVE = { squat: "Squat", hinge: "Hinge / RDL", pushup: "Push-up", popup: "Surf pop-up",
  jump: "Jumps", lunge: "Lunge / split squat", swing: "Kettlebell swing", press: "Press", pull: "Pull / row", raise: "Lateral raise",
  burpee: "Burpee", climber: "Mountain climbers", slam: "Med ball slam", rotate: "Rotation", hip9090: "90/90 hips", plank: "Plank hold",
  deadbug: "Dead bug", kneeraise: "Knee raise", balance: "Single-leg balance", calf: "Calf raise", paddle: "Paddle / swimmers", ankle: "Ankle mobility",
  t_burst: "Paddle bursts 30/30", t_tabata: "Paddle engine 20/10", t_row: "Row intervals", t_sprint: "Sprint intervals", t_sled: "Sled push", t_circuit: "Finisher circuit", t_zone2: "Easy cardio", t_complex: "Dumbbell complex", t_steps: "Footwork drill" };
const EXLIVE = { goblet: "squat", backsq: "squat", bwsquat: "squat", bandsq: "squat", squat: "squat", boxjump: "jump", jumpsq: "jump", broad: "jump", bounds: "jump", skater: "jump",
  splitsq: "lunge", lunge: "lunge", rdl: "hinge", trapdl: "hinge", sldl: "hinge", kbswing: "swing", pushup: "pushup", expush: "pushup", dbpress: "press", incline: "press", bandpress: "press",
  pullup: "pull", pullup2: "pull", latpd: "pull", dbrow: "pull", row: "pull", bandrow: "pull", invrow: "pull", facepull: "pull", lateral: "raise", popup: "popup", popupburpee: "popup",
  burpee: "burpee", climber: "climber", medslam: "slam", slam: "slam", rotthrow: "rotate", chop: "rotate", russian: "rotate", tspine: "rotate", hipopen: "hip9090", plank: "plank", copen: "plank",
  deadbug: "deadbug", kneeraise: "kneeraise", slbalance: "balance", calf: "calf", paddlepull: "paddle", swimmer: "paddle", ankle: "ankle", crossstep: "t_steps", lbcross: "t_steps", dropknee: "lunge", soleus: "calf", hang5: "balance",
  chinup: "pull", pronepd: "pull", incrow: "pull", strarm: "pull", cobra: "paddle", bandburst: "t_burst", skierg: "t_tabata",
  rowerg: "t_row", bikeint: "t_sprint", sled: "t_sled", circuit: "t_circuit", zone2: "t_zone2", dbcomplex: "t_complex" };
const liveFor = (id, given) => EXLIVE[id] || given || null;

const now = new Date();
const todayIdx = (now.getDay() + 6) % 7;
let dayIdx = todayIdx;
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const LOG = store.get("sfc-log", {});
const HIST = store.get("sfc-form", []);

/* ---------------- Gym extras: last time, next targets, breathing cues (from Holiday surf gym) ---------------- */
const LIBBY = Object.fromEntries(LIB.map(x => [x[0], x]));
const kindOf = id => LIBBY[id]?.[9] || "strength";
// Reps like "8", "6-8" or "8/side". Timed or distance work ("60 s", "10 min", "20 m") gets no rep target.
function repRange(reps) {
  const s = String(reps); if (/\d\s*(s|min|m)\b|\bx\b/i.test(s)) return null;
  const m = s.match(/(\d+)(?:\s*[-–]\s*(\d+))?/); if (!m) return null;
  const lo = +m[1]; return { lo, hi: m[2] ? +m[2] : lo };
}
const r25 = x => Math.round(x / 2.5) * 2.5;
// The most recent earlier day with ticked sets for this exercise.
function lastFor(id, before) {
  let best = null;
  for (const k in LOG) {
    const d = k.slice(0, 10); if (k.slice(11) !== id || d >= before) continue;
    const sets = (LOG[k].s || []).filter(s => s && s.d);
    if (sets.length && (!best || d > best.date)) best = { date: d, sets };
  }
  return best;
}
// Today's weight and reps, from last time and the goal of the lift.
function targetFor(e, last) {
  const [id, , sets, reps] = e, R = repRange(reps); if (!last || !R) return null;
  const done = last.sets, kind = kindOf(id), cw = cycleWeek();
  const ws = done.map(s => parseFloat(s.w)).filter(x => x > 0), w = ws.length ? Math.max(...ws) : 0;
  const top = done.filter(s => !w || parseFloat(s.w) === w), minR = Math.min(...top.map(s => parseInt(s.r, 10) || 0));
  const allReps = done.length >= Math.min(sets, setsFor(e)) && minR >= R.hi;
  if (cw === 4) return w ? { w: r25(w * 0.9), r: R.lo, why: "Easy week: about 90% of last time, crisp and fast." } : { r: R.lo, why: "Easy week: fewer sets, keep it crisp." };
  let inc = /^lower/.test(LIBBY[id]?.[2] || "") ? 5 : 2.5; if (kind === "power") inc /= 2;
  if (!w) return allReps ? { r: R.hi + 1, why: "You hit every rep. Try one more, or hold a weight." } : { r: Math.min(R.hi, minR + 1), why: "Aim for one more rep than last time." };
  if (kind === "size") return allReps ? { w: r25(w + inc), r: R.lo, why: `You hit ${R.hi} on every set, so up ${inc} kg and back to ${R.lo} reps.` } : { w, r: Math.min(R.hi, minR + 1), why: `Same weight, beat last time by a rep. Add weight once every set hits ${R.hi}.` };
  if (kind === "power") return allReps ? { w: r25(w + inc), r: R.lo, why: `Up ${inc} kg, but only if every rep stays fast. Slow reps mean go back down.` } : { w, r: R.hi, why: "Same weight until every rep is fast and complete." };
  return allReps ? { w: r25(w + inc), r: R.lo, why: `Every set done, so up ${inc} kg.` } : { w, r: R.hi, why: "Same weight, finish every rep before adding more." };
}
function breathFor(id) {
  const cat = LIBBY[id]?.[2] || "", kind = kindOf(id);
  if (["trapdl", "backsq", "rdl", "sldl", "goblet", "splitsq", "bwsquat", "bandsq"].includes(id)) return "Big breath into your belly, brace like you're about to be hit, hold it through the hard part, breathe out at the top.";
  if (cat === "rotation") return "Breathe in as you load up, breathe out hard through the turn.";
  if (kind === "power" || cat === "popup") return "Quick breath in and brace, then a short, sharp breath out as you explode. Reset before each rep.";
  if (cat === "upperPull" || cat === "paddle") return "Breathe out as you pull, in as you lower.";
  if (cat === "core" || cat === "balance" || cat === "mobility") return "Slow, steady breaths through your nose. Never hold your breath in a hold.";
  if (cat === "conditioning") return "Breathe out hard on the effort. On the easy parts, long breaths out to bring your heart rate down.";
  return "Breathe in on the way down, out as you push.";
}

/* ---------------- 4-week cycle: Learn, Build, Peak, Easy ---------------- */
const CYCLE = [["Learn", "Moderate weights, crisp jumps", .6], ["Build", "Add weight or a rep", .75], ["Peak", "Heaviest, one more set on big lifts", 1], ["Easy", "Half the sets, lighter", .4]];
const mondayOf = d => { const x = new Date(d); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; };
function cycleWeek() {
  if (!profile) return 1;
  if (!profile.cycleStart) { profile.cycleStart = ymd(mondayOf(now)); store.set("sfc-profile", profile); }
  const wks = Math.floor((mondayOf(now) - mondayOf(new Date(profile.cycleStart + "T12:00:00"))) / 6048e5);
  return ((wks % 4) + 4) % 4 + 1;
}
// Pick this week's place in the cycle by moving the cycle's start date.
function setCycleWeek(w) { const d = mondayOf(now); d.setDate(d.getDate() - (w - 1) * 7); profile = { ...profile, cycleStart: ymd(d) }; store.set("sfc-profile", profile); }
function setsFor(e) { const s = e[2], w = cycleWeek(); if (w === 4) return Math.max(1, Math.ceil(s / 2)); if (w === 3 && kindOf(e[0]) !== "size" && repRange(e[3])) return s + 1; return s; }
function cycleBar() {
  const w = cycleWeek();
  return `<div class="cycle">${CYCLE.map((c, i) => `<button class="cyc" data-cyc="${i + 1}" aria-pressed="${i + 1 === w}"><b>Wk ${i + 1} · ${c[0]}</b>${esc(c[1])}<i style="width:${c[2] * 100}%"></i></button>`).join("")}</div>`;
}

/* ---------------- Warm-ups, ticked off move by move ---------------- */
const WARM_LOWER = [["Knees-up jog on the spot, or skipping", "3 min"], ["Leg swings, front and side", "10/side"], ["Hip openers (90/90 switches)", "8/side"], ["Glute bridges", "12"], ["Bodyweight squats", "10"], ["Walking lunges with a twist", "6/side"], ["Pogo hops", "2 x 10"], ["Practice jumps at half effort", "3"]];
const WARM_UPPER = [["Row or skipping", "3 min"], ["Arm circles, forward and back", "10 each"], ["Band pull-aparts", "15"], ["Band shoulder dislocates", "10"], ["Cat-cow", "8"], ["Scap push-ups", "10"], ["Easy push-ups", "8"], ["Light med ball throws", "5"]];
const WARMD = store.get("sfc-warm", {});
const warmFor = p => /upper|paddle|pull/i.test(p.name) ? WARM_UPPER : WARM_LOWER;
function warmCard(p) {
  const wu = warmFor(p), key = ymd(now) + "_" + p.d, done = new Set(WARMD[key] || []);
  return fold("warm", "Warm-up", done.size ? `${done.size}/${wu.length}${done.size >= wu.length ? " ✓" : " done"}` : "8 min", () => `<div class="muted">Move easy, then build speed. Tap each one as you go.</div><div class="wl">${wu.map((w, j) => `<button class="wi" data-warm="${esc(key)}" data-j="${j}" aria-pressed="${done.has(j)}"><span>${esc(w[0])}</span><b>${esc(w[1])}</b></button>`).join("")}</div>`, done.size >= wu.length);
}
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.warm) { const k = b.dataset.warm, j = +b.dataset.j, s = new Set(WARMD[k] || []); s.has(j) ? s.delete(j) : s.add(j);
    for (const old of Object.keys(WARMD)) if (old.slice(0, 10) < ymd(now)) delete WARMD[old]; WARMD[k] = [...s]; store.set("sfc-warm", WARMD); if (s.has(j) && s.size >= b.parentElement.children.length) advance(); else render(); }
  if (b.dataset.cyc) { setCycleWeek(+b.dataset.cyc); render(); }
});

/* ---------------- Progress: weight and rep trends from the log ---------------- */
function liftTrends() {
  const by = {};
  for (const k in LOG) {
    const d = k.slice(0, 10), id = k.slice(11), sets = (LOG[k].s || []).filter(s => s && s.d); if (!sets.length) continue;
    const w = Math.max(0, ...sets.map(s => parseFloat(s.w) || 0)), r = Math.max(0, ...sets.map(s => parseInt(s.r, 10) || 0));
    (by[id] ||= []).push({ d, w, r });
  }
  return Object.entries(by).filter(([, v]) => v.length >= 2).map(([id, v]) => { v.sort((a, b) => a.d < b.d ? -1 : 1); const kg = v.some(x => x.w > 0); return { id, name: LIBBY[id]?.[1] || id, kg, pts: v.slice(-10).map(x => kg ? x.w : x.r) }; })
    .sort((a, b) => (b.pts.at(-1) - b.pts[0]) / (b.pts[0] || 1) - (a.pts.at(-1) - a.pts[0]) / (a.pts[0] || 1));
}
function spark(pts) {
  const W = 120, H = 32, lo = Math.min(...pts), hi = Math.max(...pts), sp = hi - lo || 1;
  const xy = pts.map((v, i) => [(i / (pts.length - 1)) * (W - 4) + 2, H - 3 - ((v - lo) / sp) * (H - 6)]);
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><polyline fill="none" stroke="var(--coral)" stroke-width="2" points="${xy.map(p => p.map(n => n.toFixed(1)).join(",")).join(" ")}"/><circle cx="${xy.at(-1)[0].toFixed(1)}" cy="${xy.at(-1)[1].toFixed(1)}" r="3" fill="var(--coral)"/></svg>`;
}
function trendsCard() {
  const t = liftTrends();
  if (!t.length) return `<div class="card"><h3>Strength trends</h3><p class="muted">Log the same exercise on two different days and your weights or reps show here.</p></div>`;
  return `<div class="card"><h3>Strength trends</h3>${t.slice(0, 12).map(x => `<div class="trend"><span>${esc(x.name)}<br><b>${x.pts[0]} → ${x.pts.at(-1)} ${x.kg ? "kg" : "reps"}</b></span>${spark(x.pts)}</div>`).join("")}</div>`;
}

/* ---------------- Paddle speed: the faster you paddle, the more waves you catch ---------------- */
const PADDLE = [
  ["Pull strength", "The base. Strong lats and upper back give every stroke more pull.", ["chinup", "pronepd", "pullup", "incrow", "latpd", "strarm", "dbrow", "bandrow", "invrow"]],
  ["Paddle power", "Paddle-specific work at the angle you paddle from, fast.", ["bandburst", "paddlepull", "swimmer"]],
  ["Paddle posture", "Keeps your chest up and your stroke long, and keeps shoulders healthy.", ["ytw", "superman", "cobra", "facepull"]],
  ["The engine", "Short, hard intervals so you can sprint for a wave and still have gas for the next.", ["skierg", "rowerg"]],
  ["In the water", "Nothing beats paddling and swimming. Do these in the pool or ocean.", ["swimsprint", "paddleswim"]]
];
const PTIMER = { bandburst: "t_burst", skierg: "t_tabata", rowerg: "t_row" };
function paddleSession(p) {
  const eq = gearSet(p), n = { "15 minutes": 3, "30 minutes": 4, "45 minutes": 6, "60 minutes": 7, "90 minutes": 9 }[(p || {}).length] || 6;
  const order = [0, 1, 0, 2, 1, 2, 3, 0, 2], used = new Set(), ex = [], beginner = (p || {}).skillLevel === "Beginner" || (p || {}).level === "Beginner";
  for (const g of order) {
    if (ex.length >= n) break;
    const id = PADDLE[g][2].find(x => !used.has(x) && LIBBY[x] && eq.has(LIBBY[x][3]) && !((p || {}).space?.avoid || []).includes(x)); if (!id) continue;
    used.add(id); const [, name, , , sets, reps, rest, live, cue] = LIBBY[id];
    ex.push([id, name, beginner ? Math.max(2, sets - 1) : sets, reps, rest, live, cue]);
  }
  return ex;
}
/* ---------------- Today's pick (rules in pick.js) ---------------- */
const SORE = [["legs", "Legs"], ["upper", "Upper body"], ["core", "Core"], ["all", "All over"]];
let TODAY = store.get("sfc-today", null); // today's soreness answer and any workout chosen by hand
const todayState = () => TODAY && TODAY.date === ymd(now) ? TODAY : (TODAY = { date: ymd(now), sore: [], choose: null, full: false });
const saveToday = x => { TODAY = { ...todayState(), ...x }; store.set("sfc-today", TODAY); };
function lineFor(row) {
  let [id, name, , equip, sets, reps, rest, live, cue, kind] = row; const band = ageBand(profile), young = band === "kid", teen = young || band === "spurt" || band === "teen";
  if (young || band === "spurt" || (profile || {}).skillLevel === "Beginner") sets = Math.max(2, sets - 1);
  if (young && equip === "db") cue += " Light weight, with an adult watching."; if (teen && reps === "5" && kind === "strength") reps = "8";
  return [id, name, sets, reps, rest, live, cue];
}
function pick() {
  const t = todayState(), eq = gearSet(profile), band = ageBand(profile), young = band === "kid" || band === "spurt";
  if (PLAN[todayIdx]?.paddle) return { p: PLAN[todayIdx], why: "You picked paddle speed today." };
  return pickToday({ log: LOG, plan: PLAN, days: parseInt((profile || {}).days, 10) || 3, lib: LIBBY, rows: LIB, sore: t.sore, choose: t.choose, full: t.full, today: ymd(now), monday: ymd(mondayOf(now)), line: lineFor, oneJump: young, jump: i => JUMPS.includes(i),
    can: i => { const x = LIBBY[i]; return !!x && i !== "circuit" && eq.has(x[3]) && !((profile || {}).space?.avoid || []).includes(i) && !(JUMPS.includes(i) && (young || band === "senior")) && !(band === "kid" && x[2] === "lowerStrength" && x[9] === "power"); } }) || { p: PLAN[dayIdx], why: "" };
}
function applyPaddleDay() {
  const o = store.get("sfc-pday", null);
  if (o && o.date === ymd(now) && Array.isArray(o.ex)) PLAN[todayIdx] = { d: DN[todayIdx], name: "Paddle speed", ex: o.ex, paddle: true, was: PLAN[todayIdx]?.name };
}
function drawPaddle() {
  const eq = gearSet(profile), on = PLAN[todayIdx]?.paddle;
  let h = `<div class="card"><h3>The faster you paddle, the more waves you catch</h3><p class="muted">Build paddle speed in five parts: pull strength, paddle power, posture, the engine, and time in the water. Do a paddle session once or twice a week, on top of your plan or in place of an upper body day.</p>
  <div class="row">${on ? `<button class="btn" id="pundo">Back to today's plan</button>` : `<button class="btn coral" id="pgo">Do a paddle session today</button>`}</div></div>`;
  for (const [title, why, ids] of PADDLE) {
    h += `<div class="card"><h3>${esc(title)}</h3><div class="muted">${esc(why)}</div>`;
    for (const id of ids) {
      const x = LIBBY[id]; if (!x) continue; const have = eq.has(x[3]);
      h += `<div class="pex${have ? "" : " nogear"}"><div><b>${esc(x[1])}</b> <span class="tag">${x[4]} × ${esc(x[5])}</span>${have ? "" : ` <span class="tag">Not in your gear</span>`}<div class="muted">${esc(x[8])}</div></div><div class="pbtns">${PTIMER[id] ? `<button class="btn ghost" data-live="${PTIMER[id]}">⏱ Timer</button>` : ""}${pickFor(id) ? `<a class="btn ghost yt" target="_blank" rel="noopener" href="${pickFor(id).url}" aria-label="Watch ${esc(x[1])} on YouTube">▶ Video</a>${ytList(x[1], "More")}` : ytList(x[1], "▶ YouTube")}</div></div>`;
    }
    h += `</div>`;
  }
  $("plist").innerHTML = h;
}
function openPaddle() { stopRest(); drawPaddle(); $("paddle").hidden = false; document.body.style.overflow = "hidden"; }
function closePaddle() { const el = $("paddle"); if (el && !el.hidden) { el.hidden = true; document.body.style.overflow = ""; } }
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.id === "paddlebtn") openPaddle();
  else if (b.id === "pclose") closePaddle();
  else if (b.id === "pgo") { store.set("sfc-pday", { date: ymd(now), ex: paddleSession(profile) }); applyPaddleDay(); dayIdx = todayIdx; pane = 0; closePaddle(); render(); scrollTo(0, 0); tell("Paddle session. Let's get you catching more waves."); }
  else if (b.id === "pundo") { store.set("sfc-pday", null); if (profile) PLAN = buildPlan(profile); drawPaddle(); render(); }
});

/* ---------------- Surf coaching: Pathway, breaks, surf week and surf log (Wayfinder step 2) ---------------- */
const PATH = store.get("sfc-path", null) || { mode: "skills", lv: {}, work: [] };
const SURF = store.get("sfc-surf", []);
const savePath = () => store.set("sfc-path", PATH);
const modById = id => SK.find(x => x.id === id) || CP.find(x => x.id === id);
const isSkill = id => SK.some(x => x.id === id);
// What the goals and surf skills picked at the start add to the plan (also shown on Today, so the picks visibly shape it)
function pickBoosts(p) {
  const goals = new Set((p || {}).goals || []), imp = new Set(fitOnly(p) ? [] : (p || {}).improve || []), boost = [];
  if (goals.has("Faster pop-up") || imp.has("Pop-up")) boost.push("popup");
  if (goals.has("More paddle power") || imp.has("Paddling and fitness in the water") || imp.has("Duck diving")) boost.push("paddle");
  if (goals.has("Stronger turns") || ["Top turn and snaps", "Cutbacks", "Re-entries", "Backhand surfing"].some(x => imp.has(x))) boost.push("rotation");
  if (goals.has("Explosive power") || imp.has("Airs")) boost.push("lowerPower");
  if (imp.has("Bottom turn")) boost.push("lowerStrength");
  if (goals.has("Longboard style") || imp.has("Longboard footwork and noseriding") || imp.has("Tube riding")) boost.push("balance"); if (goals.has("Longboard style") || imp.has("Longboard footwork and noseriding") || (!fitOnly(p) && ((p || {}).board || []).some(b => /longboard/i.test(b)))) boost.unshift("longboard");
  if (goals.has("Stay injury-free") || goals.has("Mobility")) boost.push("mobility");
  if (goals.has("Core strength")) boost.push("core"); if (goals.has("Leg strength")) boost.push("lowerStrength"); if (goals.has("Upper body strength")) boost.push("upperPull", "upperPush");
  if (goals.has("Balance")) boost.push("balance"); if (goals.has("Overall strength")) boost.push("lowerStrength", "upperPull", "upperPush");
  return [...new Set(boost)];
}
const BOOST_WORDS = { longboard: "longboard footwork", popup: "pop-up speed", paddle: "paddle power", rotation: "turning strength", lowerPower: "explosive leg power", lowerStrength: "leg strength", upperPull: "pulling strength", upperPush: "pushing strength", core: "core", balance: "balance and footwork", mobility: "mobility" };
function goalsCard() {
  if (!profile) return "";
  const picks = [...(profile.goals || []), ...(fitOnly(profile) ? [] : (profile.improve || []).filter(x => SURF_COACH || GYM_MOVES.includes(x)).map(x => SURF_COACH ? x : moveLabel(x)))].filter((x, i, l) => l.indexOf(x) === i);
  if (!picks.length) return "";
  const extra = pickBoosts(profile).map(k => BOOST_WORDS[k]).filter(Boolean), work = !SURF_COACH || fitOnly(profile) ? [] : PATH.work.map(modById).filter(Boolean);
  return panelTile("goals", "Your goals", esc(picks[0]) + (picks.length > 1 ? ` +${picks.length - 1}` : ""), () => `<div class="otags">${picks.slice(0, 8).map(x => `<span class="otag on">${esc(x)}</span>`).join("")}${picks.length > 8 ? `<span class="otag">+${picks.length - 8} more</span>` : ""}</div>
    <div class="muted" style="margin-top:10px">${extra.length ? `Your workouts add extra ${esc(extra.slice(0, 3).join(", "))} work.` : "Your workouts are balanced across strength, power and engine."}${work.length ? ` Your Pathway is working on ${esc(work.map(m => m.n).join(", "))}.` : ""}</div><div class="row"><button class="btn ghost" id="editgoals">Change my goals</button></div>`);
}
// Starting grade for each Skills module from the setup self-rating ("Every time" counts)
function seedLevels(p) {
  const r = (p || {}).skills || {}, ok = i => (+r[SKILLS[i]?.[0]] || 0) >= 2, out = {};
  for (const m of SK) { let g = 0; for (const tier of m.seed) { if (tier.every(ok)) g++; else break; } out[m.id] = g; }
  return out;
}
function ensureSeed() {
  if (PATH.seeded || !profile || fitOnly(profile)) return;
  const s = seedLevels(profile); for (const k in s) if (PATH.lv[k] == null) PATH.lv[k] = s[k];
  if (!PATH.work.length) { const IMP = { "Pop-up": "pop", "Bottom turn": "bottom", "Top turn and snaps": "top", "Cutbacks": "combo", "Re-entries": "combo", "Floaters": "combo", "Duck diving": "outback", "Paddling and fitness in the water": "paddle", "Wave selection and positioning": "entry", "Backhand surfing": "top", "Longboard footwork and noseriding": "lb" };
    PATH.work = [...new Set((profile.improve || []).map(x => IMP[x]).filter(Boolean))].slice(0, 3); }
  PATH.seeded = true; savePath();
}
const curMod = () => SK.find(m => (PATH.lv[m.id] || 0) < 2) || SK[SK.length - 1];
// Match the breaks a surfer types to the NZ breaks list
function myBreaks(text) {
  const t = String(text || "").toLowerCase(), out = [], seen = new Set();
  for (const part of t.split(/,|\band\b|\//).map(s => s.trim()).filter(s => s.length >= 3)) {
    const rw = Object.keys(REGION_WORDS).find(w => part === w || part === w + " breaks");
    const hit = !rw && (BREAKS.find(b => b[1].toLowerCase().includes(part)) || BREAKS.find(b => part.includes(b[1].toLowerCase().split(/[ (,]/)[0]) && b[1].split(/[ (,]/)[0].length >= 4));
    if (hit && !seen.has(hit[1])) { seen.add(hit[1]); out.push(hit); continue; }
    const reg = Object.keys(REGION_WORDS).find(w => part.includes(w));
    if (reg && !seen.has(reg)) { seen.add(reg); const rb = BREAKS.filter(b => b[0] === REGION_WORDS[reg]), lows = rb.map(b => b[2]).sort((a, b) => a - b);
      out.push([REGION_WORDS[reg], REGION_WORDS[reg] + " breaks", lows[Math.floor(lows.length / 2)], Math.max(...rb.map(b => b[3])), [...new Set(rb.map(b => b[4]).join(""))].join("")]); }
  }
  return out;
}
function breakLevel(p) {
  const bs = myBreaks((p || {}).breaks), goal = myBreaks((p || {}).goalbreak);
  if (!bs.length && !goal.length) return null;
  const base = bs.length ? Math.max(...bs.map(b => b[2])) : 1, target = Math.max(base, ...goal.map(b => b[2]), 0);
  const tags = new Set([...bs, ...goal].map(b => b[4]).join(""));
  return { bs, goal, base, target, tags };
}
// Extra plan focus from the waves they surf (used by buildPlan)
function breakBoost(p) {
  const L = breakLevel(p); if (!L) return [];
  const b = [], lv = L.target;
  if (lv >= 3 || L.tags.has("s") || L.tags.has("p")) b.push("paddle");
  if (L.tags.has("u") || lv >= 4) b.push("popup");
  if (L.tags.has("l")) b.push("lowerStrength");
  if (lv >= 4) b.push("lowerPower", "rotation");
  return b;
}
const thisMonday = () => ymd(mondayOf(now));
const surfsThisWeek = () => SURF.filter(s => s.d >= thisMonday() && s.type === "surf").length;
const surfTarget = () => parseInt((profile || {}).surfdays, 10) || 0;
const visCount = () => SURF.filter(s => s.d >= thisMonday() && s.type === "vis").length;

function surfWeekCard() {
  if (!SURF_COACH || !profile || fitOnly(profile)) return "";
  ensureSeed();
  const work = PATH.work.map(modById).filter(Boolean), done = surfsThisWeek(), tgt = surfTarget();
  const lines = (work.length ? work : [curMod()]).map(m => {
    const drill = (m.sec.find(x => /rill/.test(x.h)) || {}).l?.[0];
    return `<div class="swk"><b>${esc(m.n)}</b>${drill ? `<div><span class="tag">Water</span> ${esc(drill)}</div>` : ""}${m.skate ? `<div><span class="tag">Skate</span> ${esc(m.skate)}</div>` : ""}<div class="row" style="margin-top:4px"><button class="btn ghost" data-mod="${m.id}">Open</button></div></div>`;
  }).join("");
  return `<div class="card"><div class="row" style="justify-content:space-between;margin:0"><h3>Your surf week</h3><span class="tag">${done}${tgt ? "/" + tgt : ""} surfs</span></div>
  <div class="muted">${work.length ? "What to work on in the water, and on a surfskate when it's flat." : "Pick moves to work on in the Pathway tab. Until then, here's your next step."}</div>${lines}
  <div class="row"><button class="btn coral" id="logsurf">Log a surf or skate</button><button class="btn ghost" id="visbtn">🧠 Visualise (10 min)</button></div></div>`;
}

function renderPathway() {
  ensureSeed();
  const mode = PATH.mode === "comp" ? "comp" : "skills", list = mode === "skills" ? SK : CP, cur = curMod(), L = breakLevel(profile);
  const row = (m, i) => { const l = PATH.lv[m.id] || 0, w = PATH.work.includes(m.id);
    return `<button class="mrow${l >= 2 ? " done" : m === cur && mode === "skills" ? " now" : ""}" data-mod="${m.id}"><span class="mnum">${i + 1}</span><span><b>${esc(m.n)}</b>${w ? ` <span class="tag">Working on</span>` : ""}<span class="mbar"><i style="width:${(l + 1) * 25}%"></i></span></span><span class="muted">${LV[mode][l]}</span></button>`; };
  let body = "";
  if (mode === "skills") { let i = 0; body = `<div class="pil">Pillar 1 · Paddling and take-off</div>` + SK.filter(s => s.p === 1).map(s => row(s, i++)).join("") + `<div class="pil">Pillar 2 · Standing up and riding</div>` + SK.filter(s => s.p === 2).map(s => row(s, i++)).join(""); }
  else body = list.map(row).join("");
  const brk = L ? `<div class="card"><h3>Your waves</h3>${L.bs.map(b => `<div class="brk"><span>${esc(b[1])}</span><b>${b[2] === b[3] ? b[2] : b[2] + " to " + b[3]}</b></div>`).join("")}${L.goal.map(b => `<div class="brk"><span>Goal: ${esc(b[1])}</span><b>${b[2] === b[3] ? b[2] : b[2] + " to " + b[3]}</b></div>`).join("")}
    <p class="muted" style="margin:8px 0 0">Level ${L.target} of 5. ${esc(LEVELTXT[L.target])}${L.tags.size ? " These waves ask for " + [...L.tags].map(t => TAGS[t]).filter(Boolean).join(", ") + "." : ""} Your gym plan leans this way.</p></div>`
    : profile && !fitOnly(profile) ? `<div class="card"><h3>Your waves</h3><p class="muted">Add the breaks you surf in Edit my plan and your training is set to the level of those waves.</p></div>` : "";
  return `<header><div><h1>Pathway</h1><div class="sub">${mode === "skills" ? "One skill at a time, graded Achieved, Merit and Excellence (AS 3.4)." : "Barton Lynch's mentoring program: pillars, drills, gears, visualisation."}</div></div></header>
  <div class="seg"><button data-pmode="skills" aria-pressed="${mode === "skills"}">Skills</button><button data-pmode="comp" aria-pressed="${mode === "comp"}">Competition</button></div>
  ${profile && fitOnly(profile) ? "" : `<div class="card clipcta"><h3>📹 Clip coach</h3><div class="muted">Upload or film a move. The app tracks your body, shows you the lines, and builds drills and a fitness plan from it.</div><div class="row"><button class="btn coral" data-clipopen="">Analyse a clip</button></div></div>`}
  ${mode === "skills" ? brk : ""}${body}
  <p class="note">Sections marked "Starter" are placeholder drills for you or your coach to edit.</p>`;
}
function drawMod(id) {
  const m = modById(id); if (!m) return; const sk = isSkill(id), lvs = sk ? LV.skills : LV.comp, l = PATH.lv[id] || 0, w = PATH.work.includes(id);
  const sec = x => `<div class="card"><div class="row" style="justify-content:space-between;margin:0"><h3>${esc(x.h)}</h3><span class="tag">${SRC[x.s]}</span></div>${x.t ? `<p style="margin:6px 0 0">${esc(x.t)}</p>` : ""}${x.l ? `<ul>${x.l.map(i => `<li>${esc(i)}</li>`).join("")}</ul>` : ""}${x.o ? `<ol>${x.o.map(i => `<li>${esc(i)}</li>`).join("")}</ol>` : ""}</div>`;
  const land = (m.land || []).map(i => LIBBY[i]).filter(Boolean);
  let h = `<div class="card"><div class="muted">${esc(m.d)}</div><div class="lvls">${lvs.map((x, i) => `<button data-lvl="${i}" data-mid="${id}" aria-pressed="${i === l}">${x}</button>`).join("")}</div>
    <div class="muted">${sk ? "Tick where you are now. Your coach confirms it from clips or a 20-minute heat in waist-high surf or bigger." : "How solid this is for you right now."}</div>
    <div class="row">${sk ? `<button class="btn ${w ? "ghost" : "coral"}" data-work="${id}">${w ? "Stop working on this" : "Work on this"}</button>` : ""}${m.live ? `<button class="btn ghost" data-live="${m.live}">🎥 Coach me live</button>` : ""}<a class="btn ghost" style="display:inline-flex;align-items:center;text-decoration:none" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent((sk ? "surfing " + m.n : "surf competition " + m.n) + " slow motion")}">▶ Watch good surfers</a></div></div>`;
  if (sk) h += `<div class="card"><div class="row" style="justify-content:space-between;margin:0"><h3>What the assessor looks for</h3><span class="tag">Your rubric</span></div>${[["Achieved", "a", 1], ["Merit", "m", 2], ["Excellence", "e", 3]].map(([n, k, i]) => `<div class="rubl${l === i ? " on" : ""}"><b>${n}</b>${m.rub[k].length ? esc(m.rub[k].join(" · ")) : "Not needed at this level"}</div>`).join("")}</div>`;
  if (m.gears) h += `<div class="card"><div class="row" style="justify-content:space-between;margin:0"><h3>The five gears</h3><span class="tag">Barton Lynch</span></div>${m.gears.map(g => `<div class="rubl"><b>Gear ${g[0]}</b>${esc(g[1])}</div>`).join("")}</div>`;
  h += m.sec.map(sec).join("");
  if (m.skate) h += `<div class="card"><h3>🛹 Skate drill</h3><p style="margin:6px 0 0">${esc(m.skate)}</p><div class="muted" style="margin-top:6px">Surfskate (Smoothstar, Carver or similar), or a skateboard on a bank, bowl or half pipe. Helmet always.</div></div>`;
  h += reviewCard(id);
  if (land.length) h += `<div class="card"><h3>Land fitness for this</h3>${land.map(x => `<div class="brk"><span>${esc(x[1])}</span><b>${x[4]} × ${esc(x[5])}</b></div>`).join("")}</div>`;
  $("mname").textContent = m.n; $("mlist").innerHTML = h;
}
function openMod(id) { stopRest(); drawMod(id); $("mod").hidden = false; document.body.style.overflow = "hidden"; $("mod").scrollTop = 0; }
function closeMod() { const el = $("mod"); if (el && !el.hidden) { el.hidden = true; document.body.style.overflow = ""; } }

let slog = null;
function drawLog() {
  const bs = myBreaks((profile || {}).breaks), w = slog;
  $("llist").innerHTML = `<div class="card"><div class="seg"><button data-ltype="surf" aria-pressed="${w.type === "surf"}">Surf</button><button data-ltype="skate" aria-pressed="${w.type === "skate"}">Skate</button></div>
  <label class="fl">Where<input id="lbrk" list="lbrks" value="${esc(w.brk)}" placeholder="${w.type === "skate" ? "e.g. driveway, skate park" : "e.g. New Brighton"}"></label><datalist id="lbrks">${bs.map(b => `<option value="${esc(b[1])}">`).join("")}</datalist>
  <div class="two"><label class="fl">Minutes<input id="lmin" inputmode="numeric" value="${esc(w.min)}" placeholder="60"></label>${w.type === "surf" ? `<label class="fl">Waves caught<input id="lwav" inputmode="numeric" value="${esc(w.waves)}" placeholder="12"></label>` : ""}</div>
  <div class="fl">Worked on</div><div class="row" style="margin-top:4px">${SK.map(m => `<button class="chip" data-lw="${m.id}" aria-pressed="${w.work.includes(m.id)}">${esc(m.n)}</button>`).join("")}</div>
  <div class="fl">How did it go?</div><div class="row" style="margin-top:4px">${["Rough", "OK", "Good", "Great", "Best yet"].map((x, i) => `<button class="chip" data-lf="${i + 1}" aria-pressed="${w.feel === i + 1}">${x}</button>`).join("")}</div>
  <label class="fl">Notes<textarea id="lnote" rows="2" placeholder="What clicked, what to try next">${esc(w.note)}</textarea></label>
  <div class="row"><button class="btn coral" id="lsave">Save</button></div></div>
  <p class="note">No clips? Logging each surf builds the picture instead. Clip upload with AI feedback comes with the AI server.</p>`;
}
function openLog() { stopRest(); slog = { type: "surf", brk: myBreaks((profile || {}).breaks)[0]?.[1] || "", min: "", waves: "", work: [...PATH.work], feel: 0, note: "" }; drawLog(); $("slog").hidden = false; document.body.style.overflow = "hidden"; }
function closeLog() { const el = $("slog"); if (el && !el.hidden) { el.hidden = true; document.body.style.overflow = ""; } }
const keepLog = () => { if (!slog) return; slog.brk = $("lbrk")?.value || ""; slog.min = $("lmin")?.value || ""; slog.waves = $("lwav")?.value || ""; slog.note = $("lnote")?.value || ""; };
function surfCard() {
  if (!SURF_COACH) return "";
  const last = SURF.filter(s => s.type !== "vis").slice(-30), month = ymd(now).slice(0, 7), m = last.filter(s => s.d.startsWith(month));
  if (!last.length) return profile && !fitOnly(profile) ? `<div class="card"><h3>Surf log</h3><p class="muted">Log your surfs and skate sessions from Today and they add up here.</p></div>` : "";
  const surf = m.filter(s => s.type === "surf"), mins = m.reduce((t, s) => t + (+s.min || 0), 0), waves = surf.reduce((t, s) => t + (+s.waves || 0), 0);
  return `<div class="card"><h3>Surf log</h3><div class="stats"><div><b>${surf.length}</b>surfs this month</div><div><b>${waves}</b>waves</div><div><b>${Math.round(mins / 6) / 10}</b>hours</div><div><b>${m.length - surf.length}</b>skates</div></div>
  ${last.slice(-6).reverse().map(s => `<div class="brk"><span>${esc(s.d.slice(5))} · ${s.type === "skate" ? "🛹 " : ""}${esc(s.brk || (s.type === "skate" ? "Skate" : "Surf"))}${s.work?.length ? `<br><span class="muted">${esc(s.work.map(i => modById(i)?.n).filter(Boolean).join(", "))}</span>` : ""}</span><b>${s.waves ? esc(s.waves) + " waves" : s.min ? esc(s.min) + " min" : ""}</b></div>`).join("")}</div>`;
}
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.pmode) { PATH.mode = b.dataset.pmode; savePath(); render(); return; }
  if (b.dataset.mod) { openMod(b.dataset.mod); return; }
  if (b.id === "mclose") { closeMod(); render(); return; }
  if (b.dataset.lvl) { PATH.lv[b.dataset.mid] = +b.dataset.lvl; savePath(); drawMod(b.dataset.mid); return; }
  if (b.dataset.work) { const id = b.dataset.work, s = new Set(PATH.work); s.has(id) ? s.delete(id) : s.add(id); PATH.work = [...s].slice(-3); savePath(); drawMod(id); return; }
  if (b.id === "logsurf") { openLog(); return; }
  if (b.id === "lclose") { closeLog(); return; }
  if (b.dataset.ltype) { keepLog(); slog.type = b.dataset.ltype; drawLog(); return; }
  if (b.dataset.lw) { keepLog(); const s = new Set(slog.work); s.has(b.dataset.lw) ? s.delete(b.dataset.lw) : s.add(b.dataset.lw); slog.work = [...s]; drawLog(); return; }
  if (b.dataset.lf) { keepLog(); slog.feel = +b.dataset.lf; drawLog(); return; }
  if (b.id === "lsave") { keepLog(); if (slog.type === "skate") slog.waves = ""; SURF.push({ d: ymd(now), ...slog }); store.set("sfc-surf", SURF); closeLog(); render(); tell(slog.type === "skate" ? "Skate session logged." : "Surf logged. Nice work."); return; }
  if (b.id === "visbtn") { openBreath(); return; }
});

/* ---------------- AI coach (Wayfinder step 3): clip feedback and fitting workouts to your space ---------------- */
async function aiCall(route, body) {
  const r = await fetch(AI_API + "/" + route, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const out = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(out.error || "The coach is busy. Try again soon.");
  return out;
}
const shrink = (src, w, h) => { const c = document.createElement("canvas"), s = Math.min(1, 640 / Math.max(w, h)); c.width = Math.round(w * s); c.height = Math.round(h * s); c.getContext("2d").drawImage(src, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", 0.7); };
// Pull evenly spaced frames from a video, or read a photo, as small JPEGs
async function framesFrom(file, n) {
  const url = URL.createObjectURL(file);
  try {
    if (file.type.startsWith("image/")) { const im = new Image(); im.src = url; await im.decode(); return [shrink(im, im.naturalWidth, im.naturalHeight)]; }
    const v = document.createElement("video"); v.muted = true; v.playsInline = true; v.preload = "auto"; v.src = url;
    await new Promise((res, rej) => { v.onloadeddata = res; v.onerror = () => rej(new Error("That video couldn't be opened.")); });
    const d = Math.min(v.duration || 0, 60), out = [];
    for (let i = 0; i < n; i++) {
      v.currentTime = Math.max(0, Math.min(d - 0.05, (i + 0.5) * d / n));
      await new Promise(res => { v.onseeked = res; setTimeout(res, 1500); });
      out.push(shrink(v, v.videoWidth, v.videoHeight));
    }
    return out;
  } finally { URL.revokeObjectURL(url); }
}
function reviewCard(id) {
  const last = [...CLIPS].reverse().find(c => c.mod === id);
  return `<div class="card"><h3>📹 Clip coach</h3><div class="muted">Film this move and the app tracks your body, shows you the lines, and builds drills and a fitness plan from it.</div>
  ${last ? `<div class="rubl on" style="margin-top:8px"><b>Last clip ${esc(last.d.slice(5))}${last.ai?.level && last.ai.level !== "Can't tell" ? " · " + esc(last.ai.level) : ""}</b>${(last.ai?.fix?.[0] || last.fix?.[0]?.fix) ? `→ ${esc(last.ai?.fix?.[0] || last.fix[0].fix)}` : "Nothing big to fix."}</div>` : ""}
  <div class="row"><button class="btn coral" data-clipopen="${id}">Analyse a clip of this move</button></div></div>`;
}
function spaceCard() {
  if (!AI_API || !profile) return "";
  const sp = profile.space;
  return panelTile("space", "Space and gear", sp ? "Fitted to my space" : "Scan my space", () => `<div class="muted">${sp ? `Fitted ${esc(sp.d)}: ${sp.avoid.length ? sp.avoid.length + " exercises swapped out" : "nothing needed swapping"}${sp.ceiling === "low" ? ", low ceiling" : ""}${sp.floor === "small" ? ", small floor" : ""}.` : "Take a photo or short video of where you train and your gear. Workouts that won't fit get swapped."}</div>
  ${sp?.notes?.length ? `<ul>${sp.notes.map(n => `<li>${esc(n)}</li>`).join("")}</ul>` : ""}<div class="row"><label class="btn ghost" style="display:inline-flex;align-items:center">📷 ${sp ? "Scan again" : "Scan my space"}<input type="file" accept="image/*,video/*" id="roomin" hidden></label>${sp ? `<button class="btn ghost" id="roomclear">Undo</button>` : ""}</div><div id="roommsg" class="muted" style="margin-top:6px"></div>`);
}
document.addEventListener("change", async e => {
  const t = e.target;
  if (t.id === "roomin" && t.files?.[0]) {
    const msg = $("roommsg");
    try {
      msg.textContent = "Reading your photo or video...";
      const images = await framesFrom(t.files[0], 4);
      msg.textContent = "Checking your space and gear...";
      const out = await aiCall("room", { images, library: LIB.map(x => [x[0], x[1], x[3]]) });
      profile = { ...profile, gear: [...new Set([...(profile.gear || []).filter(g => g !== "Just my body" || !out.gear.length), ...out.gear])], space: { d: ymd(now), avoid: out.avoid || [], ceiling: out.ceiling, floor: out.floor, notes: out.notes || [] } };
      store.set("sfc-profile", profile); PLAN = buildPlan(profile); applyPaddleDay(); render();
      tell("Your workouts now fit your space.");
    } catch (err) { if ($("roommsg")) $("roommsg").textContent = err.message || "That couldn't be read."; }
    t.value = "";
  }
});
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b || b.id !== "roomclear") return;
  const { space, ...rest } = profile; void space; profile = rest; store.set("sfc-profile", profile); PLAN = buildPlan(profile); applyPaddleDay(); render();
});

/* ---------------- Clip coach: upload a move, track the body on the phone, feedback, model, drills and a fitness plan ---------------- */
const CLIPS = store.get("sfc-clips", []);
const POSE_FULL = "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task";
const WHERE = {
  land: ["On land, close up", "Phone side-on at hip height, 2 to 3 m away, whole body in the frame. 3 pop-ups or reps, 5 to 20 seconds."],
  skate: ["Surfskate or skate", "Film side-on from 3 to 5 m with the whole body in frame. Someone walking alongside works best."],
  surf: ["Surf, from the beach", "Zoom in as far as you can, from a tripod or the rocks. Spray and distance make surf clips hard to track, so a coach should check these too."]
};
const MODEL = { pop: "popup", takeoff: "popup", paddle: "paddle", outback: "pushup" };
let clipLM = null, clipTs = 0, CL = null;
function eqOk(id) {
  const x = LIBBY[id]; if (!x) return false; if (x[3] === "body") return true;
  const g = (profile || {}).gear || [], GM = { "Dumbbells or kettlebells": "db", "Resistance bands": "bands", "Pull-up bar": "bar", "Medicine ball": "medball", "Rower, bike or ski erg": "cardio", "Box, bench or step": "box", "Pool or ocean swims": "pool" };
  if (!profile) return x[3] !== "gym";
  if (g.includes("Full gym") && x[3] !== "pool") return true;
  return g.some(k => GM[k] === x[3]);
}
async function clipModel() {
  if (clipLM) return clipLM;
  const { PoseLandmarker, FilesetResolver } = await import(MP);
  const files = await FilesetResolver.forVisionTasks(MP + "/wasm");
  const opts = d => ({ baseOptions: { modelAssetPath: POSE_FULL, delegate: d }, runningMode: "VIDEO", numPoses: 1, minPoseDetectionConfidence: 0.4, minPosePresenceConfidence: 0.4, minTrackingConfidence: 0.4 });
  try { clipLM = await PoseLandmarker.createFromOptions(files, opts("GPU")); } catch { clipLM = await PoseLandmarker.createFromOptions(files, opts("CPU")); }
  return clipLM;
}
function openClip(mod) {
  stopRest(); closeMod();
  CL = { mod: mod || PATH.work[0] || "pop", where: (CL && CL.where) || "land", stage: "setup" };
  drawClip(); $("clipan").hidden = false; document.body.style.overflow = "hidden"; $("clipan").scrollTop = 0;
}
function closeClip() {
  const el = $("clipan"); if (!el || el.hidden) return;
  cancelAnimationFrame(CL?.raf); try { $("clvid")?.pause(); } catch {} if (CL?.url) URL.revokeObjectURL(CL.url);
  CL = { where: CL?.where }; el.hidden = true; document.body.style.overflow = ""; render();
}
function clipHistory() {
  const list = CLIPS.slice(-5).reverse(); if (!list.length) return "";
  return `<div class="card"><h3>Your clips</h3>${list.map(c => `<details class="clh"><summary><span>${esc(c.d.slice(5))} · ${esc(modById(c.mod)?.n || "Clip")}${c.where === "skate" ? " · 🛹" : c.where === "surf" ? " · 🌊" : ""}</span><span class="muted">${c.ai?.level && c.ai.level !== "Can't tell" ? esc(c.ai.level) : ""}</span></summary>
    ${(c.ai?.good || c.good || []).length ? `<div>✓ ${(c.ai?.good || c.good).map(esc).join("<br>✓ ")}</div>` : ""}${(c.ai?.fix || c.fix?.map(f => f.fix) || []).length ? `<div style="margin-top:6px">→ ${(c.ai?.fix || c.fix.map(f => f.fix)).map(esc).join("<br>→ ")}</div>` : ""}</details>`).join("")}
    <div class="muted" style="margin-top:6px">Videos stay on your phone and aren't kept here, only the feedback.</div></div>`;
}
function drawClip() {
  if (!CL) return;
  if (CL.stage === "setup") {
    $("clname").textContent = "Clip coach";
    $("clist").innerHTML = `<div class="card"><h3>Which move?</h3><select id="clmove" class="clsel">${SK.map(m => `<option value="${m.id}"${m.id === CL.mod ? " selected" : ""}>${esc(m.n)}</option>`).join("")}</select>
      <h3 style="margin-top:14px">Where did you film it?</h3><div class="row" style="margin-top:6px">${Object.entries(WHERE).map(([k, w]) => `<button class="chip" data-clw="${k}" aria-pressed="${CL.where === k}">${w[0]}</button>`).join("")}</div>
      <div class="muted" style="margin-top:8px">${esc(WHERE[CL.where][1])}</div>
      <div class="row" style="margin-top:12px"><label class="btn coral" style="display:inline-flex;align-items:center">📹 Choose or film a clip<input type="file" accept="video/*" id="clfile" hidden></label></div>
      <div class="muted" style="margin-top:8px">The body tracking runs on your phone and your video stays on it. Only the first 20 seconds are checked, so trim it to the move.${AI_API ? " For the AI coach's notes, 8 small still pictures from it are sent to the coach server." : " AI coach notes switch on with the AI coach."}</div></div>${clipHistory()}`;
    return;
  }
  if (CL.stage === "busy") { $("clist").innerHTML = `<div class="card"><h3>${esc(modById(CL.mod)?.n || "")}</h3><div class="clbar"><i id="clprog" style="width:${Math.round((CL.prog || 0) * 100)}%"></i></div><div class="muted" id="clmsg" style="margin-top:8px">${esc(CL.msg || "")}</div></div>`; return; }
  if (CL.stage === "error") { $("clist").innerHTML = `<div class="card"><h3>That clip didn't work</h3><p>${esc(CL.msg)}</p><div class="row"><button class="btn coral" id="clnew">Try another clip</button></div></div>`; return; }
  $("clname").textContent = modById(CL.mod)?.n || "Clip coach";
  $("clist").innerHTML = `<div class="card"><div class="clstage" id="clstage"><video id="clvid" playsinline muted loop></video><canvas id="clcv"></canvas></div>
    <div class="row"><button class="btn" id="clplay">Pause</button><button class="btn ghost" id="clspeed">½ speed</button><button class="btn ghost" id="cllines" aria-pressed="true">Lines on</button></div>
    <div id="clcue" class="clcue">Blue lines are what the tracker saw. Tap "Show me" on a fix to see the green target.</div></div><div id="clbody"></div>`;
  const v = $("clvid"); v.src = CL.url; v.playbackRate = CL.rate || 1;
  v.onloadedmetadata = () => { $("clstage").style.width = `min(100%, calc(62vh * ${(v.videoWidth / v.videoHeight).toFixed(3)}))`; };
  v.play().catch(() => { $("clplay").textContent = "Play"; });
  drawClipBody(); cancelAnimationFrame(CL.raf); clipLoop();
}
function clipPlanIds() {
  const r = CL.res, m = modById(CL.mod) || {}, ai = CL.ai && !CL.ai.error && CL.ai !== "wait" ? CL.ai : null;
  return [...new Set([...r.fb.fix.flatMap(f => f.gym), ...(ai?.gym || []), ...(m.land || [])])].filter(eqOk).slice(0, 5);
}
function drawClipBody() {
  const r = CL.res, m = modById(CL.mod) || {}, M = r.m, ai = CL.ai && CL.ai !== "wait" && !CL.ai.error ? CL.ai : null;
  const conf = M.confidence, surf = CL.where === "surf", tracked = M.found >= 0.2;
  const confTxt = { high: "Clear. The measurements are reliable.", medium: "OK. Some frames were hard to read, so treat the numbers as a guide.", low: "Poor. The body was too small, blurry or out of frame for good numbers. Film closer, or send it to your coach." }[conf];
  let h = `<div class="card"><div class="row" style="justify-content:space-between;margin:0"><h3>Tracking</h3><span class="tag clc-${conf}">${conf === "high" ? "Clear" : conf === "medium" ? "OK" : "Poor"}</span></div><div class="muted">${confTxt}${surf ? " Surf clips from the beach are hard to track through spray and distance, so get a coach to check this one." : ""}</div>
    ${tracked && M.knee != null ? `<div class="clnums"><div><b>${M.knee}°</b>knee bend</div><div><b>${M.torso}°</b>chest lean</div><div><b>${M.stance}</b>stance width</div>${M.pop != null ? `<div><b>${M.pop}s</b>pop-up</div>` : M.head != null ? `<div><b>${M.head}°</b>head tilt</div>` : ""}</div>` : ""}</div>`;
  h += `<div class="card"><h3>Coach says</h3>`;
  if (!tracked) h += `<p class="muted">The tracker couldn't find a body in most of this clip, so there's nothing measured to go on.${AI_API ? " The AI coach can still look at it below." : ""}</p>`;
  else if (!r.fb.good.length && !r.fb.fix.length) h += `<p class="muted">The body was tracked, but there wasn't a clear standing stance or pop-up to measure. Film the whole move, side-on.</p>`;
  if (r.fb.good.length) h += `<div class="clgood">${r.fb.good.map(g => `<div>✓ ${esc(g)}</div>`).join("")}</div>`;
  h += r.fb.fix.map(f => `<div class="clfix"><div><b>→ ${esc(f.fix)}</b></div><div class="muted">${esc(f.seen)}</div>${M.at[f.k] != null ? `<button class="btn ghost" data-clt="${f.k}">Show me</button>` : ""}</div>`).join("");
  if (AI_API) {
    if (CL.ai === "wait") h += `<div class="rubl" style="margin-top:10px"><b>AI coach</b>Watching your clip. This takes about a minute.</div>`;
    else if (CL.ai?.error) h += `<div class="rubl" style="margin-top:10px"><b>AI coach</b>${esc(CL.ai.error)}</div>`;
    else if (ai) h += `<div class="rubl on" style="margin-top:10px"><b>AI coach${ai.level && ai.level !== "Can't tell" ? " · " + esc(ai.level) : ""}${ai.confidence ? " · " + esc(ai.confidence) + " confidence" : ""}</b>${ai.good?.length ? `<div>✓ ${ai.good.map(esc).join("<br>✓ ")}</div>` : ""}${ai.fix?.length ? `<div style="margin-top:6px">→ ${ai.fix.map(esc).join("<br>→ ")}</div>` : ""}<div class="muted" style="margin-top:6px">${esc(ai.seen || "")}</div></div>`;
  } else h += `<div class="muted" style="margin-top:10px">AI coach notes on this clip switch on with the AI coach.</div>`;
  h += `</div>`;
  const demo = MODEL[CL.mod] && DEMOS[MODEL[CL.mod]];
  h += `<div class="card"><h3>How it should look</h3>${demo ? `<canvas id="clmodel" class="clmodel"></canvas><div class="muted">${esc(demo.tips.join(" "))}</div>` : `<div class="muted">${esc(m.d || "")}</div>`}
    <div class="row"><a class="btn ghost" style="display:inline-flex;align-items:center;text-decoration:none" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent("surfing " + (m.n || "") + " slow motion")}">▶ Watch good surfers</a>${m.live ? `<button class="btn ghost" data-live="${m.live}">🎥 Coach me live</button>` : ""}</div></div>`;
  const drills = [...new Set([...r.fb.fix.map(f => f.drill), ai?.next_drill, ai?.land_drill, CL.where === "skate" || !r.fb.fix.length ? m.skate : null].filter(Boolean))].slice(0, 4);
  if (drills.length) h += `<div class="card"><h3>Drills for your next session</h3><ul>${drills.map(d => `<li>${esc(d)}</li>`).join("")}</ul></div>`;
  const ids = clipPlanIds(), f = profile?.clipFocus, on = f && f.mod === CL.mod && f.until >= ymd(now);
  if (ids.length) h += `<div class="card"><h3>Your fitness plan for this</h3><div class="muted">Gym work that builds what this clip needs${profile ? ", matched to your gear" : ""}.</div>${ids.map(id => { const x = LIBBY[id]; return `<div class="brk"><span>${esc(x[1])}<br><span class="muted">${esc(x[8])}</span></span><span style="text-align:right"><b>${x[4]} × ${esc(x[5])}</b><br>${demoFor(id, x[7]) ? `<button class="olink" data-demo="${esc(id)}" data-dlive="${esc(x[7] || "")}" data-name="${esc(x[1])}" data-cue="${esc(x[8])}">▶ Watch</button>` : ""}</span></div>`; }).join("")}
    ${profile ? `<div class="row"><button class="btn ${on ? "ghost" : "coral"}" id="cladd">${on ? "In your plan until " + esc(f.until.slice(5)) : "Add to my plan for 4 weeks"}</button></div>` : `<div class="muted" style="margin-top:6px">Set up your plan on the Today tab to add these to your workouts.</div>`}</div>`;
  if (conf === "low" || surf || (ai && ai.coach_check)) h += `<div class="card"><h3>Get a coach's eye on it</h3><div class="muted">${surf ? "Surf clips from the beach need a human coach to judge properly." : "This one is hard for the app to judge."} Send the clip and these notes to your coach.</div><div class="row"><button class="btn coral" id="clshare">Send to my coach</button></div><div class="muted" style="margin-top:6px">Opens your phone's share menu. Coach review inside the app comes with the Teams level.</div></div>`;
  h += `<div class="row"><button class="btn ghost" id="clnew">Analyse another clip</button></div>`;
  $("clbody").innerHTML = h;
  const mc = $("clmodel"); if (mc) { const dpr = Math.min(2, devicePixelRatio || 1), rr = mc.getBoundingClientRect(); mc.width = rr.width * dpr; mc.height = rr.height * dpr; }
}
function nearFrame(ms) { const fr = CL.res.frames; let best = null, bd = 1e9; for (const f of fr) { const d = Math.abs(f.t - ms); if (d < bd && f.lm) { bd = d; best = f; } } return bd <= 250 ? best : null; }
function clipGhost(c, w, h, lm, k) {
  const mm = measure(lm, w, h); if (!mm) return;
  c.save(); c.strokeStyle = GOOD; c.fillStyle = GOOD; c.lineWidth = Math.max(4, w / 160); c.lineCap = "round";
  const L = mm.leg || h / 4, dir = Math.sign(mm.nose.x - mm.hip.x) || 1;
  const line = (a, b, dash) => { c.setLineDash(dash ? [14, 10] : []); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); };
  const ring = p => { c.setLineDash([]); c.beginPath(); c.arc(p.x, p.y, L * 0.18, 0, 7); c.stroke(); };
  if (k === "stiff" || k === "knees") { ring(mm.kn); line({ x: mm.hip.x, y: mm.hip.y + L * 0.15 }, { x: mm.hip.x + dir * L * 0.4, y: mm.hip.y + L * 0.15 }, true); }
  if (k === "hunch") { const a = 20 / D2; line(mm.hip, { x: mm.hip.x + dir * L * 0.7 * Math.sin(a), y: mm.hip.y - L * 0.7 * Math.cos(a) }); }
  if (k === "narrow" || k === "wide") { const mid = (lm[27][0] + lm[28][0]) / 2 * w, y = Math.max(lm[27][1], lm[28][1]) * h + 8, half = L * 0.42; line({ x: mid - half, y }, { x: mid + half, y }, true); }
  if (k === "eyes") { const e = { x: mm.nose.x + dir * L * 0.6, y: mm.ear.y }; line(mm.nose, e); c.beginPath(); c.moveTo(e.x, e.y); c.lineTo(e.x - dir * 16, e.y - 12); c.lineTo(e.x - dir * 16, e.y + 12); c.fill(); }
  if (k === "arms") ring({ x: mm.sh.x + dir * L * 0.35, y: (mm.sh.y + mm.hip.y) / 2 });
  c.restore();
}
const D2 = 180 / Math.PI;
function clipLoop() {
  if (!CL || CL.stage !== "result") return;
  CL.raf = requestAnimationFrame(clipLoop);
  const v = $("clvid"), c = $("clcv"); if (!v || !c || !v.videoWidth) return;
  if (c.width !== v.videoWidth) { c.width = v.videoWidth; c.height = v.videoHeight; }
  const x = c.getContext("2d"), w = c.width, h = c.height; x.clearRect(0, 0, w, h);
  const f = CL.lines !== false && nearFrame(v.currentTime * 1000);
  if (f) { skel(x, w, h, f.lm, "#3b86ff"); x.fillStyle = "#ff5a36"; for (const i of [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28]) { x.beginPath(); x.arc(f.lm[i][0] * w, f.lm[i][1] * h, Math.max(5, w / 200), 0, 7); x.fill(); } }
  if (CL.ghost && v.paused && f) clipGhost(x, w, h, f.lm, CL.ghost);
  const mc = $("clmodel"), demo = MODEL[CL.mod] && DEMOS[MODEL[CL.mod]];
  if (mc && demo && mc.width) { const n = performance.now(); CL.ms = (CL.ms || 0) + (n - (CL.last || n)) * (CL.rate || 1); CL.last = n; drawDemo(mc.getContext("2d"), mc.width, mc.height, demo, CL.ms, { face: (CL.face ||= mentorFace()) }); }
}
async function runClip(file) {
  if (CL.url) URL.revokeObjectURL(CL.url);
  Object.assign(CL, { file, url: URL.createObjectURL(file), stage: "busy", prog: 0, msg: "Loading the body tracker. The first time takes a little while.", ai: null, ghost: null, rate: 1, lines: true });
  drawClip();
  // Phones only decode frames for a video that's in the page, so it sits off screen while it's read
  const v = document.createElement("video"); v.muted = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.preload = "auto"; v.style.cssText = "position:fixed;left:-9999px;top:0;width:320px;height:240px;opacity:0;pointer-events:none"; document.body.appendChild(v); v.src = CL.url;
  try {
    await new Promise((res, rej) => { v.onloadeddata = res; v.onerror = () => rej(new Error("That video couldn't be opened. Try one filmed with your phone's camera.")); setTimeout(() => rej(new Error("That video took too long to open. Try a shorter clip.")), 20000); });
    try { await v.play(); v.pause(); } catch {}
    const lmk = await clipModel(), full = isFinite(v.duration) ? v.duration : 20, dur = Math.min(full, 20), fps = 6, n = Math.floor(dur * fps);
    if (n < 6) throw new Error("That clip is too short. Film at least a couple of seconds of the move.");
    const frames = [], stills = [], want = new Set(Array.from({ length: 8 }, (_, i) => Math.floor((i + 0.5) * n / 8)));
    for (let i = 0; i < n; i++) {
      if (!CL || CL.stage !== "busy") return;
      const t = i / fps; v.currentTime = Math.min(t, Math.max(0, full - 0.05));
      await new Promise(res => { v.onseeked = res; setTimeout(res, 1500); });
      let pose = null; try { const out = lmk.detectForVideo(v, clipTs += 100); pose = out.landmarks?.[0]?.map(p => [+p.x.toFixed(4), +p.y.toFixed(4), +(p.visibility ?? 1).toFixed(2)]) || null; } catch {}
      frames.push({ t: Math.round(t * 1000), lm: pose });
      if (AI_API && want.has(i)) stills.push(shrink(v, v.videoWidth, v.videoHeight));
      CL.prog = (i + 1) / n; if ($("clprog")) { $("clprog").style.width = Math.round(CL.prog * 100) + "%"; $("clmsg").textContent = `Tracking your body: ${Math.round(CL.prog * 100)}%`; }
    }
    const M = analyse(frames, [v.videoWidth, v.videoHeight], CL.where), fb = feedback(M);
    CL.res = { m: M, fb, frames }; CL.stage = "result"; CL.ai = AI_API ? "wait" : null;
    const rec = { d: ymd(now), mod: CL.mod, where: CL.where, conf: M.confidence, good: fb.good, fix: fb.fix.map(f => ({ k: f.k, fix: f.fix })), knee: M.knee, pop: M.pop };
    CLIPS.push(rec); if (CLIPS.length > 30) CLIPS.splice(0, CLIPS.length - 30); store.set("sfc-clips", CLIPS);
    drawClip();
    say(M.found < 0.2 ? "I couldn't track your body in this one. Try filming closer, side-on." : fb.fix[0] ? "Here's your clip. One thing to work on: " + fb.fix[0].fix : "Here's your clip. That looks solid.", true);
    if (AI_API) {
      const mod = modById(CL.mod) || {};
      try { CL.ai = await aiCall("clip", { frames: stills, move: mod.n, rubric: mod.rub || {}, kind: CL.where, metrics: metricsText(M), library: LIB.map(x => [x[0], x[1]]) }); rec.ai = { level: CL.ai.level, good: CL.ai.good, fix: CL.ai.fix }; store.set("sfc-clips", CLIPS); }
      catch (err) { CL.ai = { error: err.message || "The AI coach couldn't look at this one." }; }
      if (CL?.stage === "result" && $("clbody")) drawClipBody();
    }
  } catch (err) { if (CL && CL.stage === "busy") { CL.stage = "error"; CL.msg = err.message || "Something went wrong reading that clip."; drawClip(); } }
  finally { v.pause(); v.removeAttribute("src"); v.remove(); }
}
async function shareClip() {
  const r = CL.res, m = modById(CL.mod), ai = CL.ai && !CL.ai.error && CL.ai !== "wait" ? CL.ai : null;
  const text = [`Clip: ${m?.n || "surf"} (${WHERE[CL.where][0].toLowerCase()}), ${ymd(now)}`, ...(ai?.fix || r.fb.fix.map(f => f.fix)).map(x => "To fix: " + x), ...(ai?.good || r.fb.good).map(x => "Good: " + x), `Tracking: ${r.m.confidence}.`].join("\n");
  try {
    if (navigator.canShare?.({ files: [CL.file] })) await navigator.share({ files: [CL.file], title: "My surf clip", text });
    else if (navigator.share) await navigator.share({ title: "My surf clip", text });
    else { await navigator.clipboard.writeText(text); $("clcue").textContent = "Notes copied. Send them with the video to your coach."; }
  } catch {}
}
function focusCard() {
  const f = profile?.clipFocus; if (!SURF_COACH || !f || f.until < ymd(now)) return "";
  return `<div class="card"><div class="row" style="justify-content:space-between;margin:0"><h3>Clip focus: ${esc(modById(f.mod)?.n || "")}</h3><span class="tag">to ${esc(f.until.slice(5))}</span></div><div class="muted">From your clip on ${esc(f.d.slice(5))}, your workouts include ${esc(f.ids.map(i => LIBBY[i]?.[1]).filter(Boolean).join(", ").toLowerCase())}.</div><div class="row"><button class="btn ghost" data-clipopen="${f.mod}">New clip</button><button class="btn ghost" id="clfstop">Stop the focus</button></div></div>`;
}
function setFocus(f) { profile = { ...profile }; if (f) profile.clipFocus = f; else delete profile.clipFocus; store.set("sfc-profile", profile); PLAN = buildPlan(profile); applyPaddleDay(); }
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.clipopen !== undefined) { openClip(b.dataset.clipopen); return; }
  if (b.id === "clfstop") { setFocus(null); render(); return; }
  if (!CL || $("clipan").hidden) return;
  if (b.id === "clclose") { closeClip(); return; }
  if (b.dataset.clw) { CL.where = b.dataset.clw; drawClip(); return; }
  if (b.id === "clnew") { cancelAnimationFrame(CL.raf); CL.stage = "setup"; drawClip(); return; }
  const v = $("clvid");
  if (b.id === "clplay" && v) { if (v.paused) { CL.ghost = null; v.play(); b.textContent = "Pause"; } else { v.pause(); b.textContent = "Play"; } return; }
  if (b.id === "clspeed" && v) { CL.rate = CL.rate === 1 ? 0.5 : CL.rate === 0.5 ? 0.25 : 1; v.playbackRate = CL.rate; b.textContent = CL.rate === 1 ? "½ speed" : CL.rate === 0.5 ? "¼ speed" : "Normal speed"; return; }
  if (b.id === "cllines") { CL.lines = CL.lines === false; b.setAttribute("aria-pressed", String(CL.lines)); b.textContent = CL.lines ? "Lines on" : "Lines off"; return; }
  if (b.dataset.clt && v) { const k = b.dataset.clt, f = CL.res.fb.fix.find(x => x.k === k); v.pause(); v.currentTime = CL.res.m.at[k] / 1000; CL.ghost = FIX[k].ghost; $("clplay").textContent = "Play"; $("clcue").textContent = (CL.ghost ? "Green shows where to be. " : "") + (f?.fix || ""); $("clstage").scrollIntoView({ behavior: "smooth", block: "start" }); say(f?.fix || "", true); return; }
  if (b.id === "cladd" && profile) {
    const f = profile.clipFocus; if (f && f.mod === CL.mod && f.until >= ymd(now)) return;
    const until = new Date(now); until.setDate(until.getDate() + 28);
    setFocus({ mod: CL.mod, ids: clipPlanIds().slice(0, 4), d: ymd(now), until: ymd(until) });
    if (isSkill(CL.mod) && !PATH.work.includes(CL.mod)) { PATH.work = [...PATH.work, CL.mod].slice(-3); savePath(); }
    drawClipBody(); tell("Added. Your next four weeks of workouts lean into this."); return;
  }
  if (b.id === "clshare") { shareClip(); return; }
});
document.addEventListener("change", e => {
  const t = e.target; if (!CL) return;
  if (t.id === "clmove") { CL.mod = t.value; return; }
  if (t.id === "clfile" && t.files?.[0]) { runClip(t.files[0]); t.value = ""; }
});

/* ---------------- Rest timer with spoken countdown and breathing between sets ---------------- */
let rLeft = 60, rTotal = 60, rIv = null, rNext = "Next set.", gT = [], bpi = 0, acx = null;
const fmt = s => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
const BPAT = [
  { intro: "Recovery sighs. Two sniffs in, then a long breath out.", steps: [["Sniff in", "In", 1], ["Sniff in again", "Again", 1], ["Breathe out", "Out", 6]] },
  { intro: "Slow breathing. In through your nose for four, out through your mouth for six.", steps: [["Breathe in", "In", 4], ["Breathe out", "Out", 6]] },
  { intro: "Box breathing. In for three, hold for three, out for three, hold for three.", steps: [["Breathe in", "In", 3], ["Hold", "Hold", 3], ["Breathe out", "Out", 3], ["Hold", "Hold", 3]] },
  { intro: "Belly breathing. Fill your belly for three, then out slowly through pursed lips for six.", steps: [["Belly in", "In", 3], ["Out through your lips", "Out", 6]] },
  { intro: "Even breathing. In for five, out for five.", steps: [["Breathe in", "In", 5], ["Breathe out", "Out", 5]] }
];
function drawRest() {
  const bar = $("rbar"); if (!bar) return;
  $("rt").textContent = fmt(Math.max(0, rLeft)); $("rtrack").style.width = (rIv ? (1 - rLeft / rTotal) * 100 : 0) + "%";
  bar.classList.toggle("live", !!rIv); $("rgo").textContent = rIv ? "Skip" : "Start";
}
function beep() { try { acx = acx || new AudioContext(); [0, .25, .5].forEach(t => { const o = acx.createOscillator(), g = acx.createGain(); o.frequency.value = 880; g.gain.value = .15; o.connect(g).connect(acx.destination); o.start(acx.currentTime + t); o.stop(acx.currentTime + t + .15); }); } catch {} }
function stopGuide() { gT.forEach(clearTimeout); gT = []; const g = $("rbg"); if (g) g.textContent = ""; }
function guideBreath(sec, pat, start) {
  stopGuide(); const at = (ms, fn) => gT.push(setTimeout(fn, ms)), show = s => { $("rbg").textContent = s; };
  const len = pat.steps.reduce((a, s) => a + s[2], 0); let t = start;
  const cycles = Math.max(0, Math.min(6, Math.floor((sec * 1000 - 15000 - start) / 1000 / len)));
  for (let c = 0; c < cycles; c++) { const v = c < 3;
    for (const [lbl, word, n] of pat.steps) { const t0 = t;
      at(t0, () => { show(n > 1 ? lbl + "… 1" : lbl); if (v) say(word, true); });
      for (let k = 2; k <= n; k++) at(t0 + (k - 1) * 1000, () => { show(lbl + "… " + k); if (v && n > 2) say(String(k), true); });
      t += n * 1000; } }
  at(t, () => show(cycles ? "Breathe normally" : ""));
}
function stopRest(msg) { stopGuide(); clearInterval(rIv); rIv = null; if (msg) $("rl").textContent = msg; drawRest(); }
function startRest(sec, label, nx) {
  try { acx = acx || new AudioContext(); acx.resume(); } catch {}
  if (nx) rNext = nx; rTotal = rLeft = sec; let s10 = sec <= 12; $("rl").textContent = "Resting · " + label; clearInterval(rIv);
  const end = Date.now() + sec * 1000;
  rIv = setInterval(() => { rLeft = Math.round((end - Date.now()) / 1000);
    if (!s10 && rLeft <= 10) { s10 = true; say("Ten seconds.", true); }
    if (rLeft <= 0) { beep(); say("Go. " + rNext, true); stopRest("Go. " + rNext); } else drawRest(); }, 250);
  drawRest();
}
// Called when a set is ticked done on the Today tab.
function restAfterSet(exId, i) {
  const p = pick().p, xi = p.ex.findIndex(x => x[0] === exId), e = p.ex[xi]; if (!e) return;
  const [, name, , , rest] = e, sets = setsFor(e); if (!rest) return;
  const nx = i + 1 < sets ? `${name}, set ${i + 2}.` : p.ex[xi + 1] ? `Next exercise, ${p.ex[xi + 1][1]}.` : "That was your last set. Great session.";
  const pat = BPAT[bpi++ % BPAT.length];
  startRest(rest, `${name} · set ${i + 1} done`, nx);
  guideBreath(rest, pat, 9000); // after the mentor's set-done line, explain the breathing, then guide it
  gT.push(setTimeout(() => { if (VOICE) say(`Rest ${rest} seconds. ${pat.intro}`, true); else $("rbg").textContent = pat.intro; }, 3200));
}
document.addEventListener("click", e => {
  const b = e.target.closest("#rbar button"); if (!b) return;
  if (b.id === "rgo") { if (rIv) stopRest("Rest skipped"); else startRest(rLeft > 0 ? rLeft : 60, "timer", "Next set."); }
  if (b.id === "rp15") { if (rIv) { const l = rLeft + 15; stopGuide(); startRest(l, $("rl").textContent.replace("Resting · ", "")); } else { rLeft += 15; drawRest(); } }
  if (b.id === "rm15") { if (rIv) { const l = Math.max(5, rLeft - 15); stopGuide(); startRest(l, $("rl").textContent.replace("Resting · ", "")); } else { rLeft = Math.max(5, rLeft - 15); drawRest(); } }
});

/* ---------------- Breathwork: guided breathing, visualisations and a land-only breath-hold table ---------------- */
const BREATH = [
  { name: "Box breathing", time: "3 min", use: "Calm and focus before a heat, a big set or a big swell.", phases: [["In", 4], ["Hold", 4], ["Out", 4], ["Hold", 4]], rounds: 11 },
  { name: "Recovery sighs", time: "1 min", use: "Between sets or after a long paddle. Two breaths in through the nose, one long breath out brings your heart rate down fast.", phases: [["In", 2], ["Top up", 1], ["Long out", 6]], rounds: 6 },
  { name: "Cool-down breathing", time: "4 min", use: "After training to switch off and start recovering. Longer out-breaths calm you down.", phases: [["In", 4], ["Out", 6]], rounds: 24 },
  { name: "Visualisation: calm in a hold-down", time: "3 min", use: "Rehearse staying loose and calm through a two-wave hold-down, so your body knows what to do when it happens for real.", script: [
    ["Sit or lie down somewhere comfortable. Close your eyes.", 8], ["Breathe in slowly through your nose, and out long through your mouth.", 10], ["Again. In, and a long, slow out. Let your shoulders drop.", 12],
    ["Picture yourself sitting out the back. The water is cool and the sun is on your back.", 12], ["A set stands up on the horizon. You turn, paddle, and you are in.", 10], ["The lip pitches. You take one calm, full breath and go under.", 10],
    ["The wave grabs you. You let it. Arms loose, body soft, like a rag doll.", 12], ["Your mind is calm. You have far more air than you think.", 12], ["Count slowly in your head. One. Two. Three. Relaxed muscles use less oxygen.", 12],
    ["The turbulence fades. You open your eyes, find the light, and swim up calmly.", 12], ["You surface. A breath in, a breath out. Look for the next wave.", 10], ["Here comes the second wave. One calm breath, duck under, stay loose.", 12],
    ["You are through. Back on your board, paddling, in control.", 10], ["Remember this feeling. Calm, loose, patient. That is how you handle every hold-down.", 10], ["One more deep breath in, and out. Open your eyes when you are ready.", 10]] },
  { name: "Visualisation: the perfect wave", time: "3 min", use: "Rehearse a whole wave from picking it to kicking out: paddle, pop-up, bottom turn, top turn, link it up.", script: [
    ["Get comfortable and close your eyes. Breathe in through your nose, long breath out.", 10], ["You are out the back at your favourite break. Feel the board under you and the water on your hands.", 12],
    ["Watch the horizon. A set is coming. Pick the second wave, the one with the best shape.", 12], ["Turn and line up. Three strong, deep paddles. Feel the wave lift the tail.", 10],
    ["Chest up, hands under your chest. Pop. Your feet land in one move, front foot between your hands.", 12], ["You are low, knees bent, eyes down the line. The face opens up in front of you.", 12],
    ["Drop down, compress, and lean into a strong bottom turn. Eyes on the lip.", 12], ["Drive up the face. Turn your head and shoulders, and the board follows. Spray off the top.", 12],
    ["Back down, set your rail, and link the next turn. Smooth, fast, in control.", 12], ["Feel the speed, the sound, the spray. You are surfing exactly how you want to.", 12],
    ["Kick out and paddle back out smiling. You have done this a hundred times in your head.", 10], ["Breathe in, and out. Open your eyes when you are ready, and take that feeling into the water.", 10]] },
  { name: "Visualisation: pre-heat nerves", time: "3 min", use: "Turn nerves into focus before a heat: your plan, patience, and resetting after a bad wave.", script: [
    ["Sit somewhere quiet. Close your eyes. Breathe in for four, out for six.", 12], ["Again. In for four, out for six. Nerves are just energy getting you ready.", 12],
    ["Picture the beach before your heat. Rash vest on, board waxed, leash checked.", 10], ["Watch the lineup. Notice where the sets are breaking and where the channel is.", 12],
    ["See yourself paddling out through the channel, calm and strong, saving energy.", 12], ["The horn goes. You sit in your spot and breathe. You do not chase. You wait.", 12],
    ["A good set comes. You get priority and pick a wave with a clean, open face.", 12], ["You surf it exactly to your plan. A strong first turn, then commit to every section.", 12],
    ["Your first score is on the board. Now you only need one more good wave.", 10], ["If a wave goes wrong, let it go. Paddle back, breathe, and reset. Next wave.", 12],
    ["Five minutes left. You stay patient, find the set wave, and finish strong.", 10], ["The final horn. Whatever the result, you surfed your plan. Breathe in, and out.", 10], ["Open your eyes when you are ready. You are prepared.", 8]] },
  { name: "Visualisation: big-wave paddle-out", time: "3 min", use: "Rehearse reading big surf, timing the lulls, using the channel and staying calm if a set catches you.", script: [
    ["Close your eyes. Breathe in slowly, and let a long breath out.", 10], ["Picture yourself on the beach. The surf is bigger than usual. Sit and watch for at least ten minutes.", 12],
    ["Count the waves in each set. Time the lulls. Find the channel and the rip that runs out.", 12], ["Plan your way back in too, in case your leash breaks. Now you are ready.", 10],
    ["Walk to the water. You wait for the set to finish. The lull starts. You go.", 10], ["Paddle with long, strong strokes into the channel. Calm, not rushed.", 12],
    ["A set appears. You stay in the channel, or paddle wide toward the shoulder.", 12], ["If one catches you, take a calm breath early, push the board aside, and dive deep under the white water.", 12],
    ["Stay loose underneath. Come up, grab your board, and keep paddling. You are fine.", 12], ["You make it out the back. Sit wide of the peak and watch a few sets first.", 12],
    ["Your breath is slow, your mind is clear. You pick your wave when you are ready, not before.", 12], ["Breathe in, and out. Open your eyes, calm and ready.", 8]] },
  { name: "Visualisation: crowded lineup", time: "3 min", use: "Strategy and state of mind for a packed break: read it first, respect the lineup, find the waves others miss, stay patient.", script: [
    ["Close your eyes. Breathe in through your nose, and let a long breath out.", 10], ["You pull up and the lineup is packed. Notice any frustration, then let it go. It is the same ocean.", 12],
    ["Before you paddle out, watch for ten minutes. Who are the locals? Where do the sets break? Is there a second peak nobody is surfing?", 14], ["Paddle out wide, through the channel, not through the middle of the pack.", 10],
    ["Sit off to the side at first. Say g'day, smile, and wait your turn. Respect earns you waves.", 12], ["Know the rule. The surfer closest to the peak has the wave. Never drop in, and never snake around people.", 12],
    ["Look for the waves others miss. The wide ones, the inside reforms, the ones between sets.", 12], ["Be ready early. Get in position before the wave arrives, then paddle hard and fully committed.", 12],
    ["When you go, go. A clear, committed paddle tells everyone that wave is yours.", 10], ["When you get a wave, make it count. Then paddle back out wide and wait your turn again.", 12],
    ["If you miss one or get burned, breathe it out. Stay patient. Frustration costs you waves.", 12], ["Picture yourself relaxed, friendly and switched on, picking off good waves all session.", 10],
    ["Breathe in, and out. Open your eyes, and take that calm into the lineup.", 8]] },
  { name: "Breath-hold table", time: "about 18 min", use: "Builds comfort holding your breath for hold-downs. Same hold each round, shorter rest each time.", table: true }
];
let bTimer = 0, bTick = 0, bHold = 60;
function drawBreathList() {
  $("blist").innerHTML = BREATH.map((x, i) => `<div class="card"><div class="row" style="justify-content:space-between;margin:0"><h3>${esc(x.name)}</h3><span class="tag">${esc(x.time)}</span></div><div class="muted">${esc(x.use)}</div>${x.table ? `<div class="issue"><b>On land only, sitting or lying down.</b>Never practise breath-holds in or near water, including the bath or a pool: you can black out without warning. Don't over-breathe before a hold. Stop if you feel dizzy or tingly.</div><div class="muted">Hold time: pick about half your comfortable max.</div><div class="row">${[30, 45, 60, 75, 90].map(s => `<button class="btn ghost bh" data-h="${s}" aria-pressed="${s === bHold}">${s}s</button>`).join("")}</div>` : ""}<div class="row"><button class="btn coral bgo" data-i="${i}">Start</button></div></div>`).join("");
}
function openBreath() { stopRest(); bStop(); drawBreathList(); $("blist").hidden = false; $("bplay").hidden = true; $("bname").textContent = "Breathwork"; $("breath").hidden = false; document.body.style.overflow = "hidden"; }
function closeBreath() { bStop(); $("breath").hidden = true; document.body.style.overflow = ""; }
function bSteps(x) {
  if (x.script) return x.script.map(([t, sec], i) => ({ l: t, sec, sc: i % 2 ? .62 : .8, say: t, rd: i + 1 }));
  const s = [];
  if (x.table) { for (let i = 0; i < 8; i++) { s.push({ l: "Breathe normally", sec: 120 - 15 * i, sc: .6, say: "Breathe normally and relax.", rd: i + 1 }); s.push({ l: "Hold", sec: bHold, sc: 1, say: "Last breath in. Hold.", rd: i + 1 }); } return s; }
  for (let r = 0; r < x.rounds; r++) x.phases.forEach(([l, sec], j) => { const prev = j ? x.phases[j - 1][0] : ""; const sc = /In|Top/.test(l) ? 1 : /out|Out/.test(l) ? .45 : (/Out/.test(prev) ? .45 : 1); s.push({ l, sec, sc, say: l, rd: r + 1 }); });
  return s;
}
function bRun(x) {
  bStop(); const st = bSteps(x), c = $("bcirc"); let i = 0;
  $("blist").hidden = true; $("bplay").hidden = false; $("bname").textContent = x.name;
  const total = x.table ? 8 : x.script ? x.script.length : x.rounds;
  $("bphase").classList.toggle("script", !!x.script);
  const next = () => {
    const p = st[i++];
    if (!p) { $("bphase").textContent = "Done"; $("bcount").textContent = ""; $("bround").textContent = "Nice work."; c.style.transitionDuration = "1.5s"; c.style.transform = "scale(.5)"; say("Done. Nice work.", true); return; }
    $("bphase").textContent = !VOICE && x.table ? p.say : p.l; c.style.transitionDuration = p.sec + "s"; c.style.transform = `scale(${p.sc})`; say(p.say, true);
    $("bround").textContent = x.script ? `Part ${p.rd} of ${total}${VOICE ? "" : ". No voice yet, so read along"}` : `Round ${p.rd} of ${total}`;
    let left = p.sec; $("bcount").textContent = fmt(left); clearInterval(bTick);
    bTick = setInterval(() => { left--; $("bcount").textContent = fmt(Math.max(0, left)); if (x.table && p.l === "Hold" && left === 10) say("Ten seconds.", true); }, 1000);
    bTimer = setTimeout(next, p.sec * 1000);
  };
  next();
}
function bStop() { clearTimeout(bTimer); clearInterval(bTick); try { speechSynthesis.cancel(); } catch {} }
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.id === "breathbtn") { openBreath(); return; }
  if (!b.closest("#breath")) return;
  if (b.classList.contains("bgo")) bRun(BREATH[+b.dataset.i]);
  else if (b.classList.contains("bh")) { bHold = +b.dataset.h; drawBreathList(); }
  else if (b.id === "bback") { bStop(); openBreath(); }
  else if (b.id === "bclose") closeBreath();
});

// Today has two views. Home: three big buttons and a few tiles. Session: the workout as one-line rows.
// Tap a row or tile to open it; one is open at a time, so each view fits on about one screen.
let openRow = "", inSession = false;
const rowEl = k => [...document.querySelectorAll("[data-row]")].find(x => x.dataset.row === k);
// When a row is finished, open the next thing to do
function advance() { openRow = nextRow(pick().p, ymd(now)); render(); rowEl(openRow)?.scrollIntoView({ block: "center", behavior: "smooth" }); }
const ICON = { go: '<path d="M8 5l11 7-11 7z" fill="currentColor"/>', next: '<path d="M5 6h14v13H5zM5 10h14M9 3v4M15 3v4"/>', paddle: '<path d="M3 9c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2c1.5 0 2 .7 3 1.300M3 14c2.5 0 2.500-2 5-2s2.500 2 5 2 2.500-2 5-2c1.500 0 2 .7 3 1.300M3 19c2.500 0 2.500-2 5-2s2.500 2 5 2 2.500-2 5-2c1.500 0 2 .7 3 1.300"/>', breath: '<path d="M3 9h10a2.500 2.500 0 1 0-2.500-2.500M3 13h15a2.500 2.500 0 1 1-2.500 2.500M3 17h7a2 2 0 1 1-2 2"/>' };
const bigBtn = (id, icon, text, main) => `<button class="bigb${main ? " main" : ""}" id="${id}"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[icon]}</svg><b>${text}</b></button>`;
function fold(key, title, side, body, done) {
  const on = openRow === key;
  return `<div class="fold${on ? " on" : ""}${done ? " done" : ""}"><button class="fhead" data-row="${esc(key)}" aria-expanded="${on}"><b>${title}</b><span>${side}</span></button>${on ? `<div class="fbody">${body()}</div>` : ""}</div>`;
}
// Everything that isn't today's session sits in a grid of small tiles: a label, a few words, and the detail a tap away
function tile(label, text, attrs) { return `<button class="tile" ${attrs}><span>${label}</span><b>${text}</b></button>`; }
function panelTile(key, label, text, body) {
  const on = openRow === key;
  return { tile: tile(label, text, `data-row="${key}" aria-expanded="${on}"`), panel: on ? `<div class="card panel">${body()}</div>` : "" };
}
// Real people doing the exercise (videos.js): the picked video up top, then YouTube's whole list so people can choose someone they like
const ytList = (name, text) => `<a class="btn ghost yt" target="_blank" rel="noopener" href="${searchUrl(name)}" aria-label="See all the YouTube videos for ${esc(name)}">${text}</a>`;
function videoCard(id, name) {
  const v = pickFor(id); if (!v) return ytList(name, "▶ Choose a video on YouTube");
  return `<a class="vid" target="_blank" rel="noopener" href="${v.url}" aria-label="Watch ${esc(name)} on YouTube: ${esc(v.title)}"><span class="vth"><img src="${v.img}" alt="" loading="lazy"><i>▶</i></span><span class="vtx"><b>${esc(v.title)}</b><span>${esc(v.by)} · ${esc(v.len)}</span></span></a>${ytList(name, "More videos to choose from")}`;
}
// No picture (offline, or YouTube's pictures blocked): the card keeps its play button
document.addEventListener("error", e => { if (e.target.matches?.(".vth img")) e.target.remove(); }, true);
function exerciseRow(e, date) {
  const [id, name, , reps, rest, live, cue] = e, sets = setsFor(e), k = `${date}_${id}`, r = LOG[k] || { s: [] };
  const n = Array.from({ length: sets }, (_, i) => r.s[i]?.d).filter(Boolean).length;
  return fold("ex:" + id, esc(name), n ? `${n}/${sets} ${n >= sets ? "✓" : "done"}` : `${sets} × ${esc(reps)}`, () => {
    const last = lastFor(id, date), tg = targetFor(e, last), lv = liveFor(id, live);
    let rows = "";
    for (let i = 0; i < sets; i++) {
      const v = r.s[i] || {}, pw = tg?.w ? String(tg.w) : "kg", pr = tg ? String(tg.r) : reps;
      rows += `<div class="big">${i + 1}</div><input inputmode="decimal" placeholder="${esc(pw)}" id="w-${k}-${i}" data-k="${k}" data-i="${i}" data-f="w" value="${esc(v.w)}" aria-label="Set ${i + 1} weight"><input inputmode="numeric" placeholder="${esc(pr)}" id="r-${k}-${i}" data-k="${k}" data-i="${i}" data-f="r" value="${esc(v.r)}" aria-label="Set ${i + 1} reps"><button class="tick" data-k="${k}" data-i="${i}" data-ex="${esc(id)}" aria-pressed="${!!v.d}" aria-label="Set ${i + 1} done">✓</button>`;
    }
    const lastTxt = last ? `Last time (${esc(last.date.slice(5))}): <b>${last.sets.map(s => `${esc(s.w || "BW")}×${esc(s.r || "?")}`).join(", ")}</b>` : "";
    return `<div class="vids">${videoCard(id, name)}</div><div class="muted">${esc(cue)} Rest ${rest}s.</div>
      ${tg ? `<div class="goal"><b>Today: ${tg.w ? esc(tg.w) + " kg × " : ""}${esc(tg.r)}</b> ${esc(tg.why)}</div>` : ""}
      <div class="sets">${rows}</div>
      <div class="row exbtns">${lv ? `<button class="btn coral" data-live="${lv}">🎥 Coach me</button>` : ""}${demoFor(id, live) ? `<button class="btn ghost" data-demo="${esc(id)}" data-dlive="${esc(lv || "")}" data-name="${esc(name)}" data-cue="${esc(cue)}">${C().solo ? "Demo" : "Watch " + esc(C().name.split(" ").pop())}</button>` : ""}</div>
      ${lastTxt ? `<div class="lasttime">${lastTxt}</div>` : ""}<div class="breathcue">🌬 ${esc(breathFor(id))}</div>`;
  }, n >= sets);
}
// The next thing to do: the warm-up if nothing's been done yet, then the first exercise with sets left
function nextRow(p, date) {
  const nx = p.ex.find(e => { const r = LOG[`${date}_${e[0]}`] || { s: [] }; return Array.from({ length: setsFor(e) }, (_, i) => r.s[i]?.d).some(d => !d); });
  return !nx ? "" : begun(p, date) ? "ex:" + nx[0] : "warm";
}
const begun = (p, date) => (WARMD[date + "_" + p.d] || []).length > 0 || p.ex.some(e => (LOG[`${date}_${e[0]}`]?.s || []).some(s => s?.d));
// Home is two panes side by side: the one workout picked for today, and everything else a swipe or tap away.
let pane = 0;
function renderToday() {
  const date = ymd(now), pk = pick(), p = pk.p, t = todayState();
  if (inSession && p.ex.length) {
    const cut = pk.all && p.ex.length < pk.all && !t.full;
    return `<header><button class="sback" id="sback" aria-label="Back to Today">‹</button><h1>${esc(p.name)}</h1><span class="muted">${p.ex.length} exercises</span></header>${warmCard(p)}${p.ex.map(e => exerciseRow(e, date)).join("")}${cut ? `<button class="olink" id="dofull">Do all ${pk.all} exercises</button>` : ""}`;
  }
  const left = nextRow(p, date), on = begun(p, date), sets = p.ex.reduce((n, e) => n + (LOG[`${date}_${e[0]}`]?.s || []).filter(s => s?.d).length, 0), mins = Math.max(10, Math.round((parseInt((profile || {}).length, 10) || 45) * Math.min(1, p.ex.length / (pk.all || p.ex.length)) / 5) * 5);
  const day = PLAN[dayIdx], w = cycleWeek(), ps = profile ? [panelTile("cycle", `Week ${w} of 4`, `${CYCLE[w - 1][0]} week`, cycleBar), goalsCard(), spaceCard()].filter(Boolean) : [];
  return `<header><h1>Wayfinder <span style="color:var(--coral)">Fit</span></h1><button class="coachchip" id="coachchip" aria-label="Change your mentor"><span class="cav">${avatar(C(), myLook())}</span><b>${C().solo ? "No mentor" : esc(C().name)}</b></button></header>
  <div class="panes" id="panes"><section class="pane" aria-label="Today's workout">
    <div class="hero"><div class="hlab">${left ? "Today" : "Done for today"}</div><h2>${esc(p.name)}</h2><div class="bmeta">${left ? `${p.ex.length} exercises · about ${p.easy ? 15 : mins} minutes` : `${sets} sets ticked off. Nice work.`}</div>
      ${left ? `<p class="hwhy">${esc(pk.why)}${pk.note ? " " + esc(pk.note) : ""}</p>` : ""}
      <button class="btn coral hgo" id="gobtn">${!left ? "See what you did" : on ? "Keep going" : "Start"}</button></div>
    ${left ? `<div class="sorebox"><div class="soreq"><b>Sore anywhere?</b> Tap it to change the workout.</div><div class="otags">${SORE.map(([k, n]) => `<button class="otag" data-sore="${k}" aria-pressed="${t.sore.includes(k)}">${n}</button>`).join("")}</div></div>` : ""}
    <button class="fold more" data-pane="1"><b>More</b><span>Your week, paddle speed, breathwork ›</span></button>
  </section><section class="pane" aria-label="More">
    <button class="olink oback" data-pane="0">‹ Today's workout</button>
    <div class="days">${PLAN.map((x, i) => `<button class="day${i === todayIdx ? " now" : ""}${x.ex.length ? " on" : ""}" data-day="${i}" aria-pressed="${i === dayIdx}"${i === todayIdx ? ' aria-label="' + x.d + ', today"' : ""}>${x.d}</button>`).join("")}</div>
    <div class="banner"><div><h2>${esc(day.name)}</h2><div class="bmeta">${day.ex.length ? `${day.ex.length} exercises` : fitOnly(profile) ? "Walk, swim or an easy ride." : "Surf if there are waves."}</div></div>${day.ex.length ? `<button class="btn ghost" id="startbtn">Do this today</button>` : ""}</div>
    <div class="bigs">${bigBtn("paddlebtn", "paddle", "Paddle speed")}${bigBtn("breathbtn", "breath", "Breathwork")}</div>
    <div class="tiles">${ps.map(x => x.tile).join("")}${profile ? tile(`${parseInt(profile.days, 10) || 3} days a week`, "Edit my plan", 'id="editplan"') : ""}${profile && !fitOnly(profile) ? tile("My surfing", esc(profile.breaks || "Add my breaks"), 'id="editsurf"') : ""}</div>${ps.map(x => x.panel).join("")}
    ${surfWeekCard()}${focusCard()}${profile && acctOn() ? `<button class="olink" id="acctbtn">${acctUser ? "Account" : "Save my plan"}</button>` : ""}
    <p class="note">How your workout is picked: simple rules, not AI. It looks at what you trained in the last few days, what's left this week, what's sore, how much you usually finish and what you usually leave out.</p>
  </section></div>`;
}
function renderCoachTab() {
  return `<header><div><h1>Live coach</h1><div class="sub">Prop your phone up, step back, and lift. ${VOICE ? "The coach watches and talks." : "The coach watches and shows you what to fix."}</div></div></header>
  <div class="card"><h3>Pick a movement</h3><div class="muted">Every exercise in your plan has a live coach. Cardio pieces use ${VOICE ? "a talking" : "an"} interval timer.</div>
  <div class="row" style="flex-wrap:wrap;gap:8px">${Object.entries(LIVE).map(([k, n]) => `<button class="btn ${k.startsWith("t_") ? "ghost" : ""}" data-live="${k}">${esc(n)}</button>`).join("")}</div></div>
  ${VOICE ? `<div class="card"><h3>Coach voice</h3><div class="muted">Each mentor has their own voice. Pick a different one for your mentor here if you like. Voices you download in iPhone Settings, Accessibility, Read &amp; Speak, Voices show up here.</div>
  <div class="row"><select id="vsel" aria-label="Coach voice" style="height:44px;border-radius:10px;font:600 16px Barlow;padding:0 10px;flex:1;min-width:0"></select><button class="btn" id="vtest">Test</button></div></div>` : ""}
  <p class="note">The coach is a guide based on body angles from your camera, not a medical assessment. Video stays on your phone.</p>`;
}
function renderProgress() {
  if (!HIST.length) return `<header><h1>Progress</h1></header>${surfCard()}${trendsCard()}<div class="card"><p>No coached sets yet. Your form scores and recurring issues show here after your first live set.</p></div>`;
  const counts = {};
  HIST.forEach(s => s.issues.forEach(i => counts[i.key] = (counts[i.key] || 0) + i.n));
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3);
  return `<header><h1>Progress</h1></header>${surfCard()}${trendsCard()}
  <div class="card"><h3>What keeps coming up</h3>${top.length ? top.map(([k, n]) => `<div class="issue"><b>${esc(FAULTS[k].title)} · ${n} reps</b>${esc(FAULTS[k].cause)}<br><span class="muted">Work on: ${esc(FAULTS[k].fix)}</span></div>`).join("") : "<p>Clean so far. Nice.</p>"}</div>
  <div class="card"><h3>Recent coached sets</h3>${HIST.slice(-12).reverse().map(s => `<div class="row" style="justify-content:space-between"><span>${esc(s.date)} · ${esc(LIVE[s.ex])}</span><span><b>${s.reps}</b> reps · <b>${s.score}%</b> clean</span></div>`).join("")}</div>`;
}
let tab = "today";
document.querySelector('#tabs [data-tab="path"]').hidden = !SURF_COACH;
function fillVoices() {
  if (!VOICE) { $("vsel2").hidden = true; $("exsel").style.flex = "1 1 100%"; return; }
  if (!("speechSynthesis" in window)) return;
  for (const sel of [$("vsel"), $("vsel2")]) { if (!sel) continue;
  var vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)).sort((a, b) => a.lang.localeCompare(b.lang) || a.name.localeCompare(b.name));
  var cur = pickVoice();
  sel.innerHTML = vs.length ? vs.map(v => `<option value="${esc(v.voiceURI)}"${cur && cur.voiceURI === v.voiceURI ? " selected" : ""}>${esc(v.name)} (${esc(v.lang)})</option>`).join("") : "<option>Loading voices…</option>";
  }
}
function render() {
  $("app").innerHTML = tab === "today" ? renderToday() : tab === "path" ? renderPathway() : tab === "coach" ? renderCoachTab() : renderProgress();
  const bar = tab === "today" && inSession && (openRow.startsWith("ex:") || !!rIv); $("rbar").hidden = !bar; document.body.classList.toggle("hasbar", bar); drawRest();
  const ps = $("panes"); if (ps) { const fit = () => { ps.style.height = ps.children[pane].offsetHeight + "px"; }; ps.scrollLeft = pane * ps.clientWidth; fit(); // as tall as the pane you are on, so the short one has nothing to scroll
    ps.onscroll = () => { if (!ps.clientWidth) return; const k = Math.round(ps.scrollLeft / ps.clientWidth); if (k !== pane) { pane = k; fit(); } }; }
  if (tab === "coach") fillVoices();
  document.querySelectorAll("#tabs button").forEach(b => b.setAttribute("aria-current", b.dataset.tab === tab));
}
document.addEventListener("input", e => {
  const t = e.target; if (!t.dataset.k) return;
  const r = LOG[t.dataset.k] ||= { s: [] }; (r.s[t.dataset.i] ||= {})[t.dataset.f] = t.value; store.set("sfc-log", LOG);
});
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.id === "coachchip") { openPicker(); return; }
  if (b.dataset.tab) { tab = b.dataset.tab; inSession = false; openRow = ""; pane = 0; render(); scrollTo(0, 0); return; }
  if (b.dataset.day) { dayIdx = +b.dataset.day; openRow = ""; render(); return; }
  if (b.id === "gobtn" || b.id === "startbtn") {
    if (b.id === "startbtn") { if (PLAN[todayIdx]?.paddle && dayIdx !== todayIdx) { store.set("sfc-pday", null); PLAN = buildPlan(profile); } saveToday({ choose: dayIdx, sore: [] }); pane = 0; }
    openRow = nextRow(pick().p, ymd(now)); inSession = true; render(); scrollTo(0, 0);
    if (openRow && openRow !== "warm") rowEl(openRow)?.scrollIntoView({ block: "center" }); return;
  }
  if (b.dataset.sore) {
    const k = b.dataset.sore, s = new Set(todayState().sore), on = s.has(k); if (k === "all" && !on) s.clear(); else s.delete("all"); on ? s.delete(k) : s.add(k);
    saveToday({ sore: [...s], choose: null }); render(); return;
  }
  if (b.dataset.pane) { const el = $("panes"); const to = +b.dataset.pane; el?.scrollTo?.({ left: to * el.clientWidth, behavior: "smooth" }); scrollTo(0, 0); return; }
  if (b.id === "dofull") { saveToday({ full: true }); render(); return; }
  if (b.id === "sback") { inSession = false; openRow = ""; render(); scrollTo(0, 0); return; }
  if (b.dataset.row) { // keep the tapped row where it was while the others open and close around it
    const k = b.dataset.row, y = b.getBoundingClientRect().top; openRow = openRow === k ? "" : k; render();
    const el = rowEl(k); if (el) { scrollBy(0, el.getBoundingClientRect().top - y); el.focus({ preventScroll: true }); }
    return;
  }
  if (b.dataset.demo) { openDemo(b.dataset.demo, b.dataset.name, b.dataset.cue, b.dataset.dlive); return; }
  if (b.dataset.live) { closeDemo(); stopRest(); closePaddle(); closeMod(); closeClip(); openCoach(b.dataset.live); return; }
  if (b.classList.contains("tick")) {
    const r = LOG[b.dataset.k] ||= { s: [] }, v = r.s[b.dataset.i] ||= {}; v.d = !v.d;
    if (v.d) { // an empty box takes today's target, so the log matches what was lifted
      const pw = $(`w-${b.dataset.k}-${b.dataset.i}`)?.placeholder, pr = $(`r-${b.dataset.k}-${b.dataset.i}`)?.placeholder;
      if (!v.w && pw && /^[\d.]+$/.test(pw)) v.w = pw; if (!v.r && pr && /^\d+$/.test(pr)) v.r = pr;
    }
    store.set("sfc-log", LOG);
    if (v.d) { sayK(["setDone" + (+b.dataset.i + 1)], line(C(), "setDone", { n: +b.dataset.i + 1 })); if (b.dataset.ex) restAfterSet(b.dataset.ex, +b.dataset.i); }
    const e = pick().p.ex.find(x => x[0] === b.dataset.ex);
    if (v.d && e && Array.from({ length: setsFor(e) }, (_, i) => r.s[i]?.d).every(Boolean)) { advance(); return; }
    render(); return;
  }
});

/* ---------------- Voice ---------------- */
let lastSaid = 0;
// Each mentor gets their own voice from the ones the phone has: the best-sounding English voices are shared out
// so no two mentors sound the same (where the phone has enough voices), matched by gender and a preferred accent.
const VOICE_ACCENT = { tia: /NZ|AU/, kai: /AU|NZ/, dave: /NZ|AU|GB/, aroha: /NZ|IE|GB|AU/, nutz: /US/, sarge: /GB|IE/, unit7: /GB|US/ };
const F_NAMES = /karen|catherine|samantha|ava|serena|moira|susan|kathy|tessa|fiona|female|zoe|allison|victoria|kate|martha|nicky|joelle|shelley|sandy|flo|grandma|libby|sonia|hazel|natasha|isla|aria|emma|jenny|sara|olivia/i;
const M_NAMES = /lee|daniel|gordon|aaron|arthur|oliver|tom|fred|male|rishi|evan|nathan|alex|james|reed|rocko|eddy|grandpa|ralph|thomas|george|ryan|william|guy|brian|liam|noah|mitchell/i;
const isF = v => F_NAMES.test(v.name), isM = v => !isF(v) && M_NAMES.test(v.name);
let _voiceMap = null;
function voiceMap() {
  if (_voiceMap) return _voiceMap;
  const vs = (speechSynthesis.getVoices?.() || []).filter(v => /^en/i.test(v.lang));
  if (!vs.length) return null;
  const quality = v => (/premium|enhanced|natural|neural/i.test(v.name) ? 10 : 0) + (/en[-_](NZ|AU)/i.test(v.lang) ? 2 : 0)
    + (/compact|eloquence|albert|zarvox|whisper|bad news|good news|bahh|junior|bells|boing|bubbles|cellos|jester|organ|superstar|trinoids|wobble/i.test(v.name) ? -20 : 0)
    + (/grandma|grandpa/i.test(v.name) ? -4 : 0);
  const used = new Map(); _voiceMap = {};
  for (const c of COACHES) {
    const f = c.voice?.gender === "f", acc = VOICE_ACCENT[c.id];
    const score = v => quality(v) + ((f ? isF(v) : isM(v)) ? 8 : (f ? isM(v) : isF(v)) ? -8 : 0) + (acc && acc.test(v.lang) ? 4 : 0) - 12 * (used.get(v.voiceURI) || 0);
    const best = [...vs].sort((a, b) => score(b) - score(a))[0];
    _voiceMap[c.id] = best; used.set(best.voiceURI, (used.get(best.voiceURI) || 0) + 1);
  }
  return _voiceMap;
}
function pickVoice() {
  const vs = (speechSynthesis.getVoices?.() || []).filter(v => /^en/i.test(v.lang));
  if (!vs.length) return null;
  const id = C().id, saved = store.get("sfc-voice-" + id, ""), mine = saved && vs.find(v => v.voiceURI === saved || v.name === saved);
  return mine || voiceMap()?.[id] || voiceMap()?.tia || vs[0];
}
let _voice = null; // kept so older code that clears it still works; voices are now picked per mentor
if ("speechSynthesis" in window) speechSynthesis.onvoiceschanged = () => { _voiceMap = null; fillVoices(); };
document.addEventListener("change", e => { if (e.target.id === "vsel" || e.target.id === "vsel2") { store.set("sfc-voice-" + C().id, e.target.value); say("Nice one. Chest up. Sweet as.", true); } });
document.addEventListener("click", e => { if (e.target.id === "vtest") say("Nice one. Chest up. Sweet as, that was a great set.", true); });
const PRAISE = ["Nice one", "Good rep", "Lovely", "That's it", "Sweet as", "Nailed it"];
const praise = () => PRAISE[Math.floor(Math.random() * PRAISE.length)];
// A short line with nowhere else to show: spoken when the voice is on, otherwise on screen for a few seconds.
let toastT = 0;
function tell(t) {
  if (VOICE) return say(t, true); if (!t) return;
  let el = $("toast"); if (!el) { el = document.createElement("div"); el.id = "toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
  el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 4000);
}
document.addEventListener("pointerdown", () => { const el = $("toast"); if (el) el.hidden = true; });
function say(t, force) {
  if (!VOICE || !("speechSynthesis" in window)) return;
  const n = performance.now(); if (!force && n - lastSaid < 2200) return; lastSaid = n;
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t);
  const v = pickVoice(); if (v) u.voice = v;
  const vc = C().voice; u.rate = 0.95 * (vc.rate || 1); u.pitch = Math.min(2, Math.max(0.1, vc.pitch || 1)); u.volume = 1; speechSynthesis.speak(u);
}

/* ---------------- Faults: what we see, the likely cause, what to work on ---------------- */
const FAULTS = {
  shallow: { cue: "Sit deeper", title: "Not reaching depth", cause: "Hips stayed above knee height. Usually tight ankles or hips, or not yet strong at the bottom.", fix: "Goblet squat holds 3 × 30 s, box squats to a set depth." },
  lean: { cue: "Chest up", title: "Chest falling forward", cause: "Torso tipped well forward. Often tight ankles pushing the hips back, or a weak upper back and quads.", fix: "Heels-raised goblet squats, front squats, knee-to-wall ankle stretch." },
  heels: { cue: "Heels down", title: "Heels lifting", cause: "Heels came off the floor. Classic sign of limited ankle bend (dorsiflexion).", fix: "Knee-to-wall ankle stretch 2 × 10 a side, calf rolling, slow squats with a pause." },
  knees: { cue: "Knees out", title: "Knees caving in", cause: "Knees drifted inside the feet. Usually weak glutes and hip rotators, or feet rolling in.", fix: "Banded squats, clamshells, lateral band walks, push the floor apart." },
  slow: { cue: "Drive up faster", title: "Slow out of the bottom", cause: "The way up took over a second. Power is fading, or the load is too heavy for power work.", fix: "Lighter load with full intent, jump squats, rest longer between power sets." },
  round: { cue: "Flat back", title: "Back rounding in the hinge", cause: "Shoulders dropped toward the knees instead of hinging at the hip. Often tight hamstrings or a weak trunk.", fix: "Dowel hip hinge drill, lighter RDLs with a pause, hamstring mobility." },
  noHinge: { cue: "Push hips back", title: "Squatting the hinge", cause: "Knees bent a lot and hips stayed under you. The movement should come from the hips going back.", fix: "Wall hip hinge drill: stand a foot from a wall and touch it with your hips." },
  sag: { cue: "Squeeze glutes", title: "Hips sagging", cause: "Hips dropped below the line from shoulders to ankles. Core and glutes are switching off.", fix: "Planks 3 × 30 s, dead bugs, glute squeeze on every rep." },
  pike: { cue: "Hips down", title: "Hips piking up", cause: "Hips rose above the body line, which takes load off the chest. Often fatigue or weak core.", fix: "Slow push-ups with a straight line, plank shoulder taps." },
  halfRep: { cue: "Chest to the floor", title: "Half reps", cause: "Elbows didn't bend to 90 degrees. Chest and triceps strength at the bottom is the limit.", fix: "Incline push-ups to full depth, 3-second lowering." },
  slowPop: { cue: "Faster pop-up", title: "Slow pop-up", cause: "Took over a second from push to stance. In the surf that is a missed wave.", fix: "Pop-up drills off a count, hip flexor stretches, explosive push-ups." },
  narrow: { cue: "Wider stance", title: "Stance too narrow", cause: "Feet landed close together, which kills balance on the board.", fix: "Mark your stance width on the floor and land on it." },
  stiff: { cue: "Bend your knees", title: "Landing with straight legs", cause: "Knees stayed nearly straight in the stance. You need a low, loaded stance to ride.", fix: "Pop-up into a 3-second low stance hold." },
  stiffLand: { cue: "Land soft", title: "Stiff landings", cause: "Knees stayed nearly straight on landing. That sends the force through your joints instead of your muscles.", fix: "Snap-down drills, jump and stick for 2 seconds, smaller jumps until it's quiet." },
  lungeShallow: { cue: "Drop the back knee", title: "Lunges too shallow", cause: "The front knee didn't reach about 90 degrees.", fix: "Split squat holds at the bottom, use a pad under the back knee as a target." },
  lungeLean: { cue: "Stay tall", title: "Leaning forward in the lunge", cause: "Torso tipped forward. Usually tight hip flexors on the back leg or a weak trunk.", fix: "Hip flexor stretch, lighter load, hold weights at your sides." },
  swingSquat: { cue: "Hips back, not down", title: "Squatting the swing", cause: "Knees bent a lot. The swing should be a hinge: hips back, then snap.", fix: "Hip hinge drill to a wall, kettlebell deadlifts, then swings." },
  noSnap: { cue: "Snap the hips", title: "Weak hip snap", cause: "The bell didn't float to chest height, so the hips aren't driving it.", fix: "Glute squeeze at the top, lighter bell, think 'hips throw it'." },
  pullHalf: { cue: "Full stretch", title: "Not straightening the arms", cause: "Arms didn't fully straighten between reps, so the lats skip the stretch.", fix: "Pause with straight arms each rep, drop the load a little." },
  pullShort: { cue: "Pull higher", title: "Short pulls", cause: "Elbows didn't bend past 90 degrees. The top of the pull is where paddle strength is built.", fix: "Pause at the top for a second, use a band for help on pull-ups." },
  swinging: { cue: "Stay still", title: "Swinging the body", cause: "The torso rocked a lot during the rep, so momentum is doing the work.", fix: "Slower reps, lighter load, brace your core before each pull." },
  pressHalf: { cue: "Lower all the way", title: "Half-range presses", cause: "Elbows didn't bend to about 90 degrees at the bottom.", fix: "3-second lowering, lighter load, touch the chest each rep." },
  lockout: { cue: "Lock out at the top", title: "Not finishing the press", cause: "Arms didn't straighten at the top.", fix: "Press to full arm length every rep, squeeze at the top." },
  raiseHigh: { cue: "Stop at shoulder height", title: "Raising too high", cause: "Arms went well above shoulder height, which shifts the work to the traps.", fix: "Lighter weights, stop at shoulder level, slight bend in the elbows." },
  armsOnly: { cue: "Use your whole body", title: "Arms doing the work", cause: "Hips and trunk barely moved, so the power came from the arms alone.", fix: "Start the move from the hips. Think 'hips, then trunk, then arms'." },
  noReach: { cue: "Reach tall first", title: "Not reaching overhead", cause: "The ball didn't go above the head before the slam, so there's less range to build power.", fix: "Rise onto your toes and reach as high as you can every rep." },
  noTurn: { cue: "Turn the shoulders", title: "Not rotating", cause: "Shoulders stayed square while the arms moved side to side.", fix: "Follow your hands with your chest. Rotate through the ribs." },
  kneesHigher: { cue: "Knees higher", title: "Short knee raises", cause: "Knees didn't come above hip height.", fix: "Slow raises, curl the pelvis up at the top, bent-knee holds." },
  tooFast: { cue: "Slow it down", title: "Rushing reps", cause: "Reps were very quick, so control drops off.", fix: "Count 2 seconds each way." },
  wobble: { cue: "Steady, eyes on one spot", title: "Wobbling", cause: "Your hips moved around a lot while balancing.", fix: "Fix your eyes on a point, squeeze the standing glute, shorter holds." },
  footDown: { cue: "Lift that foot", title: "Foot touching down", cause: "Both feet were on the floor during the balance.", fix: "Hold a wall lightly at first, build up to 30 seconds." },
  calfHalf: { cue: "All the way up", title: "Half calf raises", cause: "Heels didn't rise very high.", fix: "Pause at the top, full stretch at the bottom off a step." },
  chestDown: { cue: "Lift your chest", title: "Chest staying down", cause: "Chest stayed on the floor, so the upper back isn't working like it does when you paddle.", fix: "Hold a small chest lift between reps, look a metre ahead." },
  shallowAnkle: { cue: "Knee further forward", title: "Small ankle range", cause: "The knee didn't travel far past the toes.", fix: "Move closer to the wall over time, keep the heel down." },
  hunch: { cue: "Eyes up, chest up", title: "Chest down after the pop-up", cause: "Torso stayed folded over after landing. Eyes and chest lead your line.", fix: "Pop up and look at a mark at head height every rep." }
};
const SETUP = {
  squat: "Side-on works best. Face the camera if you want knee tracking checked.",
  hinge: "Side-on, whole body in frame.",
  pushup: "Side-on at floor level, head to feet in frame.",
  popup: "Side-on, lying on the floor, room to stand up in frame.",
  jump: "Side-on, whole body in frame, with room above your head. Face the camera to check knees on landing.",
  lunge: "Side-on, whole body in frame.",
  swing: "Side-on, whole body in frame.",
  press: "Side-on so I can see your elbow bend.",
  pull: "Side-on so I can see your elbow and back. Your upper body is enough.",
  raise: "Face the camera, upper body in frame.",
  burpee: "Side-on, whole body in frame, room to jump.",
  climber: "Side-on at floor level, head to feet in frame.",
  slam: "Side-on, whole body in frame, with room above your head.",
  rotate: "Face the camera, upper body and hips in frame.",
  hip9090: "Face the camera, sitting, knees in frame.",
  plank: "Side-on at floor level, head to feet in frame.",
  deadbug: "Side-on, lying on your back, whole body in frame.",
  kneeraise: "Side-on, hanging or leaning, hips and knees in frame.",
  balance: "Face the camera, whole body in frame.",
  calf: "Side-on, feet in frame.",
  paddle: "Side-on at floor level, lying face down.",
  ankle: "Side-on, knee and foot in frame.",
  t_burst: "No camera needed. Lie face down and paddle flat out when I say go.", t_tabata: "No camera needed. Ski erg or rower, flat out on go.",
  t_row: "No camera needed. I'll call the work and rest.", t_sprint: "No camera needed. I'll call the work and rest.", t_sled: "No camera needed. I'll call each push and rest.",
  t_circuit: "No camera needed. I'll call the work and rest.", t_zone2: "No camera needed. Keep it conversational, I'll check in every five minutes.",
  t_complex: "No camera needed. I'll call each round and rest.", t_steps: "No camera needed. I'll call each round."
};
// Interval timers: [work s, rest s, rounds]
const TIMERS = { t_burst: [30, 30, 6], t_tabata: [20, 10, 8], t_row: [30, 30, 10], t_sprint: [20, 40, 8], t_sled: [20, 70, 4], t_circuit: [40, 20, 10], t_zone2: [300, 0, 4], t_complex: [60, 90, 3], t_steps: [60, 30, 3] };
const UPPER = new Set(["press", "pull", "raise", "rotate", "hip9090"]);
const UNIT = k => k.startsWith("t_") ? "rounds" : ["plank", "balance"].includes(k) ? "5-second blocks" : "reps";

/* ---------------- Geometry ---------------- */
const L = { nose: 0, ls: 11, rs: 12, le: 13, re: 14, lw: 15, rw: 16, lh: 23, rh: 24, lk: 25, rk: 26, la: 27, ra: 28, lhe: 29, rhe: 30, lt: 31, rt: 32 };
let W = 1, H = 1;
const P = (lm, i) => ({ x: lm[i].x * W, y: lm[i].y * H, v: lm[i].visibility ?? 1 });
function ang(a, b, c) { // angle at b
  const v1 = [a.x - b.x, a.y - b.y], v2 = [c.x - b.x, c.y - b.y];
  const d = (v1[0] * v2[0] + v1[1] * v2[1]) / (Math.hypot(...v1) * Math.hypot(...v2) || 1);
  return Math.acos(Math.max(-1, Math.min(1, d))) * 180 / Math.PI;
}
const fromVertical = (top, bottom) => Math.abs(Math.atan2(top.x - bottom.x, bottom.y - top.y) * 180 / Math.PI);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function side(lm) {
  const vis = ids => ids.reduce((s, i) => s + (lm[i].visibility ?? 0), 0);
  const left = vis([11, 23, 25, 27]) >= vis([12, 24, 26, 28]);
  const g = k => P(lm, L[(left ? "l" : "r") + k]);
  return { sh: g("s"), el: g("e"), wr: g("w"), hip: g("h"), kn: g("k"), an: g("a"), he: g("he"), toe: g("t"),
    vis: Math.min(...[11, 23, 25, 27].map(i => lm[left ? i : i + 1].visibility ?? 0)) };
}
function front(lm) { // facing the camera: shoulders wide relative to torso length
  const sw = dist(P(lm, 11), P(lm, 12)), tl = dist(P(lm, 11), P(lm, 23));
  return sw / (tl || 1) > 0.55;
}

/* ---------------- Exercise analysers ---------------- */
// Each returns { metrics, onFrame(lm,t) -> {cue?, repDone?, faults?} }
function makeSquat() {
  let st = "up", rep = null, base = null;
  return {
    frame(lm, t) {
      const s = side(lm), knee = ang(s.hip, s.kn, s.an), torso = fromVertical(s.sh, s.hip);
      const heelGap = s.toe.y - s.he.y, leg = dist(s.hip, s.an);
      if (st === "up" && knee > 160) base = { heelGap };
      const out = { meter: `Knee ${knee | 0}° · Lean ${torso | 0}°` };
      if (st === "up" && knee < 140) { st = "down"; rep = { min: knee, torso: 0, heel: 0, valgus: 1, tBottom: t, depth: -1 }; }
      if (st === "down") {
        if (knee < rep.min) { rep.min = knee; rep.tBottom = t; rep.depth = (s.hip.y - s.kn.y) / leg; }
        rep.torso = Math.max(rep.torso, torso);
        if (base) rep.heel = Math.max(rep.heel, (heelGap - base.heelGap) / leg);
        if (front(lm)) {
          const kd = dist(P(lm, 25), P(lm, 26)), ad = dist(P(lm, 27), P(lm, 28));
          rep.valgus = Math.min(rep.valgus, kd / (ad || 1));
        }
        if (torso > 52) out.cue = "lean";
        else if (rep.heel > 0.06) out.cue = "heels";
        else if (rep.valgus < 0.8) out.cue = "knees";
        if (knee > 160) {
          st = "up"; const f = [];
          if (rep.depth < -0.02) f.push("shallow");
          if (rep.torso > 50) f.push("lean");
          if (rep.heel > 0.06) f.push("heels");
          if (rep.valgus < 0.8) f.push("knees");
          if ((t - rep.tBottom) > 1200) f.push("slow");
          out.repDone = { faults: f, up: t - rep.tBottom };
        }
      }
      return out;
    }
  };
}
function makeHinge() {
  let st = "up", rep = null;
  return {
    frame(lm, t) {
      const s = side(lm), hip = ang(s.sh, s.hip, s.kn), knee = ang(s.hip, s.kn, s.an);
      const backLen = dist(s.sh, s.hip);
      const out = { meter: `Hip ${hip | 0}° · Knee ${knee | 0}°` };
      if (st === "up" && hip < 140) { st = "down"; rep = { minHip: hip, minKnee: knee, shDrop: 0, t0: t, tb: t }; }
      if (st === "down") {
        if (hip < rep.minHip) { rep.minHip = hip; rep.tb = t; }
        rep.minKnee = Math.min(rep.minKnee, knee);
        // shoulders falling well below hips with little hip angle change suggests rounding
        rep.shDrop = Math.max(rep.shDrop, (s.sh.y - s.hip.y) / backLen);
        if (knee < 120) out.cue = "noHinge";
        if (hip > 165) {
          st = "up"; const f = [];
          if (rep.minKnee < 125) f.push("noHinge");
          if (rep.shDrop > 0.35 && rep.minHip > 75) f.push("round");
          out.repDone = { faults: f, up: t - rep.tb };
        }
      }
      return out;
    }
  };
}
function makePushup() {
  let st = "up", rep = null;
  return {
    frame(lm, t) {
      const s = side(lm), elbow = ang(s.sh, s.el, s.wr);
      // signed distance of hip from the shoulder-ankle line, positive = below (sag)
      const dx = s.an.x - s.sh.x, dy = s.an.y - s.sh.y, len = Math.hypot(dx, dy) || 1;
      const yLine = Math.abs(dx) > 1 ? s.sh.y + (s.hip.x - s.sh.x) * dy / dx : s.hip.y;
      const sag = (s.hip.y - yLine) / len; // + = hips below the line (image y grows downward)
      const out = { meter: `Elbow ${elbow | 0}° · Line ${(sag * 100).toFixed(0)}` };
      if (st === "up" && elbow < 140) { st = "down"; rep = { min: elbow, sag: 0, pike: 0, tb: t }; }
      if (st === "down") {
        if (elbow < rep.min) { rep.min = elbow; rep.tb = t; }
        rep.sag = Math.max(rep.sag, sag); rep.pike = Math.max(rep.pike, -sag);
        if (sag > 0.07) out.cue = "sag"; else if (sag < -0.09) out.cue = "pike";
        if (elbow > 155) {
          st = "up"; const f = [];
          if (rep.min > 100) f.push("halfRep");
          if (rep.sag > 0.07) f.push("sag");
          if (rep.pike > 0.09) f.push("pike");
          out.repDone = { faults: f, up: t - rep.tb };
        }
      }
      return out;
    }
  };
}
function makePopup() {
  let st = "wait", t0 = 0, settle = 0, best = null;
  return {
    frame(lm, t) {
      const s = side(lm), torso = fromVertical(s.sh, s.hip);
      const prone = torso > 60, hipH = dist(s.hip, s.an);
      const out = { meter: st === "wait" ? "Lie down to start" : st === "prone" ? "Ready… pop!" : "Hold your stance" };
      if (st === "wait" && prone) st = "prone";
      if (st === "prone" && !prone) { st = "rising"; t0 = t; }
      if (st === "rising" && torso < 45) { st = "stance"; settle = t; best = { time: t - t0, frames: 0, width: 0, knee: 180, torso: 90 }; }
      if (st === "stance") {
        const fw = dist(P(lm, 27), P(lm, 28)) / (dist(s.sh, s.hip) || 1);
        best.width = Math.max(best.width, fw);
        best.knee = Math.min(best.knee, (ang(P(lm, 23), P(lm, 25), P(lm, 27)) + ang(P(lm, 24), P(lm, 26), P(lm, 28))) / 2);
        best.torso = Math.min(best.torso, torso);
        if (t - settle > 900) {
          st = prone ? "prone" : "wait"; const f = [];
          if (best.time > 1000) f.push("slowPop");
          if (best.width < 0.9) f.push("narrow");
          if (best.knee > 155) f.push("stiff");
          if (best.torso > 35) f.push("hunch");
          out.repDone = { faults: f, up: best.time, label: `${(best.time / 1000).toFixed(2)} s` };
        }
      }
      if (st === "stance" || st === "rising") out.meter = `Pop-up ${((t - t0) / 1000).toFixed(2)} s`;
      void hipH;
      return out;
    }
  };
}
/* Generic cycle counter: a signal goes past `into`, then back past `out` = one rep. */
function makeCycle(o) {
  let st = "out", rep = null, lastRep = 0, extremeOut = null;
  return {
    frame(lm, t) {
      const s = side(lm), v = o.sig(s, lm), inn = o.lower ? v < o.into : v > o.into, back = o.lower ? v > o.out : v < o.out;
      const out = { meter: o.meter(v, s, lm) };
      if (st === "out") { extremeOut = extremeOut == null ? v : (o.lower ? Math.max(extremeOut, v) : Math.min(extremeOut, v)); }
      if (st === "out" && inn) { st = "in"; rep = { peak: v, t0: t, tp: t, startOut: extremeOut, d: {} }; extremeOut = null; }
      if (st === "in") {
        if (o.lower ? v < rep.peak : v > rep.peak) { rep.peak = v; rep.tp = t; }
        const c = o.during && o.during(s, lm, rep, v); if (c) out.cue = c;
        if (back) {
          st = "out"; const f = (o.end ? o.end(rep, t) : []).filter(Boolean);
          if (o.minMs && t - lastRep < o.minMs) f.push("tooFast");
          lastRep = t; out.repDone = { faults: f, up: t - rep.tp };
        }
      }
      return out;
    }
  };
}
const legLen = s => dist(s.hip, s.an) || 1;
const torsoRange = rep => (rep.d.tMax ?? 0) - (rep.d.tMin ?? 0);
const trackTorso = (s, rep) => { const tv = fromVertical(s.sh, s.hip); rep.d.tMax = Math.max(rep.d.tMax ?? tv, tv); rep.d.tMin = Math.min(rep.d.tMin ?? tv, tv); };
const lineSag = s => { const dx = s.an.x - s.sh.x, dy = s.an.y - s.sh.y, len = Math.hypot(dx, dy) || 1; const yl = Math.abs(dx) > 1 ? s.sh.y + (s.hip.x - s.sh.x) * dy / dx : s.hip.y; return (s.hip.y - yl) / len; };
const kneeMin = lm => Math.min(ang(P(lm, 23), P(lm, 25), P(lm, 27)), ang(P(lm, 24), P(lm, 26), P(lm, 28)));
const hipMid = lm => ({ x: (P(lm, 23).x + P(lm, 24).x) / 2, y: (P(lm, 23).y + P(lm, 24).y) / 2 });

function makeJump() {
  let base = null, st = "ground", land = 0, rep = null;
  return {
    frame(lm, t) {
      const s = side(lm), ay = Math.min(P(lm, 27).y, P(lm, 28).y), L0 = legLen(s), k = kneeMin(lm);
      if (st === "ground" && k > 160) base = base == null ? ay : base * 0.9 + ay * 0.1;
      const lift = base == null ? 0 : (base - ay) / L0;
      const out = { meter: st === "air" ? "Air!" : `Knee ${k | 0}°` };
      if (st === "ground" && lift > 0.06) { st = "air"; rep = { minK: 180, valgus: 1 }; }
      else if (st === "air" && lift < 0.03) { st = "land"; land = t; }
      else if (st === "land") {
        rep.minK = Math.min(rep.minK, k);
        if (front(lm)) { const kd = dist(P(lm, 25), P(lm, 26)), ad = dist(P(lm, 27), P(lm, 28)); rep.valgus = Math.min(rep.valgus, kd / (ad || 1)); }
        if (t - land > 450) { st = "ground"; const f = []; if (rep.minK > 145) f.push("stiffLand"); if (rep.valgus < 0.8) f.push("knees"); out.repDone = { faults: f, up: 450 }; }
      }
      return out;
    }
  };
}
const makeLunge = () => makeCycle({ lower: true, into: 125, out: 155, sig: (s, lm) => kneeMin(lm), meter: v => `Front knee ${v | 0}°`,
  during: (s, lm, rep) => { trackTorso(s, rep); if (fromVertical(s.sh, s.hip) > 30) return "lungeLean"; },
  end: rep => [rep.peak > 105 && "lungeShallow", (rep.d.tMax || 0) > 30 && "lungeLean"] });
const makeSwing = () => makeCycle({ lower: true, into: 130, out: 165, sig: s => ang(s.sh, s.hip, s.kn), meter: v => `Hip ${v | 0}°`,
  during: (s, lm, rep) => { const k = ang(s.hip, s.kn, s.an); rep.d.k = Math.min(rep.d.k ?? 180, k); rep.d.wr = Math.min(rep.d.wr ?? 1e9, (s.wr.y - s.sh.y) / legLen(s)); if (k < 115) return "swingSquat"; },
  end: rep => [rep.d.k < 120 && "swingSquat"] });
function makeSwingFull() { // checks the float after the hips snap
  const c = makeSwing(); let pending = null, until = 0, hi = 1e9;
  return { frame(lm, t) {
    const s = side(lm), out = c.frame(lm, t);
    if (out.repDone) { pending = out.repDone; until = t + 600; hi = 1e9; delete out.repDone; }
    if (pending) { hi = Math.min(hi, (s.wr.y - s.sh.y) / legLen(s)); if (t > until) { if (hi > 0.15) pending.faults.push("noSnap"); out.repDone = pending; pending = null; } }
    return out;
  } };
}
const makePress = () => makeCycle({ lower: true, into: 110, out: 150, sig: s => ang(s.sh, s.el, s.wr), meter: v => `Elbow ${v | 0}°`,
  end: (rep, t) => [rep.peak > 100 && "pressHalf", rep.startOut != null && rep.startOut < 150 && "lockout"] });
const makePull = () => makeCycle({ lower: true, into: 115, out: 145, sig: s => ang(s.sh, s.el, s.wr), meter: v => `Elbow ${v | 0}°`,
  during: (s, lm, rep) => { trackTorso(s, rep); if (torsoRange(rep) > 22) return "swinging"; },
  end: rep => [rep.peak > 90 && "pullShort", rep.startOut != null && rep.startOut < 140 && "pullHalf", torsoRange(rep) > 22 && "swinging"] });
const makeRaise = () => makeCycle({ into: 60, out: 30, sig: (s, lm) => (ang(P(lm, 23), P(lm, 11), P(lm, 15)) + ang(P(lm, 24), P(lm, 12), P(lm, 16))) / 2, meter: v => `Arms ${v | 0}°`,
  during: (s, lm, rep, v) => { trackTorso(s, rep); if (v > 110) return "raiseHigh"; },
  end: rep => [rep.peak > 110 && "raiseHigh", torsoRange(rep) > 15 && "swinging"], minMs: 900 });
function makeBurpee() {
  let st = "stand", rep = null, base = null;
  return { frame(lm, t) {
    const s = side(lm), tv = fromVertical(s.sh, s.hip), ay = Math.min(P(lm, 27).y, P(lm, 28).y), L0 = legLen(s);
    if (st === "stand" && tv < 25) base = base == null ? ay : base * 0.9 + ay * 0.1;
    const out = { meter: st === "floor" ? "Chest down" : st === "up" ? "Jump!" : "Ready" };
    if (st === "stand" && tv > 60) { st = "floor"; rep = { sag: 0, jumped: false, t0: t }; }
    if (st === "floor") { const sg = lineSag(s); rep.sag = Math.max(rep.sag, sg); if (sg > 0.08) out.cue = "sag"; if (tv < 30) { st = "up"; rep.tu = t; } }
    if (st === "up") { if (base != null && (base - ay) / L0 > 0.05) rep.jumped = true; if (t - rep.tu > 700) { st = "stand"; out.repDone = { faults: [rep.sag > 0.08 && "sag"].filter(Boolean), up: 700, label: rep.jumped ? "" : "" }; } }
    return out;
  } };
}
function makeClimber() {
  let last = null, n = 0;
  return { frame(lm, t) {
    const l = ang(P(lm, 11), P(lm, 23), P(lm, 25)), r = ang(P(lm, 12), P(lm, 24), P(lm, 26)), s = side(lm), sg = lineSag(s);
    const out = { meter: `Knee drive ${Math.min(l, r) | 0}°` };
    if (sg < -0.12) out.cue = "pike";
    const which = l < 105 && r > 140 ? "l" : r < 105 && l > 140 ? "r" : null;
    if (which && which !== last) { last = which; n++; if (n % 2 === 0) out.repDone = { faults: sg < -0.12 ? ["pike"] : [], up: 0 }; }
    return out;
  } };
}
const makeSlam = () => makeCycle({ into: 0.25, out: -0.25, lower: false, sig: (s, lm) => { const wy = (P(lm, 15).y + P(lm, 16).y) / 2, hy = hipMid(lm).y, ny = P(lm, 0).y; return (wy - hy) / ((hy - ny) || 1); },
  meter: v => v < -1 ? "Reach!" : "Slam!", during: (s, lm, rep) => { rep.d.h = Math.min(rep.d.h ?? 180, ang(s.sh, s.hip, s.kn)); },
  end: rep => [rep.d.h > 150 && "armsOnly", rep.startOut != null && rep.startOut > -1.05 && "noReach"] });
function makeRotate(knees) { // counts each turn to a side; checks the shoulders turn, not just the arms
  let sideNow = 0, n = 0, minRatio = 9;
  return { frame(lm, t) {
    const hm = hipMid(lm), hw = dist(P(lm, 23), P(lm, 24)) || 1, sw = dist(P(lm, 11), P(lm, 12));
    const px = knees ? (P(lm, 25).x + P(lm, 26).x) / 2 : (P(lm, 15).x + P(lm, 16).x) / 2, off = (px - hm.x) / hw;
    minRatio = Math.min(minRatio, sw / hw);
    const out = { meter: off > 0.4 ? "→" : off < -0.4 ? "←" : "·" };
    const now = off > 0.6 ? 1 : off < -0.6 ? -1 : 0;
    if (now && now !== sideNow) { sideNow = now; n++; out.repDone = { faults: !knees && minRatio > 1.25 ? ["noTurn"] : [], up: 0 }; minRatio = 9; }
    return out;
  } };
}
function makeHold(check) { // counts 5-second blocks of a held position
  let t0 = null, bad = 0, all = 0, fk = {};
  return { frame(lm, t) {
    const s = side(lm), c = check(s, lm, t), out = { meter: t0 ? `${((t - t0) / 1000).toFixed(0)} s` : "Get into position" };
    if (c === "notIn") { out.meter = "Get into position"; return out; }
    if (t0 == null) t0 = t;
    all++; if (c) { bad++; fk[c] = (fk[c] || 0) + 1; out.cue = c; }
    const blk = Math.floor((t - t0) / 5000);
    if (blk > (this.b || 0)) { this.b = blk; const top = Object.entries(fk).sort((x, y) => y[1] - x[1])[0]; out.repDone = { faults: bad / all > 0.25 && top ? [top[0]] : [], up: 0, label: `${blk * 5} s` }; bad = 0; all = 0; fk = {}; }
    return out;
  } };
}
const makePlank = () => makeHold((s) => { if (fromVertical(s.sh, s.an) < 55) return "notIn"; const sg = lineSag(s); return sg > 0.07 ? "sag" : sg < -0.09 ? "pike" : null; });
function makeBalance() { let xs = []; return makeHold((s, lm) => {
  const L0 = legLen(s), up = Math.abs(P(lm, 27).y - P(lm, 28).y) / L0; if (up < 0.06) return "footDown";
  xs.push(hipMid(lm).x / L0); if (xs.length > 30) xs.shift(); const m = xs.reduce((a, b) => a + b, 0) / xs.length, sd = Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / xs.length);
  return sd > 0.04 ? "wobble" : null; }); }
const makeDeadbug = () => makeCycle({ into: 150, out: 120, sig: (s, lm) => Math.max(Math.min(ang(P(lm, 23), P(lm, 11), P(lm, 15)), 200 - ang(P(lm, 24), P(lm, 26), P(lm, 28)) * 0), Math.min(ang(P(lm, 24), P(lm, 12), P(lm, 16)), 200)),
  meter: v => `Reach ${v | 0}°`, minMs: 1200 });
const makeKneeRaise = () => makeCycle({ lower: true, into: 120, out: 155, sig: s => ang(s.sh, s.hip, s.kn), meter: v => `Hip ${v | 0}°`,
  during: (s, lm, rep) => { trackTorso(s, rep); }, end: rep => [rep.peak > 95 && "kneesHigher", torsoRange(rep) > 20 && "swinging"] });
const makeCalf = () => makeCycle({ into: 0.035, out: 0.015, sig: s => (s.toe.y - s.he.y) / legLen(s) + 0.0, meter: v => `Heel ${(v * 100).toFixed(0)}`, end: rep => [rep.peak < 0.06 && "calfHalf"], minMs: 900 });
function makePaddle() {
  let lastSide = 0, n = 0;
  return { frame(lm, t) {
    const s = side(lm), sw = dist(s.sh, s.hip) || 1, off = (s.wr.x - s.sh.x) / sw * (s.hip.x < s.sh.x ? -1 : 1); // + = reaching ahead of the head
    const lift = (s.hip.y - s.sh.y) / sw;
    const out = { meter: off > 0.3 ? "Reach" : off < -0.5 ? "Pull through" : "·" };
    if (lift < 0.05) out.cue = "chestDown";
    const now = off > 0.4 ? 1 : off < -0.6 ? -1 : 0;
    if (now && now !== lastSide) { lastSide = now; n++; if (n % 2 === 0) out.repDone = { faults: lift < 0.05 ? ["chestDown"] : [], up: 0 }; }
    return out;
  } };
}
const makeAnkle = () => makeCycle({ lower: true, into: 150, out: 165, sig: s => ang(s.hip, s.kn, s.an), meter: v => `Knee ${v | 0}°`,
  during: (s, lm, rep) => { rep.d.fw = Math.max(rep.d.fw ?? -9, ((s.kn.x - s.toe.x) * (s.toe.x > s.he.x ? 1 : -1)) / legLen(s)); rep.d.he = Math.max(rep.d.he ?? 0, (s.toe.y - s.he.y) / legLen(s)); if (rep.d.he > 0.05) return "heels"; },
  end: rep => [rep.d.fw < 0 && "shallowAnkle", rep.d.he > 0.05 && "heels"] });
function makeTimer(k) {
  const [work, rest, rounds] = TIMERS[k]; let t0 = null, lastSec = -1, phase = "", round = 0;
  return { timer: true, frame(lm, t) {
    if (t0 == null) t0 = t;
    const el = (t - t0) / 1000, cyc = work + rest, r = Math.floor(el / cyc), inCyc = el - r * cyc, isWork = inCyc < work;
    const left = Math.ceil(isWork ? work - inCyc : cyc - inCyc), out = {};
    if (r >= rounds) { out.meter = "All done"; out.finished = true; return out; }
    const ph = (isWork ? "w" : "r") + r;
    if (ph !== phase) { if (phase && phase[0] === "w") { round++; out.repDone = { faults: [], up: 0, label: `Round ${round} of ${rounds}` }; } phase = ph; out.say = isWork ? (r === 0 ? "Go!" : `Round ${r + 1}. Go!`) : `Rest. ${rest} seconds.`; }
    if (left !== lastSec) { lastSec = left; if (left <= 3 && left > 0 && !out.say) out.say = String(left); if (k === "t_zone2" && isWork && left % 60 === 0 && left !== work) out.say = `${left / 60} minutes to go in this block. Easy breathing.`; }
    out.meter = `${isWork ? "WORK" : "REST"} ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")} · Round ${r + 1}/${rounds}`;
    return out;
  } };
}
const MAKERS = { squat: makeSquat, hinge: makeHinge, pushup: makePushup, popup: makePopup, jump: makeJump, lunge: makeLunge, swing: makeSwingFull, press: makePress, pull: makePull,
  raise: makeRaise, burpee: makeBurpee, climber: makeClimber, slam: makeSlam, rotate: () => makeRotate(false), hip9090: () => makeRotate(true), plank: makePlank, deadbug: makeDeadbug,
  kneeraise: makeKneeRaise, balance: makeBalance, calf: makeCalf, paddle: makePaddle, ankle: makeAnkle };
for (const k of Object.keys(TIMERS)) MAKERS[k] = () => makeTimer(k);

/* ---------------- Live coach screen ---------------- */
let introDone = false, landmarker = null, stream = null, facing = "user", raf = 0, curEx = "squat", an = null, running = false;
let reps = 0, setFaults = {}, cleanReps = 0, lastCue = "", lastTs = -1;
const vid = $("vid"), cv = $("cv"), ctx = cv.getContext("2d");
$("exsel").innerHTML = Object.entries(LIVE).map(([k, n]) => `<option value="${k}">${n}</option>`).join("");

async function loadModel() {
  if (landmarker) return landmarker;
  $("meter").textContent = "Loading coach…";
  const { PoseLandmarker, FilesetResolver } = await import(MP);
  const files = await FilesetResolver.forVisionTasks(MP + "/wasm");
  landmarker = await PoseLandmarker.createFromOptions(files, {
    baseOptions: { modelAssetPath: "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task", delegate: "GPU" },
    runningMode: "VIDEO", numPoses: 1
  });
  return landmarker;
}
async function startCamera() {
  stream?.getTracks().forEach(t => t.stop());
  stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
  vid.srcObject = stream; await vid.play();
  const m = facing === "user"; vid.classList.toggle("mirror", m); cv.classList.toggle("mirror", m);
}
async function openCoach(ex) {
  fillVoices(); curEx = ex; $("exsel").value = ex; $("exname").textContent = LIVE[ex];
  $("coach").hidden = false; $("summary").hidden = true; resetSet();
  if (!introDone && hasClips(["intro"])) playKeys(["intro"]); else say(`${introDone ? LIVE[ex] + "." : line(C(), "intro")} ${SETUP[ex]}`, true); introDone = true; $("cav").innerHTML = avatar(C(), myLook());
  if (TIMERS[ex]) { cancelAnimationFrame(raf); $("meter").textContent = SETUP[ex]; loop(); return; }
  try { await Promise.all([loadModel(), startCamera()]); $("meter").textContent = VOICE ? "Ready" : SETUP[ex]; loop(); }
  catch (err) {
    $("cue").textContent = location.protocol !== "https:" && location.hostname !== "localhost"
      ? "The camera needs a secure (https) link." : "Couldn't start the camera. Allow camera access and try again.";
    $("meter").textContent = "";
  }
}
function closeCoach() {
  closeReplay(); running = false; cancelAnimationFrame(raf); stream?.getTracks().forEach(t => t.stop()); stream = null;
  $("coach").hidden = true; speechSynthesis?.cancel(); render();
}
function resetSet() { an = MAKERS[curEx](); reps = 0; cleanReps = 0; setFaults = {}; $("reps").textContent = "0"; $("go").textContent = "Start set"; running = false; }

function draw(lm) {
  ctx.clearRect(0, 0, cv.width, cv.height);
  if (!lm) return;
  const bones = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28], [27, 29], [29, 31], [28, 30], [30, 32]];
  ctx.lineWidth = 5; ctx.strokeStyle = "#3b86ff"; ctx.lineCap = "round";
  for (const [a, b] of bones) { ctx.beginPath(); ctx.moveTo(lm[a].x * cv.width, lm[a].y * cv.height); ctx.lineTo(lm[b].x * cv.width, lm[b].y * cv.height); ctx.stroke(); }
  ctx.fillStyle = "#ff5a36";
  for (const i of [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28]) { ctx.beginPath(); ctx.arc(lm[i].x * cv.width, lm[i].y * cv.height, 7, 0, 7); ctx.fill(); }
}
function loop() {
  raf = requestAnimationFrame(loop);
  if (an?.timer) {
    if (!running) { $("cue").textContent = "Tap Start set when ready"; $("meter").textContent = SETUP[curEx]; return; }
    const out = an.frame(null, performance.now());
    $("meter").textContent = out.meter || ""; $("cue").textContent = out.meter || ""; $("cue").className = "cue";
    if (out.say) say(out.say, true);
    if (out.repDone) { reps++; cleanReps++; $("reps").textContent = reps; }
    if (out.finished) { say(line(C(), "setDone") || "That's the lot. Nice work.", true); finishSet(); }
    return;
  }
  if (!landmarker || vid.readyState < 2) return;
  if (cv.width !== vid.videoWidth) { cv.width = vid.videoWidth; cv.height = vid.videoHeight; }
  W = vid.videoWidth; H = vid.videoHeight;
  const t = performance.now(); if (t === lastTs) return; lastTs = t;
  const res = landmarker.detectForVideo(vid, t), lm = res.landmarks?.[0];
  draw(lm);
  if (!lm) { if (running) $("cue").textContent = "Can't see you. Step into frame."; return; }
  const s = side(lm);
  const upVis = Math.max(Math.min(...[11, 13, 15].map(i => lm[i].visibility ?? 0)), Math.min(...[12, 14, 16].map(i => lm[i].visibility ?? 0)));
  if (UPPER.has(curEx) ? upVis < 0.5 : s.vis < 0.5) { $("cue").textContent = UPPER.has(curEx) ? "Step back so your arms are in frame" : "Step back so your whole body is in frame"; return; }
  if (!running) { $("cue").textContent = "Tap Start set when ready"; if (!VOICE) $("meter").textContent = SETUP[curEx]; return; }
  if (recT0) recFrames.push({ t: t - recT0, lm: lm.map(p => [p.x, p.y, p.visibility ?? 1]) });
  const out = an.frame(lm, t);
  $("meter").textContent = out.meter || "";
  if (out.cue && out.cue !== lastCue) { lastCue = out.cue; $("cue").textContent = FAULTS[out.cue].cue; $("cue").className = "cue bad"; sayK(["fault_" + out.cue], line(C(), "fault", {}, out.cue) || FAULTS[out.cue].cue); }
  if (out.repDone) {
    reps++; $("reps").textContent = reps; lastCue = "";
    const f = out.repDone.faults; f.forEach(k => setFaults[k] = (setFaults[k] || 0) + 1);
    if (recT0) recReps.push({ n: reps, t: Math.max(0, t - recT0 - (curEx === "popup" ? 0 : out.repDone.up)), faults: f.slice() });
    if (!f.length) cleanReps++;
    const pi = Math.floor(Math.random() * C().lines.praise.length);
    const msg = f.length ? `${reps}. ${line(C(), "nearly")} ${line(C(), "fault", {}, f[0]) || FAULTS[f[0]].cue}` : `${reps}. ${C().lines.praise[pi]}${out.repDone.label ? ", " + out.repDone.label : ""}`;
    const keys = f.length ? ["n" + reps, "nearly", "fault_" + f[0]] : ["n" + reps, "praise" + pi];
    $("cue").textContent = f.length ? FAULTS[f[0]].cue : (out.repDone.label || "Good rep"); $("cue").className = f.length ? "cue bad" : "cue";
    if (out.repDone.label || reps > 30) say(msg, true); else sayK(keys, msg, true);
  }
}
function finishSet() {
  running = false; $("go").textContent = "Start set"; stopRec();
  if (!reps) { $("cue").textContent = TIMERS[curEx] ? "Stopped before the first round finished." : "No reps counted. Check you're set up like this: " + SETUP[curEx]; return; }
  const score = Math.round(cleanReps / reps * 100);
  const issues = Object.entries(setFaults).sort((a, b) => b[1] - a[1]).map(([key, n]) => ({ key, n }));
  HIST.push({ date: ymd(new Date()), ex: curEx, reps, score, issues }); store.set("sfc-form", HIST.slice(-200));
  $("summary").innerHTML = `<h2 style="font-size:36px">${esc(LIVE[curEx])} set</h2>
    <div class="row"><span class="score">${score}%</span><span>clean ${UNIT(curEx)}<br><b>${cleanReps} of ${reps}</b></span></div>
    ${issues.length ? issues.map(({ key, n }) => `<div class="issue"><b>${esc(FAULTS[key].title)} · ${n} of ${reps} ${UNIT(curEx)}</b>${esc(FAULTS[key].cause)}<br><span class="muted">Work on: ${esc(FAULTS[key].fix)}</span></div>`).join("") : "<p>Every rep looked clean. Add a little load or speed next set.</p>"}
    <div class="row"><button class="btn" id="replayBtn">▶ Replay with coaching</button><button class="btn coral" id="again">Next set</button><button class="btn ghost" id="done">Done</button></div>
    <p class="note">A guide from body angles seen by the camera, not a medical assessment.</p>`;
  $("summary").hidden = false;
  const top = issues[0];
  say(top ? line(C(), "summaryIssue", { reps, score, issue: FAULTS[top.key].title.toLowerCase(), cause: FAULTS[top.key].cause }) : line(C(), "summaryClean", { reps }), true);
  $("again").onclick = () => { $("summary").hidden = true; resetSet(); };
  $("done").onclick = closeCoach;
  $("replayBtn").onclick = openReplay;
}
$("go").onclick = () => {
  if (running) return finishSet();
  if (!VOICE || !("speechSynthesis" in window)) {} else speechSynthesis.speak(new SpeechSynthesisUtterance("")); // unlock iOS speech
  resetSet(); running = true; $("go").textContent = "End set"; $("summary").hidden = true; startRec();
  sayK(["go"], line(C(), "go"), true);
};
$("close").onclick = closeCoach;
$("flip").onclick = async () => { facing = facing === "user" ? "environment" : "user"; try { await startCamera(); } catch {} };
$("exsel").onchange = e => { curEx = e.target.value; $("exname").textContent = LIVE[curEx]; resetSet(); say(SETUP[curEx], true); };

/* ---------------- Animated mentor demo ---------------- */
let demoRaf = 0, demoState = null, VIDS = {};
fetch("video/manifest.json").then(r => r.json()).then(j => VIDS = j || {}).catch(() => {});
// Real (AI-made) clips, when we have them: VIDS["tia/popup"] = "video/tia-popup.mp4"
function mentorFace() {
  const img = new Image(), c = C();
  if (c.photos?.length) { img.src = c.photos[0]; return img; }
  const html = avatar(c, myLook());
  const m = html.match(/src="([^"]+)"/);
  if (m) img.src = m[1];
  else if (html.trim().startsWith("<svg")) img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(html.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"'));
  return img;
}
function openDemo(id, name, cue, live) {
  const demo = DEMOS[demoFor(id, live)]; if (!demo) return;
  let el = $("demo");
  if (!el) { el = document.createElement("div"); el.id = "demo"; document.body.appendChild(el); }
  const c = C(), first = c.name.split(" ").pop();
  el.innerHTML = `<div class="dtop"><span class="cav">${avatar(c, myLook())}</span><div><div class="muted">${esc(c.name)} shows you</div><h2>${esc(name)}</h2></div><button class="olink" id="dclose" aria-label="Close">✕</button></div>
    <div class="dstage"><canvas id="dcv"></canvas><div class="dcount" id="dcount"></div></div>
    <div class="dtip" id="dtip"></div>
    <div class="dctl"><button class="btn ghost" id="dslow" aria-pressed="false">Slow-mo</button>${VOICE ? `<button class="btn ghost" id="dsound" aria-pressed="true">Voice on</button>` : ""}${live ? `<button class="btn coral" data-live="${esc(live)}">🎥 Coach me live</button>` : ""}</div>
    <p class="muted dnote">${VOICE ? "Your mentor talks you through it. " : ""}<a target="_blank" rel="noopener" href="${pickFor(id)?.url || searchUrl(name)}">See it on YouTube</a></p>`;
  el.hidden = false; document.body.style.overflow = "hidden";
  const clip = VIDS[`${c.id}/${demoFor(id, live)}`];
  if (clip) {
    $("dcv").outerHTML = `<video id="dvid" src="${esc(clip)}" autoplay loop muted playsinline></video>`;
    const v = $("dvid"), tipsV = [cue, ...demo.tips].filter(Boolean); let ti = 0;
    demoState = { video: true, speed: 1, sound: true, size() {} };
    const nextTip = () => { if (!demoState) return; $("dtip").textContent = tipsV[ti % tipsV.length]; if (demoState.sound) say((ti === 0 ? "Watch me. " : "") + tipsV[ti % tipsV.length], true); ti++; };
    nextTip(); let lastT = 0, loops = 0; v.addEventListener("timeupdate", () => { if (v.currentTime < lastT) { loops++; if (loops % 2 === 0) nextTip(); } lastT = v.currentTime; });
    demoState.setSpeed = s => v.playbackRate = s;
    return;
  }
  const cv2 = $("dcv"), ctx2 = cv2.getContext("2d"), dpr = Math.min(2, devicePixelRatio || 1);
  const size = () => { const r = cv2.getBoundingClientRect(); cv2.width = r.width * dpr; cv2.height = r.height * dpr; };
  size();
  const tips = [cue, ...demo.tips].filter(Boolean);
  demoState = { demo, tips, face: mentorFace(), ms: 0, last: performance.now(), speed: 1, cycle: -1, tip: -1, sound: true, size };
  const showTip = (i) => { demoState.tip = i; $("dtip").textContent = tips[i % tips.length]; if (demoState.sound) say((i === 0 ? `Watch me. ` : "") + tips[i % tips.length], true); };
  const frame = (now) => {
    demoRaf = requestAnimationFrame(frame);
    const s = demoState; s.ms += (now - s.last) * s.speed; s.last = now;
    drawDemo(ctx2, cv2.width, cv2.height, s.demo, s.ms, { face: s.face });
    const { cycle } = poseAt(s.demo, s.ms);
    if (cycle !== s.cycle) { s.cycle = cycle; $("dcount").textContent = cycle ? `Rep ${cycle}` : ""; if (cycle % 2 === 0) showTip(cycle / 2); }
  };
  cancelAnimationFrame(demoRaf); demoRaf = requestAnimationFrame(frame);
}
function closeDemo() { cancelAnimationFrame(demoRaf); demoState = null; const el = $("demo"); if (el) el.hidden = true; document.body.style.overflow = ""; try { speechSynthesis.cancel(); } catch {} }
document.addEventListener("click", e => {
  const b = e.target.closest("#demo button"); if (!b || !demoState) return;
  if (b.id === "dclose") closeDemo();
  if (b.id === "dslow") { demoState.speed = demoState.speed === 1 ? 0.4 : 1; demoState.setSpeed?.(demoState.speed); b.setAttribute("aria-pressed", demoState.speed < 1); }
  if (b.id === "dsound") { demoState.sound = !demoState.sound; b.textContent = demoState.sound ? "Voice on" : "Voice off"; b.setAttribute("aria-pressed", demoState.sound); if (!demoState.sound) try { speechSynthesis.cancel(); } catch {} }
});
addEventListener("resize", () => demoState?.size());

/* ---------------- Coach picker ---------------- */
let pk = null;
// Suggest the mentor that best fits the goals, level and skills picked on the first screen
function suggestMentor(a) {
  a = a || {}; const g = new Set(a.goals || []), imp = new Set(fitOnly(a) ? [] : a.improve || []), st = a.start, has = (...x) => x.filter(y => g.has(y) || imp.has(y)),
    PH = { "Get super fit": "getting super fit", "Build muscle": "building muscle", "Get leaner": "getting leaner", "Top turn and snaps": "top turns and snaps" }, say2 = x => x.slice(0, 2).map(y => (PH[y] || y).toLowerCase()).join(" and ");
  const opts = [];
  if (fitOnly(a)) {
    const hard = has("Get super fit", "Build muscle", "Explosive power", "Cardio and endurance", "Get leaner", "Overall strength", "General fitness");
    if (has("Stay injury-free").length && !hard.length) opts.push(["aroha", 6, "calm and steady, with lots of mobility and breathwork to keep you injury-free"]);
    opts.push(["sarge", 5 + hard.length, `a no-excuses drill sergeant, made for ${hard.length ? say2(hard) : "getting fit fast"}`]);
  }
  const lb = has("Longboard style", "Longboard footwork and noseriding");
  if (lb.length) opts.push(["dave", 8 + lb.length, "a longboarder himself, all about style, footwork and flow"]);
  const comp = has("Compete better", "Heat strategy");
  if (st === "I compete" || comp.length) opts.push(["tia", 7 + comp.length, st === "I compete" ? "a big-wave charger who tells it straight, which suits a competitor" : "a big-wave charger who tells it straight, great for heats and competing"]);
  if (st === "New to surfing") opts.push(["kai", 7, "laid-back and keeps things simple while you learn the basics"]);
  if (has("Stay injury-free").length && !fitOnly(a)) opts.push(["aroha", 5, "calm and grounded, with breathwork and mobility to keep you surfing injury-free"]);
  const power = has("Explosive power", "Stronger turns", "Airs", "Top turn and snaps");
  if (power.length && !fitOnly(a)) opts.push(["tia", 5 + power.length, `a big-wave charger who pushes you on ${say2(power)}`]);
  if (!opts.length) opts.push(fitOnly(a) ? ["sarge", 1, "a no-excuses drill sergeant, made for getting fit fast"] : st === "Catching green waves" ? ["kai", 2, "laid-back and keeps things simple while you build your turns"] : ["tia", 1, "stoked, sharp-eyed and straight up about your surfing"]);
  const [id, , why] = opts.sort((x, y) => y[1] - x[1])[0];
  return { id, why };
}
function openPicker(first) {
  const src = ob && !ob.edit ? ob.a : profile, sug = src && (src.start || (src.goals || []).length || (src.improve || []).length) ? suggestMentor(src) : null;
  const cur = coachSel?.id === "solo" ? null : coachSel?.id;
  pk = { id: (first && sug && !cur) ? sug.id : cur || sug?.id || "tia", look: { ...(coachSel?.look || {}) }, first: !!first, sug };
  if (pk.id !== coachSel?.id) pk.look = {};
  $("picker").hidden = false; $("picker").scrollTop = 0; drawPicker();
}
function drawPicker() {
  const c = coachById(pk.id), look = { ...(c.look || {}), ...pk.look };
  const sw = (k, vals) => `<div class="prow"><span>${{ hairColour: "Hair colour", skin: "Skin", suit: "Wetsuit" }[k]}</span><div class="sws">${vals.map(v => `<button class="sw" data-k="${k}" data-v="${v}" aria-label="${k} ${v}" aria-pressed="${look[k] === v}" style="background:${v}"></button>`).join("")}</div></div>`;
  const ch = (k, vals, label) => `<div class="prow"><span>${label}</span><div class="sws">${vals.map(v => `<button class="pchip" data-k="${k}" data-v="${v}" aria-pressed="${look[k] === v}">${v}</button>`).join("")}</div></div>`;
  $("picker").innerHTML = `<div class="pin"><h2>${pk.first ? "Pick your mentor." : "Your mentor."}</h2><p class="muted osub">They watch your reps and cheer you on. Swap any time.</p>
    <button class="btn ghost psolo" id="psolo" aria-pressed="${coachSel?.id === "solo"}">Train without a mentor</button>
    <div class="phero"><div class="pbig">${avatar(c, look)}</div><div><h3>${esc(c.name)}</h3><span class="tag">${esc(c.tag)}</span><p>${pk.sug?.id === c.id ? `<b class="pwhy">Best match:</b> ${esc(pk.sug.why)}.` : esc(c.desc)}</p>${VOICE ? `<button class="btn ghost" id="phear">▶ Hear ${esc(c.name)}</button>` : `<p class="phi">“${esc(c.lines.hi || c.lines.intro)}”</p>`}</div></div>
    ${c.photos ? (c.photos.length > 1 ? `<div class="plook"><span class="muted">Look</span><div class="sws">${c.photos.map((p, i) => `<button class="sw" data-k="photo" data-v="${i}" aria-pressed="${+(look.photo || 0) === i}" style="width:44px;height:44px;background:url(${p}) ${(c.photoPos || [])[i] || "center"}/cover"></button>`).join("")}</div></div>` : "") : c.custom ? `<div class="card">${ch("hair", LOOK_OPTIONS.hair, "Hair")}${sw("hairColour", LOOK_OPTIONS.hairColour)}${sw("skin", LOOK_OPTIONS.skin)}${ch("build", LOOK_OPTIONS.build, "Build")}${sw("suit", LOOK_OPTIONS.suit)}</div>` : ""}
    <div class="pgrid">${COACHES.map(x => `<button class="pcard" data-coach="${x.id}" aria-pressed="${x.id === pk.id}"><span class="cav">${avatar(x, x.id === pk.id ? look : null)}</span><b>${esc(x.name)}</b>${pk.sug?.id === x.id ? `<span class="pbadge">Match</span>` : ""}</button>`).join("")}</div>
    <div class="row" style="position:sticky;bottom:0;background:var(--bg);padding:12px 0"><button class="btn coral" id="psave">Train with ${esc(c.name)}</button>${pk.first ? (ob ? `<button class="btn ghost" id="pback">Back</button>` : "") : `<button class="btn ghost" id="pclose">Cancel</button>`}</div></div>`;
}
document.addEventListener("click", e => {
  const b = e.target.closest("#picker button"); if (!b || !pk) return;
  if (b.dataset.coach) { pk.id = b.dataset.coach; pk.look = {}; drawPicker(); return; }
  if (b.dataset.k) { pk.look[b.dataset.k] = b.dataset.v; drawPicker(); return; }
  if (b.id === "phear" && hasClips(["hi"], pk.id)) { playKeys(["hi"], pk.id); return; }
  if (b.id === "phear") { const keep = coachSel; coachSel = { id: pk.id, look: pk.look }; _voice = null; say(line(C(), "hi") || line(C(), "intro"), true); coachSel = keep; _voice = null; return; }
  if (b.id === "psave") { const first = pk.first; coachSel = { id: pk.id, look: pk.look }; store.set("sfc-coach", coachSel); _voice = null; $("picker").hidden = true; pk = null; render(); if (first && !profile) { if (!ob || ob.edit) ob = { step: 0, a: { goals: [], gear: [], skills: {} } }; else { ob.step = 1; while (skipQ(ob.step)) ob.step++; } $("onb").hidden = false; $("onb").scrollTop = 0; drawOnb(); } say((profile?.name ? `Kia ora ${profile.name}. ` : "") + (line(C(), "hi") || line(C(), "intro")), true); return; }
  if (b.id === "psolo") { const first = pk.first; coachSel = { id: "solo" }; store.set("sfc-coach", coachSel); $("picker").hidden = true; pk = null; render(); if (first && !profile) { if (!ob || ob.edit) ob = { step: 0, a: { goals: [], gear: [], skills: {} } }; else { ob.step = 1; while (skipQ(ob.step)) ob.step++; } $("onb").hidden = false; $("onb").scrollTop = 0; drawOnb(); } return; }
  if (b.id === "pclose") { $("picker").hidden = true; pk = null; }
  if (b.id === "pback") { $("picker").hidden = true; pk = null; if (ob) { ob.step = 0; $("onb").hidden = false; drawOnb(); } }
});

/* ---------------- Replay: your set played back with the correct position drawn over it ---------------- */
let recDim = [720, 1280], recT0 = 0, recFrames = [], recReps = [], mr = null, recChunks = [], recURL = null, recMirror = false;
function startRec() {
  recFrames = []; recReps = []; recT0 = performance.now(); recMirror = facing === "user"; recDim = [vid.videoWidth || 720, vid.videoHeight || 1280];
  if (recURL) { URL.revokeObjectURL(recURL); recURL = null; }
  try {
    const type = ["video/mp4", "video/webm;codecs=vp9", "video/webm"].find(m => window.MediaRecorder?.isTypeSupported?.(m));
    mr = new MediaRecorder(stream, type ? { mimeType: type } : undefined); recChunks = [];
    mr.ondataavailable = e => { if (e.data && e.data.size) recChunks.push(e.data); };
    mr.onstop = () => { if (recChunks.length) recURL = URL.createObjectURL(new Blob(recChunks, { type: mr.mimeType || "video/mp4" })); };
    mr.start(500);
  } catch { mr = null; }
}
function stopRec() { try { if (mr && mr.state !== "inactive") mr.stop(); } catch {} recT0 = 0; }
const GOOD = "#3ddc97";
function frameAt(ms) { let lo = 0, hi = recFrames.length - 1; if (hi < 0) return null; while (lo < hi) { const m = (lo + hi) >> 1; if (recFrames[m].t < ms) lo = m + 1; else hi = m; } return recFrames[lo]; }
function skel(c, w, h, lm, colour) {
  const bones = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28], [27, 29], [29, 31], [28, 30], [30, 32]];
  c.lineWidth = 5; c.strokeStyle = colour; c.lineCap = "round";
  for (const [a, b] of bones) { c.beginPath(); c.moveTo(lm[a][0] * w, lm[a][1] * h); c.lineTo(lm[b][0] * w, lm[b][1] * h); c.stroke(); }
}
// Draws where the body should be for one fault, in green, on the frozen frame.
function ghost(c, w, h, lm, fault) {
  const left = [11, 23, 25, 27].reduce((s, i) => s + lm[i][2], 0) >= [12, 24, 26, 28].reduce((s, i) => s + lm[i][2], 0);
  const q = i => ({ x: lm[left ? i : i + 1][0] * w, y: lm[left ? i : i + 1][1] * h });
  const sh = q(11), hip = q(23), kn = q(25), an = q(27), he = q(29), toe = q(31);
  c.save(); c.strokeStyle = GOOD; c.fillStyle = GOOD; c.lineWidth = 7; c.setLineDash([]);
  const line = (a, b, dash) => { c.setLineDash(dash ? [14, 10] : []); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); };
  const ring = p => { c.beginPath(); c.arc(p.x, p.y, 22, 0, 7); c.stroke(); };
  const len = Math.hypot(sh.x - hip.x, sh.y - hip.y), dir = Math.sign(sh.x - hip.x) || 1;
  if (fault === "shallow") line({ x: kn.x - 120, y: kn.y }, { x: kn.x + 120, y: kn.y }, true);
  if (fault === "lean" || fault === "hunch") { const a = (fault === "lean" ? 35 : 15) * Math.PI / 180; line(hip, { x: hip.x + dir * len * Math.sin(a), y: hip.y - len * Math.cos(a) }); }
  if (fault === "heels") { ring(he); line({ x: he.x - 40, y: Math.max(he.y, toe.y) + 6 }, { x: toe.x + 40, y: Math.max(he.y, toe.y) + 6 }); }
  if (fault === "knees") { for (const k of [27, 28]) { const a = { x: lm[k][0] * w, y: lm[k][1] * h }; line(a, { x: a.x, y: lm[k - 2][1] * h }, true); } }
  if (fault === "sag" || fault === "pike") line(sh, an);
  if (fault === "round") line(hip, { x: hip.x + (sh.x - hip.x) * 1.05, y: hip.y + (sh.y - hip.y) * 1.05 });
  if (fault === "noHinge") { const back = -(Math.sign(toe.x - he.x) || 1); line(hip, { x: hip.x + back * 110, y: hip.y }); c.beginPath(); c.moveTo(hip.x + back * 110, hip.y); c.lineTo(hip.x + back * 90, hip.y - 14); c.lineTo(hip.x + back * 90, hip.y + 14); c.fill(); }
  if (fault === "narrow") { const a = { x: lm[27][0] * w, y: lm[27][1] * h }, b = { x: lm[28][0] * w, y: lm[28][1] * h }, mid = (a.x + b.x) / 2, half = Math.max(Math.abs(a.x - b.x), len * 0.9) / 2 + len * 0.25; line({ x: mid - half, y: Math.max(a.y, b.y) + 10 }, { x: mid + half, y: Math.max(a.y, b.y) + 10 }, true); }
  if (fault === "stiff") ring(kn);
  c.restore();
}
const FIXTIP = { shallow: "Hips down to the green line", lean: "Chest up to the green line", heels: "Heels flat on the floor", knees: "Knees tracking over your toes", slow: "Drive up faster out of the bottom", round: "Flat back along the green line", noHinge: "Push your hips back, like the arrow", sag: "Hips up to the green line", pike: "Hips down to the green line", halfRep: "Lower until your elbows hit 90 degrees", slowPop: "Snap up faster", narrow: "Feet out as wide as the green line", stiff: "Bend your knees more", hunch: "Chest up to the green line" };
let rp = null;
function openReplay() {
  if (!recFrames.length) { $("cue").textContent = "No recording for this set."; return; }
  const v = $("rvid"), c = $("rcv"); $("summary").hidden = true; $("replay").hidden = false;
  v.classList.toggle("mirror", recMirror); c.classList.toggle("mirror", recMirror);
  rp = { start: performance.now(), clock: 0, paused: false, frozen: false, rate: 1, shown: new Set(), raf: 0, useVid: !!recURL };
  if (rp.useVid) { v.hidden = false; v.src = recURL; v.playbackRate = 1; v.currentTime = 0; v.play().catch(() => {}); } else v.hidden = true;
  $("rcue").textContent = "Watch your set. It pauses on reps to fix."; $("rplay").textContent = "Pause"; $("rslow").textContent = "½ speed";
  rLoop();
}
function rNow() { return rp.useVid ? $("rvid").currentTime * 1000 : rp.clock; }
function rLoop() {
  rp.raf = requestAnimationFrame(rLoop);
  const v = $("rvid"), c = $("rcv"), x = c.getContext("2d");
  const w = (rp.useVid && v.videoWidth) || recDim[0], h = (rp.useVid && v.videoHeight) || recDim[1];
  if (c.width !== w) { c.width = w; c.height = h; }
  const n = performance.now(); if (!rp.useVid && !rp.paused && !rp.frozen) rp.clock += (n - (rp.last || n)) * rp.rate; rp.last = n;
  const tt = rNow(), f = frameAt(tt); x.clearRect(0, 0, w, h); if (!rp.useVid) { x.fillStyle = "#0c1b2a"; x.fillRect(0, 0, w, h); }
  if (f) skel(x, w, h, f.lm, "#3b86ff");
  if (rp.frozen && rp.fault && f) ghost(x, w, h, f.lm, rp.fault);
  if (!rp.frozen && !rp.paused) {
    const due = recReps.find(r => r.faults.length && !rp.shown.has(r.n) && tt >= r.t);
    if (due) freeze(due);
  }
  const end = recFrames.at(-1).t;
  if (!rp.frozen && (tt > end + 300 || (rp.useVid && v.ended))) { $("rcue").textContent = "That's the replay. Next set, think about the green lines."; rp.paused = true; $("rplay").textContent = "Play again"; if (rp.useVid) v.pause(); }
}
function freeze(r) {
  rp.shown.add(r.n); rp.frozen = true; rp.fault = r.faults[0];
  const v = $("rvid"); if (rp.useVid) { v.pause(); v.currentTime = r.t / 1000; }
  const tip = FIXTIP[rp.fault] || FAULTS[rp.fault].cue;
  $("rcue").textContent = `Rep ${r.n}: ${tip}`; say(`Rep ${r.n}. ${tip}.`, true);
  clearTimeout(rp.ft); rp.ft = setTimeout(() => { rp.frozen = false; if (rp.useVid && !rp.paused) v.play().catch(() => {}); $("rcue").textContent = ""; }, 3500);
}
function closeReplay() { if (!rp) return; cancelAnimationFrame(rp.raf); clearTimeout(rp.ft); $("rvid").pause(); $("replay").hidden = true; rp = null; }
function worstRep() { return recReps.filter(r => r.faults.length).sort((a, b) => b.faults.length - a.faults.length)[0]; }
$("rplay").onclick = () => {
  if (!rp) return; const v = $("rvid");
  if (rp.paused) { if (rNow() >= recFrames.at(-1).t) { rp.shown.clear(); rp.clock = 0; if (rp.useVid) v.currentTime = 0; } rp.paused = false; $("rplay").textContent = "Pause"; if (rp.useVid && !rp.frozen) v.play().catch(() => {}); }
  else { rp.paused = true; $("rplay").textContent = "Play"; if (rp.useVid) v.pause(); }
};
$("rslow").onclick = () => { if (!rp) return; rp.rate = rp.rate === 1 ? 0.5 : 1; $("rvid").playbackRate = rp.rate; $("rslow").textContent = rp.rate === 1 ? "½ speed" : "Normal speed"; };
$("rworst").onclick = () => { if (!rp) return; const r = worstRep(); if (!r) { $("rcue").textContent = "Every rep was clean. Nice."; return; } rp.paused = false; rp.clock = r.t; if (rp.useVid) $("rvid").currentTime = r.t / 1000; freeze(r); };
$("rback").onclick = () => { closeReplay(); $("summary").hidden = false; };

/* ---------------- First-time welcome and setup ---------------- */
let profile = store.get("sfc-profile", null);
if (profile && AGE_OLD[profile.age]) { profile = { ...profile, age: AGE_OLD[profile.age] }; store.set("sfc-profile", profile); }
const SKILLS = [
  ["Paddle out and push through or under whitewash", 0], ["Take off and ride straight to the beach", 0], ["Pop up using your knees", 0],
  ["Duck dive under bigger waves", 1], ["Take off on the shoulder and angle down the face", 1], ["Pop up in one move, no knees", 1], ["Trim to speed up and slow down", 1], ["Bottom turn and top turn, forehand and backhand", 1], ["Kick out the back to finish a ride", 1],
  ["Read the peak and sit in the right spot", 2], ["Catch the best set waves consistently", 2], ["Turns with speed, power and flow", 2], ["Link two manoeuvres on one wave (cutback, floater, re-entry)", 2]
];
const LEVELS = ["Beginner", "Intermediate", "Advanced"], NCEA = ["Achieved", "Merit", "Excellence"];
const COMP = ["I don't compete", "Local and school contests", "National contests", "Qualifying Series (QS)", "Challenger Series", "Championship Tour"];
const COMP_LEVEL = [null, null, "Competition surfer", "QS surfer", "Challenger Series surfer", "Pro"];
const RATE = ["Not yet", "Sometimes", "Every time"];
function skillLevel(r) { r = r || {}; const avg = lv => { const s = SKILLS.filter(x => x[1] === lv); return s.reduce((t, x) => t + (+r[x[0]] || 0), 0) / s.length; }; return avg(2) >= 1.4 && avg(1) >= 1.6 ? 2 : avg(1) >= 1 && avg(0) >= 1.5 ? 1 : 0; }
function skillLevelOld(ticks) { const t = new Set(ticks || []); const has = lv => SKILLS.filter(s => s[1] === lv).every(s => t.has(s[0])); const most = lv => SKILLS.filter(s => s[1] === lv).filter(s => t.has(s[0])).length >= Math.ceil(SKILLS.filter(s => s[1] === lv).length * 0.7); return most(2) && has(1) ? 2 : most(1) ? 1 : 0; }
// The first screen: goals, level and surf skills together, before the mentor, so the mentor can be matched to them
const GOAL_OPTS = ["General fitness", "Overall strength", "Core strength", "Upper body strength", "Leg strength", "Explosive power", "Cardio and endurance", "Build muscle", "Get leaner", "Mobility", "Balance", "Stay injury-free"];
const IMPROVE_OPTS = ["Paddling and fitness in the water", "Duck diving", "Wave selection and positioning", "Pop-up", "Bottom turn", "Top turn and snaps", "Cutbacks", "Floaters", "Re-entries", "Tube riding", "Airs", "Backhand surfing", "Longboard footwork and noseriding", "Heat strategy"];
// The moves that change the gym plan (see pickBoosts). These are the ones offered while the surf coach is off
const GYM_MOVES = ["Paddling and fitness in the water", "Duck diving", "Pop-up", "Bottom turn", "Top turn and snaps", "Cutbacks", "Re-entries", "Tube riding", "Airs", "Backhand surfing", "Longboard footwork and noseriding"];
// Short names for those moves on the first page. Tapping one saves its full list, so the surf coach can use the answers later
const MOVE_TAGS = [["Paddling", ["Paddling and fitness in the water"]], ["Pop-up", ["Pop-up"]], ["Duck diving", ["Duck diving"]], ["Turns", ["Bottom turn", "Top turn and snaps"], ["Cutbacks", "Re-entries", "Backhand surfing"]], ["Airs", ["Airs"]], ["Tube riding", ["Tube riding"]], ["Longboarding", ["Longboard footwork and noseriding"]]];
const moveAll = t => [...t[1], ...(t[2] || [])], moveLabel = x => (MOVE_TAGS.find(t => moveAll(t).includes(x)) || [x])[0];
const START = ["New to surfing", "Catching green waves", "Surfing all over the wave", "I compete", "I don't surf, I just want to get fit"];
// Setup is three pages: what to improve, about you, your week. Pages marked edit only open from Today (Edit my plan, My surfing).
// Everything else in the app works without the optional answers. Old answers (weight, build, photos, "most want to improve") stay saved.
const AGE_F = { k: "age", label: "Your age", opts: ["Under 12", "12 to 14", "15 to 17", "18 to 34", "35 to 44", "45 to 54", "55+"] };
const GEAR_F = { k: "gear", label: "What you've got to train with", many: true, photo: true, opts: ["Full gym", "Dumbbells or kettlebells", "Resistance bands", "Pull-up bar", "Medicine ball", "Rower, bike or ski erg", "Box, bench or step", "Pool or ocean swims", "Just my body"] };
const DAYS_F = { k: "days", label: "Days a week", grid: true, def: "3", opts: ["1", "2", "3", "4", "5", "6", "7"] };
const LENGTH_F = { k: "length", label: "How long each workout is", def: "45 minutes", opts: ["15 minutes", "30 minutes", "45 minutes", "60 minutes", "90 minutes"] };
const OQ = [
  { k: "start", type: "start", title: "What do you want to improve?" },
  { k: "about", type: "page", title: "You and your gear", need: "age", needText: "Pick your age", fields: [{ k: "name", label: "Your first name", text: true, ph: "What should I call you?" }, AGE_F, GEAR_F] },
  { k: "week", type: "page", title: "Your training week", fields: [DAYS_F, LENGTH_F], note: "You can change any of this later from Today." },
  { k: "plan", type: "page", edit: true, title: "Edit my plan", fields: [DAYS_F, LENGTH_F, GEAR_F] },
  { k: "surfing", type: "page", edit: true, title: "My surfing", fields: [{ k: "breaks", label: "Where you usually surf", text: true, ph: "e.g. Sumner, New Brighton" }, { k: "goalbreak", label: "The wave you want to surf well next", text: true, ph: "e.g. Mangamaunu" }, { k: "board", label: "What you ride", many: true, opts: ["Soft-top / foamie", "Longboard (9ft+)", "Mid-length or funboard", "Shortboard", "Fish or twin fin", "Step-up or gun", "Bodyboard"] }], note: "All optional. Your workouts lean towards the waves and boards you ride." },
  { k: "skills", surf: true, coach: true, type: "rate", title: "How often can you do these?", opts: SKILLS.map(s => s[0]), note: "Be honest. This sets your level and your skill pathway." },
  { k: "comp", surf: true, coach: true, type: "one", title: "Do you compete?", opts: COMP },
  { k: "surfdays", surf: true, coach: true, type: "one", title: "How many times a week do you surf?", opts: ["0", "1", "2", "3", "4", "5", "6", "7"], grid: true, note: "Your surf week tracks this, and your gym plan works around it." }
];
let ob = null;
function drawAcct() {
  const el = $("onb"); el.hidden = false;
  const head = { save: "Save your plan", login: "Welcome back", me: "Your account" }[acc.mode];
  let body;
  if (acc.mode === "me") body = `<p>Signed in as <b>${esc(acctUser?.email || "")}</b>. Your plan, mentor and training log save to your account, so they follow you to any phone.</p>
    <button class="btn coral obig" id="accclose">Done</button><button class="olink" id="accout">Sign out</button><button class="olink" id="accdel">Delete my account data</button>`;
  else if (acc.step === "code") body = `<p>Check your email at <b>${esc(acc.email)}</b> and tap the sign-in link. It opens Wayfinder signed in. If the email shows a 6-digit code instead, type it here.</p>
    <input class="oin" id="acccode" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="6-digit code">
    <button class="btn coral obig" id="accverify">Sign in</button><button class="olink" id="accback">Use a different email</button>`;
  else body = `<p>${acc.mode === "save" ? "Pop in your email so your plan and progress are saved and follow you to any phone. No password needed." : "Pop in the email you signed up with and we'll send you a sign-in link."}</p>
    <input class="oin" id="accemail" type="email" autocomplete="email" placeholder="you@example.com" value="${esc(acc.email || "")}">
    <button class="btn coral obig" id="accsend">Email me a sign-in link</button>${acc.mode === "save" ? `<button class="olink" id="accskip">Skip for now</button>` : `<button class="olink" id="accskip">Back</button>`}`;
  el.innerHTML = `<div class="oq"><div class="omentor"><span class="cav">${avatar(C(), myLook())}</span><span>${esc(C().name)}</span></div><h2 class="oqt">${head}</h2>${body}${acc.msg ? `<p class="muted" style="margin-top:10px">${esc(acc.msg)}</p>` : ""}</div>`;
}
function openAcct(mode, after) { acc = { mode: acctUser ? "me" : mode, step: "email", after }; drawAcct(); }
function closeAcct() { const after = acc?.after; acc = null; $("onb").hidden = true; if (after) after(); else render(); }
document.addEventListener("click", async e => {
  const b = e.target.closest("#onb button"); if (!b || !acc) return;
  if (b.id === "accskip") { if (acc.mode === "login") { acc = null; openOnb(); } else closeAcct(); return; }
  if (b.id === "accclose") { closeAcct(); return; }
  if (b.id === "accback") { acc.step = "email"; acc.msg = ""; drawAcct(); return; }
  if (b.id === "accsend") {
    const email = ($("accemail").value || "").trim(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { acc.msg = "That email doesn't look right."; drawAcct(); return; }
    acc.email = email; acc.msg = "Sending..."; drawAcct();
    try { await acct.sendCode(email); acc.step = "code"; acc.msg = ""; } catch (err) { acc.msg = /rate|seconds/i.test(err?.message || "") ? "Hang on a minute, then try again." : "Couldn't send the email. Check your connection and try again."; }
    drawAcct(); return;
  }
  if (b.id === "accverify") {
    const code = ($("acccode").value || "").replace(/\D/g, ""); if (code.length !== 6) { acc.msg = "The code is 6 digits."; drawAcct(); return; }
    acc.msg = "Checking..."; drawAcct();
    try { acctUser = await acct.verifyCode(acc.email, code); if (await syncAfterSignIn()) return; profile = store.get("sfc-profile", null); coachSel = store.get("sfc-coach", coachSel); if (profile) PLAN = buildPlan(profile); applyPaddleDay(); closeAcct(); if (!profile && !ob) openOnb(); }
    catch { acc.msg = "That code didn't work. Check it, or send a new one."; drawAcct(); }
    return;
  }
  if (b.id === "accout") { await acct.signOut(); acctUser = null; closeAcct(); return; }
  if (b.id === "accdel") { if (b.dataset.sure) { await acct.deleteMyData(); acctUser = null; closeAcct(); } else { b.dataset.sure = "1"; b.textContent = "Tap again to delete your saved data from our server"; } return; }
});
const fitOnly = a => (a || {}).focus === "Just getting super fit";
const skipQ = i => OQ[i] && ((OQ[i].edit && !ob.edit) || (OQ[i].coach && !SURF_COACH) || (OQ[i].surf && fitOnly(ob.a)) || (ob.edit && !ob.edit.includes(OQ[i].k)));
// Surf level: from the 13-skill self-rating when there is one, otherwise from "Your surfing right now"
const rated = a => Object.keys((a || {}).skills || {}).length > 0;
const levelOf = a => SURF_COACH || rated(a) ? skillLevel(a.skills) : [0, 1, 2, 2][START.indexOf(a.start)] ?? 0;
const isLastQ = () => { let i = ob.step + 1; while (skipQ(i)) i++; return i >= OQ.length; };
function openEdit() { ob = { edit: ["plan"], a: JSON.parse(JSON.stringify(profile || {})), step: 0 }; while (skipQ(ob.step)) ob.step++; $("onb").hidden = false; drawOnb(); }
function closeEdit(save) { if (save) { profile = { ...ob.a }; if (!SURF_COACH && !rated(profile) && profile.start) { const lv = levelOf(profile); profile.skillLevel = profile.level = LEVELS[lv]; profile.ncea = NCEA[lv]; } store.set("sfc-profile", profile); PLAN = buildPlan(profile); applyPaddleDay(); } $("onb").hidden = true; ob = null; render(); }
function openOnb() { ob = { step: -1, a: { goals: [], gear: [] } }; $("onb").hidden = false; drawOnb(); }
const obBar = () => ob.edit ? "" : `<div class="oprog">${OQ.map((q, i) => skipQ(i) ? "" : `<i class="${i <= ob.step ? "on" : ""}"></i>`).join("")}</div>`;
function drawOnb() {
  const el = $("onb");
  if (ob.step < 0) {
    el.innerHTML = `<div class="ohero"><div class="ohero-img"></div><div class="ohero-in">
      <div class="okicker">Wayfinder</div>
      <h1 class="otitle">Draw your line.</h1>
      <p class="olead">Surf-specific training with a coach that watches every rep through your phone's camera, and ${VOICE ? "talks you through it" : "shows you what to fix"}.</p>
      <p class="ostory">Built from 25 years of coaching my own six kids, from first waves to New Zealand teams, turned into the framework I wish I'd had.</p>
      <button class="btn coral obig" id="ostart">Get started</button>
      <button class="olink" id="ologin">I already have an account</button>
    </div></div>`;
    return;
  }
  const q = OQ[ob.step], v = ob.a[q.k];
  if (q.type === "start") return drawStart();
  if (q.type === "page") return drawPage(q);
  let body = "";
  if (q.type === "rate") body = `<div class="rates">${q.opts.map((o, i) => `<div class="rrow"><div class="rlab">${esc(o)}</div><div class="rseg">${RATE.map((r, j) => `<button class="rbtn" data-i="${i}" data-r="${j}" aria-pressed="${(v || {})[o] === j}">${r}</button>`).join("")}</div></div>`).join("")}</div>`;
  else body = `<div class="oopts${q.grid ? " ogrid" : ""}">${q.opts.map(o => `<button class="oopt" data-v="${esc(o)}" aria-pressed="${v === o}">${esc(o)}</button>`).join("")}</div>`;
  if (q.note) body += `<p class="muted">${esc(q.note)}</p>`;
  el.innerHTML = `<div class="oq">${obBar()}<div class="otop"><button class="olink oback" id="oback">Back</button><div class="omentor"><span class="cav">${avatar(C(), myLook())}</span><span>${esc(C().name)} asks</span></div></div><h2 class="oqt">${esc(q.title)}</h2>${body}
    <button class="btn coral obig" id="onext">${isLastQ() ? (ob.edit ? "Update my plan" : "Build my plan") : "Next"}</button></div>`;
}
const obTag = (attrs, text, on) => `<button class="otag" ${attrs} aria-pressed="${!!on}">${esc(text)}</button>`;
// A page with several short questions on it
function drawPage(q) {
  const a = ob.a, fields = q.fields.map(f => {
    if (f.def && !a[f.k]) a[f.k] = f.def;
    const v = a[f.k], on = o => f.many ? (v || []).includes(o) : v === o;
    const body = f.text ? `<input class="oin" data-pt="${f.k}" maxlength="80" placeholder="${esc(f.ph)}" value="${esc(v || "")}" aria-label="${esc(f.label)}">`
      : `<div class="${f.grid ? "oopts ogrid" : "otags"}">${f.opts.map(o => f.grid ? `<button class="oopt" data-pk="${f.k}" data-v="${esc(o)}" aria-pressed="${on(o)}">${esc(o)}</button>` : obTag(`data-pk="${f.k}" data-v="${esc(o)}"`, o, on(o))).join("")}</div>`;
    return `<div class="osec">${esc(f.label)}</div>${body}${f.photo && GEAR_API ? `<label class="osnap">📷 Or snap a photo and I'll tick it for you<input type="file" accept="image/*" id="ophoto" hidden></label>${ob.gearMsg ? `<p class="muted osub" style="margin-top:4px">${esc(ob.gearMsg)}</p>` : ""}` : ""}`;
  }).join("");
  const ready = !q.need || a[q.need];
  $("onb").innerHTML = `<div class="oq">${obBar()}<div class="otop"><button class="olink oback" id="oback">${ob.edit ? "Cancel" : "Back"}</button><div class="omentor"><span class="cav">${avatar(C(), myLook())}</span><span>${esc(C().name)}</span></div></div><h2 class="oqt">${esc(q.title)}</h2>${fields}${q.note ? `<p class="muted">${esc(q.note)}</p>` : ""}
    <button class="btn coral obig" id="onext"${ready ? "" : " disabled"}>${!ready ? esc(q.needText) : isLastQ() ? (ob.edit ? "Update my plan" : "Build my plan") : "Next"}</button></div>`;
}
function drawStart() {
  const a = ob.a, fit = fitOnly(a), ready = !!a.start, goals = [...GOAL_OPTS, ...(a.goals || []).filter(g => !GOAL_OPTS.includes(g))]; // older picks stay visible so they can be turned off
  const surf = SURF_COACH ? IMPROVE_OPTS.map(o => obTag(`data-sk="improve" data-v="${esc(o)}"`, o, (a.improve || []).includes(o))) : MOVE_TAGS.map(t => obTag(`data-move="${esc(t[0])}"`, t[0], moveAll(t).some(x => (a.improve || []).includes(x))));
  $("onb").innerHTML = `<div class="oq">${obBar()}<button class="olink oback" id="oback">${ob.edit ? "Cancel" : "Back"}</button><h2 class="oqt">${esc(OQ[0].title)}</h2>
    <div class="osec">Your surfing right now</div><div class="otags">${START.map(o => obTag(`data-sk="start" data-v="${esc(o)}"`, o, a.start === o)).join("")}</div>
    ${fit ? "" : `<div class="osec">In the water</div><div class="otags">${surf.join("")}</div>`}
    <div class="osec">In the gym</div><div class="otags">${goals.map(o => obTag(`data-sk="goals" data-v="${esc(o)}"`, o, (a.goals || []).includes(o))).join("")}</div>
    <p class="muted osub">Two or three is plenty.</p>
    <button class="btn coral obig" id="onext"${ready ? "" : " disabled"}>${ready ? (ob.edit ? "Update my plan" : "Next: meet your mentor") : "Pick where your surfing is at"}</button></div>`;
}
function showSummary() {
  const p = profile, sk = p.skills || {}, next = SKILLS.filter(s => (+sk[s[0]] || 0) < 2).sort((x, y) => x[1] - y[1] || (+sk[x[0]] || 0) - (+sk[y[0]] || 0)).slice(0, 3);
  $("onb").hidden = false;
  $("onb").innerHTML = `<div class="oq"><div class="omentor"><span class="cav">${avatar(C(), myLook())}</span><span>${esc(C().name)}</span></div>
    <h2 class="oqt">${p.name ? esc(p.name) + ", here's" : "Here's"} your starting point.</h2>
    ${fitOnly(p) ? `<div class="card"><div class="muted">Your focus</div><div class="big" style="font-size:34px">Get super fit</div><p style="margin:8px 0 0">Strength, power and a big engine. You can add surf ${SURF_COACH ? "skills" : "training"} any time.</p></div>` : !SURF_COACH ? `<div class="card"><div class="muted">Your surfing</div><div class="big" style="font-size:34px">${esc(p.start || p.level)}</div><p style="margin:8px 0 0">Your workouts build the strength, power and paddle fitness to match.</p></div>` : `<div class="card"><div class="muted">Surf level</div><div class="big" style="font-size:34px">${esc(p.level)}</div>${p.level !== p.skillLevel ? `<div class="muted">Skills: ${esc(p.skillLevel)}</div>` : ""}${p.age === "13 to 17" ? `<div class="muted">For school surfing, that's around NCEA ${esc(p.ncea)}</div>` : ""}
      ${next.length ? `<p style="margin:10px 0 4px"><b>Next skills to unlock</b></p><ul style="margin:0;padding-left:18px">${next.map(s => `<li>${esc(s[0])}</li>`).join("")}</ul>` : `<p>You've ticked every skill on the pathway. Now it's about sharpening it under pressure: heat strategy, wave selection and power.</p>`}</div>`}
    ${!fitOnly(p) && (p.improve || []).length ? `<div class="card"><div class="muted">${SURF_COACH ? "Working on" : "Training for"}</div><p style="margin:6px 0 0">${esc(p.improve.join(", "))}</p></div>` : ""}<div class="card"><div class="muted">Your training</div><p style="margin:6px 0 0">${esc(p.days || "3")} days a week${p.length ? ", " + esc(p.length) + " a session" : ""}${(p.goals || []).length ? ", focused on " + esc(p.goals.slice(0, 3).join(", ").toLowerCase().replace("get super fit", "getting super fit").replace("get leaner", "getting leaner")) : ""}.${p.weak ? " Extra work on: " + esc(p.weak) + "." : ""}${(p.board || []).length ? " Rides: " + esc(p.board.join(", ").toLowerCase()) + "." : ""}${p.breaks ? " Home breaks: " + esc(p.breaks) + "." : ""}</p></div>
    <button class="btn coral obig" id="odone">${C().solo ? "Start training" : `Start training with ${esc(C().name)}`}</button></div>`;
  ob = { step: OQ.length, a: {} };
  say(line(C(), "go"), true);
}
document.addEventListener("change", e => {
  if (e.target.id !== "ophoto" || !ob) return; const f = e.target.files[0]; if (!f) return;
  const img = new Image(); img.onload = () => { const c = document.createElement("canvas"), s = Math.min(1, 640 / Math.max(img.width, img.height)); c.width = img.width * s; c.height = img.height * s; c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); const du = c.toDataURL("image/jpeg", 0.7); URL.revokeObjectURL(img.src); drawOnb(); readGear(du); };
  img.src = URL.createObjectURL(f);
});
function finishSetup() { $("onb").hidden = true; ob = null; PLAN = buildPlan(profile); applyPaddleDay(); if (acctOn() && !acctUser) openAcct("save", () => render()); else render(); }
document.addEventListener("input", e => { const k = e.target.dataset?.pt; if (k && ob) ob.a[k] = e.target.value.trim(); });
function obNext() {
  if (OQ[ob.step]?.type === "start" && !ob.edit && !profile) { $("onb").hidden = true; openPicker(true); return; }
  ob.step++;
  while (skipQ(ob.step)) ob.step++;
  if (ob.edit && ob.step >= OQ.length) { closeEdit(true); return; }
  if (ob.step >= OQ.length) {
    if (!ob.a.focus) ob.a.focus = "Surfing and all-round fitness";
    const lv = levelOf(ob.a);
    const ci = COMP.indexOf(ob.a.comp);
    profile = { ...ob.a, skillLevel: LEVELS[lv], level: (ci >= 2 && COMP_LEVEL[ci]) || LEVELS[lv], ncea: NCEA[lv], created: ymd(new Date()) }; store.set("sfc-profile", profile);
    if (SURF_COACH) showSummary(); else { finishSetup(); tell(line(C(), "go")); } return;
  }
  drawOnb();
}
document.addEventListener("click", e => {
  const b = e.target.closest("#onb button"); if (!b || !ob) return;
  if (b.id === "ostart") { ob = { step: 0, a: { goals: [], gear: [], skills: {} } }; $("onb").scrollTop = 0; drawOnb(); return; }
  if (b.id === "odone") { finishSetup(); return; }
  if (b.id === "ologin") { if (acctOn()) { ob = null; openAcct("login"); } else b.textContent = FRESH ? "Sign-in is off on this try-out link." : "Accounts are coming soon. Get started for now."; return; }
  if (b.id === "oback" && ob.edit?.length === 1) { closeEdit(false); return; }
  if (b.id === "oback" && ob.edit) { let i = ob.step - 1; while (i >= 0 && skipQ(i)) i--; if (i < 0) closeEdit(false); else { ob.step = i; drawOnb(); } return; }
  if (b.id === "oback") { if (ob.step === 0) ob.step = -1; else { ob.step--; while (ob.step > 0 && skipQ(ob.step)) ob.step--; } drawOnb(); return; }
  if (b.id === "onext") { obNext(); return; }
  const q = OQ[ob.step];
  if (b.dataset.sk) {
    const k = b.dataset.sk, v = b.dataset.v, el = $("onb"), st = el.scrollTop;
    if (k === "start") { ob.a.start = v; if (v === START[4]) ob.a.focus = "Just getting super fit"; else if (fitOnly(ob.a)) { if (ob.edit) ob.a.focus = "Surfing and all-round fitness"; else delete ob.a.focus; } }
    else { const s = new Set(ob.a[k] || []); s.has(v) ? s.delete(v) : s.add(v); ob.a[k] = [...s]; }
    drawOnb(); el.scrollTop = st; return;
  }
  if (b.dataset.move || b.dataset.pk) {
    const el = $("onb"), st = el.scrollTop, flip = (k, vals, off) => { const s = new Set(ob.a[k] || []), on = off.some(x => s.has(x)); off.forEach(x => s.delete(x)); if (!on) vals.forEach(x => s.add(x)); ob.a[k] = [...s]; };
    if (b.dataset.move) { const t = MOVE_TAGS.find(x => x[0] === b.dataset.move); flip("improve", t[1], moveAll(t)); }
    else { const f = q.fields.find(x => x.k === b.dataset.pk), v = b.dataset.v; if (f.many) flip(f.k, [v], [v]); else ob.a[f.k] = v; }
    drawOnb(); el.scrollTop = st; return;
  }
  if (b.classList.contains("rbtn")) { const o = q.opts[+b.dataset.i]; ob.a.skills = { ...(ob.a.skills && !Array.isArray(ob.a.skills) ? ob.a.skills : {}), [o]: +b.dataset.r }; const y = window.scrollY, el = $("onb"), st = el.scrollTop; drawOnb(); el.scrollTop = st; return; }
  if (b.classList.contains("oopt")) {
    ob.a[q.k] = b.dataset.v; drawOnb(); setTimeout(obNext, 180);
  }
});

render();
if (profile) { PLAN = buildPlan(profile); applyPaddleDay(); render(); }
if (!coachSel) openOnb(); else if (!profile) { ob = { step: 0, a: { goals: [], gear: [], skills: {} } }; $("onb").hidden = false; drawOnb(); }
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});

function openGoalsEdit() { ob = { edit: ["start"], a: JSON.parse(JSON.stringify(profile || {})), step: 0 }; $("onb").hidden = false; $("onb").scrollTop = 0; drawOnb(); }
document.addEventListener("click", e => { if (e.target.closest("#editgoals")) openGoalsEdit(); if (e.target.closest("#editplan")) openEdit(); if (e.target.closest("#editsurf")) { ob = { edit: ["surfing"], a: JSON.parse(JSON.stringify(profile || {})), step: 0 }; while (skipQ(ob.step)) ob.step++; $("onb").hidden = false; $("onb").scrollTop = 0; drawOnb(); } if (e.target.closest("#acctbtn")) openAcct("save"); });

if (acctOn()) acct.currentUser().then(async u => { acctUser = u; if (u && await syncAfterSignIn()) return; if (profile) render(); }).catch(() => {});
