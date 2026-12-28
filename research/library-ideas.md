# Library ideas

A running, de-duplicated list of suggested changes to the Wayfinder Fit app, each marked **Proposed**, **Done** (merged or in an open PR) or **Dropped**. This copy merges the lists from the 2026-12-16 to 2026-12-28 branches, so prefer the newest copy if those PRs conflict on this file.

LIB field order: `[id, name, category, equipment, sets, reps, rest s, live key, cue, kind]`

## New exercises

| Status | Entry | Why | Source |
|---|---|---|---|
| Done (PR #1 and PR #3, duplicated: keep one) | `["bander","Band external rotation","paddle","bands",3,"12/side",45,null,"Towel under the elbow, elbow at your side. Rotate out slow. Balances the paddling muscles.","strength"]` | ER:IR balance is linked to paddle speed and shoulder health | 2026-12-16 #1–2, 2026-12-18 #1 |
| Done on `main` already (dumbbell version, Paddle speed update). PR #1, #2 and #3 each add a second `ytw` with the same id: drop that line when merging | `["ytw","Prone Y-T-W raises","paddle","body",3,"6 each",45,null,"Face down, thumbs up. Lift arms into a Y, T then W. Back of the shoulders.","strength"]` | No-gear rear-shoulder work | 2026-12-16 #2 |
| Done (PR #1) | `["textend","Upper-back extensions over a roller","mobility","body",2,"10",30,null,"Roller or rolled towel under the upper back, hands behind head. Arch over it. Better paddle posture.","strength"]` | Thoracic extension protects the shoulder | 2026-12-16 #2 |
| Done (PR #2) | `["chairstand","Fast chair stands","lowerPower","body",3,"8",60,"squat","Sit down slow, stand up as fast as you can. Leg power without the landing impact.","power"]` | Low-impact power for 60+ | 2026-12-17 #3 |
| Done (PR #2) | `["sideplank","Side plank","core","body",3,"30 s/side",45,null,"Elbow under shoulder, hips high, body in one line. Trunk endurance for long paddles.","strength"]` | Back is the top overuse site | 2026-12-17 #2 |
| Done (PR #2) | `["rsprint","Repeat sprints (paddle-style)","conditioning","cardio",1,"10 x 10 s",60,null,"10 s all out, start the next one every 40 s. Like sprinting for wave after wave. Ski erg is closest to paddling.","power"]` | Repeat-sprint paddle pattern | 2026-12-17 #1 |
| Done (PR #3) | `["birddog","Bird dogs","core","body",3,"8/side",30,null,"Reach long, hips level, hold 2 s. Low-back endurance for paddling.","strength"]` | Low-back endurance | 2026-12-18 #4 |
| Done (PR #3) | `["dropstick","Drop and stick landings","lowerPower","box",3,"5",60,null,"Step off the box, land soft in your surf stance, knees out, freeze 2 s. Safer landings.","power"]` | Landing skill before more jumping. Also in the junior aerial program (2026-12-19 #1) | 2026-12-18, 2026-12-19 #1 |
| Done (PR #4) | `["hipflexor","Half-kneeling hip flexor stretch","mobility","body",2,"30 s/side",20,null,"Back knee down, tuck your tailbone and squeeze that glute, then ease forward. Back-hip mobility for landings and low stances.","strength"]` | Back-leg hip-extension mobility predicted softer air landings | 2026-12-19 #1 |
| Done (PR research/2026-12-22, cue extended) | `["pecstretch","Doorway pec stretch","mobility","body",2,"30 s/side",20,null,"Forearm on the door frame, step through gently. Opens the chest after paddling.","strength"]` | Stretch the internal rotators and pec minor | 2026-12-16 #2 |
| Proposed | `["isopush","Isometric push-up hold","upperPush","body",3,"5 x 5 s",60,"pushup","Hold 5 cm off the floor, push as hard as you can. Pop-up strength.","strength"]` | Max pressing strength for weaker surfers' pop-ups | 2026-12-16 #3 |
| Proposed | `["wpullup","Weighted pull-ups","upperPull","gym",4,"3-5",120,null,"Add load once you can do 10 clean. Paddle power.","strength"]` | Pull-up strength relative to body weight is linked to sprint paddling, and a 5-week trial improved it. Most useful below about 1.2 x bodyweight total load. Adults and older teens with good technique | 2026-12-16 #1, 2026-12-21 #1 |
| Proposed | `["nordic","Nordic hamstring curls","lowerStrength","body",2,"5",90,null,"Knees on a pad, feet held. Lower as slowly as you can, catch with your hands.","strength"]`. Needs an anchor, so teens and adults, once a week | Halves hamstring injuries in field sports. Untested in surfing | 2026-12-17 #5 |
| Done (PR research/2026-12-22, cue extended) | `["isoER","Side-lying external rotation (light dumbbell)","paddle","db",3,"12/side",45,null,"Elbow on your hip, towel under it, rotate up slow.","strength"]` | Dumbbell version of `bander` | 2026-12-18 #1 |
| Done (PR #5) | `["farmer","Farmer carry","core","db",3,"30 m",60,null,"Heavy dumbbells at your sides, walk tall, ribs down, no leaning. Grip and trunk strength for paddling.","strength"]` | Grip and paddle force go with ranking in juniors; grip tracks long-term health | 2026-12-20 #3 |
| Proposed | `["deadhang","Dead hang","upperPull","bar",3,"20-30 s",60,null,"Hang from the bar, shoulders gently set down, breathe. Grip and shoulders. Skip if hanging hurts your shoulder.","strength"]` | Bodyweight grip option for people without dumbbells | 2026-12-20 #3 |
| Done (PR research/2026-12-21) | `["susplank","Suspended plank (feet in straps)","core","gym",3,"20-30 s",60,null,"Feet in the straps just off the floor, elbows under shoulders, body in one line. Stop when your hips sag. Core control for balance.","strength"]` | Strap core work beat floor core work for balance in young elite surfers | 2026-12-21 #2 |
| Proposed | `["dip","Parallel bar dips","upperPush","gym",3,"5-8",90,null,"Lower until your upper arms are level with the floor, no deeper, then press up. Skip if it hurts the front of your shoulder.","strength"]`. Nolan to decide, as deep dips can bother sore shoulders | Half of the pull-up and dip programme that improved paddling | 2026-12-21 #1 |
| Proposed | `["stairsnack","Stair climb snack","conditioning","body",1,"1-2 min, 2-3 times a day",0,null,"Brisk stairs, fast enough to puff. Do a few through the day on busy or flat-spell days.","strength"]`. Better as a tip card for beginners, 45+ and flat spells than as a gym-session slot, since the plan builder would put it inside workouts | Exercise snacks improve cardio fitness in inactive adults | 2026-12-22 #3 |
| Done (PR research/2026-12-23) | `["xbody","Cross-body shoulder stretch","mobility","body",2,"30 s/side",20,null,"Bring one arm across your chest at shoulder height and ease it in with the other hand. Keep the shoulder blade down. Stretches the back of the paddling shoulder. Ease off if it pinches.","strength"]` | Cross-body stretch gained about 20° internal rotation in an RCT, more than the sleeper stretch. IR deficit is a surfer shoulder risk marker | 2026-12-23 #2 |
| Done (PR research/2026-12-24) | `["floorrise","Floor sit-down and stand-up","mobility","body",2,"5",45,null,"Cross your feet, lower yourself to sit on the floor, then stand back up. Use a hand, a knee or a chair when you need to, and fewer over time. A pop-up skill for life. Skip it if your hips or knees hurt.","strength"]` | Floor sit-to-stand score predicted natural and heart deaths over 12 years in 4,282 people aged 46–75. Same strength, hip mobility and balance as a pop-up | 2026-12-24 #2 |
| Done (PR research/2026-12-25) | `["slbalanceec","Single-leg balance, eyes closed","balance","body",3,"20-30 s/side",30,null,"Stand beside a wall or bench. Lift one foot, settle, then close your eyes. Touch the wall when you wobble. Steadier ankles and fewer rolled ankles.","strength"]`, mapped to the `balance` live coach and demo | Balance training cuts lateral ankle sprains by about 40% (about half after a previous sprain). Ankle sprains are 14–22% of surfing injuries | 2026-12-25 #1–2 |
| Proposed | `["evert","Band ankle eversion","balance","bands",2,"15/side",30,null,"Band round the forefoot, heel down. Turn the sole out slowly against the band, then let it back slower. Back-foot ankle strength.","strength"]` | Back-foot inversion is a common surf sprain mechanism. Only observational surf data, so lower priority than balance work | 2026-12-25 #1 |
| Done (PR research/2026-12-26) | `["wallsit","Wall sit","lowerStrength","body",3,"30-45 s",45,null,"Back flat on the wall, feet out in front, knees over ankles. Slide down only as far as feels OK, then hold. Legs that last in a low stance, and kind to sore knees. Come up a little if a knee hurts.","strength"]` | Exercise, including strengthening, helps knee osteoarthritis and is safe. A no-impact, choose-your-depth thigh hold for older surfers and sore knees | 2026-12-26 #3 |
| Proposed | `["pallof","Pallof press","core","bands",3,"10/side",45,null,"Band anchored at chest height to your side. Press it straight out and hold 2 s without letting it turn you. Trunk control for turns.","strength"]` | Anti-rotation trunk work; core training improves balance and trunk endurance (2025 meta-analysis), but the Pallof press itself only has pilot data | 2026-12-28 #2 |
| Dropped | `fastsq` (fast-up chair squat) | Same as `chairstand` (PR #2) | 2026-12-18 #3 |

## Cues

| Status | Change | Source |
|---|---|---|
| Done (PR #3) | `paddlepull` → "Lie face down, alternate arms. Long reach, early catch, pull through to the hip." | 2026-12-18 #2 |
| Done (PR #4) | `ankle` → "Drive the knee past the toes, heel down. Bendy ankles mean softer landings." | 2026-12-19 #1 |
| Done (PR #5) | `tspine` → "Turn through the upper back, hips stay still. Better turns and a longer paddle reach." | 2026-12-20 #4 |
| Done (PR research/2026-12-27) | `swimmer` → "Lift your chest, eyes on the floor just ahead so your neck stays long. Reach long in front, then sweep back to the hips like a stroke." | 2026-12-18 #2, 2026-12-27 #1 and #3 |
| Done (PR research/2026-12-21) | `pullup` → "Full hang to chin over bar. Once every set of 8 is easy, add a little weight. Paddle power." | 2026-12-16 #1, 2026-12-21 #1 |
| Proposed | `pushup` for beginners and kids: slow, strong reps before explosive versions | 2026-12-16 #3 |
| Proposed | `paddlepull`: "chest down, low arm recovery" (`swimmer` reach and neck part done in PR research/2026-12-27) (Sheppard 2013, via the 2026 biomechanics review) | 2026-12-19 #1 |
| Done (PR research/2026-12-28) | `calf` → "Up in 1 s, pause at the top, 3 s down to a full stretch. Strong calves and Achilles. Add a backpack once 12 is easy." | 2026-12-28 #3 |
| Done (PR research/2026-12-28) | `hipopen` → "Sit tall and swing both knees to the other side, hands off the floor if you can. Turns the hips in and out, for low stances and deeper bottom turns." | 2026-12-28 #4 |
| Done (PR research/2026-12-21) | `backsq` → "Brace, sit deep, drive up fast. Finish with about 2 good reps left in you." | 2026-12-21 #3 |
| Proposed | `trapdl`: same "about 2 good reps left" wording. Held back because it would conflict with PR #3 | 2026-12-21 #3 |
| Proposed | `kbswing`: 4 × 12 → 4 × 6 with a heavier bell for power, or move it to conditioning as it is. ACSM power range is up to about 24 total reps | 2026-12-21 #3 |
| Done (PR research/2026-12-22) | Default plan push-ups "max" → "2 short of max", cue "Stop when you have about 2 good reps left." | 2026-12-21 #3 |

## Sessions, plan builder and templates

| Status | Change | Source |
|---|---|---|
| Proposed | "Before you paddle out" warm-up card based on the SMI Level 1 routine (about 8 min) | 2026-12-16 #6 |
| Proposed | Water sessions: a "paddle intervals" card, e.g. 10 × 15 m sprints every 40 s, or 4–6 × 30 s hard with equal rest | 2026-12-17 #1 |
| Proposed | Every `upper` and `size` session includes one shoulder-health exercise (`facepull`, `bander` or `ytw`) | 2026-12-16 #1–2, 2026-12-18 #1 |
| Proposed | Gate `boxjump`, `broad` and `bounds` behind `dropstick` for beginners (landings first) | 2026-12-18, 2026-12-19 #1 |
| Partly done (PR #2) | 60+: prefer low-impact power (`chairstand`) over `broad`/`bounds` at first, then progress. Still to do in `buildPlan` | 2026-12-16 #5, 2026-12-17 #3 |
| Proposed | 45–59 and 60+: add a low-impact power exercise to the boost list, not only mobility | 2026-12-18 #3 |
| Proposed | 45–59: also boost `balance` (Australia 2026: balance, mobility and coordination 3+ days a week for all adults). 60+ already done in PR #1 | 2026-12-19 #4 |
| Proposed | Surf-day timing tip on power days: "Do jumps, sprints and throws fresh, before you surf or on a non-surf day. After a long surf, swap to mobility or easy strength." Could later become a "surfed 2 h+ today" toggle that swaps power slots for mobility | 2026-12-19 #2 |
| Proposed | Warm-up card tip on surf days: "Warm up in your wetsuit, finish with 3 fast pop-ups, and go. Been standing around? Redo a minute or two." | 2026-12-21 #4 |
| Proposed | Teens: 10–15 min of balance, landing and strength drills 2–3 times a week as part of the warm-up (`slbalance`, `dropstick`, `copen`) | 2026-12-21 #4 |
| Proposed | 45–59 and 60+: keep at least one heavier lower-body strength slot (`trapdl`, `goblet`, `splitsq`) and, once landings are solid, a little impact (`dropstick` then `jumpsq`), rather than swapping all of it for mobility | 2026-12-23 #1 |
| Proposed | Beach tip on `broad`, `bounds`, `skater` and `dropstick`: "At the beach? Do these on firm, flat sand near the waterline. Same gains, softer landings." Not deep soft sand | 2026-12-24 #3 |
| Supporting evidence | Surf-day timing tip (2026-12-19 #2): explosive gains are blunted when endurance and power work share a session, but not with 3+ hours between. Wording could add "or a few hours either side of a surf" | 2026-12-26 #4 |
| Supporting evidence | 15- and 30-minute bodyweight sessions: an 8-week home programme of nearly the same exercises (3 × 20–30 min a week) improved pop-up time in recreational surfers. No change needed | 2026-12-23 #3 |

## Age, health and injury notes

| Status | Note | Source |
|---|---|---|
| Done (PR #1) | 60+ users get `balance` in their boost list | 2026-12-16 #5 |
| Proposed | Shoulder pain: if paddling hurts for more than a couple of weeks, see a physio. No diagnosis in the app | 2026-12-16 #2 |
| Proposed | Earplugs for regular and cold-water surfers (surfer's ear) | 2026-12-17 #2 |
| Proposed | Kids and teens: keep 2–3 strength days a week even in heavy surf seasons. Technique before load | 2026-12-17 #4 |
| Proposed | Optional self-test: CKCUEST (touches in 15 s). Fewer than 21 is poor | 2026-12-17 #2 |
| Proposed | Rest-day tip: "For a normal 1–2 h surf, drink before and after. Take water for long sessions, comp days and hot days." | 2026-12-18 #5 |
| Proposed | Breath-hold safety note, and never add in-water breath-hold drills: "Never practise breath holds in water alone, never hyperventilate first, don't make it a game. Not for kids or most recreational surfers without a qualified coach." | 2026-12-19 #3 |
| Proposed | Rest-day sleep tip, by age: adults "Aim for 7–9 h (7–8 h if 65+), same bed and wake times." Ages 14–17: "8–10 h." Ages 5–13: "9–11 h." (NZ youth guidance now checked) | 2026-12-19 #4, 2026-12-20 #6 |
| Proposed (low priority) | 45+ info note: "Creatine with strength training can help older adults keep strength. Check with your doctor first." Adults only | 2026-12-19 #5 |
| Proposed | Beginner safety note (show to Beginner profiles and on the first surf log): "First few surfs: keep them short with breaks. If your back starts aching while you paddle or sit arched on the board, come in and rest. If your legs go numb, tingly or weak, get urgent medical help (111)." Rare but serious (surfer's myelopathy) | 2026-12-20 #1 |
| Proposed | Wipeout tip: "When you fall, cover your head with your arms as you come up and get clear of your board. In NZ, your own board is the thing surfers most often get hit by." | 2026-12-20 #2 |
| Proposed | Sun tip for surf days: "SPF 50 20 min before and every 2 h, a long-sleeved rash vest or wetsuit, sunnies on the beach, avoid 11am–4pm in summer when you can, and get a yearly skin check." | 2026-12-20 #5 |
| Proposed | Ice bath tip for "Build muscle" users: "Skip the ice bath straight after lifting. It may slow muscle gain." Not about surfing in cold water | 2026-12-21 #5 |
| Proposed | Hide the "Get leaner" goal for Under 13 and 13 to 17, and point them to "General fitness" | 2026-12-21 #6 |
| Proposed | Head-knock note (surf log or safety card): "Hit your head and feel dizzy, foggy, sick or headachy? Get out of the water and don't go back in that day. See a doctor, rest, then build back up slowly. Worsening headache, vomiting, confusion or weakness: call 111." Matches ACC's recognise, remove, recover, return. Show to all ages, and lead with it for Under 13 and 13 to 17 | 2026-12-22 #1 |
| Proposed | Lineup safety tip for beginners and juniors: "Keep clear of other surfers, don't ditch your board, and look before you go. In surveys, 1 in 9 surfers had hurt someone, mostly in crowded lineups, and fins cause the most cuts." Could sit with the wipeout tip (2026-12-20 #2) | 2026-12-22 #2 |
| Proposed | "Build muscle" and 45+ nutrition tip: "Lifting does most of the work. Protein at each meal helps a little: about 1.6 g per kg of body weight a day is plenty for most adults." Adults only. Pairs with the under-fuelling note | 2026-12-22 #4 |
| Proposed | Flat-spell or busy-week tip: "No time for a session? Do 1–2 min of brisk stairs 2–3 times a day. It keeps your fitness ticking over, but still lift twice a week." | 2026-12-22 #3 |
| Proposed | Bone note for 45+ (and women after menopause): "Surfing is great for your heart and spine, but it doesn't load your hips much. Lifting and a little jumping keep your bones strong. If you have osteoporosis, start with a physio or coach." | 2026-12-23 #1 |
| Proposed | Cold-water tip for winter, shown first to Under 13 and 60+: "Water under 15°C? Wade in and let your breathing settle for a minute before you duck-dive. Wear a suit thick enough for the day, and get out once you're shivering or losing grip." Pairs with the breath-hold note (never hyperventilate) | 2026-12-23 #4 |
| Proposed | 45+ heart and surf-safety note: "Surfing is great for your heart, but most surfers who die in the water are older men, and heart trouble is often part of it. Get a regular check-up and tell your doctor you surf. Surf with a mate, learn CPR, and come in if you get chest pain, unusual breathlessness or feel faint." Pairs with the cold-water note (2026-12-23 #4) | 2026-12-24 #1 |
| Proposed | Optional "floor test" self-check for 45+: sit to the floor and stand up, start at 10, minus 1 per hand or knee used, minus 0.5 per wobble. Retest every few months. Offer the 30-second chair stand instead for sore hips or knees. Pairs with the CKCUEST self-test idea | 2026-12-24 #2 |
| Proposed | Rest-day and flat-spell tip, all ages: "Aim for about 7,000 steps on non-surf days. Going from very little to 5,000 to 7,000 is where most of the health benefit is." Could merge with the stair-snack tip (2026-12-22 #3) | 2026-12-24 #4 |
| Proposed | Foot-care tip for reef and rocky breaks: "Surfing a reef or rocks? Reef booties protect your feet from cuts and hard landings. Clean any fin or reef cut well with fresh water, and see a doctor if it gets red, hot or swollen." | 2026-12-25 #1 |
| Proposed | Ankle tip: "Rolled an ankle before? You're more likely to do it again. A few minutes of single-leg balance most days cuts that risk a lot." Show on `slbalance` / `slbalanceec` or the injury notes | 2026-12-25 #2 |
| Proposed | Mood tip, all ages: "Feeling flat or stressed? Any regular exercise helps mood, and harder sessions help more. Surfing counts, but so do walks, lifting and yoga on flat days. If low mood lasts more than a couple of weeks, talk to your GP or call or text 1737." Don't claim surfing treats mental illness | 2026-12-25 #3 |
| Proposed | Junior note for parents and coaches (12 to 14 and 15 to 17): "Early growers are stronger and jump higher for a few years. Late growers usually catch up. Judge juniors on skill and steady progress, and don't add load to make up the gap." | 2026-12-26 #1 |
| Proposed | Junior load tip (Under 12 to 15 to 17): "1 to 2 rest days a week, 2 to 3 months a year off hard surf training (in blocks is fine), no more hours of organised training a week than your age, and play other sports too." Show with the growth-spurt notes | 2026-12-26 #2 |
| Proposed | Knee note for 45+: "Sore knees? Keep moving. Walking, cycling or swimming plus leg strength work ease knee arthritis for most people. Work in a pain-free range, and see a physio if a knee is swollen or keeps giving way." Could make `wallsit` and `bwsquat` the lower-strength picks when the weak point mentions knees | 2026-12-26 #3 |
| Proposed | Back-care note (show on core exercises or when the weak point mentions the back): "Had low back pain? Once it settles, keep doing your core and back exercises 2–3 times a week. Sticking with them roughly halves the chance of it coming back within a year. See a physio if it keeps returning or spreads down a leg." | 2026-12-27 #2 |
| Proposed | Neck tip on `superman`, `cobra` and paddle drills: "Lift through your upper back, not your neck. Eyes just ahead, back of the neck long." Could also go in the paddling technique notes | 2026-12-27 #3 |
| Proposed | Female users' tip: "No need to plan training around your cycle. Train as normal, and ease off on days your symptoms are bad. Noting symptoms in your log helps you spot your own pattern." Adults and teens; no medical claims | 2026-12-27 #4 |
| Proposed | "Short on time" option or tip: "Big swell week? One hard set of each main exercise, or one session in the week, still builds strength. Back to full sessions when it goes flat." Could become a "1 set" toggle in the plan builder. Pairs with the stair-snack tip (2026-12-22 #3) | 2026-12-27 #5 |
| Supporting evidence | Paddle technique: ten 1-hour catch-and-reach sessions cut acceleration time and stroke count in an elite surfer. Supports the "paddle intervals" water card (2026-12-17 #1) adding a technique focus: "long reach, early catch" | 2026-12-27 #1 |
| Proposed | Strength-dose tip, adults and especially 45+: "For long-term health, about 1.5 to 2 hours of strength training a week, such as 2 or 3 sessions of 30 to 45 min, plus your surfing, is the sweet spot. More than that is for performance, not health." Could sit with the minimal-dose tip (2026-12-27 #5) | 2026-12-28 #1 |
| Proposed | Tendon note (show on `calf`, `soleus`, jumps, or when the weak point mentions the Achilles or knee): "Sore Achilles or the tendon below your kneecap? Don't stop completely. Slow, heavy calf raises or squats, 3 times a week, usually help most. Mild pain (up to about 4 out of 10) that settles by the next day is OK. Ease off jumps for a while, and see a physio if it isn't better in a few weeks." | 2026-12-28 #3 |
| Supporting evidence | Core slots: a 2025 meta-analysis found core training improves balance and trunk endurance but not jump power or agility by itself. Keep core alongside power and strength slots, not instead of them. No change needed | 2026-12-28 #2 |
