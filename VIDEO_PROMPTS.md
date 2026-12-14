# Mentor demo videos (AI image-to-video)

Tool: Kling (best at realistic body movement from a still). Each clip 5 s, 9:16 or 1:1, looping.
Start image: a full-body photo of the mentor in training gear (make one per mentor first, same face as their portrait).
Save each clip as `video/<mentor>-<demo>.mp4` and add it to `video/manifest.json`, e.g. `"tia/popup": "video/tia-popup.mp4"`.

## Step 1: full-body start image (one per mentor)
"Full-body photo of the same woman, side-on, standing barefoot on a plain dark grey studio floor, wearing a black sports top and dark training shorts, plain dark background, soft studio light, whole body in frame with space around her, realistic, no text, no tattoos."

## Step 2: clip prompts (side-on camera, locked off, plain dark studio, whole body in frame)
Shared ending for every prompt: "Side-on view, static camera, plain dark studio background, whole body always in frame, smooth realistic movement with correct exercise technique, no text, no extra people."

Priority 10 (do these first):
- popup: "She lies face down on a yoga mat, hands under her ribs, then in one fast explosive move pushes up and jumps her feet under her into a low surf stance, knees bent, chest up, arms out for balance, holds the stance."
- squat: "She does two slow bodyweight squats, feet shoulder-width, sitting down until thighs are parallel, chest up, heels down, then standing tall."
- burpee: "She does one full burpee: squats, hands to the floor, jumps feet back to a plank, lowers chest to the floor, pushes up, jumps feet in, jumps up reaching overhead, lands softly."
- pushup: "She does two push-ups with a straight body line, chest lowering to just above the floor, elbows at 45 degrees."
- jump: "She does one jump squat: dips into a quarter squat swinging her arms back, explodes up reaching overhead, lands softly with bent knees."
- lunge: "She does two split squats in place, back knee lowering to just above the floor, torso upright."
- hinge: "Holding two dumbbells, she does two Romanian deadlifts: soft knees, hips pushing back, flat back, dumbbells sliding down to mid-shin, then standing tall."
- plank: "She holds a forearm plank, body in a straight line from head to heels, breathing calmly."
- paddle: "She lies face down with her chest slightly lifted and does a slow alternating arm swimming motion like paddling a surfboard."
- swing: "She does two kettlebell swings: hikes the bell back between her legs, snaps her hips forward so the bell floats to chest height, arms relaxed."

Then the rest: pullup, row, press, slam, rotate (woodchop), climber, deadbug, kneeraise, balance, calf, goblet, boxjump, sldl, raise, facepull, bandrow, bandpress, russian, tspine, hip9090, ankle, rower, bike, sled, jog, walk, complex, backsq, trapdl, expush.

Count: 41 demos × 7 mentors = 287 clips. Start with Tia × the priority 10.
