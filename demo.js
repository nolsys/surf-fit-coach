// Animated exercise demos: a side-on figure moving through keyframes, drawn on a canvas.
// All limb angles are world angles in degrees: 0 = pointing straight down, 90 = forward (right), -90 = back (left), 180 = up.
// t = torso lean from upright (positive = leaning forward, 90 = face down flat, -90 = lying on back).
// L/R = [thigh, shin] (L is the near leg), A/B = [upper arm, forearm] (A is the near arm).
// Extras: air (lift off the floor, in body units), hang (hands fixed to a bar), f (heel lift in degrees), prop.

const N = { t: 0, L: [0, 0], R: [0, 0], A: [0, 0], B: [0, 0] };
const p = (o) => ({ ...N, ...o });
const SEG = { torso: 0.32, neck: 0.05, head: 0.075, thigh: 0.24, shin: 0.24, foot: 0.08, upper: 0.16, fore: 0.15 };

// Reusable poses
const plankHigh = p({ t: 75, L: [-75, -75], R: [-75, -75], A: [0, 0], B: [0, 0] });
const plankLow = p({ t: 88, L: [-88, -88], R: [-88, -88], A: [-55, 0], B: [-55, 0] });
const squatLow = (arms = [85, 85]) => p({ t: 38, L: [95, -25], R: [95, -25], A: arms, B: arms });
const lying = p({ t: 90, L: [-90, -90], R: [-90, -90], A: [-20, 10], B: [-20, 10] });
const stance = p({ t: 12, L: [45, -25], R: [-40, -15], A: [70, 70], B: [-35, -35] });
const walkA = p({ t: 4, L: [25, 5], R: [-20, -45], A: [-20, -10], B: [25, 60] });
const walkB = p({ t: 4, L: [-20, -45], R: [25, 5], A: [25, 60], B: [-20, -10] });
const jogA = p({ t: 10, L: [40, -10], R: [-35, -100], A: [-40, 40], B: [40, 120] });
const jogB = p({ t: 10, L: [-35, -100], R: [40, -10], A: [40, 120], B: [-40, 40] });

// Each demo: frames [[pose, ms]], tips spoken/shown, prop.
export const DEMOS = {
  squat: { frames: [[p({ t: 5, A: [85, 85], B: [85, 85] }), 700], [squatLow(), 900], [squatLow(), 250]], tips: ["Feet shoulder-width, toes slightly out.", "Sit down between your heels, chest proud.", "Drive up hard through the whole foot."] },
  goblet: { prop: "db", frames: [[p({ t: 5, A: [20, 160], B: [20, 160] }), 700], [p({ t: 30, L: [100, -25], R: [100, -25], A: [30, 165], B: [30, 165] }), 900], [p({ t: 30, L: [100, -25], R: [100, -25], A: [30, 165], B: [30, 165] }), 250]], tips: ["Hold the dumbbell tight to your chest.", "Elbows track inside the knees at the bottom.", "Stand tall and squeeze at the top."] },
  backsq: { prop: "barback", frames: [[p({ t: 6, A: [-40, 150], B: [-40, 150] }), 700], [p({ t: 40, L: [95, -25], R: [95, -25], A: [-10, 170], B: [-10, 170] }), 1000], [p({ t: 40, L: [95, -25], R: [95, -25], A: [-10, 170], B: [-10, 170] }), 250]], tips: ["Big breath, brace before you go down.", "Hips and chest rise together.", "Drive up fast, every rep."] },
  jump: { frames: [[p({ t: 5 }), 400], [p({ t: 40, L: [80, -30], R: [80, -30], A: [-50, -40], B: [-50, -40] }), 450], [p({ t: 0, L: [0, 0], R: [0, 0], A: [170, 175], B: [170, 175], air: 0.16, f: 40 }), 350], [p({ t: 30, L: [70, -25], R: [70, -25], A: [70, 70], B: [70, 70] }), 350], [p({ t: 5 }), 500]], tips: ["Load the hips and swing the arms back.", "Explode up and reach for the sky.", "Land soft and quiet, knees over toes."] },
  boxjump: { prop: "box", frames: [[p({ t: 5 }), 400], [p({ t: 40, L: [80, -30], R: [80, -30], A: [-50, -40], B: [-50, -40] }), 450], [p({ t: 0, A: [170, 175], B: [170, 175], air: 0.26, f: 40 }), 300], [p({ t: 25, L: [75, -20], R: [75, -20], A: [70, 70], B: [70, 70], air: 0.24, dx: 0.28 }), 400], [p({ t: 5, air: 0.24, dx: 0.28 }), 500]], tips: ["Swing the arms and jump up onto the box.", "Land soft in a quarter squat.", "Step down, reset, then go again."] },
  lunge: { frames: [[p({ t: 2, L: [30, -5], R: [-25, -30], A: [5, 5], B: [-5, -5] }), 700], [p({ t: 4, L: [88, -5], R: [-15, -100], A: [5, 5], B: [-5, -5] }), 900], [p({ t: 4, L: [88, -5], R: [-15, -100], A: [5, 5], B: [-5, -5] }), 250]], tips: ["Long stride, stay tall through the chest.", "Drop the back knee straight down.", "Push through the front heel to come up."] },
  hinge: { prop: "dbhang", frames: [[p({ t: 2 }), 700], [p({ t: 75, L: [12, -8], R: [12, -8], A: [0, 0], B: [0, 0] }), 1100], [p({ t: 75, L: [12, -8], R: [12, -8] }), 250]], tips: ["Soft knees, push your hips back to the wall.", "Weights slide down your thighs, flat back.", "Squeeze your glutes to stand tall."] },
  trapdl: { prop: "dbhang", frames: [[p({ t: 2 }), 700], [p({ t: 45, L: [70, -20], R: [70, -20] }), 1000], [p({ t: 45, L: [70, -20], R: [70, -20] }), 250]], tips: ["Stand in the middle of the bar, grip the handles.", "Chest up, flat back, brace hard.", "Push the floor away and stand up fast."] },
  sldl: { prop: "dbhang", frames: [[p({ t: 2, R: [-5, -10] }), 700], [p({ t: 85, L: [8, -5], R: [-85, -85] }), 1200], [p({ t: 85, L: [8, -5], R: [-85, -85] }), 250]], tips: ["Balance on one leg, slight bend in the knee.", "Hinge forward as the back leg reaches long.", "Hips stay square, then stand back up."] },
  swing: { prop: "kb", frames: [[p({ t: 70, L: [20, -10], R: [20, -10], A: [-35, -35], B: [-35, -35] }), 550], [p({ t: -4, A: [90, 90], B: [90, 90] }), 450], [p({ t: -4, A: [92, 92], B: [92, 92] }), 200], [p({ t: 70, L: [20, -10], R: [20, -10], A: [-35, -35], B: [-35, -35] }), 500]], tips: ["Hike the bell back between your legs.", "Snap the hips forward, let it float.", "Arms only guide it. The hips do the work."] },
  pushup: { frames: [[plankHigh, 700], [plankLow, 800], [plankLow, 150]], tips: ["Hands under your shoulders, body in one straight line.", "Lower your chest to the floor, elbows at 45 degrees.", "Squeeze your glutes and push the floor away."] },
  expush: { frames: [[plankHigh, 500], [plankLow, 600], [p({ ...plankHigh, air: 0.07, A: [20, 20], B: [20, 20] }), 300], [plankHigh, 400]], tips: ["Lower under control.", "Push so hard your hands leave the floor.", "Land soft and go again. This is pop-up power."] },
  press: { prop: "bench", frames: [[p({ t: -90, L: [120, 0], R: [120, 0], A: [180, 180], B: [180, 180] }), 700], [p({ t: -90, L: [120, 0], R: [120, 0], A: [-50, 180], B: [-50, 180] }), 900], [p({ t: -90, L: [120, 0], R: [120, 0], A: [-50, 180], B: [-50, 180] }), 200]], tips: ["Feet planted, shoulder blades pinched together.", "Lower slowly until your elbows are at 90.", "Press up fast and lock out."] },
  bandpress: { frames: [[p({ t: 8, R: [-15, -15], A: [-40, 90], B: [-40, 90] }), 700], [p({ t: 8, R: [-15, -15], A: [90, 90], B: [90, 90] }), 600], [p({ t: 8, R: [-15, -15], A: [90, 90], B: [90, 90] }), 250]], tips: ["Stagger your stance, band behind you.", "Punch straight forward.", "Slow on the way back."] },
  pullup: { prop: "bar", frames: [[p({ t: 0, L: [10, -40], R: [10, -40], A: [180, 180], B: [180, 180], hang: true }), 700], [p({ t: 5, L: [15, -40], R: [15, -40], A: [25, 175], B: [25, 175], hang: true }), 800], [p({ t: 5, L: [15, -40], R: [15, -40], A: [25, 175], B: [25, 175], hang: true }), 250]], tips: ["Start from a full dead hang.", "Pull your elbows down to your ribs, chin over the bar.", "Lower slowly. This builds your paddle."] },
  row: { prop: "db", frames: [[p({ t: 65, L: [15, -10], R: [15, -10], A: [0, 0], B: [0, 0] }), 700], [p({ t: 65, L: [15, -10], R: [15, -10], A: [-70, 0], B: [-70, 0] }), 700], [p({ t: 65, L: [15, -10], R: [15, -10], A: [-70, 0], B: [-70, 0] }), 250]], tips: ["Flat back, hinge forward.", "Pull the weight to your hip.", "Squeeze your shoulder blade, then lower slowly."] },
  bandrow: { frames: [[p({ t: 0, L: [10, -10], R: [10, -10], A: [90, 90], B: [90, 90] }), 700], [p({ t: 0, L: [10, -10], R: [10, -10], A: [-50, 90], B: [-50, 90] }), 700], [p({ t: 0, L: [10, -10], R: [10, -10], A: [-50, 90], B: [-50, 90] }), 250]], tips: ["Stand tall, arms straight out.", "Drive your elbows back past your ribs.", "Squeeze the shoulder blades together."] },
  facepull: { frames: [[p({ t: 0, A: [100, 100], B: [100, 100] }), 700], [p({ t: 0, A: [-60, 160], B: [-60, 160] }), 700], [p({ t: 0, A: [-60, 160], B: [-60, 160] }), 250]], tips: ["Arms out in front at face height.", "Pull towards your face, elbows high.", "Finish with your hands beside your ears."] },
  raise: { prop: "db", frames: [[p({ t: 0, A: [10, 10], B: [10, 10] }), 800], [p({ t: 0, A: [85, 85], B: [85, 85] }), 800], [p({ t: 0, A: [85, 85], B: [85, 85] }), 200]], tips: ["Light weights, slight bend in the elbows.", "Lift out to shoulder height, no higher.", "Lower slowly, no swinging."] },
  burpee: { frames: [[p({ t: 3 }), 400], [p({ t: 60, L: [100, -30], R: [100, -30], A: [5, 5], B: [5, 5] }), 400], [plankHigh, 350], [plankLow, 350], [plankHigh, 300], [p({ t: 60, L: [100, -30], R: [100, -30], A: [5, 5], B: [5, 5] }), 350], [p({ t: 0, A: [175, 175], B: [175, 175], air: 0.15, f: 40 }), 350], [p({ t: 3 }), 300]], tips: ["Hands down, jump the feet back.", "Chest to the floor, then push up.", "Feet in, then jump and reach high."] },
  climber: { frames: [[p({ ...plankHigh, L: [60, -55] }), 300], [p({ ...plankHigh, R: [60, -55] }), 300]], tips: ["Hold a strong high plank.", "Drive one knee to your chest, then switch.", "Keep your hips low and level."] },
  slam: { prop: "ball", frames: [[p({ t: -8, A: [178, 178], B: [178, 178], f: 35 }), 600], [p({ t: 55, L: [60, -25], R: [60, -25], A: [30, 30], B: [30, 30] }), 300], [p({ t: 55, L: [60, -25], R: [60, -25], A: [30, 30], B: [30, 30] }), 400]], tips: ["Rise onto your toes and reach high.", "Slam it down with your whole body.", "Squat to pick it up, flat back."] },
  rotate: { frames: [[p({ t: -5, L: [5, 0], R: [-5, 0], A: [150, 150], B: [150, 150] }), 700], [p({ t: 30, L: [25, -20], R: [-5, -10], A: [20, 20], B: [20, 20] }), 600], [p({ t: 30, L: [25, -20], R: [-5, -10], A: [20, 20], B: [20, 20] }), 200]], tips: ["Start high over one shoulder.", "Rotate through the trunk and chop down across.", "Pivot the back foot. It's a top-turn move."] },
  russian: { frames: [[p({ t: -35, L: [125, 35], R: [125, 35], A: [70, 70], B: [70, 70] }), 500], [p({ t: -35, L: [125, 35], R: [125, 35], A: [110, 110], B: [110, 110] }), 500]], tips: ["Sit tall and lean back slightly.", "Rotate your shoulders side to side.", "Follow your hands with your eyes."] },
  plank: { frames: [[p({ t: 85, L: [-85, -85], R: [-85, -85], A: [0, 90], B: [0, 90] }), 1400], [p({ t: 84, L: [-84, -84], R: [-84, -84], A: [0, 90], B: [0, 90] }), 1400]], tips: ["Elbows under your shoulders.", "Squeeze your glutes, ribs down.", "Breathe slow. Hold the line."] },
  deadbug: { frames: [[p({ t: -90, L: [180, 90], R: [180, 90], A: [180, 180], B: [180, 180] }), 600], [p({ t: -90, L: [93, 93], R: [180, 90], A: [180, 180], B: [-92, -92] }), 900], [p({ t: -90, L: [180, 90], R: [180, 90], A: [180, 180], B: [180, 180] }), 600], [p({ t: -90, L: [180, 90], R: [93, 93], A: [-92, -92], B: [180, 180] }), 900]], tips: ["Lie on your back, arms up, knees over hips.", "Reach one arm back and the opposite leg long.", "Keep your low back flat to the floor."] },
  kneeraise: { prop: "bar", frames: [[p({ t: 0, L: [5, -5], R: [5, -5], A: [180, 180], B: [180, 180], hang: true }), 700], [p({ t: -10, L: [105, 10], R: [105, 10], A: [180, 180], B: [180, 180], hang: true }), 800], [p({ t: -10, L: [105, 10], R: [105, 10], A: [180, 180], B: [180, 180], hang: true }), 250]], tips: ["Hang still, shoulders engaged.", "Curl your knees up past your hips.", "Lower slowly, no swinging."] },
  balance: { frames: [[p({ t: 5, R: [30, -60], A: [10, 10], B: [10, 10] }), 900], [p({ t: 40, L: [15, -10], R: [-20, -40], A: [110, 110], B: [110, 110] }), 1100], [p({ t: 40, L: [15, -10], R: [-20, -40], A: [110, 110], B: [110, 110] }), 400]], tips: ["Stand on one leg, eyes on a fixed spot.", "Reach forward slowly, stay balanced.", "This is your board control."] },
  calf: { frames: [[p({ t: 0 }), 600], [p({ t: 0, f: 40 }), 500], [p({ t: 0, f: 40 }), 400]], tips: ["Stand tall on the balls of your feet.", "Rise all the way up and pause.", "Lower slowly to a full stretch."] },
  paddle: { frames: [[p({ t: 82, L: [-95, -95], R: [-95, -95], A: [110, 110], B: [-80, -80] }), 600], [p({ t: 82, L: [-95, -95], R: [-95, -95], A: [-80, -80], B: [110, 110] }), 600]], tips: ["Lie face down, chest slightly lifted.", "Reach long, then pull right through to your hip.", "Keep your chin up like you're paddling."] },
  popup: { frames: [[p({ ...lying, t: 82, A: [-35, 5], B: [-35, 5] }), 700], [p({ t: 70, L: [-70, -70], R: [-70, -70], A: [-5, 0], B: [-5, 0] }), 200], [stance, 300], [stance, 800]], tips: ["Hands by your ribs, chest up.", "Push and snap your feet under you in one move.", "Land low, eyes forward, no knees."] },
  ankle: { frames: [[p({ t: 5, L: [20, -15], R: [-30, -30], A: [60, 90], B: [60, 90] }), 700], [p({ t: 8, L: [55, -40], R: [-25, -40], A: [70, 100], B: [70, 100] }), 800], [p({ t: 8, L: [55, -40], R: [-25, -40], A: [70, 100], B: [70, 100] }), 300]], tips: ["Front foot a hand's width from the wall.", "Drive your knee forward over your toes.", "Keep the heel flat on the floor."] },
  hip9090: { frames: [[p({ t: 0, L: [90, 0], R: [80, -20], A: [60, 60], B: [60, 60] }), 900], [p({ t: 0, L: [80, -20], R: [90, 0], A: [60, 60], B: [60, 60] }), 900]], tips: ["Sit tall with both knees bent.", "Rotate both knees to one side, then the other.", "Move slowly, open the hips."] },
  tspine: { frames: [[p({ t: 90, L: [0, -90], R: [0, -90], A: [0, 0], B: [10, 0] }), 700], [p({ t: 90, L: [0, -90], R: [0, -90], A: [0, 0], B: [175, 175] }), 800], [p({ t: 90, L: [0, -90], R: [0, -90], A: [0, 0], B: [175, 175] }), 300]], tips: ["On hands and knees.", "Rotate and reach one arm to the sky.", "Follow your hand with your eyes."] },
  rower: { prop: "seat", frames: [[p({ t: 25, L: [150, 15], R: [150, 15], A: [95, 95], B: [95, 95] }), 600], [p({ t: -20, L: [92, 90], R: [92, 90], A: [-40, 80], B: [-40, 80] }), 700]], tips: ["Legs, then body, then arms.", "Drive with the legs first.", "30 seconds hard, 30 easy."] },
  bike: { prop: "seat", frames: [[p({ t: 25, L: [110, 10], R: [60, -20], A: [100, 100], B: [100, 100] }), 300], [p({ t: 25, L: [60, -20], R: [110, 10], A: [100, 100], B: [100, 100] }), 300]], tips: ["All out for the work bit.", "Spin easy in the rest.", "Breathe through your nose when you rest."] },
  sled: { frames: [[p({ t: 60, L: [40, -20], R: [-30, -50], A: [100, 100], B: [100, 100] }), 400], [p({ t: 60, L: [-30, -50], R: [40, -20], A: [100, 100], B: [100, 100] }), 400]], tips: ["Low angle, arms locked.", "Short powerful steps.", "Drive through the balls of the feet."] },
  jog: { frames: [[jogA, 350], [jogB, 350]], tips: ["Easy pace, you can still talk.", "Relaxed shoulders, light feet.", "This builds your engine."] },
  walk: { frames: [[walkA, 500], [walkB, 500]], tips: ["Walk the line without looking down.", "Cross your feet like on a longboard.", "Smooth and quiet steps."] },
  complex: { prop: "dbhang", frames: [[p({ t: 2 }), 400], [p({ t: 70, L: [12, -8], R: [12, -8] }), 600], [p({ t: 70, L: [12, -8], R: [12, -8], A: [-70, 0], B: [-70, 0] }), 400], [p({ t: 5, A: [20, 160], B: [20, 160] }), 500], [p({ t: 0, A: [175, 175], B: [175, 175] }), 500], [squatLow([20, 160]), 600]], tips: ["Deadlift, row, clean, press, squat.", "Don't put the weights down.", "Smooth and steady."] }
};

// Which demo each exercise uses
const BY_ID = {
  goblet: "goblet", backsq: "backsq", squat: "backsq", bwsquat: "squat", bandsq: "squat", jumpsq: "jump", broad: "jump", bounds: "jump", skater: "jump", boxjump: "boxjump",
  splitsq: "lunge", lunge: "lunge", rdl: "hinge", trapdl: "trapdl", sldl: "sldl", kbswing: "swing", pushup: "pushup", expush: "expush", dbpress: "press", incline: "press", bandpress: "bandpress",
  pullup: "pullup", pullup2: "pullup", latpd: "pullup", dbrow: "row", row: "row", bandrow: "bandrow", invrow: "bandrow", facepull: "facepull", lateral: "raise", popup: "popup", popupburpee: "popup",
  burpee: "burpee", circuit: "burpee", climber: "climber", medslam: "slam", slam: "slam", rotthrow: "rotate", chop: "rotate", russian: "russian", tspine: "tspine", hipopen: "hip9090",
  plank: "plank", copen: "plank", deadbug: "deadbug", kneeraise: "kneeraise", slbalance: "balance", slbalanceec: "balance", calf: "calf", paddlepull: "paddle", swimmer: "paddle", ankle: "ankle", crossstep: "walk",
  rowerg: "rower", bikeint: "bike", sled: "sled", zone2: "jog", dbcomplex: "complex"
};
export const demoFor = (id, live) => BY_ID[id] || ({ squat: "squat", hinge: "hinge", pushup: "pushup", popup: "popup" })[live] || null;

// ---------- Drawing ----------
const rad = (d) => (d * Math.PI) / 180;
const dirLimb = (a) => [Math.sin(rad(a)), Math.cos(rad(a))];
function lerpPose(a, b, k) {
  const m = (x, y) => x + (y - x) * k, arr = (x, y) => [m(x[0], y[0]), m(x[1], y[1])];
  return { t: m(a.t, b.t), L: arr(a.L, b.L), R: arr(a.R, b.R), A: arr(a.A, b.A), B: arr(a.B, b.B), air: m(a.air || 0, b.air || 0), f: m(a.f || 0, b.f || 0), dx: m(a.dx || 0, b.dx || 0), hang: a.hang || b.hang };
}
function joints(ps) {
  const hip = [0, 0];
  const td = [Math.sin(rad(ps.t)), -Math.cos(rad(ps.t))];
  const sh = [hip[0] + td[0] * SEG.torso, hip[1] + td[1] * SEG.torso];
  const neck = [sh[0] + td[0] * SEG.neck, sh[1] + td[1] * SEG.neck];
  const head = [neck[0] + td[0] * SEG.head, neck[1] + td[1] * SEG.head];
  const leg = ([th, sn]) => {
    const kd = dirLimb(th), kn = [hip[0] + kd[0] * SEG.thigh, hip[1] + kd[1] * SEG.thigh];
    const sd = dirLimb(sn), an = [kn[0] + sd[0] * SEG.shin, kn[1] + sd[1] * SEG.shin];
    const fd = dirLimb(sn + 90 - (ps.f || 0) * Math.cos(rad(sn))), heel = [an[0] - fd[0] * SEG.foot * 0.25, an[1] - fd[1] * SEG.foot * 0.25], toe = [an[0] + fd[0] * SEG.foot, an[1] + fd[1] * SEG.foot];
    return { kn, an, heel, toe };
  };
  const arm = ([up, fo]) => {
    const ed = dirLimb(up), el = [sh[0] + ed[0] * SEG.upper, sh[1] + ed[1] * SEG.upper];
    const wd = dirLimb(fo), wr = [el[0] + wd[0] * SEG.fore, el[1] + wd[1] * SEG.fore];
    return { el, wr };
  };
  return { hip, sh, neck, head, L: leg(ps.L), R: leg(ps.R), A: arm(ps.A), B: arm(ps.B) };
}
export function poseAt(demo, ms) {
  const fr = demo.frames, total = fr.reduce((s, f) => s + f[1], 0);
  let t = ms % total, i = 0;
  while (t > fr[i][1]) { t -= fr[i][1]; i++; }
  const a = fr[i][0], b = fr[(i + 1) % fr.length][0], k = t / fr[i][1];
  const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; // ease in-out
  return { pose: lerpPose(a, b, e), cycle: Math.floor(ms / total), total };
}

export function drawDemo(ctx, w, h, demo, ms, opts = {}) {
  const { pose } = poseAt(demo, ms), J = joints(pose);
  const S = Math.min(w, h) * 0.74, floorY = h * 0.88, barY = h * 0.1;
  // ground the figure: lowest point sits on the floor (or hands on the bar)
  const pts = [J.hip, J.sh, J.head, J.L.kn, J.L.an, J.L.toe, J.L.heel, J.R.kn, J.R.an, J.R.toe, J.R.heel, J.A.el, J.A.wr, J.B.el, J.B.wr];
  let oy;
  if (pose.hang) oy = barY + 6 - Math.min(J.A.wr[1], J.B.wr[1]) * S;
  else oy = floorY - Math.max(...pts.map((q) => q[1])) * S - (demo.prop === "bench" ? 0 : 0) - (pose.air || 0) * S;
  if (demo._cx == null) { // centre each demo once, from all its frames, so the figure doesn't slide
    const xs = demo.frames.flatMap(([fp]) => { const j = joints(lerpPose(fp, fp, 0)); return [j.hip, j.sh, j.head, j.L.toe, j.R.toe, j.L.heel, j.R.heel, j.A.wr, j.B.wr].map((q) => q[0]); });
    demo._cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  }
  const ox = w / 2 - demo._cx * S + (pose.dx || 0) * S - (demo.prop === "box" ? S * 0.14 : 0);
  const X = (q) => [ox + q[0] * S, oy + q[1] * S];
  const c = opts.colors || { near: "#e8e2d4", far: "rgba(232,226,212,.38)", accent: "#ff6a3d", floor: "rgba(255,255,255,.14)" };

  ctx.clearRect(0, 0, w, h);
  // floor
  ctx.strokeStyle = c.floor; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(w * 0.06, floorY); ctx.lineTo(w * 0.94, floorY); ctx.stroke();
  const g = ctx.createRadialGradient(ox, floorY, 2, ox, floorY, S * 0.35); g.addColorStop(0, "rgba(0,0,0,.45)"); g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g; ctx.fillRect(ox - S * 0.4, floorY - 8, S * 0.8, 16);
  // fixed props
  ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.strokeStyle = "rgba(255,255,255,.35)";
  if (demo.prop === "bar") { ctx.lineWidth = 6; ctx.strokeStyle = "#8a96a3"; ctx.beginPath(); ctx.moveTo(w * 0.15, barY); ctx.lineTo(w * 0.85, barY); ctx.stroke(); }
  if (demo.prop === "box") { const bx = ox + S * 0.18, bw = S * 0.32, bh = S * 0.24; ctx.fillRect(bx, floorY - bh, bw, bh); ctx.lineWidth = 2; ctx.strokeRect(bx, floorY - bh, bw, bh); }
  if (demo.prop === "bench" || demo.prop === "seat") { const hp = X(J.hip), sp = X(J.sh), y = Math.max(hp[1], sp[1]) + S * 0.03; const x0 = Math.min(hp[0], sp[0]) - S * 0.06, x1 = demo.prop === "seat" ? hp[0] + S * 0.06 : Math.max(hp[0], sp[0]) + S * 0.05; ctx.fillRect(x0, y, x1 - x0, S * 0.035); ctx.fillRect((x0 + x1) / 2 - 4, y, 8, floorY - y); }

  const limb = (a, b, col, wd) => { ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(...X(a)); ctx.lineTo(...X(b)); ctx.stroke(); };
  const LW = S * 0.055;
  // far side first
  limb(J.hip, J.R.kn, c.far, LW); limb(J.R.kn, J.R.an, c.far, LW * 0.85); limb(J.R.heel, J.R.toe, c.far, LW * 0.6);
  limb(J.sh, J.B.el, c.far, LW * 0.8); limb(J.B.el, J.B.wr, c.far, LW * 0.7);
  // torso
  limb(J.hip, J.sh, c.near, LW * 1.55); limb(J.sh, J.neck, c.near, LW * 0.7);
  // near side
  limb(J.hip, J.L.kn, c.near, LW * 1.05); limb(J.L.kn, J.L.an, c.near, LW * 0.9); limb(J.L.heel, J.L.toe, c.near, LW * 0.65);
  limb(J.sh, J.A.el, c.near, LW * 0.85); limb(J.A.el, J.A.wr, c.near, LW * 0.75);
  // hand props
  const wr = X(J.A.wr), wr2 = X(J.B.wr), mid = [(wr[0] + wr2[0]) / 2, (wr[1] + wr2[1]) / 2];
  ctx.fillStyle = c.accent;
  if (demo.prop === "db" || demo.prop === "dbhang") { for (const q of [wr2, wr]) { ctx.globalAlpha = q === wr ? 1 : 0.45; ctx.fillRect(q[0] - S * 0.045, q[1] - S * 0.018, S * 0.09, S * 0.036); } ctx.globalAlpha = 1; }
  if (demo.prop === "kb") { ctx.beginPath(); ctx.arc(mid[0], mid[1] + S * 0.05, S * 0.045, 0, 7); ctx.fill(); }
  if (demo.prop === "ball") { ctx.beginPath(); ctx.arc(mid[0], mid[1] + (pose.A[0] < 90 ? S * 0.02 : -S * 0.04), S * 0.06, 0, 7); ctx.fill(); }
  if (demo.prop === "barback") { const s = X(J.sh); ctx.fillRect(s[0] - S * 0.22, s[1] - S * 0.012, S * 0.44, S * 0.024); ctx.beginPath(); ctx.arc(s[0], s[1], S * 0.07, 0, 7); ctx.globalAlpha = 0.6; ctx.fill(); ctx.globalAlpha = 1; }
  // head with mentor face
  const hd = X(J.head), r = S * 0.085;
  ctx.save(); ctx.beginPath(); ctx.arc(hd[0], hd[1], r, 0, 7); ctx.closePath();
  if (opts.face && opts.face.complete && opts.face.naturalWidth) { ctx.clip(); const iw = opts.face.naturalWidth, ih = opts.face.naturalHeight, sc = (2 * r) / Math.min(iw, ih); ctx.drawImage(opts.face, hd[0] - (iw * sc) / 2, hd[1] - (ih * sc) / 2.6, iw * sc, ih * sc); }
  else { ctx.fillStyle = c.near; ctx.fill(); }
  ctx.restore();
  ctx.strokeStyle = c.accent; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(hd[0], hd[1], r, 0, 7); ctx.stroke();
}
