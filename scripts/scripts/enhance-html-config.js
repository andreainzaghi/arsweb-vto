// scripts/enhance-html-config.js
const fs = require('fs');
const path = require('path');

/**
 * Script per migliorare la configurazione HTML specifica per brand
 * Questo script crea template HTML personalizzati per ogni brand
 */

// Definisci i metadati specifici per brand
const brandMetadata = {
  'SAFILO': {
    title: 'SAFILO VTO',
    description: 'Explore the latest SAFILO collection. Try-on glasses virtually and experience them in 3D Augmented Reality.',
    favicon: '%PUBLIC_URL%/safilo-favicon.png',
    appId: '6446645854',
    appClipBundleId: 'it.spaarkly.safilo.Clip',
    ogImage: ''
  },
  'CARRERAUS': {
    title: 'CARRERA US',
    description: 'Carrera US WebVTO',
    favicon: '%PUBLIC_URL%/logo/CarrerauS-16x16.png',
    appId: '',
    appClipBundleId: '',
    ogImage: ''
  },
  'ARSHADES': {
    title: 'ARSHADES WebVto',
    description: 'ARSHADES WebVTO',
    favicon: '%PUBLIC_URL%/logo-arshades.svg',
    appId: '1586661818',
    appClipBundleId: 'it.spaarkly.ARShades-demo.Clip',
    ogImage: ''
  },
  'BOSS': {
    title: 'Boss Eyewear WebVto',
    description: 'Explore the latest BOSS EYEWEAR collection. Try-on glasses virtually and experience them in 3D Augmented Reality.',
    favicon: '%PUBLIC_URL%/logo-arshades.svg',
    appId: '',
    appClipBundleId: '',
    ogImage: 'https://firebasestorage.googleapis.com/v0/b/arshades-7e18a.appspot.com/o/immagini%2Fbrand_logo%2FBoss_Logo.png?alt=media&token=2d5e7bfa-adf1-4444-8ea7-8a551b0315df'
  },
  'HUGO': {
    title: 'Hugo Eyewear WebVto',
    description: 'Explore the latest HUGO EYEWEAR collection. Try-on glasses virtually and experience them in 3D Augmented Reality.',
    favicon: '%PUBLIC_URL%/logo-arshades.svg',
    appId: '',
    appClipBundleId: '',
    ogImage: 'https://firebasestorage.googleapis.com/v0/b/arshades-7e18a.appspot.com/o/immagini%2FBrand_IMG%2FHUGO_CATALOGUE.png?alt=media&token=17e56505-c763-4abe-9857-7552f9bb83ae'
  },
  'YOU_AND_SAFILO': {
    title: 'You & Safilo VTO',
    description: 'You & Safilo WebVTO',
    favicon: '%PUBLIC_URL%/logo-arshades.svg',
    appId: '6446645854',
    appClipBundleId: 'it.spaarkly.safilo.Clip',
    ogImage: ''
  },
  'SMITH': {
    title: 'SMITH VTO',
    description: 'SMITH WebVTO',
    favicon: '%PUBLIC_URL%/logo-arshades.svg',
    appId: '',
    appClipBundleId: '',
    ogImage: ''
  }
};

/**
 * Crea un template HTML personalizzato per il brand specificato
 * @param {string} brand - Nome del brand
 */
function createHtmlTemplate(brand) {
  // Verifica se il brand esiste nei metadati
  if (!brandMetadata[brand]) {
    console.error(`Metadati HTML non trovati per il brand ${brand}.`);
    return false;
  }

  const metadata = brandMetadata[brand];
  const tempDir = path.resolve(__dirname, `../temp/${brand.toLowerCase()}/staging`);
  
  // Crea la directory se non esiste
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
  }

  // Template HTML base
  let htmlTemplate = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <link rel="icon" href="${metadata.favicon}" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="theme-color" content="#000000" />
  <title>${metadata.title}</title>
  <meta name="brand" content="${brand}" />
 
  <!-- Open Graph -->
  <meta property="og:title" content="${metadata.title}" />
  <meta property="og:description" content="${metadata.description || ''}" />
  <meta property="og:type" content="website" />
`;

  // Aggiungi AppClip meta se presente
  if (metadata.appId && metadata.appClipBundleId) {
    htmlTemplate += `  <meta
    name="apple-itunes-app"
    content="app-id=${metadata.appId}, app-clip-bundle-id=${metadata.appClipBundleId}, app-clip-display=card"
  />
`;
  }

  // Aggiungi Open Graph image se presente
  if (metadata.ogImage) {
    htmlTemplate += `  <meta property="og:image" content="${metadata.ogImage}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="1200" />
    `;
  }

  // Completa il template
  htmlTemplate += `  <meta name="theme-color" content="#ffb600" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#583385" media="(prefers-color-scheme: dark)">
  <meta http-equiv="Pragma" content="no-cache">
  <meta http-equiv="Expires" content="0">
  <meta http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate">
  <link rel="manifest" href="%PUBLIC_URL%/manifest.json" />
</head>
<body>
  <noscript>You need to enable JavaScript to run this app.</noscript>
  <div id="root"></div>
</body>
</html>`;

  // Scrivi il template nella directory temporanea
  fs.writeFileSync(path.join(tempDir, 'index.html'), htmlTemplate);

  return true;
}

// Esegui per tutti i brand o quelli specificati
const args = process.argv.slice(2);
const brands = args.length > 0 ? args : Object.keys(brandMetadata);

// Crea i template HTML per i brand selezionati
for (const brand of brands) {
  createHtmlTemplate(brand);
}
