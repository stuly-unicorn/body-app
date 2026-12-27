// A 3D figure of muscles and bones. Every muscle hangs between points on the bones, so it follows when a joint moves.
// Written down standing, arms hanging, in centimeters: x = to their left, y = up, z = forward. Only the left side; the right is its mirror.
import { V, M, turn, frame, LONG, spline, tube, sheet } from './geometry.js';
const AT = { pelvis: [0, 91, 0], thorax: [0, 110, -3], head: [0, 152, -4], scap: [9, 141, -5], hum: [18, 141, -1], fore: [18, 111, -1], wrist: [18, 111, -1], hand: [18, 85, -1], femur: [9, 91, 0], tibia: [9, 49, 0], foot: [9, 8, -1] };

// [group, sharp name, options, ...strands]; a strand is a list of [bone, x, y, z]. w and h: half width and half thickness. n: which way the flat side faces.
const p = (s) => s.split('/').map((q) => { const [b, ...c] = q.trim().split(' '); return [b, ...c.map(Number)]; });
const MUSCLES = [
  // deeper muscle that fills the space between the others
  ['core', { w: 3.4, h: 3.5, n: [0, 0, 1], taper: [1, 0.86] }, 'scap 16.6 143 -1/hum 18.2 135 -.6/hum 18.2 122 -.5/fore 18 110 -.8'],
  ['core', { w: 3, h: 2.8, n: [0, 0, 1], taper: [1, 0.66] }, 'hum 18 116 -.6/fore 18 106 -.8/wrist 17.8 93 -.6/hand 18 83 -.6'],
  ['core', { w: 5, h: 5.2, n: [0, 0, 1], taper: [1, 0.7] }, 'thorax 7 139 -1/scap 13 140.5 -1.4/hum 18 139.5 -1'],
  ['core', { w: 6.8, h: 7, n: [0, 0, 1], taper: [1, 0.62] }, 'pelvis 7.8 97 -1/femur 9.2 85 -.4/femur 9.4 68 0/tibia 9 47 0'],
  ['core', { w: 4, h: 4.1, n: [0, 0, 1], taper: [1.04, 0.55] }, 'femur 9 53 -.6/tibia 9.2 38 -1.8/tibia 9.2 23 -1.2/foot 9 6 -1.2'],
  // wide muscles: one sheet per region
  ['deltSide', { sheet: 1, h: 1.7, end: 0.35, split: [0.32, 0.68], n: [1, 0.2, 0] }, 'deltFront@scap 9.6 145.4 5.4/sh 15 140.4 6.6/hum 18.4 131 4.4/hum 20 122.6 .9', 'deltFront@scap 13.6 146.4 4/sh 18.8 141.6 5/hum 21.4 132 2.9/hum 20.3 122.4 .6', 'deltSide@scap 17.4 147.2 1.2/sh 22.4 141.8 2/hum 22.8 132 .9/hum 20.6 122 .2', 'deltSide@scap 18.8 147.2 -2.6/sh 23.2 140.8 -2/hum 22.8 131.5 -1.4/hum 20.6 122 -.3', 'deltRear@scap 16.4 146.4 -5.4/sh 20.8 139.8 -5.7/hum 21.4 131.5 -3.5/hum 20.4 122.4 -.8', 'deltRear@scap 10.6 144.2 -8.8/sh 16.8 137.8 -8/hum 19.6 131 -4.8/hum 20 123 -1.3'],
  ['chest', { sheet: 0.8, h: 1.9, end: 0.3, split: [0.27], n: [0.1, 0, 1] }, 'scap 4 144.4 6.4/thorax 10 142.6 7.6/sh 15.4 139 5.6/hum 19.8 128.5 2.4', 'scap 1.2 143 7/thorax 9 140 9/sh 15 137 6.4/hum 19.7 130 2.6', 'thorax .5 140 8/thorax 8.6 137 10/sh 14.6 135 6.8/hum 19.6 131.3 2.8', 'thorax .5 136 9.4/thorax 8.4 133.8 10.8/thorax 13.6 132.6 7.8/hum 19.4 132.4 2.8', 'thorax .5 132 10.2/thorax 8.4 130.6 11/thorax 13.4 130.8 8/hum 19 133.2 2.6', 'thorax 1.4 128.2 10.6/thorax 8.8 127.6 10.6/thorax 13.4 129.2 7.6/hum 18.6 133.8 2.2'],
  ['trapMid', { sheet: 0.7, h: 1, end: 0.6, split: [0.24, 0.62], n: [0, 0.1, -1] }, 'trapUp@head .5 164.5 -8.4/thorax 4 152 -4.8/scap 10 147.8 1/scap 14.4 147.2 2', 'trapUp@head .3 160 -8/thorax 4.2 150 -7.2/scap 11 148 -2.6/scap 17 147.6 -1', 'trapMid@thorax .2 151 -7.8/thorax 5 148 -8.8/scap 11 147.2 -7.2/scap 17.4 147.2 -3.4', 'trapMid@thorax .2 146 -9.4/thorax 5 145 -10.4/scap 10 145.6 -9.4/scap 15 146.2 -6.2', 'trapMid@thorax .2 141 -10.8/thorax 4 142 -11.4/scap 8 144 -10.6/scap 12 145.2 -8.6', 'trapLow@thorax .2 135 -11.6/thorax 3.4 138.4 -11.8/scap 6.6 142.4 -11.2/scap 9.6 144.2 -10', 'trapLow@thorax .2 128 -11.4/thorax 2.6 133.4 -12/scap 5.4 139.6 -11.5/scap 7.6 143 -10.5', 'trapLow@thorax .2 119.5 -10.2/thorax 1.6 128 -11.8/scap 4.2 136 -11.8/scap 6.4 142 -11'],
  ['cuff', { sheet: 0.6, h: 1.4, end: 0.35, split: [0.7], n: [0, 0, -1] }, 'scap 6.4 142.6 -10/scap 12 143 -8.6/hum 20.6 143.6 -3', 'scap 6.6 138.6 -10.6/scap 12.6 140.4 -9/hum 20.9 142 -3.6', 'scap 7.6 134.4 -10.8/scap 13 137.6 -8.8/hum 20.9 140.2 -4', 'scap 9.6 131 -10.6/scap 14 134.6 -8/hum 20.4 138 -4'],
  ['lats', { sheet: 0.9, h: 1.4, end: 0.35, n: [0.4, 0, -1] }, 'thorax .4 130 -10.8/scap 8 132 -10.8/scap 14 134 -7.2/hum 17.4 135 -1.2', 'thorax .3 125 -10.6/thorax 8.6 128 -10.6/scap 14.6 131.6 -6.6/hum 17.4 133.6 -.6', 'trunk .3 119 -10/thorax 9 123.4 -9.9/scap 15.4 129.4 -5.6/hum 17.4 132.2 -.2', 'trunk .3 112 -9.2/trunk 9 118 -9/thorax 15.3 126.6 -4.4/hum 17.4 131 .2', 'trunk 2.6 105 -9.4/trunk 10.4 113 -8/thorax 15.3 123.6 -3/hum 17.4 130 .5', 'trunk 8 103.4 -7.8/trunk 12.6 111 -5.2/thorax 15.1 120.6 -1.6/hum 17.2 129 .8'],
  ['obliques', { sheet: 1, h: 1.2, end: 0.5, n: [1, 0, 0.6] }, 'thorax 8.6 126.4 9.8/trunk 6 116 9.8/trunk 5 104 8.9/pelvis 3.6 95.6 7.9', 'thorax 12.2 124.4 7.6/trunk 9.6 114 8.8/trunk 8 104 8.6/pelvis 7 97.4 8', 'thorax 14 121.8 4/trunk 12 112.6 6.6/trunk 10.4 104 7.6/pelvis 9.8 99.4 7.2', 'thorax 14.5 119 .6/trunk 13.2 111.4 3/trunk 12.6 104.6 4.4/pelvis 12.2 101.4 4.8', 'thorax 14.1 117 -3/trunk 13.4 110.6 -.8/trunk 13.4 105.4 .8/pelvis 13.4 103 1.4', 'trunk 12.2 115 -6/trunk 13 110 -4.4/trunk 13.2 106 -3/pelvis 13.2 104 -2.6'],
  ['abs', { sheet: 0.4, h: 1.3, end: 0.5, bands: [0.2, 0.36, 0.53], n: [0, 0, 1] }, 'thorax .9 128 10.2/trunk .7 118 10.6/trunk .6 106 10/pelvis .5 90 7', 'thorax 3.4 127.6 10.2/trunk 3.4 118 10.8/trunk 3.2 106 10/pelvis 1.6 90.4 7', 'thorax 6.2 126 9.9/trunk 6.1 118 10.1/trunk 5.4 106 9.4/pelvis 2.6 91 6.7'],
  ['hipSide', { sheet: 1, h: 1.6, end: 0.4, n: [1, 0.2, 0] }, 'pelvis 8 104.6 -7.4/pelvis 12.4 98.6 -7/femur 15.6 89 -1.8', 'pelvis 12 105.2 -3.4/pelvis 14.8 98 -2.8/femur 16 88.4 -.4', 'pelvis 13.2 104.6 .8/pelvis 15.4 97 1.2/femur 16 87.6 .8', 'pelvis 12.6 102.4 4.4/pelvis 14.6 95 4.8/femur 15.8 86 2.2'],
  ['glutes', { sheet: 1.2, h: 2.5, end: 0.3, n: [0.2, 0, -1] }, 'pelvis 4.4 104.4 -8/pelvis 10 99.6 -9/femur 15 90 -5/femur 15.6 81 -.6', 'pelvis 2 101 -9.2/pelvis 8.6 95 -11.4/femur 14.6 87 -6.6/femur 15.2 78 -1.4', 'pelvis .9 96.6 -9.4/pelvis 7.2 90.6 -12.2/femur 13.4 83.4 -7.8/femur 14.4 74.6 -2.6', 'pelvis .7 91.6 -8.2/pelvis 5.4 86 -11/femur 10.8 79.6 -8/femur 13 72 -3.6'],
  // upper arm
  ['biceps', { w: 2.1, h: 2.1, n: [0.2, 0, 1], end: 0.12 }, 'scap 15.6 143 2/hum 16.8 131 3/hum 17 120.6 3.4/fore 17.5 106.5 1', 'scap 18.8 143 2/hum 19.2 130.4 2.8/hum 18.8 120.6 3.2/fore 17.8 106.5 1.2'],
  ['biceps', { w: 1.9, h: 1.9, n: [1, 0, 0.6], end: 0.2 }, 'hum 20.4 128 .4/hum 20.2 118 1/fore 18.4 107 1', 'hum 16 126 1/hum 15.9 117 1.2/fore 17.4 107 .8'],
  ['triceps', { w: 2.2, h: 2.1, n: [0, 0, -1], end: 0.15 }, 'scap 15 138 -4.4/hum 16.2 128 -4/hum 17 119 -3.6/fore 18 111.6 -3', 'hum 20 137 -3/hum 20.4 127 -3.6/hum 19.4 118 -3.6/fore 18.2 111.6 -3', 'hum 15.8 128 -1.6/hum 15.8 120 -2.2/fore 17 112 -2.6'],
  // forearm
  ['forearm', { w: 1.8, h: 1.7, n: [1, 0, 0.5], end: 0.12 }, 'hum 20 121 .2/hum 20.7 114 .8/fore 20.2 105 1.6/wrist 18.8 87 1.6', 'hum 20.4 117 -.4/fore 21 107.5 .3/fore 20.2 100 1/wrist 19.2 86 1.2'],
  ['extensors', { w: 1.7, h: 1.5, n: [1, 0, -0.6], end: 0.12 }, 'hum 20.6 113.5 -1/fore 21 104.5 -1/wrist 19.8 94 -.6/hand 19.2 82 .8', 'hum 20.2 112.5 -2/fore 20.4 103.5 -2.7/wrist 19.6 94 -1.8/hand 19.2 82 -.6', 'hum 18.8 111 -3/fore 19 102 -3.7/wrist 18.6 93 -2.8/hand 18.8 82.6 -2.4'],
  ['flexors', { w: 1.7, h: 1.5, n: [-1, 0, 0.3], end: 0.12 }, 'hum 15.6 113.6 0/fore 15.4 104.5 1.4/wrist 16.6 93 1.2/hand 17 82 1.2', 'hum 15.2 112.6 -1.2/fore 14.9 103.5 -.4/wrist 16.2 93 0/hand 16.8 82 0', 'hum 15.6 111.4 -2.4/fore 15.8 102.4 -2.6/wrist 16.8 93 -2/hand 17.2 83 -2.4'],
  ['teres', { w: 1.9, h: 1.6, n: [0.4, -0.2, -1], end: 0.3 }, 'scap 9.6 129.6 -10/scap 14 132.6 -7.4/hum 18 132 -2'],
  ['serratus', { w: 1.5, h: 1, n: [1, 0, 0.5], end: 0.15 }, 'thorax 11 131.6 8.4/thorax 14.4 132.4 4.6/thorax 14.6 134 -4', 'thorax 11.4 128.6 8.6/thorax 14.6 129.4 4.2/thorax 15 131.6 -4', 'thorax 11.6 125.6 8.4/thorax 14.8 126.4 4/thorax 15.2 129 -4', 'thorax 12.2 122.6 7.4/thorax 14.9 123.6 3.2/thorax 15.2 126.4 -4', 'thorax 12.8 119.8 6/thorax 14.8 121 2.2/thorax 15 124 -4.4'],
  ['lowerBack', { w: 2, h: 1.4, n: [0, 0, -1], end: 0.2 }, 'pelvis 1.8 94 -9/trunk 2.2 106 -8.8/thorax 2.6 120 -10'],
  // neck and face
  ['neck', { w: 1.5, h: 1.3, n: [0.7, 0, 0.7], end: 0.3 }, 'head 6 164 -3/thorax 4.4 152 2/thorax 1 143.4 6.8', 'head 6 164 -4/thorax 5.2 151.4 .2/thorax 5 145 5'],
  ['neckBack', { w: 1.7, h: 1.5, n: [0.6, 0, -0.6], end: 0.5 }, 'head 4.6 164 -5.4/thorax 4.8 151 -4/thorax 7 145.6 -2.6', 'head 2.8 163.6 -6.4/thorax 3 152 -6/thorax 4 147 -6', 'head 4.4 162 -2.4/thorax 4.6 150.6 -1.6/thorax 7 145.4 1'],
  ['neck', { w: 1.2, h: 0.9, n: [0.2, 0, 1], end: 0.5 }, 'head 1.2 157.4 3/thorax 1.1 150.6 3.2/thorax .8 143.8 6', 'head 3 157.4 2/thorax 2.6 151 2.4/thorax 2 144.4 5'],
  ['jaw', { w: 1.7, h: 0.9, n: [1, 0, 0], end: 0.4 }, 'head 6 163.6 3.6/head 5.8 160 2/head 5.2 156.6 1.6'],
  ['jaw', { w: 3.4, h: 0.9, n: [1, 0.15, 0], end: 0.35 }, 'head 6.3 172.6 -2.6/head 6.6 168.6 -.2/head 6.3 164.6 2.6'],
  // thigh
  ['hipFront', { w: 2.4, h: 1.8, n: [0, 0, 1], end: 0.4 }, 'trunk 4.6 105 7/pelvis 7.8 95 7/femur 7.6 82 3.4'],
  ['sole', { w: 2.7, h: 1.1, n: [0, -1, 0], end: 0.5 }, 'foot 9 1.4 -5.4/foot 9 1.8 3/foot 9.4 1 11.6'],
  ['hipSide', { w: 1.9, h: 1.3, n: [1, 0, 0.4], end: 0.2 }, 'pelvis 12.6 101.6 5.4/femur 15.4 88 4/femur 15.9 74 1/femur 13.8 55 .4/tibia 12.6 46 1.4'],
  ['quads', { w: 3.3, h: 2.5, n: [0.1, 0, 1], end: 0.12 }, 'pelvis 11 99 6/femur 11.3 83 7.4/femur 10.4 68 7.2/femur 9.2 52 5'],
  ['quads', { w: 3.6, h: 3, n: [1, 0, 0.6], end: 0.15 }, 'femur 14 90 2/femur 14.3 74 3.2/femur 13 60 3.8/femur 10.2 50.6 4.4'],
  ['quads', { w: 3.2, h: 2.8, n: [-1, 0, 0.7], end: 0.15 }, 'femur 9 86 5/femur 6.4 68 4.6/femur 5.8 58 4/femur 8 49.6 4.4'],
  ['thighIn', { w: 1.5, h: 1.1, n: [-0.4, 0, 1], end: 0.4 }, 'pelvis 12 101 6.6/femur 8.4 86 8.2/femur 4.2 71 5.4/femur 3.8 56 -.6/tibia 6.4 44 2.8'],
  ['thighIn', { w: 3.2, h: 2.8, n: [-0.7, 0, 0.7], end: 0.3 }, 'pelvis 1.8 91 4.8/femur 5 81 4.6/femur 7.4 68 2.6', 'pelvis 2 89 1.4/femur 4 77 1.4/femur 6.2 60 .4', 'pelvis 3 87 -2.6/femur 4.6 75 -3/femur 6.4 60 -1.6'],
  ['thighIn', { w: 1.6, h: 1.3, n: [-1, 0, 0], end: 0.25 }, 'pelvis 1.6 89 2/femur 2.8 73 -.4/femur 3.9 56 -2.2/tibia 6.4 44 1'],
  ['hamstrings', { w: 3, h: 2.6, n: [0.3, 0, -1], end: 0.12 }, 'pelvis 7.4 88 -5.4/femur 11.4 73 -6/femur 12.6 59 -4.6/tibia 12.8 45 -1.4', 'pelvis 5.6 88 -5.6/femur 7.8 73 -6.8/femur 6.6 59 -5.2/tibia 6.2 44 -.4'],
  ['hamstrings', { w: 2.2, h: 2, n: [-0.4, 0, -1], end: 0.15 }, 'pelvis 4.6 88 -5/femur 5 72 -5.4/femur 4.6 57 -4.4/tibia 6 45 -.6'],
  // lower leg
  ['calves', { w: 3, h: 2.5, n: [0.2, 0, -1], end: 0.12 }, 'femur 11.4 54 -3.4/tibia 11.4 40 -5/tibia 10.6 29 -4.8/foot 9.2 7 -5.8', 'femur 6.6 54 -3.4/tibia 6.7 38.6 -5.2/tibia 7.4 27 -4.8/foot 8.8 7 -5.8'],
  ['calves', { w: 2, h: 1.8, n: [1, 0, -0.4], end: 0.2 }, 'tibia 12.6 44 -2/tibia 12.8 30 -2.4/tibia 11 16 -3.6/foot 9.4 5 -5.8', 'tibia 5.8 42 -1/tibia 5.6 29 -2.2/tibia 7.2 15 -3.6/foot 8.6 5 -5.8'],
  ['shin', { w: 1.9, h: 1.7, n: [0.5, 0, 1], end: 0.18 }, 'tibia 11 46.4 2/tibia 11 34 2.4/tibia 9 17 1.6/foot 7 5 6'],
  ['shin', { w: 1.6, h: 1.6, n: [1, 0, 0.3], end: 0.18 }, 'tibia 12.6 45 1/tibia 12.6 32 1.2/tibia 10.8 15 1/foot 10.6 4.6 7'],
  // bones that show
  ['bone', { w: 1.3, h: 1.2, n: [1, 0, 0], end: 0.8 }, 'tibia 12.4 13 -1/tibia 12.4 7 -1.2'],
  ['bone', { w: 1.6, h: 1.5, n: [-0.4, 0, 1], end: 1 }, 'tibia 8 47.6 2.2/tibia 7.6 28 1.8/foot 7.6 8 .4'],
  ['bone', { w: 0.8, h: 0.8, n: [0, 0, 1], end: 1 }, 'scap 1.4 143.8 7/scap 8 146.4 5.4/scap 14 147.4 2.6/scap 18.4 147.4 -1.6'],
  ['bone', { w: 2.3, h: 1.4, n: [0, 0, 1], end: 0.6 }, 'femur 9 53.6 5.2/femur 9 50 5.8/tibia 9 46.6 5'],
  ['bone', { w: 1, h: 0.7, n: [0, 0, 1], end: 0.7 }, 'tibia 9 48 5/tibia 9 41 3.2'],
  ['bone', { w: 1.4, h: 1.3, n: [0, 0, -1], end: 0.7 }, 'fore 17.8 112.6 -2.8/fore 17.6 108 -3'],
  ['foot', { w: 3, h: 2.6, n: [0, 1, 0], end: 0.6 }, 'foot 9 3.2 -6.6/foot 9 5.6 -1/foot 9 4.6 5/foot 9.4 2 12'],
  ['foot', { w: 1.1, h: 0.9, n: [0, 1, 0], end: 0.5 }, 'foot 7.2 4.4 3/foot 6.7 2 13/foot 6.8 1.1 18.4', 'foot 8.6 4.8 3/foot 8.6 2 13/foot 8.8 .9 17.8', 'foot 9.8 4.6 3/foot 10.1 1.8 12/foot 10.4 .8 16.6', 'foot 10.6 4 2/foot 11.4 1.6 11/foot 11.8 .7 15', 'foot 11.2 3.2 0/foot 12.6 1.3 9.6/foot 13 .7 13.4'],
  // the outer shin muscles (peroneals): their tendons run behind the outer ankle bone, and they stop the ankle from rolling
  ['outer', { w: 1.9, h: 1.7, n: [1, 0, -0.1], end: 0.16 }, 'tibia 13 46 -1/tibia 13.2 32 -1.2/tibia 12.2 12 -3/foot 12.4 4 -.6/foot 12.6 2.4 6'],
].flatMap(([group, o, ...s], i) => [1, -1].map((side) => ({ group, side, ...o, n: [o.n[0] * side, o.n[1], o.n[2]], id: 1 + i * 2 + (side < 0 ? 1 : 0), parts: s.map((t) => t.includes('@') ? t.split('@')[0] : group), strands: s.map((t) => p(t.split('@').pop()).map(([b, x, y, z]) => [b, x * side, y, z])) })));
// the trunk under the muscles: height, half width, half depth, middle, 1 = smooth underside without lines
const TRUNK = [[90.7, 0, 0, -1, 1], [90.7, 3, 2, -1, 1], [91, 6, 4, -1, 1], [91.8, 9, 5.8, -1, 1], [93.2, 11.4, 7.2, -1.1, 1], [95, 13, 8.2, -1.2, 1], [95, 13, 8.2, -1.2], [100, 12.4, 7.8, -.6], [105, 11.6, 7.8, 0], [111, 11.6, 8.2, .6], [117, 12.8, 9, .4], [123, 13.6, 9.6, 0], [129, 13.6, 9.8, -.6], [135, 12.6, 9.4, -1.2], [140, 10.6, 8, -1.8], [144, 7.6, 5.8, -1.6], [148, 4, 4, -2], [152, 3.4, 3.6, -2.4], [158, 3.4, 3.6, -1.6]];

// ---- the skull, carved out of simple shapes ----
export const SKULL = (() => {
  const ell = (q, c, r) => { const a = [(q[0] - c[0]) / r[0], (q[1] - c[1]) / r[1], (q[2] - c[2]) / r[2]], k = Math.hypot(...a); return (k - 1) * Math.min(...r); };
  const cap = (q, a, b, r) => { const d = V.sub(b, a), t = Math.max(0, Math.min(1, V.dot(V.sub(q, a), d) / V.dot(d, d))); return V.len(V.sub(q, V.add(a, d, t))) - r; };
  const soft = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; }, cut = (a, b, k) => -soft(-a, b, k);
  const f = (x, y, z) => { const q = [Math.abs(x), y, z];
    let d = ell(q, [0, 3.4, -1.6], [7.2, 7.6, 9.2]); d = soft(d, ell(q, [0, 0.6, 4.4], [5.6, 4.4, 4]), 2); d = soft(d, ell(q, [0, -4.6, 4.4], [4, 4.6, 4.4]), 1.6);
    d = soft(d, ell(q, [4.6, -2.6, 5.4], [1.7, 1.3, 2]), 1); d = soft(d, cap(q, [5.4, -2.6, 5], [6.8, -2.4, -1], 0.6), 0.5); d = soft(d, ell(q, [3, 1.8, 7.3], [2.6, 0.8, 1]), 0.8);
    d = cut(d, ell(q, [2.9, -0.5, 8.6], [2.1, 1.9, 4]), 0.3); d = cut(d, ell(q, [0, -3.6, 9.2], [1.2, 1.8, 2.6]), 0.3);
    d = cut(d, ell(q, [0, -7.7, 7], [6, 0.35, 5]), 0.2);
    let j = soft(cap(q, [5.7, -3, -0.2], [5, -8.2, 1], 1.1), cap(q, [5, -8.2, 1], [1.4, -10, 7.2], 1.3), 1); j = soft(j, ell(q, [0, -9.1, 6.8], [2.8, 2, 1.8]), 1); return Math.min(d, j); };
  const s = 0.5, lo = [-8.5, -13.5, -12], n = [35, 52, 46], val = new Float32Array(n[0] * n[1] * n[2]), at = (i, j, k) => i + n[0] * (j + n[1] * k), id = new Int32Array(val.length).fill(-1), pos = [], tri = [];
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) val[at(i, j, k)] = f(lo[0] + i * s, lo[1] + j * s, lo[2] + k * s);
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) { let c = [0, 0, 0], m = 0;
    for (const [a, b] of [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]) { const A = [a & 1, a >> 1 & 1, a >> 2], B = [b & 1, b >> 1 & 1, b >> 2], u = val[at(i + A[0], j + A[1], k + A[2])], v = val[at(i + B[0], j + B[1], k + B[2])]; if (u < 0 === v < 0) continue; const t = u / (u - v); for (let e = 0; e < 3; e++) c[e] += A[e] + (B[e] - A[e]) * t; m++; }
    if (m) { id[at(i, j, k)] = pos.length; pos.push([lo[0] + (i + c[0] / m) * s, lo[1] + (j + c[1] / m) * s, lo[2] + (k + c[2] / m) * s]); } }
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) { const u = val[at(i, j, k)] < 0;
    for (const [d, a, b] of [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]]]) if (u !== val[at(i + d[0], j + d[1], k + d[2])] < 0) { const q = (x, y) => id[at(i - a[0] * x - b[0] * y, j - a[1] * x - b[1] * y, k - a[2] * x - b[2] * y)], [A, B, C, D] = [q(0, 0), q(1, 0), q(1, 1), q(0, 1)]; tri.push(A, B, C, A, C, D); } }
  const e = 0.05; return { pos, tri, nor: pos.map(([x, y, z]) => V.unit([f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)])) };
})();

// ---- bones into place ---------------------------------------------------------------------
// pose: { pelvis: [x,y,z], hips: [pitch,yaw,roll], chest: [...], head: [...], arms: [left,right], feet: [left,right] }
//   arm: { u, f } directions of upper arm and forearm, or { hand, pole }; both may have thumb, wrist (hand direction), front, girdle: [x,y,z] shift of the shoulder blade
//   hand: curl 0 (flat) to 1 (fist), or fingers: [index, middle, ring, little] with one curl each; spread 0 to 1; thumbIn 0 to 1 lays the thumb across the palm
//   foot: { at, pole, dir, up }
export function stand(pose) {
  const B = {}, put = (name, side, R, o) => { const a = AT[name]; B[name + side] = { R, o, a: [a[0] * (side || 1), a[1], a[2]] }; if (side) B[name + (side > 0 ? 'L' : 'R')] = B[name + side]; }, go = (b, q) => V.add(b.o, M.mul(b.R, V.sub(q, b.a)));
  const Rp = turn(...(pose.hips ?? [])), Rt = turn(...(pose.chest ?? pose.hips ?? [])), Rh = turn(...(pose.head ?? pose.chest ?? pose.hips ?? []));
  const build = (root) => {
    put('pelvis', '', Rp, root); put('thorax', '', Rt, go(B.pelvis, AT.thorax)); put('head', '', Rh, go(B.thorax, AT.head));
    for (const [i, side] of [[0, 1], [1, -1]]) {
      let a = pose.arms[i]; if (typeof a === 'function') a = a(B, go);
      const elev = (u) => { const l = [V.dot(u, Rt[0]) * side, V.dot(u, Rt[1])]; return Math.max(0, (Math.acos(Math.max(-1, Math.min(1, -l[1]))) * 180 / Math.PI - 35) / 3); };
      const g = a.girdle ?? [0, 0, 0], blade = (e) => { const out = Math.abs(V.dot(a.u ?? a.pole, Rt[0])); put('scap', side, M.by(Rt, turn(-e * (1 - out) * 0.6, 0, e * side * (0.35 + 0.65 * out))), V.add(go(B.thorax, [9 * side, 141, -5]), M.mul(Rt, [g[0] * side, g[1], g[2]]))); return go(B['scap' + side], [18 * side, 141, -1]); };
      let u, f, s;
      if (a.hand) { s = blade(0); const w = V.sub(a.hand, s), d = Math.min(V.len(w), 55.9), k = (900 - 676 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, 900 - k * k)), x = V.unit(w), pl = V.unit(V.add(a.pole, x, -V.dot(a.pole, x))); const e = V.add(V.add(s, x, k), pl, h); u = V.unit(V.sub(e, s)); f = V.unit(V.sub(V.add(s, x, d), e)); }
      else { u = V.unit(a.u); f = V.unit(a.f); s = blade(elev(u)); }
      let z = V.add(f, u, -V.dot(f, u)); if (V.len(z) < 0.2 || a.front) { const w = a.front ?? M.mul(Rt, V.dot(u, Rt[2]) > 0.6 ? [0, 1, 0] : [0, 0, 1]); z = V.add(w, u, -V.dot(w, u)); }
      const H = frame(V.add([0, 0, 0], u, -1), z); put('hum', side, H, s); const e = V.add(s, u, 30), F = frame([-f[0], -f[1], -f[2]], V.cross(H[0], [-f[0], -f[1], -f[2]])); put('fore', side, F, e);
      const thumb = a.thumb ? V.add(a.thumb, f, -V.dot(a.thumb, f)) : F[2]; put('wrist', side, frame([-f[0], -f[1], -f[2]], thumb), e);
      const d = V.unit(a.wrist ?? f); put('hand', side, frame([-d[0], -d[1], -d[2]], a.thumb ?? thumb), V.add(e, f, 26)); B['curl' + side] = a.curl ?? 0.25; B['fingers' + side] = a.fingers ?? [1, 1, 1, 1].map(() => a.curl ?? 0.25); B['spread' + side] = a.spread ?? 0; B['thumb' + side] = a.thumbIn ?? 0;
    }
  };
  let root = pose.pelvis ?? [0, 91, 0]; build(root);
  if (pose.pin) { const [name, q, at, axes = [1, 1, 1]] = pose.pin, now = go(B[name], q); root = root.map((v, i) => axes[i] ? v + at[i] - now[i] : v); build(root); }
  for (const [i, side] of [[0, 1], [1, -1]]) {
    const t = pose.feet?.[i] ?? {}, hip = go(B.pelvis, [9 * side, 91, 0]), at = t.at ?? [9 * side, 8, -1], pole = t.pole ?? [0.12 * side, 0, 1];
    if (t.th) { const th = V.unit(t.th), sh = V.unit(t.sh ?? t.th), kn = V.add(hip, th, 42), bend = V.add(th, sh, -V.dot(th, sh)); leg(side, hip, kn, V.add(kn, sh, 41), t.front ?? (V.len(bend) > 0.15 ? bend : M.mul(Rp, [0, V.dot(th, Rp[2]), -V.dot(th, Rp[1])])), t); continue; }
    const w = V.sub(at, hip), d = Math.min(V.len(w), 82.9), k = (42 * 42 - 41 * 41 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, 42 * 42 - k * k)), x = V.unit(w), pl = V.unit(V.add(pole, x, -V.dot(pole, x))), knee = V.add(V.add(hip, x, k), pl, h), an = V.add(hip, x, d);
    leg(side, hip, knee, an, pl, t);
  }
  function leg(side, hip, knee, an, pl, t) {
    const Ft = frame(V.sub(hip, knee), pl), y = V.unit(V.sub(knee, an)); put('femur', side, Ft, hip); put('tibia', side, frame(y, V.cross(Ft[0], y)), knee);
    const shin = V.unit(V.sub(knee, an)), fd = V.unit(t.dir ?? (t.th ? V.cross(V.unit(V.cross(shin, pl)), shin) : [0.12 * side, 0, 1])), X = V.unit(V.cross(t.up ?? (t.th ? shin : [0, 1, 0]), fd)); put('foot', side, [X, V.cross(fd, X), fd], an);
  }
  B.go = (bone, q) => { const s = q[0] < 0 ? -1 : 1;
    if (bone === 'trunk') { const t = Math.max(0, Math.min(1, (q[1] - 99) / 22)), e = t * t * (3 - 2 * t); return V.mix(go(B.pelvis, q), go(B.thorax, q), e); }
    if (bone === 'sh') return V.mix(go(B['scap' + s], q), go(B['hum' + s], q), 0.5);
    return go(B[bone] ?? B[bone + s], q); };
  B.dir = (bone, v, s) => { const b = bone === 'trunk' ? (B.pelvis) : bone === 'sh' ? B['scap' + s] : B[bone] ?? B[bone + s]; return M.mul(b.R, v); };
  return B;
}

const ALSO = { extensors: 'forearm', flexors: 'forearm', neckBack: 'neck' }; // the smaller groups join in when only the large one is named
export function skin(mesh, B, heat, props = []) {
  mesh.start(); const middle = {};
  { const at = mesh.n; for (const [y, w, d, z, under] of TRUNK) { const bone = y > 150 ? 'head' : 'trunk'; for (let j = 0; j <= 28; j++) { const a = j / 28 * 2 * Math.PI, q = [w * Math.sin(a), y, z + d * Math.cos(a)]; mesh.corner(B.go(bone === 'head' ? 'thorax' : 'trunk', q), B.dir(y > 108 ? 'thorax' : 'pelvis', under ? V.unit([Math.sin(a) * w / 13, (y - 95) / 4.4 - 0.05, Math.cos(a) * w / 13]) : V.unit([Math.sin(a) / w, 0, Math.cos(a) / d]), 1), 200, 0, 0.12, under ? 0 : (y + Math.cos(a) * 3) * 0.55); } } mesh.grid(at, TRUNK.length, 29); }
  for (const m of MUSCLES) { const h = heat[m.group + (m.side > 0 ? 'L' : 'R')] ?? heat[m.group] ?? heat[ALSO[m.group] + (m.side > 0 ? 'L' : 'R')] ?? heat[ALSO[m.group]] ?? 0.13 + 0.05 * (((m.id - 1) >> 1) * 7 % 5);
    if (m.sheet) { const P = m.strands.map((s) => s.map(([b, ...q]) => B.go(b, q))), side = m.side > 0 ? 'L' : 'R', rest = 0.13 + 0.05 * (((m.id - 1) >> 1) * 7 % 5), heats = m.parts.map((g) => heat[g + side] ?? heat[g] ?? rest); m.face = B.dir(m.strands[0][0][0], m.n, m.side);
      const top = sheet(mesh, P, m, heats); for (const g of new Set(m.parts)) { const own = m.parts.map((x, k) => x === g ? k : -1).filter((k) => k >= 0), c = (own[0] + own[own.length - 1]) / 2 + 1; middle[g + side] = [top[9][Math.round(c / (P.length + 1) * 25)]]; } continue; }
    m.strands.forEach((s, k) => { const P = s.map(([b, ...q]) => B.go(b, q)), N = s.map(([b]) => B.dir(b, m.n, m.side)), before = mesh.n; tube(mesh, P, N, m.w, m.h, m.end ?? 0.45, m.id, k + 1, h, m.group === 'bone' ? 0 : 1.3, LONG, true, m.taper);
      const key = m.group + (m.side > 0 ? 'L' : 'R'), c = spline(P, 0.5); (middle[key] ??= []).push(V.add(c, V.unit(N[Math.floor(N.length / 2)]), m.h)); void before; }); }
  for (const side of [1, -1]) { // hands
    const curl = B['curl' + side], q = (x, y, z) => B.go('hand', [x * side, y, z]), nn = B.dir('hand', [side, 0, 0], side), id = side > 0 ? 201 : 202, F = B['fingers' + side], wide = B['spread' + side], ti = B['thumb' + side], warm = heat['hand' + (side > 0 ? 'L' : 'R')] ?? heat.hand ?? 0.12; middle['hand' + (side > 0 ? 'L' : 'R')] = [q(19, 81, 0)];
    tube(mesh, [q(18, 86, -1), q(18, 81, -1), q(18, 75.5, -1)], [nn, nn, nn], 3.6, 1.3, 0.75, id, 1, warm, 1.2, 8);
    [[2, 8], [0, 9], [-1.9, 8.4], [-3.7, 6.6]].forEach(([z, l], k) => { const pts = [[0, 77]], g = F[k], a = [g * 0.9, g * 2.2, g * 3], fan = wide * [0.34, 0.1, -0.14, -0.4][k]; for (const [i, part] of [0.45, 0.3, 0.25].entries()) { const [x, y] = pts[i]; pts.push([x - Math.sin(a[i]) * l * part, y - Math.cos(a[i]) * l * part]); } tube(mesh, pts.map(([x, y]) => q(18 + x, y, z + (77 - y) * fan)), pts.map(() => nn), 0.85, 0.8, 0.85, id, 2 + k, warm, 0, 9); });
    [2, 0, -1.9, -3.4].forEach((z, k) => tube(mesh, [q(19, 86, z * 0.4), q(19.2, 81, z * 0.8), q(18.8, 76, z)], [nn, nn, nn], 0.45, 0.35, 0.8, id, 8 + k, warm, 0, 8));
    tube(mesh, [q(17.6, 84.5, 1.6), q(16.6 - ti, 80, 4 + wide * 1.6 - ti * 1.4), q(16 - ti * 1.2, 76 + wide * 1.4, 4.8 - curl + wide * 3 - ti * 5)], [nn, nn, nn], 1.1, 1, 0.75, id, 7, warm, 0, 8);
  }
  { const at = mesh.n; SKULL.pos.forEach((q, i) => mesh.corner(B.go('head', [q[0], q[1] + 166, q[2]]), M.mul(B.head.R, SKULL.nor[i]), 203, 0, 0.1, q[1] < -5.6 && q[1] > -9.4 && q[2] > 5 ? q[0] * 0.8 + 0.3 : 0)); if (mesh.first) for (const t of SKULL.tri) mesh.new.push(at + t); }
  props.forEach((o, i) => { const id = 210 + i;
    if (o.rope) { const [a, b] = o.rope, n = Math.abs(b[1] - a[1]) > 0.9 * V.len(V.sub(b, a)) ? [1, 0, 0] : [0, 1, 0]; tube(mesh, o.rope, o.rope.map(() => n), o.r ?? 0.5, o.r ?? 0.5, 1, id, 0, -1, 0, 8); }
    if (o.box) { const [a, b] = o.box; for (const [ax, u, v] of [[0, 1, 2], [1, 2, 0], [2, 0, 1]]) for (const s of [0, 1]) { const at = mesh.n; for (const i2 of [0, 1]) for (const j2 of [0, 1]) { const q = [0, 0, 0], n = [0, 0, 0]; q[ax] = (s ? b : a)[ax]; q[u] = (i2 ? b : a)[u]; q[v] = (j2 ? b : a)[v]; n[ax] = s ? 1 : -1; mesh.corner(q, n, id, ax * 2 + s, -1, 0); } mesh.grid(at, 2, 2); } } });
  mesh.end(); const mid = {}; for (const [k, l] of Object.entries(middle)) mid[k] = l[l.length > 2 ? Math.floor(l.length / 2) : 0]; return mid;
}
