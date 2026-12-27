// The gut lessons under the microscope, at three levels: Simple, First year and Medicine. js/learn.js shows them. The shape of a lesson is explained in data/learn-kidneys.js.
// The pictures are always the healthy ones, never the person's own: art/gut.js at step 23, before the city begins. A switch compares with one disease or drug. Sources are at the bottom.
import { basic, both } from './learn-kit.js';
const HEALTHY = 23, ART = async () => { const m = await import('../art/gut.js'); return { W: m.W, H: m.H, still: (sec) => m.draw(HEALTHY, { t: (sec / 9) % 1 }) }; };
const PIPE = [[196, 2], [204, 24]], LIVER = [[40, 20], [40, 50], [40, 90], [70, 30], [110, 20], [110, 50], [150, 12], [160, 30]], BAG = [[96, 104], [92, 86]], BELLY = [[222, 40], [250, 20], [276, 50], [262, 80], [232, 72], [230, 104], [180, 104], [150, 100], [206, 108]], BEND = [[116, 94], [124, 90], [106, 120]];
const LOOPS = [[110, 202], [130, 206], [200, 200], [240, 206], [240, 226], [200, 230], [170, 228], [130, 220], [100, 224], [92, 244], [130, 256], [200, 262], [220, 252], [242, 262], [180, 282], [220, 280], [140, 284]];
const COLON = [[50, 280], [32, 250], [66, 240], [34, 210], [60, 200], [40, 170], [74, 160], [100, 150], [130, 156], [130, 180], [190, 150], [190, 180], [240, 150], [280, 130], [300, 150], [280, 180], [300, 200], [270, 220], [300, 240], [284, 260], [300, 290], [270, 300], [250, 320], [220, 340], [220, 310], [190, 300]];

// ---- 1: no knowledge ------------------------------------------------------------------------------------------------------------------------------
const FOOD = [['Sugar', '#e07cc0'], ['Protein pieces', '#8474f0'], ['Fat', '#f0dea0']];
const SIMPLE = [
  {
    place: 'organ', tab: 'Gut', title: 'The way of your food', legend: [], spot: [170, 228],
    load: basic(ART, { pipe: [200, 14], stomach: [250, 50], liver: [70, 60], small: [166, 208], large: [50, 230], appendix: [64, 336] }, [...both('pipe', PIPE), ...both('stomach', BELLY), ...both('liver', LIVER), ...both('small', LOOPS), ...both('large', [...COLON, [168, 320], [168, 346]]), ['appendix', [68, 350]]]),
    labels: { pipe: [190, 14, 'l'], stomach: [240, 60, 'c'], liver: [66, 60, 'c'], small: [166, 230, 'c'], large: [222, 158, 'c'], appendix: [82, 340, 'r'] },
    parts: [['pipe', 'Food pipe'], ['stomach', 'Stomach'], ['liver', 'Liver'], ['small', 'Small intestine'], ['large', 'Large intestine'], ['appendix', 'Appendix']],
    steps: [
      ['pipe', 'Food comes down', 'After you swallow, muscles push the food down a pipe to the stomach. It is about 25 cm long. The person in the picture faces you, so their stomach is on your right.'],
      ['stomach', 'The stomach makes a soup', 'It squeezes the food and mixes it with strong acid. The acid also kills many germs. After 2 to 4 hours, a normal meal has moved on.'],
      ['liver', 'The liver helps with fat', 'It makes bile, a yellow-green juice that breaks fat into tiny drops. The small green bag below it, the gallbladder, stores the bile until you eat.'],
      ['small', 'The small intestine takes in the food', 'This tube is about 3 meters long, folded up in your belly. Nearly everything your body can use goes from here into you.'],
      ['large', 'The large intestine saves water', 'It takes back most of the water that is left. Trillions of tiny microbes live here and eat what you could not digest. They are the colorful things in the picture, drawn hugely enlarged. Real ones are far too small to see. The rest leaves your body when you go to the toilet.'],
      ['appendix', 'A small side tube', 'The appendix hangs at the start of the large intestine and has only one opening. If it gets blocked, it can become inflamed. That is appendicitis.'],
    ],
    quiz: [['Where is your food mixed with strong acid?', ['stomach'], 'In the stomach.'], ['Where does most of the food go into your body?', ['small'], 'In the small intestine.'], ['Where do most of your microbes live?', ['large'], 'In the large intestine. There are trillions of them.']],
  },
  {
    place: 'near', tab: 'Villi', title: 'The wall of the small intestine', legend: [...FOOD, ['Fiber', '#8ca83c']], spot: [170, 246], dims: true,
    load: async () => (await import('../art/learn/gut-villi.js')).simple,
    labels: { food: [150, 88, 'c'], finger: [112, 142, 'c'], blood: [204, 214, 'r'], fat: [182, 262, 'l'], nursery: [147, 336, 'c'] },
    parts: [['food', 'Food'], ['finger', 'Fingers'], ['blood', 'Blood'], ['fat', 'Way for fat'], ['nursery', 'New cells']],
    steps: [
      ['food', 'Food floats by', 'By now your meal is cut into very small pieces of sugar, protein and fat. The long green threads are fiber. You cannot digest them, but the microbes farther down can.'],
      ['finger', 'Millions of tiny fingers', 'The wall is covered with soft fingers, each at most 1 millimeter tall. They make the surface much larger, so more food can get in. Their skin is only one layer of cells.'],
      ['blood', 'Blood takes the sugar', 'Thin blood vessels run just under the skin of every finger. They carry sugar and protein pieces to the liver first.'],
      ['fat', 'Fat has its own way', 'Most fat is packed into drops that are too big for these thin blood vessels. It leaves through the yellow tube in the middle and reaches the blood later.'],
      ['nursery', 'New cells all the time', 'In the deep gaps between the fingers, new cells are made. They move up and replace the old ones, so the whole skin is new every 2 to 5 days.'],
    ],
    quiz: [['What makes the surface of the wall so large?', ['finger'], 'The tiny fingers.'], ['Where does most of the fat go?', ['fat'], 'Into the yellow tube in the middle of each finger.'], ['Where are new cells made?', ['nursery'], 'In the deep gaps between the fingers.']],
  },
  {
    place: 'cell', tab: 'One cell', title: 'A cell that takes in food', legend: [['Salt', '#f8c43c'], ...FOOD], dims: true,
    load: async () => (await import('../art/learn/gut-enterocyte.js')).simple,
    labels: { hairs: [40, 60, 'c'], doors: [122, 126, 'c'], pump: [84, 274, 'c'], power: [92, 240, 'c'], blood: [100, 346, 'c'], fat: [276, 346, 'c'] },
    parts: [['hairs', 'Tiny hairs'], ['doors', 'Doors'], ['pump', 'Pumps'], ['power', 'Power plants'], ['blood', 'Blood'], ['fat', 'Way for fat']],
    steps: [
      ['hairs', 'Even smaller fingers', 'This is one cell from the skin of a finger. On top it has thousands of tiny hairs. They do not move food along. They make the surface larger still.'],
      ['doors', 'Doors for food', 'Sugar cannot get in alone. A blue door opens when salt and sugar come together. The purple doors let pieces of protein in.'],
      ['pump', 'Pumps keep the salt low', 'Pumps at the bottom push the salt out again. So there is always little salt in the cell, and new salt streams in and pulls sugar along. They are really proteins, drawn here as small machines.'],
      ['power', 'Power plants', 'Pumping needs energy all the time. These little power plants make it.'],
      ['blood', 'Into the blood', 'Sugar and protein pieces leave at the bottom and go into the blood.'],
      ['fat', 'Fat takes the other way', 'Fat slips in through the top. The cell packs it into large drops, and they leave through the yellow tube.'],
    ],
    quiz: [['What does sugar need to get into the cell?', ['doors'], 'A door that opens when salt comes along.'], ['What keeps the salt in the cell low?', ['pump'], 'The pumps at the bottom.'], ['Where do the large drops of fat go?', ['fat'], 'Into the yellow tube, not into the blood vessel.']],
  },
];

// ---- 2: first year ---------------------------------------------------------------------------------------------------------------------------------
const SPOTS = { esophagus: [200, 14], stomach: [250, 50], liver: [70, 60], gallbladder: [98, 96], duodenum: [108, 112], small: [166, 208], ileum: [98, 282], appendix: [64, 336], colon: [50, 230], rectum: [168, 342] };
const MORE = [...both('esophagus', PIPE), ...both('stomach', BELLY), ...both('liver', LIVER), ...both('gallbladder', BAG), ...both('duodenum', BEND), ...both('small', LOOPS), ...both('ileum', [[86, 276], [116, 284]]), ['appendix', [68, 350]], ...both('colon', COLON), ...both('rectum', [[164, 356], [176, 334]])];
const NAMES = { esophagus: [190, 14, 'l'], stomach: [240, 60, 'c'], liver: [60, 50, 'c'], gallbladder: [84, 96, 'l'], duodenum: [122, 118, 'r'], small: [166, 220, 'c'], ileum: [96, 282, 'r'], appendix: [82, 338, 'r'], colon: [280, 206, 'c'], rectum: [190, 344, 'r'] };
const VILLI = { brush: [147, 226, 'c'], cell: [246, 240, 'r'], lacteal: [182, 268, 'l'], capillary: [204, 270, 'r'], crypt: [147, 318, 'c'], below: [62, 346, 'r'] }; // places that hold for both pictures
const FIRST = [
  {
    place: 'organ', tab: 'Gut', title: 'The gut', legend: [], spot: [170, 228], middle: 'Numbers', load: basic(ART, SPOTS, MORE, 22),
    note: () => 'The gut from the front, cut open. The person faces you, so their right side is on your left. The pancreas is not drawn. The microbes are drawn hugely enlarged, and in the stomach and upper small intestine there are far fewer than you see here.',
    numbers: 'Typical values for an adult. The small intestine is about 2.5 cm wide and the large one about 7.6 cm. In life the small intestine is about 3 m long, and about twice as long after death, when its muscle is slack. It is drawn much shorter.',
    labels: NAMES,
    chips: () => [['About 25 cm long', 186, 14, 'l'], ['Holds up to 4 L', 238, 46, 'c'], ['pH 1.5 to 3.5', 210, 98, 'c'], ['Bile: 0.6 to 1 L a day', 66, 50, 'c'], ['Duodenum: 25 cm', 122, 126, 'r'], ['9 L of fluid come in each day', 166, 206, 'c'], ['About 90% of it is absorbed', 166, 238, 'c'], ['Average: 9 cm', 82, 338, 'r'], ['12 to 24 hours', 282, 168, 'c'], ['38 trillion bacteria', 268, 300, 'c']],
    parts: [
      ['esophagus', 'Esophagus', 'Esophagus', 'Moves food to the stomach with waves of muscle contraction (peristalsis). The lower esophageal sphincter opens to let food into the stomach and then closes again.', () => [['Lining', 'stratified squamous epithelium'], ['Length', 'about 25 cm']]],
      ['stomach', 'Stomach', 'Stomach', 'Has four regions: cardia, fundus, body and pylorus. It mixes food into chyme. Parietal cells make hydrochloric acid and intrinsic factor, chief cells make pepsinogen. The ridges you see are the rugae.', () => [['pH', '1.5 to 3.5'], ['Emptied', 'in 2 to 4 hours, later after a fatty meal'], ['Extra muscle layer', 'an inner oblique one']]],
      ['liver', 'Liver', 'Liver', 'Makes bile, which breaks fat into small droplets (emulsification). Blood from the intestine comes here first, through the portal vein.', () => [['Bile', 'about 0.6 to 1 L a day, sources differ'], ['Weight', 'about 3 pounds (1.4 kg)']]],
      ['gallbladder', 'Gallbladder', 'Gallbladder', 'Stores bile and concentrates it between meals. The hormone cholecystokinin (CCK) makes it contract.', () => [['Holds', '30 to 50 mL']]],
      ['duodenum', 'Duodenum', 'Duodenum', 'The first and shortest part of the small intestine. Bile and pancreatic juice enter here. Bicarbonate neutralizes the acid from the stomach. Here it soon runs out of sight behind the colon.', () => [['Length', 'about 25 cm'], ['Absorbs', 'iron and calcium'], ['Only here', 'Brunner’s glands']]],
      ['small', 'Jejunum\nand ileum', 'Jejunum and ileum', 'Most digestion ends here, and most nutrients are absorbed. Circular folds, villi and microvilli make the surface large.', () => [['Jejunum', 'about 0.9 m'], ['Ileum', 'about 1.8 m'], ['Blood', 'superior mesenteric artery']]],
      ['ileum', 'Terminal ileum', 'Terminal ileum', 'The last part of the small intestine. It takes up vitamin B12, bound to intrinsic factor, and the bile salts. The ileocecal valve leads into the cecum.', () => [['Absorbs', 'vitamin B12 and bile salts'], ['Lymphoid tissue', 'Peyer’s patches']]],
      ['appendix', 'Appendix', 'Vermiform appendix', 'A narrow tube with a blind end, attached to the cecum. Its wall is rich in lymphoid tissue.', () => [['Length', '9 cm on average'], ['Hangs on', 'the cecum, the first part of the large intestine']]],
      ['colon', 'Colon', 'Colon', 'Runs up on the person’s right (ascending), across (transverse), down on the left (descending) and in an S to the middle (sigmoid). It takes back water and salts. It has no villi. Bacteria ferment fiber and make vitamin K.', () => [['Pouches', 'haustra'], ['Muscle bands', 'three teniae coli, not visible here'], ['Food stays', '12 to 24 hours']]],
      ['rectum', 'Rectum', 'Rectum', 'About 20 cm long. The picture shows only its start. The anal canal follows, with an inner sphincter of smooth muscle and an outer one that you control.', () => [['Starts at', 'about the third sacral vertebra']]],
    ],
    quiz: [['Where is vitamin B12 absorbed?', ['ileum'], 'In the terminal ileum, bound to intrinsic factor.'], ['Which organ makes intrinsic factor?', ['stomach'], 'The parietal cells of the stomach.'], ['Where do bile and pancreatic juice enter?', ['duodenum'], 'In the duodenum.'], ['Which part has haustra?', ['colon'], 'The colon. Its muscle bands bunch it up into pouches.'], ['Where is bile stored?', ['gallbladder'], 'In the gallbladder. The liver makes it.'], ['Where is most iron absorbed?', ['duodenum'], 'In the duodenum and the first part of the jejunum.']],
  },
  {
    place: 'near', tab: 'Villi', title: 'The lining of the small intestine', legend: [['Sugar', '#e07cc0'], ['Amino acids', '#8474f0'], ['Fat', '#f0dea0'], ['Fiber', '#8ca83c']], middle: 'Numbers', spot: [170, 246], dims: true, load: () => import('../art/learn/gut-villi.js'),
    key: 'on', start: true, choices: [[true, 'Healthy'], [false, 'Celiac disease']],
    note: (on) => (on ? 'Healthy: tall villi and short crypts give food a large surface to be absorbed. The villi are cut lengthwise.' : 'Celiac disease: gluten sets off the immune system. The villi flatten, the crypts get longer, white blood cells move in, and much of the food passes by.'),
    numbers: 'Folds, villi and microvilli together make the surface more than 600 times larger. The height of a villus compared with the depth of a crypt is about 3 to 1 in health. Real villi are more slender and have finer vessels.',
    labels: VILLI,
    chips: (on) => (on ? [['Villus: 0.5 to 1 mm tall', 166, 122, 'c'], ['Surface: more than 600 times larger', 166, 60, 'c'], ['Lining renewed every 2 to 5 days', 166, 226, 'c'], ['Villus to crypt: about 3 to 1', 166, 326, 'c']] : [['Villi: flattened', 166, 196, 'c'], ['Surface: much smaller', 166, 60, 'c'], ['Crypts: longer', 166, 300, 'c']]),
    parts: [
      ['brush', 'Brush border', 'Brush border', 'The edge of microvilli on each enterocyte. Its enzymes, such as lactase, sucrase and maltase, finish the digestion of sugars. Others finish the digestion of proteins.', () => [['Made of', 'microvilli, about 1 µm long']]],
      ['cell', 'Enterocytes', 'Enterocytes and goblet cells', 'Enterocytes absorb food. The blue-green goblet cells between them make mucus. In celiac disease, lymphocytes also move in between the cells.', (on) => [['Epithelium', 'simple columnar'], ['Right now', on ? 'one tall, even layer' : 'damaged, with gaps']]],
      ['lacteal', 'Lacteal', 'Lacteal', 'A lymph capillary with a blind end. Long-chain fat leaves here, packed in chylomicrons, and reaches the blood through the thoracic duct.', () => [['Takes up', 'fat and vitamins A, D, E and K']]],
      ['capillary', 'Blood vessels', 'Arteriole, capillaries and venule', 'They take up sugar, amino acids, short-chain fatty acids and water-soluble vitamins. Red is the blood coming in, blue the blood going out.', () => [['Next stop', 'liver, through the portal vein']]],
      ['crypt', 'Crypt', 'Intestinal crypt (of Lieberkühn)', 'Stem cells at the bottom make all cells of the lining. Paneth cells beside them make substances that kill bacteria.', (on) => [['Right now', on ? 'normal depth, with orange Paneth cells' : 'longer than normal (crypt hyperplasia)']]],
      ['below', 'Muscle layer', 'Muscularis mucosae and submucosa', 'A thin sheet of muscle ends the mucosa. Below it lies the submucosa, with larger vessels and nerves (the submucosal plexus).', () => [['Lies', 'under the mucosa']]],
    ],
    quiz: [
      ['Where does most fat leave the villus?', ['lacteal'], 'Through the lacteal, as chylomicrons.'], ['Where are new cells of the lining made?', ['crypt'], 'In the crypts, by stem cells.'], ['Which vessels take sugar toward the liver?', ['capillary'], 'The blood vessels, which drain into the portal vein.'],
      ['Where do you find lactase?', ['brush'], 'On the brush border.'], ['Which layer is a simple columnar epithelium?', ['cell', 'brush'], 'The enterocytes and goblet cells.'],
    ],
  },
  {
    place: 'cell', tab: 'One cell', title: 'One absorbing cell', legend: [['Sodium', '#f8c43c'], ['Glucose', '#e07cc0'], ['Peptides', '#8474f0'], ['Potassium', '#a8d83c'], ['Fat', '#f0dea0']], middle: 'Transport', dims: true, load: () => import('../art/learn/gut-enterocyte.js'),
    key: 'on', start: true, choices: [[true, 'With sodium'], [false, 'No sodium']],
    note: (on) => (on ? 'An enterocyte. SGLT1 needs sodium and glucose together, and water follows them. That is why oral rehydration drinks contain both sugar and salt.' : 'Without sodium in the gut, SGLT1 stands still and glucose stays outside. Peptides still get in, because PEPT1 uses hydrogen ions.'),
    numbers: 'The pump is primary active transport: it uses ATP directly. SGLT1 is secondary active transport: it uses the sodium gradient that the pump makes. GLUT2 is facilitated diffusion. Fructose, which is not drawn, enters through GLUT5.',
    labels: { hairs: [40, 60, 'c'], sglt: [104, 126, 'c'], pept: [190, 72, 'c'], junction: [262, 166, 'l'], pump: [84, 278, 'c'], glut: [132, 314, 'c'], power: [92, 244, 'c'], pack: [236, 224, 'c'], blood: [40, 346, 'c'], lymph: [282, 346, 'c'] },
    chips: (on) => [[on ? 'SGLT1: 2 sodium + 1 glucose in' : 'SGLT1: stopped', 110, 126, 'c'], ['PEPT1: H⁺ + peptide in', 206, 72, 'c'], ['Pump: 3 sodium out, 2 potassium in, 1 ATP', 160, 274, 'c'], ['GLUT2: glucose out', 146, 316, 'c']],
    parts: [
      ['hairs', 'Microvilli', 'Microvilli', 'Tiny fingers held up by actin. They enlarge the surface. They do not beat like cilia.', () => [['Length', 'about 1 µm'], ['On each cell', 'about 3,000']]],
      ['sglt', 'SGLT1', 'SGLT1 (sodium-glucose cotransporter)', 'Lets two sodium flow in and pulls one glucose or galactose along.', (on) => [['Transport', 'secondary active'], ['Right now', on ? 'working' : 'stopped, no sodium']]],
      ['pept', 'PEPT1', 'PEPT1', 'Brings in short peptides of two or three amino acids together with hydrogen ions. The cell then splits them into amino acids. Single amino acids have carriers of their own, mostly with sodium.', () => [['Transport', 'secondary active, with H⁺']]],
      ['junction', 'Tight junction', 'Tight junction', 'Joins two neighboring cells, so nutrients have to go through the cells.', () => [['Made of', 'claudins and occludin, among others']]],
      ['pump', 'Na⁺/K⁺ pump', 'Sodium-potassium pump (Na⁺/K⁺-ATPase)', 'Pumps three sodium out and two potassium in for each ATP. This keeps sodium low inside, and that drives SGLT1. It is a protein, drawn here as a small machine.', () => [['Transport', 'primary active'], ['Side', 'basolateral']]],
      ['glut', 'GLUT2', 'GLUT2', 'Glucose leaves the cell here, down its own gradient, toward the blood.', () => [['Transport', 'facilitated diffusion']]],
      ['power', 'Mitochondria', 'Mitochondria', 'Make ATP, which the sodium pumps need.', () => [['Make', 'ATP']]],
      ['pack', 'Fat packing', 'Endoplasmic reticulum', 'Fat is rebuilt into triglycerides and packed with proteins. The Golgi apparatus, which is not drawn, finishes the chylomicrons.', () => [['Makes', 'chylomicrons']]],
      ['blood', 'Capillary', 'Capillary', 'Carries glucose and amino acids to the liver.', () => [['Next stop', 'portal vein']]],
      ['lymph', 'Lacteal', 'Lacteal', 'Chylomicrons are too big for the blood capillaries, so they leave here.', () => [['Next stop', 'thoracic duct']]],
    ],
    quiz: [
      ['Which protein uses ATP directly?', ['pump'], 'The Na⁺/K⁺-ATPase: primary active transport.'], ['Which one brings glucose in together with sodium?', ['sglt'], 'SGLT1: two sodium for each glucose.'], ['Where does glucose leave toward the blood?', ['glut'], 'Through GLUT2, by facilitated diffusion.'],
      ['Where do chylomicrons go?', ['lymph'], 'Into the lacteal.'], ['What joins two neighboring cells?', ['junction'], 'The tight junction.'], ['Which transporter uses hydrogen ions?', ['pept'], 'PEPT1.'],
    ],
  },
];

// ---- 3: medicine -----------------------------------------------------------------------------------------------------------------------------------
const MEDICINE = [
  {
    ...FIRST[0], title: 'The gut in medicine', middle: 'Hormones',
    note: () => 'The same picture as in first year. Now: which hormones run the gut, and what goes wrong in each part. The pancreas is not drawn, and the microbes are hugely enlarged.',
    numbers: 'Gut hormones travel with the blood. GIP and GLP-1 are the incretins: they raise insulin after a meal, together 25 to 70% of the insulin response. The enzyme DPP-4 soon breaks down GLP-1. Gastrin comes from the antrum, the part of the stomach before the pylorus.',
    labels: { ...NAMES, small: [166, 220, 'c'] },
    chips: () => [['Gastrin (G cells):\nmore acid', 226, 64, 'c'], ['CCK makes it\nsqueeze', 84, 96, 'l'], ['Secretin (S cells): bicarbonate', 122, 122, 'r'], ['CCK (I cells): bile and enzymes', 122, 144, 'r'], ['GIP (K cells): insulin', 166, 206, 'c'], ['GLP-1 (L cells): insulin, less appetite', 170, 268, 'c']],
    parts: [
      ['esophagus', 'Esophagus', 'Esophagus and reflux', 'If acid keeps coming back up from the stomach, it causes gastroesophageal reflux disease (GERD). Proton pump inhibitors lower the acid, but they do not take away the symptoms of everyone.', () => [['Treated with', 'proton pump inhibitors, H2 blockers']]],
      ['stomach', 'Stomach', 'Stomach: ulcers and intrinsic factor', 'Most ulcers come from Helicobacter pylori or from NSAIDs such as aspirin. In autoimmune gastritis the parietal cells are lost. Then intrinsic factor is missing, and so is vitamin B12: pernicious anemia.', () => [['H. pylori', 'treated with antibiotics and less acid'], ['Pernicious anemia', 'large red blood cells, sometimes nerve damage'], ['Gastrinoma', 'too much gastrin: Zollinger-Ellison syndrome']]],
      ['liver', 'Liver', 'Liver: bile acids and hepcidin', 'It makes bile acids from cholesterol and gets most of them back from the ileum. It also makes hepcidin, the hormone that slows iron uptake.', () => [['Bile acid resins', 'bind bile acids in the gut, so the liver uses up more cholesterol'], ['Hepcidin rises with', 'much iron and with inflammation']]],
      ['gallbladder', 'Gallbladder', 'Gallbladder and CCK', 'Fat and protein in the duodenum release CCK from I cells. CCK makes the gallbladder contract and relaxes the sphincter of Oddi, so bile flows into the duodenum. It also releases enzymes from the pancreas.', () => [['Released by', 'fatty acids and protein']]],
      ['duodenum', 'Duodenum', 'Duodenum: iron and secretin', 'Iron is reduced to Fe²⁺ and enters the cell through DMT1. It leaves through ferroportin. Hepcidin makes the cell break down ferroportin, so the iron stays in the cell and is lost with it. Acid here releases secretin, and the pancreas answers with bicarbonate.', () => [['Too little hepcidin', 'hemochromatosis: iron overload'], ['Too much hepcidin', 'anemia of chronic disease'], ['Vitamin C and acid', 'help iron uptake']]],
      ['small', 'Jejunum\nand ileum', 'Incretins: GIP and GLP-1', 'Glucose by mouth raises insulin more than the same glucose given into a vein. This is the incretin effect. GLP-1 also slows the stomach and lowers glucagon and appetite.', () => [['GLP-1 drugs', 'for type 2 diabetes and obesity'], ['Tirzepatide', 'acts on the GIP and GLP-1 receptors']]],
      ['ileum', 'Terminal ileum', 'Terminal ileum: B12 and bile acids', 'Vitamin B12 with intrinsic factor is taken in by endocytosis, and about 95% of the bile salts are taken back. If this part is inflamed or removed, B12 runs low, and bile acids reach the colon and cause diarrhea.', () => [['Common site of', 'Crohn disease'], ['B12 stores', 'in the liver, last for years']]],
      ['appendix', 'Appendix', 'Appendicitis', 'The opening is blocked, for example by hardened stool or swollen lymphoid tissue. Bacteria overgrow and the wall becomes inflamed. Without treatment it can burst.', () => [['Can lead to', 'abscess, peritonitis']]],
      ['colon', 'Colon', 'Crohn disease or ulcerative colitis?', 'Crohn disease can affect any part of the gut, in patches with healthy gut between them, and goes through the whole wall. Ulcerative colitis stays in the large intestine, without gaps, and inflames the mucosa.', () => [['Crohn', 'skip lesions, fistulas, narrow parts, granulomas in some'], ['Ulcerative colitis', 'starts in the rectum and spreads upward']]],
      ['rectum', 'Rectum', 'Rectum', 'Ulcerative colitis involves the rectum in about 95% of patients and spreads from there without gaps. In Crohn disease the rectum itself is often spared, but fistulas around the anus are common.', () => [['Rectum only', 'proctitis, close to 20% of ulcerative colitis']]],
    ],
    quiz: [['The last part of the small intestine was removed. Which part no longer absorbs vitamin B12?', ['ileum'], 'The terminal ileum. Bile acids are lost too.'], ['Which organ makes hepcidin?', ['liver'], 'The liver. Hepcidin slows iron uptake.'], ['Where does ulcerative colitis usually start?', ['rectum'], 'In the rectum. From there it spreads upward without gaps.'], ['Acid arrives and secretin is released. Where?', ['duodenum'], 'In the duodenum. The pancreas then sends bicarbonate.'], ['What does CCK squeeze?', ['gallbladder'], 'The gallbladder, so that bile meets the fat.'], ['Antibodies destroy the parietal cells. Where are they?', ['stomach'], 'In the stomach. The result can be pernicious anemia.']],
  },
  {
    ...FIRST[1], title: 'The villi in medicine', middle: 'Problems', spot: [147, 310],
    note: (on) => (on ? 'Healthy. Tap the parts to see which problem belongs to which place.' : 'Celiac disease: pieces of gluten are changed by the enzyme tissue transglutaminase. People with the HLA types DQ2 or DQ8 present them to T cells, and the T cells damage the villi. Without gluten the lining can recover.'),
    numbers: 'Blood test for celiac disease: IgA against tissue transglutaminase (tTG). A biopsy from the duodenum shows flat villi, long crypts and more lymphocytes in the epithelium. About 1% of people in the United States are affected.',
    chips: (on) => (on ? [['Lactase missing:\nlactose intolerance', 100, 190, 'c'], ['No chylomicrons:\nabetalipoproteinemia', 226, 232, 'c'], ['Cholera acts\non villi and crypts', 147, 312, 'c']] : [['Gluten, tTG, DQ2 or DQ8', 166, 60, 'c'], ['Villous atrophy', 166, 196, 'c'], ['Lymphocytes move in', 166, 250, 'c'], ['Crypt hyperplasia', 166, 316, 'c']]),
    parts: [
      ['brush', 'Brush border', 'Lactase and lactose intolerance', 'Without enough lactase, lactose stays in the gut. It holds water, and bacteria farther down turn it into gas: bloating, cramps, diarrhea. Damage to the villi can also cost lactase for a while.', (on) => [['Test', 'hydrogen in the breath after lactose'], ['Right now', on ? 'lactase in place' : 'damaged: lactase can be low too']]],
      ['cell', 'Epithelium', 'Epithelium and gluten', 'In celiac disease, T cells attack the enterocytes. Iron, folate, vitamin B12 and fat-soluble vitamins are then absorbed poorly, which can cause anemia.', (on) => [['Right now', on ? 'intact' : 'damaged by T cells'], ['Skin sign', 'dermatitis herpetiformis: itchy blisters'], ['Treatment', 'a strict gluten-free diet for life']]],
      ['lacteal', 'Lacteal', 'Lacteal and chylomicrons', 'The cell needs the protein MTP to load fat onto apolipoprotein B. If MTP is faulty from birth, there are no chylomicrons, and fat is absorbed badly: abetalipoproteinemia.', () => [['Then lacking', 'fat-soluble vitamins, above all vitamin E'], ['Fat in the stool', 'steatorrhea']]],
      ['capillary', 'Blood vessels', 'Blood vessels', 'Whatever they take up passes the liver before it reaches the rest of the body. This is also true for drugs you swallow, and the liver breaks some of them down (first-pass effect).', () => [['Way', 'portal vein, liver, then the body']]],
      ['crypt', 'Crypt', 'Crypt: renewal and secretion', 'The crypts make new cells and also secrete chloride and water, which keeps the gut wet. In celiac disease they grow longer, because lost cells have to be replaced.', (on) => [['Right now', on ? 'normal depth' : 'crypt hyperplasia'], ['Look closer', 'the next picture shows a crypt cell']]],
      ['below', 'Deeper layers', 'Submucosa and the layers below', 'Ulcerative colitis stays in the mucosa of the large intestine. Crohn disease goes through all layers of the wall, so it can make fistulas and narrow places.', () => [['Peptic ulcer', 'a defect that goes deeper than the muscularis mucosae']]],
    ],
    quiz: [['Milk gives a person gas and cramps. Where is the missing enzyme normally found?', ['brush'], 'Lactase sits on the brush border.'], ['Which part gets longer in celiac disease?', ['crypt'], 'The crypts: crypt hyperplasia.'], ['MTP is faulty. Which vessel gets no fat?', ['lacteal'], 'The lacteal. The cell cannot make chylomicrons.'], ['Which layer do T cells attack in celiac disease?', ['cell', 'brush'], 'The epithelium: the enterocytes.'], ['A swallowed drug reaches the liver first. Through which vessels?', ['capillary'], 'Through the blood vessels of the villi and the portal vein.']],
  },
  {
    place: 'cell', tab: 'Cholera', title: 'How the gut loses and saves water', legend: [['Sodium', '#f8c43c'], ['Water', '#50b8f8'], ['Chloride', '#3cdca8'], ['Glucose', '#e07cc0'], ['cAMP', '#9464ec']], middle: 'Signals', dims: true, load: () => import('../art/learn/gut-secretion.js'),
    key: 'state', start: null, choices: [[null, 'Normal'], ['cholera', 'Cholera'], ['ors', 'With ORS']],
    note: (s) => ({ null: 'Left a cell from a villus, which absorbs. Right a cell from a crypt, which secretes. Normally more is absorbed than secreted. In the gut the crypt lies deeper, here both stand side by side.', cholera: 'Cholera toxin switches adenylyl cyclase on for good. cAMP rises, CFTR stays open, and chloride pours out. Sodium and water follow. In the villus cell, NHE3 is held back.', ors: 'Still cholera, but the person drinks oral rehydration solution (ORS). SGLT1 is not affected by cAMP. It takes in sodium with glucose, and water follows. The loss goes on, but the body gets water back.' })[s],
    numbers: 'Cholera costs about 20 mL of fluid per kg of body weight each hour on average, so severe cases first need fluid into a vein. ORS holds glucose and salts in the right amounts. The number of dots shows the direction of the change, not measured values.',
    labels: { lumen: [150, 14, 'c'], nhe: [50, 90, 'c'], sglt: [122, 90, 'c'], junction: [156, 154, 'l'], cftr: [250, 160, 'c'], maker: [206, 238, 'r'], nkcc: [290, 270, 'c'], pump: [208, 310, 'c'], blood: [150, 346, 'c'] },
    chips: (s) => (s ? [['Toxin', 212, 98, 'c'], ['CFTR stays open', 256, 162, 'c'], ['cAMP rises', 240, 212, 'c'], ['Cyclase locked on', 196, 256, 'r'], ['NHE3 held back', 52, 142, 'c'], [s === 'ors' ? 'SGLT1: sodium and glucose in' : 'SGLT1: ready, but little glucose', 92, 72, 'c'], [s === 'ors' ? 'Water gets in and out' : 'Water: out', 150, 16, 'c']] : [['NHE3: sodium in, H⁺ out', 64, 142, 'c'], ['CFTR: a little\nchloride out', 256, 166, 'c'], ['Little cAMP', 240, 212, 'c'], ['More in than out', 150, 16, 'c'], ['NKCC1: Na⁺, K⁺, 2 Cl⁻ in', 252, 268, 'c']]),
    parts: [
      ['lumen', 'Gut fluid', 'Fluid in the gut', 'About 9 liters pass through the gut each day, and nearly all of it is taken back. In cholera, secretion wins.', (s) => [['Right now', s ? 'a lot of water, sodium and chloride are lost' : 'more is absorbed than secreted'], ['Typical stool in cholera', 'watery, like rice water']]],
      ['nhe', 'NHE3', 'NHE3 (sodium-hydrogen exchanger)', 'Takes sodium in and moves hydrogen out. It works together with an exchanger for chloride that is not drawn. cAMP turns it down.', (s) => [['Right now', s ? 'held back by cAMP' : 'working']]],
      ['sglt', 'SGLT1', 'SGLT1: the way around', 'Two sodium and one glucose go in, and water follows. It does not depend on cAMP, so it keeps working in cholera. That is the idea behind oral rehydration.', (s) => [['Right now', { null: 'some work, as glucose arrives', cholera: 'ready, but there is little glucose', ors: 'working hard' }[s]], ['Faulty from birth', 'glucose-galactose malabsorption']]],
      ['junction', 'Way between', 'Between the cells', 'The tight junctions of the small intestine are leaky for water and small ions. When chloride is secreted, sodium and water follow this way.', (s) => [['Right now', s ? 'a lot of water flows into the gut' : 'a little flows into the gut']]],
      ['cftr', 'CFTR', 'CFTR (chloride channel)', 'Opens when protein kinase A, which is switched on by cAMP, adds phosphate to it. In cholera it stays open. In cystic fibrosis it is faulty, the contents of the gut are too dry, and newborns can have a blocked gut (meconium ileus).', (s) => [['Right now', s ? 'open all the time' : 'opens now and then'], ['Lets through', 'chloride, and also bicarbonate']]],
      ['maker', 'Adenylyl cyclase', 'G protein and adenylyl cyclase', 'Adenylyl cyclase makes cAMP. The toxin binds to GM1 on the surface and enters the cell. It attaches ADP-ribose to the G protein, which then cannot switch the cyclase off.', (s) => [['Right now', s ? 'locked on (red G protein)' : 'mostly off'], ['Normal signals', 'VIP and prostaglandins']]],
      ['nkcc', 'NKCC1', 'NKCC1', 'Brings one sodium, one potassium and two chloride in from the blood side. So it supplies the chloride that leaves through CFTR.', () => [['Related to', 'NKCC2 in the kidney']]],
      ['pump', 'Na⁺/K⁺ pump', 'Na⁺/K⁺-ATPase', 'Keeps sodium low in both cells. That drives absorption on the left and, through NKCC1, secretion on the right.', () => [['Per ATP', '3 sodium out, 2 potassium in']]],
      ['blood', 'Capillary', 'Capillary', 'The water that is lost comes from the blood. That lowers blood volume, and with the bicarbonate lost in the stool the blood becomes more acidic.', (s) => [['Right now', { null: 'gains water', cholera: 'loses water and salts', ors: 'loses water, but also gets some back' }[s]]]],
    ],
    quiz: [['Which channel lets the chloride out in cholera?', ['cftr'], 'CFTR. cAMP keeps it open.'], ['Which transporter makes oral rehydration work?', ['sglt'], 'SGLT1: sodium and glucose together, and water follows.'], ['What does cholera toxin lock in the on position?', ['maker'], 'The G protein that drives adenylyl cyclase.'], ['Which transporter supplies the chloride from the blood side?', ['nkcc'], 'NKCC1.'], ['Which sodium transporter is held back by cAMP?', ['nhe'], 'NHE3.'], ['Which channel is faulty in cystic fibrosis?', ['cftr'], 'CFTR.']],
  },
  {
    place: 'acid', tab: 'Acid', title: 'How the stomach makes acid', legend: [['Acid (H⁺)', '#ffa424'], ['Bicarbonate', '#4490f0'], ['Histamine', '#d058d8'], ['Gastrin', '#dcc02c'], ['Acetylcholine', '#40bc8c']], middle: 'Drugs', dims: true, load: () => import('../art/learn/gut-acid.js'),
    key: 'drug', start: null, before: 'Drug:', choices: [[null, 'None'], ['ppi', 'PPI'], ['h2', 'H2 blocker']],
    note: (d) => ({ null: 'A gland in the wall of the stomach. On the left the gland, on the right the blood. The pink cell in the middle is a parietal cell. It pumps acid into channels that lead to the gland.', ppi: 'A proton pump inhibitor such as omeprazole. It binds to the working pumps for good (gray), whichever signal had switched them on. Acid comes back when the cell has made new pumps.', h2: 'An H2 blocker such as famotidine sits on the histamine receptor. Fewer pumps move to the channels, and more wait in small vesicles. Acetylcholine and gastrin still work, so some acid is left.' })[d],
    numbers: 'PPIs are among the strongest acid blockers. They are taken before a meal, because food switches the pumps on, and they need a few days for their full effect. The switch shows the direction of the change, not measured values.',
    labels: { acid: [4, 14, 'r'], canal: [92, 164, 'c'], pump: [140, 216, 'c'], parietal: [206, 146, 'c'], chief: [104, 300, 'c'], h2: [236, 194, 'l'], ecl: [276, 236, 'c'], nerve: [262, 52, 'c'], blood: [328, 296, 'l'] },
    chips: (d) => [...({ null: [['Acid: about pH 0.8', 4, 14, 'r'], ['H⁺ out, K⁺ in', 140, 214, 'c']], ppi: [['Little acid', 4, 14, 'r'], ['Pumps blocked for good', 140, 214, 'c']], h2: [['Less acid', 4, 14, 'r'], ['Fewer pumps in place', 140, 214, 'c']] })[d], [d === 'h2' ? 'H2: blocked' : 'H2: histamine', 326, 238, 'l'], ['M3: acetylcholine', 326, 52, 'l'], ['CCK2: gastrin', 326, 102, 'l'], ...(d ? [] : [['Bicarbonate to the blood', 326, 132, 'l']])],
    parts: [
      ['acid', 'Gland', 'Inside of the gland', 'Acid flows from here up into the stomach. It kills germs, unfolds proteins and turns pepsinogen into pepsin.', (d) => [['Right now', { null: 'very acidic', ppi: 'little acid', h2: 'less acid' }[d]], ['With little acid', 'iron and vitamin B12 are absorbed less well, gastrin rises']]],
      ['canal', 'Canaliculus', 'Canaliculus', 'A channel made of the cell’s own upper membrane, folded deep into the cell. When the cell starts to work, vesicles with pumps join this membrane.', () => [['Why PPIs act here', 'only strong acid turns them into their active form']]],
      ['pump', 'Proton pump', 'Proton pump (H⁺/K⁺-ATPase)', 'Moves hydrogen out and potassium in, and pays with ATP. All signals end here, so blocking it works against all of them.', (d) => [['Blocked by', 'omeprazole, pantoprazole (for good)'], ['Newer drugs', 'vonoprazan competes with potassium'], ['Right now', { null: 'working', ppi: 'most are blocked, a few new ones work', h2: 'fewer in the membrane' }[d]]]],
      ['parietal', 'Parietal cell', 'Parietal cell', 'Full of mitochondria, because pumping acid takes much energy. It also makes intrinsic factor, which vitamin B12 needs. If the cells are lost, pernicious anemia follows.', () => [['Switched on by', 'histamine, gastrin, acetylcholine'], ['Held back by', 'somatostatin']]],
      ['chief', 'Chief cell', 'Chief cell', 'Makes pepsinogen, stored in the round granules. Acid turns it into pepsin, which cuts proteins.', () => [['The stripes', 'endoplasmic reticulum, where the enzyme is made']]],
      ['h2', 'H2 receptor', 'H2 receptor', 'Histamine binds here. The receptor raises cAMP in the cell, and more pumps move to the channels.', (d) => [['Blocked by', 'famotidine, cimetidine'], ['Right now', d === 'h2' ? 'blocked (red)' : 'histamine arrives']]],
      ['ecl', 'ECL cell', 'ECL cell (enterochromaffin-like)', 'Gives off histamine right beside the parietal cell. Gastrin tells it to. So gastrin works in two ways: directly on the parietal cell, and through histamine.', () => [['Gives off', 'histamine']]],
      ['nerve', 'Vagus nerve', 'Nerve ending', 'The sight, smell and taste of food reach the stomach through the vagus nerve. Nerve endings in the wall give off acetylcholine, which acts on M3 receptors.', () => [['Phase', 'cephalic: before food arrives'], ['Also raises', 'histamine and gastrin']]],
      ['blood', 'Capillary', 'Capillary', 'Brings gastrin from the G cells of the antrum. For every hydrogen that goes into the stomach, one bicarbonate goes into the blood: the alkaline tide after a meal.', () => [['Gastrin acts on', 'CCK2 receptors'], ['Vomiting', 'acid is lost, the blood becomes alkaline']]],
    ],
    quiz: [['Omeprazole blocks which part?', ['pump'], 'The proton pump, for good.'], ['Famotidine blocks which part?', ['h2'], 'The H2 receptor.'], ['Which cell gives off histamine?', ['ecl'], 'The ECL cell.'], ['Which cell makes pepsinogen?', ['chief'], 'The chief cell.'], ['Where does the bicarbonate go?', ['blood'], 'Into the blood: the alkaline tide.'], ['Which cell also makes intrinsic factor?', ['parietal'], 'The parietal cell.']],
  },
];

export const LESSONS = { 1: SIMPLE, 2: FIRST, 3: MEDICINE };
const ox = (n, name, page) => [`OpenStax Anatomy and Physiology 2e, ${n} ${name}`, `https://openstax.org/books/anatomy-and-physiology-2e/pages/${page}`], sp = (name, id) => [`StatPearls: ${name}`, `https://www.ncbi.nlm.nih.gov/books/NBK${id}/`], pm = (name, id) => [name, `https://pmc.ncbi.nlm.nih.gov/articles/PMC${id}/`];
export const SOURCES = [
  ox('23.2', 'Digestive System Processes and Regulation', '23-2-digestive-system-processes-and-regulation'), ox('23.3', 'The Mouth, Pharynx, and Esophagus', '23-3-the-mouth-pharynx-and-esophagus'), ox('23.4', 'The Stomach', '23-4-the-stomach'), ox('23.5', 'The Small and Large Intestines', '23-5-the-small-and-large-intestines'),
  ox('23.6', 'Accessory Organs in Digestion', '23-6-accessory-organs-in-digestion-the-liver-pancreas-and-gallbladder'), ox('23.7', 'Chemical Digestion and Absorption', '23-7-chemical-digestion-and-absorption-a-closer-look'),
  sp('Physiology, Small Bowel', 532263), sp('Physiology, Large Intestine', 507857), sp('Physiology, Nutrient Absorption', 597379), sp('Appendix', 459205), sp('Gallbladder', 459288), sp('Appendicitis', 493193), sp('Celiac Disease', 441900), sp('Biochemistry, Iron Absorption', 448204),
  pm('The number of human and bacteria cells in the body', 4991899), pm('The small intestine and its microbes, review', 10246847), pm('Tight junctions of the intestine, review', 13680963), pm('SGLT1 and SGLT2, review', 12605011),
];
// Used for level 3. Read through Europe PMC: the passages that matter, not every article from start to end.
export const MEDICINE_SOURCES = [
  sp('Physiology, Stomach', 535425), sp('Histology, Parietal Cells', 547758), sp('Physiology, Digestion', 544242), sp('Physiology, Gastrin', 534822), sp('Achlorhydria', 507793), sp('Proton Pump Inhibitors', 557385), sp('Omeprazole', 539786), sp('Pantoprazole', 499945), sp('Famotidine', 534778), sp('Cimetidine', 544255), sp('Peptic Ulcer Disease', 534792), sp('Helicobacter Pylori', 534233),
  sp('Vitamin B12 Deficiency', 441923), sp('Pernicious Anemia', 540989), sp('Short Bowel Syndrome', 536935), sp('Physiology, Bile', 542254), sp('Physiology, Bile Acids', 549765), sp('Physiology, Secretin', 537116), sp('Biochemistry, Cholecystokinin', 534204), sp('Physiology, Gastric Inhibitory Peptide', 546653), sp('GLP-1 Receptor Agonists', 572151), sp('Physiology, Hepcidin', 538257), sp('Lactose Intolerance', 532285), sp('Abetalipoproteinemia', 513355),
  sp('Crohn Disease', 436021), sp('Inflammatory Bowel Disease', 470312), sp('Colitis', 541037), sp('Cholera', 526099), sp('Cystic Fibrosis', 493206),
  pm('Ion transporters in infectious diarrhea, review', 6007821), pm('Oral rehydration therapy, review', 3950600), pm('CFTR and secretory diarrhea, review', 7756540), pm('Gastric acid secretion, review', 5614973), pm('Metabolic alkalosis, core curriculum', 10947768), pm('Foods and GLP-1, review', 13610508), pm('Potassium-competitive acid blockers, review', 13864251),
];
