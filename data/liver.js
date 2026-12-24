// Names and texts for the liver. 0 is untouched, 1 to 8 are the eighths of the yearly limit, 9 is past it.
// The order is the real one: first fat, then inflammation, then scars.
export const LIVER_STAGES = [
  { name: 'Untouched', color: '#4fe3c1', text: 'Every cell glows. Blood comes in from the gut and leaves clean.' },
  { name: 'First fat', color: '#a5e27a', text: 'The first cells store drops of fat instead of burning them.' },
  { name: 'Fat spreads', color: '#e8dc62', text: 'More cells fill up with fat, and their light turns yellow.' },
  { name: 'Fatty liver', color: '#f5c04a', text: 'The liver swells. At this point a real one can still recover completely.' },
  { name: 'Sore cells', color: '#f59a3c', text: 'Overfull cells start to hurt, and the borders between them turn red.' },
  { name: 'Inflamed', color: '#f0643a', text: 'Red spreads from cell to cell, and the first ones begin to scar.' },
  { name: 'First scars', color: '#d8484a', text: 'Pale scars grow around the cells, and blood finds it harder to get through.' },
  { name: 'Scars join up', color: '#a8506a', text: 'The scars connect and squeeze the liver into lumps.' },
  { name: 'Hard and lumpy', color: '#7d5a78', text: 'Almost everything is scar. The liver has shrunk, and little light is left.' },
  { name: 'Past the limit', color: '#5a4a62', text: 'The last lights have gone out, and hardly any blood gets through.' },
];
// One cell under the microscope, for each step of its harm, and what there is to see in it.
export const CELL_STAGES = [
  { name: 'Healthy cell', text: 'It cleans the blood, makes bile and stores sugar, all at the same time.', see: 'Gold ball: the core with the DNA. Blue capsules: power plants. Pink plates: the packing station. Green: bile on its way out. On the right, blood flows past.' },
  { name: 'Filling with fat', text: 'It burns alcohol first, so fat piles up in drops and pushes the core aside.', see: 'Pale balls: drops of fat. Gold ball: the core. Blue capsules: power plants that still work.' },
  { name: 'Swollen and sore', text: 'The cell swells, and its power plants overheat. Defenders arrive from the blood.', see: 'Orange capsules: overheated power plants. Purple balls: defenders from the blood. Pink ropes: knotted proteins.' },
  { name: 'Inflamed and scarring', text: 'Pale fibers grow around the cell and start to cut it off from the blood.', see: 'Pale ropes: scar fibers. Purple balls: defenders. Pink ropes: knotted proteins. The blood on the right gets less room.' },
  { name: 'Scarred', text: 'Its power plants go out one by one, and the fibers close in.', see: 'Gray capsules: dead power plants. Pale ropes: scar fibers. Only a narrow stream of blood is left.' },
  { name: 'Gone', text: 'Only an empty shell is left inside a net of scars.', see: 'Dark cracks and gray husks where the power plants used to be. Pale ropes: scar fibers.' },
];
// Usual sizes for the drink calculator: name, milliliters, percent.
export const POURS = [['Can of beer', 355, 5], ['Tall can', 473, 5], ['Glass of wine', 150, 12], ['Shot', 44, 40]];
export const STANDARD_NAMES = { 13.45: 'Canada', 14: 'United States', 8: 'United Kingdom', 10: 'Australia' };
