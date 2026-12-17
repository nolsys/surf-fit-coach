# Library ideas

A running, de-duplicated list of suggested changes to the Wayfinder Fit app, each marked **Proposed**, **Done** or **Dropped**. Each item links to the dated research note that supports it.

Bare `#n` source refs point to the 2026-12-16 note. Later items name their date.

LIB field order: `[id, name, category, equipment, sets, reps, rest s, live key, cue, kind]`

## New exercises

| Status | Entry | Why | Source |
|---|---|---|---|
| Done (PR 2026-12-16) | `["bander","Band external rotation","paddle","bands",3,"12/side",45,null,"Towel under the elbow, elbow at your side. Rotate out slow. Balances the paddling muscles.","strength"]` | ER:IR balance is linked to paddle speed and to shoulder health | [2026-12-16](2026-12-16.md) #1, #2 |
| Done (PR 2026-12-16) | `["ytw","Prone Y-T-W raises","paddle","body",3,"6 each",45,null,"Face down, thumbs up. Lift arms into a Y, T then W. Back of the shoulders.","strength"]` | No-gear version of rear shoulder and external rotator work | #2 |
| Done (PR 2026-12-16) | `["textend","Upper-back extensions over a roller","mobility","body",2,"10",30,null,"Roller or rolled towel under the upper back, hands behind head. Arch over it. Better paddle posture.","strength"]` | Thoracic extension is a proposed shoulder-protective factor | #2 |
| Proposed | `["pecstretch","Doorway pec stretch","mobility","body",2,"30 s/side",20,null,"Forearm on the door frame, step through gently. Opens the chest after paddling.","strength"]` | Stretch internal rotators and pec minor | #2 |
| Proposed | `["isopush","Isometric push-up hold","upperPush","body",3,"5 x 5 s",60,"pushup","Hold 5 cm off the floor, push as hard as you can. Pop-up strength.","strength"]` | Max pressing strength for weaker surfers' pop-ups | #3 |
| Proposed | `["wpullup","Weighted pull-ups","upperPull","gym",4,"3-5",120,null,"Add load once you can do 10 clean. Paddle power.","strength"]` | Relative 1RM pull-up is linked to sprint paddling | #1 |
| Done (PR 2026-12-17) | `["chairstand","Fast chair stands","lowerPower","body",3,"8",60,"squat","Sit down slow, stand up as fast as you can. Leg power without the landing impact.","power"]` | Low-impact power option. Fast, light power training matches or beats slow strength work for 60+ | [2026-12-17](2026-12-17.md) #3 |
| Done (PR 2026-12-17) | `["sideplank","Side plank","core","body",3,"30 s/side",45,null,"Elbow under shoulder, hips high, body in one line. Trunk endurance for long paddles.","strength"]` | The back is the most common overuse site, and paddling the main cause. Adds side-trunk endurance | 2026-12-17 #2 |
| Done (PR 2026-12-17) | `["rsprint","Repeat sprints (paddle-style)","conditioning","cardio",1,"10 x 10 s",60,null,"10 s all out, start the next one every 40 s. Like sprinting for wave after wave. Ski erg is closest to paddling.","power"]` | Copies the repeated-sprint paddle pattern. 10 s sprint training improved it in teen surfers | 2026-12-17 #1 |
| Proposed | `["nordic","Nordic hamstring curls","lowerStrength","body",2,"5",90,null,"Knees on a pad, feet held. Lower as slowly as you can, catch with your hands.","strength"]`. Needs a partner or anchor, so maybe teens and adults only, once a week | Halves hamstring injuries in field sports. Untested in surfing, so lower priority | 2026-12-17 #5 |

## Cues

| Status | Change | Source |
|---|---|---|
| Proposed | `pullup` cue: add "Strength per kg counts: more reps or added weight = faster paddle." | #1 |
| Proposed | `pushup` cue for beginners and kids: stress slow, strong reps before explosive versions | #3 |

## Sessions and templates

| Status | Change | Source |
|---|---|---|
| Proposed | Add a "Before you paddle out" warm-up card based on the SMI Level 1 routine (about 8 minutes) | #6 |
| Proposed | Water sessions: a "paddle intervals" card for surf days, e.g. 10 × 15 m sprints every 40 s, or 4–6 × 30 s hard with equal rest | 2026-12-17 #1 |
| Proposed | Make sure every `upper` and `size` session includes one external rotation or rear-shoulder exercise. Right now it depends on rotation through the paddle category. | #1, #2 |

## Age and injury notes

| Status | Change | Source |
|---|---|---|
| Done (PR 2026-12-16) | 60+ users get `balance` added to their boost list (WHO: balance and strength 3+ days a week for 65+) | #5 |
| Partly done (PR 2026-12-17) | For 60+ users, swap high-impact jumps (`broad`, `bounds`) for lower-impact options at first (e.g. jump squats onto a step, low pogo hops) and progress them. Moderate impact is still good for bone, so don't drop it entirely. `chairstand` now gives a low-impact lowerPower option. Still to do: prefer it over `broad`/`bounds` for 60+ in `buildPlan`. | #5, Cris Mills, 2026-12-17 #3 |
| Proposed | General guidance note on shoulder pain: if paddling hurts for more than a couple of weeks, see a physio. No diagnosis in the app. | #2 |
| Proposed | Health tip: earplugs for regular and cold-water surfers. Exostosis ("surfer's ear") was the most reported surfing condition | 2026-12-17 #2 |
| Proposed | Kids and teens: keep at least 2–3 strength days a week even in heavy surf seasons. Technique before load | 2026-12-17 #4 |
| Proposed | Optional self-test: CKCUEST (touches in 15 s from a push-up position) to track shoulder stability over time. Fewer than 21 is poor | 2026-12-17 #2 |
