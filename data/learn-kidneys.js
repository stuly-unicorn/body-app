// The kidney lessons under the microscope, at three levels: Simple, First year and Medicine. js/learn.js shows them.
//
//   LESSONS[level]  the views of a level, from the whole organ to one cell
//   place    which views belong together, so that changing the level keeps you at the same place
//   steps    level 1 only: [id, title, text]
//   parts    [id, short name on the picture, full name, what it does, facts [label, value]]   facts may depend on the switch
//   labels   where the names stand: { id: [x, y, side] }   side: l, r or c (the text ends at, starts at, or is centered on that place)
//   chips    the second tab, called middle: (switch) => [[text, x, y, side]]    choices: the switch, [value, name]
//   quiz     [question, ids that are right, why]
//   The pictures are always the healthy ones (level 0), never the person's own. Sources are at the bottom.
import { basic, both, pct } from './learn-kit.js';
const ART = {
  kidneys: async () => { const m = await import('../art/fine/kidneys.js'); return { W: m.FW, H: m.FH, still: (sec) => m.draw(0, { t: (sec / 3.4) % 1 }) }; },
  cell: async () => { const m = await import('../art/tubule-cell.js'); return { W: m.W, H: m.H, still: (sec) => m.draw(0, { t: (sec / 6) % 1, lesson: true }) }; },
};
const NEPHRON = {
    id: 'nephron', organ: 'Kidney', title: 'One nephron', key: 'on', start: true, choices: [[true, 'High ADH'], [false, 'Low ADH']],
    legend: [['Sodium', '#f8c43c'], ['Water', '#50b8f8'], ['Glucose', '#e07cc0']],
    note: (on) => (on ? 'High ADH, for example when you are thirsty: the collecting duct lets water out, so the urine is small in amount and strong.' : 'Low ADH, for example after a lot of water: water stays in the collecting duct, so the urine is large in amount and weak.'),
    numbers: 'Concentration in mOsm/kg. The color of the fluid shows it too: pale is weak, amber is strong. 1,200 is only reached in the longest loops. With low ADH, the values around the loop and in the distal tubule are estimates.',
    labels: { glomerulus: [126, 12, 'c'], pct: [6, 112, 'r'], desc: [54, 188, 'l'], thin: [83, 254, 'c'], thick: [114, 188, 'r'], dct: [212, 20, 'c'], cd: [262, 62, 'c'], vasa: [192, 306, 'c'] },
    chips: (on) => [['300', 136, 28, 'c'], ['300', 80, 42, 'c'], [on ? '1,200' : '600', 83, 314, 'c'], ['100', 118, 100, 'c'], [on ? '300' : '80', 200, 84, 'c'], [on ? '1,200' : '50', 226, 318, 'c'], ['Tissue', 294, 104, 'l'], ['300', 294, 124, 'l'], [on ? '750' : '450', 294, 217, 'l'], [on ? '1,200' : '600', 294, 300, 'l']],
    parts: [
      ['glomerulus', 'Glomerulus', 'Glomerulus and Bowman’s capsule', 'Blood pressure pushes water and small particles out of the capillaries. Blood cells and nearly all protein stay in the blood.', () => [['Filtered', 'about 180 L a day'], ['Concentration', '300 mOsm/kg, like plasma']]],
      ['pct', 'Proximal tubule', 'Proximal convoluted tubule (PCT)', 'Takes back most of everything: about 65% of the sodium, 67% of the water, and nearly all glucose and amino acids. Water follows the sodium, so the concentration stays the same.', () => [['Water left', pct(33)], ['Sodium left', pct(35)], ['Concentration', '300 mOsm/kg']]],
      ['desc', 'Descending\nlimb', 'Descending limb of the loop of Henle', 'Lets water out but hardly any salt. The tissue around it gets saltier with depth, so water leaves and the fluid becomes more concentrated.', (on) => [['Water left', pct(18)], ['Sodium left', pct(35)], ['At the tip', on ? 'up to 1,200 mOsm/kg' : 'about 600 mOsm/kg']]],
      ['thin', 'Thin limb', 'Thin ascending limb', 'No water gets through here. Some salt drifts out by itself, from strong to weak.', () => [['Water', 'cannot leave'], ['Salt', 'passive, no pump needed']]],
      ['thick', 'Thick limb', 'Thick ascending limb', 'Takes salt out with the NKCC2 transporter, but no water can follow. This dilutes the fluid and makes the medulla salty. Loop diuretics such as furosemide block NKCC2.', () => [['Water left', pct(18)], ['Sodium left', pct(10)], ['Concentration', 'down to about 100 mOsm/kg']]],
      ['dct', 'Distal tubule', 'Distal convoluted tubule (DCT)', 'Takes back about 5% of the sodium with the NCC transporter, which thiazides block. Where it starts, it touches its own glomerulus: that is the macula densa. Only its last part lets water out, and only with ADH.', (on) => [['Water left', on ? 'about 10%' : pct(18)], ['Sodium left', pct(5)], ['Concentration', on ? 'back up to about 300 mOsm/kg' : 'about 80 mOsm/kg']]],
      ['cd', 'Collecting\nduct', 'Collecting duct', 'Makes the final urine. ADH puts water channels (aquaporin 2) into its cells. Aldosterone makes it take back more sodium through ENaC channels.', (on) => [['Water left', on ? 'less than 1%' : 'about 10%'], ['Sodium left', 'less than 1%'], ['Urine', on ? 'up to 1,200 mOsm/kg' : 'down to 50 mOsm/kg']]],
      ['vasa', 'Vasa recta', 'Vasa recta', 'Capillaries beside the loop that carry away the water and salt taken back in the medulla. Their hairpin shape and slow flow keep the medulla salty.', () => [['Leaves at', 'a little over 300 mOsm/kg']]],
    ],
    quiz: [
      ['Where is most of the filtered sodium taken back?', ['pct'], 'The proximal tubule takes back about 65%.'], ['Which part lets water out but hardly any salt?', ['desc'], 'The descending limb has many water channels.'],
      ['Where does the NKCC2 transporter work?', ['thick'], 'In the thick ascending limb. Loop diuretics block it.'], ['Where does ADH have its largest effect on the final urine?', ['cd'], 'In the collecting duct, by adding aquaporin 2.'],
      ['Where is almost all glucose taken back?', ['pct'], 'In the proximal tubule, together with sodium (SGLT).'], ['Where is blood filtered?', ['glomerulus'], 'In the glomerulus, about 180 L a day.'],
    ],
  };
const DOTS = [['Water', '#50b8f8'], ['Salt', '#f8c43c'], ['Sugar', '#e07cc0']], IONS = [['Sodium', '#f8c43c'], ['Water', '#50b8f8'], ['Glucose', '#e07cc0'], ['Potassium', '#a8d83c']];

// ---- 1: no knowledge ------------------------------------------------------------------------------------------------------------------------------
const SIMPLE = [
  {
    place: 'organ', tab: 'Kidneys', title: 'What the kidneys do', legend: [], spot: [60, 60],
    load: basic(ART.kidneys, { artery: [180, 96], kidney: [50, 130], vein: [172, 108], tubes: [124, 190], bladder: [148, 288] }, [...both('kidney', [[60, 60], [30, 100], [60, 180], [90, 60], [240, 50], [262, 100], [240, 170], [215, 60]]), ...both('artery', [[158, 30], [158, 170]]), ...both('vein', [[137, 30], [137, 170], [120, 116]]), ...both('tubes', [[172, 190], [126, 225], [170, 225], [84, 120], [212, 114]])]),
    labels: { artery: [204, 84, 'c'], kidney: [50, 112, 'c'], vein: [124, 146, 'c'], tubes: [178, 212, 'l'], bladder: [148, 288, 'c'] },
    parts: [['artery', 'Blood in'], ['kidney', 'Kidney'], ['vein', 'Clean blood out'], ['tubes', 'Tubes'], ['bladder', 'Bladder']],
    steps: [
      ['artery', 'Blood comes in', 'You have two kidneys, each about the size of your fist. When you rest, about a quarter of the blood your heart pumps goes to them.'],
      ['kidney', 'The kidneys clean it', 'Each kidney holds about a million tiny filters. They take out waste, extra water and extra salt.'],
      ['vein', 'Clean blood goes back', 'The cleaned blood returns to the heart. This goes on all day and all night.'],
      ['tubes', 'The rest becomes urine', 'What your body does not need is now urine. Two tubes squeeze it down to the bladder.'],
      ['bladder', 'The bladder stores it', 'It stretches as it fills, until you go to the toilet. Most people make 1 to 2 liters of urine a day.'],
    ],
    quiz: [['Where is the blood cleaned?', ['kidney'], 'In the kidneys, by about a million tiny filters in each one.'], ['Where is urine stored?', ['bladder'], 'In the bladder, until you go to the toilet.'], ['What carries urine down from the kidneys?', ['tubes'], 'Two tubes, one from each kidney.']],
  },
  {
    place: 'tube', tab: 'One filter', title: 'How one filter works', legend: [...DOTS, ['Waste', '#7cb038']], spot: [76, 190], dims: true,
    load: () => import('../art/learn/filter.js'),
    labels: { blood: [4, 12, 'r'], filter: [104, 34, 'c'], tube: [100, 262, 'c'], back: [214, 56, 'c'], urine: [262, 288, 'c'] },
    parts: [['blood', 'Blood in'], ['filter', 'Filter'], ['tube', 'Tube'], ['back', 'Clean blood'], ['urine', 'Urine']],
    steps: [
      ['blood', 'Blood comes in', 'It carries things your body needs, such as sugar, salt and water, and also waste.'],
      ['filter', 'The filter', 'A ball of tiny vessels with very small holes. The blood pushes water, salt, sugar and waste through. Blood cells are too big, so they stay in the blood.'],
      ['tube', 'The tube takes the good things back', 'You need most of what went through. The wall of the tube gives back all of the sugar and almost all of the water and salt.'],
      ['back', 'The blood picks them up', 'A blood vessel runs right beside the tube and carries the good things away. About 180 liters go through your filters every day, and about 99 percent comes back.'],
      ['urine', 'Urine is what is left', 'Waste, and the water and salt you do not need. If you drink a lot, more water stays in and your urine is pale.'],
    ],
    quiz: [['Blood cells are too big for the filter. Where do they go instead?', ['back'], 'They stay in the blood and leave with it.'], ['Where does your body take the sugar back?', ['tube'], 'In the tube. A healthy kidney takes back all of it.'], ['Where is the waste at the end?', ['urine'], 'In the urine.']],
  },
  {
    place: 'cell', tab: 'One cell', title: 'A cell in the wall of the tube', legend: [...DOTS, ['Potassium', '#a8d83c']],
    load: basic(ART.cell, { fluid: [26, 156], hairs: [80, 110], power: [192, 100], pump: [217, 130], blood: [262, 150] }, [...both('hairs', [[80, 70], [80, 150], [80, 190], [80, 230], [80, 30], [80, 270]]), ...both('power', [[188, 82], [186, 128], [188, 188], [192, 212], [190, 238]]), ...both('pump', [[217, 93], [217, 208], [217, 227]]), ...both('blood', [[262, 60], [262, 230]]), ...both('fluid', [[26, 60], [26, 240]])]),
    labels: { fluid: [4, 24, 'r'], hairs: [82, 262, 'c'], power: [172, 72, 'c'], pump: [212, 190, 'c'], blood: [292, 24, 'l'] },
    parts: [['fluid', 'In the tube'], ['hairs', 'Tiny fingers'], ['power', 'Power plants'], ['pump', 'Pumps'], ['blood', 'Blood']],
    steps: [
      ['fluid', 'The good things float by', 'The wall of the tube is made of cells like this one. On the left is the inside of the tube, on the right is the blood.'],
      ['hairs', 'Tiny fingers catch them', 'Thousands of tiny fingers make the surface much larger, so the cell can take in a lot. Salt goes in, pulls sugar along, and water follows.'],
      ['pump', 'Pumps push the salt out', 'On the other side, pumps push the salt out toward the blood. That keeps the cell low on salt, so new salt keeps coming in. They are drawn as small machines, but really they are proteins.'],
      ['power', 'Power plants keep it going', 'Pumping takes energy all the time. That is why these cells are full of tiny power plants.'],
      ['blood', 'Back in the blood', 'Sugar, salt and water are back in the blood, where your body can use them.'],
    ],
    quiz: [['What makes the surface of the cell larger?', ['hairs'], 'The tiny fingers.'], ['What pushes salt out toward the blood?', ['pump'], 'The pumps.'], ['Where does the energy come from?', ['power'], 'From the tiny power plants.']],
  },
];

// ---- 2: first year ---------------------------------------------------------------------------------------------------------------------------------
const ORGAN_SPOTS = { cortex: [22, 150], pyramid: [44, 100], calyx: [66, 109], pelvis: [82, 121], ureter: [125, 185], bladder: [148, 288], artery: [180, 96], vein: [172, 108], adrenal: [78, 28] };
const ORGAN_MORE = [...both('cortex', [[90, 48], [40, 56], [24, 90], [50, 194], [105, 78], [258, 60], [274, 130], [240, 188]]), ...both('pyramid', [[54, 70], [78, 58], [44, 140], [56, 166], [80, 178], [98, 70], [240, 70], [250, 95], [218, 55], [250, 135], [238, 160]]), ...both('calyx', [[70, 90], [79, 76], [66, 133], [70, 151], [80, 160], [229, 102], [229, 125]]), ...both('pelvis', [[82, 100], [104, 122], [212, 114], [190, 118]]), ...both('ureter', [[122, 222], [172, 180], [173, 222]]), ...both('artery', [[158, 40], [158, 170]]), ...both('vein', [[137, 40], [137, 170], [120, 116]]), ['adrenal', [218, 22]]];
const ORGAN_LABELS = { cortex: [4, 186, 'r'], pyramid: [4, 100, 'r'], calyx: [66, 146, 'c'], pelvis: [98, 126, 'c'], ureter: [122, 214, 'r'], bladder: [148, 290, 'c'], artery: [200, 82, 'c'], vein: [190, 126, 'c'], adrenal: [78, 12, 'c'] };
const CELL_SPOTS = { brush: [80, 122], nhe: [83, 76], sglt: [78, 181], aqp: [82, 168], tight: [108, 63], nucleus: [146, 156], mito: [192, 212], pump: [217, 130], glut: [218, 168], blood: [262, 150] };
const CELL_MORE = [...both('brush', [[80, 30], [80, 205], [80, 250], [80, 280]]), ...both('nhe', [[74, 87], [78, 97], [72, 228]]), ['sglt', [83, 160]], ...both('tight', [[108, 252], [160, 60], [180, 250]]), ...both('nucleus', [[146, 20]]), ...both('mito', [[192, 100], [188, 82], [186, 128], [188, 188], [190, 238]]), ...both('pump', [[217, 93], [217, 208], [217, 227]]), ...both('blood', [[262, 60], [262, 230]])];
const CELL_LABELS = { brush: [80, 288, 'c'], nhe: [68, 76, 'l'], sglt: [68, 188, 'l'], aqp: [68, 164, 'l'], tight: [122, 46, 'c'], nucleus: [146, 156, 'c'], mito: [190, 262, 'c'], pump: [212, 112, 'c'], glut: [234, 168, 'r'], blood: [292, 24, 'l'] };

const FIRST = [
  {
    place: 'organ', tab: 'Kidneys', title: 'The kidneys', legend: [['Artery', '#e8604c'], ['Vein', '#5c8ae8'], ['Urine', '#f0cc60']], spot: [60, 60], middle: 'Numbers', load: basic(ART.kidneys, ORGAN_SPOTS, ORGAN_MORE, 22),
    note: () => 'Both kidneys cut open, seen from the front. The person faces you, so their right kidney is on your left. It sits a little lower, because the liver is above it.',
    numbers: 'Typical values for an adult at rest. The kidneys lie behind the peritoneum (retroperitoneal). The left one is at about T12 to L3.',
    labels: ORGAN_LABELS,
    chips: () => [['11 to 14 cm long', 58, 212, 'c'], ['115 to 175 g each', 238, 206, 'c'], ['20 to 25% of cardiac output', 160, 66, 'c'], ['Ureter: about 30 cm', 148, 240, 'c'], ['Holds up to 500 to 600 mL', 148, 270, 'c'], ['Urine: 1 to 2 L a day', 148, 291, 'c']],
    parts: [
      ['cortex', 'Cortex', 'Renal cortex', 'The outer layer. All glomeruli are here, together with the proximal and distal convoluted tubules. The small red dots stand for glomeruli.', () => [['Contains', 'glomeruli, PCT, DCT'], ['Nephrons', 'about 1.3 million in each kidney']]],
      ['pyramid', 'Pyramid', 'Renal pyramid (medulla)', 'The inner layer is made of pyramids. The loops of Henle and the collecting ducts run through them, which gives the stripes. Renal columns lie between them.', () => [['Contains', 'loops of Henle, collecting ducts'], ['Its tip', 'the papilla, where urine drips out']]],
      ['calyx', 'Calyx', 'Minor and major calyces', 'Cups that catch the urine at the tip of each pyramid. Minor calyces join to form major calyces.', () => [['Next stop', 'renal pelvis']]],
      ['pelvis', 'Renal pelvis', 'Renal pelvis', 'The funnel that collects the urine from the calyces. It leaves the kidney at the hilum and narrows into the ureter.', () => [['Next stop', 'ureter']]],
      ['ureter', 'Ureter', 'Ureter', 'Moves urine to the bladder with waves of muscle contraction (peristalsis). It enters the bladder wall at an angle, which works as a one-way valve.', () => [['Length', 'about 30 cm'], ['Lining', 'transitional epithelium']]],
      ['bladder', 'Bladder', 'Urinary bladder', 'Stores the urine. Its wall is the detrusor muscle, which contracts to empty it.', () => [['First urge', 'at about 150 mL'], ['Lining', 'transitional epithelium']]],
      ['artery', 'Renal artery', 'Renal artery', 'Comes straight from the aorta and brings the blood that is filtered. The one to the right kidney runs behind the inferior vena cava.', () => [['Blood', '20 to 25% of cardiac output']]],
      ['vein', 'Renal vein', 'Renal vein', 'Takes the cleaned blood to the inferior vena cava. The left one is longer and crosses in front of the aorta.', () => [['Next stop', 'inferior vena cava']]],
      ['adrenal', 'Adrenal gland', 'Adrenal gland', 'Sits on top of the kidney but is not part of it. Its cortex makes aldosterone, which tells the kidney to take back more sodium.', () => [['Hormone', 'aldosterone']]],
    ],
    quiz: [['Where are the glomeruli?', ['cortex'], 'All of them are in the cortex.'], ['Which part holds the loops of Henle?', ['pyramid'], 'The pyramids of the medulla.'], ['Which tube uses peristalsis to move urine?', ['ureter'], 'The ureter.'], ['Which vessel crosses in front of the aorta?', ['vein'], 'The left renal vein.'], ['Which gland makes aldosterone?', ['adrenal'], 'The adrenal gland, in its cortex.'], ['Where does the urine go right after the calyces?', ['pelvis'], 'Into the renal pelvis.']],
  },
  { ...NEPHRON, place: 'tube', tab: 'Nephron', middle: 'Numbers', spot: [80, 60], load: () => import('../art/learn/nephron.js') },
  {
    place: 'cell', tab: 'One cell', title: 'A proximal tubule cell', legend: IONS, middle: 'Numbers', load: basic(ART.cell, CELL_SPOTS, CELL_MORE, 18),
    note: () => 'Left: the filtrate in the tubule (apical side). Right: a capillary (basal side). The pumps on the right keep sodium low in the cell, and that pulls everything else in from the left.',
    numbers: 'Shares of what was filtered, taken back in the whole proximal tubule. The pump uses one ATP for every three sodium and two potassium.',
    labels: CELL_LABELS,
    chips: () => [['Sodium: 65%', 48, 84, 'c'], ['Water: 67%', 48, 164, 'c'], ['Glucose: nearly 100%', 60, 200, 'c'], ['3 sodium out', 236, 84, 'c'], ['2 potassium in', 232, 140, 'c'], ['1 ATP each time', 200, 228, 'c']],
    parts: [
      ['brush', 'Brush border', 'Brush border (microvilli)', 'Many microvilli that make the surface toward the filtrate much larger.', () => [['Side', 'apical, toward the filtrate']]],
      ['nhe', 'NHE3', 'Sodium-hydrogen exchanger (NHE3)', 'Lets sodium in and moves a hydrogen ion out in trade.', () => [['Type', 'antiport'], ['Driven by', 'the sodium gradient']]],
      ['sglt', 'SGLT2', 'Sodium-glucose cotransporter (SGLT2)', 'Sodium flows in and pulls glucose along, even against the glucose gradient.', () => [['Type', 'symport, secondary active']]],
      ['aqp', 'Aquaporin', 'Aquaporins', 'Water channels. Water follows the sodium and the other solutes by osmosis.', () => [['Type', 'channel, always open here']]],
      ['tight', 'Tight junction', 'Tight junction', 'Joins neighboring cells. In the proximal tubule it is leaky, so some water and salt also pass between the cells.', () => [['Way between cells', 'paracellular']]],
      ['nucleus', 'Nucleus', 'Nucleus', 'Holds the DNA. The cell is a cuboidal epithelial cell.', () => [['Epithelium', 'simple cuboidal']]],
      ['mito', 'Mitochondria', 'Mitochondria', 'Make the ATP for the pumps. There are many of them, close to the basal side.', () => [['Make', 'ATP']]],
      ['pump', 'Na⁺/K⁺ pump', 'Sodium-potassium pump (Na⁺/K⁺-ATPase)', 'Pushes three sodium out and brings two potassium in. This is the engine for everything else here. It is a protein, drawn here as a small machine.', () => [['Type', 'primary active transport'], ['Side', 'basolateral']]],
      ['glut', 'GLUT2', 'Glucose transporter (GLUT2)', 'Glucose leaves the cell here and goes to the blood by itself, from high to low.', () => [['Type', 'facilitated diffusion']]],
      ['blood', 'Capillary', 'Peritubular capillary', 'Carries away the water and solutes that were taken back.', () => [['Comes from', 'the efferent arteriole']]],
    ],
    quiz: [['What uses ATP directly?', ['pump'], 'The sodium-potassium pump. The other transporters use its sodium gradient.'], ['Where does glucose enter the cell?', ['sglt'], 'Through SGLT2, together with sodium.'], ['Where does glucose leave the cell?', ['glut'], 'Through GLUT2, by facilitated diffusion.'], ['What makes the ATP?', ['mito'], 'The mitochondria.'], ['Which transporter trades sodium for hydrogen?', ['nhe'], 'NHE3.']],
  },
];

// ---- 3: medicine -----------------------------------------------------------------------------------------------------------------------------------
const MEDICINE = [
  {
    ...FIRST[0], title: 'The kidneys in medicine',
    note: () => 'The same picture as in first year. Now: how each part is controlled, and what goes wrong there.',
    numbers: 'Chronic kidney disease: an eGFR below 60 mL/min/1.73 m², or a sign of damage such as albumin in the urine, for at least 3 months.',
    chips: () => [['GFR: about 125 mL/min in men, 105 in women', 148, 66, 'c'], ['Plasma filtered: about 20%', 148, 146, 'c'], ['Makes 85% of EPO', 58, 212, 'c'], ['Albumin: abnormal from 30 mg/g', 190, 240, 'c'], ['Oliguria: under 500 mL a day', 148, 288, 'c']],
    parts: [
      ['cortex', 'Cortex', 'Cortex: filter and hormone maker', 'The kidney makes erythropoietin (EPO) when oxygen is low, releases renin when blood pressure is low, and turns vitamin D into its active form, calcitriol.', () => [['EPO', '85% comes from the kidney'], ['Renin from', 'juxtaglomerular cells'], ['Calcitriol', 'switched on by parathyroid hormone'], ['If it fails', 'anemia, weak bones, high blood pressure']]],
      ['pyramid', 'Medulla', 'Medulla: works with little oxygen', 'The medulla has little oxygen, yet the cells near its border with the cortex work hard. When blood flow drops for too long, they are hurt first: acute tubular necrosis.', () => [['Most at risk', 'thick ascending limb, then the end of the proximal tubule (S3)'], ['In the urine', 'muddy brown casts']]],
      ['calyx', 'Calyces', 'Calyces', 'Urine drips from the papilla into the minor calyces. If the flow is blocked further down, pressure builds up and the calyces widen (hydronephrosis).', () => [['Usually seen with', 'ultrasound']]],
      ['pelvis', 'Renal pelvis', 'Renal pelvis', 'Where it narrows into the ureter (ureteropelvic junction), a kidney stone can get stuck.', () => [['Narrow place', 'ureteropelvic junction']]],
      ['ureter', 'Ureter', 'Ureter', 'Stones block it most often in the upper ureter and where it enters the bladder. Its angled path through the bladder wall stops reflux. Without that angle, urine can flow back and carry infection up.', () => [['Common stone sites', 'upper ureter, ureterovesical junction'], ['Crosses', 'in front of the iliac vessels']]],
      ['bladder', 'Bladder', 'Bladder and its nerves', 'Filling: sympathetic nerves keep the detrusor relaxed. Emptying: parasympathetic nerves contract it. The outer sphincter is under your own control.', () => [['Emptying', 'pelvic nerves, sacral cord, acetylcholine'], ['Filling', 'hypogastric nerves'], ['Outer sphincter', 'pudendal nerve']]],
      ['artery', 'Renal artery', 'Renal artery and its branches', 'It divides into segmental, interlobar, arcuate and cortical radiate arteries, and then into the afferent arterioles.', () => [['Right one', 'longer, behind the inferior vena cava'], ['If narrowed', 'the kidney releases renin, blood pressure rises']]],
      ['vein', 'Left renal vein', 'Left renal vein', 'Runs between the superior mesenteric artery and the aorta. If it is squeezed there, it is called nutcracker syndrome.', () => [['Runs between', 'superior mesenteric artery and aorta']]],
      ['adrenal', 'Adrenal gland', 'Adrenal cortex and aldosterone', 'Aldosterone is released by angiotensin II or by high potassium. It makes the collecting duct keep sodium and lose potassium.', () => [['Released by', 'angiotensin II, high potassium'], ['Too much', 'high blood pressure, sometimes low potassium']]],
    ],
    quiz: [['Blood pressure was very low for hours. Which region is hurt first?', ['pyramid'], 'The outer medulla: little oxygen, hard work. This is acute tubular necrosis.'], ['A patient with chronic kidney disease has anemia. Which layer no longer makes enough EPO?', ['cortex'], 'EPO comes mostly from the kidney.'], ['Which vessel is squeezed in nutcracker syndrome?', ['vein'], 'The left renal vein, between the superior mesenteric artery and the aorta.'], ['High potassium in the blood. Which gland answers directly?', ['adrenal'], 'The adrenal cortex releases aldosterone.'], ['Acetylcholine makes which muscle contract to pass urine?', ['bladder'], 'The detrusor muscle of the bladder.']],
  },
  {
    place: 'wall', tab: 'Filter wall', title: 'The filtration barrier', legend: [['Water', '#50b8f8'], ['Sodium', '#f8c43c'], ['Albumin', '#e8dcc0']], middle: 'Pressures', dims: true, spot: [148, 160], load: () => import('../art/learn/wall.js'),
    key: 'drug', start: null, before: 'Drug:', choices: [[null, 'None'], ['nsaid', 'NSAID'], ['ace', 'ACE inhibitor']],
    note: (d) => ({ null: 'No drug. The vessel out is a little narrower than the vessel in, so the pressure stays high and fluid is pressed through three layers.', nsaid: 'NSAIDs such as ibuprofen block prostaglandins, which keep the vessel in wide. It narrows, less blood arrives and GFR falls. Healthy kidneys usually cope. It matters most when the kidneys are already ill or short of blood.', ace: 'ACE inhibitors lower angiotensin II, which keeps the vessel out narrow. It widens, the pressure in the filter falls and so does GFR. In chronic kidney disease, that lower pressure can protect the filter over the years.' })[d],
    numbers: 'Net filtration pressure = 55 − 15 − 30 = 10 mmHg. The margin is small, so a small change in one vessel changes GFR a lot. The switch shows the direction of the change, not measured values.',
    labels: { afferent: [4, 100, 'r'], efferent: [292, 100, 'l'], blood: [148, 26, 'c'], endo: [56, 119, 'l'], gbm: [56, 138, 'l'], slit: [240, 158, 'r'], feet: [214, 286, 'c'], space: [92, 292, 'c'] },
    chips: (d) => [[d ? 'Blood pressure: lower than 55' : 'Blood pressure: 55 mmHg, out', 148, 26, 'c'], ['Albumin pulls back: 30 mmHg', 148, 78, 'c'], ['Capsule pushes back: 15 mmHg', 148, 206, 'c'], [d ? 'GFR falls' : 'Net: 10 mmHg, out', 148, 290, 'c'], ...(d === 'nsaid' ? [['Narrower', 4, 104, 'r']] : d === 'ace' ? [['Wider', 292, 104, 'l']] : [])],
    parts: [
      ['afferent', 'Vessel in', 'Afferent arteriole', 'Brings the blood. It narrows by itself when blood pressure rises (myogenic response) and when the macula densa senses too much salt (tubuloglomerular feedback).', (d) => [['Kept open by', 'prostaglandins'], ['Right now', d === 'nsaid' ? 'narrowed: less flow, less GFR' : 'open']]],
      ['efferent', 'Vessel out', 'Efferent arteriole', 'Takes the blood away. When blood flow is low, angiotensin II narrows it. That holds the pressure in the filter, so GFR stays up.', (d) => [['Narrowed by', 'angiotensin II'], ['Right now', d === 'ace' ? 'widened: less pressure, less GFR' : 'a little narrower than the vessel in']]],
      ['blood', 'Capillary', 'Glomerular capillary', 'About 20% of the plasma that arrives is filtered. This share is the filtration fraction.', () => [['GFR', 'about 125 mL/min in men, 105 in women'], ['Filtration fraction', 'GFR divided by renal plasma flow']]],
      ['endo', 'Endothelium', 'Fenestrated endothelium', 'The first layer. Its pores are open to plasma but hold back blood cells.', () => [['Stops', 'blood cells']]],
      ['gbm', 'Membrane', 'Glomerular basement membrane', 'The second layer: type IV collagen, laminin and proteoglycans. It holds back larger proteins. Negative charges in the barrier repel albumin.', () => [['Alport syndrome', 'faulty type IV collagen: blood in the urine, hearing loss']]],
      ['slit', 'Slit diaphragm', 'Slit diaphragm', 'The last layer: a thin bridge between the feet of the podocytes, built around the protein nephrin.', () => [['No nephrin', 'heavy protein loss from birth (congenital nephrotic syndrome)']]],
      ['feet', 'Podocyte', 'Podocytes', 'Cells with interlocking feet. When they are damaged, the feet flatten and protein leaks into the urine.', () => [['Nephrotic syndrome', 'more than 3 to 3.5 g of protein a day, low albumin, edema'], ['Most common in children', 'minimal change disease']]],
      ['space', 'Capsule', 'Bowman’s space', 'The filtrate collects here and flows on into the proximal tubule. A blockage further down raises this pressure and lowers GFR.', () => [['Normal pressure', 'about 15 mmHg']]],
    ],
    quiz: [['Which vessel do prostaglandins keep open?', ['afferent'], 'The afferent arteriole. NSAIDs take that help away.'], ['Which vessel widens with an ACE inhibitor?', ['efferent'], 'The efferent arteriole, because there is less angiotensin II.'], ['Which layer is faulty in Alport syndrome?', ['gbm'], 'The basement membrane, because of its type IV collagen.'], ['Where is nephrin?', ['slit'], 'In the slit diaphragm.'], ['Whose feet flatten in minimal change disease?', ['feet', 'slit'], 'Those of the podocytes.']],
  },
  {
    place: 'tube', tab: 'Nephron', title: 'Drugs along the nephron', legend: [['Sodium', '#f8c43c'], ['Water', '#50b8f8'], ['Glucose', '#e07cc0']], middle: 'Drugs', spot: [80, 60], load: () => import('../art/learn/nephron.js'),
    key: 'on', start: true, choices: [[true, 'High ADH'], [false, 'Low ADH']],
    note: (on) => (on ? 'High ADH. If this happens without need (SIADH), the body keeps too much water and blood sodium falls.' : 'Low ADH, or a kidney that does not answer to it: a lot of dilute urine. This is diabetes insipidus, now called arginine vasopressin deficiency or resistance. In adults, long-term lithium is a common cause of the kidney form.'),
    numbers: 'Every diuretic works at its own place. Loop diuretics are the strongest, because the thick limb takes back 25% of the sodium and the parts after it cannot make up for that. Acetazolamide works earlier but is weak, because the later parts take the sodium back.',
    labels: { glomerulus: [126, 12, 'c'], pct: [6, 112, 'r'], desc: [54, 188, 'l'], thin: [83, 254, 'c'], thick: [114, 188, 'r'], dct: [212, 20, 'c'], cd: [262, 62, 'c'], vasa: [192, 306, 'c'] },
    chips: () => [['SGLT2 inhibitors', 6, 10, 'r'], ['Acetazolamide', 6, 112, 'r'], ['Loop diuretics:\nfurosemide', 114, 190, 'r'], ['Thiazides', 196, 18, 'c'], ['Spironolactone,\namiloride', 292, 150, 'l'], ['Tolvaptan\nblocks ADH', 292, 250, 'l']],
    parts: [
      ['glomerulus', 'Glomerulus', 'Glomerulus', 'See the filter wall for this part. Here, watch how the macula densa at the start of the distal tubule touches it and sets its own blood flow.', () => [['Feedback', 'more salt at the macula densa, less GFR']]],
      ['pct', 'Proximal tubule', 'Proximal tubule', 'Takes back 65% of the sodium, 80 to 90% of the bicarbonate and nearly all glucose. Parathyroid hormone makes it lose phosphate.', () => [['Drugs', 'acetazolamide, SGLT2 inhibitors'], ['If it all fails', 'Fanconi syndrome: glucose, phosphate, bicarbonate and amino acids are lost']]],
      ['desc', 'Descending\nlimb', 'Thin descending limb', 'Always open to water. Osmotic diuretics such as mannitol hold water in the tube, here and in the proximal tubule.', () => [['Drug', 'mannitol (osmotic)']]],
      ['thin', 'Thin limb', 'Thin ascending limb', 'Closed to water. Salt leaves passively and helps to build the salty medulla.', () => [['Water', 'cannot leave']]],
      ['thick', 'Thick limb', 'Thick ascending limb: NKCC2', 'Moves sodium, potassium and two chloride. Potassium leaks back, which makes the fluid positive and pushes calcium and magnesium into the blood.', () => [['Blocked by', 'loop diuretics (furosemide)'], ['Then lost', 'sodium, potassium, calcium, magnesium'], ['Faulty from birth', 'Bartter syndrome: like a loop diuretic']]],
      ['dct', 'Distal tubule', 'Distal tubule: NCC', 'Moves sodium and chloride together. Blocking it lowers the calcium in the urine, so thiazides help against calcium stones.', () => [['Blocked by', 'thiazides (hydrochlorothiazide)'], ['Side effects', 'low potassium, low sodium'], ['Faulty from birth', 'Gitelman syndrome: like a thiazide']]],
      ['cd', 'Collecting\nduct', 'Collecting duct: ENaC and aquaporin 2', 'Principal cells take in sodium (ENaC) and give off potassium. Diuretics that act earlier send more sodium here, so more potassium is lost. Intercalated cells handle acid.', (on) => [['Aldosterone', 'more ENaC, more potassium lost'], ['Potassium-sparing', 'spironolactone, amiloride'], ['ADH right now', on ? 'aquaporin 2 in place, water leaves' : 'no aquaporin 2, water stays'], ['ENaC too active', 'Liddle syndrome: high blood pressure']]],
      ['vasa', 'Vasa recta', 'Vasa recta', 'Slow flow in a hairpin keeps the medulla salty, but it also leaves the medulla short of oxygen.', () => [['Flow too fast', 'washes the salt out, urine gets weaker']]],
    ],
    quiz: [['Where does furosemide work?', ['thick'], 'It blocks NKCC2 in the thick ascending limb.'], ['Which part is blocked by thiazides?', ['dct'], 'NCC in the distal convoluted tubule.'], ['Where does spironolactone save potassium?', ['cd'], 'In the collecting duct, by blocking aldosterone.'], ['Glucose, phosphate and amino acids in the urine, but normal blood sugar. Which part fails?', ['pct'], 'The proximal tubule: Fanconi syndrome.'], ['Gitelman syndrome: which part?', ['dct'], 'NCC in the distal tubule is faulty.'], ['Where does lithium make the kidney deaf to ADH?', ['cd'], 'In the collecting duct, where there is less aquaporin 2.']],
  },
  {
    ...FIRST[2], title: 'The proximal cell in medicine', middle: 'Drugs',
    note: () => 'The same cell as in first year. Now: how it saves bicarbonate, what drugs block, and what happens when it runs out of oxygen.',
    numbers: 'SGLT2 inhibitors make the kidney lose glucose on purpose. They are used in type 2 diabetes, and some also in heart failure and chronic kidney disease. Acetazolamide makes it lose bicarbonate, so the blood becomes more acidic.',
    chips: () => [['More with\nangiotensin II', 40, 80, 'c'], ['SGLT2 inhibitors', 52, 186, 'c'], ['Acetazolamide:\ncarbonic anhydrase', 150, 118, 'c'], ['No oxygen, no ATP', 186, 250, 'c']],
    parts: [
      ['brush', 'Brush border', 'Brush border and carbonic anhydrase', 'Filtered bicarbonate meets hydrogen here. Carbonic anhydrase turns them into CO₂ and water, which enter the cell and become bicarbonate again.', () => [['Bicarbonate', '80 to 90% taken back in this tubule'], ['Blocked by', 'acetazolamide']]],
      ['nhe', 'NHE3', 'NHE3: sodium in, acid out', 'The hydrogen it moves out is what saves the bicarbonate. Angiotensin II makes it work harder, so more sodium and more bicarbonate are kept.', () => [['Raised by', 'angiotensin II']]],
      ['sglt', 'SGLT2', 'SGLT2 and the glucose limit', 'Takes back about 90% of the filtered glucose. SGLT1, further along, takes the rest. Above a blood glucose of about 180 to 200 mg/dL the transporters are full, and glucose appears in the urine.', () => [['Blocked by', 'SGLT2 inhibitors (empagliflozin)'], ['Glucose in the tube', 'holds water: a lot of urine, thirst']]],
      ['aqp', 'Aquaporin', 'Aquaporin 1', 'Always open, with or without ADH. That is why the fluid here stays at 300 mOsm/kg.', () => [['ADH', 'no effect here'], ['Compare', 'aquaporin 2 in the collecting duct needs ADH']]],
      ['tight', 'Tight junction', 'Leaky tight junction', 'Water that is taken back drags calcium along, between the cells. Most of the filtered calcium returns to the blood this way.', () => [['Calcium', 'about 65% taken back in this tubule']]],
      ['nucleus', 'Nucleus', 'Nucleus and vitamin D', 'Parathyroid hormone switches on the enzyme that makes calcitriol, the active form of vitamin D.', () => [['Enzyme', '1α-hydroxylase'], ['Parathyroid hormone also', 'makes the cell lose phosphate']]],
      ['mito', 'Mitochondria', 'Mitochondria: the weak point', 'The cell depends on oxygen to make ATP. Without it the pumps stop, and cells die and fall into the tube: acute tubular necrosis.', () => [['In this tubule, first', 'the last, straight part (S3)'], ['In the urine', 'muddy brown casts']]],
      ['pump', 'Na⁺/K⁺ pump', 'Na⁺/K⁺-ATPase', 'The sodium transport here depends on it. The more sodium the kidney takes back, the more oxygen it uses.', () => [['Per ATP', '3 sodium out, 2 potassium in']]],
      ['glut', 'GLUT2', 'GLUT2', 'Lets glucose out toward the blood. It works in both directions and is not blocked by SGLT2 inhibitors.', () => [['Type', 'facilitated diffusion']]],
      ['blood', 'Capillary', 'Peritubular capillary', 'Its blood has just lost water in the filter, so its protein is concentrated and pulls fluid back in.', () => [['Pulls with', 'colloid osmotic pressure']]],
    ],
    quiz: [['Empagliflozin blocks which transporter?', ['sglt'], 'SGLT2. Glucose then stays in the urine.'], ['Where does acetazolamide stop bicarbonate from being saved?', ['brush'], 'It blocks carbonic anhydrase, which works at the brush border and in the cell.'], ['Which transporter does angiotensin II drive harder?', ['nhe'], 'NHE3: more sodium and bicarbonate are kept.'], ['The kidney gets no oxygen. What stops first and brings the pumps to a halt?', ['mito'], 'The mitochondria no longer make ATP.'], ['Which water channel works without ADH?', ['aqp'], 'Aquaporin 1.']],
  },
];

export const LESSONS = { 1: SIMPLE, 2: FIRST, 3: MEDICINE };
const ox = (n, name, page) => [`OpenStax Anatomy and Physiology 2e, ${n} ${name}`, `https://openstax.org/books/anatomy-and-physiology-2e/pages/${page}`];
export const SOURCES = [
  ox('25.1', 'Urine', '25-1-physical-characteristics-of-urine'), ox('25.2', 'Urine Transport', '25-2-gross-anatomy-of-urine-transport'), ox('25.3', 'Gross Anatomy of the Kidney', '25-3-gross-anatomy-of-the-kidney'), ox('25.4', 'Microscopic Anatomy of the Kidney', '25-4-microscopic-anatomy-of-the-kidney'),
  ox('25.5', 'Physiology of Urine Formation', '25-5-physiology-of-urine-formation'), ox('25.6', 'Tubular Reabsorption', '25-6-tubular-reabsorption'), ox('25.7', 'Regulation of Renal Blood Flow', '25-7-regulation-of-renal-blood-flow'), ox('25.8', 'Endocrine Regulation of Kidney Function', '25-8-endocrine-regulation-of-kidney-function'), ox('25.9', 'Fluid Volume and Composition', '25-9-regulation-of-fluid-volume-and-composition'), ox('25.10', 'The Urinary System and Homeostasis', '25-10-the-urinary-system-and-homeostasis'),
  ['Urine concentrating mechanism, review (PMC3543621)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3543621'],
  ['Renal water transport, review (PMC9338902)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9338902/'],
];
// Used for level 3. Read through Europe PMC: the passages that matter, not every article from start to end.
export const MEDICINE_SOURCES = [
  ['StatPearls: Therapeutic Uses of Diuretic Agents', 'https://www.ncbi.nlm.nih.gov/books/NBK557838/'],
  ['StatPearls: Loop Diuretics', 'https://www.ncbi.nlm.nih.gov/books/NBK546656/'],
  ['StatPearls: Thiazide Diuretics', 'https://www.ncbi.nlm.nih.gov/books/NBK532918/'],
  ['StatPearls: SGLT2 Inhibitors', 'https://www.ncbi.nlm.nih.gov/books/NBK576405/'],
  ['StatPearls: Physiology, Glycosuria', 'https://www.ncbi.nlm.nih.gov/books/NBK557441/'],
  ['StatPearls: NSAIDs', 'https://www.ncbi.nlm.nih.gov/books/NBK547742/'],
  ['StatPearls: ACE Inhibitors', 'https://www.ncbi.nlm.nih.gov/books/NBK430896/'],
  ['StatPearls: Physiology, Glomerular Filtration Rate', 'https://www.ncbi.nlm.nih.gov/books/NBK500032/'],
  ['StatPearls: Physiology, Renal Blood Flow and Filtration', 'https://www.ncbi.nlm.nih.gov/books/NBK482248/'],
  ['StatPearls: Physiology, Renal', 'https://www.ncbi.nlm.nih.gov/books/NBK538339/'],
  ['StatPearls: Histology, Kidney and Glomerulus', 'https://www.ncbi.nlm.nih.gov/books/NBK554544/'],
  ['StatPearls: Physiology, Renin Angiotensin System', 'https://www.ncbi.nlm.nih.gov/books/NBK470410/'],
  ['StatPearls: Nephrotic Syndrome', 'https://www.ncbi.nlm.nih.gov/books/NBK470444/'],
  ['StatPearls: Minimal Change Disease', 'https://www.ncbi.nlm.nih.gov/books/NBK560639/'],
  ['StatPearls: Congenital Nephrotic Syndrome', 'https://www.ncbi.nlm.nih.gov/books/NBK572058/'],
  ['StatPearls: Alport Syndrome', 'https://www.ncbi.nlm.nih.gov/books/NBK470419/'],
  ['StatPearls: Bartter Syndrome', 'https://www.ncbi.nlm.nih.gov/books/NBK442019/'],
  ['StatPearls: Gitelman Syndrome', 'https://www.ncbi.nlm.nih.gov/books/NBK459304/'],
  ['StatPearls: Liddle Syndrome', 'https://www.ncbi.nlm.nih.gov/books/NBK536911/'],
  ['StatPearls: Fanconi Syndrome', 'https://www.ncbi.nlm.nih.gov/books/NBK534872/'],
  ['StatPearls: Renal Tubular Acidosis', 'https://www.ncbi.nlm.nih.gov/books/NBK519044/'],
  ['StatPearls: Acute Kidney Injury', 'https://www.ncbi.nlm.nih.gov/books/NBK441896/'],
  ['StatPearls: Chronic Kidney Disease', 'https://www.ncbi.nlm.nih.gov/books/NBK535404/'],
  ['StatPearls: Anemia of Chronic Kidney Disease', 'https://www.ncbi.nlm.nih.gov/books/NBK539871/'],
  ['StatPearls: Bone Disorder of Chronic Kidney Disease', 'https://www.ncbi.nlm.nih.gov/books/NBK560742/'],
  ['StatPearls: Erythropoietin Stimulating Agents', 'https://www.ncbi.nlm.nih.gov/books/NBK536997/'],
  ['StatPearls: Physiology, Parathyroid Hormone', 'https://www.ncbi.nlm.nih.gov/books/NBK499940/'],
  ['StatPearls: SIADH', 'https://www.ncbi.nlm.nih.gov/books/NBK507777/'],
  ['StatPearls: Arginine Vasopressin Disorder (Diabetes Insipidus)', 'https://www.ncbi.nlm.nih.gov/books/NBK470458/'],
  ['StatPearls: Primary Hyperaldosteronism', 'https://www.ncbi.nlm.nih.gov/books/NBK539779/'],
  ['StatPearls: Renovascular Hypertension', 'https://www.ncbi.nlm.nih.gov/books/NBK551587/'],
  ['StatPearls: Arteries of the posterior abdominal wall', 'https://www.ncbi.nlm.nih.gov/books/NBK532972/'],
  ['StatPearls: Renal Veins', 'https://www.ncbi.nlm.nih.gov/books/NBK538298/'],
  ['StatPearls: Nutcracker Syndrome', 'https://www.ncbi.nlm.nih.gov/books/NBK559189/'],
  ['StatPearls: Ureter', 'https://www.ncbi.nlm.nih.gov/books/NBK532980/'],
  ['StatPearls: Vesicoureteral Reflux', 'https://www.ncbi.nlm.nih.gov/books/NBK563262/'],
  ['StatPearls: Obstructive Uropathy', 'https://www.ncbi.nlm.nih.gov/books/NBK558921/'],
  ['StatPearls: Pontine Micturition Center', 'https://www.ncbi.nlm.nih.gov/books/NBK557419/'],
  ['Where ureter stones get stuck, review', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8096766/'],
  ['Renal blood flow and oxygenation, review', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9338895/'],
  ['Why acetazolamide is a weak diuretic, trial report', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4569381/'],
  ['Calcium in the proximal tubule', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7139911/'],
  ['SGLT2 inhibitors and the glucose limit, review', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6720282/'],
  ['Glucose transporters, review', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5487954/'],
  ['Aquaporin 1 and 2 in the kidney', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12111363/'],
  ['Proximal tubule and the pull of blood protein, review', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11267238/'],
  ['Aquaporins in the kidney, review', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2491706/'],
];
