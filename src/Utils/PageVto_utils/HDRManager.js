import * as THREE from "three";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader";

export default class HDRManager {
  constructor(renderer) {
    this.renderer = renderer;
    this.scene = null;

    this.environmentLoader = new RGBELoader();
    this.pmremGenerator = null;
    this.hdrCache = new Map();
    this.currentHdrUrl = null;
    this.currentEnvironmentMap = null;
    this.environmentSphere = null;

    // Rotazione corrente dell'environment
  this.currentEnvironmentRotation = 0;
  
  // Flag per sapere se stiamo usando una skybox immersiva
  this.isImmersiveModeActive = false;

    this.hdrSubscribers = new Set();

    this.backgroundManager = null;
    this.isHDRSubscribed = false;

    this.defaultHDRUrl =
      "https://firebasestorage.googleapis.com/v0/b/arshades-7e18a.appspot.com/o/hdr%2FHDR_ID_CS_NL_GRY_00.hdr?alt=media&token=d28f4b33-bb84-41cf-bd0d-fb073f20a265";
    this.customBrandHDRUrl = null; 

    this.hasLoadedHDR = false;
    this.defaultHDRLoadTimeout = null;

    this.initHDRSystem();
  }

  setEnvironmentRotation(rotationY) {
    this.currentEnvironmentRotation = rotationY;
    
    // Applica la rotazione all'environment sphere se esiste
    if (this.environmentSphere) {
      this.environmentSphere.rotation.y = rotationY;
    }
    
    // Se c'è una scena, aggiorna anche la rotazione dell'environment map
    if (this.scene && this.scene.environment) {
      // Crea una matrice di rotazione per l'environment map
      this.updateEnvironmentMapRotation(rotationY);
    }
  }

  updateEnvironmentMapRotation(rotationY) {
    // Per ruotare l'environment map, dobbiamo ruotare tutti gli oggetti che ricevono luce
    // Un approccio alternativo è ruotare la sfera dell'environment
    if (this.environmentSphere) {
      this.environmentSphere.rotation.y = rotationY;
      // Forza l'aggiornamento del rendering
      if (this.renderer) {
        this.renderer.shadowMap.needsUpdate = true;
      }
    }
  }

  initHDRSystem() {
    if (!this.renderer) {
      console.error("HDRManager: Renderer non fornito");
      return;
    }

    this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.pmremGenerator.compileEquirectangularShader();

  }


  setScene(scene) {
    this.scene = scene;
  }

  loadDefaultEnvironment() {
    if (this.hasLoadedHDR) {

      return;
    }

    if (this.backgroundManager) {


      this.defaultHDRLoadTimeout = setTimeout(() => {
        if (!this.hasLoadedHDR) {

          this.forceLoadHDR(this.defaultHDRUrl);
        }
      }, 500); 

      return;
    }

    this.forceLoadHDR(this.defaultHDRUrl);
  }

  connectBackgroundManager(backgroundManager) {
    this.backgroundManager = backgroundManager;
    this.subscribeToBackgroundHDR();

  }


  subscribeToBackgroundHDR() {
    if (!this.backgroundManager || this.isHDRSubscribed) return;

    const originalLoadHDRBackground =
      this.backgroundManager.loadHDRBackground.bind(this.backgroundManager);

    this.backgroundManager.loadHDRBackground = async (hdrSrc) => {
      try {
        await this.syncEnvironmentFromBackground(hdrSrc);

        return await originalLoadHDRBackground(hdrSrc);
      } catch (error) {
        console.error("HDRManager: Errore nella sincronizzazione HDR:", error);
        throw error;
      }
    };

    this.isHDRSubscribed = true;

  }

  async syncEnvironmentFromBackground(hdrUrl) {
    if (this.currentHdrUrl === hdrUrl) {

      return;
    }

    try {


      const environmentMap = await this.loadHDREnvironment(hdrUrl);

      if (environmentMap) {
        this.updateSceneEnvironment(environmentMap);
        this.currentHdrUrl = hdrUrl;
        this.hasLoadedHDR = true; 

        if (this.defaultHDRLoadTimeout) {
          clearTimeout(this.defaultHDRLoadTimeout);
          this.defaultHDRLoadTimeout = null;
        }

        this.notifyHDRSubscribers(environmentMap);
      }
    } catch (error) {
      console.error("HDRManager: Errore nella sincronizzazione HDR:", error);
    }
  }

  async loadHDREnvironment(hdrUrl) {
    if (this.hdrCache.has(hdrUrl)) {

      return this.hdrCache.get(hdrUrl);
    }

    return new Promise((resolve, reject) => {
      this.environmentLoader.load(
        hdrUrl,
        (texture) => {
          try {
            texture.mapping = THREE.EquirectangularReflectionMapping;
            texture.flipY = true;

            const envMap =
              this.pmremGenerator.fromEquirectangular(texture).texture;
            envMap.minFilter = THREE.LinearMipMapLinearFilter;
            envMap.magFilter = THREE.LinearFilter;

            this.hdrCache.set(hdrUrl, envMap);

            resolve(envMap);
          } catch (error) {
            console.error("HDRManager: Errore nel processamento HDR:", error);
            reject(error);
          }
        },
        undefined,
        (error) => {
          console.error("HDRManager: Errore nel caricamento HDR:", error);
          reject(error);
        }
      );
    });
  }

  updateSceneEnvironment(environmentMap) {
    if (!environmentMap || !this.scene) return;

    try {
      this.scene.environment = environmentMap;

      this.updateEnvironmentSphere(environmentMap);

      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.0;

      this.currentEnvironmentMap = environmentMap;

    } catch (error) {
      console.error(
        "HDRManager: Errore nell'aggiornamento environment:",
        error
      );
    }
  }

  updateEnvironmentSphere(environmentMap) {
    if (this.environmentSphere) {
      this.scene.remove(this.environmentSphere);
      if (this.environmentSphere.material) {
        this.environmentSphere.material.dispose();
      }
      if (this.environmentSphere.geometry) {
        this.environmentSphere.geometry.dispose();
      }
    }

    const geometry = new THREE.SphereGeometry(1000, 64, 64);
    const material = new THREE.MeshBasicMaterial({
      map: environmentMap,
      side: THREE.BackSide,
      fog: false,
    });

    this.environmentSphere = new THREE.Mesh(geometry, material);
    this.environmentSphere.name = "hdr-environment-sphere";
    this.environmentSphere.scale.set(4, 4, 4);

    this.environmentSphere.rotation.y = this.currentEnvironmentRotation;

    this.environmentSphere.rotation.y = Math.PI / 4;

    this.scene.add(this.environmentSphere);

    this.scene.background = environmentMap;
  }

  setImmersiveMode(active) {
    this.isImmersiveModeActive = active;
  }


  setCustomBrandHDR(hdrUrl) {
    this.customBrandHDRUrl = hdrUrl;

  }


  async loadBrandOrDefaultHDR() {
    const hdrUrl = this.customBrandHDRUrl || this.defaultHDRUrl;

    if (this.customBrandHDRUrl) {

    } else {

    }

    return await this.forceLoadHDR(hdrUrl);
  }


  async forceLoadHDR(hdrUrl) {
    try {
      const environmentMap = await this.loadHDREnvironment(hdrUrl);
      if (environmentMap) {
        this.updateSceneEnvironment(environmentMap);
        this.currentHdrUrl = hdrUrl;
        this.hasLoadedHDR = true; 

        if (this.defaultHDRLoadTimeout) {
          clearTimeout(this.defaultHDRLoadTimeout);
          this.defaultHDRLoadTimeout = null;
        }

        this.notifyHDRSubscribers(environmentMap);
      }
      return environmentMap;
    } catch (error) {
      console.error("HDRManager: Errore nel caricamento forzato HDR:", error);
      return null;
    }
  }


  getCurrentEnvironmentMap() {
    return this.currentEnvironmentMap;
  }


  getCurrentHDRUrl() {
    return this.currentHdrUrl;
  }


  isHDRCached(hdrUrl) {
    return this.hdrCache.has(hdrUrl);
  }


  getCacheStats() {
    return {
      size: this.hdrCache.size,
      urls: Array.from(this.hdrCache.keys()),
      currentUrl: this.currentHdrUrl,
    };
  }


  clearCache() {
    this.hdrCache.forEach((envMap) => {
      if (envMap.dispose) envMap.dispose();
    });
    this.hdrCache.clear();

  }


  removeCachedHDR(hdrUrl) {
    const envMap = this.hdrCache.get(hdrUrl);
    if (envMap && envMap.dispose) {
      envMap.dispose();
    }
    this.hdrCache.delete(hdrUrl);

  }


  subscribeToHDR(callback) {
    this.hdrSubscribers.add(callback);

    // Notifica immediatamente se c'è già un HDR
    if (this.currentEnvironmentMap) {
      callback(this.currentEnvironmentMap);
    }
  }


  unsubscribeFromHDR(callback) {
    this.hdrSubscribers.delete(callback);
  }

  notifyHDRSubscribers(environmentMap) {
    this.hdrSubscribers.forEach((callback) => {
      try {
        callback(environmentMap);
      } catch (error) {
        console.error("HDRManager: Errore notifica HDR subscriber:", error);
      }
    });
  }

  dispose() {


    if (this.defaultHDRLoadTimeout) {
      clearTimeout(this.defaultHDRLoadTimeout);
      this.defaultHDRLoadTimeout = null;
    }

    if (this.isHDRSubscribed && this.backgroundManager) {
     
      this.isHDRSubscribed = false;
    }

    if (this.pmremGenerator) {
      this.pmremGenerator.dispose();
      this.pmremGenerator = null;
    }

    if (this.environmentSphere && this.scene) {
      this.scene.remove(this.environmentSphere);
      if (this.environmentSphere.material)
        this.environmentSphere.material.dispose();
      if (this.environmentSphere.geometry)
        this.environmentSphere.geometry.dispose();
      this.environmentSphere = null;
    }

    this.clearCache();

    this.hdrSubscribers.clear();

    this.backgroundManager = null;
    this.currentEnvironmentMap = null;
    this.currentHdrUrl = null;
    this.scene = null;
    this.renderer = null;

  }
}
