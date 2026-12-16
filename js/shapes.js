// Outlines of the three bodies, in pixels. x grows forward, y grows up, the ground is y = 0.
// roof: [center, height, half length] where a load sits. wing: [x, bottom, top] of the rear wing's struts.
export const SHAPES = {
  teardrop: {
    body: [[-96, 20], [-60, 36], [-25, 50], [8, 55], [36, 50], [60, 38], [74, 24], [75, 13], [-92, 13]],
    windows: [[[-30, 40], [-18, 48], [8, 50], [8, 40]], [[13, 40], [13, 50], [32, 46], [48, 38]]],
    wheel: 11, height: 55, tail: 96, wake: 22, driver: [20, 48], headlight: 24, taillight: [-93, 20],
    roof: [4, 54, 25], wing: [-70, 30, 58],
  },
  hatch: {
    body: [[-74, 13], [-76, 32], [-66, 41], [-52, 60], [4, 62], [34, 41], [66, 36], [75, 27], [76, 13]],
    windows: [[[-58, 42], [-47, 56], [-20, 57], [-20, 42]], [[-15, 42], [-15, 57], [3, 57], [25, 42]]],
    wheel: 12, height: 62, tail: 76, wake: 34, driver: [-4, 48], headlight: 24, taillight: [-75, 32],
    roof: [-23, 61, 27], wing: [-60, 46, 76],
  },
  suv: {
    body: [[-73, 16], [-73, 70], [18, 70], [27, 45], [72, 43], [76, 16]],
    windows: [[[-65, 47], [-65, 63], [-30, 63], [-30, 47]], [[-24, 47], [-24, 63], [13, 63], [19, 47]]],
    wheel: 15, height: 70, tail: 76, wake: 75, driver: [-4, 55], headlight: 38, taillight: [-75, 32],
    roof: [-27, 70, 34], wing: [-64, 68, 88],
  },
};

/** Trace an outline at scale k, flipping y for the canvas. */
export function trace(c, points, k, open = false) {
  c.beginPath();
  points.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x * k, -y * k));
  if (!open) c.closePath();
}
