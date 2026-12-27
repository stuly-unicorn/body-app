// The heart lessons under the microscope, at three levels: Simple, First year and Medicine. js/learn.js shows them, and data/learn-kidneys.js explains the shape of a lesson.
// The pictures are always the healthy ones, never the person's own. A switch compares with one blocked artery, plaque, one ill valve or one drug. Sources are at the bottom.
import { basic, both } from './learn-kit.js';
const ART = {
  heart: async () => { const m = await import('../art/heart.js'); return { W: m.W, H: m.H, still: (sec) => m.draw(0, { t: (sec / 3) % 1 }) }; },
  artery: async () => { const m = await import('../art/artery.js'); return { W: m.W, H: m.H, still: (sec) => m.draw(0, { t: (sec / 7) % 1 }) }; },
};
// The new pictures: which place belongs to which name of the lesson, and where the ring of a name sits
const chambers = (map, at) => async () => { const m = await import('../art/learn/heart-chambers.js'); return m.view(map, Object.fromEntries(Object.entries(at).map(([id, from]) => [id, m.spots[from]]))); };
const cell = (map, at) => async () => { const m = await import('../art/learn/heart-cell.js'); return m.view(map, Object.fromEntries(Object.entries(at).map(([id, from]) => [id, m.spots[from]]))); };
const same = (...ids) => Object.fromEntries(ids.map((id) => [id, id]));
const LOW = ['Low in oxygen', '#5468dc'], HIGH = ['High in oxygen', '#dc3830'], SIGNAL = ['Signal', '#f0b828'], CALCIUM = ['Calcium', '#ffcc30'], SODIUM = ['Sodium', '#30a8f0'], POTASSIUM = ['Potassium', '#a8d83c'];

// ---- 1: no knowledge ------------------------------------------------------------------------------------------------------------------------------
const SIMPLE = [
  {
    place: 'organ', tab: 'Heart', title: 'Your heart from the outside', legend: [['Low in oxygen', '#5c86d6'], ['High in oxygen', '#ee5a4c']], spot: [213, 170],
    load: basic(ART.heart, { muscle: [170, 196], vein: [104, 56], lung: [220, 76], aorta: [150, 56], own: [111, 186] }, [...both('muscle', [[150, 170], [190, 160], [190, 230], [250, 210], [150, 230], [214, 250]]), ...both('vein', [[104, 86], [112, 250], [112, 275]]), ...both('lung', [[180, 116], [270, 68], [190, 96]]), ...both('aorta', [[186, 28], [222, 50], [152, 86]]), ...both('own', [[208, 150], [221, 192], [239, 236], [125, 150], [246, 136], [140, 134]])], 24),
    labels: { muscle: [190, 230, 'c'], vein: [92, 40, 'l'], lung: [236, 88, 'r'], aorta: [230, 26, 'r'], own: [100, 226, 'l'] },
    parts: [['muscle', 'Heart muscle'], ['vein', 'Blood in'], ['lung', 'To the lungs'], ['aorta', 'To the body'], ['own', 'Its own arteries']],
    steps: [
      ['muscle', 'A pump made of muscle', 'Your heart is about the size of your fist. When you rest, it beats about 60 to 100 times a minute, all day and all night.'],
      ['vein', 'Used blood comes in', 'Your body has taken oxygen out of this blood. It flows back to the heart through two large veins, one from above and one from below. Blue is only a color for the picture. This blood is really dark red.'],
      ['lung', 'First to the lungs', 'The right side of the heart pushes this blood into the lungs. There it picks up new oxygen and comes back to the left side. The person faces you, so their right side is on your left.'],
      ['aorta', 'Then to the whole body', 'The left side pushes the fresh blood into the aorta, the largest artery of all. Its branches bring blood to every part of you.'],
      ['own', 'The heart feeds itself too', 'The heart muscle also needs oxygen. It gets it from its own arteries, which run over its surface. Zoom in to look inside one of them.'],
    ],
    quiz: [['Which large artery brings blood to the body?', ['aorta'], 'The aorta. It is the largest artery you have.'], ['What feeds the heart muscle itself?', ['own'], 'Its own arteries, which run over its surface.'], ['Where does used blood come back to the heart?', ['vein'], 'Through two large veins, one from above and one from below.']],
  },
  {
    place: 'near', tab: 'Artery', title: 'Inside one of its arteries', legend: [['Red blood cell', '#e8483c'], ['Cholesterol', '#ffc02c']], spot: [96, 236],
    load: basic(ART.artery, { blood: [156, 100], lining: [66, 46], ring: [66, 32], muscle: [96, 250], slice: [285, 242] }, [...both('blood', [[40, 90], [40, 130], [100, 80], [100, 120], [210, 80], [210, 130], [270, 90], [270, 130], [310, 110]]), ...both('lining', [[130, 43], [200, 38], [280, 38], [40, 164], [130, 163], [220, 158]]), ...both('ring', [[20, 30], [130, 28], [200, 22], [280, 22], [40, 177], [130, 177], [220, 172], [300, 172]]), ...both('muscle', [[30, 240], [160, 230], [200, 260], [150, 270], [40, 270], [220, 215]]), ...both('slice', [[262, 242], [306, 242], [285, 220], [285, 264]])], 26),
    labels: { blood: [156, 124, 'c'], lining: [26, 56, 'r'], ring: [130, 18, 'c'], muscle: [96, 236, 'c'], slice: [285, 192, 'c'] },
    parts: [['blood', 'Blood'], ['lining', 'Smooth lining'], ['ring', 'Ring of muscle'], ['muscle', 'Heart muscle'], ['slice', 'Cut across']],
    steps: [
      ['blood', 'Blood flows through', 'The red discs are red blood cells. They carry the oxygen. The small yellow balls carry cholesterol. A little of it is always there, because your body needs it.'],
      ['lining', 'The lining is smooth', 'The inside of the artery is covered by one thin layer of cells. When it is smooth and healthy, blood glides past it.'],
      ['ring', 'A ring of muscle', 'The wall has its own muscle. It can make the artery wider or narrower, so more or less blood gets through.'],
      ['muscle', 'The heart muscle around it', 'This is what the artery feeds. When you run, your heart works harder and needs much more blood.'],
      ['slice', 'The same artery, cut across', 'From here you see how wide the opening is. If fat builds up in the wall over many years, the opening gets smaller. If it closes, part of the heart muscle gets no oxygen. That is a heart attack.'],
    ],
    quiz: [['Which part can make the artery wider or narrower?', ['ring'], 'The ring of muscle in the wall.'], ['Which part is one thin layer of cells that touches the blood?', ['lining'], 'The smooth lining.'], ['Which part does the artery feed?', ['muscle'], 'The heart muscle around it.']],
  },
  {
    place: 'chambers', tab: 'Inside', title: 'The heart cut open', legend: [LOW, HIGH, SIGNAL], spot: [262, 190], dims: true,
    load: chambers({ ra: 'ra', rv: 'rv', la: 'la', lv: 'lv', wall: 'lv', tricuspid: 'doors', mitral: 'doors', pulmonary: 'doors', aortic: 'doors', sa: 'spark', av: 'spark', his: 'spark', right: 'spark', left: 'spark' }, { ra: 'ra', rv: 'rv', la: 'la', lv: 'lv', doors: 'mitral', spark: 'sa' }),
    labels: { ra: [68, 162, 'l'], rv: [148, 264, 'c'], la: [268, 88, 'r'], lv: [328, 230, 'l'], doors: [262, 150, 'r'], spark: [84, 108, 'l'] },
    parts: [['ra', 'Right\nupper room'], ['rv', 'Right lower room'], ['la', 'Left\nupper room'], ['lv', 'Left\nlower room'], ['doors', 'Doors'], ['spark', 'Starter']],
    steps: [
      ['ra', 'The heart has four rooms', 'Two are above and two are below. Used blood from the body arrives in the right upper room. The person faces you, so their right side is on your left.'],
      ['rv', 'To the lungs', 'The right lower room pushes the blood to the lungs. They are close by, so its wall can be thin.'],
      ['la', 'Back with new oxygen', 'Blood from the lungs arrives in the left upper room. Now it is full of oxygen.'],
      ['lv', 'The strongest room', 'The left lower room pushes blood through the whole body. That takes much more force, so its wall is much thicker.'],
      ['doors', 'Four doors, one way only', 'Every lower room has a door in and a door out. They are called valves. They open when blood pushes forward and shut when it tries to flow back. The sound of your heartbeat comes from the doors closing.'],
      ['spark', 'The heart starts itself', 'A small spot in the right upper room sends out a signal for every beat. It runs along special paths, drawn in yellow. First the upper rooms squeeze, then the lower ones. This beat is slowed down.'],
    ],
    quiz: [['Which room has the thickest wall?', ['lv'], 'The left lower room. It pushes blood through the whole body.'], ['What stops blood from flowing backward?', ['doors'], 'The four doors, called valves.'], ['Where does every beat start?', ['spark'], 'At a small spot in the right upper room.']],
  },
  {
    place: 'cell', tab: 'One cell', title: 'Inside the heart muscle', legend: [CALCIUM], dims: true,
    load: cell({ ltype: 'tunnel', ttubule: 'tunnel', skin: 'tunnel', ryr: 'store', sr: 'store', serca: 'store', sarcomere: 'threads', zline: 'threads', mito: 'power', disc: 'link', gap: 'link' }, { tunnel: 'ttubule', store: 'sr', threads: 'sarcomere', power: 'mito', link: 'disc' }),
    labels: { tunnel: [102, 24, 'c'], store: [146, 82, 'c'], threads: [144, 137, 'c'], power: [143, 175, 'c'], link: [276, 100, 'r'] },
    parts: [['tunnel', 'Tunnel'], ['store', 'Store'], ['threads', 'Threads'], ['power', 'Power plant'], ['link', 'Link']],
    steps: [
      ['link', 'Cells that hold on to each other', 'Heart muscle is made of cells. Here one cell, on the left, meets the next one, on the right. They are firmly joined, and the signal to beat jumps straight across.'],
      ['tunnel', 'The signal dives in', 'The signal runs along the surface and down into tunnels, so it reaches the inside of the cell quickly.'],
      ['store', 'Calcium comes out', 'Calcium is not only for bones. When the signal arrives, the store lets it out. Watch the yellow dots.'],
      ['threads', 'The threads pull', 'Calcium switches the threads on. They slide into each other and the whole cell gets shorter. Many cells doing this together make one heartbeat. Then the calcium goes back and the cell relaxes.'],
      ['power', 'Power plants everywhere', 'The heart never takes a day off. That is why its cells are packed with tiny power plants, which make energy with the help of oxygen.'],
    ],
    quiz: [['What slides together to make the cell shorter?', ['threads'], 'The threads. Calcium switches them on.'], ['Where does most of the calcium come from?', ['store'], 'From the store inside the cell.'], ['What makes the energy?', ['power'], 'The tiny power plants.']],
  },
];

// ---- 2: first year ---------------------------------------------------------------------------------------------------------------------------------
const coronary = () => import('../art/learn/heart-coronary.js'), wall = () => import('../art/learn/heart-artery.js');
const CROWN = { aorta: [172, 66, 'r'], left: [196, 100, 'r'], lad: [212, 212, 'l'], diagonal: [254, 176, 'r'], circ: [262, 136, 'r'], rca: [104, 160, 'l'], marginal: [140, 262, 'c'], vein: [328, 226, 'l'] };
const LAYERS = { lumen: [156, 78, 'c'], intima: [8, 50, 'r'], media: [84, 27, 'r'], adventitia: [8, 13, 'r'], muscle: [96, 236, 'c'], slice: [285, 194, 'c'] };
const ROOMS = { sa: [83, 113, 'l'], ra: [66, 160, 'l'], tricuspid: [112, 204, 'l'], av: [146, 180, 'r'], rv: [148, 264, 'c'], pulmonary: [140, 88, 'l'], aortic: [200, 158, 'c'], la: [268, 84, 'r'], mitral: [264, 148, 'r'], lv: [328, 204, 'l'], bundle: [264, 262, 'r'] };
const IN_ROOMS = { ...same('sa', 'ra', 'tricuspid', 'av', 'rv', 'pulmonary', 'aortic', 'la', 'mitral', 'lv'), wall: 'lv', septum: 'lv', his: 'bundle', right: 'bundle', left: 'bundle' }, AT_ROOMS = { ...same('sa', 'ra', 'tricuspid', 'av', 'rv', 'pulmonary', 'aortic', 'la', 'mitral', 'lv'), bundle: 'right' };

const FIRST = [
  {
    place: 'organ', tab: 'Heart', title: 'The coronary vessels', legend: [['Artery', '#ff8468'], ['Vein', '#5c86d6']], spot: [213, 170], middle: 'Numbers', load: coronary,
    note: () => 'The heart faces you, so its left side is on your right. Tap an artery to see the area it feeds on the front. The bright drops show the flow: on the left side it is fastest while the heart relaxes.',
    numbers: 'Typical values for an adult at rest. Contraction squeezes the vessels inside the wall of the left ventricle, so most of its blood arrives in diastole. The right ventricle is thinner and gets blood during both phases.',
    labels: CROWN,
    chips: () => [['5% of cardiac output', 176, 60, 'c'], ['250 to 350 g', 160, 200, 'c'], ['12 × 8 × 6 cm', 160, 222, 'c'], ['Left: about 80%\nof flow in diastole', 328, 144, 'l'], ['RCA gives the posterior artery\nin 70 to 80% of people', 6, 264, 'r']],
    parts: [
      ['aorta', 'Aorta', 'Ascending aorta', 'Both coronary arteries start here, just above the cusps of the aortic valve.', () => [['Coronary flow', 'about 5% of cardiac output']]],
      ['left', 'Left main', 'Left main coronary artery', 'It splits into the LAD and the circumflex artery.', () => [['Feeds', 'most of the left side of the heart']]],
      ['lad', 'LAD', 'Left anterior descending artery (LAD)', 'Also called the anterior interventricular artery. It runs in the front groove between the ventricles, down to the tip (apex).', () => [['Supplies', 'front wall of the left ventricle, front two thirds of the septum'], ['Branches', 'diagonal and septal']]],
      ['diagonal', 'Diagonal', 'Diagonal branches', 'Branches of the LAD that run over the front and side of the left ventricle.', () => [['Come from', 'LAD']]],
      ['circ', 'Circumflex', 'Left circumflex artery (LCx)', 'Runs in the groove between the left atrium and the left ventricle, around to the back.', () => [['Supplies', 'side and back of the left ventricle'], ['Branches', 'marginal']]],
      ['rca', 'RCA', 'Right coronary artery (RCA)', 'Runs in the groove between the right atrium and the right ventricle. In most people it also gives the posterior descending artery at the back. This is called right dominance.', () => [['Supplies', 'right ventricle, lower wall'], ['Usually also', 'SA node and AV node']]],
      ['marginal', 'Marginal', 'Right (acute) marginal artery', 'A branch of the RCA along the lower edge of the right ventricle.', () => [['Comes from', 'RCA']]],
      ['vein', 'Great\ncardiac vein', 'Great cardiac vein', 'Starts at the tip, runs beside the LAD and then around to the back. There it becomes the coronary sinus, which opens into the right atrium.', () => [['Drains into', 'coronary sinus'], ['Its blood', 'low in oxygen']]],
    ],
    quiz: [
      ['Which artery runs in the front groove down to the tip?', ['lad'], 'The left anterior descending artery.'], ['Which artery usually supplies the AV node?', ['rca'], 'The RCA, in most people.'], ['Which artery runs around the left side to the back?', ['circ'], 'The circumflex artery.'],
      ['Which vessel carries blood toward the coronary sinus?', ['vein'], 'The great cardiac vein.'], ['Where do the coronary arteries start?', ['aorta'], 'At the aorta, just above its valve.'],
    ],
  },
  {
    place: 'near', tab: 'Artery', title: 'The wall of a coronary artery', legend: [['Red blood cell', '#e8483c'], ['LDL', '#ffc02c'], ['Endothelium', '#8878cc']], spot: [96, 236], middle: 'Numbers', load: async () => (await wall()).lesson,
    key: 'on', start: false, choices: [[false, 'Healthy'], [true, 'Plaque']],
    note: (on) => (on ? 'Atherosclerosis: LDL gets stuck under the lining. Macrophages take it up and become foam cells. Later a fibrous cap covers the fatty core.' : 'Healthy: a smooth lining and a wide opening.'),
    numbers: 'Poiseuille’s law: flow depends on the radius to the fourth power. Half the radius leaves 1/16 of the flow, if the pressure stays the same. In the body the small vessels further on widen and make up for part of this. The gold dots stand for LDL and are drawn far too large.',
    labels: LAYERS,
    chips: (on) => (on ? [['Diameter: about 50%', 156, 76, 'c'], ['Open area: about 25%', 156, 160, 'c'], ['Flow, same pressure: 1/16', 100, 236, 'c']] : [['Diameter: 100%', 156, 90, 'c'], ['Open area: 100%', 156, 116, 'c'], ['Flow: 16/16', 100, 236, 'c']]),
    parts: [
      ['lumen', 'Lumen', 'Lumen', 'The opening where the blood flows.', (on) => [['Diameter', on ? 'about half' : 'fully open']]],
      ['intima', 'Intima', 'Tunica intima', 'The innermost layer: a sheet of flat endothelial cells on a little connective tissue. Endothelium lines all blood vessels and the chambers of the heart.', (on) => [['Epithelium', 'simple squamous'], ['Border', 'internal elastic membrane'], ['Plaque', on ? 'grows here, under the endothelium' : 'none']]],
      ['media', 'Media', 'Tunica media', 'Smooth muscle with elastic fibers. It is generally the thickest layer of an artery. When it contracts, the vessel gets narrower.', () => [['Contracts', 'vasoconstriction'], ['Relaxes', 'vasodilation']]],
      ['adventitia', 'Externa', 'Tunica externa (adventitia)', 'A sheath of connective tissue, mostly collagen. In larger vessels, small vessels called vasa vasorum feed the outer wall.', () => [['Made of', 'mostly collagen']]],
      ['muscle', 'Heart muscle', 'Myocardium', 'The muscle that this artery feeds. The large coronary arteries lie on its surface and send branches into it.', () => [['Oxygen taken out', '70 to 80% already at rest'], ['So when it works harder', 'it needs more flow']]],
      ['slice', 'Cross-section', 'The same artery, cut across', 'From the inside out: intima, media, externa. With plaque, the opening is pushed to one side.', (on) => [['Open area', on ? 'about a quarter' : 'all of it']]],
    ],
    quiz: [['Which layer has the most smooth muscle?', ['media'], 'The tunica media.'], ['In which layer does a plaque grow?', ['intima'], 'In the intima, under the endothelium.'], ['Which layer is mostly collagen?', ['adventitia'], 'The tunica externa, or adventitia.'], ['What takes 70 to 80% of the oxygen out of its blood at rest?', ['muscle'], 'The muscle of the left ventricle. To get more oxygen it needs more flow.']],
  },
  {
    place: 'chambers', tab: 'Inside', title: 'Chambers, valves and signal', legend: [LOW, HIGH, SIGNAL], spot: [262, 190], middle: 'Numbers', dims: true, load: chambers({ ...IN_ROOMS }, AT_ROOMS),
    note: () => 'The heart cut open from the front. Follow one beat: SA node, atria, a short pause, ventricles. The valves only follow the pressure. Slowed down almost four times.',
    numbers: 'Peak pressures in mmHg, at rest. Each ventricle holds about 130 mL when full and pumps out 70 to 80 mL. The part that is pumped out, the ejection fraction, is about 55 to 70%. The valves of the two large arteries are drawn a little apart, so that you can see both.',
    labels: ROOMS,
    chips: () => [['60 to 100\na minute', 84, 110, 'l'], ['4 to 5 (mean)', 98, 146, 'c'], ['Pause: 0.1 s', 150, 168, 'c'], ['25', 160, 214, 'c'], ['Lung artery: 25/10', 268, 64, 'c'], ['Aorta: 120/80', 186, 34, 'c'], ['120', 234, 190, 'c'], ['All muscle reached\nafter 0.225 s', 240, 268, 'c']],
    parts: [
      ['sa', 'SA node', 'Sinoatrial (SA) node', 'The pacemaker. It lies in the upper right atrium, next to the opening of the superior vena cava, and fires by itself.', () => [['Its own rate', '60 to 100 a minute'], ['On the ECG', 'P wave: the atria depolarize']]],
      ['ra', 'Right\natrium', 'Right atrium', 'Collects blood low in oxygen from the superior and inferior vena cava and from the coronary sinus.', () => [['Next', 'tricuspid valve']]],
      ['tricuspid', 'Tricuspid', 'Tricuspid valve', 'Usually three leaflets, held by tendinous cords (chordae tendineae) and papillary muscles. They keep the leaflets from flipping back into the atrium.', () => [['Open in', 'ventricular diastole'], ['Closes with', 'the first heart sound (S1)']]],
      ['av', 'AV node', 'Atrioventricular (AV) node', 'At the bottom of the right atrium. It holds the signal for about 0.1 s, so the atria can finish filling the ventricles. Normally it is the only way for the signal to get down.', () => [['Delay', 'about 100 ms'], ['Its own rate', '40 to 60 a minute']]],
      ['rv', 'Right ventricle', 'Right ventricle', 'Pumps blood to the lungs. It moves the same amount as the left ventricle, but against much less resistance, so its wall is thinner.', () => [['Peak pressure', 'about 25 mmHg']]],
      ['pulmonary', 'Pulmonary', 'Pulmonary valve', 'A semilunar valve with three cusps, between the right ventricle and the pulmonary trunk. It has no cords.', () => [['Open in', 'ventricular systole'], ['Leads to', 'an artery with blood low in oxygen']]],
      ['aortic', 'Aortic', 'Aortic valve', 'A semilunar valve with three cusps, between the left ventricle and the aorta. The coronary arteries start just above it.', () => [['Open in', 'ventricular systole'], ['Closes with', 'the second heart sound (S2)']]],
      ['la', 'Left\natrium', 'Left atrium', 'Takes in blood high in oxygen, usually from four pulmonary veins. In the picture, those from the right lung pass behind the right atrium.', () => [['Next', 'mitral valve']]],
      ['mitral', 'Mitral', 'Mitral (bicuspid) valve', 'The only valve with two leaflets. Its cords go to two papillary muscles.', () => [['Open in', 'ventricular diastole'], ['Closes with', 'the first heart sound (S1)']]],
      ['lv', 'Left\nventricle', 'Left ventricle and septum', 'Pumps blood into the whole body, against high resistance. Its wall is much thicker than the right one. The interventricular septum separates the two ventricles.', () => [['Peak pressure', 'about 120 mmHg'], ['Full / after the beat', 'about 130 / 50 to 60 mL']]],
      ['bundle', 'Purkinje', 'Bundle of His, branches and Purkinje fibers', 'From the AV node the signal runs through the bundle of His and the right and left bundle branches in the septum to the tip. Purkinje fibers then spread it through both ventricles.', () => [['Reaches all muscle in', 'about 75 ms'], ['So contraction starts', 'near the tip and pushes blood up']]],
    ],
    quiz: [
      ['Which node sets the pace of the heart?', ['sa'], 'The SA node. It is the fastest.'], ['Where is the signal delayed for about 0.1 s?', ['av'], 'In the AV node, so the ventricles have time to fill.'], ['Which valve has only two leaflets?', ['mitral'], 'The mitral valve.'],
      ['Which valve opens when the left ventricle contracts?', ['aortic'], 'The aortic valve. The mitral valve is closed then.'], ['Which chamber gets blood from the pulmonary veins?', ['la'], 'The left atrium.'], ['Which chamber reaches the highest pressure?', ['lv'], 'The left ventricle, about 120 mmHg.'],
    ],
  },
  {
    place: 'cell', tab: 'One cell', title: 'Heart muscle cells', legend: [CALCIUM, SODIUM, POTASSIUM], middle: 'Numbers', dims: true,
    load: cell({ ...same('ttubule', 'ltype', 'ryr', 'sr', 'serca', 'ncx', 'pump', 'sarcomere', 'zline', 'mito', 'disc', 'gap') }, same('ttubule', 'ltype', 'ryr', 'sr', 'serca', 'ncx', 'pump', 'sarcomere', 'zline', 'mito', 'disc', 'gap')),
    note: () => 'One cell on the left, its neighbor on the right. A small amount of calcium comes in and makes the store release much more. Calcium binds to troponin and the filaments slide. Not to scale: proteins and calcium are drawn far too large.',
    numbers: 'About 20% of the calcium for a beat comes in from outside, the rest from the store. To relax, all of it has to leave the cytoplasm again: back into the store and out of the cell. The refractory period is long, so heart muscle cannot cramp the way skeletal muscle can.',
    labels: { ttubule: [102, 18, 'c'], ltype: [98, 74, 'l'], ryr: [126, 86, 'r'], sr: [163, 67, 'r'], serca: [160, 107, 'r'], ncx: [167, 42, 'r'], pump: [140, 18, 'r'], sarcomere: [144, 137, 'c'], zline: [190, 152, 'r'], mito: [58, 175, 'c'], disc: [278, 120, 'r'], gap: [228, 206, 'c'] },
    chips: () => [['From outside: about 20%', 100, 20, 'c'], ['From the store: the rest', 150, 82, 'c'], ['Sarcomere: about 2 µm,\nshorter when it contracts', 144, 137, 'c'], ['Refractory period: about 250 ms', 144, 222, 'c'], ['1% of the cells conduct, 99% contract', 150, 270, 'c']],
    parts: [
      ['ttubule', 'T-tubule', 'Transverse (T) tubule', 'A deep fold of the cell membrane that brings the action potential inside. In heart muscle it lies at the Z-line.', () => [['Together with one SR pouch', 'a diad (skeletal muscle: triad)']]],
      ['ltype', 'L-type channel', 'L-type calcium channel', 'Opens during the plateau of the action potential and lets a little calcium in. This is the trigger.', () => [['Type', 'voltage-gated channel'], ['Phase', '2, the plateau']]],
      ['ryr', 'RyR2', 'Ryanodine receptor (RyR2)', 'The release channel of the store. Calcium from outside opens it: calcium-induced calcium release.', () => [['Opened by', 'calcium']]],
      ['sr', 'SR', 'Sarcoplasmic reticulum (SR)', 'The calcium store of the cell. It wraps around the myofibrils. Here it is drawn beside the upper one only.', () => [['Holds', 'calcium for the next beat']]],
      ['serca', 'SERCA', 'SERCA pump (SERCA2a)', 'Pumps calcium back into the store, so the muscle can relax.', () => [['Type', 'pump, uses ATP']]],
      ['ncx', 'NCX', 'Sodium-calcium exchanger (NCX)', 'Moves calcium out of the cell in trade for sodium. In a steady rhythm as much calcium leaves as came in.', () => [['Driven by', 'the sodium gradient']]],
      ['pump', 'Na⁺/K⁺ pump', 'Sodium-potassium pump (Na⁺/K⁺-ATPase)', 'Keeps sodium low inside the cell. The exchanger beside it depends on that.', () => [['Per ATP', '3 sodium out, 2 potassium in']]],
      ['sarcomere', 'Sarcomere', 'Sarcomere', 'The smallest unit that contracts. Thin filaments (actin, light) slide along thick ones (myosin, pink). They do not get shorter themselves, only their overlap grows.', () => [['Switch', 'calcium binds to troponin C'], ['Dark A band', 'myosin'], ['Light I band', 'actin only']]],
      ['zline', 'Z-line', 'Z-line (Z-disc)', 'The border between two sarcomeres. The thin filaments are anchored here. Watch the Z-lines move closer in every beat.', () => [['Anchors', 'actin']]],
      ['mito', 'Mitochondria', 'Mitochondria', 'There are many of them, because the heart depends on oxygen to make its ATP.', () => [['Make', 'ATP']]],
      ['disc', 'Intercalated\ndisc', 'Intercalated disc', 'Joins two cells end to end. Desmosomes and fascia adherens (the violet patches) hold the cells together when they pull.', () => [['Lies at', 'a Z-line'], ['Contains', 'desmosomes, fascia adherens, gap junctions']]],
      ['gap', 'Gap junction', 'Gap junctions', 'Small channels between the cells. Ions pass straight through, so the action potential spreads and the muscle contracts as one.', () => [['Mostly on', 'the parts of the disc along the fibers']]],
    ],
    quiz: [
      ['What lets the trigger calcium in from outside?', ['ltype'], 'The L-type calcium channel.'], ['Through which channel does the store release calcium?', ['ryr'], 'Through the ryanodine receptor, RyR2.'], ['What pumps calcium back into the store?', ['serca'], 'SERCA. It uses ATP.'],
      ['What lets the signal pass to the next cell?', ['gap'], 'Gap junctions.'], ['Where does calcium bind to switch on contraction?', ['sarcomere'], 'To troponin on the thin filaments of the sarcomere.'], ['What brings the action potential deep into the cell?', ['ttubule'], 'The T-tubule.'],
    ],
  },
];

// ---- 3: medicine -----------------------------------------------------------------------------------------------------------------------------------
const MEDICINE = [
  {
    place: 'organ', tab: 'Heart', title: 'When a coronary artery closes', legend: [['Artery', '#ff8468'], ['Vein', '#5c86d6'], ['No blood flow', '#8c8494']], spot: [213, 170], middle: 'ECG', load: coronary,
    key: 'block', start: null, before: 'Blocked:', choices: [[null, 'None'], ['lad', 'LAD'], ['circ', 'LCx'], ['rca', 'RCA']],
    note: (b) => ({ null: 'All open. Choose an artery to close it near its start. The gray area loses its blood. You see only the front, so most of the area of the circumflex, and the lower wall, are out of view.', lad: 'LAD closed: anterior infarction. The front wall, the tip and the front two thirds of the septum lose their blood.', circ: 'Circumflex closed: the side and back of the left ventricle lose their blood. Most of this area is behind the edge of the picture.', rca: 'RCA closed: the lower (inferior) wall loses blood in most people, and often the right ventricle. The AV node can be affected, so the heart may beat slowly.' })[b],
    numbers: 'ST elevation shows roughly where the wall is short of blood. Leads overlap and people differ, so the picture gives the typical pattern. Lasting damage begins within 20 minutes to 2 hours. If the artery is to be opened with a catheter, guidelines aim for 90 minutes, or 120 minutes when a transfer is needed.',
    labels: CROWN,
    chips: (b) => [...(b && b !== 'lad' ? [] : [['Front: V1 to V4', 214, 200, 'c']]), ...(b && b !== 'circ' ? [] : [['Side: I, aVL,\nV5, V6', 328, 160, 'l']]), ...(b && b !== 'rca' ? [] : [['Lower wall: II, III, aVF', 130, 262, 'c'], ['Right ventricle:\nright-sided leads', 92, 186, 'c']])],
    parts: [
      ['aorta', 'Aorta', 'Aortic pressure in diastole', 'About 80% of the resting flow to the left ventricle happens in diastole. It is driven by the pressure in the aorta at that time. A fast heart rate shortens diastole and needs more oxygen, so it hurts twice.', () => [['First to suffer', 'the inner layer (subendocardium)'], ['Oxygen reserve', 'small: 70 to 80% is taken out at rest']]],
      ['left', 'Left main', 'Left main coronary artery', 'It feeds both the LAD and the circumflex, so a closure here threatens most of the left ventricle.', () => [['Splits into', 'LAD and circumflex']]],
      ['lad', 'LAD', 'LAD: anterior infarction', 'Its septal branches also feed the bundle of His and most of the right bundle branch. That is one reason why a new bundle branch block can appear with a large anterior infarction.', (b) => [['ST elevation', 'V1 to V4, up to V6 if large'], ['Right now', b === 'lad' ? 'closed' : 'open']]],
      ['diagonal', 'Diagonal', 'First diagonal branch', 'If only this branch closes, the changes can be small and high on the side wall.', () => [['ST elevation', 'I and aVL (high lateral)']]],
      ['circ', 'Circumflex', 'Circumflex: lateral and posterior infarction', 'The standard leads see the back of the heart poorly. ST depression in V1 to V3 can be the mirror image of a posterior infarction.', (b) => [['ST elevation', 'I, aVL, V5, V6'], ['For the back', 'extra leads V7 to V9'], ['Right now', b === 'circ' ? 'closed' : 'open']]],
      ['rca', 'RCA', 'RCA: inferior infarction', 'It gives the posterior descending artery in 70 to 80% of people (right dominance). In the others the circumflex does, and then a circumflex closure can look inferior.', (b) => [['ST elevation', 'II, III, aVF'], ['Mirror image', 'ST depression in I and aVL'], ['Right now', b === 'rca' ? 'closed' : 'open']]],
      ['marginal', 'Marginal', 'Right ventricular infarction', 'Usually from a closure early in the RCA. The weak right ventricle then depends on its filling (preload). Nitrates and diuretics lower that and can make the blood pressure crash.', () => [['Clues', 'low blood pressure, full neck veins, clear lungs'], ['ECG', 'right-sided leads']]],
      ['vein', 'Great\ncardiac vein', 'Coronary veins as a way in', 'The coronary sinus and its veins lead from the right atrium to the outside of the left ventricle. In cardiac resynchronization therapy, a pacing wire is placed there.', () => [['Helps in', 'heart failure with ventricles that contract out of step']]],
    ],
    quiz: [['ST elevation in II, III and aVF. Which artery comes to mind first?', ['rca'], 'These leads look at the lower wall, usually fed by the RCA.'], ['ST elevation in V1 to V4. Which artery?', ['lad'], 'The LAD: an anterior infarction.'], ['Which artery is suspected when leads V7 to V9 are added?', ['circ'], 'The circumflex, which feeds the back of the left ventricle in many people.'], ['Low blood pressure, full neck veins, clear lungs. Which branch feeds the ventricle that is failing?', ['marginal', 'rca'], 'The right marginal artery, from the RCA. This is a right ventricular infarction.'], ['Which vessel leads to the place for a left ventricular pacing wire?', ['vein'], 'The coronary veins, reached through the coronary sinus.']],
  },
  {
    ...FIRST[1], title: 'Plaque and the drugs against it', middle: 'Drugs',
    note: (on) => (on ? 'Plaque in the intima. Narrowing causes angina during effort. A torn cap exposes the core, a clot forms and the artery can close: a heart attack.' : 'Healthy. Steady, smooth flow keeps the endothelium quiet. Plaques prefer branches and curves, where the flow is disturbed.'),
    numbers: 'Angina during effort is expected when about 70% of the opening is blocked. Many heart attacks come from a cap that tears, so lowering the risk of rupture and clots matters as much as the width.',
    chips: () => [['Aspirin, clopidogrel:\nplatelets', 100, 100, 'c'], ['Statins: less LDL', 230, 120, 'c'], ['Nitroglycerin, calcium\nchannel blockers', 150, 24, 'c'], ['Beta-blockers: less oxygen needed', 118, 232, 'c'], ['Stent', 285, 194, 'c']],
    parts: [
      ['lumen', 'Lumen', 'Blood, platelets and clots', 'Aspirin blocks the enzyme cyclooxygenase in platelets for good, so they make no thromboxane A2. Clopidogrel blocks the P2Y12 receptor for ADP. After a stent, the two are often combined for a time.', (on) => [['Aspirin', 'irreversible, for the life of the platelet'], ['Right now', on ? 'narrow, but no clot' : 'wide open']]],
      ['intima', 'Intima', 'Endothelium and plaque', 'LDL slips under the endothelium and gets stuck. Macrophages and smooth muscle cells take it up and become foam cells. A thin cap (under 65 µm) over a large core tears most easily.', (on) => [['Risk factors', 'LDL, high blood pressure, diabetes, smoking'], ['Statins', 'block HMG-CoA reductase: the liver takes up more LDL'], ['Right now', on ? 'fatty core, crystals, calcium, fibrous cap' : 'smooth']]],
      ['media', 'Media', 'Smooth muscle as a drug target', 'Nitroglycerin turns into nitric oxide. That raises cGMP and relaxes smooth muscle. Its main help in angina is that it widens veins: less blood returns, and the heart needs less oxygen.', () => [['Amlodipine', 'blocks L-type calcium channels, widens arteries'], ['Spasm of the media', 'can cause angina without a tight plaque']]],
      ['adventitia', 'Externa', 'Vasa vasorum', 'In arteries, the small vessels that feed the wall reach only its outer part. New, fragile vessels can grow into a plaque and bleed.', () => [['Bleeding inside', 'makes a plaque less stable']]],
      ['muscle', 'Heart muscle', 'Myocardium: supply and demand', 'Small arteries set the flow and widen when the muscle works harder. When that reserve is used up, behind a tight narrowing for example, the muscle runs short of oxygen. Beta-blockers lower heart rate and force, so it needs less.', () => [['Stable angina', 'comes with effort, goes with rest'], ['Infarction', 'cells die and release troponin']]],
      ['slice', 'Cross-section', 'Opening the artery again', 'In percutaneous coronary intervention (PCI), a balloon widens the narrow place and a metal mesh, the stent, holds it open. Small gains in width bring large gains in flow.', (on) => [['Flow follows', 'radius to the fourth power'], ['Open area', on ? 'about a quarter' : 'all of it']]],
    ],
    quiz: [['Which layer relaxes when nitroglycerin turns into nitric oxide?', ['media'], 'The smooth muscle of the media.'], ['Where does LDL get stuck first?', ['intima'], 'In the intima, just under the endothelium.'], ['Where do aspirin and clopidogrel work?', ['lumen'], 'On platelets in the blood.'], ['Which tissue needs less oxygen with a beta-blocker?', ['muscle'], 'The heart muscle: slower and less forceful beats.']],
  },
  {
    ...FIRST[2], title: 'Valves, pressures and rhythm', middle: 'Pressures', legend: [LOW, HIGH, SIGNAL],
    key: 'valve', start: null, choices: [[null, 'Healthy'], ['as', 'Aortic stenosis'], ['mr', 'Mitral leak']],
    note: (v) => ({ null: 'Healthy. All four valves are closed twice in every beat, for a moment: while pressure builds up and while it falls.', as: 'Aortic stenosis: stiff, calcified cusps open only a little. The left ventricle has to push harder and its wall gets thicker (concentric hypertrophy).', mr: 'Mitral regurgitation: the leaflets do not meet. In every systole some blood goes back into the left atrium. Over time the left atrium and ventricle get larger.' })[v],
    numbers: 'Peak pressures in mmHg. In severe aortic stenosis the valve area is 1.0 cm² or less and the mean pressure difference 40 mmHg or more. The switch shows typical changes of long-standing disease. The sizes are not measured values.',
    chips: (v) => [['Right atrium: 4 to 5', 66, 160, 'c'], ['25', 160, 206, 'c'], ['Lung artery: 25/10', 268, 62, 'c'], ['Aorta: 120/80', 186, 32, 'c'], [v === 'as' ? 'Much higher\nthan the aorta' : '120', 236, 196, 'c'], ...(v === 'mr' ? [['Higher than normal', 262, 112, 'c']] : [])],
    parts: [
      ['sa', 'SA node', 'SA node: rate', 'Sympathetic nerves speed it up through beta-1 receptors. The vagus nerve slows it down. It has no fast sodium channels, so its action potential rises slowly.', () => [['Slowed by', 'beta-blockers, vagus nerve'], ['Blood from', 'RCA in about two thirds of people']]],
      ['ra', 'Right\natrium', 'Right atrium', 'When the right heart fails, blood backs up into the veins of the body: full neck veins and swollen legs.', () => [['Mean pressure', '4 to 5 mmHg']]],
      ['tricuspid', 'Tricuspid', 'Tricuspid valve', 'The AV node lies close to its septal leaflet, in the triangle of Koch. Surgeons and electrophysiologists use this triangle as a landmark.', () => [['Papillary muscles', 'three']]],
      ['av', 'AV node', 'AV node: the gate', 'It limits how many signals get down, which protects the ventricles in atrial fibrillation. In complete block, atria and ventricles beat independently. Most patients then need a pacemaker.', () => [['Slowed by', 'beta-blockers, verapamil, diltiazem, digoxin'], ['On the ECG', 'PR interval, normally 120 to 200 ms'], ['Blood from', 'usually the RCA']]],
      ['rv', 'Right ventricle', 'Right ventricle', 'Built for low pressure. The moderator band crosses it and carries part of the right bundle branch.', () => [['Peak pressure', 'about 25 mmHg'], ['If both ventricles share a hole', 'ventricular septal defect: flow from left to right at first']]],
      ['pulmonary', 'Pulmonary', 'Pulmonary valve', 'It closes slightly after the aortic valve, so the second heart sound can split. It is the valve least often diseased in adults.', () => [['Second heart sound', 'aortic part first, then pulmonary']]],
      ['aortic', 'Aortic', 'Aortic valve', 'Narrowing gives a harsh systolic murmur that gets louder and then softer and spreads to the carotid arteries. Once angina, fainting or breathlessness appear, survival without a new valve is short.', (v) => [['Causes', 'calcification with age, bicuspid valve'], ['Pulse', 'weak and slow to rise'], ['Right now', v === 'as' ? 'opens only a little' : 'opens fully']]],
      ['la', 'Left\natrium', 'Left atrium', 'High pressure here backs up into the lungs and causes breathlessness. A stretched atrium tends to fibrillate.', (v) => [['Right now', v === 'mr' ? 'larger, takes blood from two sides' : 'normal size']]],
      ['mitral', 'Mitral', 'Mitral valve', 'A leak gives a murmur through all of systole, loudest at the apex and spreading to the left armpit. After an infarction, a papillary muscle can tear, most often the posteromedial one, because it has only one blood supply.', (v) => [['Causes', 'prolapse, rheumatic disease, enlarged ventricle'], ['Right now', v === 'mr' ? 'leaks in systole' : 'closes tightly']]],
      ['lv', 'Left\nventricle', 'Left ventricle', 'More filling stretches the fibers and makes the next beat stronger: the Frank-Starling mechanism. High pressure makes the wall thicker, extra volume makes the chamber larger.', (v) => [['Ejection fraction', 'about 55 to 70%'], ['Right now', v === 'as' ? 'thick wall, stiffer, needs more oxygen' : v === 'mr' ? 'larger, moves extra blood' : 'normal']]],
      ['bundle', 'Purkinje', 'Bundle branches', 'If one branch is blocked, its ventricle is activated late, from muscle cell to muscle cell. The QRS complex on the ECG gets wide.', () => [['Complete block', 'QRS of 120 ms or more'], ['Right branch', 'thin, fed mostly by septal branches of the LAD']]],
    ],
    quiz: [['A harsh systolic murmur spreads to the carotid arteries. Which valve?', ['aortic'], 'The aortic valve: aortic stenosis.'], ['A murmur through all of systole spreads to the left armpit. Which valve?', ['mitral'], 'The mitral valve: mitral regurgitation.'], ['Which part do verapamil and digoxin slow to protect the ventricles in atrial fibrillation?', ['av'], 'The AV node.'], ['Where is the fault when the QRS complex is wide in a bundle branch block?', ['bundle'], 'In a bundle branch. Its ventricle is activated late.'], ['Which chamber gets a thicker wall in aortic stenosis?', ['lv'], 'The left ventricle, because it pushes against a narrow valve.'], ['In which chamber does pressure rise first when the mitral valve leaks?', ['la'], 'The left atrium. From there it backs up into the lungs.']],
  },
  {
    place: 'cell', tab: 'One cell', title: 'Calcium and the force of a beat', legend: [CALCIUM, SODIUM, POTASSIUM], middle: 'Drugs', dims: true,
    load: cell({ ...same('beta', 'pump', 'ncx', 'ltype', 'ryr', 'sr', 'serca', 'sarcomere', 'mito', 'disc', 'gap'), ttubule: 'ltype', zline: 'sarcomere' }, same('beta', 'pump', 'ncx', 'ltype', 'ryr', 'sr', 'serca', 'sarcomere', 'mito', 'disc', 'gap')),
    key: 'drug', start: null, choices: [[null, 'None'], ['adrenaline', 'Adrenaline'], ['beta', 'Beta-blocker'], ['digoxin', 'Digoxin']],
    note: (d) => ({ null: 'No drug. In a steady rhythm, the calcium that comes in equals the calcium that leaves, beat for beat.', adrenaline: 'Adrenaline (epinephrine) on beta-1 receptors: more calcium comes in and the store fills more. The beat is stronger, relaxes faster and comes more often.', beta: 'A beta-blocker keeps adrenaline and norepinephrine off the receptor: less calcium, a weaker and slower beat, less oxygen needed.', digoxin: 'Digoxin blocks the sodium-potassium pump. Sodium rises, so the exchanger moves less calcium out and the store fills up. The beat gets stronger. Through the vagus nerve the heart also slows down.' })[d],
    numbers: 'The switch shows the direction of a change, not measured sizes. In the short term, beta-blockers make the beat weaker. In heart failure with a low ejection fraction, some of them still improve heart function over months, because they shield the heart from constant stress signals. Digoxin does not make people with heart failure live longer.',
    labels: { beta: [118, 22, 'l'], pump: [122, 14, 'r'], ncx: [167, 42, 'r'], ltype: [98, 74, 'l'], ryr: [126, 86, 'r'], sr: [163, 67, 'r'], serca: [160, 107, 'r'], sarcomere: [144, 137, 'c'], mito: [58, 175, 'c'], disc: [278, 120, 'r'], gap: [228, 206, 'c'] },
    chips: (d) => [['Adrenaline +\nBeta-blockers −', 4, 20, 'r'], ['Digoxin −', 142, 16, 'c'], ['Verapamil, diltiazem −', 100, 80, 'c'], [{ null: 'Normal force', adrenaline: 'Stronger, faster', beta: 'Weaker, slower', digoxin: 'Stronger, slower' }[d], 144, 137, 'c']],
    parts: [
      ['beta', 'Beta-1\nreceptor', 'Beta-1 receptor', 'Works through a Gs protein: more cAMP, then protein kinase A. The kinase puts phosphate on L-type channels, on phospholamban and on troponin I.', (d) => [['Switched on by', 'norepinephrine, adrenaline, dobutamine'], ['Blocked by', 'metoprolol, bisoprolol'], ['Right now', { null: 'free', adrenaline: 'active', beta: 'blocked', digoxin: 'free' }[d]]]],
      ['pump', 'Na⁺/K⁺ pump', 'Na⁺/K⁺-ATPase: the target of digoxin', 'Digoxin has a narrow safe range. Too much causes nausea, yellow vision and dangerous rhythms. Low potassium makes the heart more sensitive to it.', (d) => [['Too much digoxin', 'potassium in the blood rises'], ['Right now', d === 'digoxin' ? 'partly blocked' : 'working']]],
      ['ncx', 'NCX', 'Sodium-calcium exchanger', 'Brings sodium in and calcium out. When calcium leaks from the store between beats, it carries a current that can set off an extra beat (delayed afterdepolarization).', (d) => [['Per calcium out', '3 sodium in'], ['Right now', d === 'digoxin' ? 'slowed by high sodium in the cell' : 'balances the calcium that came in']]],
      ['ltype', 'L-type channel', 'L-type channel: calcium channel blockers', 'Verapamil and diltiazem act on the heart and slow the AV node. Amlodipine and other dihydropyridines act mostly on blood vessels.', (d) => [['Calcium let in now', { null: 'normal', adrenaline: 'more', beta: 'less', digoxin: 'normal' }[d]], ['Low ejection fraction', 'verapamil and diltiazem are avoided']]],
      ['ryr', 'RyR2', 'RyR2: when the store leaks', 'A faulty RyR2 can leak calcium under stress. This causes catecholaminergic polymorphic ventricular tachycardia (CPVT): fainting during exercise or strong emotion, with a normal resting ECG.', () => [['Share of CPVT', '55 to 65% of cases'], ['Treated with', 'beta-blockers, often also flecainide']]],
      ['sr', 'SR', 'The store sets the force', 'The more calcium the store holds, the more it releases. Adrenaline and digoxin both fill it, in different ways.', (d) => [['Released now', { null: 'normal', adrenaline: 'much more', beta: 'less', digoxin: 'more' }[d]]]],
      ['serca', 'SERCA', 'SERCA and phospholamban', 'Phospholamban is a brake on SERCA. Phosphate takes the brake off, so calcium returns faster: the heart relaxes sooner and the store fills more. In heart failure SERCA often works less well.', (d) => [['Brake', d === 'adrenaline' ? 'off' : d === 'beta' ? 'more on' : 'partly on']]],
      ['sarcomere', 'Sarcomere', 'Sarcomere: stretch and disease', 'Within the normal range, more stretch gives more force. Troponin that appears in the blood is a sign of damaged heart muscle cells.', (d) => [['Working length', 'about 1.8 to 2.2 µm'], ['Faulty proteins', 'hypertrophic cardiomyopathy (MYH7, MYBPC3)'], ['Shortening now', { null: 'normal', adrenaline: 'more', beta: 'less', digoxin: 'more' }[d]]]],
      ['mito', 'Mitochondria', 'Mitochondria: no reserve', 'The heart can hardly work without oxygen. It burns fatty acids, sugar and ketones. When an artery closes, mitochondria swell within about 20 minutes.', (d) => [['Oxygen needed now', { null: 'normal', adrenaline: 'more', beta: 'less', digoxin: 'depends on force and rate' }[d]]]],
      ['disc', 'Intercalated\ndisc', 'Disc: disease of the desmosome', 'Faulty desmosome proteins let cells come apart. Fat and scar replace muscle, mostly in the right ventricle. This is arrhythmogenic right ventricular cardiomyopathy (ARVC).', () => [['Risk', 'dangerous rhythms, even in young people']]],
      ['gap', 'Gap junction', 'Gap junctions: speed of the signal', 'They are made of proteins called connexins. Fewer open channels slow the signal, and slow, uneven conduction helps rhythm disorders to start.', () => [['AV node', 'has few of them, so it conducts slowly']]],
    ],
    quiz: [['Which protein does digoxin block?', ['pump'], 'The sodium-potassium pump.'], ['Phospholamban is a brake on which pump?', ['serca'], 'SERCA. Phosphate takes the brake off.'], ['Fainting during exercise, normal resting ECG: CPVT. Which channel is most often faulty?', ['ryr'], 'The ryanodine receptor, RyR2.'], ['Which channel does verapamil block?', ['ltype'], 'The L-type calcium channel.'], ['Where do faulty desmosome proteins cause disease?', ['disc'], 'At the intercalated disc: ARVC.'], ['With digoxin, which protein moves less calcium out of the cell?', ['ncx'], 'The sodium-calcium exchanger, because sodium in the cell is high.']],
  },
];

export const LESSONS = { 1: SIMPLE, 2: FIRST, 3: MEDICINE };
const ox = (n, name, page) => [`OpenStax Anatomy and Physiology 2e, ${n} ${name}`, `https://openstax.org/books/anatomy-and-physiology-2e/pages/${page}`], stat = (name, id) => [`StatPearls: ${name}`, `https://www.ncbi.nlm.nih.gov/books/NBK${id}/`], pmc = (name, id) => [name, `https://pmc.ncbi.nlm.nih.gov/articles/PMC${id}/`];
export const SOURCES = [
  ox('19.1', 'Heart Anatomy', '19-1-heart-anatomy'), ox('19.2', 'Cardiac Muscle and Electrical Activity', '19-2-cardiac-muscle-and-electrical-activity'), ox('19.3', 'Cardiac Cycle', '19-3-cardiac-cycle'), ox('19.4', 'Cardiac Physiology', '19-4-cardiac-physiology'),
  ox('20.1', 'Structure and Function of Blood Vessels', '20-1-structure-and-function-of-blood-vessels'), ox('20.2', 'Blood Flow, Blood Pressure, and Resistance', '20-2-blood-flow-blood-pressure-and-resistance'), ox('20.5', 'Circulatory Pathways', '20-5-circulatory-pathways'), ox('3.1', 'The Cell Membrane', '3-1-the-cell-membrane'),
  stat('Physiology, Coronary Circulation', 482413), stat('Coronary Arteries', 534790), stat('Right Coronary Arteries', 537357), stat('Left Anterior Descending Artery', 482375), stat('Heart Veins', 549786), stat('Coronary Sinus', 557566),
  stat('Physiology, Cardiac Cycle', 459327), stat('Physiology, Heart Sounds', 541010), stat('Heart Pulmonic Valve', 547706), stat('Physiology, Sinoatrial Node', 459238), stat('Atrioventricular Node', 557664), stat('Atherosclerosis', 507799),
  stat('Anatomy, Cardiac Muscle', 535355), stat('Physiology, Cardiac Muscle', 572070), pmc('Calcium and Excitation-Contraction Coupling in the Heart, review', 5497788), pmc('Sodium-calcium exchanger, review', 4746289), pmc('Cardiac sarcomere mechanics, review', 8553709),
];
// Used for level 3. Read through Europe PMC: the passages that matter, not every article from start to end.
export const MEDICINE_SOURCES = [
  stat('Myocardial Infarction', 537076), stat('Acute ST-Segment Elevation Myocardial Infarction', 532281), stat('Anterior Myocardial Infarction', 562234), stat('Inferior Myocardial Infarction', 470572), stat('Lateral Wall Myocardial Infarction', 537228), stat('Right Ventricular Myocardial Infarction', 431048), stat('Electrocardiogram', 549803), stat('Heart Arteries', 470522),
  stat('Coronary Artery Disease', 564304), stat('Stable Angina', 559016), stat('Percutaneous Coronary Intervention', 556123), stat('Salicylic Acid (Aspirin)', 519032), stat('Clopidogrel', 470539), stat('Statin Medications', 430940), stat('Nitroglycerin', 482382), stat('Calcium Channel Blockers', 482473), stat('Beta Blockers', 532906), stat('Selective Beta-1 Blockers', 499982), pmc('Wall shear stress and atherosclerosis, review', 10106633),
  stat('Aortic Stenosis', 557628), stat('Mitral Regurgitation', 553135), stat('Papillary Muscle Rupture', 499976), stat('Ventricular Septal Defect', 470330), stat('Physiology, Frank Starling Law', 470295), stat('Third-Degree Atrioventricular Block', 545199), stat('Left Bundle Branch Block', 482167), stat('Right Bundle Branch Block', 507872),
  stat('Digoxin', 556025), stat('Cardiac Glycoside and Digoxin Toxicity', 459165), stat('Dobutamine', 470431), stat('Histology, Heart', 545143), stat('Arrhythmogenic Right Ventricular Cardiomyopathy', 470378), pmc('How digoxin works on the sodium-calcium exchanger', 12710698), pmc('Beta-adrenergic signaling in the heart, review', 2323471), pmc('Diastolic calcium in the heart, review', 7004450), pmc('CPVT, review', 9820193), pmc('The intercalated disc, review', 2879923), pmc('Intercalated disc and conduction, review', 4201087),
];
