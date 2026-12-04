import { PerspectiveCamera, Vector3 } from 'three';

export function frameCamera(camera: PerspectiveCamera, width: number, height: number, mode: 'home' | 'match' = 'home'): void {
  camera.aspect = width / height;
  if (mode === 'match') {
    camera.fov = Math.max(42, Math.atan(Math.tan(17 * Math.PI / 180) / camera.aspect) * 360 / Math.PI);
    camera.position.set(0, 7.2, -3);
    camera.lookAt(new Vector3(0, 2.8, -23));
    camera.updateProjectionMatrix();
    return;
  }
  const portrait = camera.aspect < 1.4;
  camera.fov = portrait ? Math.max(46, Math.atan(Math.tan(14 * Math.PI / 180) / camera.aspect) * 360 / Math.PI) : 40;
  camera.position.set(portrait ? 0 : 1.4, portrait ? 7.5 : 6.8, portrait ? 8.5 : 5);
  camera.lookAt(new Vector3(0, 4, -20));
  camera.updateProjectionMatrix();
}
