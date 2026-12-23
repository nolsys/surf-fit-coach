// Coach characters: all original. Each has a look, a voice style and its own way of saying every cue.
// Line keys: intro, go, praise[], nearly, setDone, summaryClean, summaryIssue, faults{key: line}.
// {n} = rep number, {reps} = reps, {score} = clean %, {issue} = main issue, {cause} = its cause.

export const LOOK_OPTIONS = {
  hair: ["Long", "Bun", "Short", "Curly", "Buzz"],
  hairColour: ["#f2d27a", "#c8873a", "#6b3f1f", "#1d1a18", "#d9d9d9", "#e86b7a"],
  skin: ["#f5d7c0", "#e8b896", "#c68a5e", "#8d5a3b", "#5b3826"],
  build: ["Slim", "Athletic", "Strong"],
  suit: ["#0057e6", "#ff5a36", "#0c1b2a", "#13a37a", "#f2c230", "#9b59d0"]
};

export const COACHES = [
  {
    id: "tia", name: "Tia", tag: "Surfer", custom: true, photos: ["img/coach-tia-1.jpg", "img/coach-tia-3.jpg", "img/coach-tia-4.jpg", "img/coach-tia-5.jpg", "img/coach-tia-2.jpg"], photoPos: ["center", "center", "center", "center", "50% 4%"],
    desc: "Stoked, sharp-eyed and straight up. Charges the outer reefs and tells it like it is.",
    voice: { pitch: 1.15, rate: 1.0, gender: "f" },
    look: { hair: "Long", hairColour: "#f2d27a", skin: "#e8b896", build: "Athletic", suit: "#0057e6" },
    lines: {
      intro: "Hey, I'm Tia. Let's get you surfing stronger. Set the phone up side on and I'll watch every rep.",
      hi: "Hey, I'm Tia. Let's get you surfing stronger.",
      go: "Alright, let's go!",
      praise: ["Yew, nice one", "So clean", "Love that", "That's the one", "Sweet as"],
      nearly: "Nearly.",
      setDone: "Set {n} done. Breathe and reset.",
      summaryClean: "Wow, {reps} reps and every one was clean. Proper stoked for you.",
      summaryIssue: "Nice work, {reps} reps, {score} percent clean. Let's tidy up one thing: {issue}. {cause}",
      faults: { shallow: "Sit a bit deeper", lean: "Chest up, eyes forward", heels: "Keep those heels down", knees: "Push your knees out", slow: "Drive up faster", sag: "Squeeze your glutes", pike: "Drop those hips", halfRep: "All the way down", slowPop: "Snap it up quicker", narrow: "Wider feet, like on the board", stiff: "Soft knees, stay low", hunch: "Eyes up, chest up" }
    }
  },
  {
    id: "kai", photos: ["img/coach-kai-2.jpg", "img/coach-kai-1.jpg", "img/coach-kai-3.jpg", "img/coach-kai-4.jpg"], name: "Kai", tag: "Surfer", custom: true,
    desc: "Laid-back charger who keeps it simple. Pick his hair, skin, build and wetsuit.",
    voice: { pitch: 0.95, rate: 0.98, gender: "m" },
    look: { hair: "Short", hairColour: "#6b3f1f", skin: "#c68a5e", build: "Athletic", suit: "#0c1b2a" },
    lines: {
      intro: "Kia ora, I'm Kai. Prop the phone up side on and let's get to work.",
      hi: "Kia ora, I'm Kai. Let's get to work.",
      go: "Righto, go.",
      praise: ["Choice", "Mean rep", "Yeah, that's it", "Solid", "Nailed it"],
      nearly: "Close.",
      setDone: "Set {n} done. Take a breather.",
      summaryClean: "{reps} reps, all clean. Mean as, bro.",
      summaryIssue: "Good set, {reps} reps, {score} percent clean. One thing to sort: {issue}. {cause}",
      faults: { shallow: "Get lower", lean: "Chest up, bro", heels: "Heels down", knees: "Knees out", slow: "Explode up", sag: "Hips up, tight core", pike: "Hips down", halfRep: "Full depth", slowPop: "Faster pop-up", narrow: "Wider stance", stiff: "Bend the knees", hunch: "Look up the line" }
    }
  },
  {
    id: "dave", photos: ["img/coach-dave-1.jpg"], name: "Old Mate Dave", tag: "Kiwi longboarder",
    desc: "Fifty years in the water and nothing rattles him. Chilled, dry and full of wisdom.",
    voice: { pitch: 0.85, rate: 0.9, gender: "m" },
    lines: {
      intro: "Gidday, Dave here. Been surfing since before your dad. Stand side on and let's have a look at ya.",
      hi: "Gidday, Dave here. Been surfing since before your dad.",
      go: "Away ya go.",
      praise: ["Sweet as", "Good as gold", "Tidy", "Now we're cooking", "She'll be right"],
      nearly: "Not bad, but.",
      setDone: "Set {n}. Have a breather, mate.",
      summaryClean: "{reps} reps, not a bad one in the lot. You'll do.",
      summaryIssue: "Not bad, {reps} reps, {score} percent clean. Here's the thing: {issue}. {cause}",
      faults: { shallow: "Bit lower, mate", lean: "Chest up, like you're trimming", heels: "Plant those heels", knees: "Knees out a touch", slow: "Get up quicker", sag: "Don't let the hips sag", pike: "Hips down, mate", halfRep: "All the way, no half measures", slowPop: "Quicker up, or you'll miss it", narrow: "Wider feet", stiff: "Bend the knees, you're not a plank", hunch: "Head up, look where you're going" }
    }
  },
  {
    id: "aroha", photos: ["img/coach-aroha-1.jpg"], name: "Aroha", tag: "Calm breath coach",
    desc: "Soft-spoken and grounded. Brilliant for breathwork, mobility and the visualisations.",
    voice: { pitch: 1.05, rate: 0.85, gender: "f" },
    lines: {
      intro: "Kia ora, I'm Aroha. Take a slow breath in, and out. When you're ready, stand side on.",
      hi: "Kia ora, I'm Aroha. Take a slow breath in, and out.",
      go: "In your own time. Begin.",
      praise: ["Beautiful", "Lovely and smooth", "That's it", "Well done", "Nicely controlled"],
      nearly: "Gently now.",
      setDone: "Set {n} complete. Long breath out.",
      summaryClean: "{reps} reps, every one controlled. Beautiful work.",
      summaryIssue: "Well done. {reps} reps, {score} percent clean. Let's bring some awareness to {issue}. {cause}",
      faults: { shallow: "Sink a little lower", lean: "Lift through the chest", heels: "Feel your heels on the floor", knees: "Let the knees open out", slow: "Rise with more intent", sag: "Gently lift the hips", pike: "Lower the hips", halfRep: "Take it all the way down", slowPop: "Light and quick to your feet", narrow: "Widen your stance", stiff: "Soften the knees", hunch: "Lift your gaze" }
    }
  },
  {
    id: "nutz", photos: ["img/coach-nutz-1.jpg"], name: "Nutz", tag: "Hyped squirrel",
    desc: "Way too much energy. Loses his mind over every clean rep.",
    voice: { pitch: 1.6, rate: 1.15, gender: "m" },
    lines: {
      intro: "Oh my gosh oh my gosh, it's training time! I'm Nutz! Side on, side on, let's GO!",
      hi: "Oh my gosh oh my gosh, it's training time! I'm Nutz! Let's GO!",
      go: "GO GO GO!",
      praise: ["YESSS", "Oh that was NUTS", "Legend", "Again again!", "Hoo hoo, nice!"],
      nearly: "Ooh, so close!",
      setDone: "Set {n}! Quick, quick, rest!",
      summaryClean: "{reps} reps and ALL clean! I'm gonna bury an acorn in your honour!",
      summaryIssue: "WOO, {reps} reps, {score} percent clean! Quick tip: {issue}. {cause}",
      faults: { shallow: "Lower lower lower!", lean: "Chest up chest up!", heels: "Heels down, buddy!", knees: "Knees out!", slow: "Faster up, zoom!", sag: "Hips up!", pike: "Hips down!", halfRep: "Allll the way down!", slowPop: "Pop pop pop, faster!", narrow: "Wiiider feet!", stiff: "Bendy knees!", hunch: "Look up, look up!" }
    }
  },
  {
    id: "sarge", photos: ["img/coach-sarge-1.jpg"], name: "Sarge", tag: "Seal drill sergeant",
    desc: "Barks orders, takes no excuses, secretly proud of you.",
    voice: { pitch: 0.75, rate: 1.05, gender: "m" },
    lines: {
      intro: "Listen up! I'm Sarge. You will stand side on, and you will not slack off. Understood?",
      hi: "Listen up! I'm Sarge. You will not slack off. Understood?",
      go: "Move it!",
      praise: ["Acceptable", "Outstanding", "That'll do", "Hoo-rah", "Good. Again."],
      nearly: "Sloppy!",
      setDone: "Set {n} done. Recover. Fast.",
      summaryClean: "{reps} reps, all clean. Don't let it go to your head.",
      summaryIssue: "{reps} reps, {score} percent clean. Fix this, recruit: {issue}. {cause}",
      faults: { shallow: "Lower! Lower!", lean: "Chest up, soldier!", heels: "Heels down!", knees: "Knees out!", slow: "Drive! Drive!", sag: "Hips up, recruit!", pike: "Get those hips down!", halfRep: "Full reps only!", slowPop: "Faster! The wave won't wait!", narrow: "Wider stance!", stiff: "Bend those knees!", hunch: "Eyes up!" }
    }
  },
  {
    id: "unit7", photos: ["img/coach-unit7-1.jpg"], name: "Unit 7", tag: "Robot coach",
    desc: "Deep-voiced training robot. Precise, calm and slightly ominous.",
    voice: { pitch: 0.5, rate: 0.88, gender: "m" },
    lines: {
      intro: "Unit 7 online. Position yourself side on. Scanning human.",
      hi: "Unit 7 online. Ready to train, human.",
      go: "Commence.",
      praise: ["Optimal", "Rep accepted", "Form within tolerance", "Efficient", "Impressive, human"],
      nearly: "Error.",
      setDone: "Set {n} logged. Initiate recovery.",
      summaryClean: "{reps} repetitions. Zero errors. You are becoming powerful.",
      summaryIssue: "{reps} repetitions, {score} percent clean. Primary fault detected: {issue}. {cause}",
      faults: { shallow: "Insufficient depth", lean: "Raise chest", heels: "Heel contact lost", knees: "Knees inward. Correct", slow: "Increase velocity", sag: "Hip sag detected", pike: "Lower hips", halfRep: "Incomplete range", slowPop: "Pop-up too slow", narrow: "Widen stance", stiff: "Bend knees", hunch: "Raise gaze" }
    }
  }
];

// Training without a mentor: plain cues, no character. Not in COACHES, so it isn't a mentor in the picker grid.
export const SOLO = {
  id: "solo", name: "Wayfinder", tag: "No mentor", solo: true,
  desc: "Just the plan, the timer and plain form cues. No mentor character.",
  voice: { pitch: 1, rate: 1, gender: "f" },
  look: {},
  lines: {
    intro: "Set the phone up side on and step back. I'll count your reps and call your form.",
      hi: "Let's train.",
    go: "Go.",
    praise: ["Good rep", "Clean", "Good", "Nice"],
    nearly: "Nearly.",
    setDone: "Set {n} done. Rest and reset.",
    summaryClean: "{reps} reps, all clean.",
    summaryIssue: "{reps} reps, {score} percent clean. Main thing to fix: {issue}. {cause}",
    faults: { shallow: "Sit deeper", lean: "Chest up", heels: "Heels down", knees: "Knees out", slow: "Drive up faster", sag: "Squeeze your glutes", pike: "Hips down", halfRep: "Full range", slowPop: "Faster pop-up", narrow: "Wider feet", stiff: "Soft knees", hunch: "Eyes up, chest up" }
  }
};
export const coachById = id => id === "solo" ? SOLO : COACHES.find(c => c.id === id) || COACHES[0];
const pick = a => a[Math.floor(Math.random() * a.length)];
export function line(c, key, vars = {}, faultKey) {
  let t = key === "praise" ? pick(c.lines.praise) : key === "fault" ? (c.lines.faults[faultKey] || "") : (c.lines[key] || "");
  return t.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
}

// Avatars: moody duotone portrait tiles, faceless silhouettes with rim light (no cartoon faces).
const TINT = { tia: "#0f3b4a", kai: "#1b2f4a", dave: "#3a2c18", aroha: "#163a2e", nutz: "#3a2312", sarge: "#22303a", unit7: "#33161a" };
export function avatar(c, look) {
  if (c.solo) return `<svg viewBox="0 0 120 120" width="100%" height="100%" role="img" aria-label="No mentor"><rect width="120" height="120" fill="#0c1b2a"/><path d="M14 72 Q34 50 54 72 T94 72 T114 66" fill="none" stroke="#ff5a36" stroke-width="7" stroke-linecap="round"/><path d="M14 90 Q34 70 54 90 T94 90 T114 84" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/></svg>`;
  const L = { ...(c.look || {}), ...(look || {}) };
  if (c.photos && c.photos.length) { const p = c.photos[Math.min(+(L.photo || 0), c.photos.length - 1)]; const i = Math.min(+(L.photo || 0), c.photos.length - 1), pos = (c.photoPos || [])[i] || "center"; return `<img src="${p}" alt="${c.name}" style="width:100%;height:100%;object-fit:cover;object-position:${pos};display:block">`; }
  const id = "g" + c.id + Math.random().toString(36).slice(2, 7);
  const tint = TINT[c.id] || "#1b2f4a";
  const bg = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${tint}"/><stop offset="1" stop-color="#0a0f13"/></linearGradient><linearGradient id="${id}s" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient></defs><rect width="120" height="120" fill="url(#${id})"/><g fill="none" stroke="#fff" stroke-opacity=".07" stroke-width="1.2"><path d="M0 92 Q30 84 60 92 T120 90"/><path d="M0 100 Q30 92 60 100 T120 98"/><path d="M0 108 Q30 100 60 108 T120 106"/></g>`;
  const wrap = inner => `<svg viewBox="0 0 120 120" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${c.name}">${bg}${inner}</svg>`;
  const person = (skin, suit, w, hairBack, hairTop, extra = "") => `${hairBack}<path d="M${60 - w} 124 Q${60 - w} 90 60 87 Q${60 + w} 90 ${60 + w} 124Z" fill="${suit}"/><path d="M${60 - w} 124 Q${60 - w} 90 60 87 L60 124Z" fill="#fff" fill-opacity=".06"/><rect x="53.5" y="68" width="13" height="22" rx="6" fill="${skin}"/><ellipse cx="60" cy="52" rx="17" ry="20.5" fill="${skin}"/><path d="M60 31.5 A17 20.5 0 0 1 60 72.5 Z" fill="url(#${id}s)"/>${hairTop}${extra}<path d="M43.5 48 Q44 36 52 33" stroke="#fff" stroke-opacity=".28" stroke-width="1.4" fill="none"/>`;
  if (c.custom || c.id === "dave" || c.id === "aroha") {
    const P = c.custom ? L : c.id === "dave" ? { hair: "Short", hairColour: "#cfcac0", skin: "#c99a74", build: "Strong", suit: "#3b3227" } : { hair: "Long", hairColour: "#15110f", skin: "#9c6a48", build: "Slim", suit: "#1f4a3b" };
    const w = { Slim: 30, Athletic: 35, Strong: 41 }[P.build] || 35, hc = P.hairColour;
    const back = { Long: `<path d="M41 46 Q37 96 48 102 L72 102 Q83 96 79 46Z" fill="${hc}"/>`, Curly: `<g fill="${hc}"><circle cx="42" cy="50" r="11"/><circle cx="78" cy="50" r="11"/><circle cx="45" cy="68" r="9"/><circle cx="75" cy="68" r="9"/></g>`, Bun: `<circle cx="60" cy="27" r="9" fill="${hc}"/>` }[P.hair] || "";
    const top = { Long: `<path d="M42.5 50 Q42 30 60 30 Q78 30 77.5 50 Q72 38 60 39 Q50 38 42.5 50Z" fill="${hc}"/>`, Bun: `<path d="M43 47 Q43 31 60 31 Q77 31 77 47 Q70 37 60 38 Q50 37 43 47Z" fill="${hc}"/>`, Short: `<path d="M43 46 Q43 30 60 30 Q78 30 77 44 Q71 37 62 38 Q52 34 43 46Z" fill="${hc}"/>`, Curly: `<g fill="${hc}"><circle cx="47" cy="36" r="8.5"/><circle cx="58" cy="31.5" r="9.5"/><circle cx="70" cy="35" r="8.5"/><circle cx="77" cy="44" r="7"/><circle cx="43" cy="45" r="7"/></g>`, Buzz: `<path d="M44 44 Q44 31 60 31 Q76 31 76 44 Q69 38 60 38 Q51 38 44 44Z" fill="${hc}" opacity=".9"/>` }[P.hair] || "";
    let extra = "";
    if (c.id === "dave") extra = `<path d="M44 56 Q44 80 60 80 Q76 80 76 56 Q70 66 60 66 Q50 66 44 56Z" fill="#cfcac0"/><path d="M36 41 L84 41 L78 34 Q60 24 42 34Z" fill="#6b5a3e"/>`;
    return wrap(person(P.skin, P.suit, w, back, top, extra));
  }
  if (c.id === "nutz") return wrap(`<path d="M74 104 Q110 92 100 54 Q92 26 72 40 Q90 54 82 82Z" fill="#c9772f"/><path d="M74 104 Q110 92 100 54" stroke="#fff" stroke-opacity=".25" stroke-width="1.4" fill="none"/><path d="M34 106 Q30 80 44 70 Q36 58 42 46 L38 34 L50 42 Q60 40 66 50 Q74 62 66 76 Q74 92 64 106Z" fill="#b8692a"/><circle cx="55" cy="52" r="2.2" fill="#0a0f13"/>`);
  if (c.id === "sarge") return wrap(`<path d="M16 110 Q24 70 58 62 Q76 58 86 46 Q96 36 104 46 Q108 54 100 60 Q92 66 94 80 Q98 100 86 110Z" fill="#6f7f8b"/><path d="M86 46 Q96 36 104 46" stroke="#fff" stroke-opacity=".3" stroke-width="1.4" fill="none"/><path d="M80 44 L106 40 L104 34 Q92 28 82 36Z" fill="#3c5a2e"/><circle cx="96" cy="49" r="2" fill="#0a0f13"/>`);
  if (c.id === "unit7") return wrap(`<path d="M30 124 Q30 92 60 88 Q90 92 90 124Z" fill="#2c3540"/><rect x="38" y="28" width="44" height="48" rx="14" fill="#3a4652"/><rect x="38" y="28" width="22" height="48" rx="14" fill="#fff" fill-opacity=".05"/><rect x="43" y="44" width="34" height="11" rx="5.5" fill="#0a0f13"/><rect x="47" y="48" width="26" height="3" rx="1.5" fill="#ff6a3d"/><line x1="60" y1="28" x2="60" y2="18" stroke="#3a4652" stroke-width="3"/><circle cx="60" cy="16" r="3.5" fill="#ff6a3d"/>`);
  return wrap("");
}
