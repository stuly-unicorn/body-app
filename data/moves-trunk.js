// The recovery moves for the neck, upper back and lower back. Same form as data/recovery.js, which joins them all.
//
// General advice, not a diagnosis. Sources: NHS trust leaflets on neck pain (NHS Lothian "Neck Matters", Calderdale and Huddersfield, Sherwood Forest),
// on the upper back (Cambridge University Hospitals, Royal Devon, Berkshire Healthcare, Wrightington), and the AAOS OrthoInfo spine conditioning program and low back pain page.
// Where they name no exact move or amount, it is a general starting point.
import { by } from './moves-by.js';
export const HOW = {
  // neck
  'Chin tucks': ['T', 'Sit tall and slide your chin straight back, as if making a double chin. Keep your eyes level.', '10 times, hold each for 5 seconds'],
  'Lying chin nods': ['M', 'Lie on your back. Nod your chin gently toward your throat, as if saying a small yes. The back of your head stays on the floor.', '5 seconds, 10 times'],
  'Neck turns': ['M', 'Sit tall and turn your head slowly to one side, then the other. Stop where it starts to hurt.', '10 slow times each side'],
  'Neck tilts': ['M', 'Sit tall and bring one ear a little toward your shoulder, then go to the other side. Do not lift the shoulder.', '10 slow times each side'],
  'Forehead press hold': ['T', 'Put one palm on your forehead. Press your head gently into it, without moving.', '5 seconds, 10 times'],
  'Side head press hold': ['T', 'Put your palm on the side of your head. Press your head gently into it, without moving.', '5 seconds, 10 times each side'],
  'Back-of-head press hold': ['T', 'Put both hands behind your head. Press your head gently back into them with your chin tucked, without moving.', '5 seconds, 10 times'],
  'Side neck stretch': ['S', 'Tilt one ear toward your shoulder. Rest your hand on your head for a little weight, without pulling.', '30 seconds, 2 times each side'],
  'Front neck stretch': ['S', 'Rest one hand on the opposite collarbone. Tilt your head away from that side and lift your chin a little. Stop if you get dizzy.', '20 seconds, 3 times each side'],
  'Lying head lifts': ['T', 'Lie on your back and tuck your chin. Lift your head a finger wide off the floor and keep the chin tucked.', '10 seconds, 5 times'],
  'All-fours head lifts': ['T', 'On hands and knees, let your head hang. Tuck your chin and lift your head until it is level with your back.', '2 sets of 10'],
  'Side-lying head lifts': ['T', 'Lie on your side with your head on a pillow. Lift your head a little toward the ceiling, hold, then lower slowly.', '5 seconds, 8 times each side'],
  'Shrugs with weights': ['T', 'Let a weight hang in each hand. Lift your shoulders straight up, pause, then lower over 3 counts.', '3 sets of 10'],
  // upper back
  'Side rib breathing': ['M', 'Sit tall with your hands on the sides of your ribs. Breathe in slowly and push your hands apart, then breathe out.', '10 slow breaths'],
  'Seated back bends': ['M', 'Sit on a chair with a low back, hands behind your head. Lean your upper back slowly over the chair, then come up again.', '10 slow times'],
  'Seated trunk turns': ['M', 'Sit tall with your arms crossed on your chest. Turn your chest slowly to one side, then the other. Your hips stay still.', '10 slow times each side'],
  'Face-down chest lifts': ['T', 'Lie on your front, arms beside you. Lift your chest and hands a little, squeeze your shoulder blades, then lower. Look at the floor.', '5 seconds, 10 times'],
  'Side child\'s pose': ['S', 'Kneel, sit back on your heels and reach your arms forward. Walk both hands to one side until the other side stretches.', '30 seconds, 2 times each side'],
  'Lat pulldown': ['T', 'Sit and hold the bar wider than your shoulders. Pull it down to your upper chest, then let it rise slowly.', '3 sets of 10'],
  // lower back
  'Lying knee rolls': ['M', 'Lie on your back, knees bent and together. Let your knees sink a little to one side, then the other. Your shoulders stay down.', '10 slow times each side'],
  'Face-down elbow prop': ['M', 'Lie on your front. Come up on your elbows, let your back relax and breathe. Stop if pain moves down your leg.', '30 seconds, 5 times'],
  'Prone press-ups': ['S', 'Lie on your front, hands under your shoulders. Press your chest up slowly and let your hips stay on the floor.', '10 slow times'],
  'Lying marches': ['T', 'Lie on your back, knees bent. Tighten your belly and lift one foot off the floor, lower it, then change. Your back does not move.', '2 sets of 10 each side'],
  'Child\'s pose': ['S', 'Kneel, sit back on your heels and reach your arms forward along the floor. Breathe into your back.', '30 seconds, 3 times'],
  'Knee to chest': ['S', 'Lie on your back and pull one knee toward your chest. Keep your lower back on the floor.', '30 seconds, 3 times each side'],
  'Short side plank': ['T', 'Lie on your side on your elbow, knees bent. Lift your hips until your body is straight from knees to shoulders.', '15 seconds, 4 times each side'],
};
export const RECOVERY = {
  neck: {
    anterior: { who: 'Sore or weak muscles in front: the SCM and scalenes, and the deep flexors that hold your head over your body.', avoid: 'After a fall or crash, see a doctor before you move your neck. Do not push your chin hard to your chest.', levels: by(
      'Lying chin nods + Neck turns + Shoulder blade squeezes',
      'Chin tucks + Forehead press hold + Shoulder blade squeezes',
      'Front neck stretch + Neck turns + Doorway shoulder stretch',
      'Lying head lifts + Wall push-up plus + Face pull') },
    posterior: { who: 'A stiff, aching neck after screens or sleep: the upper trapezius, levator scapulae, and the small muscles under the skull.', avoid: 'Do not roll your head in full circles. See a doctor for a new strong headache, dizziness, or weak or numb arms or hands.', levels: by(
      'Neck turns + Lying chin nods + Shoulder rolls',
      'Chin tucks + Back-of-head press hold + Band pull-aparts',
      'Armpit look + Side neck stretch + Thread the needle',
      'All-fours head lifts + Shrugs with weights + Face-down Y raises') },
    lateral: { who: 'Pain on one side when you turn or tilt your head: scalenes, levator scapulae, or an irritated nerve that you feel in the arm.', avoid: 'Do not pull on your head. Numbness, tingling or weakness in the arm needs a check-up before you stretch.', levels: by(
      'Neck tilts + Shoulder rolls + Shoulder blade squeezes',
      'Side head press hold + Chin tucks + Wall slides',
      'Side neck stretch + Front neck stretch + Armpit look',
      'Side-lying head lifts + Shrugs with weights + Standing cable row') },
  },
  upperBack: {
    anterior: { who: 'Stiffness deep in the front of the spine, from sitting bent over. It is hard to straighten up or lean back.', avoid: 'Do not force the back bends. Pain in the chest, or trouble breathing, needs a doctor right away.', levels: by(
      'Side rib breathing + Seated back bends + Shoulder rolls',
      'Wall slides + Shoulder blade squeezes + Face-down chest lifts',
      'Foam roller extensions + Lying stick raises + Doorway shoulder stretch',
      'Face-down Y raises + Face pull + Overhead press') },
    posterior: { who: 'Aching or burning between the shoulder blades, from tired trapezius, rhomboid and long back muscles.', avoid: 'Do not stay bent forward for long. Pain after a fall, or at night with fever, needs a doctor.', levels: by(
      'Shoulder blade squeezes + Shoulder rolls + Cat-cow',
      'Band pull-aparts + Wall push-up plus + Bird dogs',
      'Thread the needle + Cat-cow + Self-hug stretch',
      'Standing cable row + Bent-over side raises + Face-down Y raises') },
    lateral: { who: 'A sharp or tight spot on the side when you twist, cough or breathe in: the muscles between the ribs, or the serratus.', avoid: 'Do not twist fast or lift heavy things to one side. A hard blow to the ribs needs a doctor.', levels: by(
      'Side rib breathing + Seated trunk turns + Shoulder blade squeezes',
      'Wall push-up plus + Bird dogs + Band pull-aparts',
      'Open book turns + Side child\'s pose + Thread the needle',
      'Lat pulldown + Push-ups on a bench + Standing cable row') },
  },
  lowerBack: {
    anterior: { who: 'A deep ache when you stand up after sitting. The psoas is tight, or a disc does not like long bending.', avoid: 'Do not sit long, and no sit-ups. Trouble with your bladder or bowels, or numbness between your legs, is an emergency.', levels: by(
      'Pelvic tilts + Face-down elbow prop + Lying glute squeezes',
      'Lying marches + Glute bridge + Bird dogs',
      'Half-kneeling hip stretch + Prone press-ups + Couch stretch',
      'Hip hinges + Hip thrusts + Deadlift with a weight') },
    posterior: { who: 'A pulled or stiff back after lifting: the long back muscles, the small multifidus, or the joints at the back.', avoid: 'Do not stay in bed. Move a little and often, but do not lift with a round back. After a hard fall, see a doctor.', levels: by(
      'Pelvic tilts + Lying knee rolls + Cat-cow',
      'Bird dogs + Glute bridge + Hip hinges',
      'Child\'s pose + Knee to chest + Lying knee rolls',
      'Deadlift with a weight + One-leg bridge + Single-leg deadlift') },
    lateral: { who: 'Pain on one side, or down into the leg. A disc or small joint can press on a nerve root that feeds the sciatic nerve.', avoid: 'Stop moves that send pain further down the leg. A weak or numb leg needs a doctor soon. Bladder trouble is an emergency.', levels: by(
      'Lying knee rolls + Pelvic tilts + Face-down elbow prop',
      'Lying marches + Bird dogs + Clamshells',
      'Side child\'s pose + Prone press-ups + Figure four stretch',
      'Short side plank + One-sided carry + Hip hikes') },
  },
};
