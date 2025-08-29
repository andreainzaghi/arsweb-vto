import { ImageSegmenter, FilesetResolver } from "@mediapipe/tasks-vision";


const imageSegmenterOptions = {
  baseOptions: {
    modelAssetPath: "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite",
    delegate: "GPU"
  },
  runningMode: "VIDEO",
  outputCategoryMask: true,
  outputConfidenceMasks: false // Disabilitato per migliorare le performance
};

let imageSegmenter = null;

async function initImageSegmenter() {
  try {
    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.2/wasm"
    );
    imageSegmenter = await ImageSegmenter.createFromOptions(vision, imageSegmenterOptions);

  } catch (error) {
    console.error("Errore nell'inizializzazione dell'Image Segmenter:", error);
  }
}

export function processVideoFrameSeg(videoFrame) {
  if (!imageSegmenter) {
    console.error("Image Segmenter non ancora inizializzato.");
    return null;
  }

  const timestamp = performance.now();
  const results = imageSegmenter.segmentForVideo(videoFrame, timestamp);
  results.timestamp = timestamp;

  // Assumiamo che persona = indice 0, background = indice 1
  const CATEGORY_MASK_PERSON_INDEX = 0;

  // CREAZIONE DELL'IMMAGINE SEGMENTATA (VERSIONE OTTIMIZZATA)
  if (!results.categoryMask) {
    console.error("Nessuna category mask disponibile nei risultati.");
    return { ...results, segmentedFrame: null };
  }
  
  const catMask = results.categoryMask.getAsUint8Array();
  const maskW = results.categoryMask.width;
  const maskH = results.categoryMask.height;

  // 1. Crea il canvas finale
  const finalCanvas = document.createElement("canvas");
  finalCanvas.width = videoFrame.width;
  finalCanvas.height = videoFrame.height;
  const finalCtx = finalCanvas.getContext("2d", { willReadFrequently: true });

  // 2. Disegna il frame video originale
  finalCtx.drawImage(videoFrame, 0, 0, finalCanvas.width, finalCanvas.height);
  
  // 3. Ottieni i dati dell'immagine per la manipolazione
  const imgData = finalCtx.getImageData(0, 0, finalCanvas.width, finalCanvas.height);
  const data = imgData.data;
  
  // 4. Calcola i rapporti di scala tra maschera e canvas
  const scaleX = maskW / finalCanvas.width;
  const scaleY = maskH / finalCanvas.height;
  
  // 5. VERSIONE OTTIMIZZATA: modifica i pixel senza elaborazioni complesse
  // Usa direttamente la maschera originale senza filtri
  for (let y = 0; y < finalCanvas.height; y++) {
    const maskY = Math.min(Math.floor(y * scaleY), maskH - 1);
    
    for (let x = 0; x < finalCanvas.width; x++) {
      const maskX = Math.min(Math.floor(x * scaleX), maskW - 1);
      const maskIndex = maskY * maskW + maskX;
      const dataIndex = (y * finalCanvas.width + x) * 4;
      
      // Se il pixel NON appartiene alla persona (è background)
      if (catMask[maskIndex] !== CATEGORY_MASK_PERSON_INDEX) {
        // Colora il background di rosso
        data[dataIndex] = 255;     // R
        data[dataIndex + 1] = 0;   // G
        data[dataIndex + 2] = 0;   // B
        // data[dataIndex + 3] rimane invariato (alpha)
      }
      // Altrimenti (pixel appartiene alla persona), mantieni il pixel originale
    }
  }
  
  // 6. Applica i dati dell'immagine modificata al canvas
  finalCtx.putImageData(imgData, 0, 0);
  
  // Memorizza il canvas segmentato nei risultati
  results.segmentedFrame = finalCanvas;

  return results;
}


// Inizializza automaticamente il segmentatore
initImageSegmenter();

export { imageSegmenter, imageSegmenterOptions };