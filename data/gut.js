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
