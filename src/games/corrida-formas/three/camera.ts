import {PerspectiveCamera} from 'three';
export function frameShapesCamera(camera:PerspectiveCamera,width:number,height:number,followX=0,followY=0):void {
 camera.aspect=width/height;camera.fov=camera.aspect<.8?70:53;
 camera.position.set(followX,(camera.aspect<.8?5:4.5)+followY,11.5);camera.lookAt(followX*.55,1.5+followY,-22);camera.updateProjectionMatrix();
}
