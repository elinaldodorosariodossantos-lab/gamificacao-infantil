import { BufferGeometry, Float32BufferAttribute, Group, LineBasicMaterial, LineSegments } from 'three';
import { rod, surface } from './primitives.js';

export function createGoal(): Group {
  const goal = new Group();goal.name = 'goal';goal.position.z = -27;
  const post = surface('#fffef3', .4);
  for (const x of [-6, 6]) {
    rod(goal, [x, .1, 0], [x, 5.7, 0], .14, post).castShadow = true;
    rod(goal, [x, .1, -3], [x, 5.4, -3], .07, post);
    rod(goal, [x, 5.7, 0], [x, 5.4, -3], .08, post);
    rod(goal, [x, .1, 0], [x, .1, -3], .07, post);
  }
  rod(goal, [-6, 5.7, 0], [6, 5.7, 0], .14, post).castShadow = true;
  rod(goal, [-6, 5.4, -3], [6, 5.4, -3], .06, post);
  const lines: number[] = [];
  const segment = (...points: number[]) => lines.push(...points);
  for (let x = -6; x <= 6; x += .4) {
    segment(x, .1, -3, x, 5.4, -3);segment(x, 5.7, 0, x, 5.4, -3);
  }
  for (let y = .1; y <= 5.4; y += .4) {
    segment(-6, y, -3, 6, y, -3);
    for (const x of [-6, 6]) segment(x, y, 0, x, y * .94, -3);
  }
  for (let z = -.4; z >= -3; z -= .4) {
    segment(-6, 5.7 + z * .1, z, 6, 5.7 + z * .1, z);
    for (const x of [-6, 6]) segment(x, .1, z, x, 5.7 + z * .1, z);
  }
  const geometry = new BufferGeometry();geometry.setAttribute('position', new Float32BufferAttribute(lines, 3));
  const net = new LineSegments(geometry, new LineBasicMaterial({ color: '#d7ede8', transparent: true, opacity: .63 }));
  net.name = 'goal-net';goal.add(net);
  return goal;
}
