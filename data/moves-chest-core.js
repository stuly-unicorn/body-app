// The recovery moves for the chest and core. Same form as data/recovery.js, which joins them all.
// General advice, not a diagnosis. Sources: Mass General Brigham and University of Washington (pectoralis programs), VCU student health and patient.info (costochondritis),
// ITF tennis medicine and E3 Rehab (belly and side strains), AAOS OrthoInfo (spine conditioning).
import { by } from './moves-by.js';
export const HOW = {
  'Deep rib breathing': ['M', 'Sit tall with your hands on the sides of your ribs. Breathe in slowly so the ribs push your hands apart, then breathe out. Stay below any sharp pain.', '10 slow breaths'],
  'Palm press hold': ['T', 'Press your palms together in front of your chest, only as hard as is comfortable. Hold, then let go.', '5 seconds, 10 times'],
  'Wall push-ups': ['T', 'Lean on a wall with straight arms. Bend your elbows and bring your chest toward it with a straight body, then push back.', '3 sets of 10'],
  'Banded chest press': ['T', 'Put a band around your upper back and hold both ends. Push your hands forward until your arms are straight, then return slowly.', '3 sets of 10'],
  'Hands-behind-back stretch': ['S', 'Clasp your hands behind your back and straighten your arms. Lift them a little while your chest stays open.', '30 seconds, 3 times'],
  'Floor chest opener': ['S', 'Lie on a rolled towel or foam roller along your spine. Open your arms wide, palms up, and let them sink.', '1 minute'],
  'Floor push-ups': ['T', 'Hands a little wider than your shoulders, body straight. Lower your chest over 2 counts, then push up. Do them on your knees if your hips sink.', '3 sets of 8'],
  'Push-up plus': ['T', 'Hold the top of a push-up with straight arms, on your knees if you need to. Let your chest sink between your shoulder blades, then push the floor away.', '3 sets of 10'],
  'Cable chest fly': ['T', 'Stand between two cables with your arms wide and elbows soft. Bring your hands together in front of your chest, then open slowly.', '3 sets of 10'],
  'Lying arm punches': ['T', 'Lie on your back with light weights above your chest, arms straight. Reach up until your shoulder blades leave the floor, then sink back.', '3 sets of 10'],
  'Standing side bend': ['S', 'Reach one arm overhead and lean to the other side. Do not twist or lean forward.', '30 seconds, 2 times each side'],
  'Open book turns': ['M', 'Lie on your side with your knees bent and your arms in front of you. Open the top arm to the other side and let your chest follow. Keep your knees together.', '8 slow times each side'],
  'Belly breathing': ['M', 'Lie on your back, knees bent, hands on your belly. Breathe in so your belly rises, then let it sink slowly.', '10 slow breaths'],
  'Belly draw-ins': ['T', 'On hands and knees, let your belly hang. Draw your belly button gently toward your spine without moving your back. Keep breathing.', '5 seconds, 10 times'],
  'Heel taps': ['T', 'Lie on your back, hips and knees bent 90 degrees. Lower one heel to the floor and bring it back up. Keep your lower back on the floor.', '2 sets of 10 each side'],
  'Dead bug': ['T', 'Lie on your back, arms up, knees bent above your hips. Lower one arm and the opposite leg while your lower back stays on the floor.', '3 sets of 8 each side'],
  'Cobra stretch': ['S', 'Lie on your stomach, hands under your shoulders. Press your chest up while your hips stay on the floor.', '20 seconds, 3 times'],
  'Long body stretch': ['S', 'Lie on your back. Reach your arms over your head and point your toes, as if someone pulls you longer from both ends.', '10 seconds, 5 times'],
  'Front plank': ['T', 'Rest on your forearms and toes, body in one straight line. Squeeze your buttocks and hold. Stop when your hips sink.', '20 seconds, 3 times'],
  'Slow leg lowers': ['T', 'Lie on your back with both legs up. Lower them over 4 counts, only as far as your lower back stays on the floor. Bend your knees if it is too hard.', '3 sets of 8'],
  'Side plank on knees': ['T', 'Lie on your side on your forearm, knees bent. Lift your hips until your body is straight from shoulder to knee, and hold.', '15 seconds, 4 times each side'],
  'Side plank': ['T', 'Lie on your side on your forearm, legs straight. Lift your hips until your whole body is one straight line, and hold.', '20 seconds, 3 times each side'],
  'Banded press-outs': ['T', 'Stand side-on to where a band is fixed. Hold it at your chest and press it straight forward. Do not let it turn you.', '3 sets of 10 each side'],
  'Cable wood chops': ['T', 'Set the cable high. Pull it with both hands down across your body and turn your trunk with it. Return slowly.', '3 sets of 10 each side'],
  'One-sided carry': ['T', 'Hold a heavy weight in one hand and walk slowly. Stay upright and do not lean to either side.', '20 steps, 3 times each side'],
};
export const RECOVERY = {
  chest: {
    anterior: { who: 'A pulled chest muscle, often from the bench press, or a chest that is tight from sitting bent over.', avoid: 'If you felt a pop, see bruising or lost strength, have it checked first. Do not stretch or press heavy while it is fresh.', levels: by(
      'Deep rib breathing + Palm press hold + Shoulder blade squeezes',
      'Wall push-ups + Banded chest press + Wall slides',
      'Doorway shoulder stretch + Hands-behind-back stretch + Floor chest opener',
      'Push-ups on a bench + Floor push-ups + Cable chest fly') },
    lateral: { who: 'Soreness on the side of the ribs: the serratus, or the small muscles between the ribs after coughing, twisting or throwing.', avoid: 'Do not twist fast or lie on the sore side. After a fall or a hit, have the ribs checked first.', levels: by(
      'Deep rib breathing + Shoulder rolls + Table slides',
      'Lying arm punches + Wall push-up plus + Wall slides',
      'Open book turns + Standing side bend + Slow arm circles',
      'Push-up plus + Overhead press + Side plank') },
    medial: { who: 'Pain next to the breastbone that gets worse when you press on it. The cartilage of the ribs is irritated (costochondritis).', avoid: 'Call emergency help for pressure in the chest, pain in the arm or jaw, or trouble breathing. Skip heavy presses and dips.', levels: by(
      'Deep rib breathing + Shoulder blade squeezes + Shoulder rolls',
      'Wall slides + Band pull-aparts + Wall push-ups',
      'Doorway shoulder stretch + Floor chest opener + Foam roller extensions',
      'Banded chest press + Push-ups on a bench + Face pull') },
  },
  core: {
    anterior: { who: 'A pulled belly muscle, usually the rectus abdominis, after sit-ups, serving or lifting.', avoid: 'Do not do sit-ups while it hurts. A lump that comes out when you strain can be a hernia and needs a check-up.', levels: by(
      'Belly breathing + Belly draw-ins + Pelvic tilts',
      'Heel taps + Dead bug + Bird dogs',
      'Cobra stretch + Long body stretch + Cat-cow',
      'Front plank + Slow leg lowers + Floor push-ups') },
    lateral: { who: 'A side strain: the obliques, pulled by twisting, throwing or swinging a racket.', avoid: 'While it is freshly hurt, do not twist fast, throw or bend away from the sore side.', levels: by(
      'Deep rib breathing + Belly draw-ins + Pelvic tilts',
      'Side plank on knees + Banded press-outs + Dead bug',
      'Standing side bend + Open book turns + Thread the needle',
      'Side plank + Cable wood chops + One-sided carry') },
    posterior: { who: 'A dull ache above the back of the pelvis, from the quadratus lumborum or a weak deep belt around the spine.', avoid: 'Do not lift and twist at the same time. Numbness between the legs or trouble with your bladder is an emergency.', levels: by(
      'Belly breathing + Belly draw-ins + All-fours rock-backs',
      'Bird dogs + Two-leg bridge + Side plank on knees',
      'Standing side bend + Cat-cow + Thread the needle',
      'Side plank + Deadlift with a weight + One-sided carry') },
  },
};
