// Names, colors and texts for the lungs. Four levels per stage.
export const STAGES = [
  { name: 'Capillary glow', color: '#ff6b7a' }, { name: 'Alveoli bloom', color: '#e58ac8' }, { name: 'Titanium airway', color: '#9fb6ce' },
  { name: 'Oxygen tanks', color: '#25cdea' }, { name: 'Twin turbos', color: '#93f5ff' }, { name: 'Storm lungs', color: '#7f92ff' },
];
export const stageOf = (level) => STAGES[Math.ceil(level / 4) - 1] ?? { name: 'Healthy lungs', color: '#e8aba7' };
export const LEVEL_TEXT = [
  'Healthy lungs, ready to grow',
  'The first blood vessels light up', 'The glow spreads through the middle', 'Fine vessels branch toward the edges', 'Every vessel glows red and blue',
  'Air sacs bloom at the bottom', 'Air sacs climb to the middle', 'Air sacs spread higher', 'Air sacs fill the tops of the lungs',
  'Titanium rings grip the upper windpipe', 'The whole windpipe is titanium', 'Titanium sleeves cover both main branches', 'A power hub locks in where the airway splits',
  'An oxygen tank docks beside the right lung', 'A second tank docks beside the left lung', 'Hoses connect both tanks', 'The tanks reach full pressure',
  'A turbine is fitted in the right lung', 'A second turbine is fitted in the left lung', 'Ducts feed air to both turbines', 'The twin turbos run at full speed',
  'Storm clouds gather and lightning strikes', 'Lightning reaches every part of the lungs', 'Each breath moves the wind', 'Storm lungs at full power',
];

// The two microscope views, by the level from which each text counts. `airways` is a bronchus and its branches, `alveolus` one air sac.
// Training does not grow new alveoli. It opens more of the capillaries around them, and breaths get deeper.
export const MICRO = {
  airways: [
    [0, 'Air comes in at the top and ends in the alveoli, the small sacs at the bottom. At rest, many of the capillaries around them stay closed.'],
    [5, 'More capillaries open, and each breath fills the sacs a little more.'],
    [13, 'Deeper breaths and more blood around the sacs, so more air is put to use.'],
    [21, 'Nearly every capillary carries blood, and each breath reaches deep into the sacs.'],
  ],
  alveolus: [
    [0, 'Blood comes in dark on the left and leaves bright red on the right. Oxygen (blue) goes in, carbon dioxide (gray) comes out.'],
    [5, 'More red cells pass by, and more oxygen crosses with every breath.'],
    [13, 'The blood is full of oxygen sooner on its way around the sac.'],
    [21, 'Red cells follow each other closely, and they are bright red early on. There is room to spare for hard efforts.'],
  ],
};
// What can be tapped in each view: [id, name, what it does]
export const PARTS = {
  airways: [
    ['bronchus', 'Bronchus', 'A large airway. It splits again and again, about 23 times on the way from the windpipe to the alveoli.'],
    ['cartilage', 'Cartilage', 'Stiff plates (pale blue) keep the bronchus open. The small airways have none.'],
    ['cilia', 'Cilia', 'These are real cilia. They beat in waves and carry mucus and dust up and out.'],
    ['bronchiole', 'Bronchiole', 'A small airway with only muscle in its wall. The muscle makes it wider or narrower.'],
    ['sacs', 'Alveoli', 'Tiny air sacs, cut open here. You have hundreds of millions, and this is where oxygen gets into the blood.'],
    ['net', 'Capillary net', 'The same sacs from the outside, wrapped in the finest blood vessels.'],
    ['artery', 'Pulmonary artery', 'It brings dark blood from the heart to pick up oxygen. Here the artery is the blue one.'],
    ['vein', 'Pulmonary vein', 'It takes the bright, oxygen-rich blood back to the heart.'],
  ],
  alveolus: [
    ['oxygen', 'Air space', 'Fresh air reaches this far with every breath.'],
    ['one', 'Type I cell', 'Very thin and flat, so oxygen has almost no distance to cross. A deep breath stretches it even thinner.'],
    ['two', 'Type II cell', 'It makes surfactant. It can also turn into new type I cells when the wall is damaged.'],
    ['film', 'Surfactant', 'A slippery film that keeps the sac from sticking shut when you breathe out.'],
    ['eater', 'Macrophage', 'A cleaner that crawls over the wall and eats dust and germs.'],
    ['dark', 'Blood coming in', 'Dark red cells, low on oxygen. They pass one after another.'],
    ['bright', 'Blood going out', 'Bright red cells, full of oxygen, on their way to the heart.'],
    ['fibers', 'Elastic fibers', 'They stretch when you breathe in and pull the sac small again when you breathe out.'],
  ],
};
