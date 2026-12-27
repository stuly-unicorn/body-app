// The brain lessons, at three levels: Simple, First year and Medicine. js/learn.js shows them, and the shape of a lesson is explained in data/learn-kidneys.js.
// The pictures are always the healthy brain, never the person's own. Sources are at the bottom.
const PIC = { organ: () => import('../art/learn/brain-organ.js'), near: () => import('../art/learn/brain-neuron.js'), cell: () => import('../art/learn/brain-synapse.js') };
// The same picture with fewer names, for level 1. more: what else the picture is told. hits: another way to find the part under a finger
const only = (load, ids, more = {}, hits = 'hit') => async () => { const m = await load(); return { W: m.W, H: m.H, parts: Object.fromEntries(ids.map((id) => [id, m.parts[id]])), draw: (o) => m.draw({ ...o, ...more }), hit: (x, y, s) => { const id = m[hits](x, y, s); return ids.includes(id) ? id : null; } }; };

// ---- 1: no knowledge ------------------------------------------------------------------------------------------------------------------------------
const SIMPLE = [
  {
    place: 'organ', tab: 'Brain', title: 'What the brain does', legend: [], spot: [160, 72], dims: true, load: only(PIC.organ, ['frontal', 'parietal', 'temporal', 'occipital', 'cerebellum', 'stem'], { simple: true }, 'hitFew'),
    labels: { frontal: [92, 100, 'c'], parietal: [222, 88, 'c'], temporal: [138, 192, 'c'], occipital: [268, 142, 'c'], cerebellum: [252, 226, 'c'], stem: [190, 270, 'l'] },
    parts: [['frontal', 'Think and move'], ['parietal', 'Feel'], ['temporal', 'Hear and\nremember'], ['occipital', 'See'], ['cerebellum', 'Balance'], ['stem', 'Breathing']],
    steps: [
      ['frontal', 'The front thinks and moves you', 'You see a brain from its left side, so the face would be on the left. The front makes plans and decisions. A strip at its back sends the orders to your muscles. Watch them run down.'],
      ['parietal', 'Here you feel touch', 'Signals from your skin arrive here. Each half of the brain feels and moves the opposite side of the body.'],
      ['temporal', 'Here you hear and remember', 'Sounds arrive in this part. Deep inside it, new memories are made.'],
      ['occipital', 'The back of the brain sees', 'What your eyes pick up travels all the way to the back. Only there does it become a picture.'],
      ['cerebellum', 'The small brain keeps you steady', 'It makes your movements smooth and helps you keep your balance.'],
      ['stem', 'The stem keeps you alive', 'It controls breathing, heartbeat and sleep, and you never have to think about it. It also joins the brain to the spinal cord.'],
    ],
    quiz: [['Which part turns signals from the eyes into a picture?', ['occipital'], 'The back of the brain.'], ['Which part helps you keep your balance?', ['cerebellum'], 'The small brain at the back, below the rest.'], ['Which part keeps you breathing while you sleep?', ['stem'], 'The stem. It works day and night.']],
  },
  {
    place: 'near', tab: 'Neuron', title: 'One brain cell', legend: [['Signal', '#ffd870']], spot: [193, 225], dims: true, load: only(PIC.near, ['dendrite', 'soma', 'myelin', 'node', 'terminal', 'astro']),
    labels: { dendrite: [66, 30, 'c'], soma: [70, 112, 'c'], myelin: [150, 140, 'c'], node: [232, 70, 'c'], terminal: [206, 256, 'r'], astro: [88, 244, 'c'] },
    parts: [['dendrite', 'Branches'], ['soma', 'Cell body'], ['myelin', 'Wrapping'], ['node', 'Gap'], ['terminal', 'Endings'], ['astro', 'Helper cell']],
    steps: [
      ['dendrite', 'Branches listen', 'Your brain has about 86 billion cells like this one, called neurons. Their branches pick up signals from other neurons.'],
      ['soma', 'The cell body decides', 'All the signals meet here. If they are strong enough together, the cell sends a signal of its own.'],
      ['myelin', 'A wrapped wire', 'The signal runs along a thin wire. Other cells have wrapped it in a fatty layer, like the plastic around a cable. Here it is cut open so you can see the wire inside.'],
      ['node', 'The signal jumps', 'Between two pieces of wrapping is a small gap. The signal jumps from gap to gap, and that makes it very fast. It is slowed down here so you can follow it.'],
      ['terminal', 'The endings pass it on', 'At the end the wire splits. Each ending almost touches the next cell, in pink, and hands the signal over.'],
      ['astro', 'Helpers keep it running', 'Neurons do not work alone. Star-shaped helper cells sit between them and the blood vessels and keep everything around the neurons in order.'],
    ],
    quiz: [['Where do signals from other cells come in?', ['dendrite'], 'Through the branches.'], ['What wraps the wire, like the plastic around a cable?', ['myelin'], 'The fatty wrapping.'], ['Where is the signal handed to the next cell?', ['terminal'], 'At the endings.']],
  },
  {
    place: 'cell', tab: 'Synapse', title: 'How two cells talk', legend: [['Messenger', '#ff8848'], ['Salt', '#f8c43c']], dims: true, load: only(PIC.cell, ['axon', 'vesicle', 'cleft', 'receptor', 'post']),
    labels: { axon: [190, 16, 'r'], vesicle: [132, 50, 'c'], cleft: [246, 139, 'r'], receptor: [224, 168, 'c'], post: [166, 220, 'c'] },
    parts: [['axon', 'Signal comes in'], ['vesicle', 'Tiny packets'], ['cleft', 'Gap'], ['receptor', 'Doors'], ['post', 'Next cell']],
    steps: [
      ['axon', 'A signal arrives', 'This is the end of one brain cell, seen from very close. The signal comes from above, as a small wave of electricity.'],
      ['vesicle', 'Tiny packets open', 'The ending is full of packets with a messenger inside. When the signal arrives, some of them open and let it out.'],
      ['cleft', 'It crosses the gap', 'The two cells do not touch. The messenger drifts across the gap in much less than the blink of an eye.'],
      ['receptor', 'It opens doors', 'The messenger fits into doors on the next cell. They open and salt flows in.'],
      ['post', 'The next cell reacts', 'The salt changes the electricity in the next cell. If enough doors open, it sends a signal too. Then the messenger is cleared away, and everything is ready again.'],
    ],
    quiz: [['Where is the messenger stored?', ['vesicle'], 'In tiny packets in the first cell.'], ['What does the messenger drift across?', ['cleft'], 'The gap between the two cells.'], ['What does the messenger open?', ['receptor'], 'Doors in the next cell. Salt then flows in.']],
  },
];

// ---- 2: first year ---------------------------------------------------------------------------------------------------------------------------------
const FIRST = [
  {
    place: 'organ', tab: 'Brain', title: 'The left hemisphere', legend: [['Frontal', '#5c8cf0'], ['Parietal', '#3cc890'], ['Temporal', '#f070b0'], ['Occipital', '#38b8e8']], middle: 'Numbers', spot: [160, 72], dims: true, load: PIC.organ,
    key: 'block', start: null, before: 'Blocked:', choices: [[null, 'None'], ['aca', 'ACA'], ['mca', 'MCA'], ['pca', 'PCA']],
    note: (b) => ({
      null: 'You see the brain from its left side, so the face would be on the left. Tap the motor cortex to see its signals run down. The switch closes one artery and shows roughly which area loses its blood, which is a stroke.',
      aca: 'Anterior cerebral artery: the inner side and the upper edge. Typical signs: weakness and numbness of the opposite leg, while the arm and face are usually spared.',
      mca: 'Middle cerebral artery: most of the outer side. Typical signs: weakness and numbness of the opposite face and arm and, on the left in most people, trouble with language (aphasia).',
      pca: 'Posterior cerebral artery: the occipital lobe and the underside of the temporal lobe. Typical sign: loss of the opposite half of the visual field.',
    })[b],
    numbers: 'The numbers are Brodmann areas. The primary visual cortex, area 17, is mostly on the inner side, so you cannot see it here. The brain is about 2% of body weight, but uses about 20% of the oxygen at rest. It has about 86 billion neurons.',
    labels: { frontal: [80, 84, 'c'], motor: [136, 14, 'c'], sensory: [250, 30, 'c'], parietal: [240, 78, 'c'], temporal: [130, 194, 'c'], occipital: [270, 146, 'c'], broca: [102, 128, 'c'], wernicke: [204, 166, 'c'], cerebellum: [250, 236, 'c'], stem: [194, 276, 'l'] },
    chips: () => [['4', 160, 72, 'c'], ['3, 1, 2', 188, 94, 'c'], ['44, 45', 113, 146, 'c'], ['22', 206, 148, 'c'], ['18, 19', 272, 146, 'c'], ['41, 42', 162, 166, 'c'], ['9, 46', 84, 88, 'c'], ['39, 40', 226, 118, 'c'], ['5, 7', 224, 62, 'c']],
    parts: [
      ['frontal', 'Frontal lobe', 'Frontal lobe', 'Planning, decisions, social behavior and movement. Its front part, the prefrontal cortex, shapes the personality.', () => [['Behind it', 'the central sulcus'], ['Damage', 'changes in personality, poor judgment']]],
      ['motor', 'Motor cortex', 'Primary motor cortex (precentral gyrus)', 'Starts voluntary movements on the opposite side of the body. The foot and lower leg are on the inner side, the trunk is at the top, the hand and face are lower down on the outer side.', () => [['Brodmann area', '4'], ['Pathway', 'corticospinal tract'], ['Crosses', '85 to 90% in the lower medulla']]],
      ['sensory', 'Sensory cortex', 'Primary somatosensory cortex (postcentral gyrus)', 'Receives touch, pain, temperature and body position from the opposite side, by way of the thalamus. It lies just behind the central sulcus.', () => [['Brodmann areas', '3, 1, 2'], ['Body map', 'much like that of the motor cortex']]],
      ['parietal', 'Parietal lobe', 'Parietal lobe', 'Body sensation, attention and space. It combines what you feel and see.', () => [['Damage on the right', 'often neglect: the left side is ignored']]],
      ['temporal', 'Temporal lobe', 'Temporal lobe', 'Hearing, language and memory. The hippocampus lies deep inside it and is needed to form new memories.', () => [['Hearing', 'areas 41 and 42'], ['Above it', 'the lateral sulcus']]],
      ['occipital', 'Occipital lobe', 'Occipital lobe', 'Vision. Each side receives the opposite half of the visual field.', () => [['Primary visual cortex', 'area 17, mostly on the inner side']]],
      ['broca', 'Broca', 'Broca’s area', 'Production of speech. In most people it is on the left. After damage, speech is slow and halting, but understanding is mostly kept.', () => [['Brodmann areas', '44, 45'], ['Damage', 'nonfluent aphasia']]],
      ['wernicke', 'Wernicke', 'Wernicke’s area', 'By the classic view, understanding of language. After damage, speech is fluent but makes little sense, and the person often does not notice.', () => [['Brodmann area', 'back part of 22'], ['Damage', 'fluent aphasia']]],
      ['cerebellum', 'Cerebellum', 'Cerebellum', 'Coordinates movement and keeps balance and muscle tone. It cannot start a movement by itself.', () => [['Share of the neurons', 'about 80% of the whole brain'], ['Damage', 'ataxia: clumsy, unsteady movement']]],
      ['stem', 'Brainstem', 'Brainstem', 'Midbrain, pons and medulla. It controls breathing, heartbeat and consciousness.', () => [['Cranial nerves', '10 of 12 have their nuclei here'], ['Continues as', 'the spinal cord']]],
    ],
    quiz: [
      ['Where do voluntary movements start?', ['motor'], 'In the primary motor cortex, area 4.'], ['Where does touch first arrive in the cortex?', ['sensory'], 'In the postcentral gyrus, areas 3, 1 and 2.'], ['Fluent speech that makes little sense. Which area is damaged?', ['wernicke'], 'Wernicke’s area.'],
      ['Which lobe handles vision?', ['occipital'], 'The occipital lobe.'], ['Which part holds about 80% of the neurons?', ['cerebellum'], 'The cerebellum, although it is small.'], ['Slow, halting speech with good understanding. Which area?', ['broca'], 'Broca’s area.'],
    ],
  },
  {
    place: 'near', tab: 'Neuron', title: 'A neuron and its glia', legend: [['Signal', '#ffd870'], ['Sodium channels', '#f0b030']], middle: 'Numbers', spot: [193, 225], dims: true, load: PIC.near,
    key: 'state', start: 'well', before: 'Myelin:', choices: [['well', 'Healthy'], ['bare', 'Lost']],
    note: (s) => (s === 'well' ? 'The action potential starts at the axon hillock and jumps from node to node (saltatory conduction). Everything is slowed down a lot, and the sheaths are drawn far too short. The round window shows the axon cut across.' : 'Two sheaths are gone, as in multiple sclerosis. The signal creeps along the bare stretch and dies out before the next node. A demyelinated axon can be up to 10 times slower, or blocked. A scavenger cell has taken up the old myelin.'),
    numbers: 'Typical values, measured inside the cell. The exact resting value differs between cells.',
    labels: { dendrite: [70, 14, 'c'], soma: [48, 100, 'c'], nucleus: [76, 70, 'c'], hillock: [104, 96, 'r'], myelin: [146, 136, 'c'], node: [232, 70, 'c'], terminal: [206, 256, 'r'], oligo: [218, 164, 'c'], astro: [88, 238, 'c'], capillary: [70, 276, 'c'] },
    chips: (s) => [['Rest: −70 mV', 76, 86, 'c'], ['Threshold: −55 mV', 128, 132, 'c'], ...(s === 'well' ? [['Peak: +30 mV', 232, 68, 'c'], ['Sheath: up to 1 to 2 mm', 246, 112, 'c']] : [['Slow, then blocked', 226, 70, 'c']]), ['Wraps up to 50 pieces', 214, 166, 'c']],
    parts: [
      ['dendrite', 'Dendrites', 'Dendrites', 'Receive most of the input. The signals here are graded: small, and larger or smaller with the input.', () => [['Signals', 'graded potentials (EPSP, IPSP)']]],
      ['soma', 'Cell body', 'Cell body (soma)', 'Holds the nucleus and most of the organelles. This neuron is multipolar: one axon and many dendrites.', () => [['Resting potential', 'about −70 mV'], ['Kept up by', 'the sodium-potassium pump, 3 sodium out, 2 potassium in']]],
      ['nucleus', 'Nucleus', 'Nucleus', 'Holds the DNA. The bright spot is the nucleolus.', () => [['Lies in', 'the cell body']]],
      ['hillock', 'Axon hillock', 'Axon hillock and initial segment', 'The trigger zone. All input is added up here. If the voltage reaches the threshold, an action potential starts. It is all or none.', () => [['Threshold', 'about −55 mV'], ['Opens then', 'voltage-gated sodium channels']]],
      ['myelin', 'Myelin', 'Myelin sheath', 'Many layers of membrane, rich in lipid. They insulate the axon, so little current leaks out and the signal travels faster.', (s) => [['Made here by', 'oligodendrocytes'], ['In nerves', 'by Schwann cells'], ['Right now', s === 'well' ? 'complete' : 'two sheaths are missing']]],
      ['node', 'Node', 'Node of Ranvier', 'A short gap in the myelin, packed with voltage-gated sodium channels. Here the action potential is renewed.', () => [['Conduction', 'saltatory: from node to node']]],
      ['terminal', 'Axon terminals', 'Axon terminals', 'The end bulbs. They store transmitter in vesicles and release it onto the next neuron, drawn in pink.', (s) => [['Right now', s === 'well' ? 'every signal arrives' : 'no signal arrives']]],
      ['oligo', 'Oligoden-\ndrocyte', 'Oligodendrocyte', 'Makes the myelin of the central nervous system. Its arms wrap several pieces of axon. Several of these cells serve one axon.', () => [['Pieces', 'up to 50'], ['Compare', 'a Schwann cell wraps only one']]],
      ['astro', 'Astrocyte', 'Astrocyte', 'A star-shaped glial cell. It balances the fluid around the neurons, clears away transmitter, and its feet cover the capillaries.', () => [['Helps to form', 'the blood-brain barrier']]],
      ['capillary', 'Capillary', 'Capillary of the brain', 'Its lining cells are sealed with tight junctions and have no pores. This is the blood-brain barrier.', () => [['Pass by themselves', 'small lipid-soluble substances, such as alcohol'], ['Need a transporter', 'glucose, amino acids']]],
    ],
    quiz: [
      ['Where does the action potential start?', ['hillock'], 'In the trigger zone: the axon hillock and the initial segment.'], ['Which cell makes myelin in the central nervous system?', ['oligo'], 'The oligodendrocyte. In nerves it is the Schwann cell.'], ['Where is the action potential renewed on its way?', ['node'], 'At the nodes of Ranvier.'],
      ['Whose feet cover the capillaries?', ['astro'], 'Those of the astrocyte.'], ['Which structures receive most of the input?', ['dendrite'], 'The dendrites.'], ['Where are the tight junctions of the blood-brain barrier?', ['capillary'], 'Between the lining cells of the capillary.'],
    ],
  },
  {
    place: 'cell', tab: 'Synapse', title: 'One synapse', legend: [['Glutamate', '#ff8848'], ['GABA', '#8474f0'], ['Calcium', '#7ce0c8'], ['Sodium', '#f8c43c'], ['Chloride', '#90dc50']], middle: 'Numbers', dims: true, load: PIC.cell,
    key: 'on', start: true, choices: [[true, 'Excitatory'], [false, 'Inhibitory']],
    note: (on) => (on ? 'Glutamate opens channels that let sodium in. The next cell gets less negative (an EPSP) and is more likely to fire.' : 'GABA opens chloride channels. The next cell gets more negative (an IPSP) and is less likely to fire.'),
    numbers: 'Millivolts, measured inside the cell. The picture is slowed down a lot: a real signal needs only about 0.5 to 1 millisecond to cross.',
    labels: { axon: [192, 16, 'r'], vesicle: [116, 48, 'c'], power: [246, 48, 'r'], calcium: [256, 118, 'r'], cleft: [262, 139, 'r'], receptor: [262, 160, 'r'], post: [166, 214, 'c'], glia: [34, 112, 'c'] },
    chips: (on) => [['Peak of the signal: +30 mV', 166, 34, 'c'], ['Gap: under 50 nm', 166, 140, 'c'], ['Rest: −70 mV', 166, 194, 'c'], ['Threshold: −55 mV', 166, 216, 'c'], [on ? 'EPSP: closer to threshold' : 'IPSP: farther from threshold', 166, 238, 'c']],
    parts: [
      ['axon', 'Axon', 'Axon', 'The action potential arrives here. Sodium flowing in raises the voltage, potassium flowing out brings it back down.', () => [['Peak', '+30 mV']]],
      ['vesicle', 'Vesicles', 'Synaptic vesicles', 'Small packets of transmitter. When calcium comes in, they fuse with the membrane and empty into the cleft (exocytosis).', (on) => [['Filled with', on ? 'glutamate' : 'GABA'], ['Pulled to the membrane by', 'SNARE proteins']]],
      ['power', 'Mitochondrion', 'Mitochondrion', 'Makes the ATP that the ending needs.', () => [['Makes', 'ATP']]],
      ['calcium', 'Ca²⁺ channel', 'Voltage-gated calcium channel', 'Opens when the action potential arrives. Calcium flowing in is the trigger for release.', () => [['Opened by', 'the change in voltage']]],
      ['cleft', 'Cleft', 'Synaptic cleft', 'The narrow gap between the two cells. The transmitter crosses it by diffusion. Afterward it is broken down or taken up again.', () => [['Crossed by', 'diffusion']]],
      ['receptor', 'Receptor', 'Receptors', 'Channels that open when the transmitter binds. Such receptors are called ionotropic. Metabotropic receptors work more slowly, through proteins inside the cell.', (on) => [['Type', on ? 'AMPA (glutamate)' : 'GABA-A'], ['Lets in', on ? 'mainly sodium' : 'chloride']]],
      ['post', 'Next neuron', 'Postsynaptic cell', 'Adds up many signals. If its voltage reaches the threshold, it fires its own action potential.', (on) => [['Effect', on ? 'depolarizes (EPSP)' : 'hyperpolarizes (IPSP)']]],
      ['glia', 'Astrocyte', 'Astrocyte', 'A glial cell that takes up transmitter. It turns glutamate into glutamine and gives that back to neurons. GABA can also return into the ending it came from, as drawn here.', () => [['Protects from', 'too much glutamate']]],
    ],
    quiz: [
      ['Which channel starts the release of transmitter?', ['calcium'], 'The voltage-gated calcium channel.'], ['Where is the transmitter stored?', ['vesicle'], 'In the vesicles.'], ['What does the transmitter bind to?', ['receptor'], 'The receptors on the next cell.'],
      ['Which cell turns glutamate into glutamine?', ['glia'], 'The astrocyte.'], ['Where are EPSPs and IPSPs added up?', ['post'], 'In the postsynaptic cell.'],
    ],
  },
];

// ---- 3: medicine -----------------------------------------------------------------------------------------------------------------------------------
const MEDICINE = [
  {
    place: 'organ', tab: 'Brain', title: 'Pathways and stroke', legend: [['Core', '#4c4456'], ['Penumbra', '#b478e0']], middle: 'Blood flow', spot: [160, 72], dims: true, load: PIC.organ,
    key: 'block', start: null, choices: [[null, 'Healthy'], ['early', 'Early'], ['late', 'Late'], ['open', 'Reopened']],
    note: (b) => ({
      null: 'Healthy blood flow. Tap a part for its pathway and for what is lost with it. The switch closes the left middle cerebral artery (MCA) and shows how a stroke grows.',
      early: 'The left MCA has just closed. In the core, cells are dying. Around it lies the penumbra: side branches keep it alive, but it is too short of blood to work. It can still be saved.',
      late: 'The artery stayed closed. The penumbra shrinks and the core grows. With a large stroke on the language side, both speech and understanding are lost (global aphasia).',
      open: 'The artery was opened early, by dissolving the clot or by pulling it out. The core stays lost, but the penumbra has its blood back.',
    })[b],
    numbers: 'Flow in mL per 100 g of brain each minute. With a large artery closed, about 1.9 million neurons are lost every minute. Alteplase or tenecteplase can be given within 4.5 hours, after a scan has ruled out bleeding. The areas are a sketch: core and penumbra differ from person to person.',
    labels: { frontal: [80, 84, 'c'], motor: [136, 14, 'c'], sensory: [250, 30, 'c'], parietal: [240, 78, 'c'], temporal: [130, 194, 'c'], occipital: [270, 146, 'c'], broca: [102, 128, 'c'], wernicke: [204, 166, 'c'], cerebellum: [250, 236, 'c'], stem: [194, 276, 'l'] },
    chips: (b) => (b === null || b === 'open' ? [['Normal: about 50', 160, 90, 'c'], ...(b ? [['Core: lost', 158, 144, 'c']] : [['Signals fail: under 16 to 18', 160, 132, 'c'], ['Cells die: under 10 to 15', 160, 158, 'c']])] : [[b === 'early' ? 'Penumbra: alive, not working' : 'Little penumbra left', 160, 78, 'c'], ['Core: under 10 to 15', 158, 144, 'c'], ['Not from the MCA', 262, 222, 'c']]),
    parts: [
      ['frontal', 'Prefrontal', 'Prefrontal cortex', 'Three circuits, three pictures. Upper outer part: poor planning and working memory. Lower part, above the eyes: disinhibition. Inner part: apathy and loss of drive (abulia).', () => [['Areas', '9 and 46; 11, 12 and 47'], ['Arteries', 'MCA outside, ACA inside']]],
      ['motor', 'Motor cortex', 'Motor cortex and the corticospinal tract', 'Its axons run through the posterior limb of the internal capsule and the brainstem. 85 to 90% cross in the lower medulla. A lesion above that weakens the opposite side, one in the spinal cord the same side.', () => [['Face and arm', 'MCA'], ['Leg', 'ACA'], ['Upper motor neuron signs', 'spasticity, brisk reflexes, clonus, Babinski sign']]],
      ['sensory', 'Sensory cortex', 'Sensory cortex and its two pathways', 'Fine touch, vibration and position run in the dorsal columns and cross in the medulla. Pain and temperature cross in the spinal cord, near where they enter. Both reach the cortex by way of the thalamus (VPL).', () => [['Half of the cord cut', 'position lost on the same side, pain and temperature on the other (Brown-Séquard)']]],
      ['parietal', 'Parietal lobe', 'Inferior parietal lobe', 'On the right, damage causes neglect: the person ignores the left side, often without knowing that anything is wrong. On the left, near the angular gyrus, it can cause Gerstmann syndrome.', () => [['Neglect', 'in up to 80% soon after a right-sided stroke'], ['Gerstmann', 'trouble with writing, arithmetic, fingers, left and right']]],
      ['temporal', 'Temporal lobe', 'Temporal lobe and hippocampus', 'Damage to the hippocampus on both sides stops new memories. The inner temporal lobe is also the most common place where focal epilepsy starts.', () => [['Often found', 'hippocampal sclerosis'], ['Arteries', 'MCA outside, PCA below and inside']]],
      ['occipital', 'Occipital lobe', 'Occipital lobe', 'A stroke here takes the opposite half of the visual field in both eyes (homonymous hemianopia), often with the center spared.', () => [['Artery', 'PCA'], ['Left side and splenium', 'can write but not read (alexia without agraphia)'], ['Both sides', 'cortical blindness']]],
      ['broca', 'Broca', 'Broca’s area and nonfluent aphasia', 'Speech is effortful and repetition is poor, but understanding is mostly kept. Often the right face and arm are weak too.', (b) => [['Artery', 'upper division of the MCA'], ['If repetition is kept', 'transcortical motor aphasia'], ...(b === 'early' || b === 'late' ? [['Right now', 'without enough blood']] : [])]],
      ['wernicke', 'Wernicke', 'Wernicke’s area and fluent aphasia', 'Fluent speech with wrong or invented words, poor understanding and poor repetition. The two areas are the classic model. Today language is seen as a network with two streams: one from sound to speech, one from sound to meaning.', (b) => [['Artery', 'lower division of the MCA'], ['Only repetition is poor', 'conduction aphasia'], ...(b === 'early' || b === 'late' ? [['Right now', 'without enough blood']] : [])]],
      ['cerebellum', 'Cerebellum', 'Cerebellar signs', 'Damage to a hemisphere makes the limbs clumsy: overshooting (dysmetria), a tremor near the target, trouble with fast alternating movements. Damage in the midline makes the trunk unsteady.', () => [['Eyes', 'nystagmus'], ['Toxic', 'alcohol, phenytoin, lithium']]],
      ['stem', 'Brainstem', 'Brainstem', 'The reticular formation keeps you awake and helps to steer breathing and blood pressure. Here, long pathways and the nuclei of the cranial nerves lie close together, so a small lesion can cause many signs.', () => [['Crossing of the motor tract', 'lower medulla'], ['Example', 'Wallenberg syndrome']]],
    ],
    quiz: [
      ['Weak right leg, but arm and face are fine. The ACA is closed. Which strip is hit at its upper inner end?', ['motor'], 'The motor cortex. Its leg area is on the inner side, supplied by the ACA.'], ['A person shaves only the right half of the face. Which lobe is damaged? It is the one on the right side.', ['parietal'], 'The parietal lobe. This is neglect.'], ['Where do most fibers of the corticospinal tract cross?', ['stem'], 'In the lower medulla, at the pyramidal decussation.'],
      ['The person understands you, but speaks slowly and cannot repeat. Which area?', ['broca'], 'Broca’s area, in the upper division of the MCA.'], ['A tremor that grows as the finger nears its target. Which part?', ['cerebellum'], 'The cerebellum: an intention tremor.'], ['Loss of the right half of the visual field in both eyes. Which lobe, on the left?', ['occipital'], 'The occipital lobe, supplied by the PCA.'],
    ],
  },
  {
    place: 'near', tab: 'Neuron', title: 'When conduction fails', legend: [['Signal', '#ffd870'], ['Sodium channels', '#f0b030'], ['Drug', '#c45ce8']], middle: 'Drugs', spot: [193, 225], dims: true, load: PIC.near,
    key: 'state', start: 'well', choices: [['well', 'Healthy'], ['bare', 'Myelin lost'], ['block', 'Na⁺ block']],
    note: (s) => ({
      well: 'Three signals in a row, and all three arrive. Now see what changes when myelin is lost, or when a drug blocks sodium channels.',
      bare: 'Multiple sclerosis: the immune system attacks the myelin of the central nervous system. The signal slows down in the first bare stretch and fails in the second (conduction block).',
      block: 'An antiseizure drug such as phenytoin. The first signal passes, but the ones that follow quickly are stopped. This breaks the rapid firing of a seizure and spares much of the normal activity.',
    })[s],
    numbers: 'Local anesthetics such as lidocaine block the same kind of channel, but are given beside a nerve, where they stop conduction. Too much in the blood reaches the brain and heart: numbness around the mouth, ringing in the ears, seizures, abnormal heart rhythm.',
    labels: { dendrite: [70, 14, 'c'], soma: [48, 100, 'c'], nucleus: [76, 70, 'c'], hillock: [104, 96, 'r'], myelin: [146, 136, 'c'], node: [232, 70, 'c'], terminal: [206, 256, 'r'], oligo: [218, 164, 'c'], astro: [88, 238, 'c'], capillary: [70, 276, 'c'] },
    chips: () => [['Phenytoin, lidocaine:\nsodium channels', 176, 78, 'c'], ['Levetiracetam:\nvesicles', 226, 246, 'c'], ['Levodopa gets in,\ncarbidopa does not', 84, 274, 'c']],
    parts: [
      ['dendrite', 'Dendrites', 'Dendrites and spines', 'Many excitatory synapses add up here. In a long stroke or seizure, too much glutamate lets in too much calcium, and that can kill the cell (excitotoxicity).', () => [['Changes with learning', 'number of AMPA receptors at a synapse']]],
      ['soma', 'Cell body', 'Cell body: resting potential', 'At rest the membrane lets mostly potassium through, so its voltage lies close to the potassium equilibrium. Without oxygen there is no ATP, the pump stops and the gradients are lost.', () => [['Potassium equilibrium', 'about −90 to −100 mV'], ['Sodium equilibrium', 'about +55 to +65 mV']]],
      ['nucleus', 'Nucleus', 'Nucleus and long-term change', 'Strong calcium signals reach the nucleus and change which genes are read. This makes a stronger synapse last.', () => [['Called', 'long-term potentiation']]],
      ['hillock', 'Axon hillock', 'Trigger zone', 'Sodium channels open, then inactivate within a moment. Until they recover, no new action potential is possible (absolute refractory period).', (s) => [['Sets the limit for', 'how fast a cell can fire'], ['Right now', s === 'block' ? 'only the first of three signals starts' : 'all three signals start']]],
      ['myelin', 'Myelin', 'Myelin and its loss', 'Myelin raises the resistance of the membrane. Without it, current leaks out. A bare axon conducts up to 10 times slower, or not at all. Sodium channels can later spread along it and bring back slow conduction.', (s) => [['Attacked in', 'multiple sclerosis (central), Guillain-Barré syndrome (nerves)'], ['Right now', s === 'bare' ? 'two sheaths are gone' : 'complete']]],
      ['node', 'Node', 'Node of Ranvier', 'Voltage-gated sodium channels crowd at the node, mostly the type Nav1.6 in adults. Potassium channels lie beside it, hidden under the myelin.', (s) => [['Blocked by', 'lidocaine from the inside, phenytoin'], ['Right now', s === 'block' ? 'drug at the channels' : 'free']]],
      ['terminal', 'Axon terminals', 'Axon terminals', 'What arrives here decides how much transmitter is released. Levetiracetam binds the vesicle protein SV2A and lowers the release.', (s) => [['Signals that arrive', { well: '3 of 3', bare: '0 of 3', block: '1 of 3' }[s]]]],
      ['oligo', 'Oligoden-\ndrocyte', 'Oligodendrocytes in multiple sclerosis', 'T cells cross the blood-brain barrier and start the attack. New oligodendrocytes can wrap the axon again, but the new myelin is thin.', () => [['First signs, often', 'optic neuritis, numbness, weakness, double vision'], ['Usual start', 'age 20 to 40, more often in women'], ['In the spinal fluid', 'oligoclonal bands']]],
      ['astro', 'Astrocyte', 'Astrocyte', 'Its feet help to build and maintain the tight junctions of the capillary, but they are not the barrier themselves. It also takes up glutamate with the transporters EAAT1 and EAAT2.', () => [['In old plaques', 'astrocytes multiply (gliosis)']]],
      ['capillary', 'Capillary', 'Blood-brain barrier and drugs', 'Tight junctions close the gaps, and pumps throw many drugs out again. Levodopa crosses the barrier, but carbidopa stays outside, so it protects levodopa in the body without acting in the brain.', () => [['No tight barrier', 'circumventricular organs, such as the area postrema']]],
    ],
    quiz: [
      ['Which structure do T cells attack in multiple sclerosis?', ['myelin', 'oligo'], 'The myelin of the central nervous system.'], ['Where do lidocaine and phenytoin find most of the sodium channels along the axon?', ['node'], 'At the nodes of Ranvier.'], ['What keeps carbidopa out of the brain?', ['capillary'], 'The blood-brain barrier, in the wall of the capillary.'],
      ['Where does levetiracetam lower the release of transmitter?', ['terminal'], 'In the axon terminals, at the vesicle protein SV2A.'], ['Which cell takes up glutamate with EAAT1 and EAAT2?', ['astro'], 'The astrocyte.'],
    ],
  },
  {
    place: 'cell', tab: 'Synapse', title: 'Receptors and drugs', legend: [['Sodium', '#f8c43c'], ['Calcium', '#7ce0c8'], ['Magnesium', '#e4e4f0'], ['Chloride', '#90dc50'], ['Drug', '#3cc4ec']], middle: 'Drugs', dims: true, load: () => import('../art/learn/brain-receptors.js'),
    key: 'mode', start: null, choices: [[null, 'Weak'], ['strong', 'Strong'], ['benzo', 'Benzodiazepine']],
    note: (m) => ({
      null: 'Left, a glutamate synapse. Right, a GABA synapse on the same cell. With a weak signal, sodium enters through AMPA receptors, but magnesium still plugs the NMDA receptor.',
      strong: 'Many signals at once. The cell depolarizes so much that magnesium is pushed out of the NMDA receptor. Calcium flows in and can make the synapse stronger (long-term potentiation).',
      benzo: 'A weak signal with a benzodiazepine, the blue diamonds. GABA now opens the chloride channels more often. More chloride enters and the cell is harder to excite.',
    })[m],
    numbers: 'Benzodiazepines make the GABA-A channel open more often, barbiturates keep it open longer. Benzodiazepines only work when GABA is there. Together with opioids they can cause severe respiratory depression. The receptors are drawn far too large, and the order of steps is simplified.',
    labels: { vesicle: [88, 62, 'c'], calcium: [106, 146, 'c'], ampa: [44, 206, 'c'], nmda: [90, 218, 'c'], gaba: [256, 206, 'c'], gat: [238, 144, 'c'], glia: [178, 40, 'c'], post: [166, 262, 'c'] },
    chips: () => [['Levetiracetam:\nSV2A', 88, 70, 'c'], ['Perampanel', 46, 206, 'c'], ['Memantine,\nketamine', 100, 236, 'c'], ['Tiagabine', 230, 142, 'c'], ['Benzodiazepines,\nbarbiturates', 262, 208, 'c']],
    parts: [
      ['vesicle', 'Vesicles', 'Vesicles and release', 'Calcium makes the vesicles fuse with the membrane, with the help of SNARE proteins. GABA is made from glutamate, with vitamin B6 as a helper.', () => [['SV2A bound by', 'levetiracetam: less release']]],
      ['calcium', 'Ca²⁺ channel', 'Calcium channels of the ending', 'Voltage-gated. GABA-B receptors, which work through G proteins, make less calcium enter here and so lower the release.', () => [['GABA-B on the next cell', 'opens potassium channels']]],
      ['ampa', 'AMPA', 'AMPA receptor', 'Opens as soon as glutamate binds. Sodium enters, and this fast current depolarizes the cell.', (m) => [['Lets in', 'sodium'], ['Right now', m === 'strong' ? 'many openings, strong depolarization' : 'a small depolarization'], ['Blocked by', 'perampanel (antiseizure)']]],
      ['nmda', 'NMDA', 'NMDA receptor', 'It needs two things at once: glutamate with glycine or serine, and a depolarized cell that pushes the magnesium out. That makes it a detector of coincidence.', (m) => [['Lets in', 'calcium, and sodium'], ['Right now', m === 'strong' ? 'open, calcium enters' : 'plugged by magnesium'], ['Pore blocked by', 'memantine, ketamine']]],
      ['gaba', 'GABA-A', 'GABA-A receptor', 'Five subunits around a chloride channel, most often two α, two β and one γ. GABA binds between α and β, benzodiazepines between α and γ.', (m) => [['Right now', m === 'benzo' ? 'opens more often' : 'opens now and then'], ['Reversed by', 'flumazenil'], ['Used for', 'status epilepticus, sedation, alcohol withdrawal']]],
      ['gat', 'GABA uptake', 'GABA transporter (GAT-1)', 'Takes GABA back into the ending it came from, so the signal ends. Astrocytes take up some of it too.', () => [['Blocked by', 'tiagabine (antiseizure): GABA stays longer']]],
      ['glia', 'Astrocyte', 'Astrocyte: glutamate uptake', 'EAAT1 and EAAT2 carry most of the glutamate away, driven by sodium. Inside, it becomes glutamine and returns to the neurons.', () => [['If it fails', 'glutamate builds up: excitotoxicity']]],
      ['post', 'Next neuron', 'The next neuron adds it up', 'Warm colors: less negative, closer to firing. Cool colors: more negative, farther from it. With enough calcium, more AMPA receptors move into the membrane, so the next signal is stronger.', (m) => [['Right now', { null: 'about balanced', strong: 'strongly excited', benzo: 'held back' }[m]]]],
    ],
    quiz: [
      ['Which receptor is plugged by magnesium at rest?', ['nmda'], 'The NMDA receptor. Depolarization pushes the magnesium out.'], ['Which receptor lets in the sodium of a fast, weak signal?', ['ampa'], 'The AMPA receptor.'], ['Where do benzodiazepines bind?', ['gaba'], 'To the GABA-A receptor, between the α and γ subunits.'],
      ['Tiagabine lets GABA stay longer. What does it block?', ['gat'], 'The GABA transporter GAT-1.'], ['Which cell clears most of the glutamate?', ['glia'], 'The astrocyte, with EAAT1 and EAAT2.'],
    ],
  },
];

export const LESSONS = { 1: SIMPLE, 2: FIRST, 3: MEDICINE };
const ox = (n, name, page) => [`OpenStax Anatomy and Physiology 2e, ${n} ${name}`, `https://openstax.org/books/anatomy-and-physiology-2e/pages/${page}`], sp = (name, id) => [`StatPearls: ${name}`, `https://www.ncbi.nlm.nih.gov/books/NBK${id}/`], pmc = (name, id) => [name, `https://pmc.ncbi.nlm.nih.gov/articles/PMC${id}/`];
export const SOURCES = [
  ox('12.1', 'Structure and Function of the Nervous System', '12-1-basic-structure-and-function-of-the-nervous-system'), ox('12.2', 'Nervous Tissue', '12-2-nervous-tissue'), ox('12.4', 'The Action Potential', '12-4-the-action-potential'), ox('12.5', 'Communication Between Neurons', '12-5-communication-between-neurons'),
  ox('13.2', 'The Central Nervous System', '13-2-the-central-nervous-system'), ox('14.2', 'Central Processing', '14-2-central-processing'), ox('14.3', 'Motor Responses', '14-3-motor-responses'),
  sp('Cerebral Cortex', 537247), sp('Physiology, Cerebral Cortex Functions', 538496), sp('Frontal Cortex', 554483), sp('Occipital Lobe', 544320), sp('Hippocampus', 482171), sp('Cerebellum', 538167), sp('Brainstem', 544297), sp('Pyramidal Tract', 545314), sp('Broca Area', 526096), sp('Wernicke Area', 533001), sp('Ischemic Stroke', 499997),
  sp('Histology, Axon', 554388), sp('Histology, Myelin', 541009), sp('Physiology, Resting Potential', 538338), sp('Blood Brain Barrier', 519556), sp('Physiology, Blood Brain Barrier', 557721), sp('Physiology, Synapse', 526047), sp('Biochemistry, Glutamate', 537267), sp('Physiology, GABA', 513311),
  pmc('Neurons and energy use of the brain, review', 7927033),
];
// Used for level 3. Read through Europe PMC: the passages that matter, not every article from start to end.
export const MEDICINE_SOURCES = [
  sp('Anterior Cerebral Artery Stroke', 537333), sp('Middle Cerebral Artery Stroke', 556132), sp('Posterior Cerebral Artery Stroke', 532296), sp('Cerebral Ischemia', 560510), sp('Tissue Plasminogen Activator Therapy', 482376), sp('Aphasia', 559315), sp('Broca Aphasia', 436010), sp('Wernicke Aphasia', 441951), sp('Conduction Aphasia', 537006), sp('Spatial Neglect', 562184), sp('Gerstmann Syndrome', 519528), sp('Frontal Lobe Syndrome', 532981),
  sp('Corticospinal Cord Tract', 535423), sp('Lateral Corticospinal Tract', 534818), sp('Corticospinal Tract Lesion', 542201), sp('Upper Motor Neuron Signs', 541082), sp('Somatosensory Cortex', 555915), sp('Posterior Column', 507888), sp('Spinothalamic Tract', 507824), sp('Cerebellar Dysfunction', 562317), sp('Mesial Temporal Lobe Epilepsy', 554432),
  sp('Neuron Action Potential', 546639), sp('Physiology, Action Potential', 538143), sp('Multiple Sclerosis', 499849), sp('Phenytoin', 551520), sp('Lidocaine', 539881), sp('Local Anesthetic Toxicity', 499964), sp('Levetiracetam', 499890),
  sp('Physiology, NMDA Receptor', 519495), sp('Memantine', 500025), sp('GABA Receptor', 526124), sp('GABA Receptor Positive Allosteric Modulators', 554443), sp('Benzodiazepines', 470159), sp('Flumazenil', 470180),
  pmc('Neurons lost each minute of a stroke, review', 13618259), pmc('Demyelination in multiple sclerosis, review', 7152443), pmc('Nodes of Ranvier in health and disease, review', 3810605), pmc('Glutamate receptor ion channels, review', 8626789), pmc('AMPA receptors, review', 11754374), pmc('GABA transporters, review', 4060055),
];
