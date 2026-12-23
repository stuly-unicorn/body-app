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
