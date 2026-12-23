// Surf coaching data: Skills pathway (AS 3.4 rubric), Competition pathway (Barton Lynch), skate drills and NZ breaks by intensity.
// Source of the module text: Nolan's "Surf coach app" prototype. Sections tagged st are starter text to edit.
export const LV = { skills: ["Not yet", "Achieved", "Merit", "Excellence"], comp: ["New", "Practising", "Solid", "Game day"] };
export const SRC = { bl: "Barton Lynch", rb: "Your rubric", st: "Starter, edit me" };
const A = (a, m, e) => ({ a, m, e });
// seed: SKILLS indexes from the setup questions that must be "Every time" for Achieved, Merit, Excellence
// skate: a surfskate or skateboard drill; land: exercise ids from the gym library; live: live coach key
export const SK = [
  { id: "entry", p: 1, n: "Lineup and water knowledge", d: "Where you go in, how you get out, where you sit", seed: [[0], [0], [9]], land: ["swimsprint", "zone2"],
    rub: A(["Identifies the safe point of entry into the water"], ["Identifies the safe point of entry into the water"], ["Uses rips to get out the back quicker", "Good wave knowledge and positioning on the peak", "Turns the board out the back in a seated position"]),
    sec: [{ h: "Focus points", s: "bl", l: ["Where you paddle out and why", "Lineup positioning, considering others and the natural risks", "Where you move and why between sets"] },
      { h: "Drills", s: "st", l: ["Before paddling out, watch 5 sets from the beach and pick the rip and the peak", "Sit-and-spin: turn the board around seated, 10 each way"] }] },
  { id: "paddle", p: 1, n: "Paddling", d: "Body position, stroke and trim on the board", seed: [[0], [0], [3]], land: ["chinup", "pronepd", "bandburst", "superman"], live: "paddle",
    rub: A(["Correct positioning and posture lying on the board", "Correct paddling technique, finds the trim position"], ["Correct positioning and posture lying on the board", "Correct paddling technique, finds the trim position"], ["Correct positioning and posture lying on the board", "Correct paddling technique, finds the trim position"]),
    sec: [{ h: "Focus points", s: "bl", l: ["The stroke rate you use and why", "Pillar 1 is most of surfing: paddling is where great surfing starts"] },
      { h: "Drills", s: "bl", l: ["Waves as fast as you can: set a number (start at 10), paddle at max the whole time, catch anything"] },
      { h: "Land fitness", s: "st", l: ["3 × 12 prone Y-T-W raises", "3 × 30 s superman hold", "Swim 400 m freestyle", "More in the Paddle speed section"] }] },
  { id: "outback", p: 1, n: "Getting out the back", d: "Push-ups, eskimo rolls and duck dives", seed: [[0], [0], [3]], land: ["pushup", "expush", "burpee"],
    rub: A(["Push-up technique over whitewater", "Eskimo roll under large waves"], ["Push-up technique over whitewater", "Eskimo roll under large waves"], ["Push-up technique over whitewater", "Duck dives under large waves"]),
    sec: [{ h: "Drills", s: "st", l: ["20 duck dives or rolls on unbroken swell", "Count the set, time your paddle-out in the lull"] },
      { h: "Land fitness", s: "st", l: ["3 × 10 push-ups", "3 × 10 burpees"] }] },
  { id: "takeoff", p: 1, n: "Take-off", d: "From dropping straight down to a committed angled take-off on the peak", seed: [[1], [4], [9]], land: ["popup", "expush", "boxjump"],
    skate: "Surfskate: roll in off a gentle bank, set your rail and angle across it straight away. Five each way.",
    rub: A(["Takes off on an unbroken wave and drops straight down the face"], ["Takes off on the shoulder of an unbroken wave and angles down the face"], ["Committed take-off on the peak of an unbroken wave, angling down the face"]),
    sec: [{ h: "Drills", s: "st", l: ["Go left on 5 waves, right on 5", "Move one metre deeper on the peak each session"] }] },
  { id: "pop", p: 2, n: "Pop-up", d: "From the knee method to one smooth movement", seed: [[2], [5], [5]], land: ["popup", "popupburpee", "expush"], live: "popup",
    skate: "Pop-ups onto a surfskate on grass or carpet, landing in stance with your feet over the bolts. 3 × 8.",
    rub: A(["Jumps up using the knee method"], ["Jumps up without the knees in one smooth movement"], ["Jumps up without the knees in one smooth movement"]),
    sec: [{ h: "Focus points", s: "rb", l: ["Explosive push", "Correct foot placement", "Land in surf stance"] },
      { h: "Daily drill", s: "rb", l: ["3 sets of 10 quick pop-ups on the sand, smooth, no knees"] },
      { h: "Visualise it", s: "bl", l: ["Watch 5 good clips at normal speed 5 times, then slow motion 5 times", "Freeze frames to learn the body position", "Practise the positions on land until fluid"] }] },
  { id: "trim", p: 2, n: "Stance, trim and speed", d: "Weight and body position to go faster or slower", seed: [[1], [6], [11]], land: ["slbalance", "crossstep", "calf"],
    skate: "Pump a line of cones on flat ground without pushing. Speed comes from compressing and extending, not your foot.",
    rub: A(["Correct stance while riding unbroken waves"], ["Correct stance", "Good trim and weight distribution to accelerate and decelerate"], ["Correct stance", "Good trim and weight distribution", "Body and hand position use speed to maximum effect"]),
    sec: [{ h: "Drills", s: "st", l: ["Ride a whole wave without pumping, using only weight shift", "Front hand points down the line"] }] },
  { id: "bottom", p: 2, n: "Bottom turn", d: "The turn that sets up everything else", seed: [[7], [7], [11]], land: ["splitsq", "goblet", "copen"],
    skate: "Pump down a gentle slope, compress low and drive off the back foot through one long carve. Eyes and front shoulder lead.",
    rub: A(["Performs a basic bottom turn"], ["Performs a basic bottom turn"], ["Completes bottom turns with speed, power and flow"]),
    sec: [{ h: "Focus points", s: "rb", l: ["Compression at the bottom", "Look where you want to go", "Lead with the shoulders"] },
      { h: "Daily drill", s: "rb", l: ["Visualisation drills", "Surf skate or skate trainer", "Watch clips and mimic the body posture"] }] },
  { id: "top", p: 2, n: "Top turn", d: "Forehand and backhand on the open face", seed: [[7], [7], [11]], land: ["rotthrow", "chop", "tspine"],
    skate: "On a bank, bowl or half pipe wall: hit the top with head and shoulders leading and your back foot on the tail. Forehand, then backhand.",
    rub: A([], ["Basic forehand and backhand top turns on the open face"], ["Completes top turns with speed, power and flow"]),
    sec: [{ h: "Focus points", s: "rb", l: ["Eyes to the lip", "Weight on the back foot", "Rotate shoulders and hips through the turn"] },
      { h: "Daily drill", s: "rb", l: ["Surf skate or wall to simulate the top turn", "Practise starting the turn with the upper body"] }] },
  { id: "combo", p: 2, n: "Combinations and finishing", d: "Linking manoeuvres and ending the ride in control", seed: [[1], [8], [12, 10]], land: ["rotthrow", "jumpsq", "climber"],
    skate: "Link a bottom turn, top turn and a full round-house cutback on a bank or bowl. Three in a row without stopping.",
    rub: A(["Ends the ride in control, keeping hold of the board"], ["Ends the ride in control by kicking out the back"], ["Combination of at least two manoeuvres on one wave (cutback, tube, floater, re-entry)", "Consistently catches the best set waves", "Kicks out the back in control"]),
    sec: [{ h: "Drills", s: "bl", l: ["Technique session: pick two turns that suit today's sections, visualise them before you reach the beach, then just surf"] }] },
  { id: "lb", p: 2, n: "Longboard: footwork and noseriding", d: "Cross-stepping, trim, nose rides and longboard turns", seed: [[1], [6], [11]], land: ["lbcross", "hang5", "dropknee", "soleus", "toegrip"],
    skate: "On a long cruiser or Carver, cross-step up and back on flat ground, then practise a drop-knee carve: back knee tucks behind the front, shoulders lead.",
    rub: A(["Walks forward and back on the board with shuffle steps while trimming"], ["Cross-steps up and back in control", "Trims high on the face to hold speed", "Drop-knee turns to change direction"], ["Cross-steps to the nose and holds a hang five or hang ten in the pocket", "Links a cutback or drop-knee turn into a nose ride", "Smooth, quiet style with no rushed steps"]),
    sec: [{ h: "Focus points", s: "st", l: ["Soft knees and a tall chest, eyes down the line", "Cross-step, don't shuffle: one foot over the other", "Walk up when the board is trimming high, walk back before it stalls", "Arms quiet and low"] },
      { h: "Water drills", s: "st", l: ["Five waves: walk to the middle and back, nothing else", "Cross-step to the nose on a small clean wave, count one, two, step back", "Stall with your back foot, then trim and walk up as the pocket catches you", "Drop-knee cutback back to the white water, then trim again"] },
      { h: "Land drills", s: "st", l: ["Tape a 9 ft board outline on the floor and cross-step it, eyes ahead", "Hang five holds on a step edge", "Drop-knee lunge turns"] }] }
];
export const CP = [
  { id: "pillars", n: "The two pillars", d: "Barton's foundation for all coaching",
    sec: [{ h: "Pillar 1", s: "bl", t: "Everything before and as you jump to your feet: lineup, paddling, where you paddle out and why, stroke rate, positioning, wave selection. This is what surfing mostly is, so it is the main focus." },
      { h: "Pillar 2", s: "bl", t: "The gymnastic performance on the wave. When the wave ends you are back in pillar 1." }] },
  { id: "fast", n: "Waves as fast as you can", d: "Opening and closing drill, fitness and intensity",
    sec: [{ h: "How to", s: "bl", l: ["Set a target number of waves: start at 10, build to 20", "Paddle at maximum the whole drill. If you sit, you're doing it wrong", "Abandon wave selection: catch anything and ride it as far as you can", "Keep count, and keep your mind in the now"] },
      { h: "Why", s: "bl", l: ["Builds the energy system for long heats", "Expands what you think is possible", "Works on crowded days, around the crowd"] }] },
  { id: "one", n: "Only 1 wave", d: "Switch from fast and furious to selective",
    sec: [{ h: "How to", s: "bl", l: ["Set a minimum score for the day, keeper to bomb", "You get one chance to make it right", "Be patient, aim to deliver it within about 15 minutes", "Wave selection is the focus, not time"] }] },
  { id: "gears", n: "Surfing gears", d: "Control the level of your performance",
    gears: [["1", "Do the little things right. Flow and rhythm, safe turns you make 100% of the time, 50% effort."], ["2", "Same turns, effort up to 75%, more focus and determination. Still 100% consistent."], ["3", "Harder manoeuvres, sharper direction changes. 75% effort, consistency drops to 75%."], ["4", "More intensity, physical and mental. Turns you make 60% of the time, made under pressure."], ["5", "Not trying, it just happens. Style, flow, no fear. It leaves when you try to control it."]],
    skate: "Skate one line five times, one gear at a time, from smooth and safe up to full commitment.",
    sec: [{ h: "The drill", s: "bl", l: ["5-wave set: 1st gear up to 5th, or 5th down to 1st", "Build to 10 waves: up 1 to 5, then down 5 to 1", "Or 10 waves, two in each gear", "Use wave selection to shift gears too"] }] },
  { id: "scores", n: "Looking for scores", d: "Three waves, three heat-winning scores",
    sec: [{ h: "How to", s: "bl", l: ["Set 3 scores that would win a heat today. A 6, 7, 8 is a good base", "Catch only the 3 waves that can give those scores", "Every wave that isn't a score is a mistake", "Time is secondary, but within a heat time is perfect"] }] },
  { id: "vis", n: "Visualisation", d: "Improve your surfing without getting wet",
    sec: [{ h: "Learning a manoeuvre", s: "bl", o: ["Find 5 good clips. Watch at normal speed 5 times, slow motion 5 times", "Freeze frames to learn the body position at each moment", "Practise the positions on land until fluid", "See and feel yourself doing it, as real as possible", "Visualise again before you enter the water", "Don't overtry. When the chance comes, just do it", "Watch the footage and visualise again before bed"] },
      { h: "Daily dose", s: "bl", t: "20 minutes a day: 10 in the morning and 10 at night, or 4 sets of 5 minutes." },
      { h: "For events", s: "bl", t: "Rehearse the whole event: being paged to check in, paddling out, opening positioning, scores announced, round after round to the win. Work through the sticky bits now so you go to game day on autopilot." }] },
  { id: "morning", n: "Morning routine", d: "About an hour, phone off, before anything else",
    sec: [{ h: "Order", s: "bl", o: ["Wake, teeth, a few glasses of water", "Meditation, about 15 min", "Visualisation, 10 min", "Yoga and stretching"] },
      { h: "Meditation", s: "bl", o: ["A couple of minutes to get centred, hands together, thumbs touching", "5 min: count the breath in, breathe out for two counts longer (in 4, out 6)", "5 min: in 1, out 1, in 2, out 2, and so on", "5 min: just watch the breath and let it soften"] },
      { h: "No hour spare?", s: "bl", t: "4 × 5 minutes of breathing and visualisation: on waking, mid-morning, mid-afternoon and before bed." }] },
  { id: "week", n: "In-water program", d: "Six sessions a week: three drill, three technique",
    sec: [{ h: "Drill session", s: "bl", o: ["Waves fast, 20 waves", "Only 1 wave", "Gears drill", "Looking for scores", "Waves fast closing, 20 waves, push to fatigue"] },
      { h: "Technique session", s: "bl", t: "Surf only to learn one or two new manoeuvres that suit today's sections. Visualise them before reaching the beach. Belief is key." },
      { h: "Progression", s: "bl", t: "Start by training when you feel like it. After a few weeks, do what you don't feel like for the extra challenge. 12 sessions a week if you're thinking world tour." }] }
];
// What each break level asks of a surfer (from the NZ surf breaks by intensity doc)
export const LEVELTXT = ["", "Mellow: paddle endurance, clean pop-ups, mobility and rip reading.", "Easy to moderate: paddle endurance, clean pop-ups, mobility and rip reading.",
  "Intermediate: add paddle intervals, duck-dive practice and single-leg strength.", "Advanced: add sprint paddles, explosive pop-ups when tired, rotational power and land-only breath-hold work.",
  "Heavy: add repeat sprint paddles, hold-down preparation on land, injury resilience and recovery."];
// Demand tags: p paddle endurance, s sprint paddle, d duck-diving, u pop-up speed, l leg strength, b breath-hold, c cold, r rip reading, k rock entry
export const TAGS = { p: "paddle endurance", s: "sprint paddling", d: "duck-diving", u: "pop-up speed", l: "leg strength", b: "breath-hold", c: "cold water", r: "rip reading", k: "rock entry" };
// [region, name, low, high, tags]
export const BREAKS = [
  ["Northland", "Shipwreck Bay (Wreck Bay, inside)", 2, 3, "pl"], ["Northland", "Shipwreck Bay outer points (Peaks, Supertubes, Mukies)", 4, 4, "psl"], ["Northland", "Te Arai Point", 2, 3, "ud"], ["Northland", "Mangawhai Heads", 2, 3, "pr"], ["Northland", "Sandy Bay and Ocean Beach (Whangarei coast)", 2, 2, "p"], ["Northland", "Baylys Beach and Ninety Mile Beach", 3, 3, "pd"],
  ["Auckland", "Piha (North Piha, The Bar)", 3, 4, "pdr"], ["Auckland", "Muriwai", 2, 3, "pr"], ["Auckland", "Karekare and Bethells (Te Henga)", 3, 3, "pd"], ["Auckland", "East coast beaches (Takapuna, Long Bay Reef, Orewa)", 1, 2, ""],
  ["Raglan", "Ngarunui Beach", 1, 2, "p"], ["Raglan", "Manu Bay", 3, 4, "lp"], ["Raglan", "Whale Bay", 3, 4, "kl"], ["Raglan", "Indicators", 4, 4, "lsp"], ["Raglan", "Port Waikato (Sunset Beach, The Reef)", 3, 3, "p"],
  ["Coromandel", "Whangamata Bar", 3, 4, "sr"], ["Coromandel", "Whangamata Beach", 1, 2, ""], ["Coromandel", "Hot Water Beach", 3, 3, "rp"], ["Coromandel", "Tairua, Pauanui, Onemana, Whiritoa", 2, 2, ""], ["Coromandel", "Sailors Grave", 3, 3, "p"],
  ["Bay of Plenty", "Mount Maunganui main beach", 1, 2, ""], ["Bay of Plenty", "Tay Street and Arataki", 3, 3, "ud"], ["Bay of Plenty", "Papamoa, Waihi Beach, Ohope", 2, 2, ""], ["Bay of Plenty", "Matakana Island", 3, 4, "p"],
  ["Gisborne and Mahia", "Waikanae Beach and Roberts Road", 1, 1, ""], ["Gisborne and Mahia", "Makorori Northerns", 1, 1, ""], ["Gisborne and Mahia", "Makorori Point and Centres", 2, 3, "p"], ["Gisborne and Mahia", "Midway Beach (Gizzy Pipe)", 3, 3, "ud"], ["Gisborne and Mahia", "Wainui (Stock Route, Pines, Whales)", 3, 4, "dubp"], ["Gisborne and Mahia", "The Island", 4, 4, "ps"], ["Gisborne and Mahia", "Blacks Reef (Mahia)", 4, 4, "uk"], ["Gisborne and Mahia", "Mahia Spit and Mahia Reef", 3, 3, "p"], ["Gisborne and Mahia", "Tolaga Bay and Anaura Bay", 2, 2, ""],
  ["Hawke's Bay", "Waimarama and Ocean Beach", 2, 3, "p"], ["Hawke's Bay", "Te Awanga and Haumoana", 3, 3, "p"], ["Hawke's Bay", "Napier (The Reef, Marine Parade)", 3, 3, "u"],
  ["Taranaki", "Oakura", 1, 2, ""], ["Taranaki", "Back Beach (New Plymouth)", 2, 3, "ud"], ["Taranaki", "Fitzroy Beach", 2, 4, "ul"], ["Taranaki", "Waiwhakaiho", 3, 4, "sr"], ["Taranaki", "Graveyards", 2, 4, "u"], ["Taranaki", "Rocky Lefts", 3, 3, "ku"], ["Taranaki", "Kumara Patch", 4, 4, "ulb"], ["Taranaki", "Stent Road (Backdoor Stent, Farmhouse)", 5, 5, "sulbk"], ["Taranaki", "Opunake and the Surf Highway reefs", 2, 4, ""],
  ["Whanganui to Kapiti", "Whanganui River mouth (North Mole) and Castlecliff", 3, 3, "sr"], ["Whanganui to Kapiti", "Kai Iwi", 3, 3, "p"], ["Whanganui to Kapiti", "Foxton, Otaki, Peka Peka, Paekakariki", 1, 2, ""],
  ["Wellington", "Lyall Bay", 1, 2, ""], ["Wellington", "Airport Rights (Airport Reef)", 3, 4, "u"], ["Wellington", "Houghton Bay", 3, 3, "p"], ["Wellington", "Breaker Bay", 4, 4, "ub"], ["Wellington", "Taputeranga Island (Island Bay)", 4, 4, "pr"], ["Wellington", "Pencarrow Head", 3, 3, "pc"], ["Wellington", "Titahi Bay", 2, 2, ""],
  ["Wairarapa", "Cape Palliser (Dee Dees)", 3, 3, "u"], ["Wairarapa", "White Rock", 3, 4, "p"], ["Wairarapa", "Lake Ferry", 3, 3, "u"], ["Wairarapa", "Castlepoint and Tora", 2, 3, "p"],
  ["Nelson and Golden Bay", "Tahunanui", 1, 1, ""], ["Nelson and Golden Bay", "Golden Bay west coast (Wharariki, Paturau, Anatori)", 3, 3, "p"],
  ["Kaikoura and Marlborough", "Okiwi Bay", 1, 1, ""], ["Kaikoura and Marlborough", "Gooch's Beach", 1, 2, ""], ["Kaikoura and Marlborough", "Oaro", 2, 2, ""], ["Kaikoura and Marlborough", "Clarence Point", 2, 3, "u"], ["Kaikoura and Marlborough", "Kekerengu", 2, 3, "p"], ["Kaikoura and Marlborough", "Ward Beach", 3, 3, "u"], ["Kaikoura and Marlborough", "Mangamaunu", 3, 4, "lk"], ["Kaikoura and Marlborough", "Meatworks", 4, 4, "subd"], ["Kaikoura and Marlborough", "Kahutara", 4, 5, "pub"],
  ["Canterbury", "Sumner (Stoke Street)", 1, 1, ""], ["Canterbury", "Sumner Breakwater (Sumner Bar)", 2, 2, "r"], ["Canterbury", "Mussel Rock", 2, 2, "r"], ["Canterbury", "New Brighton, North Beach, Spencer Park", 1, 3, "p"], ["Canterbury", "Taylors Mistake", 3, 3, "duc"], ["Canterbury", "Tumbledown Bay", 3, 3, "p"], ["Canterbury", "Magnet Bay", 3, 4, "kl"], ["Canterbury", "Hickory Bay", 3, 4, "dub"], ["Canterbury", "Le Bons Bay and other peninsula bays", 2, 3, ""], ["Canterbury", "Waikuku, Amberley, Leithfield", 1, 2, ""], ["Canterbury", "Gore Bay", 3, 3, "p"], ["Canterbury", "Patiti Point (Timaru)", 3, 3, "k"],
  ["West Coast", "Blaketown (Blaketown Wedge)", 4, 5, "sulb"], ["West Coast", "Cobden", 4, 4, "dub"], ["West Coast", "Punakaiki, Rapahoe (Chimney Pots), Tauranga Bay, Westport", 3, 3, "pr"], ["West Coast", "South Westland (Okarito, Haast)", 3, 4, "p"],
  ["Otago", "Oamaru South and Kakanui", 2, 2, ""], ["Otago", "Oamaru Harbour", 3, 3, "u"], ["Otago", "Karitane Beach", 2, 2, ""], ["Otago", "Karitane Point", 4, 5, "ubk"], ["Otago", "Murdering Bay", 4, 4, "lb"], ["Otago", "Whareakeake", 4, 4, "pl"], ["Otago", "Aramoana (The Spit)", 4, 4, "sbc"], ["Otago", "Blackhead", 3, 3, "u"], ["Otago", "St Clair", 2, 3, "cp"], ["Otago", "St Kilda", 2, 3, "c"], ["Otago", "Smaills Beach and Tomahawk", 2, 2, "rc"], ["Otago", "Allans Beach", 3, 4, "dpc"],
  ["Catlins and Southland", "Porpoise Bay (Curio Bay)", 1, 2, "c"], ["Catlins and Southland", "Purakaunui Bay and Cannibal Bay", 3, 3, "pc"], ["Catlins and Southland", "Papatowai", 4, 4, "pcb"], ["Catlins and Southland", "Colac Bay and Oreti Beach", 2, 2, "c"], ["Catlins and Southland", "Porridge", 5, 5, ""], ["Catlins and Southland", "Saber Reef", 4, 5, ""]
];
// Region names people often type for a coast rather than a break
export const REGION_WORDS = { "west coast": "West Coast", kaikoura: "Kaikoura and Marlborough", "kaikōura": "Kaikoura and Marlborough", raglan: "Raglan", gisborne: "Gisborne and Mahia", gizzy: "Gisborne and Mahia", taranaki: "Taranaki", dunedin: "Otago", catlins: "Catlins and Southland", coromandel: "Coromandel", wellington: "Wellington", wairarapa: "Wairarapa" };
