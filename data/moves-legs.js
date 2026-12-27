// The recovery moves for the thighs, calves and glutes. Same form as data/recovery.js, which joins them all.
//
// General advice, not a diagnosis. Sources: AAOS OrthoInfo (Hamstring Muscle Injuries, Muscle Strains in the Thigh, Knee Conditioning Program), HSS (hamstring strain),
// NHS leaflets on calf muscle tears (Worcestershire Acute Hospitals, Whittington Health, Leicester's Hospitals, NHS Lothian),
// East Sussex Healthcare NHS Trust and Ohio State Wexner Medical Center (side of the hip), and Towson Sports Medicine (shin splints).
// Where they name no exact move or amount, it is a general starting point.
import { by } from './moves-by.js';
export const HOW = {
  'Short-arc knee lifts': ['T', 'Sit or lie back with a rolled towel under one knee. Lift that heel until the knee is straight, hold, then lower slowly.', '5 seconds, 10 times each side'],
  'Seated knee straightening': ['T', 'Sit tall on a chair. Straighten one knee slowly, squeeze the front of your thigh, then lower over 3 counts.', '3 sets of 10 each side'],
  'Step-ups': ['T', 'Put one whole foot on a low step. Push through that heel until you stand on it, then step back down slowly.', '3 sets of 8 each side'],
  'Kneeling lean-backs': ['T', 'Kneel on something soft. Lean back slowly with a straight line from knees to head, only as far as you can control, then come up.', '3 sets of 6'],
  'Outer thigh rolling': ['M', 'Lie on your side with a foam roller under the outside of your thigh. Use your top foot and your arm to roll slowly between hip and knee.', '1 minute each side'],
  'Sliding leg curls': ['T', 'Lie on your back with your heels on a towel on a smooth floor. Lift your hips and pull your heels in, then slide them out slowly.', '3 sets of 6'],
  'Cross-body towel stretch': ['S', 'Lie on your back with a towel around one raised thigh, knee nearly straight. Let that leg drift across your body until the outer back stretches.', '30 seconds, 3 times each side'],
  'Wide-leg forward fold': ['S', 'Stand with your feet wide apart and your knees soft. Push your hips back and fold forward with a long back.', '30 seconds, 3 times'],
  'Calf foam rolling': ['M', 'Sit with one calf on a foam roller and your hands behind you. Lift your hips a little and roll slowly between ankle and knee.', '1 minute each side'],
  'Kneeling shin stretch': ['S', 'Kneel with the tops of your feet flat on the floor. Sit back slowly toward your heels until your shins stretch.', '20 seconds, 3 times'],
  'Bent-knee one-leg raises': ['T', 'Stand on one leg with a slightly bent knee and hold on to something. Raise your heel, then lower it over 3 counts.', '3 sets of 10 each side'],
  'Wall sit heel raises': ['T', 'Slide down a wall until your knees are bent. Stay there, lift both heels, then lower them slowly.', '3 sets of 10'],
  'Donkey kicks': ['T', 'On hands and knees, keep one knee bent and push that foot toward the ceiling. Do not arch your lower back.', '3 sets of 10 each side'],
  'Fire hydrants': ['T', 'On hands and knees, lift one bent knee out to the side. Keep your back level, pause, then lower slowly.', '3 sets of 10 each side'],
  'Seated figure four': ['S', 'Sit on a chair with one ankle on the other knee. Lean forward from your hips with a long back.', '30 seconds, 3 times each side'],
  'Seated nerve glides': ['M', 'Sit slumped with your chin down. Straighten one knee while you look up, then bend it while you look down. Stop before it tingles.', '10 slow times each side'],
  'Seated glute twist': ['S', 'Sit with one leg straight and the other foot crossed over it. Hug that knee and turn your chest toward it.', '30 seconds, 2 times each side'],
  'Face-down leg lifts': ['T', 'Lie on your front. Squeeze one buttock and lift that straight leg a little, hold, then lower. Keep your hips on the floor.', '3 seconds, 10 times each side'],
};
export const RECOVERY = {
  quads: {
    anterior: { who: 'A strain of the rectus femoris from sprinting or kicking, a bruise from a knock, or tired quads after squats and hills.', avoid: 'While it is freshly hurt, do not sprint, kick or pull your heel to your buttock. Do not massage a fresh, deep bruise.', levels: by(
      'Quad sets + Heel slides + Short-arc knee lifts',
      'Straight-leg raises + Seated knee straightening + Mini squats',
      'Standing quad stretch + Couch stretch + Thigh foam rolling',
      'Squats with a weight + Forward lunges + Kneeling lean-backs') },
    lateral: { who: 'A tight or strained vastus lateralis, the big outer quad, or a sore IT band that lies on top of it.', avoid: 'Do not roll right on the outer hip bone or the outer knee, and skip long downhill runs while it is sore.', levels: by(
      'Quad sets + Outer thigh press + Heel slides',
      'Side-lying leg raises + Wall sit + Mini squats',
      'Outer thigh rolling + Side-lying quad stretch + Crossed-leg side stretch',
      'Step-ups + Slow step-downs + Banded side steps') },
    posterior: { who: 'Pain at the back of the thigh is not your quads. It is most often a hamstring, so these are hamstring moves.', avoid: 'Do not stretch a freshly pulled hamstring. Pain or tingling that runs below the knee needs a check-up.', levels: by(
      'Heel digs + Thigh squeezes + Lying glute squeezes',
      'Two-leg bridge + Standing leg curls + Hip hinges',
      'Lying towel stretch + Seated one-leg reach + Lying leg straightening',
      'Single-leg deadlift + Bridge walk-outs + Nordic lowers') },
    medial: { who: 'A weak or sore vastus medialis (VMO), which steadies the kneecap, or the sartorius and adductors that run beside it.', avoid: 'While it is freshly hurt, do not let the knee fall inward, and do not spread your legs wide.', levels: by(
      'Quad sets + Knee ball squeezes + Short-arc knee lifts',
      'Straight-leg raises + Banded knee straightening + Side-lying inner leg lifts',
      'Butterfly stretch + Standing quad stretch + Side leg swings',
      'Slow step-downs + Side lunges + Step-ups') },
  },
  hamstrings: {
    anterior: { who: 'Pain at the front of the thigh is not your hamstrings. It is most often the quads, so these are quad moves.', avoid: 'While it is freshly hurt, do not kick, sprint or pull your heel to your buttock.', levels: by(
      'Quad sets + Heel slides + Knee lift holds',
      'Straight-leg raises + Seated knee straightening + Standing marches',
      'Standing quad stretch + Half-kneeling hip stretch + Thigh foam rolling',
      'Forward lunges + Step-ups + Kneeling lean-backs') },
    lateral: { who: 'The biceps femoris, the outer hamstring. It is the one that tears most often in a sprint.', avoid: 'Do not stretch it while it is freshly hurt. A sore spot at the outer knee after a twist needs a check-up.', levels: by(
      'Heel digs + Pelvic tilts + Heel slides',
      'Two-leg bridge + Standing leg curls + Hip hinges',
      'Cross-body towel stretch + Heel-on-step stretch + Lying leg straightening',
      'Sliding leg curls + Single-leg deadlift + Nordic lowers') },
    posterior: { levels: by(
      { goal: 'Wake the muscle up gently, and keep everything around it working.', avoid: 'Do not stretch your hamstrings yet, and do not run.', next: 'You walk normally, and pressing your heel down does not hurt.',
      moves: 'Heel digs + Pelvic tilts + Face-down glute squeezes + Thigh squeezes + Pillow squeezes' },
      { goal: 'Build strength step by step, and learn to lower slowly.', avoid: 'Do not sprint or kick hard yet. Work should not hurt.', next: 'You can bend your knee against light pressure without pain.',
      moves: 'Two-leg bridge + Standing leg curls + Hip hinges + Mini squats + Bird dogs' },
      { goal: 'Get the full length back, with stretches that never hurt.', avoid: 'Do not bounce, and do not push into pain.', next: 'Both legs straighten equally far, and nothing pulls.',
      moves: 'Lying towel stretch + Seated one-leg reach + Heel-on-step stretch + Lying leg straightening + Walking toe scoops' },
      { goal: 'Make them strong while they are long, so they do not tear in a sprint.', avoid: 'Add weight and speed slowly, not both in the same week.', next: 'Stay here. Slow lowering is what keeps them safe.',
      moves: 'Nordic lowers + Single-leg deadlift + One-leg bridge + Bridge walk-outs + Deadlift with a weight' }),
      who: 'A pulled or tight hamstring in the middle of the thigh, or its tendon at the sit bone.', avoid: 'Do not push into pain. A pop with a big bruise needs a check-up.' },
    medial: { who: 'The semitendinosus and semimembranosus, the two inner hamstrings, often hurt by high kicks and splits, or the adductor magnus next to them.', avoid: 'While it is freshly hurt, do not kick high or do splits, and do not stretch it yet.', levels: by(
      'Heel digs + Pillow squeezes + Heel slides',
      'Two-leg bridge + Standing leg curls + Side-lying inner leg lifts',
      'Wide-leg forward fold + Butterfly stretch + Lying towel stretch',
      'Sliding leg curls + Side lunges + Deadlift with a weight') },
  },
  calves: {
    anterior: { who: 'Tight or overworked shin muscles (tibialis anterior and the toe extensors) after running, hills or hard ground.', avoid: 'One sore point on the shin bone can be a stress fracture: stop running and see a doctor. Severe tightness or numbness needs help at once.', levels: by(
      'Ankle pumps + Ankle circles + Foot wipers',
      'Toe raises + Banded toe pulls + Two-leg heel raises',
      'Kneeling shin stretch + Top-of-foot stretch + Wall calf stretch',
      'Heel walks + Slow step-downs + Easy rope skips') },
    lateral: { who: 'Sore peroneals, the outer shin muscles, or the outer head of the calf. Common after rolling the ankle.', avoid: 'While it is freshly hurt, do not turn the foot inward, and stay off slanted ground.', levels: by(
      'Ankle pumps + Outward wall press + Seated heel raises',
      'Banded outward turns + Side-lying foot lifts + Two-leg heel raises',
      'Towel outer ankle stretch + Wall calf stretch + Calf foam rolling',
      'One-leg heel raises + Cushion balance + Side-to-side hops') },
    posterior: { who: 'A pulled or tight calf. The gastrocnemius works with a straight knee, the deeper soleus with a bent one.', avoid: 'A swollen, warm or red calf can be a blood clot: see a doctor the same day. Do not stretch or massage a fresh tear.', levels: by(
      'Ankle pumps + Ankle circles + Seated heel raises',
      'Two-leg heel raises + Bent-knee calf raises + Heel-toe rocks',
      'Wall calf stretch + Bent-knee calf stretch + Calf foam rolling + Seated towel stretch',
      'One-leg heel raises + Bent-knee one-leg raises + Weighted calf raises + Easy rope skips') },
    medial: { who: 'The inner calf, where most calf tears happen, or shin splints: an ache along the inner edge of the shin bone.', avoid: 'Do not run through shin pain. If it hurts at one small spot, at night or while resting, see a doctor.', levels: by(
      'Ankle pumps + Sole-to-sole press + Towel scrunches',
      'Banded inward turns + Arch lifts + Bent-knee calf raises',
      'Bent-knee calf stretch + Calf foam rolling + Foot wipers',
      'Wall sit heel raises + Hip hikes + Toe walking') },
  },
  glutes: {
    anterior: { who: 'Pain in the front crease of the hip: tight hip flexors that switch the glutes off, or the TFL doing their work.', avoid: 'While it is freshly hurt, do not kick or stretch the leg behind you. Deep pinching in the groin needs a check-up.', levels: by(
      'Lying glute squeezes + Pelvic tilts + Knee lift holds',
      'Glute bridge + Standing marches + Face-down leg lifts',
      'Half-kneeling hip stretch + Couch stretch + Front leg swings',
      'Hip thrusts + Forward lunges + Banded knee drives') },
    lateral: { who: 'The gluteus medius and minimus, which keep your pelvis level. They hurt on the outer hip, often at night.', avoid: 'Do not cross your legs, hang on one hip, or stretch the leg across your body. That presses on the sore tendon.', levels: by(
      'Leg push-out holds + Outer thigh press + Lying glute squeezes',
      'Clamshells + Side-lying leg raises + Fire hydrants',
      'All-fours rock-backs + All-fours hip circles + Half-kneeling hip stretch',
      'Hip hikes + Banded side steps + Single-leg deadlift') },
    posterior: { who: 'A weak, tight or strained gluteus maximus, the muscle that pushes you up stairs and out of a chair.', avoid: 'If the sit bone itself hurts, leave out deep forward bends and long sitting on hard chairs.', levels: by(
      'Lying glute squeezes + Pelvic tilts + All-fours rock-backs',
      'Glute bridge + Donkey kicks + Face-down leg lifts',
      'Figure four stretch + Pigeon pose + Knee to opposite shoulder',
      'Hip thrusts + Step-ups + Single-leg deadlift') },
    medial: { who: 'Deep pain close to the tailbone: the piriformis and the small rotators, sometimes pressing on the sciatic nerve.', avoid: 'Do not sit on a wallet or for hours. Numbness, weakness or trouble with your bladder or bowels needs a doctor at once.', levels: by(
      'Lying glute squeezes + Pelvic tilts + Heel slides',
      'Clamshells + Glute bridge + Seated nerve glides',
      'Seated figure four + Seated glute twist + Figure four rocks',
      'One-leg bridge + Banded side steps + Bird dogs') },
  },
};
