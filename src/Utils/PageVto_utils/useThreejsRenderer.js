// useEffectRenderer.js - AGGIORNATO con integrazione HDR

import { useState, useEffect } from "react";
import EffectRenderer from "../ThreejsRenderer";
import { FilesetResolver, FaceLandmarker } from "@mediapipe/tasks-vision";
import { setConsent } from "../cookiesUtilities";
import { BackgroundManager } from "./BackgroundManager";
import { SegmentationProcessor } from "./SegmentationProcessor";


let activeBgEffect = null;

let globalBackgroundManager = null;
let globalEffectRenderer = null;

export function changeBg(index) {
  if (globalBackgroundManager) {
    // Delega completamente a BackgroundManager
    globalBackgroundManager.toggleBgEffect(index); 
  }
}


export function useEffectRenderer({
  canvasRef,
  webcamRef,
  selectedVariant,
  selectedIndex,
  dataConsumption,
  brandData,
  setLoadingScene,
  setWidthOutPeople,
  setPermisionPolicy,
  setIsModalOpen,
  setIsFirstPhoto,
  setTakePhoto,
  VIDEO_WIDTH,
  VIDEO_HEIGHT,
  glassesData,
  setWindowsWidth,
  setWindowsHeight,
}) {
  const [effectRenderer, setEffectRenderer] = useState(null);
  const [backgroundManagerInstance, setBackgroundManagerInstance] = useState(null); 

  let countData = 0;
  let faceLandmarker = null;
  let landmarkerReady = false;

  async function prepareLandmarker() {
    if (landmarkerReady) return faceLandmarker;

    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
    );
    faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath:
          "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
      },
      runningMode: "VIDEO",
      numFaces: 1,
      outputFacialTransformationMatrixes: true,
      outputFaceBlendshapes: false,
    });
    landmarkerReady = true;
    return faceLandmarker;
  }

  async function handleVideoLoad(videoNode) {
    await prepareLandmarker();
  
    let video = videoNode.target || videoNode;
    video.play();
  
    if (video.readyState !== 4) return;
  
    const track = webcamRef.current?.stream?.getVideoTracks()[0];
    const canvas = canvasRef.current;
  
    if (!track) return;
  
    const originalWidth = video.clientWidth;
    const originalHeight = video.clientHeight;
  
    setWindowsWidth(originalWidth);
    setWindowsHeight(originalHeight);
  
    const bgManager = new BackgroundManager(originalWidth, originalHeight);
    globalBackgroundManager = bgManager; 
    setBackgroundManagerInstance(bgManager); 
  
    
    const PROCESSING_WIDTH = Math.floor(originalWidth * 0.5);
    const PROCESSING_HEIGHT = Math.floor(originalHeight * 0.5);
    
    const segProcessor = new SegmentationProcessor(
      originalWidth, 
      originalHeight, 
      PROCESSING_WIDTH, 
      PROCESSING_HEIGHT
    );
  
    const effectRenderer = new EffectRenderer(canvas, {
      width: originalWidth,
      height: originalHeight,
    });
  
    effectRenderer.connectBackgroundManager(bgManager);
    
    globalEffectRenderer = effectRenderer;
    
    setEffectRenderer(effectRenderer);
  
    if (effectRenderer && glassesData) {
      effectRenderer.setCoeFF(
        glassesData.glasses_inclination_coeff,
        glassesData.glasses_y_coeff_android,
        glassesData.glasses_z_coeff_android
      );
    }
  
    if (countData === 0) {
      countData += 1;
    }
  
    const highResCanvas = document.createElement("canvas");
    const highResCtx = highResCanvas.getContext("2d", {
      willReadFrequently: true,
    });
    highResCanvas.width = originalWidth;
    highResCanvas.height = originalHeight;
  
    const processingCanvas = document.createElement("canvas");
    const processingCtx = processingCanvas.getContext("2d", {
      willReadFrequently: true,
    });
    processingCanvas.width = PROCESSING_WIDTH;
    processingCanvas.height = PROCESSING_HEIGHT;
    
    const outputCanvas = document.createElement("canvas");
    outputCanvas.width = originalWidth;
    outputCanvas.height = originalHeight;
    const outputCtx = outputCanvas.getContext("2d", {
      willReadFrequently: false,
    });
    
    let lastVideoTime = -1;
    let countNoFaces = 0;

  
  



    function detectionFrame() {
      // Static: ultimo risultato valido e visibilità modello
      if (typeof detectionFrame.lastValidResults === "undefined") {
        detectionFrame.lastValidResults = {
          faceLandmarks: [],
          scaleFactor: {
            x: originalWidth / PROCESSING_WIDTH,
            y: originalHeight / PROCESSING_HEIGHT,
          },
        };
      }
      if (typeof detectionFrame.modelVisible === "undefined") {
        detectionFrame.modelVisible = true; // Il modello parte visibile
      }
    
      // 1️⃣ Carica lo sfondo (se presente)
      if (bgManager) bgManager.loadBg();
    
      // 2️⃣ Salta frame se non necessario
      if (video.currentTime === lastVideoTime || !landmarkerReady) {
        requestAnimationFrame(detectionFrame);
        return;
      }
      lastVideoTime = video.currentTime;
    
      // 3️⃣ Mirrored frame su highResCanvas
      highResCtx.clearRect(0, 0, originalWidth, originalHeight);
      highResCtx.save();
      highResCtx.scale(-1, 1);
      highResCtx.drawImage(
        video,
        0,
        0,
        video.videoWidth || originalWidth,
        video.videoHeight || originalHeight,
        -originalWidth,
        0,
        originalWidth,
        originalHeight
      );
      highResCtx.restore();
    
      // 4️⃣ Ridimensiona per la segmentazione
      processingCtx.clearRect(0, 0, PROCESSING_WIDTH, PROCESSING_HEIGHT);
      processingCtx.drawImage(
        highResCanvas,
        0,
        0,
        originalWidth,
        originalHeight,
        0,
        0,
        PROCESSING_WIDTH,
        PROCESSING_HEIGHT
      );
    
      // 5️⃣ Rilevazione facciale
      const results = faceLandmarker.detectForVideo(
        processingCanvas,
        performance.now()
      );
    
      // 6️⃣ Segmentazione/background (se richiesto)
      if (bgManager && bgManager.isEffectActive()) {
        const segmentationSuccess = segProcessor.processFrame(
          highResCanvas,
          processingCanvas,
          outputCtx,
          bgManager
        );
        if (!segmentationSuccess) {
          outputCtx.clearRect(0, 0, originalWidth, originalHeight);
          outputCtx.drawImage(highResCanvas, 0, 0);
        }
      } else {
        outputCtx.clearRect(0, 0, originalWidth, originalHeight);
        outputCtx.drawImage(highResCanvas, 0, 0);
      }
    
      // 7️⃣ Rendering e visibilità modello 3D
      if (results?.faceLandmarks?.length) {
        // -- C'è un volto: assicurati che il modello sia visibile
        if (!detectionFrame.modelVisible && effectRenderer.model) {
          effectRenderer.model.visible = true;
          detectionFrame.modelVisible = true;
        }
    
        results.scaleFactor = {
          x: originalWidth / PROCESSING_WIDTH,
          y: originalHeight / PROCESSING_HEIGHT,
        };
        countNoFaces = 0;
        detectionFrame.lastValidResults = results; // Aggiorna ultimo risultato valido
        effectRenderer.render(results, outputCanvas);
        setLoadingScene(false);
      } else {
        // -- Nessun volto: nascondi modello (ma il video e il BG rimangono attivi)
        countNoFaces += 1;
        setWidthOutPeople(countNoFaces >= 200);
    
        if (detectionFrame.modelVisible && effectRenderer.model) {
          effectRenderer.model.visible = false;
          detectionFrame.modelVisible = false;
        }
    
        // Renderizza il frame senza modello 3D
        effectRenderer.render({
          faceLandmarks: [],
          scaleFactor: detectionFrame.lastValidResults.scaleFactor
        }, outputCanvas);
      }
    
      // 8️⃣ Loop
      requestAnimationFrame(detectionFrame);
    }
    
    requestAnimationFrame(detectionFrame);
  }

  useEffect(() => {
    return () => {
      if (globalBackgroundManager) {
        globalBackgroundManager.dispose();
        globalBackgroundManager = null;
      }
      
      if (globalEffectRenderer) {
        globalEffectRenderer.dispose();
        globalEffectRenderer = null;
      }
    };
  }, []);

  useEffect(() => {
    if (effectRenderer) {
      effectRenderer.setDataConsumption(dataConsumption);
    }
  }, [effectRenderer, dataConsumption]);

  useEffect(() => {
    if (canvasRef.current && selectedVariant && effectRenderer) {
      const canvas = canvasRef.current;

      if (effectRenderer.currentModelUrl !== selectedVariant ) {
        
        effectRenderer.setUrl(selectedVariant); // This will call loadModel internally and update effectRenderer.currentModelUrl
        // When a new model is loaded (selectedVariant changes),
        // the parent component SingleVto.js should handle resetting 'isClipped' state.
        // This typically happens in `handleSelectedGlasses` in SingleVto.js, which calls setIsClipped(false).
      } else {
        //console.log(`[useEffectRenderer] Model variant SAME (${selectedVariant}). Not reloading model, preserving animation state.`);
      }

      // Always update the positioning index, logo, and coefficients as these might change
      // even if the model URL is the same (e.g., slider move, or dynamic brand/glasses data).
      effectRenderer.setIndex(selectedIndex);
      effectRenderer.setBrandLogo(brandData?.url_logo);

      if (glassesData) { // Ensure glassesData is available
        effectRenderer.setCoeFF(
          glassesData.glasses_inclination_coeff,
          glassesData.glasses_y_coeff_android,
          glassesData.glasses_z_coeff_android
        );
      
      } else {
        const newEffectRenderer = new EffectRenderer(canvas, {
          width: VIDEO_WIDTH,
          height: VIDEO_HEIGHT,
        });
        
        if (globalBackgroundManager) {
          newEffectRenderer.connectBackgroundManager(globalBackgroundManager);
        }
        
        newEffectRenderer.setDataConsumption(dataConsumption);
        newEffectRenderer.loadModel(selectedVariant);
        setEffectRenderer(newEffectRenderer);
        newEffectRenderer.setBrandLogo(brandData?.url_logo);
        
        globalEffectRenderer = newEffectRenderer;
      }
    }
  }, [
    canvasRef,
    selectedVariant,
    effectRenderer,
    brandData,
    VIDEO_WIDTH,
    VIDEO_HEIGHT,
    selectedIndex,
  ]);

  const handleAcceptPolicy = () => {
    //console.log("handleAcceptPolicy - Salvando consenso");

    const consentSaved = setConsent(true);
    //console.log("handleAcceptPolicy - Consenso salvato:", consentSaved);

    if (effectRenderer) {
      effectRenderer.setPermisionPolicy(true);
    }

    setPermisionPolicy(true);
  };

  const handleSaveFrame = async () => {
    if (effectRenderer) {
      const result = await effectRenderer.saveFrame();
      setTakePhoto(result);
      setIsFirstPhoto(true);
      setIsModalOpen(true);
    }
  };

 
  const forceLoadHDR = async (hdrUrl) => {
    if (globalEffectRenderer) {
      try {
        const environmentMap = await globalEffectRenderer.forceLoadHDR(hdrUrl);
        //console.log("HDR forzato caricato:", hdrUrl, !!environmentMap);
        return environmentMap;
      } catch (error) {
        console.error("Errore nel caricamento HDR forzato:", error);
        return null;
      }
    }
  };
  
  const getHDRStatus = () => {
    if (globalEffectRenderer && globalBackgroundManager) {
      return {
        renderer: {
          currentHDR: globalEffectRenderer.currentHdrUrl,
          hasEnvironment: !!globalEffectRenderer.scene?.environment,
          cacheSize: globalEffectRenderer.hdrCache.size
        },
        background: {
          activeEffect: globalBackgroundManager.getActiveEffect(),
          isHDRActive: globalBackgroundManager.isHDREffect(),
          isMobile: globalBackgroundManager.isMobile,
          isImmersive: globalBackgroundManager.isOrientationActive
        }
      };
    }
    return null;
  };

  return {
    effectRenderer,
    handleVideoLoad,
    handleSaveFrame,
    handleAcceptPolicy,
    forceLoadHDR,
    getHDRStatus,
    backgroundManager: backgroundManagerInstance,
    debugHDR: () => {
      //console.log("=== DEBUG HDR INTEGRATION ===");
      //console.log("Status:", getHDRStatus());
      if (globalBackgroundManager?.debugOrientation) {
        globalBackgroundManager.debugOrientation();
      }
      //console.log("============================");
    }
  };
}


