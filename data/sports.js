// The sports: names, characters, stages, and what each level adds. Every cardio session counts toward the lungs too.
//
//   kinds    session types you can pick when logging (optional)
//   tank     the part that grows with total distance, with the kilometers each size needs
//   parts    the part that grows with one type of session, with how many sessions each size needs
//   stages   four stages of six levels
//   steps    one line per level, 1 to 24, for what changed
export const SPORTS = [
  {
    id: 'jiujitsu', name: 'Jiu-jitsu', first: 'Log your first class to find what is in the nest.',
    kinds: [['gi', 'Gi'], ['nogi', 'No-gi'], ['openmat', 'Open mat'], ['competition', 'Competition']],
    stages: ['Egg', 'Hatchling', 'Python', 'Armored titan snake'],
    steps: [
      'A strange egg lies in a nest', 'The first crack glows red', 'The shell splits open', 'Old bones appear around the nest', 'Two eyes open in the dark', 'It is about to hatch',
      'A viper crawls out of the shell', 'Its first fangs come in', 'First submission: a frog', 'The first horn grows', 'Venom drips from its fangs', 'Spines rise along its neck',
      'A full python traps a boar', 'A rattle grows on its tail', 'The hood flares open', 'It traps a crocodile', 'Heavy spines line its neck', 'Three horns and dripping venom',
      'Armor plates lock on, and a gorilla taps', 'A black steel skull', 'A crown of horns', 'It takes down a bear', 'Red light burns between the plates', 'The titan opens its red eye',
    ],
  },
  {
    id: 'running', name: 'Running', first: 'Log your first run to open the hood.',
    kinds: [['easy', 'Easy'], ['long', 'Long'], ['fast', 'Fast']],
    tank: { name: 'Fuel tank', sizes: [25, 100, 250] }, parts: { name: 'Turbo parts', kind: 'fast', sizes: [3, 10, 20] },
    stages: ['Rusty engine', 'V6', 'V8', 'Turbo V12'],
    steps: [
      'A rusty engine coughs to life', 'New spark plugs and wires', 'A clean air filter and a working headlight', 'A new valve cover', 'A new radiator', 'The rust is scrubbed off and the smoke clears',
      'A V6 drops into the bay', 'Chrome intake pipes', 'Red valve covers', 'Racing stripes on the intake', 'A steel brace across the bay', 'Polished until it shines',
      'A V8 rumbles', 'Coated racing headers', 'A supercharger on top', 'A red scoop with three throats', 'Racing stripes on the car', 'Fire pops from the exhausts',
      'A V12 fills the bay', 'The first turbo is bolted on', 'The second turbo joins', 'Light lines run along the cylinders', 'The power core switches on', 'Blue flames at full boost',
    ],
  },
  {
    id: 'swimming', name: 'Swimming', first: 'Log your first swim to meet the calf.',
    kinds: [['endurance', 'Endurance'], ['technique', 'Technique'], ['fast', 'Fast']],
    tank: { name: 'Size', sizes: [5, 20, 50] }, parts: { name: 'Sleekness', kind: 'technique', sizes: [3, 10, 20] },
    stages: ['Newborn calf', 'Young orca', 'Full-grown orca', 'Armored titan orca'],
    steps: [
      'A calf is born', 'It blows its first bubbles', 'It finds a fish to chase', 'A second fish joins the game', 'The back fin starts to rise', 'Its peach patches turn pale',
      'A young orca in black and white', 'It hunts its first fish', 'It rounds up a whole school', 'The back fin stands taller', 'Its body grows strong', 'Almost full size',
      'A full-grown orca', 'A gray saddle marks its back', 'It earns its first battle scars', 'The tallest fin in the sea', 'Another orca follows it', 'It leads its own pod',
      'A titanium brow plate', 'Armor covers its back', 'Armored fins', 'Light lines switch on', 'The power core and eye light up', 'Jets at full thrust',
    ],
  },
  {
    id: 'cycling', name: 'Cycling', first: 'Log your first ride to roll out the moped.',
    kinds: [['easy', 'Easy'], ['climbing', 'Climbing'], ['fast', 'Fast']],
    tank: { name: 'Fuel tank', sizes: [100, 400, 1000] }, parts: { name: 'Suspension', kind: 'climbing', sizes: [3, 10, 20] },
    stages: ['Moped', 'Street bike', 'Superbike', 'Futuristic bike'],
    steps: [
      'An old rusty moped rolls out', 'New wheels and a new exhaust', 'A headlight and a mirror', 'A comfortable seat', 'A basket up front', 'Fresh mint paint',
      'A street bike with a real engine', 'Red paint on the tank and fenders', 'Chrome forks and exhaust', 'Disc brakes on both wheels', 'Cream stripes on the tank and fender', 'A mirror and a speedometer',
      'A superbike in racing shape', 'A white and red racing stripe', 'Race number 7', 'Gold wheels and forks', 'Red wings and air vents', 'Headlight on, ready for the grid',
      'A machine from the future', 'The hubless wheels light up', 'Titanium panels lock on', 'Light lines run along the body', 'The power core switches on', 'Jets at the back and a glowing road',
    ],
  },
  { id: 'other', name: 'Other cardio', kinds: [] },
];
export const CHARACTERS = SPORTS.filter((s) => s.steps); // the ones with a picture and levels
export const sportById = (id) => SPORTS.find((s) => s.id === id);
export const sportName = (id) => sportById(id).name;
export const stageName = (sport, level) => sport.stages[Math.ceil(level / 6) - 1];
export const BELT_NAMES = [['white', 'White'], ['blue', 'Blue'], ['purple', 'Purple'], ['brown', 'Brown'], ['black', 'Black']];
