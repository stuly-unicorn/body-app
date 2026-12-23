// What a cardio session can be. All of them count toward the lungs.
export const SPORTS = [
  { id: 'running', name: 'Running' }, { id: 'swimming', name: 'Swimming' }, { id: 'cycling', name: 'Cycling' },
  { id: 'jiujitsu', name: 'Jiu-jitsu' }, { id: 'other', name: 'Other cardio' },
];
export const sportName = (id) => SPORTS.find((s) => s.id === id).name;
