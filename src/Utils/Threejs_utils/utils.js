import * as THREE from 'three';
import { getDoc, updateDoc } from "@firebase/firestore";

export const VIDEO_DEPTH = 300;

export function createGpuBufferPlane(gpuBuffer, camera, dimension) {
  const depth = VIDEO_DEPTH;
  const fov = camera.fov;

  let width = dimension.width / 2;
  let height = dimension.height / 2;
  const aspect = width / height;

  const viewportHeightAtDepth = 2 * depth * Math.tan(THREE.MathUtils.degToRad(0.5 * fov));
  const viewportWidthAtDepth = viewportHeightAtDepth * aspect;

  const texture = new THREE.CanvasTexture(gpuBuffer);
  texture.minFilter = THREE.LinearFilter;
  texture.encoding = THREE.sRGBEncoding;
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: texture }));
  plane.scale.set(viewportWidthAtDepth, viewportHeightAtDepth, 1);
  plane.position.set(0, 0, -depth);
  return plane;
}


export function getProjectionDegrees(line) {
  const lengthMiddle = line.z;
  const lengthActualX = Math.sqrt(line.x * line.x + line.z * line.z);
  const lengthActualY = Math.sqrt(line.y * line.y + line.z * line.z);
  const cosX = lengthMiddle / lengthActualX;
  const cosY = lengthMiddle / lengthActualY;
  const angRadialX = Math.acos(cosX);
  const angDegreesX = (angRadialX * 180) / Math.PI;
  const angRadialY = Math.acos(cosY);
  const angDegreesY = (angRadialY * 180) / Math.PI;

  const signX = line.x > 0 ? -1 : 1;
  const signY = line.y < 0 ? 1 : 1; // Controlla se questo +1 è corretto o se era un typo

  const xAngle = THREE.MathUtils.degToRad(((180 - angDegreesX) / 2) * signX);
  const yAngle = THREE.MathUtils.degToRad(((180 - angDegreesY) / 2) * signY);

  const xQuaternion = new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(0, 1, 0),
    xAngle
  );
  const yQuaternion = new THREE.Quaternion().setFromAxisAngle(
    new THREE.Vector3(1, 0, 0),
    yAngle
  );

  return xQuaternion.multiply(yQuaternion);
}

export function onCanvasDimsUpdate(dimension, renderer) {
  while (dimension.width < window.innerWidth || dimension.height < window.innerHeight) {
    dimension.width *= 1.01;
    dimension.height *= 1.01;
  }
  renderer.setSize(dimension.width, dimension.height);
}

export async function updateBandwidthConsumption(xhr, dataConsumption, consumption, call) {
  if ((xhr.loaded / xhr.total) * 100 === 100) {
    const fileSizeInBytes = xhr.total;
    const fileSizeInMegabytes = fileSizeInBytes / (1024 * 1024);
    consumption = consumption + fileSizeInMegabytes;
    
    if (dataConsumption !== null) {
      const dataCons = await getDoc(dataConsumption);
      const date = new Date();
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      let BandWidth = dataCons.data();
      
      if (BandWidth.bandwidth_webVto.length === 0 && call === 0) {
        call = 1;
        BandWidth.bandwidth_webVto.push({
          month: month,
          year: year,
          calls_number: 1,
          bandwidth_month: consumption,
        });
        await updateDoc(dataConsumption, BandWidth);
      } else {
        let updated = false;
        
        BandWidth.bandwidth_webVto.map(async (item) => {
          if (item.year === year && item.month === month && call === 0) {
            call = 1;
            item.bandwidth_month = item.bandwidth_month + consumption;
            consumption = 0;
            item.calls_number = item.calls_number + 1;
            updated = true;
            await updateDoc(dataConsumption, BandWidth);
          }
        });
        
        if (call === 0) {
          call = 1;
          BandWidth.bandwidth_webVto.push({
            month: month,
            year: year,
            calls_number: 1,
            bandwidth_month: consumption,
          });
          await updateDoc(dataConsumption, BandWidth);
        }
      }
    }
  }
  
  return { consumption, call };
}


