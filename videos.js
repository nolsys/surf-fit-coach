// The best YouTube video for each exercise: exercise id -> YouTube video id (the 11 characters after v=).
// An exercise with no video here gets a YouTube search for its name instead.
export const VIDEOS = {
  popup: "9rz-ucDwjVU", // How to Pop Up like Advanced Surfers - The Standard Take Off | How to Surf (Barefoot Surf, 5:26)
  crossstep: "zFC-kclfJZs", // How to Cross Step on a Longboard? Step by Step Tutorial by Dana (Indo Surf Crew - Surf Coaching Journeys, 5:05)
  lbcross: "zFC-kclfJZs", // How to Cross Step on a Longboard? Step by Step Tutorial by Dana (Indo Surf Crew - Surf Coaching Journeys, 5:05)
  popupburpee: "K-EeleAVaVI", // Pop Up & Surfers Burpee (Performance Surf, 0:39)
  deadbug: "GbSC02oU3To", // How to Do a Dead Bug: A Guide from Physical Therapists (Hinge Health, 1:12)
  plank: "A2b2EmIg0dA", // How To Plank (Proper Form | Cues | Progressions) (E3 Rehab, 3:59)
  hipopen: "Ot6EsGs1Wj8", // Hip Mobility - The 90/90 Transition - Guided by Dr. Jacob, DPT (Dr. Jacob, 1:53)
  tspine: "snzLuyYgbVI", // Thoracic Rotation in Quadruped - Ask Doctor Jo (AskDoctorJo, 0:29)
  copen: "5Hs7AfiMXgs", // Copenhagen Planks for Strength and Reducing Risk of Groin Injury (Science-Based) (E3 Rehab, 5:22)
  pushup: "ZR1QBUtC1GY", // How to Do Push Ups: A Guide from Physical Therapists (Hinge Health, 1:05)
  rdl: "uhghy9pFIPY", // How To Perform PERFECT Romanian Deadlifts | RDLs (Everything You Need To Know) (E3 Rehab, 12:54)
  broad: "9BmPeTsFZYg", // ACL Injury Prevention Program: Plyometrics - Broad Jump (St. Elizabeth Healthcare, 1:05)
  slbalance: "33VywqL14Bk", // ACL Injury Prevention Program: Neuromuscular Balance - Single Leg Balance - Lower Extremity Clocks (St. Elizabeth Healthcare, 1:25)
  bounds: "XDBHOQoAa3w", // Lateral Bound with Stick (Champion Physical Therapy and Performance, 0:18)
  invrow: "TNmIC0slenQ", // How to Perform the Barbell Inverted Row (Champion Physical Therapy and Performance, 0:26)
  splitsq: "kkdmHTASZg8", // How to Perform A Bulgarian Split Squat |#AskSquatU Show Ep. 34| (Squat University, 4:33)
  sldl: "v11cxXtmIx8", // How to do a single leg Romanian Dead Lift: POGO Physio (POGO Physio, 0:40)
  kbswing: "PAhDt_0PjP4", // Improve Your Kettlebell Swing | StrongFirst (StrongFirst, 2:04)
  ankle: "ElrpduJn92Y", // Knee To Wall Exercise for Ankle Mobility (Dr. Jess Harvey, Osteopath & Health Coach, 0:53)
  jumpsq: "Vv9Cd8AwYZ0", // How to do a Squat Jump with Stabilization (NASM, 0:12)
  chop: "THEm8esBpGc", // How to Perform a High-to-Low Cable Chop for Rotational Core Strength (PRO+ Sports Medicine Education, 0:12)
  swimmer: "q8kPDJcfmlA", // How To Do Prone Swimmer Exercise for Shoulder Mobility (Tangelo - Seattle Chiropractor + Rehab, 1:15)
  superman: "PKQlXa3qdJo", // Prone Superman - Ask Doctor Jo (AskDoctorJo, 0:24)
  bandrow: "ZIAQvUA_wbs", // Seated Rows with Resistive Band - Ask Doctor Jo (AskDoctorJo, 0:33)
};
export const videoUrl = (id, name) => /^[\w-]{11}$/.test(VIDEOS[id] || "") ? "https://www.youtube.com/watch?v=" + VIDEOS[id] : "https://www.youtube.com/results?search_query=" + encodeURIComponent(name + " exercise form");
