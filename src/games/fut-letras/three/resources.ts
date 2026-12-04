import { BufferGeometry, DirectionalLight, InstancedMesh, Material, Object3D, Texture } from 'three';

export interface ResourceCounts { geometries: number; materials: number; textures: number; instances: number }
export function disposeSceneResources(root: Object3D): ResourceCounts {
  const geometries = new Set<BufferGeometry>(), materials = new Set<Material>(), textures = new Set<Texture>();
  let instances = 0;
  root.traverse(object => {
    const renderable = object as Object3D & { geometry?: BufferGeometry; material?: Material | Material[] };
    if (renderable.geometry) geometries.add(renderable.geometry);
    if (renderable.material) for (const material of Array.isArray(renderable.material) ? renderable.material : [renderable.material]) {
      materials.add(material);
      for (const value of Object.values(material)) if (value instanceof Texture) textures.add(value);
    }
    if (object instanceof InstancedMesh) { object.dispose();instances++; }
    if (object instanceof DirectionalLight) object.shadow.dispose();
  });
  textures.forEach(texture => texture.dispose());materials.forEach(material => material.dispose());geometries.forEach(geometry => geometry.dispose());
  root.clear();
  return { geometries: geometries.size, materials: materials.size, textures: textures.size, instances };
}
