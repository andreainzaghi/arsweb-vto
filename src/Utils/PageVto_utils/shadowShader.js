import * as THREE from "three";


// --- Shader GLSL per Dithering --- 
export const depthVertexShader = `
  #include <common>
  #include <uv_pars_vertex>
  #include <displacementmap_pars_vertex>
  #include <morphtarget_pars_vertex>
  #include <skinning_pars_vertex>
  #include <logdepthbuf_pars_vertex>
  #include <clipping_planes_pars_vertex>

  void main() {
    #include <uv_vertex>
    #include <skinbase_vertex>
    #include <begin_vertex>
    #include <morphtarget_vertex>
    #include <skinning_vertex>
    #include <displacementmap_vertex>
    #include <project_vertex>
    #include <logdepthbuf_vertex>
    #include <clipping_planes_vertex>
  }
`;

// Shader di frammento migliorato per eliminare l'effetto reticolato
export const ditheredDepthFragmentShader = `
  #include <packing>
  uniform float uShadowOpacity;
  varying vec2 vUv;

  // Matrice di Bayer 8x8 normalizzata con schema ottimizzato per ridurre i pattern visibili
  float bayerDither(vec2 coord) {
    // Matrice più grande per distribuire meglio il pattern
    const int bayerSize = 16;
    
    // Calcolo alternativo basato sulla funzione di hash - riduce patterns visibili regolari
    vec2 position = mod(coord, float(bayerSize));
    float a = fract(dot(position, vec2(0.5, 0.75)) + 0.49999);
    float b = fract(dot(position, vec2(0.85, 0.3)) + 0.5);
    float c = fract(dot(position, vec2(0.65, 0.45)) + 0.51);
    
    // Combiniamo diversi pattern per ridurre la regolarità
    return fract((a * 13.0 + b * 7.0 + c * 17.0) / 37.0);
  }

  // Funzione noise avanzata per aggiungere variazione senza pattern riconoscibili
  float noise(vec2 st) {
    vec2 i = floor(st);
    vec2 f = fract(st);
    
    // Interpolazione cubic per transizioni più morbide
    vec2 u = f * f * (3.0 - 2.0 * f);
    
    float a = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5453123);
    float b = fract(sin(dot(i + vec2(1.0, 0.0), vec2(127.1, 311.7))) * 43758.5453123);
    float c = fract(sin(dot(i + vec2(0.0, 1.0), vec2(127.1, 311.7))) * 43758.5453123);
    float d = fract(sin(dot(i + vec2(1.0, 1.0), vec2(127.1, 311.7))) * 43758.5453123);
    
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  void main() {
    // Scaling factor per la risoluzione - riduce l'effetto reticolato su schermi ad alta risoluzione
    float scaling = 0.75; // Regola questo valore in base alla scala del tuo rendering
    
    // Ottieni il valore di dithering dalla funzione bayerDither migliorata
    float ditherValue = bayerDither(gl_FragCoord.xy * scaling);
    
    // Aggiungi diversi livelli di noise per rompere completamente il pattern visibile
    float noise1 = noise(gl_FragCoord.xy * 0.01) * 0.2;
    float noise2 = noise(gl_FragCoord.xy * 0.05 + vec2(7.89, 3.25)) * 0.15;
    
    // Combina dither value con i livelli di noise per eliminare completamente i pattern
    ditherValue = mix(ditherValue, noise1 + noise2, 0.35);
    
    // Applica una soglia più morbida per una transizione graduale
    float smoothedOpacity = smoothstep(0.1, 0.9, uShadowOpacity);
    
    // Condizione di scarto con confronto diretto contro l'opacità desiderata
    if (ditherValue > smoothedOpacity) {
      discard;
    }
    
    // Se non scartato, scrivi la profondità
    gl_FragColor = packDepthToRGBA(gl_FragCoord.z);
  }
`;

/**
 * Crea un materiale di profondità personalizzato con dithering
 * @param {number} opacity - Opacità per il dithering dell'ombra
 * @returns {THREE.ShaderMaterial} Materiale di profondità personalizzato
 */
export const makeDepthMat = (opacity) => {
  const m = new THREE.ShaderMaterial({
    uniforms: { uShadowOpacity: { value: opacity } },
    vertexShader: depthVertexShader,
    fragmentShader: ditheredDepthFragmentShader,
    defines: { DEPTH_PACKING: THREE.RGBADepthPacking },
    side: THREE.DoubleSide,
    // disegna entrambi i lati nel pass colore
  });
  m.shadowSide = THREE.DoubleSide; // e nel pass d'ombra
  m.depthWrite = true; // essenziale per gli oggetti trasparenti
  return m;
};

/**
 * Applica i materiali di profondità personalizzati alle mesh del modello
 * utilizzando l'opacità del materiale originale
 * @param {THREE.Object3D} model - Il modello 3D a cui applicare i materiali di profondità
 */
export const applyDepthMaterials = (model) => {
  model.traverse((obj) => {
    if (obj.isMesh) {
      const mesh = obj;
      mesh.castShadow = true; // Tutte le parti proiettano ombre
      mesh.receiveShadow = false; // Generalmente gli occhiali non ricevono ombre su se stessi in VTO
      mesh.frustumCulled = false;

      if (mesh.material) {
        const originalMaterial = mesh.material;
        
        // Ottieni l'opacità dal materiale originale con un fattore di correzione per migliorare l'aspetto
        // Uso un valore di base più basso ed elimino la sottrazione di 0.05 che potrebbe causare salti di opacità
        const materialOpacity = originalMaterial.opacity !== undefined ? originalMaterial.opacity * 0.85 : 0.5;

        
        // Crea un materiale di profondità con l'opacità del materiale originale
        const depthMat = makeDepthMat(materialOpacity);
        
        const isLens =
          mesh.name.startsWith("LN_") || // prefisso nel tuo GLB
          /lens|lenti|glass/i.test(mesh.name); // fallback per nomi diversi

        if (isLens) {
          mesh.customDepthMaterial = depthMat;
          // Nessuna modifica al materiale originale per evitare conflitti
        } else {
          mesh.customDepthMaterial = depthMat;
        }
      }
    }
  });

  // Force shadow map update
  return true; // Ritorna true per indicare l'avvenuto aggiornamento
};

/**
 * Rimuove il modello dalla scena, distrugge geometrie e materiali.
 * @param {THREE.Object3D} model - Il modello 3D da eliminare
 */
export const disposeModel = (model) => {
  if (!model) return;

  model.traverse((n) => {
    if (n.isMesh) {
      n.geometry?.dispose?.();
      if (Array.isArray(n.material)) {
        n.material.forEach((m) => m?.dispose?.());
      } else {
        n.material?.dispose?.();
      }
    }
  });

  // stacca il nodo dal padre
  if (model.parent) model.parent.remove(model);
};


