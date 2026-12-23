// Everything the app knows about each body section. Add or rename sections here.
//
//   id      never change this once you have saved progress, because progress is stored under it
//   paired  true = left and right are tracked separately
//   one, both  short names used in sentences, such as "Left ankle" and "Logged ankles"
//   view    which side of the body map shows it best
//   art     name of the close-up picture in art/, or null to zoom in on the body map instead
//   titanium  one line per titanium step, from data/titanium.js. Without it, the outline glows as a stand-in
//   steps   one line per healing step (1-24), shown when that step is earned

import neck from './steps/neck.js';
import shoulders from './steps/shoulders.js';
import upperBack from './steps/upperBack.js';
import chest from './steps/chest.js';
import arms from './steps/arms.js';
import hands from './steps/hands.js';
import core from './steps/core.js';
import lowerBack from './steps/lowerBack.js';
import hips from './steps/hips.js';
import thighs from './steps/thighs.js';
import knees from './steps/knees.js';
import ankles from './steps/ankles.js';
import { TITANIUM } from './titanium.js';

export const SECTIONS = [
  { id: 'neck', name: 'Neck', paired: false, view: 'front', art: 'neck', power: 'a shock-absorbing spine', steps: neck },
  { id: 'shoulders', name: 'Shoulders', one: 'shoulder', both: 'shoulders', paired: true, view: 'back', art: 'shoulders', power: 'a rotating turret joint', steps: shoulders },
  { id: 'upperBack', name: 'Upper back', paired: false, view: 'back', art: 'upperBack', power: 'a jetpack', steps: upperBack },
  { id: 'chest', name: 'Chest', paired: false, view: 'front', art: 'chest', power: 'a reactor core', steps: chest },
  { id: 'arms', name: 'Elbows and arms', one: 'arm', both: 'arms', paired: true, view: 'front', art: 'arms', power: 'hydraulic arms', steps: arms },
  { id: 'hands', name: 'Wrists and hands', one: 'hand', both: 'hands', paired: true, view: 'front', art: 'hands', power: 'a grappling grip', steps: hands },
  { id: 'core', name: 'Core', paired: false, view: 'front', art: 'core', power: 'an energy shield', steps: core },
  { id: 'lowerBack', name: 'Lower back', paired: false, view: 'back', art: 'lowerBack', power: 'a titanium spine', steps: lowerBack },
  { id: 'hips', name: 'Hips and glutes', one: 'hip', both: 'hips', paired: true, view: 'back', art: 'hips', power: 'a power engine', steps: hips },
  { id: 'thighs', name: 'Thighs', one: 'thigh', both: 'thighs', paired: true, view: 'front', art: 'thighs', power: 'turbo pistons', steps: thighs },
  { id: 'knees', name: 'Knees', one: 'knee', both: 'knees', paired: true, view: 'front', art: 'knees', power: 'a spring joint', steps: knees },
  { id: 'ankles', name: 'Ankles and feet', one: 'ankle', both: 'ankles', paired: true, view: 'front', art: 'ankles', power: 'jump boosters', steps: ankles },
];
for (const s of SECTIONS) s.titanium = TITANIUM[s.id] ?? null;

export const SIDES = ['left', 'right'];

// A "part" is the thing progress is kept for: "neck", "ankles.left", "ankles.right" and so on.
export const partsOf = (section) => (section.paired ? SIDES.map((s) => `${section.id}.${s}`) : [section.id]);
export const PARTS = SECTIONS.flatMap(partsOf);
export const sectionOf = (part) => SECTIONS.find((s) => s.id === part.split('.')[0]);
export const sideOf = (part) => part.split('.')[1] ?? null;
export function partName(part) {
  const s = sectionOf(part), side = sideOf(part);
  return side ? `${side[0].toUpperCase()}${side.slice(1)} ${s.one}` : s.name;
}

// Levels to start from on a brand-new install, such as { neck: 'yellow', 'knees.left': 'orange' }. Empty = nothing set yet.
export const FIRST_LEVELS = {};
