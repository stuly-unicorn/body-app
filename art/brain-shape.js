// The shape of the brain, seen from its left side: outline, lobes, main grooves, cerebellum, stem and the skull around it.
import { Mask, blob, fill, curve } from './pixel.js';
import { W, H, soft } from './gut-kit.js';

export { W, H };
export const OUTLINE = [[34, 132], [36, 104], [50, 76], [76, 52], [112, 36], [154, 29], [196, 33], [232, 47], [262, 70], [284, 100], [295, 134], [294, 162], [282, 184], [258, 196], [234, 198], [212, 204], [180, 216], [146, 221], [112, 215], [88, 202], [79, 188], [84, 177], [70, 172], [50, 164], [38, 150]];
// The main grooves, as on a real brain. The lobes meet along them.
export const GROOVES = {
  side: [[74, 180], [92, 172], [116, 162], [142, 153], [168, 144], [192, 134], [212, 122], [217, 112]],          // between the temporal lobe and the rest
  middle: [[190, 26], [181, 52], [174, 80], [163, 108], [152, 140]],                                            // between moving and feeling
  front: [[163, 24], [156, 50], [148, 78], [137, 106], [128, 146]],                                             // where the motor strip begins
  back: [[266, 66], [252, 90], [243, 118], [238, 146], [237, 172], [240, 200]],                                 // where the occipital lobe begins
};
export const LOBES = { memory: 0, temporal: 1, occipital: 2, parietal: 3, motor: 4, limbic: 5, frontal: 6, network: 7, none: 9 };

const on = (line) => curve(line, false, 10);
export const cortex = blob(W, H, OUTLINE);
const temporal = fill(W, H, [...on(GROOVES.side).filter(([, y]) => y > 122), [226, 140], [238, 160], [240, 210], [150, 240], [60, 220]]);
const occipital = fill(W, H, [...on(GROOVES.back), [240, 230], [320, 230], [320, 60]]);
const motor = fill(W, H, [...on(GROOVES.middle), [150, 152], [127, 160], ...on(GROOVES.front).reverse()]);
const frontal = fill(W, H, [...on(GROOVES.front), [126, 160], [20, 200], [10, 20]]);
// Which lobe every pixel of the surface belongs to.
export const lobe = new Uint8Array(W * H).fill(LOBES.none);
const which = (x, y) => (occipital.has(x, y) ? 2 : temporal.has(x, y) ? 1 : motor.has(x, y) ? 4 : frontal.has(x, y) ? 6 : 3);
// Nothing on a brain is straight: the folds and the borders between the lobes all bend the same way.
export const bend = (x, y) => [x + (soft(x, y, 17, 21) - 0.5) * 13 + (soft(x, y, 8, 23) - 0.5) * 4, y + (soft(x, y, 17, 22) - 0.5) * 13 + (soft(x, y, 8, 24) - 0.5) * 4];
cortex.each((x, y) => { const [a, b] = bend(x, y); lobe[y * W + x] = which(Math.floor(a), Math.floor(b)); });
// For growing the folds: the lobes before they are bent.
export const straightLobe = (x, y) => (cortex.has(x, y) ? which(x, y) : LOBES.none);

export const cerebellum = blob(W, H, [[206, 214], [212, 201], [232, 194], [262, 194], [284, 200], [291, 214], [286, 232], [270, 246], [248, 251], [226, 246], [212, 232]]);
export const stem = blob(W, H, [[178, 206], [196, 196], [212, 202], [213, 222], [215, 244], [218, 262], [221, 290], [225, 330], [228, 372], [209, 372], [207, 330], [203, 290], [198, 266], [190, 246], [177, 232], [172, 218]]);
export const all = cortex.or(cerebellum).or(stem);
export const empty = () => new Mask(W, H);
