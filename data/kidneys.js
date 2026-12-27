// Names and texts for the kidneys: 12 levels down, healthy, 24 levels up. UP[0] is level 1, DOWN[0] is level -1.
export const HEALTHY = ['Healthy', 'Every filter works as it should.'];
export const DOWN = [
  ['Too salty', 'The first salt crystals form, and the water gets darker.'],
  ['Thirsty', 'The kidneys swell a little, holding on to water.'],
  ['Irritated', 'The outer layer turns red, and more salt gets stuck.'],
  ['Hot spots', 'Sore patches spread, and the first filters go out.'],
  ['Inflamed', 'Swollen and red all over. The cones glow with heat.'],
  ['First scars', 'Pale scars pull in from the edge.'],
  ['Clogged', 'Crystals pack the cones, and more filters go dark.'],
  ['Scars spread', 'The heat fades, but gray scars take its place.'],
  ['Shrinking', 'The kidneys get smaller, and their surface turns lumpy.'],
  ['Running dry', 'Less blood gets in, and less water comes out.'],
  ['Almost gone', 'Only a few filters are still working.'],
  ['Scarred', 'Small, gray and full of salt. Three good days start to heal it.'],
];
export const UP = [
  ['First gold', 'The first filters turn to gold.'],
  ['More gold', 'Gold spreads through the outer layer.'],
  ['Gold filters', 'Every small filter is gold now.'],
  ['Clear water', 'The water runs clear.'],
  ['Titanium funnel', 'Titanium lines the funnel that collects the water.'],
  ['Pipe rings', 'Titanium rings hold both water pipes.'],
  ['Blue glow', 'The water turns bright blue, and both kidneys start to glow.'],
  ['Golden caps', 'The small caps on top turn to gold.'],
  ['First crystal', 'The lowest cone in each kidney turns to crystal.'],
  ['Two crystals', 'A second crystal cone lights up.'],
  ['Three crystals', 'The bottom third is all crystal.'],
  ['Halfway crystal', 'Half of all cones are crystal now.'],
  ['Five crystals', 'The crystal climbs past the middle.'],
  ['Six crystals', 'Only two living cones are left.'],
  ['Seven crystals', 'One more to go.'],
  ['All crystal', 'Every cone is crystal, and light runs down to the funnel.'],
  ['Lower armor', 'Titanium plates close around the lower half.'],
  ['Full armor', 'The plates reach all the way to the top.'],
  ['Pumps', 'A pump is fitted in the heart of each kidney.'],
  ['Power on', 'Both pumps start to spin.'],
  ['Gears', 'Copper and titanium gears drive the filters.'],
  ['Pressure tank', 'The bladder becomes a titanium tank.'],
  ['Water ring', 'Ribbons of clean water start to circle both kidneys.'],
  ['Pure water', 'Clean water races around both kidneys. Nothing gets past them.'],
];
export const stageOf = (level) => (level === 0 ? HEALTHY : level > 0 ? UP[level - 1] : DOWN[-level - 1]);

// The two microscope views, by the level from which each text counts. `nephron` is one whole filter with its tubes, `cell` is one cell of the proximal tubule.
export const MICRO = {
  nephron: [
    [-12, 'Most of the filter is scar. Blood cells and protein leak through, and few pumps still work.'],
    [-9, 'Scars close parts of the filter, and cells are lost along the tubes.'],
    [-5, 'The filter and the tubes are sore. Protein starts to slip through.'],
    [-2, 'Too much salt strains the filter. The first pumps stop.'],
    [0, 'Blood is filtered on the left. The pumps along the tubes take back the sodium you need, and the rest leaves with the urine.'],
    [8, 'More pumps and more fine blood vessels around the tubes.'],
    [17, 'Pumps all along the tubes. The kidney can set your sodium very precisely.'],
  ],
  cell: [
    [-12, 'The microvilli are gone, the power plants are dead, and scar cuts the cell off from the blood.'],
    [-9, 'Few microvilli are left, and most power plants have stopped.'],
    [-5, 'The cell is swollen, and white blood cells arrive.'],
    [-2, 'The first microvilli break off.'],
    [0, 'Silver pumps push sodium out to the blood on the right. That keeps sodium low inside, so more flows in from the left.'],
    [8, 'More pumps, more doors and more power plants.'],
    [17, 'Every pump and door is at work. This is the cell at its best.'],
  ],
};
// What can be tapped in each view: [id, name, what it does]
export const PARTS = {
  nephron: [
    ['glomerulus', 'Glomerulus', 'A knot of capillaries that filters the blood. The purple cells on it, the podocytes, leave slits so fine that blood cells and protein stay in.'],
    ['proximal', 'Proximal tubule', 'The proximal convoluted tubule. It takes back about two thirds of the sodium and water, and all of the sugar.'],
    ['loop', 'Loop of Henle', 'It dips into the salty inner part of the kidney, and that pulls water back out of the urine.'],
    ['thick', 'Ascending limb', 'It takes back about a quarter of the sodium but lets no water through.'],
    ['distal', 'Distal tubule', 'The distal convoluted tubule. It does the fine tuning of sodium.'],
    ['pump', 'Sodium pump', 'Drawn as a small silver piston. In real life it is a protein in the cell wall that moves sodium back toward the blood.'],
    ['macula', 'Macula densa', 'The tube touches its own filter here and tastes the salt, so the filter can speed up or slow down.'],
    ['afferent', 'Artery in', 'The afferent arteriole brings blood to the filter.'],
    ['efferent', 'Artery out', 'The efferent arteriole takes it on to the capillaries around the tubes.'],
    ['duct', 'Collecting duct', 'Many nephrons drain into it. What gets this far becomes urine.'],
  ],
  cell: [
    ['pump', 'Sodium pump', 'It pushes three sodium (blue) out and lets two potassium (green) in. In real life it is a protein, not a piston.'],
    ['nhe', 'Sodium door', 'NHE3. One sodium comes in, and one hydrogen (orange) goes out.'],
    ['sglt', 'Sugar door', 'SGLT2. Sodium flows in and pulls a sugar along.'],
    ['hairs', 'Microvilli', 'The brush border. It gives the filtrate far more surface to touch.'],
    ['power', 'Power plants', 'Mitochondria. This cell is packed with them, because the pumps never stop.'],
    ['glut', 'Sugar exit', 'GLUT2. The sugar goes back into the blood here.'],
    ['filtrate', 'Filtrate', 'What the filter let through: water, salt, sugar and waste.'],
    ['blood', 'Blood', 'A capillary that takes back sodium, sugar and water.'],
  ],
};
