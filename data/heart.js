// Names and texts for the heart. 0 is a clean artery, 1 to 7 are the steps of the plaque, 8 is a closed artery.
// The order follows the American Heart Association's types of plaque: foam cells, fatty streak, pools of fat, fat core, hard cap with calcium, tear and clot.
export const HEART_STAGES = [
  { name: 'Clean artery', color: '#4fe3c1', text: 'The lining is smooth, and blood glides through.', see: 'Pink tiles: the lining. Red discs: blood cells. Below them, the muscle layer of the wall.' },
  { name: 'Irritated lining', color: '#a5e27a', text: 'Bad cholesterol slips through the lining and gets stuck in the wall.', see: 'Small yellow balls: LDL cholesterol. Purple balls: white blood cells that come to clean up.' },
  { name: 'Fatty streak', color: '#e8dc62', text: 'White blood cells eat the cholesterol until they are stuffed. This can still go away.', see: 'Big foamy balls: white blood cells full of fat, called foam cells.' },
  { name: 'Pools of fat', color: '#f5c04a', text: 'Foam cells burst, and their fat runs together. The wall bulges outward first.', see: 'Yellow puddles: loose fat between the foam cells. The opening is still almost full size.' },
  { name: 'Fat core', color: '#f59a3c', text: 'The pools join into one soft core full of cholesterol needles.', see: 'White needles: cholesterol crystals. Dark crumbs: dead cells.' },
  { name: 'Hard cap', color: '#f0643a', text: 'Muscle cells crawl up from the wall and weave a tough lid over the fat.', see: 'Pale ropes: the cap. Pink spindles: muscle cells on their way up.' },
  { name: 'Turning to stone', color: '#d8484a', text: 'Calcium settles in the plaque, and the artery gets stiff.', see: 'Gray rocks: calcium. Blood already has to squeeze past.' },
  { name: 'Badly narrowed', color: '#a8506a', text: 'Little blood gets through. In real life, this is when the chest can hurt on the stairs.', see: 'The blood cells rush through a narrow gap, and the heart muscle behind it turns pale.' },
  { name: 'Torn and blocked', color: '#7d5a78', text: 'The cap tore, and a clot closed the artery. In real life, this is a heart attack.', see: 'Dark red plug: the clot, held together by pale threads. No blood gets past it.' },
];
// What can be ticked for a meal: id, name, examples.
export const FOODS = [
  ['saturated', 'Saturated fat', 'Butter, cheese, fatty meat, coconut oil'],
  ['trans', 'Trans fat', 'Hydrogenated oil, some frying fat. Counts double'],
  ['processed', 'Processed food', 'Fast food, chips, sausages, packaged sweets'],
  ['cholesterol', 'Cholesterol', 'Organ meat, egg yolks, shrimp'],
];
