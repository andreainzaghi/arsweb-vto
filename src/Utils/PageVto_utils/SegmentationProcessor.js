import { processVideoFrameSeg } from "../mediapipe_segmentation";


export class SegmentationProcessor {
  constructor(originalWidth, originalHeight, processingWidth, processingHeight) {
    this.originalWidth = originalWidth;
    this.originalHeight = originalHeight;
    this.processingWidth = processingWidth;
    this.processingHeight = processingHeight;
    
    this.PERSON_MASK_VALUE = 0; 
    
    this.initializeCanvases();
  }
  

  initializeCanvases() {
    this.maskSmall = document.createElement("canvas");
    this.maskSmall.width = this.processingWidth;
    this.maskSmall.height = this.processingHeight;
    this.msCtx = this.maskSmall.getContext("2d");
    
    this.maskBig = document.createElement("canvas");
    this.maskBig.width = this.originalWidth;
    this.maskBig.height = this.originalHeight;
    this.mbCtx = this.maskBig.getContext("2d");
    
    this.personLayer = document.createElement("canvas");
    this.personLayer.width = this.originalWidth;
    this.personLayer.height = this.originalHeight;
    this.pCtx = this.personLayer.getContext("2d");
    
    this.blurredCanvas = document.createElement("canvas");
    this.blurredCanvas.width = this.originalWidth;
    this.blurredCanvas.height = this.originalHeight;
    this.blurredCtx = this.blurredCanvas.getContext("2d");
  }
  
 
  performSegmentation(processingCanvas) {
    try {
      const segResults = processVideoFrameSeg(processingCanvas);
      
      if (!segResults?.categoryMask) {
        console.warn("Nessuna categoryMask disponibile dalla segmentazione");
        return null;
      }
      
      return segResults;
    } catch (error) {
      console.error("Errore durante la segmentazione:", error);
      return null;
    }
  }
  

  createPersonMask(segResults) {
    const maskArr = segResults.filteredMask || segResults.categoryMask.getAsUint8Array();
    const mW = segResults.categoryMask.width;
    const mH = segResults.categoryMask.height;
    
    this.msCtx.clearRect(0, 0, this.maskSmall.width, this.maskSmall.height);
    const mData = this.msCtx.createImageData(mW, mH);
    
    for (let i = 0; i < maskArr.length; i++) {
      mData.data[i * 4 + 3] = maskArr[i] === this.PERSON_MASK_VALUE ? 255 : 0;
    }
    this.msCtx.putImageData(mData, 0, 0);
    
    this.mbCtx.clearRect(0, 0, this.originalWidth, this.originalHeight);
    this.mbCtx.filter = "blur(3px)"; 
    this.mbCtx.drawImage(
      this.maskSmall,
      0,
      0,
      mW,
      mH,
      0,
      0,
      this.originalWidth,
      this.originalHeight
    );
    this.mbCtx.filter = "none";
  }
  
 
  extractPersonLayer(originalCanvas) {
    this.pCtx.clearRect(0, 0, this.originalWidth, this.originalHeight);
    this.pCtx.drawImage(originalCanvas, 0, 0);
    this.pCtx.globalCompositeOperation = "destination-in";
    this.pCtx.drawImage(this.maskBig, 0, 0);
    this.pCtx.globalCompositeOperation = "source-over";
  }
  

  createBlurredVersion(originalCanvas, blurAmount = 8) {
    this.blurredCtx.clearRect(0, 0, this.originalWidth, this.originalHeight);
    this.blurredCtx.filter = `blur(${blurAmount}px)`;
    this.blurredCtx.drawImage(originalCanvas, 0, 0);
    this.blurredCtx.filter = "none";
  }
  

  applyBlurEffect(originalCanvas, outputCtx) {
    this.createBlurredVersion(originalCanvas);
    
    outputCtx.clearRect(0, 0, this.originalWidth, this.originalHeight);
    outputCtx.drawImage(this.blurredCanvas, 0, 0);
    
    this.extractPersonLayer(originalCanvas);
    
    outputCtx.globalCompositeOperation = "source-over";
    outputCtx.drawImage(this.personLayer, 0, 0);
  }
  

  applyCustomBackground(originalCanvas, backgroundCanvas, outputCtx) {
    outputCtx.clearRect(0, 0, this.originalWidth, this.originalHeight);
    outputCtx.drawImage(backgroundCanvas, 0, 0);
    
    this.extractPersonLayer(originalCanvas);
    
    outputCtx.globalCompositeOperation = "source-over";
    outputCtx.drawImage(this.personLayer, 0, 0);
  }
  

  processFrame(originalCanvas, processingCanvas, outputCtx, backgroundManager) {
    if (!backgroundManager.isEffectActive()) {
      outputCtx.clearRect(0, 0, this.originalWidth, this.originalHeight);
      outputCtx.drawImage(originalCanvas, 0, 0);
      return true;
    }
    
    const segResults = this.performSegmentation(processingCanvas);
    
    if (!segResults) {
      console.warn("Segmentazione fallita, uso immagine originale");
      outputCtx.clearRect(0, 0, this.originalWidth, this.originalHeight);
      outputCtx.drawImage(originalCanvas, 0, 0);
      return false;
    }
    
    try {
      this.createPersonMask(segResults);
      
      if (backgroundManager.isBlurEffect()) {
        this.applyBlurEffect(originalCanvas, outputCtx);
      } else if (backgroundManager.isBackgroundReady()) {
        this.applyCustomBackground(
          originalCanvas, 
          backgroundManager.getBackgroundCanvas(), 
          outputCtx
        );
      } else {
        outputCtx.clearRect(0, 0, this.originalWidth, this.originalHeight);
        outputCtx.drawImage(originalCanvas, 0, 0);
      }
      
      return true;
    } finally {
      this.cleanupSegmentationResults(segResults);
    }
  }
  
 
  cleanupSegmentationResults(segResults) {
    try {
      if (segResults.categoryMask) {
        segResults.categoryMask.close();
      }
      if (segResults.confidenceMasks && Array.isArray(segResults.confidenceMasks)) {
        segResults.confidenceMasks.forEach((mask) => {
          if (mask && typeof mask.close === 'function') {
            mask.close();
          }
        });
      }
    } catch (error) {
      console.warn("Errore durante la pulizia delle risorse di segmentazione:", error);
    }
  }
  
 
  getCanvases() {
    return {
      maskSmall: this.maskSmall,
      maskBig: this.maskBig,
      personLayer: this.personLayer,
      blurredCanvas: this.blurredCanvas
    };
  }
}