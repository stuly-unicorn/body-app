// Moves for the elbows, wrists, hands and upper arms. t goes from 0 (start) to 1 (end). arms and feet: [their left, their right]. Heat is an estimate from anatomy.
import { V, M } from './geometry.js';
import { MOVING, DOWN, HIP, mid, swing, lie, post, pulley, chair, floor, REST, both, KNEEL } from './poses.js';
Object.assign(MOVING, {
});
