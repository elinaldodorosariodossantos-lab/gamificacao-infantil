import { CanvasTexture, Group, MeshStandardMaterial, RepeatWrapping, RingGeometry, SRGBColorSpace } from 'three';
import { box, mesh, surface } from './primitives.js';

function grassTexture(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Não foi possível preparar o gramado.');
  context.fillStyle = '#378a40';context.fillRect(0, 0, 256, 256);
  let seed = 14;
  const random = () => { seed = (seed * 16807) % 2147483647;return seed / 2147483647; };
  for (let i = 0; i < 12000; i++) {
    context.fillStyle = i % 2 ? '#266a4b55' : '#89b69a55';
    context.fillRect(random() * 256, random() * 256, .7, 2 + random() * 3);
  }
  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;texture.repeat.set(12, 18);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 2;
  return texture;
}
export function createField(): Group {
  const group = new Group();group.name = 'field';
  const texture = grassTexture();
  const grass = new MeshStandardMaterial({ map: texture, color: '#d3e5bb', roughness: 1 });
  const alternate = grass.clone();alternate.color.set('#afc995');
  box(group, [46, .45, 66], [0, -.3, 1], surface('#347854'));
  for (let i = 0; i < 12; i++) {
    const strip = box(group, [44, .08, 5], [0, -.04, -26.5 + i * 5], i % 2 ? alternate : grass);
    strip.receiveShadow = true;
  }
  const chalk = surface('#fffde8');
  const line = (x: number, z: number, w: number, d: number) => box(group, [w, .014, d], [x, .015, z], chalk);
  line(-20, 1, .11, 56);line(20, 1, .11, 56);line(0, -27, 40, .11);line(0, 29, 40, .11);
  // Gol na linha de fundo, área e pequena área voltadas ao cobrador.
  line(-11, -19, .11, 16);line(11, -19, .11, 16);line(0, -11, 22, .11);
  line(-6.7, -24.2, .11, 5.6);line(6.7, -24.2, .11, 5.6);line(0, -21.4, 13.4, .11);
  line(0, 10, 40, .11);
  const circle = mesh(group, new RingGeometry(5.94, 6.06, 80), chalk, [0, .024, 10]);circle.rotation.x = -Math.PI / 2;
  const arc = mesh(group, new RingGeometry(4, 4.11, 50, 1, .05, Math.PI - .1), chalk, [0, .025, -11.2]);arc.rotation.x = -Math.PI / 2;
  line(0, -16, .18, .18);
  return group;
}
