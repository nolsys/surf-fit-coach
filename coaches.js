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
    id: "tia", name: "Tia", tag: "Surfer girl", custom: true,
    desc: "Stoked, sharp-eyed and straight up. Pick her hair, skin, build and wetsuit.",
    voice: { pitch: 1.15, rate: 1.0, gender: "f" },
    look: { hair: "Long", hairColour: "#f2d27a", skin: "#e8b896", build: "Athletic", suit: "#0057e6" },
    lines: {
      intro: "Hey, I'm Tia. Let's get you surfing stronger. Set the phone up side on and I'll watch every rep.",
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
    id: "kai", name: "Kai", tag: "Surfer guy", custom: true,
    desc: "Laid-back charger who keeps it simple. Pick his hair, skin, build and wetsuit.",
    voice: { pitch: 0.95, rate: 0.98, gender: "m" },
    look: { hair: "Short", hairColour: "#6b3f1f", skin: "#c68a5e", build: "Athletic", suit: "#0c1b2a" },
    lines: {
      intro: "Kia ora, I'm Kai. Prop the phone up side on and let's get to work.",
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
    id: "dave", name: "Old Mate Dave", tag: "Kiwi longboarder",
    desc: "Fifty years in the water and nothing rattles him. Chilled, dry and full of wisdom.",
    voice: { pitch: 0.85, rate: 0.9, gender: "m" },
    lines: {
      intro: "Gidday, Dave here. Been surfing since before your dad. Stand side on and let's have a look at ya.",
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
    id: "aroha", name: "Aroha", tag: "Calm breath coach",
    desc: "Soft-spoken and grounded. Brilliant for breathwork, mobility and the visualisations.",
    voice: { pitch: 1.05, rate: 0.85, gender: "f" },
    lines: {
      intro: "Kia ora, I'm Aroha. Take a slow breath in, and out. When you're ready, stand side on.",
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
    id: "nutz", name: "Nutz", tag: "Hyped squirrel",
    desc: "Way too much energy. Loses his mind over every clean rep.",
    voice: { pitch: 1.6, rate: 1.15, gender: "m" },
    lines: {
      intro: "Oh my gosh oh my gosh, it's training time! I'm Nutz! Side on, side on, let's GO!",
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
    id: "sarge", name: "Sarge", tag: "Seal drill sergeant",
    desc: "Barks orders, takes no excuses, secretly proud of you.",
    voice: { pitch: 0.75, rate: 1.05, gender: "m" },
    lines: {
      intro: "Listen up! I'm Sarge. You will stand side on, and you will not slack off. Understood?",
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
    id: "unit7", name: "Unit 7", tag: "Robot coach",
    desc: "Deep-voiced training robot. Precise, calm and slightly ominous.",
    voice: { pitch: 0.5, rate: 0.88, gender: "m" },
    lines: {
      intro: "Unit 7 online. Position yourself side on. Scanning human.",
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

export const coachById = id => COACHES.find(c => c.id === id) || COACHES[0];
const pick = a => a[Math.floor(Math.random() * a.length)];
export function line(c, key, vars = {}, faultKey) {
  let t = key === "praise" ? pick(c.lines.praise) : key === "fault" ? (c.lines.faults[faultKey] || "") : (c.lines[key] || "");
  return t.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
}

// Simple flat avatars drawn as SVG strings.
export function avatar(c, look) {
  const L = { ...(c.look || {}), ...(look || {}) };
  const bg = `<circle cx="60" cy="60" r="58" fill="#e6efff"/>`;
  const wrap = inner => `<svg viewBox="0 0 120 120" width="100%" height="100%" role="img" aria-label="${c.name}">${bg}${inner}</svg>`;
  if (c.custom) {
    const w = { Slim: 30, Athletic: 36, Strong: 42 }[L.build] || 36;
    const hc = L.hairColour, sk = L.skin;
    const back = { Long: `<path d="M38 48 Q36 92 46 98 L74 98 Q84 92 82 48 Z" fill="${hc}"/>`, Curly: `<g fill="${hc}"><circle cx="40" cy="52" r="12"/><circle cx="80" cy="52" r="12"/><circle cx="44" cy="72" r="10"/><circle cx="76" cy="72" r="10"/></g>`, Bun: `<circle cx="60" cy="24" r="10" fill="${hc}"/>` }[L.hair] || "";
    const top = { Long: `<path d="M40 50 Q42 30 60 30 Q78 30 80 50 Q70 40 60 41 Q50 40 40 50Z" fill="${hc}"/>`, Bun: `<path d="M41 49 Q42 31 60 31 Q78 31 79 49 Q70 39 60 40 Q50 39 41 49Z" fill="${hc}"/>`, Short: `<path d="M41 48 Q42 30 60 30 Q80 30 79 46 Q72 38 62 40 Q52 36 41 48Z" fill="${hc}"/>`, Curly: `<g fill="${hc}"><circle cx="46" cy="36" r="9"/><circle cx="58" cy="31" r="10"/><circle cx="71" cy="35" r="9"/><circle cx="79" cy="45" r="8"/><circle cx="41" cy="46" r="8"/></g>`, Buzz: `<path d="M42 46 Q43 31 60 31 Q77 31 78 46 Q70 40 60 40 Q50 40 42 46Z" fill="${hc}" opacity=".85"/>` }[L.hair] || "";
    return wrap(`${back}<path d="M${60 - w} 118 Q${60 - w} 86 60 84 Q${60 + w} 86 ${60 + w} 118Z" fill="${L.suit}"/><rect x="54" y="70" width="12" height="16" rx="5" fill="${sk}"/><ellipse cx="60" cy="54" rx="19" ry="22" fill="${sk}"/>${top}<circle cx="53" cy="56" r="2.4" fill="#0c1b2a"/><circle cx="67" cy="56" r="2.4" fill="#0c1b2a"/><path d="M53 65 Q60 71 67 65" stroke="#0c1b2a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`);
  }
  if (c.id === "dave") return wrap(`<path d="M24 118 Q24 86 60 84 Q96 86 96 118Z" fill="#f2c230"/><path d="M24 104 L96 104" stroke="#ff5a36" stroke-width="4"/><ellipse cx="60" cy="54" rx="20" ry="23" fill="#e8b896"/><path d="M40 56 Q40 86 60 86 Q80 86 80 56 Q74 70 60 70 Q46 70 40 56Z" fill="#d9d9d9"/><path d="M38 42 Q60 22 82 42 Q60 36 38 42Z" fill="#d9d9d9"/><path d="M34 42 L86 42 L80 36 Q60 26 40 36Z" fill="#c8873a"/><circle cx="52" cy="53" r="2.4" fill="#0c1b2a"/><circle cx="68" cy="53" r="2.4" fill="#0c1b2a"/><path d="M53 64 Q60 68 67 64" stroke="#0c1b2a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`);
  if (c.id === "aroha") return wrap(`<path d="M28 118 Q28 86 60 84 Q92 86 92 118Z" fill="#13a37a"/><path d="M38 48 Q34 96 46 100 L74 100 Q86 96 82 48Z" fill="#1d1a18"/><rect x="54" y="70" width="12" height="16" rx="5" fill="#c68a5e"/><ellipse cx="60" cy="54" rx="19" ry="22" fill="#c68a5e"/><path d="M40 50 Q42 30 60 30 Q78 30 80 50 Q70 40 60 41 Q50 40 40 50Z" fill="#1d1a18"/><circle cx="78" cy="44" r="5" fill="#f2c230"/><path d="M50 56 Q53 58 56 56 M64 56 Q67 58 70 56" stroke="#0c1b2a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M54 65 Q60 69 66 65" stroke="#0c1b2a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`);
  if (c.id === "nutz") return wrap(`<path d="M80 110 Q112 96 100 58 Q92 34 76 46 Q92 60 84 86Z" fill="#c8873a"/><ellipse cx="56" cy="92" rx="24" ry="22" fill="#c8873a"/><ellipse cx="56" cy="96" rx="13" ry="14" fill="#f5d7c0"/><ellipse cx="56" cy="56" rx="22" ry="20" fill="#c8873a"/><path d="M38 42 L36 24 L48 36Z M74 42 L76 24 L64 36Z" fill="#c8873a"/><circle cx="48" cy="54" r="6" fill="#fff"/><circle cx="64" cy="54" r="6" fill="#fff"/><circle cx="49" cy="55" r="3.4" fill="#0c1b2a"/><circle cx="65" cy="55" r="3.4" fill="#0c1b2a"/><ellipse cx="56" cy="64" rx="4" ry="3" fill="#6b3f1f"/><path d="M50 69 Q56 76 62 69" stroke="#0c1b2a" stroke-width="2.4" fill="#fff"/>`);
  if (c.id === "sarge") return wrap(`<ellipse cx="60" cy="92" rx="34" ry="26" fill="#6b7a86"/><ellipse cx="60" cy="58" rx="26" ry="24" fill="#7d8c98"/><path d="M34 44 L86 44 L82 30 Q60 22 38 30Z" fill="#3c5a2e"/><rect x="34" y="42" width="52" height="6" rx="3" fill="#2a3f20"/><path d="M47 56 L55 59 M73 56 L65 59" stroke="#0c1b2a" stroke-width="3" stroke-linecap="round"/><circle cx="51" cy="62" r="2.6" fill="#0c1b2a"/><circle cx="69" cy="62" r="2.6" fill="#0c1b2a"/><ellipse cx="60" cy="70" rx="5" ry="3.5" fill="#0c1b2a"/><path d="M44 72 L32 70 M44 75 L32 77 M76 72 L88 70 M76 75 L88 77" stroke="#0c1b2a" stroke-width="1.6"/>`);
  if (c.id === "unit7") return wrap(`<rect x="30" y="86" width="60" height="32" rx="8" fill="#3d4a56"/><rect x="34" y="30" width="52" height="48" rx="12" fill="#5d6b78"/><rect x="40" y="44" width="40" height="16" rx="8" fill="#0c1b2a"/><rect x="45" y="49" width="30" height="6" rx="3" fill="#ff5a36"/><rect x="48" y="66" width="24" height="4" rx="2" fill="#0c1b2a"/><line x1="60" y1="30" x2="60" y2="18" stroke="#5d6b78" stroke-width="4"/><circle cx="60" cy="16" r="5" fill="#ff5a36"/><text x="60" y="108" text-anchor="middle" font-size="12" font-weight="700" fill="#e6efff" font-family="Barlow, sans-serif">U7</text>`);
  return wrap("");
}
