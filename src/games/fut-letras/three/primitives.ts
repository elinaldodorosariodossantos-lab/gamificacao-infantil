import { BoxGeometry, BufferGeometry, CylinderGeometry, Group, Mesh, MeshStandardMaterial, Quaternion, SphereGeometry, Vector3, type ColorRepresentation, type Material } from 'three';

export type Vec3 = readonly [number, number, number];
export function surface(color: ColorRepresentation, roughness = .78): MeshStandardMaterial {
  return new MeshStandardMaterial({ color, roughness, metalness: 0 });
}
export function mesh(parent: Group, geometry: BufferGeometry, material: Material, position: Vec3, name = ''): Mesh {
  const object = new Mesh(geometry, material);
  object.position.set(...position);
  object.name = name;
  parent.add(object);
  return object;
}
export function box(parent: Group, size: Vec3, position: Vec3, material: Material, name = ''): Mesh {
  return mesh(parent, new BoxGeometry(...size), material, position, name);
}
export function sphere(parent: Group, radius: number, position: Vec3, material: Material, name = ''): Mesh {
  return mesh(parent, new SphereGeometry(radius, 20, 12), material, position, name);
}
export function rod(parent: Group, from: Vec3, to: Vec3, radius: number, material: Material): Mesh {
  const a = new Vector3(...from), b = new Vector3(...to), direction = b.clone().sub(a);
  const object = mesh(parent, new CylinderGeometry(radius, radius, direction.length(), 10), material, a.clone().add(b).multiplyScalar(.5).toArray() as [number, number, number]);
  object.quaternion.copy(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction.normalize()));
  return object;
}
