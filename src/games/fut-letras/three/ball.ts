import { BufferGeometry, Color, Float32BufferAttribute, Group, IcosahedronGeometry, Mesh, MeshStandardMaterial, SphereGeometry, Vector3 } from 'three';

// Icosaedro truncado: 12 pentágonos pretos e 20 hexágonos claros.
export function createBall(): Group {
  const root = new Group();root.name = 'ball';root.position.set(0, .83, -10);
  const ico = new IcosahedronGeometry(1, 0), attr = ico.getAttribute('position');
  const vertices: Vector3[] = [], faces: number[][] = [];
  for (let i = 0; i < attr.count; i += 3) {
    const face: number[] = [];
    for (let j = 0; j < 3; j++) {
      const v = new Vector3().fromBufferAttribute(attr, i + j);
      let id = vertices.findIndex(other => other.distanceToSquared(v) < 1e-8);
      if (id < 0) { id = vertices.length;vertices.push(v); }
      face.push(id);
    }
    faces.push(face);
  }
  ico.dispose();
  const positions: number[] = [], colors: number[] = [];
  const edgePoint = (a: number, b: number) => vertices[a].clone().multiplyScalar(2).add(vertices[b]).normalize().multiplyScalar(.82);
  function panel(points: Vector3[], dark: boolean): void {
    const center = points.reduce((sum, p) => sum.add(p), new Vector3()).normalize().multiplyScalar(.83);
    const tint = new Color(dark ? '#25313e' : '#fffdf2');
    // Costura fina entre os painéis, sem texturas externas.
    const inset = points.map(point => point.clone().lerp(center, .018));
    for (let i = 0; i < inset.length; i++) {
      const a = center, b = inset[i], c = inset[(i + 1) % inset.length];
      const order = b.clone().sub(a).cross(c.clone().sub(a)).dot(center) > 0 ? [a, b, c] : [a, c, b];
      for (const p of order) { positions.push(...p.toArray());colors.push(tint.r, tint.g, tint.b); }
    }
  }
  for (let a = 0; a < vertices.length; a++) {
    const neighbors = new Set<number>();
    for (const face of faces) if (face.includes(a)) face.forEach(b => { if (b !== a) neighbors.add(b); });
    const points = [...neighbors].map(b => edgePoint(a, b));
    const n = vertices[a].clone().normalize();
    const u = points[0].clone().sub(n.clone().multiplyScalar(points[0].dot(n))).normalize();
    const v = n.clone().cross(u);
    points.sort((p, q) => Math.atan2(p.dot(v), p.dot(u)) - Math.atan2(q.dot(v), q.dot(u)));
    panel(points, true);
  }
  for (const [a, b, c] of faces) panel([edgePoint(a, b), edgePoint(b, a), edgePoint(b, c), edgePoint(c, b), edgePoint(c, a), edgePoint(a, c)], false);
  const geometry = new BufferGeometry();geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  const normals:number[]=[];for(let i=0;i<positions.length;i+=3)normals.push(...new Vector3(positions[i],positions[i+1],positions[i+2]).normalize().toArray());
  geometry.setAttribute('normal',new Float32BufferAttribute(normals,3));
  const ball = new Mesh(geometry, new MeshStandardMaterial({ vertexColors: true, roughness: .63, metalness: 0 }));ball.castShadow = true;ball.name = 'soccer-ball';
  const lining = new Mesh(new SphereGeometry(.75, 24, 16), new MeshStandardMaterial({ color: '#25313e', roughness: .8 }));
  root.add(ball, lining);root.rotation.set(.15, .24, -.12);
  return root;
}
