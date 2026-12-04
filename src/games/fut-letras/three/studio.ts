import { PMREMGenerator, type Scene, type WebGLRenderer } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Reflexos de estúdio gerados localmente: sem HDR externo ou imagem de cenário.
export function installStudio(renderer:WebGLRenderer,scene:Scene):()=>void {
  const room=new RoomEnvironment(),generator=new PMREMGenerator(renderer);
  let environment;
  try {environment=generator.fromScene(room,.05);}finally{room.dispose();generator.dispose();}
  scene.environment=environment.texture;scene.environmentIntensity=.35;
  return ()=>{scene.environment=null;environment.dispose();};
}
