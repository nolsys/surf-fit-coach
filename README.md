# Surf Fit Coach

Live camera form coaching for surfers: weekly plan, set logging, and a coach that watches you through the phone camera and talks you through each rep.

## What the live coach checks
- **Squat:** reps, depth, chest falling forward, heels lifting, knees caving (when facing the camera), slow drive up
- **Hinge / RDL:** squatting instead of hinging, back rounding
- **Push-up:** reps, half reps, hips sagging or piking
- **Surf pop-up:** pop-up time, stance width, knee bend, chest up

After each set it gives a clean-rep score, the main issues, the likely cause and drills to fix it, all read out loud.

## Run it
It's plain HTML and JavaScript, so it needs no build step. It must be served over https for the camera to work (GitHub Pages does this).
Pose tracking: Google MediaPipe Pose Landmarker (lite), which runs on the phone.
