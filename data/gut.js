// One line for each of the 48 steps of the gut, shown when that step is reached.
export const STEP_TEXT = [
  // 1 to 8: redness and swelling calm down
  'The last bend cools down from angry red',
  'The right side calms down and the slime clears',
  'The right half of the middle part calms down',
  'The whole middle part is calm now',
  'The left side and the appendix calm down',
  'The lower small intestine cools down',
  'The upper small intestine calms down too',
  'The stomach settles and the last redness fades',
  // 9 to 16: the lining repairs and the villi grow back
  'Sores close and the right side turns pink',
  'Soft fringe grows back, a stomach sore closes',
  'The middle part heals to a fresh wet shine',
  'The fringe doubles, another stomach sore closes',
  'The left side heals and turns pink again',
  'The last stomach sore closes, folds look plump',
  'The very last sores close in the lower bend',
  'All healed, and a slow shine travels through',
  // 17 to 24: the microbes return
  'Swimming rods return and plant the first garden',
  'Golden clusters move in and light up the walls',
  'Violet spirals corkscrew their way back in',
  'Orange forks return and grow coral on the walls',
  'Green chains wriggle in and hang up garlands',
  'Big hairy blue ones row in to join the others',
  'Gardens bloom and microbes visit the stomach',
  'City founded: all gather around a seed of light',
  // 25 to 33: first settlers and the first reactor
  'The first village is founded in the middle',
  'A village climbs the walls on the left',
  'A farm village with a windmill settles below',
  'Homes on the platform and boats on the lake',
  'A captured star lights up over the lake',
  'The rings start turning and power lines glow',
  'The middle town lights up, with a clock tower',
  'The left and right villages light up',
  'A giant wheel turns and the whole town parties',
  // 34 to 43: high-rises, sky lanes and flying cars
  'High-rises go up across the middle',
  'Tall towers rise on the left',
  'Giant towers rise on the right',
  'A new skyline grows down below',
  'Hanging towers and bridges pack the city',
  'The first glowing sky lane opens',
  'Traffic flows both ways through gates of light',
  'Trains start running between new stations',
  'Flying cars and buses fill the city',
  'Airships arrive at the new sky harbors',
  // 44 to 48: landmarks and the finale
  'A glowing tower built like turning DNA',
  'The biggest tower, with a crystal reactor',
  'Algae tanks and power cells feed the city',
  'A jewel reactor links the city with plasma',
  'Full power: the whole city shines tonight',
];

// The colors of the 48 cells in the progress bar, by chapter.
const CHAPTERS = [[8, '#d9574c'], [16, '#ee8f8c'], [24, '#86cf6a'], [28, '#ffb45a'], [33, '#ffd65e'], [38, '#9a86ff'], [43, '#25cdea'], [47, '#ff6cc0'], [48, '#ffffff']];
export const gutColor = (step) => CHAPTERS.find(([last]) => step <= last)[1];
export const TAG_NAMES = { fermented: 'Fermented', fiber: 'Fiber', new: 'New food' };

// The two microscope views, by the step from which each text counts. `lining` is a slice through the villi, `cell` is one of their cells.
export const MICRO = {
  lining: [
    [0, 'The villi are worn down to stumps and white blood cells crowd in. Most food drifts past.'],
    [9, 'The swelling is gone and the villi grow back, fed by new cells from the crypts between them.'],
    [17, 'The villi are tall again. Goblet cells spread mucus, and the brush border closes.'],
    [25, 'A wider lining and more capillaries. More food is caught on the way past.'],
    [41, 'Tall villi with a thick brush border. Hardly anything useful gets past.'],
  ],
  cell: [
    [0, 'Short, broken microvilli and few doors. The gaps between the cells leak.'],
    [9, 'The microvilli grow back and the gaps between the cells are zipped shut.'],
    [17, 'A full brush border. The sodium pumps keep sodium low inside, and that pulls sugar in.'],
    [25, 'More doors, more pumps and more power plants. Food crosses faster.'],
    [41, 'Every pump and door is at work. This is the cell at its best.'],
  ],
};
// What can be tapped in each view: [id, name, what it does]
export const PARTS = {
  lining: [
    ['villus', 'Villus', 'A finger of the lining, about a millimeter tall in real life. Millions of them give food more surface to touch.'],
    ['brush', 'Brush border', 'The fuzzy edge. Every cell carries thousands of microvilli, even smaller fingers.'],
    ['cell', 'Absorbing cell', 'An enterocyte. It takes food in on one side and hands it on at the other, and lives only a few days.'],
    ['capillary', 'Capillaries', 'Sugar and amino acids leave through these small blood vessels, on their way to the liver.'],
    ['lacteal', 'Lacteal', 'The lymph vessel in the middle. Most fat leaves this way, because its packages are too big for the capillaries.'],
    ['crypt', 'Crypt', 'Stem cells down here make new cells that move up the villus. The orange Paneth cells guard them against germs.'],
  ],
  cell: [
    ['hairs', 'Microvilli', 'They look like tiny hairs, but they do not sweep like cilia. They stand still and add surface.'],
    ['sglt', 'Sugar door', 'SGLT1. Two sodium flow in and pull one sugar along with them.'],
    ['pept', 'Protein door', 'PEPT1. It lets in short pieces of protein, pulled along by hydrogen.'],
    ['pump', 'Sodium pump', 'It pushes three sodium out and lets two potassium in. That uses energy, and it keeps the sugar doors running.'],
    ['glut', 'Sugar exit', 'GLUT2. Sugar leaves the cell here, toward the blood.'],
    ['power', 'Power plant', 'A mitochondrion. It makes the energy for the pumps.'],
    ['junction', 'Tight junction', 'It zips two cells together, so nothing slips between them.'],
    ['blood', 'Blood', 'A capillary. It carries sugar and amino acids to the liver.'],
    ['lymph', 'Lacteal', 'Fat leaves here, packed in large balls called chylomicrons.'],
  ],
};
