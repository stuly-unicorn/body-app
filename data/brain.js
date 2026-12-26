// The eight regions of the brain, one for each semester.
export const REGIONS = [
  { name: 'Hippocampus', means: 'Memory', color: '#a77bff', lit: 'Rows of memory cells switch on, one after another, like lights in a library.' },
  { name: 'Temporal lobe', means: 'Medical language', color: '#ff6fae', lit: 'Waves of sound and words roll through it.' },
  { name: 'Occipital lobe', means: 'Reading scans and slides', color: '#35d6ff', lit: 'A lens of light opens and scans whatever it sees.' },
  { name: 'Parietal lobe', means: 'Connecting ideas', color: '#4ff0b4', lit: 'A web of ideas links up, point by point.' },
  { name: 'Motor cortex and cerebellum', means: 'Hands-on skills', color: '#ff9b3d', lit: 'Signals race down to the spine, and a tree of light grows in the cerebellum.' },
  { name: 'Limbic system', means: 'Empathy and staying calm', color: '#ff5f6d', lit: 'A warm ring glows in the middle, with a slow and steady pulse.' },
  { name: 'Frontal lobe', means: 'Clinical decisions', color: '#6f9bff', lit: 'Every choice becomes a branch of light, and the best path shines.' },
  { name: 'Whole-brain network', means: 'Everything fires together', color: '#fff0b0', lit: 'Electric currents race through every fold and join all eight regions.' },
];
export const semesterName = (n) => `Year ${Math.ceil(n / 2)}, semester ${n % 2 ? 1 : 2}`;
export const KIND_NAMES = { percent: 'Percent', letter: 'Letter', number: 'Number', pass: 'Pass' };

// How a result reads on screen.
export const gradeText = (g) => (!g ? 'Not in yet' : g.kind === 'pass' ? 'Pass' : g.kind === 'percent' ? `${g.value}%` : g.kind === 'letter' ? g.value : `${g.value}`);
