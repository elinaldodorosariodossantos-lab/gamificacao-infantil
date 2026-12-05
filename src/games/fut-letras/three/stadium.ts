import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {stadiumAdvertisingMaterial} from './advertising-material.js';
import { BoxGeometry, CanvasTexture, Color, Group, InstancedMesh, Matrix4, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, SphereGeometry, SRGBColorSpace, Vector3 } from 'three';
import { box, mesh, rod, surface } from './primitives.js';
import { advertising } from '../advertising.js';

export interface StadiumModel { readonly root: Group; readonly flags: readonly Group[] }
export function createStadium(onAssetsReady:()=>void=()=>{},maxAnisotropy=4): StadiumModel {
  const root = new Group();root.name = 'stadium';
  const structure = surface('#516c8b'), pale = surface('#d6dfdf'), roof = surface('#594584'), edge = surface('#7860ae');
  const flags: Group[] = [];
  // Arquibancada principal e duas laterais, em degraus coerentes com o campo.
  box(root, [60, 1.3, 7], [0, .55, -35], structure);
  for (let row = 0; row < 5; row++) box(root, [57, .8 + row * .85, 1.45], [0, (.8 + row * .85) / 2 + 1, -32 - row * 1.5], row % 2 ? pale : structure);
  for (const sign of [-1, 1]) {
    box(root, [5.7, 1.1, 46], [sign * 25.5, .5, -8], structure);
    for (let row = 0; row < 3; row++) box(root, [1.4, 1 + row, 44], [sign * (23.3 + row * 1.5), (1 + row) / 2 + 1, -8], row % 2 ? pale : structure);
  }
  // Um único InstancedMesh para todos os assentos e encostos do estádio.
  const transforms: Matrix4[] = [], colors: Color[] = [];
  const palette = ['#b39bd7', '#f2c65d', '#6eb4bc', '#e9eee5'];
  function seat(x: number, y: number, z: number, rotation: number, tint: string): void {
    const matrix = new Matrix4().makeRotationY(rotation);
    matrix.scale(new Vector3(.73, .58, .13));matrix.setPosition(x, y + .3, z);
    transforms.push(matrix);colors.push(new Color(tint));
    const base = new Matrix4().makeRotationY(rotation);base.scale(new Vector3(.73, .12, .7));base.setPosition(x - Math.sin(rotation) * .3, y, z + Math.cos(rotation) * .3);
    transforms.push(base);colors.push(new Color(tint));
  }
  for (let row = 0; row < 5; row++) for (let col = 0; col < 48; col++) {
    if (col % 12 === 0) continue;
    seat(-27 + col * 1.15, 1.9 + row * .85, -32.25 - row * 1.5, 0, palette[(Math.floor(col / 6) + row) % 4]);
  }
  for (const sign of [-1, 1]) for (let row = 0; row < 3; row++) for (let col = 0; col < 34; col++) {
    if (col % 11 === 0) continue;
    seat(sign * (23.3 + row * 1.5), 2 + row, -28 + col * 1.2, sign * -Math.PI / 2, palette[(row + Math.floor(col / 5)) % 4]);
  }
  const seats = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshStandardMaterial({ roughness: .85 }), transforms.length);seats.name = 'instanced-seats';
  transforms.forEach((matrix, i) => { seats.setMatrixAt(i, matrix);seats.setColorAt(i, colors[i]); });
  seats.computeBoundingSphere();root.add(seats);
  const people = Math.floor(transforms.length / 4);
  const heads = new InstancedMesh(new SphereGeometry(.18, 6, 4), new MeshStandardMaterial({ roughness: .9 }), people);
  const bodies = new InstancedMesh(new SphereGeometry(.24, 6, 4), new MeshStandardMaterial({ roughness: .9 }), people);
  heads.name = 'instanced-crowd-heads';bodies.name = 'instanced-crowd-shirts';
  const skin = ['#dba77d', '#a96b47', '#f3cca0', '#885739'];
  for (let i = 0; i < people; i++) {
    const position = new Vector3().setFromMatrixPosition(transforms[i * 4]);
    position.y += .3;position.z += .14;
    bodies.setMatrixAt(i, new Matrix4().makeScale(.9, 1.5, .8).setPosition(position));
    bodies.setColorAt(i, new Color(palette[(i * 7) % palette.length]));
    position.y += .42;
    heads.setMatrixAt(i, new Matrix4().makeTranslation(position.x, position.y, position.z));heads.setColorAt(i, new Color(skin[i % skin.length]));
  }
  heads.computeBoundingSphere();bodies.computeBoundingSphere();root.add(heads, bodies);
  const cloudMaterial = surface('#ffffff', 1), cloudGeometry = new SphereGeometry(1, 24, 12);
  for (const [x, y, z, scale] of [[-30, 19, -60, 3], [27, 20, -65, 3.4], [-12, 24, -78, 2]]) {
    const cloud = new Group();cloud.position.set(x, y, z);cloud.scale.setScalar(.7);root.add(cloud);
    for (const [dx, dy, radius] of [[-1.5, 0, 1.2], [0, .7, 1.7], [1.8, .1, 1.3]]) {
      const puff = mesh(cloud, cloudGeometry, cloudMaterial, [dx * scale, dy * scale, 0]);puff.scale.set(radius * scale, radius * scale * .65, scale);
    }
  }
  // Cobertura, pilares e refletores fazem parte do estádio, sem assets remotos.
  box(root, [61, .35, 8], [0, 8.3, -36.6], roof);
  box(root, [61, .6, .35], [0, 8.1, -32.65], edge);
  for (const x of [-28, -14, 14, 28]) rod(root, [x, 0, -39], [x, 8.3, -39], .16, pale);
  for (const sign of [-1, 1]) {
    rod(root, [sign * 24, 0, -29], [sign * 24, 12.8, -29], .13, structure);
    box(root, [4.3, 1.6, .5], [sign * 24, 12.8, -29], structure);
    box(root, [3.8, 1.1, .08], [sign * 24, 12.8, -28.72], new MeshBasicMaterial({ color: '#ffefd1' }));
    const flag = new Group();flag.position.set(sign * 19.4, 5, -31);root.add(flag);
    rod(flag, [0, -5, 0], [0, 2, 0], .055, pale);
    const cloth = box(flag, [2, .9, .045], [1, 1.4, 0], surface(sign < 0 ? '#a68bd3' : '#f2c65d'));cloth.name = 'flag-cloth';flags.push(flag);
  }
  const adBacking=surface('#19344e',.35),adEdge=surface('#c0d8e9',.28);adBacking.metalness=.35;adEdge.metalness=.6;
  const adImages=advertising.images.map(url=>stadiumAdvertisingMaterial(url,onAssetsReady,maxAnisotropy)),adGeometry=new PlaneGeometry(4.32,1.26),frameGeometry=new RoundedBoxGeometry(4.48,1.42,.36,1,.055),backGeometry=new RoundedBoxGeometry(4.37,1.31,.10,1,.025);
  for(let i=0;i<12;i++){
    const x=-25.5+i*4.6;
    mesh(root,frameGeometry,adEdge,[x,.85,-30.5],'advertising-metal-frame');
    mesh(root,backGeometry,adBacking,[x,.85,-30.29],'advertising-raised-panel');
    const board=mesh(root,adGeometry,adImages[i%adImages.length],[x,.85,-30.23],'advertising-image');board.userData.logo=advertising.images[i%adImages.length];
  }
  const canvas = document.createElement('canvas');canvas.width = 1024;canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#594584';ctx.fillRect(0, 0, 1024, 128);
    ctx.fillStyle = '#fff7db';ctx.font = '900 68px Trebuchet MS';ctx.textAlign = 'center';ctx.fillText('FUT-LETRAS', 512, 88);
    const texture = new CanvasTexture(canvas);texture.colorSpace = SRGBColorSpace;
    mesh(root, new PlaneGeometry(11, 1.4), new MeshBasicMaterial({ map: texture }), [0, 7.3, -32.6], 'stadium-sign');
    const branding = new MeshBasicMaterial({ map: texture });
    for (const flag of flags) mesh(flag, new PlaneGeometry(1.8, .7), branding, [1, 1.4, .04], 'flag-brand');
  }
  return { root, flags };
}
