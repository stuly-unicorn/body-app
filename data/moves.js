// The suggested moves of every body section. To add one, copy a line and change the words.
//
//   strengthen  moves for the small muscles that keep this part steady
//   stretch     stretches
//   [name, what it reaches, how to do it, how much]
//
// Most amounts and instructions follow the conditioning programs of the American Academy of Orthopaedic Surgeons (orthoinfo.aaos.org).
export const MOVES = {
  neck: {
    strengthen: [['Chin tucks', 'Deep muscles in the front of the neck', 'Sit tall and slide your chin straight back, as if making a double chin. Keep your eyes level.', '10 times, hold each for 5 seconds']],
    stretch: [
      ['Side neck stretch', 'Side of the neck and top of the shoulder', 'Tilt one ear toward your shoulder. Rest your hand on your head for a little weight, without pulling.', '30 seconds, 2 times each side'],
      ['Armpit look', 'Back of the neck, down to the shoulder blade', 'Turn your head halfway to one side, then look down toward your armpit. Let your hand rest on the back of your head.', '30 seconds, 2 times each side'],
    ],
  },
  shoulders: {
    strengthen: [['Rotator cuff turns', 'Rotator cuff', 'Hold a band or cable with your elbow bent and tucked at your side, then turn your forearm outward. Once that is easy, do it with your elbow raised to shoulder height.', '3 sets of 8 each side']],
    stretch: [
      ['Doorway shoulder stretch', 'Front of the shoulder and chest', 'Rest your forearm on a door frame, elbow at shoulder height. Step forward and turn away until the front of your shoulder stretches.', '30 seconds, 3 times each side'],
      ['Cross-body stretch', 'Back of the shoulder', 'Relax your shoulders. Pull one arm across your chest, holding it by the upper arm.', '30 seconds, 3 times each side'],
    ],
  },
  upperBack: {
    strengthen: [['Band pull-aparts', 'Muscles between the shoulder blades', 'Hold a light band in front of you at shoulder height. Pull it apart until your shoulder blades squeeze together, then return slowly.', '3 sets of 10']],
    stretch: [
      ['Thread the needle', 'Middle of the back and back of the shoulder', 'On hands and knees, slide one arm under your body, palm up, until that shoulder and your head rest on the floor.', '30 seconds, 2 times each side'],
      ['Cat-cow', 'The whole spine', 'On hands and knees, round your back up like a cat. Then let your belly sink and lift your chest.', '10 slow breaths'],
    ],
  },
  chest: {
    strengthen: [['Push-up plus', 'Muscle that holds the shoulder blade to the ribs', 'Stand in a push-up against a wall, arms straight. Push a little further so your shoulder blades spread apart, then let them come together. Move to the floor when it is easy.', '3 sets of 10']],
    stretch: [
      ['Hands-behind-back stretch', 'Chest and front of the shoulders', 'Clasp your hands behind your back and straighten your arms. Lift them a little while your chest stays open.', '30 seconds, 3 times'],
      ['Floor chest opener', 'Chest', 'Lie on a rolled towel or foam roller along your spine. Open your arms wide, palms up, and let them sink.', '1 minute'],
    ],
  },
  biceps: {
    strengthen: [['Hammer curls', 'Deep muscle under the biceps', 'Hold light weights with your thumbs up. Curl without swinging, then lower slowly.', '3 sets of 8 each side']],
    stretch: [
      ['Wall biceps stretch', 'Biceps and front of the shoulder', 'Put your palm on a wall behind you at shoulder height, arm straight. Turn your body away from it.', '30 seconds, 2 times each side'],
      ['Overhead triceps stretch', 'Triceps', 'Reach one hand down between your shoulder blades. Press gently on that elbow with your other hand.', '30 seconds, 2 times each side'],
    ],
  },
  elbows: {
    strengthen: [['Slow wrist raises', 'Forearm muscles that hold on to the elbow', 'Rest your forearm on a table, palm down, hand over the edge. Raise your hand, then lower it for 3 counts. Start without a weight.', 'Build up to 30 each side']],
    stretch: [
      ['Stop sign stretch', 'Inside of the forearm', 'Hold one arm out as if saying stop. Pull that palm toward you with your other hand. Keep the elbow soft.', '15 seconds, 5 times each side'],
      ['Palm-down wrist stretch', 'Outside of the forearm', 'Hold one arm out, palm down, and let your hand hang. Pull it gently toward you.', '15 seconds, 5 times each side'],
    ],
  },
  hands: {
    strengthen: [['Rubber band finger opens', 'Small muscles that open the hand', 'Put a rubber band around all five fingertips. Spread your fingers against it, pause, then close slowly.', '3 sets of 10 each side']],
    stretch: [
      ['Prayer stretch', 'Palms and inside of the wrists', 'Press your palms together in front of your chest. Lower your hands until your wrists stretch.', '30 seconds, 3 times'],
      ['Reverse prayer stretch', 'Backs of the hands and wrists', 'Press the backs of your hands together, fingers pointing down. Raise your elbows a little.', '15 seconds, 3 times'],
    ],
  },
  core: {
    strengthen: [['Dead bug', 'Deep belly muscles', 'Lie on your back, arms up, knees bent above your hips. Lower one arm and the opposite leg while your lower back stays on the floor.', '3 sets of 8 each side']],
    stretch: [
      ['Cobra stretch', 'Front of the belly', 'Lie on your stomach, hands under your shoulders. Press your chest up while your hips stay on the floor.', '20 seconds, 3 times'],
      ['Standing side bend', 'Side of the belly', 'Reach one arm overhead and lean to the other side. Do not twist or lean forward.', '30 seconds, 2 times each side'],
    ],
  },
  lowerBack: {
    strengthen: [['Bird dog', 'Small muscles along the spine', 'On hands and knees, tighten your belly. Reach one arm forward and the opposite leg back, with a flat back.', '5 times each side, hold for 15 seconds']],
    stretch: [
      ["Child's pose", 'Lower back', 'Kneel, sit back on your heels and reach your arms forward along the floor. Breathe into your back.', '30 seconds, 3 times'],
      ['Knee to chest', 'Lower back and buttocks', 'Lie on your back and pull one knee toward your chest. Keep your lower back on the floor.', '30 seconds, 3 times each side'],
    ],
  },
  hips: {
    strengthen: [['Clamshells', 'Small muscles on the side of the hip', 'Lie on your side, knees bent, feet together. Lift your top knee without rolling back, hold for 5 seconds, then lower slowly.', '10 to 15 each side']],
    stretch: [
      ['Pigeon pose', 'Outside of the hip and deep glutes', 'From hands and knees, bring one knee forward and turn that shin across. Slide the other leg straight back. If your knee hurts, do the figure four under Glutes.', '30 seconds, 2 times each side'],
      ['Half-kneeling hip stretch', 'Front of the hip', 'Kneel on one knee, other foot in front. Tuck your tailbone, squeeze that glute and shift forward a little.', '30 seconds, 3 times each side'],
    ],
  },
  glutes: {
    strengthen: [['Side-lying leg raises', 'Side glute, which keeps the pelvis level', 'Lie on your side, bottom leg bent, top leg straight. Raise the top leg, hold for 5 seconds, then lower slowly. Do not turn it.', '8 times each side']],
    stretch: [
      ['Figure four stretch', 'Glutes and deep hip muscles', 'Lie on your back and cross one ankle over the other knee. Pull that thigh toward your chest.', '30 seconds, 2 times each side'],
      ['Pigeon pose', 'Glutes and outside of the hip', 'From hands and knees, bring one knee forward and turn that shin across. Slide the other leg straight back. If your knee hurts, do the figure four instead.', '30 seconds, 2 times each side'],
    ],
  },
  quads: {
    strengthen: [['Straight-leg raises', 'Front thigh muscles that steady the kneecap', 'Lie back on your elbows, one knee bent. Tighten the straight leg and lift it a hand or two off the floor. Hold for 5 seconds.', '3 sets of 10 each side']],
    stretch: [
      ['Standing quad stretch', 'Front of the thigh', 'Hold on to a wall. Pull one heel toward your buttock, with your knees together and your back straight.', '30 seconds, 3 times each side'],
      ['Couch stretch', 'Front of the thigh and hip', 'Kneel with your back foot up on a couch and a cushion under that knee. Put your other foot in front and slowly raise your chest.', '30 seconds, 2 times each side'],
    ],
  },
  hamstrings: {
    strengthen: [['Single-leg deadlift', 'Hamstrings and the small muscles that balance you', 'Stand on one leg with a soft knee and a hand near a wall. Hinge at the hip with a flat back while the other leg swings back. Start without a weight.', '3 sets of 8 each side']],
    stretch: [
      ['Lying towel stretch', 'Back of the thigh', 'Lie on your back with a towel around one thigh. Straighten that leg and pull it gently toward you.', '30 seconds, 3 times each side'],
      ['Seated one-leg reach', 'Back of the thigh and knee', 'Sit with one leg straight and the other bent. Lean forward from your hips with a long back.', '30 seconds, 3 times each side'],
    ],
  },
  knees: {
    strengthen: [['Banded knee straightening', 'Inner thigh muscle that guides the kneecap', 'Loop a band around something solid in front of you and behind your knee. Start with that knee slightly bent, then press it straight and squeeze.', '3 sets of 10 each side']],
    stretch: [
      ['Heel slides', 'Bending range of the knee', 'Lie on your back and slide one heel toward your buttock as far as is comfortable. Slide it back out.', '10 slow times each side'],
      ['Crossed-leg side stretch', 'Outside of the thigh, down to the knee', 'Stand beside a wall and cross the leg closest to it behind the other one. Lean that hip toward the wall.', '30 seconds, 3 times each side'],
    ],
  },
  calves: {
    strengthen: [['Bent-knee calf raises', 'Deep calf muscle', 'Hold on to a wall and keep both knees slightly bent. Raise your heels, then lower them slowly.', '2 sets of 10']],
    stretch: [
      ['Wall calf stretch', 'Big calf muscle', 'Face a wall with one leg back, knee straight and heel down. Press your hips toward the wall.', '30 seconds, 3 times each side'],
      ['Bent-knee calf stretch', 'Deep calf muscle and Achilles tendon', 'Stand the same way, but bend the back knee. Keep both heels on the floor.', '30 seconds, 3 times each side'],
    ],
  },
  ankles: {
    strengthen: [['Banded ankle turns', 'Small muscles that stop the ankle from rolling', 'Sit with your legs straight and a band around both feet. Turn one foot outward against it. Then cross your feet and turn it inward.', '3 sets of 10 each way, each side']],
    stretch: [
      ['Toe pull stretch', 'Sole of the foot', 'Rest one ankle on the other knee. Pull your toes back toward your shin until the sole stretches.', '10 seconds, 10 times each side'],
      ['Seated towel stretch', 'Back of the ankle and calf', 'Sit with one leg straight and a towel around the ball of that foot. Pull the towel toward you.', '30 seconds, 3 times each side'],
    ],
  },
};
