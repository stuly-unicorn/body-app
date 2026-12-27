// The recovery moves for the elbows, wrists, hands and upper arms. Same form as data/recovery.js, which joins them all.
//
// General advice, not a diagnosis. Sources: AAOS OrthoInfo (epicondylitis and carpal tunnel exercise programs), Cleveland Clinic (golfer's elbow),
// Mayo Clinic (nerve glides can irritate), Kaiser Permanente and Alberta Health (De Quervain, triceps and biceps tendinitis),
// Worcestershire Acute Hospitals NHS (TFCC: pressing holds first, weight through the hand last).
// Where they name no exact move or amount, it is a general starting point.
import { by } from './moves-by.js';
export const HOW = {
  // elbow and upper arm
  'Elbow bends': ['M', 'Stand or sit tall. Bend one elbow slowly with the palm up, then straighten it as far as is comfortable.', '10 slow times each side'],
  'Palm turns': ['M', 'Keep your elbow at your side, bent 90 degrees. Turn your palm slowly up, then slowly down.', '10 slow times each side'],
  'Biceps press hold': ['T', 'Bend one elbow 90 degrees, palm up. Push up gently against your other hand, without moving.', '10 seconds, 5 times each side'],
  'Triceps press hold': ['T', 'Bend one elbow 90 degrees and rest your forearm on a counter. Press it gently down, without moving.', '10 seconds, 5 times each side'],
  'Hammer curls': ['T', 'Hold light weights with your thumbs up. Curl without swinging, then lower slowly.', '3 sets of 8 each side'],
  'Reverse curls': ['T', 'Hold light weights with your palms facing back. Bend your elbows with the palms down and your wrists straight, then lower slowly.', '3 sets of 10'],
  'Wall biceps stretch': ['S', 'Put your palm on a wall behind you at shoulder height, arm straight. Turn your body away from it.', '30 seconds, 2 times each side'],
  'Overhead triceps stretch': ['S', 'Reach one hand down between your shoulder blades. Press gently on that elbow with your other hand.', '30 seconds, 2 times each side'],
  'Triceps pushdowns': ['T', 'Hold a high cable or band with your elbows at your sides. Press down until your arms are straight, then return slowly.', '3 sets of 10'],
  'Close-hand wall push-ups': ['T', 'Lean on a wall with your hands closer than your shoulders. Bend your elbows close to your body, then push back.', '3 sets of 10'],
  'Overhead triceps press': ['T', 'Hold a light weight behind your head, elbow pointing up. Straighten your arm, then lower over 3 counts.', '3 sets of 8 each side'],
  'Bent-over kickbacks': ['T', 'Lean forward with a flat back, upper arms along your body. Straighten your elbows behind you, then bend them slowly.', '3 sets of 10'],
  // forearm and wrist
  'Wrist-up hold': ['T', 'Rest your forearm on a table, palm down. Push the back of your hand up against your other hand, without moving.', '10 seconds, 5 times each side'],
  'Wrist-down hold': ['T', 'Rest your forearm on a table, palm up. Push your palm up against your other hand, without moving.', '10 seconds, 5 times each side'],
  'Side wrist press hold': ['T', 'Lay your forearm on a table with the thumb up. Press the little finger side of your hand gently into the table, without moving.', '10 seconds, 5 times each side'],
  'Slow wrist raises': ['T', 'Rest your forearm on a table, palm down, hand over the edge. Raise your hand, then lower it for 3 counts. Start without a weight.', 'Build up to 30 each side'],
  'Slow wrist curls': ['T', 'Rest your forearm on a table, palm up, hand over the edge. Curl a light weight up, then lower it for 3 counts.', 'Build up to 30 each side'],
  'Stop sign stretch': ['S', 'Hold one arm out as if saying stop. Pull that palm toward you with your other hand. Keep the elbow soft.', '15 seconds, 5 times each side'],
  'Palm-down wrist stretch': ['S', 'Hold one arm out, palm down, and let your hand hang. Pull it gently toward you.', '15 seconds, 5 times each side'],
  'Hammer turns': ['T', 'Hold a hammer with your elbow at your side. Turn it slowly from palm up to palm down and back. Hold it closer to the head to make it easier.', '2 sets of 10 each side'],
  'Hammer side lifts': ['T', 'Let your arm hang and hold a hammer with its head in front. Lift the head with your wrist only, then lower slowly.', '2 sets of 10 each side'],
  'Ball squeezes': ['T', 'Rest your forearm on a table and squeeze a soft ball or a rolled sock. Hold, then let go slowly.', '5 seconds, 10 times each side'],
  'Towel twists': ['T', 'Hold a rolled towel with both hands. Wring it slowly as if to squeeze water out, then twist the other way.', '10 times each way'],
  'Farmer carry': ['T', 'Hold a weight in each hand and walk slowly. Stand tall, squeeze the handles and keep your wrists straight.', '30 seconds, 3 times'],
  'Wrist bends': ['M', 'Rest your forearm on a table with your hand over the edge. Let the open hand move slowly up, then down.', '10 slow times each side'],
  'Wrist side tilts': ['M', 'Lay your forearm on a table, palm down. Move your hand slowly toward the thumb side, then toward the little finger.', '10 slow times each side'],
  'Dart throws': ['M', 'Rest your forearm on a table, palm half turned in. Bend your wrist back, then forward and down, as if you throw a dart in slow motion.', '10 slow times each side'],
  'Table hand rocks': ['T', 'Stand with both palms flat on a table. Shift your weight slowly over your hands, then back. Only as far as it does not hurt.', '2 sets of 10'],
  // hand and thumb
  'Tendon glides': ['M', 'Hold your hand up with straight fingers. Curl them from the tips into a soft fist, then straighten them again.', '10 slow times each side'],
  'Thumb to fingertips': ['M', 'Hold your hand up. Touch your thumb to the tip of each finger, one after the other, and open the hand in between.', '5 rounds each side'],
  'Finger lifts': ['T', 'Lay your hand flat on a table. Lift one finger at a time, then put it down slowly.', '10 rounds each side'],
  'Median nerve glide': ['M', 'Make a loose fist with a straight wrist. Open your hand, bend your wrist gently back and move the thumb away. Stop if it tingles more.', '5 slow times each side'],
  'Prayer stretch': ['S', 'Press your palms together in front of your chest. Lower your hands until your wrists stretch.', '30 seconds, 3 times'],
  'Reverse prayer stretch': ['S', 'Press the backs of your hands together, fingers pointing down. Raise your elbows a little.', '15 seconds, 3 times'],
  'Rubber band finger opens': ['T', 'Put a rubber band around all five fingertips. Spread your fingers against it, pause, then close slowly.', '3 sets of 10 each side'],
  'Thumb press hold': ['T', 'Lay your hand on its little finger side. Press your thumb gently up against your other hand, without moving.', '10 seconds, 5 times each side'],
  'Banded thumb lifts': ['T', 'Put a rubber band around your hand and thumb. Move the thumb away from the palm, then let it come back slowly.', '2 sets of 10 each side'],
  'Thumb-in wrist stretch': ['S', 'Close your fingers around your thumb, thumb side up. Let your hand tip slowly down, until the thumb side of the wrist stretches a little.', '15 seconds, 3 times each side'],
};
export const RECOVERY = {
  elbows: {
    anterior: { who: 'Pain in the crook of the elbow, usually the tendon of the biceps or the brachialis below it, from heavy pulling, curls or climbing.', avoid: 'No heavy lifting with the palm up while it hurts. A sudden pop, a bruise or a biceps that bunches up needs a doctor right away.', levels: by(
      'Elbow bends + Palm turns + Biceps press hold',
      'Slow biceps curls + Hammer curls + Ball squeezes',
      'Wall biceps stretch + Stop sign stretch + Palm turns',
      'Hammer turns + Reverse curls + Standing cable row') },
    lateral: { who: 'Tennis elbow: a sore tendon on the outer bump, mostly the ECRB. It hurts when you grip, lift with the palm down or turn a key.', avoid: 'Do not lift with a straight elbow and the palm down. Pick things up with the palm facing up instead.', levels: by(
      'Elbow bends + Wrist-up hold + Palm turns',
      'Slow wrist raises + Ball squeezes + Hammer turns',
      'Palm-down wrist stretch + Stop sign stretch + Wrist bends',
      'Towel twists + Reverse curls + Farmer carry') },
    posterior: { who: 'Pain at the elbow tip: the triceps tendon after pushing or dips, or a swollen bursa from leaning on it.', avoid: 'Do not lean on the elbow, and leave out dips and deep push-ups. A hot, red, swollen elbow tip needs a doctor.', levels: by(
      'Elbow bends + Triceps press hold + Shoulder blade squeezes',
      'Triceps pushdowns + Close-hand wall push-ups + Slow wrist raises',
      'Overhead triceps stretch + Cross-body stretch + Elbow bends',
      'Overhead triceps press + Bent-over kickbacks + Push-ups on a bench') },
    medial: { who: "Golfer's elbow: a sore flexor tendon on the inner bump, from gripping, throwing or climbing. The UCL and the ulnar nerve are here too.", avoid: 'Do not throw or grip hard while it hurts. A numb ring or little finger, or an elbow that feels loose, needs a check-up.', levels: by(
      'Elbow bends + Wrist-down hold + Palm turns',
      'Slow wrist curls + Ball squeezes + Hammer turns',
      'Stop sign stretch + Palm-down wrist stretch + Wrist bends',
      'Towel twists + Farmer carry + Hammer curls') },
  },
  hands: {
    anterior: { who: 'The palm side: tired finger flexors from gripping, or carpal tunnel, where the median nerve makes the thumb and first fingers tingle.', avoid: 'Do not sleep with bent wrists. See a doctor if the numbness stays or your thumb gets weak.', levels: by(
      'Tendon glides + Thumb to fingertips + Wrist bends',
      'Median nerve glide + Ball squeezes + Slow wrist curls',
      'Prayer stretch + Stop sign stretch + Tendon glides',
      'Farmer carry + Towel twists + Rubber band finger opens') },
    lateral: { who: 'The thumb side: De Quervain, where two thumb tendons rub in their tunnel, from phones, lifting or gaming.', avoid: 'Do not pinch or lift with the thumb out. Pain in the hollow below the thumb after a fall needs an X-ray, as the scaphoid can be broken.', levels: by(
      'Thumb to fingertips + Thumb press hold + Palm turns',
      'Banded thumb lifts + Hammer side lifts + Ball squeezes',
      'Thumb-in wrist stretch + Wrist side tilts + Prayer stretch',
      'Hammer turns + Rubber band finger opens + Farmer carry') },
    posterior: { who: 'The back of the hand: sore extensor tendons from typing or lifting, or a wrist that hurts when you lean on it.', avoid: 'Do not lean on a bent-back wrist while it hurts. Pain in the middle of the wrist that stays after a fall needs a check-up.', levels: by(
      'Wrist bends + Finger lifts + Wrist-up hold',
      'Slow wrist raises + Rubber band finger opens + Ball squeezes',
      'Reverse prayer stretch + Palm-down wrist stretch + Tendon glides',
      'Reverse curls + Towel twists + Table hand rocks') },
    medial: { who: 'The little finger side: the TFCC, a small cushion that gets hurt by a fall or by twisting, or the ECU tendon next to it.', avoid: 'Do not lean on the hand or twist hard with it tilted to the little finger. See a doctor if it clicks and hurts, or feels loose.', levels: by(
      'Palm turns + Side wrist press hold + Tendon glides',
      'Hammer turns + Ball squeezes + Slow wrist raises',
      'Dart throws + Wrist side tilts + Reverse prayer stretch',
      'Table hand rocks + Farmer carry + Towel twists') },
  },
  biceps: {
    anterior: { who: 'A strained or tired biceps, or its long tendon in the shoulder groove, from curls, pull-ups or carrying.', avoid: 'No heavy curls or pull-ups while it hurts. A pop, a big bruise or a biceps that bunches up needs a doctor right away.', levels: by(
      'Elbow bends + Biceps press hold + Pendulum swings',
      'Slow biceps curls + Hammer curls + Shoulder blade squeezes',
      'Wall biceps stretch + Doorway shoulder stretch + Palm turns',
      'Standing cable row + Hammer turns + Farmer carry') },
    lateral: { who: 'The outer side: the brachialis under the biceps, the outer triceps head, or the brachioradialis near the elbow.', avoid: 'Leave out heavy curls with the palm down or the thumb up while it hurts.', levels: by(
      'Elbow bends + Palm turns + Biceps press hold',
      'Hammer curls + Reverse curls + Slow wrist raises',
      'Palm-down wrist stretch + Wall biceps stretch + Overhead triceps stretch',
      'Farmer carry + Towel twists + Triceps pushdowns') },
    posterior: { who: 'A strained or sore triceps, from push-ups, dips or throwing.', avoid: 'Leave out dips and heavy presses while it hurts. If you cannot straighten your elbow against gravity, see a doctor.', levels: by(
      'Elbow bends + Triceps press hold + Table slides',
      'Triceps pushdowns + Close-hand wall push-ups + Band pull-aparts',
      'Overhead triceps stretch + Cross-body stretch + Towel behind-back stretch',
      'Overhead triceps press + Bent-over kickbacks + Push-ups on a bench') },
    medial: { who: 'The inner side: the short biceps head and the coracobrachialis, next to the nerves and vessels of the arm.', avoid: 'Do not press hard into the inner arm. Tingling in the hand, or a swollen, blue or cold arm, needs a doctor.', levels: by(
      'Pendulum swings + Elbow bends + Inward press hold',
      'Banded inward turns, arm + Slow biceps curls + Wall slides',
      'Doorway shoulder stretch + Wall biceps stretch + Median nerve glide',
      'Push-ups on a bench + Standing cable row + Hammer curls') },
  },
};
