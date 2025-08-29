// Utils/PageVto_utils/helpersFunctions.js
import { isMobile } from "react-device-detect";

/* =========================================================================
 *  FOTO ― gestione miniature e modale
 * =========================================================================*/
export const handleTrashImage = (setTakePhoto, setIsFirstPhoto, setIsModalOpen) => {
  setTakePhoto(null);
  setIsFirstPhoto(false);
  setIsModalOpen(false);
};

export const handleOpenModal = (modalTakePhoto, setIsModalOpen) => {
  if (!modalTakePhoto) setIsModalOpen(true);
};

/* =========================================================================
 *  TAGLIE ― selezione e preparazione lista modelli
 * =========================================================================*/
export const handleSelectedSize = (
  size,
  setSelectedSizeCode,
  setVtoDataModel,
  setSelectedVariant,
  handleSelectedGlasses,
  setSelectedCode,
  accessKey,
  currentSelectedCode // valore corrente di selectedCode
) => {
  if (!size?.codiceTaglia || !Array.isArray(size.listaModelli)) {
    console.error("handleSelectedSize → oggetto size non valido:", size);
    return;
  }

  setSelectedSizeCode(size.codiceTaglia);

  // Filtra in base all’accesso
  let listaModel = [...size.listaModelli];
  if (!accessKey) {
    listaModel = listaModel.filter((m) =>
      ["In Pubblicazione", "Pubblicato", "Rev. Spaarkly", "Rev. Modellista"].includes(m.stato)
    );
  }

  // Ordina alfabeticamente per colore frame
  listaModel.sort((a, b) => (a.coloreFrame || "").localeCompare(b.coloreFrame || ""));

  if (listaModel.length === 0) {
    console.warn(`handleSelectedSize → nessun modello per la taglia ${size.codiceTaglia}`);
    setVtoDataModel([]);
    setSelectedVariant(null);
    setSelectedCode(undefined);
    handleSelectedGlasses?.(null, undefined);
    return;
  }

  /* ---------------------------------------------------------------------
   *  UX mobile: se la lista è ≤2 elementi duplichiamo per render scorrevole
   * -------------------------------------------------------------------*/
  let targetList = listaModel;
  if (isMobile && listaModel.length <= 2) targetList = [...listaModel, ...listaModel, ...listaModel];

  // Valida l’indice selezionato corrente
  let nextSelectedCode = 0;
  if (typeof currentSelectedCode === "number" && currentSelectedCode >= 0 && currentSelectedCode < targetList.length) {
    nextSelectedCode = currentSelectedCode;
  }

  setVtoDataModel(targetList);
  setSelectedVariant(targetList[nextSelectedCode].urlGlb);
  setSelectedCode(nextSelectedCode);
  handleSelectedGlasses?.(targetList[nextSelectedCode], nextSelectedCode);
};

/* =========================================================================
 *  QR & HD
 * =========================================================================*/
export const openQrCodePopup  = (setHDOpen) => setHDOpen(true);
export const closeModalHd     = (setHDOpen) => setHDOpen(false);

/* =========================================================================
 *  APP STORE
 * =========================================================================*/
export const handleOpenAppStore = (
  isIOSPlatform,
  IOS_APP_STORE_URL,
  ANDROID_APP_STORE_URL
) => {
  const url = isIOSPlatform ? IOS_APP_STORE_URL : ANDROID_APP_STORE_URL;
  if (typeof url === "string" && url.trim()) {
    window.open(url, "_blank", "noopener,noreferrer");
  } else {
    console.warn("handleOpenAppStore → URL assente per la piattaforma corrente");
  }
};

/* =========================================================================
 *  RITORNO ALLA PAGINA PRODOTTO
 * =========================================================================*/
export const handleReturnOnPage = (selectedGlassData) => {
  if (!selectedGlassData) {
    console.warn("handleReturnOnPage → dati occhiale non disponibili");
    return;
  }
  const url =
    selectedGlassData.urlProductPage ||
    selectedGlassData.url_product_page ||
    null;

  if (typeof url === "string" && url.trim()) {
    window.location.href = url;
  } else {
    console.warn("handleReturnOnPage → URL pagina prodotto non disponibile");
  }
};

/* =========================================================================
 *  CLIP-ON ANIMATION (apply / remove)
 * =========================================================================*/
/* =========================================================================
 *  CLIP-ON ANIMATION (apply / remove)
 * =========================================================================*/
// File: Utils/PageVto_utils/helpersFunctions.js

export const handleAnimationPlay = (
  effectRenderer,
  isClipped,              // Current boolean state from SingleVto
  actualSetIsClipped,     // This will receive SingleVto's setIsClipped function
  actualSetIsButtonDisabled // This will receive SingleVto's setIsButtonDisabled function
) => {
  if (!effectRenderer) {
    console.warn("handleAnimationPlay → effectRenderer non definito");
    return;
  }
  if (effectRenderer.isAnimationInProgress) {

    return;
  }

  // Correctly disable the button using the passed setter for button's disabled state
  actualSetIsButtonDisabled(true);

  /* azione “speciale” che non influisce su isClipped  */
  // This part of the logic seems to be for a special animation name.
  // If it returns, the button remains disabled until animation completion.
  if (effectRenderer.getAnimationName?.() === "IL_CUT_AN_1") {
    effectRenderer.playAnimation();
    return;
  }

  /* logica standard APPLY / REMOVE  */
  if (!isClipped) {
    effectRenderer.playAnimation();   // avvia forward
    // Correctly update the isClipped state using the passed setter for isClipped state
    actualSetIsClipped(true);         // imposta subito lo stato a clipped
  } else {
    effectRenderer.reversePlayAnimation(); // avvia reverse
    // Correctly update the isClipped state using the passed setter for isClipped state
    actualSetIsClipped(false);        // stato non-clipped
  }
};


/* =========================================================================
 *  LAYOUT VERSION
 * =========================================================================*/
export const isLayoutV2 = () => {
  if (typeof window === "undefined") return false;
  const layout = new URLSearchParams(window.location.search).get("layout");
  return layout === "v2";
};
