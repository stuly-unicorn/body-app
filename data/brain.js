// The eight regions of the brain. Each one takes six good weeks of sleep.
export const REGIONS = [
  { name: 'Hippocampus', means: 'Memory', color: '#a77bff', lit: 'Rows of memory cells switch on, one after another, like lights in a library.' },
  { name: 'Temporal lobe', means: 'Language and sound', color: '#ff6fae', lit: 'Waves of sound and words roll through it.' },
  { name: 'Occipital lobe', means: 'Seeing', color: '#35d6ff', lit: 'A lens of light opens and scans whatever it sees.' },
  { name: 'Parietal lobe', means: 'Connecting ideas', color: '#4ff0b4', lit: 'A web of ideas links up, point by point.' },
  { name: 'Motor cortex and cerebellum', means: 'Movement and balance', color: '#ff9b3d', lit: 'Signals race down to the spine, and a tree of light grows in the cerebellum.' },
  { name: 'Limbic system', means: 'Feelings and staying calm', color: '#ff5f6d', lit: 'A warm ring glows in the middle, with a slow and steady pulse.' },
  { name: 'Frontal lobe', means: 'Focus and decisions', color: '#6f9bff', lit: 'Every choice becomes a branch of light, and the best path shines.' },
  { name: 'Whole-brain network', means: 'Everything fires together', color: '#fff0b0', lit: 'Electric currents race through every fold and join all eight regions.' },
];
export const RATING_NAMES = { good: 'Good', okay: 'Okay', bad: 'Bad' };
export const RATING_HELP = 'Good: about 7 hours or more on most nights, at regular times. Bad: short or broken sleep on most nights. Okay: anything in between.';

// One line for each of the 48 neurons, shown when it grows.
export const STEP_TEXT = [
  // Hippocampus: memory
  'The first neuron of your memory wakes up', 'A second one starts to save the day', 'Names and faces get a shelf of their own', 'The way home is mapped out', 'Old memories get dusted off', 'The library of memories switches on its lights',
  // Temporal lobe: language and sound
  'A neuron tunes in to sound', 'The first words find their meaning', 'Voices get a name', 'Music leaves a mark', 'New words stick around', 'Sound and words roll through in waves',
  // Occipital lobe: seeing
  'The first light comes in', 'Edges and lines get sharp', 'Colors are sorted', 'Movement catches the eye', 'Shapes become things you know', 'A lens of light opens at the back',
  // Parietal lobe: connecting ideas
  'A neuron feels where your hands are', 'Near and far fall into place', 'Numbers line up', 'Two ideas meet for the first time', 'Every sense shares one map', 'The web of ideas links up',
  // Motor cortex and cerebellum: movement and balance
  'The first command to move goes out', 'Balance gets a helper', 'Fingers get their own wires', 'Timing gets tighter', 'A new move becomes a habit', 'Signals race down to the spine',
  // Limbic system: feelings and staying calm
  'A quiet neuron takes a deep breath', 'The alarm learns to wait', 'Good news glows a little longer', 'Stress finds its way out', 'Calm travels around the ring', 'The warm ring glows with a steady pulse',
  // Frontal lobe: focus and decisions
  'A neuron picks one thing to focus on', 'A plan takes shape', 'Distractions bounce off', 'Think first, then act', 'Good ideas move to the front', 'The best path shines',
  // Whole-brain network
  'A long wire reaches across the brain', 'Front and back start to talk', 'Left and right fall into step', 'Signals take the fast lane', 'One more spark before the storm', 'Everything fires together',
];
