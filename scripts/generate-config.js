// scripts/generate-config.js
const fs = require('fs');
const path = require('path');

// Definisci le configurazioni dei brand
const brands = {
  'SAFILO': {
    logo: "https://firebasestorage.googleapis.com/v0/b/arshadesstaging.appspot.com/o/web_VTO_assets%2FSafilo-logo.png?alt=media&token=c18b74aa-9122-476a-b47e-eae3654465f6",
    logoPermision: "https://firebasestorage.googleapis.com/v0/b/arshades-7e18a.appspot.com/o/immagini%2Fbrand_logo%2FLogo_safilo.png?alt=media&token=8868aeec-1460-4882-b036-85ea67115859",
    IOS_APP_STORE_URL: 'https://apps.apple.com/us/app/safilo-vto/id6446645854',
    ANDROID_APP_STORE_URL: 'https://play.google.com/store/apps/details?id=it.spaarkly.safilo',
    MESSAGE_TITLE: "Safilo VTO",
    MESSAGE_SUBTITLE: "Open in the Safilo VTO App",
    PRIMARY_COLOR: "#86ACCA",
    WEBSITE: "https://www.safilo.webvto.it/",
    WEBSITEIOS: "https://safilo.webvto.it/",
    PRIVACY_POLICY_DOC: "apVjQIUjGKR2BdDmlihh",
    TERMS_AND_CONDITION_DOC: "uhOAuuHlosGyYbzdjXDW",
    COVER_TEMPLATE: "DEFAULT",
    URL_COVER_IMG: "",
    SINGLE_MENU: false,
    SKIP_PRIVACY_POLICY_WITH_COOKIE: true,
    ACCESS_DENIED: false,
    HAVE_VTO_APP: true,
    cssVariables: {
      '--background-color': 'white',
      '--primary-color': '#86ACCA',
      '--secondary-color': '#003b65',
      '--font-color': 'black',
      '--custom-filter': 'invert(80%) sepia(44%) saturate(704%) hue-rotate(176deg) brightness(85%) contrast(84%)'
    }
  },
  'CARRERAUS': {
    logo: "https://firebasestorage.googleapis.com/v0/b/arshadesstaging.appspot.com/o/web_VTO_assets%2FSafilo-logo.png?alt=media&token=c18b74aa-9122-476a-b47e-eae3654465f6",
    logoPermision: "https://firebasestorage.googleapis.com/v0/b/arshades-7e18a.appspot.com/o/immagini%2Fbrand_logo%2Flogo_carrera_us.svg?alt=media&token=f09467a6-eb5f-4fd2-ba6a-50ae6c21b786",
    IOS_APP_STORE_URL: 'https://apps.apple.com/us/app/safilo-vto/id6446645854',
    ANDROID_APP_STORE_URL: 'https://play.google.com/store/apps/details?id=it.spaarkly.safilo',
    MESSAGE_TITLE: "Carrera US VTO",
    MESSAGE_SUBTITLE: "Open in the Carrera US VTO App",
    PRIMARY_COLOR: "#86ACCA",
    WEBSITE: "https://us.carreraworld.com/",
    WEBSITEIOS: "https://carreraus.webvto.it/",
    PRIVACY_POLICY_DOC: "apVjQIUjGKR2BdDmlihh",
    TERMS_AND_CONDITION_DOC: "uhOAuuHlosGyYbzdjXDW",
    COVER_TEMPLATE: "DEFAULT",
    URL_COVER_IMG: "",
    SINGLE_MENU: false,
    SKIP_PRIVACY_POLICY_WITH_COOKIE: true,
    ACCESS_DENIED: false,
    HAVE_VTO_APP: false,
    cssVariables: {
      '--background-color': 'white',
      '--primary-color': '#cd0000',
      '--secondary-color': '#000000',
      '--font-color': 'black',
      '--custom-filter': 'invert(14%) sepia(100%) saturate(7482%) hue-rotate(356deg) brightness(89%) contrast(122%)'
    }
  },
  'ARSHADES': {
    logo: "https://firebasestorage.googleapis.com/v0/b/arshadesstaging.appspot.com/o/web_VTO_assets%2Farshades_logo_take_pic.png?alt=media&token=ad395861-9479-4bf9-97a0-585c24679adf",
    logoPermision: "https://firebasestorage.googleapis.com/v0/b/arshadesstaging.appspot.com/o/web_VTO_assets%2Farshades_logo_take_pic.png?alt=media&token=ad395861-9479-4bf9-97a0-585c24679adf",
    IOS_APP_STORE_URL: 'https://apps.apple.com/us/app/arshades-demo/id1586661818',
    ANDROID_APP_STORE_URL: 'https://play.google.com/store/apps/details?id=it.spaarkly.arshades&hl=en_US&gl=US',
    MESSAGE_TITLE: "ARShades",
    MESSAGE_SUBTITLE: "Open in the ARShades App",
    WATERMARK: "https://firebasestorage.googleapis.com/v0/b/arshades-7e18a.appspot.com/o/immagini%2Fbrand_logo%2Farshades_logo_scritta.png?alt=media&token=9da35105-68a9-45e1-a321-98411589d34f",
    PRIMARY_COLOR: "#42B1AC",
    WEBSITE: "https://www.webvto.it/",
    WEBSITEIOS: "https://webvto.it/",
    PRIVACY_POLICY_DOC: "jKYBjtE5h60UcA2xVD8O",
    TERMS_AND_CONDITION_DOC: "uLTrBxjCAWbaaVBh9jdy",
    COVER_TEMPLATE: "DEFAULT",
    URL_COVER_IMG: "",
    SINGLE_MENU: false,
    SKIP_PRIVACY_POLICY_WITH_COOKIE: false,
    ACCESS_DENIED: false,
    HAVE_VTO_APP: true,
    cssVariables: {
      '--background-color': 'white',
      '--primary-color': '#42B1AC',
      '--secondary-color': '#42B1AC',
      '--font-color': 'black',
      '--custom-filter': 'invert(55%) sepia(68%) saturate(345%) hue-rotate(128deg) brightness(98%) contrast(91%)'
    }
  },
  'BOSS': {
    logo: "https://firebasestorage.googleapis.com/v0/b/arshadesstaging.appspot.com/o/web_VTO_assets%2FBossLogo.png?alt=media&token=8bb66b7b-ef37-4479-99b9-420b62f597e7",
    logoPermision: "https://firebasestorage.googleapis.com/v0/b/arshades-7e18a.appspot.com/o/immagini%2Fbrand_logo%2FBOSS_LOGO_SUB_EYEWEAR_white_RGB.png?alt=media&token=ce53e0e4-0779-4ea8-a3e3-250175a36cf5",
    coverImg: "https://firebasestorage.googleapis.com/v0/b/arshadesstaging.appspot.com/o/web_VTO_assets%2FnewCoverBossDesktop.jpg?alt=media&token=ac625929-9085-4c20-98ce-a86d089cfdce",
    coverImg2: "https://firebasestorage.googleapis.com/v0/b/arshadesstaging.appspot.com/o/web_VTO_assets%2FnewCoverBossMobile.jpg?alt=media&token=ab3b7020-81a3-4dae-97e3-fbea252399e6",
    IOS_APP_STORE_URL: '',
    ANDROID_APP_STORE_URL: '',
    MESSAGE_TITLE: "Boss EyeWear VTO",
    MESSAGE_SUBTITLE: "Open in the Boss EyeWear VTO",
    PRIMARY_COLOR: "#987147",
    WEBSITE: "https://www.bosseyewear.webvto.it/",
    WEBSITEIOS: "https://bosseyewear.webvto.it/",
    PRIVACY_POLICY_DOC: "apVjQIUjGKR2BdDmlihh",
    TERMS_AND_CONDITION_DOC: "uhOAuuHlosGyYbzdjXDW",
    COVER_TEMPLATE: "IMAGE_COVER",
    SINGLE_MENU: false,
    SKIP_PRIVACY_POLICY_WITH_COOKIE: false,
    ACCESS_DENIED: false,
    HAVE_VTO_APP: true,
    cssVariables: {
      '--background-color': 'black',
      '--primary-color': '#987147',
      '--secondary-color': 'black',
      '--font-color': 'white',
      '--custom-filter': 'invert(47%) sepia(18%) saturate(975%) hue-rotate(350deg) brightness(94%) contrast(93%)'
    }
  },
  'HUGO': {
    logo: "https://firebasestorage.googleapis.com/v0/b/arshades-7e18a.appspot.com/o/immagini%2Fbrand_logo%2FHUGO_LOGO_SUB_EYEWEAR_red_RGB.svg?alt=media&token=f8f6bc20-772f-4507-a18d-78084d62cb1f",
    logoPermision: "https://firebasestorage.googleapis.com/v0/b/arshades-7e18a.appspot.com/o/immagini%2Fbrand_logo%2FHUGO_LOGO_SUB_EYEWEAR_red_RGB.svg?alt=media&token=f8f6bc20-772f-4507-a18d-78084d62cb1f",
    coverImg: "https://firebasestorage.googleapis.com/v0/b/arshadesstaging.appspot.com/o/web_VTO_assets%2FnewCoverBossDesktop.jpg?alt=media&token=ac625929-9085-4c20-98ce-a86d089cfdce",
    coverImg2: "https://firebasestorage.googleapis.com/v0/b/arshadesstaging.appspot.com/o/web_VTO_assets%2FnewCoverBossMobile.jpg?alt=media&token=ab3b7020-81a3-4dae-97e3-fbea252399e6",
    IOS_APP_STORE_URL: '',
    ANDROID_APP_STORE_URL: '',
    MESSAGE_TITLE: "Hugo EyeWear VTO",
    MESSAGE_SUBTITLE: "Open in the Hugo EyeWear VTO",
    PRIMARY_COLOR: "#987147",
    WEBSITE: "https://www.hugoeyewear.webvto.it/",
    WEBSITEIOS: "https://hugoeyewear.webvto.it/",
    PRIVACY_POLICY_DOC: "apVjQIUjGKR2BdDmlihh",
    TERMS_AND_CONDITION_DOC: "uhOAuuHlosGyYbzdjXDW",
    COVER_TEMPLATE: "IMAGE_COVER",
    SINGLE_MENU: false,
    SKIP_PRIVACY_POLICY_WITH_COOKIE: false,
    ACCESS_DENIED: false,
    HAVE_VTO_APP: true,
    cssVariables: {
      '--background-color': 'white',
      '--primary-color': '#b51f29',
      '--secondary-color': '#000000',
      '--font-color': '#b51f29',
      '--custom-filter': 'brightness(0) saturate(100%) invert(17%) sepia(90%) saturate(3605%) hue-rotate(346deg) brightness(74%) contrast(90%);'
    }
  },
  'YOU_AND_SAFILO': {
    logo: "https://firebasestorage.googleapis.com/v0/b/arshades-7e18a.appspot.com/o/immagini%2FBrand_IMG%2FLogo-YS-CMYK%20(2).svg?alt=media&token=0a36ec5b-94a1-4945-833b-3bf9abb838ea",
    logoPermision: "https://firebasestorage.googleapis.com/v0/b/arshades-7e18a.appspot.com/o/immagini%2FBrand_IMG%2FLogo-YS-CMYK%20(2).svg?alt=media&token=0a36ec5b-94a1-4945-833b-3bf9abb838ea",
    IOS_APP_STORE_URL: 'https://apps.apple.com/us/app/safilo-vto/id6446645854',
    ANDROID_APP_STORE_URL: 'https://play.google.com/store/apps/details?id=it.spaarkly.safilo',
    MESSAGE_TITLE: "You & Safilo VTO",
    MESSAGE_SUBTITLE: "Open in the You&Safilo VTO App",
    PRIMARY_COLOR: "#4965cd",
    WEBSITE: "https://www.youandsafilo.webvto.it/",
    WEBSITEIOS: "https://youandsafilo.webvto.it/",
    PRIVACY_POLICY_DOC: "apVjQIUjGKR2BdDmlihh",
    TERMS_AND_CONDITION_DOC: "uhOAuuHlosGyYbzdjXDW",
    COVER_TEMPLATE: "DEFAULT",
    URL_COVER_IMG: "",
    SINGLE_MENU: true,
    SKIP_PRIVACY_POLICY_WITH_COOKIE: true,
    ACCESS_DENIED: true,
    HAVE_VTO_APP: false,
    cssVariables: {
      '--background-color': 'white',
      '--primary-color': '#0070d2',
      '--secondary-color': '#f2de6c',
      '--font-color': 'black',
      '--custom-filter': 'brightness(0) saturate(100%) invert(75%) sepia(72%) saturate(316%) hue-rotate(2deg) brightness(107%) contrast(90%)'
    }
  },
  'SMITH': {
    logo: "https://firebasestorage.googleapis.com/v0/b/arshades-7e18a.appspot.com/o/immagini%2Fbrand_logo%2FSMITH_LOGO.png?alt=media&token=ae43ea33-e5c0-443a-b047-eda2f379a420",
    logoPermision: "https://firebasestorage.googleapis.com/v0/b/arshades-7e18a.appspot.com/o/immagini%2Fbrand_logo%2FSMITH_LOGO.png?alt=media&token=ae43ea33-e5c0-443a-b047-eda2f379a420",
    IOS_APP_STORE_URL: '',
    ANDROID_APP_STORE_URL: '',
    MESSAGE_TITLE: "Smith VTO",
    MESSAGE_SUBTITLE: "Open in the Smith VTO App",
    PRIMARY_COLOR: "#000000",
    WEBSITE: "https://www.smithoptics.webvto.it/",
    WEBSITEIOS: "https://smithoptics.webvto.it/",
    PRIVACY_POLICY_DOC: "apVjQIUjGKR2BdDmlihh",
    TERMS_AND_CONDITION_DOC: "uhOAuuHlosGyYbzdjXDW",
    COVER_TEMPLATE: "DEFAULT",
    URL_COVER_IMG: "",
    SINGLE_MENU: true,
    SKIP_PRIVACY_POLICY_WITH_COOKIE: false,
    ACCESS_DENIED: false,
    HAVE_VTO_APP: false,
    cssVariables: {
      '--background-color': 'white',
      '--primary-color': '#000000',
      '--secondary-color': '#000000',
      '--font-color': 'black',
      '--custom-filter': 'invert(100%) sepia(0%) saturate(0%) hue-rotate(39deg) brightness(107%) contrast(107%)'
    }
  }
};

// Genera configurazione per un brand
function generateConfig(brand) {
  if (!brands[brand]) {
    console.error(`Brand "${brand}" non trovato nelle configurazioni`);
    return;
  }

  const brandConfig = brands[brand];
  
  // Creare una funzione per il calcolo del filtro CSS (copiata dal tuo constant.js)
  const cssCalcFunctions = `

function setCSSVariables(variables) {
    Object.entries(variables).forEach(([key, value]) => {
        document.documentElement.style.setProperty(key, value);
    });
}

export function setBrandColors(catalogsPageStyle) {
    if (catalogsPageStyle?.primaryColor && catalogsPageStyle?.secondaryColor) {
        setCSSVariables({
            '--primary-color': catalogsPageStyle.primaryColor,
            '--secondary-color': catalogsPageStyle.secondaryColor
        });

        // Calcola e imposta il filtro CSS per il colore primario
        const rgb = hexToRgb(catalogsPageStyle.primaryColor);
        if (rgb) {
            const filter = calculateFilter(rgb.r, rgb.g, rgb.b);
            setCSSVariables({
                '--custom-filter': filter
            });
        }
    }
}

function hexToRgb(hex) {
    const result = /^#?([a-f\\d]{2})([a-f\\d]{2})([a-f\\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : null;
}

function calculateFilter(r, g, b) {
    return \`invert(\${Math.round((r + g + b) / 7.65)}%) sepia(\${Math.round((r * 0.3 + g * 0.6 + b * 0.1) / 2.55)}%) saturate(\${Math.round((Math.max(r, g, b) - Math.min(r, g, b)) * 100 / 255)}%) hue-rotate(\${Math.round(Math.atan2(Math.sqrt(3) * (g - b), 2 * r - g - b) * 180 / Math.PI)}deg) brightness(\${Math.round((r + g + b) / 7.65)}%) contrast(\${Math.round((Math.max(r, g, b) - Math.min(r, g, b)) * 100 / 255)}%)\`;
}

function isMobile() {
    return window.innerWidth <= 580;
}
  `;

  // Genera la configurazione dinamica
  let config = `// Configurazione generata automaticamente per ${brand} - NON MODIFICARE
const activeBrand = '${brand}';

${cssCalcFunctions}

// Variabili specifiche del brand
let LOGO = "${brandConfig.logo}";
let logoPermision = "${brandConfig.logoPermision}";
let coverImg = ${brandConfig.coverImg ? `"${brandConfig.coverImg}"` : '""'};
let coverImg2 = ${brandConfig.coverImg2 ? `"${brandConfig.coverImg2}"` : '""'};
let IOS_APP_STORE_URL = "${brandConfig.IOS_APP_STORE_URL}";
let ANDROID_APP_STORE_URL = "${brandConfig.ANDROID_APP_STORE_URL}";
let MESSAGE_TITLE = "${brandConfig.MESSAGE_TITLE}";
let MESSAGE_SUBTITLE = "${brandConfig.MESSAGE_SUBTITLE}";
let WATERMARK = ${brandConfig.WATERMARK ? `"${brandConfig.WATERMARK}"` : 'LOGO'};
let PRIMARY_COLOR = "${brandConfig.PRIMARY_COLOR}";
let LOGOPERM = logoPermision;
let WEBSITE = "${brandConfig.WEBSITE}";
let WEBSITEIOS = "${brandConfig.WEBSITEIOS}";
let PRIVACY_POLICY_DOC = "${brandConfig.PRIVACY_POLICY_DOC}";
let TERMS_AND_CONDITION_DOC = "${brandConfig.TERMS_AND_CONDITION_DOC}";
let COVER_TEMPLATE = "${brandConfig.COVER_TEMPLATE}";
let URL_COVER_IMG = ${brandConfig.URL_COVER_IMG ? `"${brandConfig.URL_COVER_IMG}"` : 'isMobile() ? coverImg2 : coverImg'};
let SINGLE_MENU = ${brandConfig.SINGLE_MENU};
let SKIP_PRIVACY_POLICY_WITH_COOKIE = ${brandConfig.SKIP_PRIVACY_POLICY_WITH_COOKIE};
let ACCESS_DENIED = ${brandConfig.ACCESS_DENIED};
let HAVE_VTO_APP = ${brandConfig.HAVE_VTO_APP};

// Impostazione delle variabili CSS
setCSSVariables(${JSON.stringify(brandConfig.cssVariables, null, 4)});

// Whitelist comune
export const whitelist = [
    "http://localhost:3000/",
    "https://www.webvto.it/",
    "https://webvto.it/",
    "https://www.safilo.webvto.it/",
    "https://safilo.webvto.it/",
    "https://www.arshades.it/",
    "https://www.spaarkly.it/",
    "https://spaarkly.it/"
];

// Esportazioni per l'applicazione
export {
    IOS_APP_STORE_URL,
    ANDROID_APP_STORE_URL,
    MESSAGE_TITLE,
    MESSAGE_SUBTITLE,
    WATERMARK,
    PRIMARY_COLOR,
    LOGOPERM,
    LOGO,
    WEBSITE,
    WEBSITEIOS,
    PRIVACY_POLICY_DOC,
    TERMS_AND_CONDITION_DOC,
    COVER_TEMPLATE,
    URL_COVER_IMG,
    SINGLE_MENU,
    SKIP_PRIVACY_POLICY_WITH_COOKIE,
    ACCESS_DENIED,
    HAVE_VTO_APP,
    activeBrand
};
`;

  // Crea le directory se non esistono
  const dir = path.resolve(__dirname, `../temp/${brand.toLowerCase()}/staging`);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  
  // Scrivi il file di configurazione
  fs.writeFileSync(path.join(dir, 'constant.js'), config);

}

// Genera tutte le configurazioni o quelle specificate
const args = process.argv.slice(2);
const selectedBrands = args.length > 0 ? args : Object.keys(brands);

// Crea la directory temporanea se non esiste
const tempDir = path.resolve(__dirname, '../temp');
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}

// Genera le configurazioni per i brand selezionati
selectedBrands.forEach(brand => {
  generateConfig(brand);
});
