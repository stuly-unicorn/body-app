# How to draw a body section

Every section has two pictures. The detailed one in `art/fine/<section id>.js` is what the app shows. The original in `art/<section id>.js` steps in if you choose
"Original" under Body and lung pictures in Settings, or if a detailed file is missing. Both show the same anatomy, the same 48 steps and the same texts.

## The detailed pictures

- 296 x 304 pixels, exactly twice as fine as the originals, so any original coordinate times two is the same place.
- `art/fine/kit.js` has all the tools (muscle fibers, bones, vessels, plates, pistons, springs, gears, the power core) and `section()`, which adds what every section
  shares: skin, heat, bruises, defenders, repair cells, bandages. `art/fine/ankles.js` is the example to copy.
- They always move. `draw(step, { t })` with t from 0 to 1 is one loop without a seam. Still things are drawn once per step, moving things every frame.
- Up to the last step you must be able to see which body part it is. Carbon muscles keep their shape and their fibers: draw them with `cords`, and let light run along them with
  `glowFibers`. Machines sit around the muscle, in a gap, or beside the limb, never on top of it. A big machine can be drawn large on its own layer and put down at half size.
- Test one with `ART=<section id> node --test tests/fine.test.js`.
- The lungs work the same way, with 24 levels: `art/fine/lungs.js`, or `art/lungs.js` for the original. One loop is one breath, in and out. No ribs in either one.

## After level 24

The lungs and the sports get one small thing more for every further good week, drawn in `art/extras.js` and passed to `draw` as `extra`. The first 104 are new, each at least a few
pixels. The next 104 make those brighter. They belong in the background or in gaps, use the existing colors, and never cover the machine or the animal. Tests: `tests/extras.test.js`.

## The original pictures

Each section has one close-up picture in `art/<section id>.js` and 24 short lines of text in `data/steps/<section id>.js`.
`art/ankles.js` is the finished example. `samples/ankle-steps.png` shows the approved look.
Newer sections, such as `art/calves.js`, only describe their own anatomy. Everything they share is in `art/section.js`, so start there for a new one.

## The picture

- X-ray view on a near-black film, 148 x 152 pixels, transparent background. Use the helpers and colors in `art/tissue.js`. Do not invent new palettes.
- The body part fills the frame and may run off the edges. Nothing important in the outer 4 pixels.
- Back to front: skin fill, heat and bruises under the bone, muscles and bones, cracks, torn tissue, heat again at 0.34, skin outline, tape or bandage.
- Light comes from the top left. Every shape has a dark outline. Bones are ivory, muscle is red, tendon is pale pink, cartilage is pale blue.
- It should look like an anatomy chart: correct bones in the right places and proportions, recognizable at a glance, neutral and sexless.
- Paired sections are drawn as the person's RIGHT side. The app mirrors the picture for the left.
- No text, no labels, no faces.
- It must not be mistakable for another section. Compare it with the others in `samples/all-sections.png`.

## The 24 healing steps

| Steps | What happens | `focus` kind |
| --- | --- | --- |
| 1-6 | Six sore areas clear, one per step: two patches of heat, two bruises, and last two swellings that change the skin outline | `cool` |
| 7-18 | Four torn structures re-knit, three steps each (`band` or `fan`, progress 0 to 3) | `knit` |
| 19-24 | Something specific to this body part returns to normal, ending fully healed at 24 | `gold`, `free`, `move` or `color` |

- Step 0 is the worst state: swollen, hot, bruised, torn. Step 24 is healthy, clean and full color, with no tape or bandage.
- Each step is a weekly reward, so each one must be easy to see. Put sore areas and tears where bones do not hide them.
- Muscles start grayed out (`dull` about 0.35) and return to full color somewhere in steps 19-24.
- Steps above 24 show the healed picture. Titanium is drawn in `art/titanium.js`, `art/titanium-more.js` and one `art/titanium-<section id>.js` for each newer section, from the shared parts in `art/metal.js`: plates on bones (never across a joint), then carbon fiber, then the power system. Each level changes at least 100 pixels.

## The muscle picture

- `surface(step, colors)` shows the same part from the same side as muscle, in the color of its level. Opening a section starts on it, and a scan line turns it into the X-ray (`art/scan.js`).
- It must fill exactly the same outline as the X-ray, bandages included. Build it with `surfaceOf` or `section` from `art/section.js`.

## The file

- Export `draw(step, { pulse = 1 } = {})` and `focus(step)`, as described at the top of `art/tissue.js`.
- `step` can be a fraction and the picture must move smoothly through it. Use `done()` and `amount()`.
- Put anything that never changes inside `layer('<section id>-<name>', ...)` so frames stay fast.
- Define `fan` shapes once at the top of the file, because they are remembered by object.

## The text

`data/steps/<section id>.js` is `export default [ ...24 strings ];`
Plain words, sentence case, no full stop, at most 48 characters, describing what visibly changed in that step.
Example: `'The front ligament is half joined'`. No medical claims and no advice.

## Checking

- Look at it: `node samples/preview.js <section id> <output.png> 4 0 3 6 9 12 18 21 24`
- Test it: `ART=<section id> node --test tests/art.test.js`
