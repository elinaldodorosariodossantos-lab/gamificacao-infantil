import { CanvasTexture, CylinderGeometry, Group, MeshBasicMaterial, PlaneGeometry, Sphere, SRGBColorSpace, TorusGeometry } from 'three';
import type { VowelTargetConfig } from '../match-config.js';
import { mesh, surface } from './primitives.js';

export interface VowelTargetModel {
  readonly config: VowelTargetConfig;
  readonly root: Group;
  readonly collider: Sphere;
  feedback(state: 'idle' | 'correct' | 'wrong'): void;
}
export interface VowelTargetsModel {
  readonly root: Group;
  readonly targets: readonly VowelTargetModel[];
}
export function createVowelTargets(layout: readonly VowelTargetConfig[]): VowelTargetsModel {
  const root = new Group();root.name = 'vowel-targets';
  const targets = layout.map(config => {
    const target = new Group();target.name = `vowel-target-${config.vowel}`;target.position.set(...config.position);root.add(target);
    const material = surface(config.color, .4);
    const plate = mesh(target, new CylinderGeometry(config.radius, config.radius, .2, 32), material, [0, 0, 0], 'target-body');
    plate.rotation.x = Math.PI / 2;plate.castShadow = true;
    mesh(target, new TorusGeometry(config.radius - .03, .055, 8, 40), surface('#fff9d8', .3), [0, 0, .115], 'target-rim');
    const canvas = document.createElement('canvas');canvas.width = canvas.height = 256;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Não foi possível preparar as letras dos alvos.');
    context.textAlign = 'center';context.textBaseline = 'middle';context.font = '900 188px "Trebuchet MS", sans-serif';
    context.shadowColor = '#29274788';context.shadowOffsetY = 5;context.shadowBlur = 2;
    context.fillStyle = '#fffdf4';context.fillText(config.vowel, 128, 137);
    const texture = new CanvasTexture(canvas);texture.colorSpace = SRGBColorSpace;
    mesh(target, new PlaneGeometry(config.radius * 1.9, config.radius * 1.9), new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }), [0, 0, .13], 'target-letter');
    // Área de colisão explícita. O teste de impacto será ligado na etapa C.
    const collider = new Sphere(target.position.clone(), config.radius);
    return { config, root: target, collider, feedback(state: 'idle' | 'correct' | 'wrong') {
      material.emissive.set(state === 'correct' ? '#20a35c' : state === 'wrong' ? '#9e234e' : '#000000');
      material.emissiveIntensity = state === 'idle' ? 0 : .55;target.scale.setScalar(state === 'idle' ? 1 : 1.08);
    } };
  });
  return { root, targets };
}
