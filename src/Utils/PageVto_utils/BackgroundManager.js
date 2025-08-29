// Filename: BackgroundManager.js
import * as THREE from "three";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";

/**
 * BackgroundManager con Skybox Immersiva Automatica e Thumbnail HDR
 * Versione pulita e funzionante con generazione automatica di thumbnail PNG per HDR
 */
export class BackgroundManager {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    
    // Effetti disponibili
    this.bgEffects = [
      { id: "blur", label: "Blur", thumbnailSrc: null }, // Aggiunto thumbnailSrc per coerenza
      { id: "hdr", label: "HDR Skybox 1", src: "https://firebasestorage.googleapis.com/v0/b/arshades-7e18a.appspot.com/o/hdr%2FVTO_Segmentation_HDR%2FDepositphotos_383156790_XL.hdr?alt=media&token=419044c9-c082-429b-b018-3cccb139fe33", thumbnailSrc: null },
      { id: "hdr", label: "HDR Skybox 2", src: "https://firebasestorage.googleapis.com/v0/b/arshades-7e18a.appspot.com/o/hdr%2FVTO_Segmentation_HDR%2Flittle_paris_eiffel_tower_1k.hdr?alt=media&token=7de30ac2-b09d-44bf-a8c8-46f872e990e4", thumbnailSrc: null },
      { 
        id: "hdr", 
        label: "HDR Skybox 3", 
        src: "https://firebasestorage.googleapis.com/v0/b/arshades-7e18a.appspot.com/o/hdr%2FVTO_Segmentation_HDR%2Fumhlanga_sunrise_2k.hdr?alt=media&token=bd78f87f-6a05-430e-a3d4-7d42aac318af",
        thumbnailSrc: null
      }
    ];
    
    // Stato dell'effetto attivo
    this.activeBgEffect = null;
    this.lastBgEffect = null;

    this.onRotationChangeCallback = null;
    this.onThumbnailsProcessedCallback = null; // Callback per notificare il completamento delle thumbnail
    this.callbackPerRichiestaPermesso = null; // Rinominato da onPermissionNeeded per chiarezza

    // Risorse per background standard
    this.bgImg = null;
    this.bgCanvas = null;
    this.bgCtx = null;
    this.bgReady = false;
    this.loadingHDR = false;
    
    // Rilevamento mobile
    this.isMobile = this.detectMobile();
    this.isSafari = this.detectSafari();

    // Sistema skybox immersiva (solo mobile)
    this.immersiveSkyboxRenderer = null;
    this.immersiveSkyboxScene = null;
    this.immersiveSkyboxCamera = null;
    this.immersiveSkyboxGeometry = null;
    this.immersiveSkyboxMaterial = null;
    this.immersiveSkyboxMesh = null;
    this.immersiveSkyboxCanvas = null;
    
    // Sistema skybox standard (fallback desktop e generazione thumbnail)
    this.standardSkyboxRenderer = null;
    this.standardSkyboxScene = null;
    this.standardSkyboxCamera = null;
    this.standardSkyboxCanvas = null;
    
    // Stato orientamento
    this.isOrientationActive = false;
    this.orientationPermissionGranted = false;
    this.needsPermissionRequest = false;
    
    this.currentHDRTexture = null; 
    this.currentLoadedHDRSrc = null; 

    // Stato rotazione per mobile
    this.rotationState = {
      currentAlpha: 0,
      targetAlpha: 0,
      lastRawAlpha: null,
      calibrationOffset: 0
    };
    
    // Configurazione base
    this.config = {
      desktop: {
        flipY: true,
        rotationX: 0,
        rotationY: 0,
        rotationZ: 0
      },
      mobile: {
        flipY: true,  
        rotationX: 0,  
        rotationY: 0,           
        rotationZ: 0
      }
    };
    
    this.initializeCanvases(); // Deve essere chiamato prima di _generateAndStoreAllThumbnails
    this._generateAndStoreAllThumbnails().then(() => {
        //console.log("BackgroundManager: Tutte le thumbnail HDR sono state generate (o tentate).");
        if (this.onThumbnailsProcessedCallback) {
            this.onThumbnailsProcessedCallback();
        }
    }).catch(error => {
        console.error("BackgroundManager: Errore durante la generazione delle thumbnail HDR:", error);
         if (this.onThumbnailsProcessedCallback) { // Notifica anche in caso di errore per sbloccare la UI
            this.onThumbnailsProcessedCallback();
        }
    });

    if (this.isMobile) {
      this.initializeImmersiveSystem();
    }
  }

  // Metodo per registrare il callback di richiesta permesso
  setPermissionNeededCallback(callback) {
    this.callbackPerRichiestaPermesso = callback;
  }
  
  // Metodo per registrare il callback per thumbnail pronte
  setOnThumbnailsProcessed(callback) {
    this.onThumbnailsProcessedCallback = callback;
  }
  
async _generateAndStoreAllThumbnails() {
    if (!this.standardSkyboxRenderer || !this.standardSkyboxCanvas) {
        console.error("BackgroundManager: Renderer standard non inizializzato, impossibile generare thumbnail.");
        return;
    }

    const thumbnailWidth = 128; // Piccola dimensione per le thumbnail
    const thumbnailHeight = 64; // Mantenere l'aspect ratio degli equirectangular se possibile, o usare this.height/this.width

    // Salva e ripristina dimensioni originali del canvas standard
    const originalWidth = this.standardSkyboxCanvas.width;
    const originalHeight = this.standardSkyboxCanvas.height;
    
    this.standardSkyboxRenderer.setSize(thumbnailWidth, thumbnailHeight);
    this.standardSkyboxCamera.aspect = thumbnailWidth / thumbnailHeight;
    this.standardSkyboxCamera.updateProjectionMatrix();


    for (let i = 0; i < this.bgEffects.length; i++) {
        const effect = this.bgEffects[i];
        if (effect.id === 'hdr' && effect.src) {
            try {
                //console.log(`BackgroundManager: Generazione thumbnail per: ${effect.label}`);
                const texture = await new Promise((resolve, reject) => {
                    new RGBELoader().load(effect.src, resolve, undefined, (err) => {
                        console.error(`BackgroundManager: Errore caricamento HDR per thumbnail ${effect.label}:`, err);
                        reject(err);
                    });
                });
                texture.mapping = THREE.EquirectangularReflectionMapping;

                const pmremGenerator = new THREE.PMREMGenerator(this.standardSkyboxRenderer);
                pmremGenerator.compileEquirectangularShader();
                
                const envMap = pmremGenerator.fromEquirectangular(texture).texture;

                const originalBackground = this.standardSkyboxScene.background;
                const originalFog = this.standardSkyboxScene.fog;

                this.standardSkyboxScene.background = envMap;
                this.standardSkyboxScene.fog = null; // No fog per thumbnail

                this.standardSkyboxRenderer.render(this.standardSkyboxScene, this.standardSkyboxCamera);
                
                const pngDataUrl = this.standardSkyboxCanvas.toDataURL('image/png');
                this.bgEffects[i].thumbnailSrc = pngDataUrl;
                //console.log(`BackgroundManager: Thumbnail generata per: ${effect.label}`);

                // Cleanup
                this.standardSkyboxScene.background = originalBackground; // Ripristina
                this.standardSkyboxScene.fog = originalFog; // Ripristina
                texture.dispose();
                if (envMap) envMap.dispose();
                pmremGenerator.dispose();

            } catch (error) {
                console.error(`BackgroundManager: Fallimento generazione thumbnail per ${effect.label}:`, error);
                // Potresti impostare una thumbnail di errore placeholder
                this.bgEffects[i].thumbnailSrc = null; // o un URL a un'immagine di errore
            }
        }
    }
    // Ripristina le dimensioni originali del renderer e del canvas
    this.standardSkyboxRenderer.setSize(originalWidth, originalHeight);
    this.standardSkyboxCamera.aspect = originalWidth / originalHeight;
    this.standardSkyboxCamera.updateProjectionMatrix();
    // Potrebbe essere necessario un render per aggiornare il canvas principale se era in uso
    if (this.standardSkyboxScene.background) {
        this.standardSkyboxRenderer.render(this.standardSkyboxScene, this.standardSkyboxCamera);
    }
}


  detectSafari() {
    const ua = navigator.userAgent.toLowerCase();
    return ua.indexOf('safari') > -1 && ua.indexOf('chrome') === -1;
  }

  detectMobile() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  }

setOnRotationChange(callback) {
  this.onRotationChangeCallback = callback;
}

  initializeCanvases() {
    this.bgCanvas = document.createElement("canvas");
    this.bgCanvas.width = this.width;
    this.bgCanvas.height = this.height;
    this.bgCtx = this.bgCanvas.getContext("2d");

    this.initStandardSkybox();
    
    if (this.isMobile) {
      this.initImmersiveSkybox();
    }
  }

  initStandardSkybox() {
    this.standardSkyboxCanvas = document.createElement('canvas');
    this.standardSkyboxCanvas.width = this.width;
    this.standardSkyboxCanvas.height = this.height;
    
    this.standardSkyboxRenderer = new THREE.WebGLRenderer({
      canvas: this.standardSkyboxCanvas,
      alpha: false, // Per thumbnail, potrebbe essere true se si vuole trasparenza, ma per skybox false è ok
      preserveDrawingBuffer: true, // Necessario per toDataURL
      powerPreference: 'low-power', // Per thumbnail generation, high-performance non è critico
      antialias: false // Per thumbnail, antialias non è strettamente necessario
    });
    
    this.standardSkyboxRenderer.setSize(this.width, this.height);
    this.standardSkyboxRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.standardSkyboxRenderer.toneMappingExposure = 1.0;
    this.standardSkyboxRenderer.outputEncoding = THREE.sRGBEncoding;
    this.standardSkyboxRenderer.setClearColor(0x000000, 1.0); // Sfondo nero di default
    
    this.standardSkyboxScene = new THREE.Scene();
    this.standardSkyboxCamera = new THREE.PerspectiveCamera(75, this.width / this.height, 0.1, 1000); // FOV 75 o 90 per thumbnail
    this.standardSkyboxCamera.position.set(0, 0, 0);
  }

  initImmersiveSkybox() {
    this.immersiveSkyboxCanvas = document.createElement('canvas');
    this.immersiveSkyboxCanvas.width = this.width;
    this.immersiveSkyboxCanvas.height = this.height;
    
    this.immersiveSkyboxRenderer = new THREE.WebGLRenderer({
      canvas: this.immersiveSkyboxCanvas,
      alpha: false,
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance'
    });
    
    this.immersiveSkyboxRenderer.setSize(this.width, this.height);
    this.immersiveSkyboxRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.immersiveSkyboxRenderer.toneMappingExposure = 1.0;
    this.immersiveSkyboxRenderer.outputEncoding = THREE.sRGBEncoding;
    
    this.immersiveSkyboxScene = new THREE.Scene();
    
    this.immersiveSkyboxCamera = new THREE.PerspectiveCamera(
      75, 
      this.width / this.height,
      0.1,
      1000
    );
    this.immersiveSkyboxCamera.position.set(0, 0, 0);
    
    //console.log("Sistema immersivo mobile inizializzato");
  }

  async initializeImmersiveSystem() {
    if (!this.isMobile) return;
    
    try {
      if (!window.DeviceOrientationEvent) {
        //console.log("Device Orientation non supportato");
        this.orientationPermissionGranted = false;
        this.needsPermissionRequest = false;
        return;
      }
      
      this.orientationPermissionGranted = false;
      this.needsPermissionRequest = true;
      
      //console.log('Mobile device rilevato - richiesta permesso necessaria per HDR immersivo');
      
    } catch (error) {
      //console.log("Errore inizializzazione sistema immersivo:", error);
      this.orientationPermissionGranted = false;
      this.needsPermissionRequest = false;
    }
  }
  
  testDeviceOrientation() {
    return new Promise(resolve => {
      const handler = e => {
        if (e.alpha != null) {
          window.removeEventListener('deviceorientation', handler);
          resolve(true);
        }
      };
      window.addEventListener('deviceorientation', handler);
      
      setTimeout(() => {
        window.removeEventListener('deviceorientation', handler);
        resolve(false);
      }, 1000);
    });
  }

  async requestOrientationPermission() {
    if (!this.isMobile) return false;
    
    try {
      //console.log('Richiesta permesso orientamento...');
      
      if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        const response = await DeviceOrientationEvent.requestPermission();
        this.orientationPermissionGranted = response === 'granted';
      } else {
        this.orientationPermissionGranted = await this.testDeviceOrientation();
      }
      
      if (this.orientationPermissionGranted) {
        //console.log('✅ BackgroundManager: Permesso orientamento concesso');
        this.needsPermissionRequest = false; 
        this.setupOrientationListener();

        if (this.isHDREffect()) { 
          this.activateImmersiveMode(); 
        }
      } else {
        //console.log('❌ BackgroundManager: Permesso orientamento negato');
      }
      return this.orientationPermissionGranted;
      
    } catch (error) {
      console.error('BackgroundManager: Errore richiesta permesso orientamento:', error);
      this.orientationPermissionGranted = false; 
      return false;
    }
  }

  setupOrientationListener() {
    let lastRotationUpdate = 0;
    const ROTATION_UPDATE_INTERVAL = 16; 

    const SMOOTHING = 0.50; 
    const THRESHOLD = 0.05;  
    
    const handleOrientation = (event) => {
      if (!this.isOrientationActive || !this.isMobile) return;
      if (event.alpha === null || event.alpha === undefined) return;
      
      const rawAlpha = event.alpha;
      
      if (this.rotationState.lastRawAlpha === null) {
        this.rotationState.lastRawAlpha = rawAlpha;
        this.rotationState.calibrationOffset = rawAlpha;
        return;
      }
      
      let deltaAlpha = rawAlpha - this.rotationState.lastRawAlpha;
      
      if (deltaAlpha > 180) deltaAlpha -= 360;
      else if (deltaAlpha < -180) deltaAlpha += 360;
      
      if (Math.abs(deltaAlpha) > THRESHOLD && Math.abs(deltaAlpha) < 100) {
        this.rotationState.targetAlpha += deltaAlpha;
      }
      
      this.rotationState.lastRawAlpha = rawAlpha;
      
      const diff = this.rotationState.targetAlpha - this.rotationState.currentAlpha;
      this.rotationState.currentAlpha += diff * SMOOTHING;

      const now = performance.now();
      if (now - lastRotationUpdate > ROTATION_UPDATE_INTERVAL) {
          this.updateImmersiveCamera();
          lastRotationUpdate = now;
      }
    };
    
    window.addEventListener('deviceorientation', handleOrientation, { passive: true });
    
    window.addEventListener('orientationchange', () => {
      setTimeout(() => {
        this.rotationState.lastRawAlpha = null;
        this.autoCalibrate();
      }, 100);
    });
    
    //console.log("Listener orientamento configurato");
  }
  
  updateImmersiveCamera() {
    if (!this.immersiveSkyboxCamera) return;
    
    const rotationRad = THREE.MathUtils.degToRad(-this.rotationState.currentAlpha);
    this.immersiveSkyboxCamera.rotation.set(0, rotationRad, 0);
  
    if (this.onRotationChangeCallback) {
        this.onRotationChangeCallback(rotationRad);
    }
    
    this.renderImmersiveSkybox();
  }

  getCurrentRotation() {
    return THREE.MathUtils.degToRad(-this.rotationState.currentAlpha);
  }
  
  autoCalibrate() {
    if (this.isOrientationActive && this.rotationState) {
      this.rotationState.currentAlpha = 0;
      this.rotationState.targetAlpha = 0;
      //console.log("Calibrazione completata");
    }
  }

  getImmersiveStatus() {
    const status = {
      isMobile: this.isMobile,
      orientationSupported: !!window.DeviceOrientationEvent,
      permissionGranted: this.orientationPermissionGranted,
      needsPermissionRequest: this.needsPermissionRequest,
      needsUserInteraction: this.isMobile && this.needsPermissionRequest && !this.orientationPermissionGranted,
      isActive: this.isOrientationActive,
      isHDRActive: this.isHDREffect()
    };
    return status;
  }

  renderImmersiveSkybox() {
    if (this.immersiveSkyboxRenderer && this.immersiveSkyboxScene && this.immersiveSkyboxCamera) {
      this.immersiveSkyboxRenderer.render(this.immersiveSkyboxScene, this.immersiveSkyboxCamera);
    }
  }

  toggleBgEffect(index) {
    //console.log(`BackgroundManager: toggleBgEffect chiamato con index: ${index} (attuale active: ${this.activeBgEffect})`);
    const effectDetails = this.bgEffects[index];

    if (this.activeBgEffect === index) {
      //console.log(`BackgroundManager: Disattivazione effetto: ${effectDetails?.label}`);
      this.activeBgEffect = null;
      this.isOrientationActive = false; // Disattiva l'immersività se l'effetto viene tolto
      this.bgReady = false; // Forza ricaricamento se si riattiva lo stesso o altro
      return; // Esce presto se si disattiva l'effetto corrente
    }

    //console.log(`BackgroundManager: Attivazione effetto: ${effectDetails?.label}`);
    this.activeBgEffect = index; 

    if (effectDetails?.id === "hdr" && this.isMobile) {
      //console.log('BackgroundManager: Rilevato effetto HDR su mobile.');
      if (!this.orientationPermissionGranted) {
        //console.log('BackgroundManager: Permesso di orientamento non concesso. Richiesta necessaria.');
        if (this.callbackPerRichiestaPermesso) {
          this.callbackPerRichiestaPermesso();
        } else {
          console.warn("BackgroundManager: callbackPerRichiestaPermesso non è stato registrato.");
        }
        this.isOrientationActive = false; 
        // Non chiamare loadBg qui, aspetta il permesso o la decisione dell'utente
        // this.loadBg(); // Carica comunque in modalità standard se il permesso non è necessario o è desktop
      } else {
        //console.log('BackgroundManager: Permesso di orientamento concesso. Attivo modalità immersiva.');
        this.activateImmersiveMode(); 
        // this.loadBg(); // loadBg sarà chiamato da activateImmersiveMode o dopo
      }
    } else { // Effetti non HDR-mobile o su desktop
      this.isOrientationActive = false;
    //  this.loadBg(); // Carica l'effetto standard
    }
    // Chiamare loadBg qui dopo aver impostato activeBgEffect e gestito l'orientamento.
    // loadBg deciderà se ricaricare in base a lastBgEffect e bgReady.
    this.loadBg();
  }
  
  activateImmersiveMode() {
    // Questa funzione è chiamata o quando il permesso viene concesso MENTRE un HDR è attivo,
    // o quando un HDR viene selezionato e i permessi sono GIA' concessi.
    if (!this.isMobile || !this.orientationPermissionGranted) {
      console.warn("BackgroundManager: activateImmersiveMode chiamata senza essere su mobile o senza permessi.");
        this.isOrientationActive = false; // Assicurati che sia disattivato
      return;
    }
  
    const wasOrientationActive = this.isOrientationActive;
    this.isOrientationActive = true; 
    //console.log("🌍 BackgroundManager: Modalità immersiva attivata.");
  
    // Se la modalità immersiva è stata appena attivata (wasOrientationActive era false)
    // E un effetto HDR è attualmente selezionato E abbiamo una texture HDR caricata (currentHDRTexture)
    // allora dobbiamo riconfigurare la skybox per la modalità immersiva.
    if (!wasOrientationActive && this.isHDREffect() && this.currentHDRTexture) {
      //console.log("BackgroundManager: Riconfigurazione della skybox per modalità immersiva usando la texture HDR corrente.");
      this.setupImmersiveHDR(this.currentHDRTexture); 
       // Assicurati che il canvas principale venga aggiornato se getBackgroundCanvas non è chiamato subito
      if (this.bgCtx && this.immersiveSkyboxCanvas) {
        this.bgCtx.clearRect(0, 0, this.width, this.height);
        this.bgCtx.drawImage(this.immersiveSkyboxCanvas, 0, 0, this.width, this.height);
      }
      this.bgReady = true; // Segna come pronto in modalità immersiva
    } else if (this.isHDREffect() && !this.currentHDRTexture) {
      // Se la modalità immersiva è attiva, ma non c'è una texture HDR caricata (es. primo avvio con permessi)
      // loadBg dovrebbe gestire il caricamento.
      //console.log("BackgroundManager: Modalità immersiva attiva, ma nessuna texture HDR corrente. loadBg gestirà il caricamento.");
      this.bgReady = false; // Forza ricaricamento
      this.lastBgEffect = -999; // Invalida l'ultimo effetto per forzare loadBg
      this.loadBg();
    } else if (!this.isHDREffect()) {
      // Se la modalità immersiva è stata attivata ma l'effetto corrente non è HDR, disattivala
      //console.log("BackgroundManager: Modalità immersiva attivata ma l'effetto non è HDR. Disattivazione.");
      this.isOrientationActive = false;
    }

    setTimeout(() => this.autoCalibrate(), 500);
  }

async loadHDRSkybox(hdrUrl) {
    return new Promise((resolve, reject) => {
      const loader = new RGBELoader();
      loader.load(
        hdrUrl,
        (texture) => {
          //console.log("BackgroundManager: HDR caricato da URL:", hdrUrl);
          texture.mapping = THREE.EquirectangularReflectionMapping;
          this.currentHDRTexture = texture; 
          this.currentLoadedHDRSrc = hdrUrl; // Aggiorna l'URL dell'HDR caricato

          if (this.isMobile && this.orientationPermissionGranted && this.isOrientationActive) {
            //console.log("BackgroundManager: Setup HDR per modalità immersiva mobile.");
            this.setupImmersiveHDR(this.currentHDRTexture);
            resolve(this.immersiveSkyboxCanvas);
          } else {
            //console.log("BackgroundManager: Setup HDR per modalità standard (desktop/mobile senza permessi/orientamento).");
            this.setupStandardHDR(this.currentHDRTexture);
            resolve(this.standardSkyboxCanvas);
          }
        },
        undefined,
        (error) => {
          console.error("BackgroundManager: Errore caricamento HDR:", error);
          this.currentHDRTexture = null; 
          this.currentLoadedHDRSrc = null;
          reject(error);
        }
      );
    });
  }

  setupImmersiveHDR(texture) {
    if (!this.immersiveSkyboxRenderer || !this.immersiveSkyboxScene || !this.immersiveSkyboxCamera) {
        console.error("BackgroundManager: Sistema immersivo non completamente inizializzato per setupImmersiveHDR.");
        return;
    }
    texture.flipY = this.config.mobile.flipY;
    
    if (this.immersiveSkyboxMesh) {
      this.immersiveSkyboxScene.remove(this.immersiveSkyboxMesh);
      if (this.immersiveSkyboxMesh.material) {
          if (this.immersiveSkyboxMesh.material.map) this.immersiveSkyboxMesh.material.map.dispose();
          this.immersiveSkyboxMesh.material.dispose();
      }
      if (this.immersiveSkyboxMesh.geometry) this.immersiveSkyboxMesh.geometry.dispose();
    }
    
    // Geometria sfera grande per immersione
    this.immersiveSkyboxGeometry = new THREE.SphereGeometry(500, 128, 64); // Aumentata segmentazione per qualità
    this.immersiveSkyboxMaterial = new THREE.MeshBasicMaterial({
      map: texture,
      side: THREE.BackSide,
      fog: false, // No fog nella skybox
      depthWrite: false, // Ottimizzazioni per skybox
      depthTest: false  // Ottimizzazioni per skybox
    });

    this.immersiveSkyboxMesh = new THREE.Mesh(this.immersiveSkyboxGeometry, this.immersiveSkyboxMaterial);
    this.immersiveSkyboxMesh.position.set(0, 0, 0);
    // La rotazione della mesh skybox è solitamente (0,0,0) o sincronizzata con la camera se necessario,
    // ma per l'orientamento del device, ruotiamo la camera.
    // this.immersiveSkyboxMesh.rotation.set(
    //     THREE.MathUtils.degToRad(this.config.mobile.rotationX),
    //     THREE.MathUtils.degToRad(this.config.mobile.rotationY),
    //     THREE.MathUtils.degToRad(this.config.mobile.rotationZ)
    // );
    this.immersiveSkyboxScene.add(this.immersiveSkyboxMesh);
    
    // Non resettare la rotazione della camera qui, è gestita da updateImmersiveCamera
    // this.immersiveSkyboxCamera.rotation.set(0,0,0); 
    this.renderImmersiveSkybox();
    //console.log("BackgroundManager: Skybox immersiva HDR configurata e renderizzata.");
  }
 
  setupStandardHDR(texture) {
    if (!this.standardSkyboxRenderer || !this.standardSkyboxScene || !this.standardSkyboxCamera) {
        console.error("BackgroundManager: Sistema standard non completamente inizializzato per setupStandardHDR.");
        return;
    }
    texture.flipY = this.config.desktop.flipY; // O configurazione specifica per standard
    
    const pmremGenerator = new THREE.PMREMGenerator(this.standardSkyboxRenderer);
    pmremGenerator.compileEquirectangularShader();
    
    const envMap = pmremGenerator.fromEquirectangular(texture).texture;
    if (this.standardSkyboxScene.background && this.standardSkyboxScene.background.dispose) {
        this.standardSkyboxScene.background.dispose(); // Libera la vecchia env map se presente
    }
    this.standardSkyboxScene.background = envMap;
    // Applica rotazioni statiche se definite per la modalità standard/desktop
    // this.standardSkyboxScene.rotation.set(
    //     THREE.MathUtils.degToRad(this.config.desktop.rotationX),
    //     THREE.MathUtils.degToRad(this.config.desktop.rotationY),
    //     THREE.MathUtils.degToRad(this.config.desktop.rotationZ)
    // );
    
    this.standardSkyboxRenderer.render(this.standardSkyboxScene, this.standardSkyboxCamera);
    pmremGenerator.dispose(); // Pulisce il PMREMGenerator dopo l'uso
    //console.log("BackgroundManager: Skybox standard HDR configurata e renderizzata.");
  }

  async loadBg() {
    // Caso 1: Nessun effetto attivo
    if (this.activeBgEffect === null) {
        //console.log("BackgroundManager: loadBg - Nessun effetto attivo, pulizia background.");
        this.bgCtx.clearRect(0, 0, this.width, this.height); // Pulisce il canvas principale
        this.bgReady = false; // Non c'è un background pronto
        this.lastBgEffect = null; // Resetta l'ultimo effetto
        if (this.standardSkyboxScene) this.standardSkyboxScene.background = null; // Rimuove bg da three.js standard
        if (this.immersiveSkyboxMesh && this.immersiveSkyboxScene) { // Rimuove bg da three.js immersivo
             this.immersiveSkyboxScene.remove(this.immersiveSkyboxMesh);
             // Non fare dispose qui se la texture potrebbe essere riutilizzata
        }
        this.currentHDRTexture = null; // Non c'è più una texture HDR attiva
        this.currentLoadedHDRSrc = null;
        return;
    }

    const effectToLoadIndex = this.activeBgEffect;
    const effect = this.bgEffects[effectToLoadIndex];

    // Caso 2: Effetto non cambiato e già pronto (considerando anche l'URL per HDR)
    if (this.lastBgEffect === effectToLoadIndex && this.bgReady) {
        if (effect.id === 'hdr' && effect.src !== this.currentLoadedHDRSrc) {
            // L'indice è lo stesso, ma l'URL sorgente dell'HDR è cambiato (improbabile con la logica attuale, ma per sicurezza)
            //console.log("BackgroundManager: loadBg - Indice effetto HDR uguale, ma SRC cambiato. Ricaricamento forzato.");
        } else {
            //console.log("BackgroundManager: loadBg - Effetto non cambiato e già pronto, skip.");
            return;
        }
    }
    
    //console.log(`BackgroundManager: loadBg - Caricamento effetto: ${effect?.label}`);
    this.bgReady = false; // Inizia il caricamento

    if (effect?.id === "image" && effect?.src) { // Assumendo che tu abbia un metodo per questo
        // await this.loadImageBackground(effect.src); // Implementa o adatta
        //console.log("BackgroundManager: loadBg - Caricamento immagine background (da implementare).");
        // Per ora, simuliamo:
        this.bgCtx.clearRect(0, 0, this.width, this.height);
        this.bgCtx.fillStyle = 'grey'; // Placeholder
        this.bgCtx.fillRect(0, 0, this.width, this.height);
        this.bgCtx.fillStyle = 'white';
        this.bgCtx.fillText("Image: " + effect.label, 10, 20);
        this.bgReady = true;
    } else if (effect?.id === "hdr" && effect?.src) {
        await this.loadHDRBackground(effect.src); // Questo gestirà il disegno su bgCanvas
    } else if (effect?.id === "blur") {
        //console.log("BackgroundManager: loadBg - Attivazione effetto blur.");
        // Il blur di solito è applicato sopra il contenuto della webcam,
        // quindi this.bgCanvas potrebbe non essere usato o essere trasparente/nero.
        // Se il blur deve essere un "background" visibile, disegnalo qui.
        this.bgCtx.clearRect(0, 0, this.width, this.height);
        // Esempio: sfondo nero per il blur, o potrebbe essere gestito esternamente
        // this.bgCtx.fillStyle = 'rgba(0,0,0,0.5)'; 
        // this.bgCtx.fillRect(0,0,this.width, this.height);
        this.bgReady = true; // Il "background" per il blur è pronto (anche se potrebbe essere solo uno stato)
    } else {
        console.warn("BackgroundManager: loadBg - Tipo di effetto non gestito o sorgente mancante.");
        this.bgCtx.clearRect(0, 0, this.width, this.height); // Pulisce per sicurezza
    }

    this.lastBgEffect = effectToLoadIndex; // Aggiorna l'ultimo effetto caricato alla fine
    // bgReady è impostato all'interno di loadHDRBackground o altri caricatori.
}
  
  async loadHDRBackground(hdrSrc) {
    if (this.loadingHDR && this.currentLoadedHDRSrc === hdrSrc) {
      //console.log("BackgroundManager: Caricamento HDR già in corso per lo stesso SRC, skip.");
      return;
    }
    // Se l'HDR è già caricato (currentHDRTexture esiste e l'URL corrisponde) E la modalità (immersiva/standard) è corretta,
    // potremmo non aver bisogno di ricaricare da zero, ma solo di ridisegnare o ri-settare.
    if (this.currentHDRTexture && this.currentLoadedHDRSrc === hdrSrc && this.bgReady) {
        // Verifica se la modalità corrente (immersiva/standard) corrisponde a quella per cui l'HDR è stato preparato.
        const needsImmersive = this.isMobile && this.orientationPermissionGranted && this.isOrientationActive;
        const lastCanvasSource = this.bgEffects[this.lastBgEffect]?.canvasSource; // Hypothetical property

        // Questo check diventa complesso. loadHDRSkybox gestisce già la logica di setup corretta.
        // Il problema è evitare di ricaricare la *texture* se già disponibile.
        //console.log("BackgroundManager: HDR SRC non cambiato e bgReady. Verifico se serve riconfigurazione.")

        // Se la texture è la stessa, ma forse la modalità è cambiata (es. da standard a immersiva)
        // loadHDRSkybox si occuperà di usare this.currentHDRTexture e fare il setup corretto.
    }


    this.loadingHDR = true;
    // currentLoadedHDRSrc viene impostato DENTRO loadHDRSkybox al successo del caricamento texture.
    // Lo impostiamo qui per il check this.loadingHDR && this.currentLoadedHDRSrc === hdrSrc
    const previousLoadedHDRSrc = this.currentLoadedHDRSrc; // Salva per eventuale ripristino in caso di errore
    this.currentLoadedHDRSrc = hdrSrc;


    try {
      // Se la texture è già caricata e corrisponde all'URL richiesto, non la ricarichiamo da rete.
      // loadHDRSkybox la userà direttamente per il setup.
      let sourceCanvasForBg;
      if (this.currentHDRTexture && previousLoadedHDRSrc === hdrSrc) {
          //console.log("BackgroundManager: Utilizzo texture HDR pre-caricata per", hdrSrc);
          // Decide quale setup usare BASANDOSI SULLO STATO ATTUALE
          if (this.isMobile && this.orientationPermissionGranted && this.isOrientationActive) {
            this.setupImmersiveHDR(this.currentHDRTexture);
            sourceCanvasForBg = this.immersiveSkyboxCanvas;
          } else {
            this.setupStandardHDR(this.currentHDRTexture);
            sourceCanvasForBg = this.standardSkyboxCanvas;
          }
      } else {
          // La texture non è caricata o l'URL è diverso, quindi caricala da rete.
          sourceCanvasForBg = await this.loadHDRSkybox(hdrSrc);
      }


      this.bgCtx.clearRect(0, 0, this.width, this.height);
      this.bgCtx.drawImage(sourceCanvasForBg, 0, 0, this.width, this.height);
      this.bgReady = true;
      //console.log("BackgroundManager: Sfondo HDR disegnato su bgCanvas principale.");
    } catch (error) {
      console.error("BackgroundManager: Errore nel caricamento o setup dell'HDR:", error);
      this.bgReady = false;
      this.currentLoadedHDRSrc = previousLoadedHDRSrc; // Ripristina se il caricamento fallisce
      this.currentHDRTexture = null; // Non c'è una texture valida
    } finally {
      this.loadingHDR = false;
    }
  }
  
  getBackgroundCanvas() {
    // Se la modalità immersiva è attiva per un effetto HDR, restituisce il canvas immersivo.
    // Il rendering della camera immersiva viene aggiornato da updateImmersiveCamera().
    if (this.isOrientationActive && this.isMobile && this.isHDREffect() && this.immersiveSkyboxCanvas) {
     // this.renderImmersiveSkybox(); // Assicurati che sia aggiornato, anche se updateImmersiveCamera dovrebbe farlo
      return this.immersiveSkyboxCanvas;
    }
    // Altrimenti, restituisce il canvas di background standard (bgCanvas)
    // che è stato aggiornato da loadBg (o loadHDRBackground).
    return this.bgCanvas;
  }
  
  isHDREffect() {
    if (this.activeBgEffect === null || this.activeBgEffect < 0 || this.activeBgEffect >= this.bgEffects.length) return false;
    return this.bgEffects[this.activeBgEffect]?.id === "hdr";
  }

  isEffectActive() {
    return this.activeBgEffect !== null;
  }
  
  isBlurEffect() {
    if (this.activeBgEffect === null || this.activeBgEffect < 0 || this.activeBgEffect >= this.bgEffects.length) return false;
    return this.bgEffects[this.activeBgEffect]?.id === "blur"; // Controlla l'id invece dell'indice
  }
  
  isBackgroundReady() {
    return this.bgReady;
  }
  
  getEffects() {
    return this.bgEffects; // Ora include thumbnailSrc (eventualmente null se non ancora generato o non HDR)
  }
  
  getActiveEffect() {
    return this.activeBgEffect;
  }

  dispose() {
    //console.log("BackgroundManager: Disposing resources...");
    this.isOrientationActive = false;
    // Rimuovi listener di orientamento se presenti
    // window.removeEventListener('deviceorientation', handleOrientation); // handleOrientation non è nello scope qui
    // Sarebbe meglio salvare il riferimento all'handler per rimuoverlo. Per ora, omettiamo.
    
    if (this.standardSkyboxRenderer) {
        this.standardSkyboxRenderer.dispose();
        this.standardSkyboxRenderer = null;
    }
    if (this.standardSkyboxScene) {
        if(this.standardSkyboxScene.background) this.standardSkyboxScene.background.dispose();
        // TODO: iterare e disporre geometrie/materiali nella scena standard se aggiunti manualmente
        this.standardSkyboxScene = null;
    }
    if (this.standardSkyboxCanvas) this.standardSkyboxCanvas = null;
    if (this.standardSkyboxCamera) this.standardSkyboxCamera = null;


    if (this.immersiveSkyboxRenderer) {
        this.immersiveSkyboxRenderer.dispose();
        this.immersiveSkyboxRenderer = null;
    }
    if (this.immersiveSkyboxScene) {
        if (this.immersiveSkyboxMesh) {
            this.immersiveSkyboxScene.remove(this.immersiveSkyboxMesh);
            if (this.immersiveSkyboxMesh.material) {
                if (this.immersiveSkyboxMesh.material.map) this.immersiveSkyboxMesh.material.map.dispose();
                this.immersiveSkyboxMesh.material.dispose();
            }
            if (this.immersiveSkyboxMesh.geometry) this.immersiveSkyboxMesh.geometry.dispose();
            this.immersiveSkyboxMesh = null;
        }
        this.immersiveSkyboxScene = null;
    }
    if (this.immersiveSkyboxGeometry) { // Anche se referenziato dalla mesh, per sicurezza
        this.immersiveSkyboxGeometry.dispose();
        this.immersiveSkyboxGeometry = null;
    }
    if (this.immersiveSkyboxMaterial) { // Anche se referenziato dalla mesh
        if (this.immersiveSkyboxMaterial.map) this.immersiveSkyboxMaterial.map.dispose();
        this.immersiveSkyboxMaterial.dispose();
        this.immersiveSkyboxMaterial = null;
    }
    if (this.immersiveSkyboxCanvas) this.immersiveSkyboxCanvas = null;
    if (this.immersiveSkyboxCamera) this.immersiveSkyboxCamera = null;

    if (this.currentHDRTexture) {
        this.currentHDRTexture.dispose();
        this.currentHDRTexture = null;
    }
    
    if (this.bgImg) this.bgImg = null; // Se carichi immagini standard
    if (this.bgCanvas) this.bgCanvas = null; // Canvas 2D principale
    if (this.bgCtx) this.bgCtx = null;
    
    //console.log("BackgroundManager disposed");
  }
}