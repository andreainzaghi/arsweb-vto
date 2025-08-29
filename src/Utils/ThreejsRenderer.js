import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { isMobile } from "react-device-detect";
import OneEuroFilter from "../component/OneEuroFilter";
import HDRManager from "./PageVto_utils/HDRManager.js";
import {
  createGpuBufferPlane,
  onCanvasDimsUpdate,
  getProjectionDegrees,
  updateBandwidthConsumption,
} from "./Threejs_utils/utils";


import { makeDepthMat, applyDepthMaterials, disposeModel } from "./PageVto_utils/shadowShader.js";

import {
  setPermisionPolicy as setPermisionPolicyExternal,
} from './PageVto_utils/utils.js'

export default class EffectRenderer {
  constructor(canvasElement, size) {
    this.onAnimationFinishCallback = null;
    this.videoCameraDistance = 300;
    this.cameraFieldOfView = 63;
    this.cameraNearClipPlane = 1;
    this.cameraFarClipPlane = 10000;
    this.renderCanvas = canvasElement;
    this.scene = new THREE.Scene();
    this.renderer = new THREE.WebGLRenderer({
      canvas: canvasElement,
      alpha: true,
      antialias: true,
      precision: "highp",
      logarithmicDepthBuffer: true,
      stencilBuffer: true,
      preserveDrawingBuffer: true,
    });
    this.canvasSize = { width: size.width, height: size.height };
    this.renderer.outputEncoding = THREE.sRGBEncoding;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.renderer.gammaFactor = 1;
    this.renderer.gammaOutput = true;
    this.renderer.toneMappingExposure = 10.0;
    this.renderer.encoding = THREE.SRGBColorSpace;
    this.photoTemplate = null;

    // Utilizza preset per l'inizializzazione
    this.lensDepthMaterial = makeDepthMat(0.45);
    this.frameDepthMaterial = makeDepthMat(0.85);

    const targetObject = new THREE.Object3D();
    targetObject.position.set(0, 0, 0);
    this.scene.add(targetObject);

    this.faceGroup = new THREE.Group();
    this.faceGroup.matrixAutoUpdate = false;
    this.scene.add(this.faceGroup);

    this.shadowLight = new THREE.DirectionalLight(0xffffff, 0.00001);
    this.shadowLight.position.set(1, 2, 10);
    this.shadowLight.target = this.faceGroup;
    this.shadowLight.castShadow = true;

    this.shadowLight.shadow.mapSize.set(2048, 4096);
    this.shadowLight.shadow.camera.near = 10;
    this.shadowLight.shadow.camera.far = 1200;
    this.shadowLight.shadow.camera.left = -250;
    this.shadowLight.shadow.camera.right = 250;
    this.shadowLight.shadow.camera.top = 250;
    this.shadowLight.shadow.camera.bottom = -250;
    this.shadowLight.shadow.bias = -0.0003;
    this.shadowLight.shadow.normalBias = 0.001;
    this.shadowLight.shadow.radius = 0.35;
    this.scene.add(this.shadowLight);

    this.faceMaskOcclusion = null;
    this.faceMaskShadow = null;
    this.modelLoader = new GLTFLoader();
    this.model3D = null;
    this.camera = new THREE.PerspectiveCamera(
      this.cameraFieldOfView,
      this.canvasSize.width / this.canvasSize.height,
      this.cameraNearClipPlane,
      this.cameraFarClipPlane
    );
    this.brandLogo = null;
    this.camera.updateProjectionMatrix();

    this.dataCounter = 0;
    this.glassesRotationCoefficient = null;
    this.glassesHeightCoefficient = null;
    this.glassesDepthCoefficient = null;
    this.capturedImage = null;
    this.selectedGlassesIndex = 6;
    this.previousGlassesIndex = 6;
    this.generalCounter = 0;
    this.modelsCache = {};
    this.modelsCacheCount = 0;
    this.maxModelsCacheCount = 10;
    this.areFaceMasksCached = false;
    this.isLoading = false;
// this.motionSmoothingFilters = new OneEuroFilter(...); // Riga esistente per riferimento
this.modelToExit = null;
this.isExiting = false;
this.exitTargetPos = new THREE.Vector3(); // Per la posizione target dell'animazione di uscita
this.queuedModelUrl = null; // Per l'URL del prossimo modello da caricare
// this.dataUsageReference = null; // Riga esistente per riferimento
    this.singleRequestDataUsage = 0;
    this.totalDataUsage = 0;
    this.requestCount = 0;
    this.motionSmoothingFilters = new OneEuroFilter({ minCutOff: 0.003, beta: 5 });
    this.dataUsageReference = null;
    this.isAnimationComplete = false;
    this.animationMixer = null;
    this.animationClock = new THREE.Clock();
    this.hasStandardAnimation = false;
    this.isPrivacyAccepted = false;
    this.isAnimationInProgress = false;
    this.animations = null;
    this.isILCutAnimationTracked = false;
    this.ilCutAnimationDuration = 0;
    this._animationFinishListener = null;
    this._reverseAnimationFinishListener = null;
    this.currentModelUrl = null;

    // ===== SISTEMA HDR INTEGRATO CON HDRManager =====
    this.continuousVisualIndex = 2.0; // Default visual index, matching SliderComponent's initial state
    this.vertexBufferIndex = [10, 168, 6, 197, 195, 5]; // Crucial: This array must be defined

    // ===== SISTEMA HDR INTEGRATO CON HDRManager =====
    this.hdrManager = new HDRManager(this.renderer);
    this.hdrManager.setScene(this.scene);
    this.backgroundManager = null;
    // Mappa di configurazione per indici
    this.glassesPositionByIndex = {
      10: { y: 0.01, z: 0.072, rot: 0.15 },
      168: { y: 0.018, z: 0.07, rot: 0.13 },
      6: { y: 0.028, z: 0.065, rot: -0.05 },
      197: { y: 0.035, z: 0.065, rot: -0.1 },
      195: { y: 0.06, z: 0.065, rot: -0.3 },
      5: { y: 0.08, z: 0.065, rot: -0.5 },
      default: { y: 0.028, z: 0.065, rot: -0.05 },
    };

    // Inizializza il sistema HDR
    this.initHDRSystem();
  }

  getAnimationNameExternal(ctx) {
    if (ctx.animations?.length) {

      return ctx.animations[0].name;
    }
    return '';
  }
  // ===== SISTEMA HDR TRAMITE HDRManager =====

  /**
   * Inizializza il sistema HDR utilizzando HDRManager
   */
  initHDRSystem() {
    // Carica subito l'HDR di default, senza aspettare
    if (!this.scene.environment) {
      this.hdrManager.loadDefaultEnvironment();
    }
  }

  /**
   * Collega il BackgroundManager tramite HDRManager
   */
  connectBackgroundManager(backgroundManager) {
    this.backgroundManager = backgroundManager;
    this.hdrManager.connectBackgroundManager(backgroundManager);

    // Registra il callback per i cambiamenti di rotazione
    if (backgroundManager && backgroundManager.setOnRotationChange) {
      backgroundManager.setOnRotationChange((rotationY) => {
        if (this.hdrManager) {
          this.hdrManager.setEnvironmentRotation(rotationY);
        }
        this.rotateLightsWithEnvironment(rotationY); // Call to update lights and reflections

      });
    }

  }

  /**
   * Imposta HDR personalizzato del brand
   */
  setBrandDataHdr(hdrUrl) {
    this.hdrManager.setCustomBrandHDR(hdrUrl);

  }

  /**
   * Carica environment map utilizzando HDRManager
   */
  loadEnvironmentMap() {
    this.hdrManager.loadDefaultEnvironment();
  }

  /**
   * Subscribe agli aggiornamenti HDR
   */
  subscribeToHDR(callback) {
    return this.hdrManager.subscribeToHDR(callback);
  }

  /**
   * Unsubscribe dagli aggiornamenti HDR
   */
  unsubscribeFromHDR(callback) {
    return this.hdrManager.unsubscribeFromHDR(callback);
  }

  /**
   * Ottieni l'environment map attuale
   */
  getCurrentEnvironmentMap() {
    return this.hdrManager.getCurrentEnvironmentMap();
  }

  /**
   * Forza il caricamento di un HDR specifico
   */
  async forceLoadHDR(hdrUrl) {
    return await this.hdrManager.forceLoadHDR(hdrUrl);
  }

  /**
   * Ottieni statistiche HDR
   */
  getHDRStats() {
    return this.hdrManager.getCacheStats();
  }

  // ===== METODI ORIGINALI =====

  applyDepthMaterials(model) {
    return applyDepthMaterials(model);
  }

  setPermisionPolicy(value) {
    const result = setPermisionPolicyExternal(value);
    this.isPrivacyAccepted = result;
    return result;
  }

  loadModel(variantUrl) {
    if (this.isLoading) return;
    this.isLoading = true;

    // Carica l'ambiente HDR se non è già stato caricato
    if (!this.scene.environment && !this.hdrManager.hasLoadedHDR) {
      this.hdrManager.loadDefaultEnvironment();
    }

    // Carica le maschere canoniche se non sono già in cache
    if (!this.areFaceMasksCached) {
      this.loadCanonicalMasks();
    } else if (!this.faceMaskOcclusion || !this.faceMaskShadow) {
      this.faceMaskOcclusion = this.modelsCache["canonical_occlusion"];
      this.faceMaskShadow = this.modelsCache["canonical_shadow"];
      if (this.faceMaskOcclusion && !this.faceMaskOcclusion.parent) {
        this.faceGroup.add(this.faceMaskOcclusion);
      }
      if (this.faceMaskShadow && !this.faceMaskShadow.parent) {
        this.faceGroup.add(this.faceMaskShadow);
      }
    }

    // Rimuovi il modello 3D precedente
    if (this.model3D) {
      if (this.model3D.parent) {
        this.model3D.parent.remove(this.model3D);
      }
      if (!this.modelsCache[variantUrl] || this.modelsCache[variantUrl].model !== this.model3D) {
        disposeModel(this.model3D);
      }
      this.model3D = null;
      this.animations = null;
      this.hasAnimations = false;
      this.animationMixer = null;
    } else {
      this.animations = null;
      this.hasAnimations = false;
      this.animationMixer = null;
    }

    // Se è in cache, riusa
    if (variantUrl in this.modelsCache) {
      const { model, animations } = this.modelsCache[variantUrl];

      this.applyDepthMaterials(model);
      this.renderer.shadowMap.needsUpdate = true;
      model.traverse(n => n.isMesh && (n.castShadow = true));

      this.animations = animations;
      this.animationMixer = new THREE.AnimationMixer(model);

      if (this.animations && this.animations.length > 0) {
        this.hasAnimations = true;
        this.animations.forEach(clip => {
          const action = this.animationMixer.clipAction(clip);
          action.setLoop(THREE.LoopOnce, 1);
          action.clampWhenFinished = true;
          action.time = 0;
          action.play();
          action.paused = true;
        });
        this.animationMixer.update(0);
      } else {
        this.hasAnimations = false;
      }

      this.model3D = model;
      if (this.model3D) {
        this.model3D.visible = false;
      }

      this.isLoading = false;
      if (this.onModelProcessedCallback) {
        this.onModelProcessedCallback(this.hasAnimations);
      }
      return;
    }

    // Altrimenti carica da URL
    this.modelLoader.load(
      variantUrl,
      (gltf) => {
        const model = gltf.scene;
        this.isLoading = false;

        model.scale.set(100, 100, 100);

        this.applyDepthMaterials(model);
        this.renderer.shadowMap.needsUpdate = true;
        this.model3D = model;
        model.position.set(0, 100.882, 500.639);

        if (gltf.animations?.length) {
          this.animations = gltf.animations;
          this.animationMixer = new THREE.AnimationMixer(this.model3D);
          this.hasAnimations = true;
          this.animations.forEach(clip => {
            const action = this.animationMixer.clipAction(clip);
            action.setLoop(THREE.LoopOnce, 1);
            action.clampWhenFinished = true;
            action.time = 0;
            action.play();
            action.paused = true;
          });
          this.animationMixer.update(0);
        } else {
          this.animations = null;
          this.hasAnimations = false;
          this.animationMixer = null;
        }

        this.modelsCacheCount++;
        if (this.modelsCacheCount > this.maxModelsCacheCount) {
          // Cache eviction logic
        }
        this.modelsCache[variantUrl] = {
          model,
          animations: gltf.animations
        };

        this.isLoading = false;
        if (this.onModelProcessedCallback) {
          this.onModelProcessedCallback(this.hasAnimations);
        }
      },

      async (xhr) => {
        const result = await updateBandwidthConsumption(
          xhr,
          this.dataUsageReference,
          this.totalDataUsage,
          this.requestCount
        );
        this.totalDataUsage = result.consumption;
        this.requestCount = result.call;
      },
      (error) => {
        console.error("EffectRenderer: Error loading model", error);
        this.isLoading = false;
        this.model3D = null;
        this.animations = null;
        this.hasAnimations = false;
        this.animationMixer = null;
        if (this.onModelProcessedCallback) {
          this.onModelProcessedCallback(false);
        }
      }
    );
  }

  loadCanonicalMasks() {
    if (this.areFaceMasksCached) return;

    this.modelLoader.load(
      "https://webvto.it/model/canonical.glb",
      (gltf) => {
        const occlusionScene = gltf.scene;
        occlusionScene.position.set(0, 0, -0.37);
        occlusionScene.scale.set(100, 100, 100);

        occlusionScene.traverse((node) => {
          if (node.isMesh) {
            node.renderOrder = 2;
            const mat = new THREE.MeshPhongMaterial();
            mat.color.set(0xffffff);
            mat.colorWrite = false;
            node.material = mat;
          }
        });

        this.modelsCache["canonical_occlusion"] = occlusionScene;
        this.faceMaskOcclusion = occlusionScene;
        this.faceGroup.add(occlusionScene);

        const shadowScene = gltf.scene.clone(true);
        shadowScene.position.set(0, 0, -0.30);
        shadowScene.scale.set(100, 100, 100);

        shadowScene.traverse((node) => {
          if (!node.isMesh) return;

          node.castShadow = false;
          node.receiveShadow = false;
          node.material = node.material.clone();
          node.material.colorWrite = false;
          node.material.transparent = true;

          const receiver = node.clone();
          receiver.castShadow = false;
          receiver.receiveShadow = true;

          const shadowMat = new THREE.ShadowMaterial({
            transparent: true,
            opacity: 0.2,
            color: new THREE.Color(0x000000),
          });

          shadowMat.depthWrite = false;
          shadowMat.depthTest = false;
          receiver.material = shadowMat;
          receiver.renderOrder = 1;

          shadowScene.add(receiver);
        });

        this.modelsCache["canonical_shadow"] = shadowScene;
        this.faceMaskShadow = shadowScene;
        this.faceGroup.add(shadowScene);

        this.areFaceMasksCached = true;
      },
      (xhr) => {
        // Bandwidth monitoring
      },
      (error) => {
        console.error("Errore nel caricamento del modello canonical:", error);
      }
    );
  }

  onModelProcessed(callback) {
    this.onModelProcessedCallback = callback;
  }



// Modifica il metodo setUrl come segue:
setUrl(variantUrl) {
  // Se stiamo già uscendo e l'URL in coda è lo stesso, o se il modello attuale è già questo e non stiamo uscendo, non fare nulla.
  if (this.isExiting && this.queuedModelUrl === variantUrl) return;
  if (!this.isExiting && this.model3D && this.currentModelUrl === variantUrl) return;

  // Se c'è un modello attualmente visibile e non sta già uscendo...
  if (this.model3D && !this.isExiting) {
    this.isExiting = true;
    this.modelToExit = this.model3D; // Conserva il riferimento al modello che deve uscire
    this.model3D = null; // Scollega temporaneamente il modello dalla logica di tracciamento principale

    // Definisci una posizione target per l'uscita (es. più lontano sull'asse Z e un po' più in basso)
    this.exitTargetPos.copy(this.modelToExit.position);
    this.exitTargetPos.z += 0.7; // Spostalo di 0.7 unità indietro (adatta al tuo scenario)
    this.exitTargetPos.y -= 0.0; // Spostalo di 0.3 unità in basso

    this.queuedModelUrl = variantUrl; // Metti in coda l'URL del nuovo modello
    // currentModelUrl rimane l'URL del modello che sta uscendo
    return; // Non caricare il nuovo modello immediatamente
  }

  // Questo blocco viene raggiunto se:
  // 1. Nessun modello era visualizzato inizialmente.
  // 2. Il modello precedente ha completato la sua animazione di uscita (chiamata ricorsiva da render).

  // Pulizia difensiva prima di caricare il nuovo modello.
  if (this.model3D) { // Dovrebbe essere null qui, ma per sicurezza
      if (this.model3D.parent) this.model3D.parent.remove(this.model3D);
      disposeModel(this.model3D); // Assicurati che disposeModel esista e funzioni
      this.model3D = null;
  }
  if (this.modelToExit) { // Anche modelToExit dovrebbe essere già stato pulito
      if (this.modelToExit.parent) this.modelToExit.parent.remove(this.modelToExit);
      disposeModel(this.modelToExit);
      this.modelToExit = null;
  }

  this.isExiting = false; // Assicura che lo stato sia pulito
  this.currentModelUrl = variantUrl; // ORA aggiorna currentModelUrl al nuovo modello
  this.loadModel(variantUrl); // Carica il nuovo modello
}

  setIndex(newIndexParam) {

    if (this.selectedGlassesIndex !== newIndexParam) {
      this.selectedGlassesIndex = newIndexParam;

    } else {

    }
  }

  setDataConsumption(dataConsumption) {
    this.dataUsageReference = dataConsumption;
  }

  setCoeFF(coeffX, coeffY, coeffZ) {
    this.glassesRotationCoefficient = coeffX;
    this.glassesHeightCoefficient = coeffY;
    this.glassesDepthCoefficient = coeffZ;
  }

  setBrandLogo(url) {
    this.brandLogo = url;
  }

  async setTakePicTemplate(fotoTemplate) {
    this.photoTemplate = fotoTemplate;
  }

  saveFrame() {
    return new Promise((resolve) => {
      const canvas = document.createElement("canvas");
      if (isMobile) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      } else {
        canvas.width = this.canvasSize.width / 2;
        canvas.height = this.canvasSize.height / 2;
      }

      const ctx = canvas.getContext("2d");

      const img = new Image();
      img.src = this.renderer.domElement.toDataURL();
      img.onload = () => {
        const scale = Math.max(
          canvas.width / img.width,
          canvas.height / img.height
        );

        const scaledWidth = img.width * scale;
        const scaledHeight = img.height * scale;

        const offsetX = (canvas.width - scaledWidth) / 2;
        const offsetY = (canvas.height - scaledHeight) / 2;

        ctx.drawImage(img, offsetX, offsetY, scaledWidth, scaledHeight);

        const strMime = "image/jpeg";
        const imgData = canvas.toDataURL(strMime);
        const strDownloadMime = "image/octet-stream";
        const strData = imgData.replace(strMime, strDownloadMime);

        this.capturedImage = strData;
        resolve(strData);
      };
    });
  }

  onAnimationFinished(callback) {
    this.onAnimationFinishCallback = callback;
  }

  getAnimationName() {
    return this.getAnimationNameExternal(this);
  }

  playAnimation() {

    if (this.isAnimationInProgress) return;
    if (this.animationMixer && this.animations && this.animations.length > 0) {
      this.isAnimationInProgress = true;
      if (this.model3D) {
        this.model3D.visible = true;
      }
      const clip = this.animations[0];
      const action = this.animationMixer.clipAction(clip);


      if (this._animationFinishListener) {
        this.animationMixer.removeEventListener('finished', this._animationFinishListener);
        this._animationFinishListener = null;
      }
      action.reset();
      action.setLoop(THREE.LoopOnce, 1);
      action.clampWhenFinished = true;
      action.timeScale = 1;
      action.play();

      this._animationFinishListener = (event) => {
        if (event.action === action) {
          this.isAnimationInProgress = false;
          this.isAnimationComplete = true;
          if (this.onAnimationFinishCallback) {
            this.onAnimationFinishCallback("forward_completed");
          }
          if (this.animationMixer && this._animationFinishListener) {
            this.animationMixer.removeEventListener('finished', this._animationFinishListener);
            this._animationFinishListener = null;
          }
        }
      };
      this.animationMixer.addEventListener('finished', this._animationFinishListener);
    } else {
      this.isAnimationInProgress = false;
      if (this.onAnimationFinishCallback) {
        // this.onAnimationFinishCallback("forward_completed");
      }
    }
  }

  reversePlayAnimation() {


    if (this.isAnimationInProgress) return;
    if (!this.animations?.length || !this.animationMixer) return;

    const clip = this.animations[0];
    const action = this.animationMixer.clipAction(clip);

    action.reset();
    action.setLoop(THREE.LoopOnce, 1);
    action.clampWhenFinished = true;
    action.timeScale = -1;
    action.time = clip.duration;

    this.isAnimationInProgress = true;
    if (this.model3D) { // Ensure model is visible when animation starts
      this.model3D.visible = true;
    }
    action.play();

    const finishHandler = (event) => {
      if (event.action === action) {
        this.animationMixer.removeEventListener('finished', finishHandler);
        this.isAnimationInProgress = false;
        this.isAnimationComplete = true;
        this.onAnimationFinishCallback?.("reverse_completed");
      }
    };
    this.animationMixer.addEventListener('finished', finishHandler);

    const checkReverseEnd = (delta) => {
      if (!this.isAnimationInProgress) {
        this.renderer.setAnimationLoop(null);
        return;
      }
      this.animationMixer.update(delta);
      if (action.time <= 0) {
        finishHandler({ action });
        this.renderer.setAnimationLoop(null);
      }
    };
  }

  onModelReady(callback) {
    this.onModelReadyCallback = callback;
  }

  setContinuousVisualIndex(visualIndex) {
  this.continuousVisualIndex = visualIndex;
}


  render(results, image) {
    onCanvasDimsUpdate(this.canvasSize, this.renderer);
    const imagePlane = createGpuBufferPlane(image, this.camera, this.canvasSize);
    this.scene.add(imagePlane);

    if (results.faceLandmarks.length > 0) {
      const raw = results.facialTransformationMatrixes[0].data;

      const matrix4 = new THREE.Matrix4().fromArray(raw);
      const position = new THREE.Vector3();
      const quaternion = new THREE.Quaternion();
      const scale = new THREE.Vector3();
      matrix4.decompose(position, quaternion, scale);

      this.faceGroup.visible = true;
 // >>> INIZIO NUOVA LOGICA DI USCITA <<<
    if (this.isExiting && this.modelToExit) {
      const model = this.modelToExit;
      const pos = model.position;
      const exitLerpFactor = 0.2; // Velocità dell'animazione di uscita (più alto = più veloce)

      pos.lerp(this.exitTargetPos, exitLerpFactor); // Interpola la posizione verso il target di uscita

      // Controlla se l'animazione di uscita è "completa"
      if (pos.distanceTo(this.exitTargetPos) < 0.05) { // Soglia per la completezza
        if (model.parent) {
          model.parent.remove(model); // Rimuovi dalla scena
        }
        disposeModel(model); // Dealloca le risorse del modello
        this.modelToExit = null;
        this.isExiting = false;

        if (this.queuedModelUrl) {
          const urlToLoad = this.queuedModelUrl;
          this.queuedModelUrl = null;
          this.setUrl(urlToLoad); // Chiama setUrl per caricare il nuovo modello
        }
      }
    }
      // Assicurati che il modello 3D sia figlio della maschera di occlusione
if (
    this.faceMaskOcclusion &&
    this.model3D &&
    this.model3D.parent !== this.faceMaskOcclusion
  ) {
    this.faceMaskOcclusion.add(this.model3D);
    this.model3D.scale.set(1, 1, 1);
    this.model3D.traverse((node) => {
      if (node.isMesh) {
        node.castShadow = true;
        node.receiveShadow = false;
        node.renderOrder = 4;
        if (node.material) {
          node.material.stencilWrite = true;
          node.material.stencilRef = 1;
          node.material.stencilFunc = THREE.AlwaysStencilFunc;
          node.material.stencilZPass = THREE.ReplaceStencilOp;
        }
      }
    });
  }

  if (this.model3D && this.model3D.parent === this.faceMaskOcclusion) {
    const visualIdx = this.continuousVisualIndex;
    const idx0 = Math.floor(visualIdx);
    const idx1 = Math.ceil(visualIdx);

    // Ensure indices are within bounds of vertexBufferIndex
    const clampedIdx0 = Math.max(0, Math.min(idx0, this.vertexBufferIndex.length - 1));
    const clampedIdx1 = Math.max(0, Math.min(idx1, this.vertexBufferIndex.length - 1));

    const key0 = this.vertexBufferIndex[clampedIdx0];
    const key1 = this.vertexBufferIndex[clampedIdx1];

    const config0 = this.glassesPositionByIndex[key0] || this.glassesPositionByIndex.default;
    // If idx0 and idx1 are the same, or idx1 is out of bounds, use config0 for config1 to avoid errors.
    const config1 = (clampedIdx0 === clampedIdx1) ? config0 : (this.glassesPositionByIndex[key1] || this.glassesPositionByIndex.default);

    const t = (clampedIdx0 === clampedIdx1) ? 0 : (visualIdx - clampedIdx0); // Interpolation factor (0 to 1)

    let interpolatedY, interpolatedZ, interpolatedRot;

    if (clampedIdx0 === clampedIdx1) { // Exactly on a point
        interpolatedY = config0.y;
        interpolatedZ = config0.z;
        interpolatedRot = config0.rot;
    } else { // Between points
        interpolatedY = THREE.MathUtils.lerp(config0.y, config1.y, t);
        interpolatedZ = THREE.MathUtils.lerp(config0.z, config1.z, t);
        interpolatedRot = THREE.MathUtils.lerp(config0.rot, config1.rot, t);
    }

    // These are now the smoothly changing targets
    const targetY = interpolatedY + (this.glassesHeightCoefficient || 0) * 1;
    const targetZ = interpolatedZ + (this.glassesDepthCoefficient || 0) * 1;
    const targetRot = interpolatedRot; // Rotation coefficient already in config.rot if needed, or add here: + (this.glassesRotationCoefficient || 0)

    const pos = this.model3D.position;
    const lerpFactor = 0.35; // Your existing smoothing factor

    // The model's current position smoothly animates towards the *continuously interpolated target*
    pos.y = THREE.MathUtils.lerp(pos.y, targetY, lerpFactor);
    pos.z = THREE.MathUtils.lerp(pos.z, targetZ - 0.01, lerpFactor); // original z offset applied to target

    // For rotation, you can lerp quaternion for smoother rotation if needed,
    // or set directly if snapping to the interpolated target rotation is acceptable.
    const targetEuler = new THREE.Euler(targetRot, 0, 0);
    // Option 1: Snap to interpolated rotation
    this.model3D.quaternion.setFromEuler(targetEuler);
    // Option 2: Smoothly Slerp to interpolated rotation (if lerpFactor is small enough for visual effect)
    // const targetQuaternion = new THREE.Quaternion().setFromEuler(targetEuler);
    // this.model3D.quaternion.slerp(targetQuaternion, lerpFactor);


    if (!this.isAnimationInProgress) {
      this.model3D.visible = true;
    }
  }



      // Aggiornamento Maschere di Occlusione e Ombra
      if (this.faceMaskOcclusion) {
        this.faceMaskOcclusion.position.set(
          position.x,
          position.y,
          position.z
        );
        const rotationOcclusion = getProjectionDegrees(this.faceMaskOcclusion.position);
        const multiplyOfRotationOcclusion = new THREE.Quaternion();
        multiplyOfRotationOcclusion.multiplyQuaternions(rotationOcclusion, quaternion);
        this.faceMaskOcclusion.quaternion.copy(multiplyOfRotationOcclusion);
      }

      if (this.faceMaskShadow) {
        this.faceMaskShadow.position.set(position.x, position.y, position.z);
        this.faceMaskShadow.traverse((node) => {
          if (node.isMesh && node.material && node.material.isShadowMaterial) {
            node.material.stencilWrite = true;
            node.material.stencilRef = 0;
            node.material.stencilFunc = THREE.EqualStencilFunc;
            node.material.stencilZPass = THREE.KeepStencilOp;
          }
        });
        const rotationShadow = getProjectionDegrees(this.faceMaskShadow.position);
        const multiplyOfRotationShadow = new THREE.Quaternion();
        multiplyOfRotationShadow.multiplyQuaternions(rotationShadow, quaternion);
        this.faceMaskShadow.quaternion.copy(multiplyOfRotationShadow);
      }
    } else {
      this.motionSmoothingFilters.reset();
      this.faceGroup.visible = false;
    }

    this.offscreenRenderBuffer = new THREE.WebGLRenderTarget(
      this.canvasSize.width,
      this.canvasSize.height
    );

    if (this.animationMixer) {
      if (
        this.isILCutAnimationTracked &&
        this.animations &&
        this.animations[0].name === "IL_CUT_AN_1"
      ) {
        const action = this.animationMixer.clipAction(this.animations[0]);
        if (action && action.time >= this.ilCutAnimationDuration * 0.98) {
          action.paused = true;
          this.isAnimationComplete = true;
          this.isILCutAnimationTracked = false;
          if (this.onAnimationFinishCallback) {
            this.onAnimationFinishCallback("forward_completed");
          }
        }
      }

      // if (this.animations && this.animations.length > 0 && this.animations[0].name === "flex_glasses_an" && this.isAnimationComplete) {
      //   this.isAnimationComplete = false;
      //   const action = this.animationMixer.clipAction(this.animations[0]);
      //   action.timeScale = -1;
      //   action.time = action.getClip().duration;
      //   action.play()
      // }

      const delta = this.animationClock.getDelta();
      this.animationMixer.update(delta);
    }

    this.renderer.render(this.scene, this.camera);
    this.scene.remove(imagePlane);
  }


  // Filename: EffectRenderer.js
  // ... other code ...

  rotateLightsWithEnvironment(rotationY) {
    // Ruota la luce direzionale per le ombre
    if (this.shadowLight) {
      // Definisci la posizione iniziale della luce (come nel costruttore o una posizione base desiderata)
      const initialLightX = 1; // Valore X iniziale della luce
      const initialLightY = 2; // Valore Y iniziale della luce (rimane costante)
      const initialLightZ = 10; // Valore Z iniziale della luce

      // Calcola la nuova posizione ruotata attorno all'asse Y del mondo
      this.shadowLight.position.x = initialLightX * Math.cos(rotationY) - initialLightZ * Math.sin(rotationY);
      this.shadowLight.position.y = initialLightY; // Y rimane la stessa
      this.shadowLight.position.z = initialLightX * Math.sin(rotationY) + initialLightZ * Math.cos(rotationY);

      // Assicurati che la luce continui a puntare al faceGroup (se necessario, di solito il target lo gestisce)
      // this.shadowLight.target = this.faceGroup; // Già impostato nel costruttore
      this.shadowLight.updateMatrixWorld(); // Aggiorna la matrice della luce se altre proprietà cambiano
    }

    // Se hai altre luci (es. hemisphereLight), ruotale o aggiornale qui
    /*
    if (this.hemisphereLight) { // Esempio se this.hemisphereLight esiste
      const groundColor = new THREE.Color(0x444444);
      const skyColor = new THREE.Color(0xffffff);
      const factor = (Math.sin(rotationY) + 1) * 0.5; // Modula basandoti sulla rotazione
      this.hemisphereLight.groundColor.lerpColors(groundColor, skyColor, factor * 0.3);
    }
    */

    // AGGIORNA LA ROTAZIONE DELLA RIFLETTIVITÀ (envMap) SUI MATERIALI DEGLI OCCHIALI
    if (this.model3D) {
      this.model3D.traverse(child => {
        if (child.isMesh && child.material) {
          const materials = Array.isArray(child.material) ? child.material : [child.material];
          materials.forEach(material => {
            // Controlla se il materiale usa env maps e ha la proprietà envMapRotation
            // (MeshStandardMaterial, MeshPhysicalMaterial ce l'hanno nelle versioni recenti di THREE.js)
            if ((material.isMeshStandardMaterial || material.isMeshPhysicalMaterial) && material.envMap) {
              if (material.envMapRotation) { // Proprietà Euler per la rotazione dell'envMap
                material.envMapRotation.y = rotationY;
                // Potrebbe essere necessario forzare l'aggiornamento del materiale se non automatico
                // material.needsUpdate = true; // Spesso non serve per envMapRotation
              } else {
                // Se envMapRotation non è disponibile (versioni più vecchie di THREE.js),
                // la rotazione della riflettività richiederebbe shader customizzati
                // o la rigenerazione del PMREM (troppo costoso per real-time).
                // console.warn("EffectRenderer: material.envMapRotation non supportata. La riflettività non ruoterà.");
              }
            }
          });
        }
      });
    }
  }



  /**
   * Cleanup completo - AGGIORNATO con HDRManager
   */
  dispose() {


    // Cleanup HDRManager
    if (this.hdrManager) {
      this.hdrManager.dispose();
      this.hdrManager = null;
    }

    // Cleanup animation system
    if (this.animationMixer) {
      this.animationMixer.stopAllAction();
      if (this._animationFinishListener) {
        this.animationMixer.removeEventListener('finished', this._animationFinishListener);
        this._animationFinishListener = null;
      }
      if (this._reverseAnimationFinishListener) {
        this.animationMixer.removeEventListener('finished', this._reverseAnimationFinishListener);
        this._reverseAnimationFinishListener = null;
      }
      this.animationMixer = null;
    }

    // Cleanup models cache
    Object.values(this.modelsCache).forEach(({ model }) => {
      if (model && typeof disposeModel === 'function') {
        disposeModel(model);
      }
    });
    this.modelsCache = {};

    // Cleanup current 3D model
    if (this.model3D) {
      if (this.model3D.parent) {
        this.model3D.parent.remove(this.model3D);
      }
      disposeModel(this.model3D);
      this.model3D = null;
    }

    // Cleanup face masks
    if (this.faceMaskOcclusion) {
      if (this.faceMaskOcclusion.parent) {
        this.faceMaskOcclusion.parent.remove(this.faceMaskOcclusion);
      }
      disposeModel(this.faceMaskOcclusion);
      this.faceMaskOcclusion = null;
    }

    if (this.faceMaskShadow) {
      if (this.faceMaskShadow.parent) {
        this.faceMaskShadow.parent.remove(this.faceMaskShadow);
      }
      disposeModel(this.faceMaskShadow);
      this.faceMaskShadow = null;
    }

    // Cleanup face group
    if (this.faceGroup) {
      if (this.faceGroup.parent) {
        this.faceGroup.parent.remove(this.faceGroup);
      }
      this.faceGroup.clear();
      this.faceGroup = null;
    }

    // Cleanup lights
    if (this.shadowLight) {
      if (this.shadowLight.parent) {
        this.shadowLight.parent.remove(this.shadowLight);
      }
      if (this.shadowLight.shadow && this.shadowLight.shadow.map) {
        this.shadowLight.shadow.map.dispose();
      }
      this.shadowLight = null;
    }

    // Cleanup camera
    if (this.camera) {
      this.camera = null;
    }

    // Cleanup materials
    if (this.lensDepthMaterial) {
      this.lensDepthMaterial.dispose();
      this.lensDepthMaterial = null;
    }

    if (this.frameDepthMaterial) {
      this.frameDepthMaterial.dispose();
      this.frameDepthMaterial = null;
    }

    // Cleanup render targets
    if (this.offscreenRenderBuffer) {
      this.offscreenRenderBuffer.dispose();
      this.offscreenRenderBuffer = null;
    }

    // Cleanup scene
    if (this.scene) {
      this.scene.clear();
      this.scene = null;
    }

    // Cleanup renderer
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer.forceContextLoss();
      this.renderer = null;
    }

    // Cleanup filters
    if (this.motionSmoothingFilters) {
      this.motionSmoothingFilters.reset();
      this.motionSmoothingFilters = null;
    }

    // Reset references
    this.backgroundManager = null;
    this.renderCanvas = null;
    this.modelLoader = null;
    this.brandLogo = null;
    this.photoTemplate = null;
    this.capturedImage = null;
    this.dataUsageReference = null;
    this.animations = null;
    this.onModelProcessedCallback = null;
    this.onModelReadyCallback = null;
    this.onAnimationFinishCallback = null;

    // Reset state
    this.isLoading = false;
    this.areFaceMasksCached = false;
    this.isAnimationInProgress = false;
    this.isAnimationComplete = false;
    this.isInitialAnimationStarted = false;
    this.isPrivacyAccepted = false;
    this.isILCutAnimationTracked = false;
    this.hasFlexAnimation = false;
    this.hasAnimations = false;

  }
}