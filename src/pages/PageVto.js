import { useRef, useEffect, useState ,useCallback} from "react";
import { useLocation } from "react-router-dom";
import ImmersivePermissionButton from "../component/ImmersivePermissionButton.js";
import {
  readReferenceToFirebase,
  getDocConsuption,
} from "../Utils/function.js";
import {
  IOS_APP_STORE_URL,
  ANDROID_APP_STORE_URL,
  MESSAGE_TITLE,
  MESSAGE_SUBTITLE,
  WEBSITE,
  LOGO,
  SKIP_PRIVACY_POLICY_WITH_COOKIE,
} from "../Utils/constant.js";
import HighDefinitionBanner from "../component/HighDefinitionBanner";

import Webcam from "react-webcam";
import { isMobile } from "react-device-detect";

import PermissionAndPolicy from "../component/PermissionAndPolicy.js";

import styles from "../asset/css_master/SingleVto.module.css";

import ModalQR from "../component/ModalQR.js";
import SaveFrameButton from "../component/SaveFrameButton.js";
import ModalPhotoShare from "../component/ModalPhotoShare.js";
import MiniaturePhoto from "../component/MiniaturePhoto.js";
import SliderComponent from "../component/SliderComponent.js";
import HdIcon from "../asset/images/icon.svg";
import Lottie from "react-lottie-player";
import animationData from "../asset/lottie-loading.json";
import SessioneWeb from "../Utils/SessionWeb.js";
import TakeFotoTamplate from "../modello/TakeFotoTemplate.js";

import { faArrowLeft, faPlayCircle } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import GlassesMenu from "../component/GlassesMenu.js";
import { SINGLE_MENU, ACCESS_DENIED, HAVE_VTO_APP } from "../Utils/constant.js";


import {
  videoConstraints,
  videoConstraintsMobile,
  vertexBufferIndex,
} from "../Utils/PageVto_utils/constants.js";

import { checkDeviceAndBrowser } from "../Utils/PageVto_utils/deviceUtils.js";
import { fetchData } from "../Utils/PageVto_utils/dataFetch.js";

import {
  useEffectRenderer,
  changeBg,
} from "../Utils/PageVto_utils/useThreejsRenderer.js";
import {
  handleTrashImage,
  handleOpenModal,
  openQrCodePopup,
  closeModalHd,
  handleOpenAppStore,
  handleReturnOnPage,
  handleAnimationPlay,
  isLayoutV2,
} from "../Utils/PageVto_utils/helpersFunctions.js";

import { normalizeLang } from "../Utils/PageVto_utils/utils.js";

import { setBrandColors } from "../Utils/constant";
import {
  checkStoredConsent,
  checkVisited,
  setVisited,
  revokeConsent,
} from "../Utils/cookiesUtilities";
import ConsentManager from "../component/ConsentManager";

function SingleVto(props) {
  const [isBannerVisible, setIsBannerVisible] = useState(true);
  const c = props.c;
  const m = props.m;
  const accessKey = props.accessKey;
  const single = SINGLE_MENU ? 1 : props.s;
  const lang = props.lang;
  const normLang = normalizeLang(lang);
  // LOCATION ROUTER
  const routerLocation = useLocation();
  const [showBgOptions, setShowBgOptions] = useState(false);

  const [isMobileBlurActive, setIsMobileBlurActive] = useState(false);


  // Access control and error messages
  const [isEmptyState, setIsEmptyState] = useState(false);
  const [accessError, setAccessError] = useState(false);
  const [accessError2, setAccessError2] = useState(false);
  const [HDOpen, setHDOpen] = useState(false);
  // ACCESS KEY for viewing glasses with false property
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const accessKeyParam = searchParams.get("accessKey");
  const accessKeyTrue = accessKeyParam === "true";

  const webcamRef = useRef();
  const canvasRef = useRef();

  const [glassesData, setVtoDataGlasses] = useState(null);
  const [sizeData, setVtoDataSize] = useState();
  const [modelData, setVtoDataModel] = useState(null);
  const [vtoDataLinea, setVtoDataLinea] = useState();
  const [brandData, setVtoDataBrand] = useState();

  const [selectedVariant, setSelectedVariant] = useState(null);
  const [selectedCode, setSelectedCode] = useState();
  const [selectedCard, setSelectedCard] = useState(null);
  const [slectedGlassData, setSelectedModelData] = useState(null);
  const [firstSel, setFirstSelected] = useState(true);
  const [isMenuCreated, setIsMenuCreated] = useState(false);
  const [modalTakePhoto, setIsModalOpen] = useState(false);
  const [PermisionPolicy, setPermisionPolicy] = useState(false);
  const [imagePhoto, setTakePhoto] = useState(null);
  const [isFisrtPhoto, setIsFirstPhoto] = useState(false);
  const [selectedSizeCode, setSelectedSizeCode] = useState(null);
  const cardRefs = useRef([]);
  const [frameWithoutPeople, setWidthOutPeople] = useState(0);
  const [loadingScene, setLoadingScene] = useState(true);
  const [isInIFrame, setIsInIframe] = useState(false);
  const [takePicTemplate, setTakePicTemplate] = useState(
    new TakeFotoTamplate()
  );

  const [brandRef, setBrandRef] = useState();
  const [modelsRefsDoc, setModelRefsDoc] = useState();
  const [glassesRefsDocList, setGlassesRefsDoc] = useState();
  const [sizeRefsDoc, setSizeRefsDoc] = useState();
  const [lineRefDoc, setLineRefDoc] = useState();
  const [session, setSession] = useState();
  const [selectedIndex, setSelectedIndex] = useState(vertexBufferIndex[2]);
  const sessionRef = useRef(null);
  const glassRefForSave = useRef(null);

  const [listLenght, setListLenght] = useState(0);

  const [isSafari] = useState(false);
  const [isAndroid] = useState(false);
  
  const [dataConsumption, setConsumption] = useState(null);

  const [isAnimated, setIsAnimated] = useState(false);

  const [singleView, setSingleView] = useState(false);
  const [isClipped, setIsClipped] = useState(false);
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);
  const [modelHasAnimations, setModelHasAnimations] = useState(false); // <<< ADD THIS STATE

  const [VIDEO_WIDTH, setWindowsWidth] = useState(null);
  const [VIDEO_HEIGHT, setWindowsHeight] = useState(null);

  const [showPrivacyPolicy, setShowPrivacyPolicy] = useState(false);

  const [needsImmersivePermission, setNeedsImmersivePermission] = useState(false);
  const [backgroundManagerRef, setBackgroundManagerRef] = useState(null);
    const [currentBgEffectsList, setCurrentBgEffectsList] = useState([]); // NUOVO STATO per le opzioni di background
  


  useEffect(() => {
    if (window.self !== window.top) {
      setIsInIframe(true);
    } else {
      setIsInIframe(false);
    }

    // Verifica se il layout v2 è attivo
    //console.log("Layout V2 attivo:", isLayoutV2());
  }, []);

  useEffect(() => {
    const fetchDataAsync = async () => {
      const data = await fetchData(c, m, single, accessKeyTrue, accessKey);
      if (data) {
        const {
          singleView,
          modelsRefsDoc,
          vtoDataGlasses,
          glassesRefsDocList,
          takePicTemplate,
          consumption,
          brandRef,
          vtoDataBrand,
          vtoDataSize,
          sizeRefsDoc,
          lineRefDoc,
          vtoDataLinea,
          selectedSizeCode,
          listLenght,
          isEmptyState,
          accessError,
          vtoDataModel,
          selectedModelData,
          selectedVariant,
          selectedCode,
          accessError2,
        } = data;

        if (vtoDataBrand.catalogsPageStyle) {
          if (vtoDataBrand.catalogsPageStyle.primary_color) {
            document.documentElement.style.setProperty(
              "--primary-color",
              vtoDataBrand.catalogsPageStyle.primary_color
            );

            document.documentElement.style.setProperty(
              "--secondary-color",
              vtoDataBrand.catalogsPageStyle.secondary_color ||
                vtoDataBrand.catalogsPageStyle.primary_color
            );

            const rgb = hexToRgb(vtoDataBrand.catalogsPageStyle.primary_color);
            if (rgb) {
              const filter = calculateFilter(rgb.r, rgb.g, rgb.b);
              document.documentElement.style.setProperty(
                "--custom-filter",
                filter
              );
            }
          } else {
            setBrandColors(vtoDataBrand.catalogsPageStyle);
          }
        }

        if (singleView) setSingleView(singleView);
        if (modelsRefsDoc) setModelRefsDoc(modelsRefsDoc);
        if (vtoDataGlasses) setVtoDataGlasses(vtoDataGlasses);
        if (glassesRefsDocList) setGlassesRefsDoc(glassesRefsDocList);
        if (takePicTemplate) setTakePicTemplate(takePicTemplate);
        if (consumption) setConsumption(consumption);
        if (brandRef) setBrandRef(brandRef);
        if (vtoDataBrand) setVtoDataBrand(vtoDataBrand);
        if (vtoDataSize) setVtoDataSize(vtoDataSize);
        if (sizeRefsDoc) setSizeRefsDoc(sizeRefsDoc);
        if (lineRefDoc) setLineRefDoc(lineRefDoc);
        if (vtoDataLinea) setVtoDataLinea(vtoDataLinea);
        if (selectedSizeCode) setSelectedSizeCode(selectedSizeCode);
        if (listLenght) setListLenght(listLenght);
        if (isEmptyState !== undefined) setIsEmptyState(isEmptyState);
        if (accessError) setAccessError(accessError);
        if (vtoDataModel) setVtoDataModel(vtoDataModel);
        if (selectedModelData) {
          setSelectedModelData(selectedModelData);
          glassRefForSave.current = selectedModelData;
        }
        if (selectedVariant) setSelectedVariant(selectedVariant);
        if (selectedCode !== undefined) setSelectedCode(selectedCode);
        if (accessError2) setAccessError2(accessError2);
      }
      checkDeviceAndBrowser();
    };
    fetchDataAsync();
  }, [c, m, single, accessKeyTrue, accessKey, routerLocation.search]);

  // Funzione per convertire colore hex in RGB
  function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : null;
  }

  function calculateFilter(r, g, b) {
    return `invert(${Math.round((r + g + b) / 7.65)}%) sepia(${Math.round(
      (r * 0.3 + g * 0.6 + b * 0.1) / 2.55
    )}%) saturate(${Math.round(
      ((Math.max(r, g, b) - Math.min(r, g, b)) * 100) / 255
    )}%) hue-rotate(${Math.round(
      (Math.atan2(Math.sqrt(3) * (g - b), 2 * r - g - b) * 180) / Math.PI
    )}deg) brightness(${Math.round((r + g + b) / 7.65)}%) contrast(${Math.round(
      ((Math.max(r, g, b) - Math.min(r, g, b)) * 100) / 255
    )}%)`;
  }
 const handleAnimationCompletion = useCallback((animationType) => {
  //console.log(`SingleVto: Animation completed - type: ${animationType}`);
  setIsButtonDisabled(false); // Riabilita il bottone in ogni caso

  if (animationType === "forward_completed") {
    setIsClipped(true); // Dopo l'animazione "applica", i clip-on sono applicati
    //console.log("SingleVto: 'forward_completed', isClipped ora è true");
  } else if (animationType === "reverse_completed") {
    setIsClipped(false); // Dopo l'animazione "rimuovi", i clip-on non sono applicati
    //console.log("SingleVto: 'reverse_completed', isClipped ora è false");
  }
}, [setIsClipped, setIsButtonDisabled]); 

  useEffect(() => {
    if (dataConsumption !== null && modelData !== null) {
      getDocConsuption(modelData, dataConsumption);
    }
  }, [dataConsumption, modelData]);

  const {
    effectRenderer,
    handleVideoLoad,
    handleSaveFrame,
    handleAcceptPolicy,
    backgroundManager,
  } = useEffectRenderer({
    canvasRef,
    webcamRef,
    selectedVariant,
    selectedIndex,
    dataConsumption,
    brandData,
    takePicTemplate,
    setLoadingScene,
    setWidthOutPeople,
    setIsAnimated,
    setPermisionPolicy,
    setIsModalOpen,
    setIsFirstPhoto,
    setTakePhoto,
    VIDEO_WIDTH,
    VIDEO_HEIGHT,
    glassesData,
    setWindowsWidth,
    setWindowsHeight,
    segmentationConfig: {
      refineHair: true, 
      smoothMask: true,
      modelQuality: isMobile ? "high" : "auto",
    },
  });

  const currentBgEffects = backgroundManager ? backgroundManager.getEffects() : [];


  useEffect(() => {
    if (brandData && effectRenderer) {
      effectRenderer.setBrandLogo(brandData.url_logo);
      effectRenderer.setBrandDataHdr(brandData.hdr_environment);
      effectRenderer.setTakePicTemplate(takePicTemplate);
    }
  }, [brandData, effectRenderer, takePicTemplate]);
  useEffect(() => {
    if (effectRenderer) {
      //console.log("[SingleVto] Registering onModelProcessed callback with EffectRenderer.");
      effectRenderer.onModelProcessed((hasAnims) => {
        //console.log("[SingleVto] onModelProcessedCallback received. Has Animations:", hasAnims);
        setModelHasAnimations(hasAnims);
      });

      // Cleanup function to de-register the callback
      return () => {
        if (effectRenderer && typeof effectRenderer.onModelProcessed === 'function') {
          //console.log("[SingleVto] Cleaning up onModelProcessed callback from EffectRenderer.");
          effectRenderer.onModelProcessed(null); // Pass null or an empty function
        }
      };
    } else {
      // If effectRenderer is not available (e.g., during initial render or if it gets reset)
      setModelHasAnimations(false);
    }
  }, [effectRenderer]);

  useEffect(() => {
    if (backgroundManager) { // backgroundManager è l'istanza da useEffectRenderer
        setBackgroundManagerRef(backgroundManager); // Salva il riferimento se serve altrove

        // Funzione per aggiornare la lista degli effetti nello stato del componente React
        const updateEffectsList = () => {
            const effects = backgroundManager.getEffects();
            // //console.log("SingleVto: Aggiornamento lista effetti BG:", effects);
            setCurrentBgEffectsList([...effects]); // Usa spread per creare una nuova array e triggerare il re-render
        };

        // Prendi la lista iniziale
        updateEffectsList();

        // Registra il callback per quando le thumbnail sono pronte
        if (typeof backgroundManager.setOnThumbnailsProcessed === 'function') {
            // //console.log("SingleVto: Registrazione callback onThumbnailsProcessed.");
            backgroundManager.setOnThumbnailsProcessed(() => {
                //console.log("SingleVto: Callback onThumbnailsProcessed ricevuto da BackgroundManager.");
                updateEffectsList();
            });
        } else {
            console.warn("SingleVto: backgroundManager.setOnThumbnailsProcessed non trovato.");
        }
        
        // Registra il callback per la richiesta di permesso (se non già fatto altrove)
        // Questo era in un altro useEffect, assicurati che sia gestito correttamente.
        // Per ora lo duplico per sicurezza, ma andrebbe centralizzato se possibile.
        if (typeof backgroundManager.setPermissionNeededCallback === 'function') {
            backgroundManager.setPermissionNeededCallback(() => {
                //console.log('SingleVto: BackgroundManager richiede permessi di orientamento (da useEffect aggiornato).');
                setNeedsImmersivePermission(true);
            });
        }


    } else {
        setCurrentBgEffectsList([]); // Resetta se backgroundManager non è disponibile
    }

    // Cleanup: idealmente, dovremmo de-registrare il callback se BackgroundManager lo permette
    // return () => {
    //   if (backgroundManager && typeof backgroundManager.setOnThumbnailsProcessed === 'function') {
    //     backgroundManager.setOnThumbnailsProcessed(null); // o un metodo di de-registrazione
    //   }
    // };
}, [backgroundManager]); 


  function handleSelectedGlasses(modello, index) {
    setSelectedVariant(modello.urlGlb);
    setSelectedCode(index);
    setSelectedCard(cardRefs.current[index]);

    setIsClipped(false);

    if (session) {
      session.addModelRef(modello.id);
      if (slectedGlassData) {
        session.updateModelloTime(slectedGlassData.id);
      }
    }

    setSelectedModelData(modello);
    glassRefForSave.current = modello;

    let refGlass, refLine, refModel, refSize;
    [refGlass, refModel, refSize, refLine] = readReferenceToFirebase(
      lineRefDoc,
      glassesRefsDocList,
      modello.id,
      sizeRefsDoc
    );

    if (session) {
      session.addModelloProvato(refModel, refSize, 0);
    }
  }

const handleSliderContinuousChange = (continuousValue) => {
  // //console.log('[SingleVto] Slider Continuous Change:', continuousValue); // For debugging
  if (effectRenderer) { // Use the effectRenderer instance from your hook
    effectRenderer.setContinuousVisualIndex(continuousValue);
  } else {
    console.warn("[SingleVto] EffectRenderer instance not available for continuous update.");
  }
};

// This function handles discrete changes, which is also fine if you need it.
// It updates the `selectedIndex` state, which is then passed to `useEffectRenderer`.
function handleSelectedIndex(indexMesh) {
  //console.log("[SingleVto] Discrete handleSelectedIndex called with indexMesh:", indexMesh);
  setSelectedIndex(indexMesh);
}

const handleSliderSelectedIndex = (indexMesh) => { // This one was using effectRendererRef.current
    //console.log("[SingleVto] Discrete handleSliderSelectedIndex called with indexMesh:", indexMesh);
    if (effectRenderer) { // Use the effectRenderer instance from your hook
      effectRenderer.setIndex(indexMesh); 
    }
    // ... any other logic for discrete selection
  };


  const menuRef = useRef(null);
  


  useEffect(() => {
    if (effectRenderer) {
      //console.log("SingleVto: Registrazione di onAnimationFinishCallback su effectRenderer.");
      effectRenderer.onAnimationFinished(handleAnimationCompletion);
  
      // Funzione di cleanup per rimuovere la callback quando il componente si smonta
      // o quando effectRenderer/handleAnimationCompletion cambiano.
      return () => {
        if (effectRenderer && typeof effectRenderer.onAnimationFinished === 'function') {
          //console.log("SingleVto: Rimozione di onAnimationFinishCallback da effectRenderer.");
          effectRenderer.onAnimationFinished(null); // Passa null per de-registrare
        }
      };
    }
  }, [effectRenderer, handleAnimationCompletion])
  useEffect(() => {
    if (selectedCard && menuRef.current) {
      const menuWidth = menuRef.current.offsetWidth;
      const cardWidth = selectedCard.offsetWidth;
      const cardLeft = selectedCard.offsetLeft;
      const cardOffset = menuWidth / 2 - cardWidth / 2 - cardLeft;
      menuRef.current.scrollTo({
        left: -cardOffset,
        behavior: "smooth",
      });
      setFirstSelected(false);
    }
  }, [selectedCard, isMenuCreated, selectedSizeCode]);

  useEffect(() => {
    if (menuRef.current) {
      setIsMenuCreated(true);
    }
  }, []);

  useEffect(() => {
    if (
      firstSel &&
      selectedCode !== undefined &&
      cardRefs.current[selectedCode]
    ) {
      setSelectedCard(cardRefs.current[selectedCode]);
      if (selectedCard && menuRef.current) {
        const menuWidth = menuRef.current.offsetWidth;
        const cardWidth = cardRefs.current[selectedCode].offsetWidth;
        const cardLeft = cardRefs.current[selectedCode].offsetLeft;
        const cardOffset = menuWidth / 2 - cardWidth / 2 - cardLeft;
        menuRef.current.scrollTo({
          left: -cardOffset,
          behavior: "smooth",
        });
      }
    }
  }, [firstSel, selectedCard, selectedCode]);

  async function handleUnload() {
    if (session !== null) {
      try {
        await sessionRef.current.updateSessionDoc();
        await sessionRef.current.stopSessionUpdate();
      } catch (error) {
        //console.log(error);
      }
    }
  }

  useEffect(() => {
    const hasConsent = checkStoredConsent();
    if (hasConsent) {
      //console.log("Consenso valido trovato, impostando PermisionPolicy a true");
      setPermisionPolicy(true);
    } else {
      setPermisionPolicy(false);
    }

    const isVisited = checkVisited();
    if (!isVisited) {
      setVisited();
    }
  }, []);

  useEffect(() => {
    if (backgroundManager) {
      setBackgroundManagerRef(backgroundManager);
  
      // Registra il callback usando il nuovo metodo
      if (typeof backgroundManager.setPermissionNeededCallback === 'function') {
        backgroundManager.setPermissionNeededCallback(() => { 
          //console.log('SingleVto: BackgroundManager richiede di mostrare il popup per i permessi di orientamento.');
          setNeedsImmersivePermission(true);
        });
      } else {
        // Potrebbe essere che backgroundManager non sia ancora l'istanza completa
        // o che il metodo non esista per qualche errore di battitura.
        console.warn("PageVto: backgroundManager.setPermissionNeededCallback non trovato o non è una funzione.");
      }
      // Rimuovi la vecchia assegnazione:
      // backgroundManager.onPermissionNeeded = () => { ... }; 
    }
  }, [backgroundManager]);

  useEffect(() => {
    if (!PermisionPolicy) return;

    if (!lineRefDoc || !glassesRefsDocList || !modelsRefsDoc || !sizeRefsDoc) {
   
      return;
    }

    //console.log("Session Start - permesso e tutte le dipendenze pronte");
    const sessionStart = new SessioneWeb();

    sessionStart.startSession();
    sessionStart.startSessionUpdate(5);

    sessionStart.addGlassesRefsDoc(glassesRefsDocList);
    sessionStart.addModelRef(modelsRefsDoc);
    sessionStart.addGlassesSize(sizeRefsDoc);
    sessionStart.addLineaRef(lineRefDoc);
    sessionStart.addBrandRef(brandRef);
    let refGlass, refLine, refModel, refSize;
    [refGlass, refModel, refSize, refLine] = readReferenceToFirebase(
      lineRefDoc,
      glassesRefsDocList,
      modelsRefsDoc,
      sizeRefsDoc
    );
    sessionStart.addVisualizedGlasses(
      refGlass,
      refLine,
      glassesData?.nome_modello,
      0
    );
    sessionStart.addModelloProvato(refModel, refSize, 0);

    setSession(sessionStart);
    sessionRef.current = sessionStart;
    window.addEventListener("beforeunload", handleUnload);

    return () => {
      window.removeEventListener("beforeunload", handleUnload);
    };
  }, [
    PermisionPolicy,
    lineRefDoc,
    glassesRefsDocList,
    modelsRefsDoc,
    sizeRefsDoc,
    brandRef,
    glassesData,
  ]);

  const handleModalClose = () => {
    if (modalTakePhoto) {
      setIsModalOpen(false);
    }
  };

  useEffect(() => {
    if (isMobile && isAndroid) {
      setIsBannerVisible(true);
    } else {
      setIsBannerVisible(false);
    }
  }, [isMobile, isAndroid]);

  const isIconViewOnAppVisible =
    (ANDROID_APP_STORE_URL !== "" || IOS_APP_STORE_URL !== "") && !isInIFrame;

  // Gestione della revoca del consenso
  const handleRevokeConsent = async () => {
    //console.log("[PageVto] Revoca del consenso");

    // 1. Rimuovi i cookie e localStorage e ricarica la pagina dopo
    revokeConsent(true);

    // 2. Termina la sessione Firebase se esiste
    if (session) {
      try {
        await session.updateSessionDoc();
        await session.stopSessionUpdate();
        sessionRef.current = null;
        setSession(null);
      } catch (error) {
        //console.log("[PageVto] Errore nella chiusura della sessione:", error);
      }
    }

    // 3. Reimposta lo stato dell'app per richiedere nuovamente il consenso
    // Non più necessario perché la pagina verrà ricaricata
    // setPermisionPolicy(false);
  };

  // Handler per aprire/chiudere il visualizzatore della Privacy Policy
  const handlePrivacyPolicyView = () => {
    setShowPrivacyPolicy(!showPrivacyPolicy);
  };

  return (
    <>
{needsImmersivePermission && backgroundManagerRef && (
  <ImmersivePermissionButton
    backgroundManager={backgroundManagerRef}
    lang={normLang}
    onPermissionGranted={() => {
      //console.log('SingleVto: Permesso concesso, attivo HDR');
      setNeedsImmersivePermission(false);
      
      // Trova l'indice del primo HDR e attivalo
      // const hdrIndex = currentBgEffects.findIndex(e => e.id === "hdr"); 
      // if (hdrIndex !== -1) {
      //   changeBg(hdrIndex);
      // }
    }}
    onCancel={() => {
      //console.log('SingleVto: Permesso annullato');
      setNeedsImmersivePermission(false);
    }}
  />
)}


      {!ACCESS_DENIED && HAVE_VTO_APP && (
        <HighDefinitionBanner
          IOS_APP_STORE_URL={IOS_APP_STORE_URL}
          ANDROID_APP_STORE_URL={ANDROID_APP_STORE_URL}
          isMobile={isMobile}
          isSafari={isSafari}
          isInIFrame={isInIFrame}
          handleOpenAppStore={handleOpenAppStore}
          LOGO={LOGO}
          MESSAGE_TITLE={MESSAGE_TITLE}
          MESSAGE_SUBTITLE={MESSAGE_SUBTITLE}
        />
      )}
      <div className="App">
        {!PermisionPolicy && (
          <PermissionAndPolicy
            accepAction={handleAcceptPolicy}
            isEmptyState={isEmptyState}
            accessError={accessError}
            accessError2={accessError2}
            lang={lang}
            brandData={brandData}
          />
        )}

        {PermisionPolicy && (
          <>
            <div
              className={`${styles["container-return-clipon"]} ${
                isBannerVisible && !isInIFrame
                  ? styles["with-banner"]
                  : styles["without-banner"]
              }`}
            >
              {/* Return Button */}
              {!isInIFrame &&
                glassesData !== null &&
                selectedVariant !== null && (
                  <div onClick={() => handleReturnOnPage(slectedGlassData)}>
                    <div
                      className={
                        isMobile &&
                        !isSafari &&
                        (IOS_APP_STORE_URL !== "" ||
                          ANDROID_APP_STORE_URL !== "")
                          ? styles["return-on-page-not-safari"]
                          : styles["return-on-page"]
                      }
                    >
                      <FontAwesomeIcon
                        icon={faArrowLeft}
                        className={styles["icon-return-on-page"]}
                      />
                    </div>
                  </div>
                )}

             {modelHasAnimations && (
              <div className={styles["clipped-container"]}>
                <button
                  className={styles["clipped-button"]}
                  onClick={() =>
                    handleAnimationPlay(
                      effectRenderer,
                      isClipped,
                      setIsClipped          ,
                      setIsButtonDisabled // setIsClipped non viene più passato qui
                    )
                  }
                  disabled={isButtonDisabled}
                >
                  <FontAwesomeIcon
                    icon={faPlayCircle}
                    className={styles["clipped-icon-button"]}
                  />
                  <span style={{ fontSize: "15px" }}>
                    {effectRenderer &&
                    effectRenderer.getAnimationName() === "IL_CUT_AN_1"
                      ? "CHANGE LENSE"
                      : !isClipped
                      ? "APPLY CLIP-ONS"
                      : "REMOVE CLIP-ONS"}
                  </span>
                </button>
              </div>
            )}
              

           
              {isIconViewOnAppVisible &&
                glassesData &&
                !isMobile &&
                !ACCESS_DENIED && (
                  <div
                    className={
                      isInIFrame
                        ? styles["pop-up-qr-code-iframe"]
                        : styles["pop-up-qr-code"]
                    }
                    onClick={() => openQrCodePopup(setHDOpen)}
                  >
                    <img
                      src={HdIcon}
                      alt=""
                      className={styles["icon-view-on-app"]}
                    />
                  </div>
                )}
            </div>

            {/* Face Undetected Modal */}
            {frameWithoutPeople && (
              <div
                className={
                  SKIP_PRIVACY_POLICY_WITH_COOKIE
                    ? styles["modal-backdrop-on-people-Two"]
                    : styles["modal-backdrop-on-people"]
                }
              >
                <div className={styles["on-people-message"]}>
                  Face Undetected
                </div>
                <div className={styles["animation-container"]}>
                  <Lottie width={50} animationData={animationData} play loop />
                </div>
              </div>
            )}

            {/* Loading Scene Modal */}
            {loadingScene && (
              <div className={styles["modal-backdrop-on-people"]}>
                <div className={styles["on-people-message"]}>
                  Please wait. We are polishing your lenses
                </div>
                <div className={styles["animation-container"]}>
                  <Lottie
                    width={"100px"}
                    animationData={animationData}
                    play
                    loop
                  />
                </div>
              </div>
            )}

            {/* QR Code Modal */}
            {HDOpen && !isMobile && (
              <div
                className={styles["modal-backdrop-on-people"]}
                onClick={() => closeModalHd(setHDOpen)}
              >
                <ModalQR
                  fgColor={"#000000"}
                  bgColor={"#ffffff"}
                  url={WEBSITE + "?c=" + c + "&m=" + m}
                />
              </div>
            )}

            {glassesData !== null && (
              <>
                <Webcam
                  ref={webcamRef}
                  onUserMediaError={() => console.log("Camera Error")}
                  onLoadedMetadata={handleVideoLoad}
                  videoConstraints={
                    !isMobile ? videoConstraints : videoConstraintsMobile
                  }
                  style={{
                    position: "absolute",
                    marginLeft: "0px",
                    left: 0,

                    right: 0,
                    top: 0,
                    transform: "scaleX(-1)",
                    zIndex: 1,
                    marginBottom: "0px",
                    visibility: "hidden",
                  }}
                ></Webcam>
              

                <canvas
                  ref={canvasRef}
                  className={styles["output_canvas"]}
                  style={{
                    zIndex: 1,
                    width: window.innerWidth,
                    height: window.innerHeight,
                  }}
                ></canvas>
                {isMobile && isMobileBlurActive && (
                  <div
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      width: "100%",
                      height: "100%",
                      zIndex: 0,
                      backdropFilter: "blur(14px)",
                      WebkitBackdropFilter: "blur(14px)",
                      pointerEvents: "none",
                    }}
                  />
                )}
                <div
                  className={
                    !singleView
                      ? styles["slider-position"]
                      : styles["slider-position-single"]
                  }
                  style={{ bottom: listLenght <= 1 ? "10vh" : "",width:"100%" ,left:"20px"}}
                >
                  <div className={styles["slider-container"]}                   style={{ width:"100%" }}
                  >
                    {modelData && !singleView && (
                      <div className={styles["select_size_continer"]} style={{ width:"100%" }}>
                        <div className={styles["photo-container"]} style={{ width:"100%",marginLeft:"1rem" }}>
                          {isFisrtPhoto && !modalTakePhoto && (
                            <>
                              <MiniaturePhoto
                                image={imagePhoto}
                                openModalAction={handleOpenModal}
                                trash={() =>
                                  handleTrashImage(
                                    setTakePhoto,
                                    setIsFirstPhoto,
                                    setIsModalOpen
                                  )
                                }
                                isSingleView={singleView}
                              ></MiniaturePhoto>
                              {/* <div>miniature photo</div> */}
                            </>
                          )}

                          <div style={{display:"flex",justifyContent:"space-between",width:"calc(100& - 40px)",margin:" 0 20px",alignItems:"center"}}>
                          

                          <div style={{ position: "relative" }}>
          <button
            style={{
              display: "flex",
              alignItems: "center",
              padding: "9px",
              backgroundColor: "#fff",
              border: "none",
              zIndex: 999,
              position: "relative",
              border: "1px solid lightgrey",
              borderRadius: "40px",
              cursor: "pointer",
            }}
            onMouseEnter={(e) => {
              const dropdown =
                e.currentTarget.nextElementSibling;
              dropdown.style.opacity = 1;
              dropdown.style.visibility = "visible";
            }}
          >
            <img
              src="./bg_seg/icon_bg_removal.svg"
              style={{ width: 30, height: 30 }}
            />
          </button>
          
          <div
            style={{
              position: "absolute",
              display: "flex",
              flexDirection: "column",
              bottom: "100%",
              left: 1,
              backgroundColor: "#ffffff",
              borderRadius: "4px",
              padding: " 6px 8px",
              opacity: 0,
              borderTopLeftRadius: "40px",
              borderTopRightRadius: "40px",
              paddingBottom: "24px",
              marginBottom: "-24px",
              visibility: "hidden",
              transition: "opacity 0.3s, visibility 0.3s",
            }}
            onMouseEnter={(e) => {
              // Per desktop
              if (window.innerWidth > 768) {
                e.currentTarget.style.opacity = 1;
                e.currentTarget.style.visibility =
                  "visible";
              }
            }}
            onClick={(e) => {
              // Per smartphone
              if (window.innerWidth <= 768) {
                const currentVisibility =
                  e.currentTarget.style.visibility;
                e.currentTarget.style.opacity =
                  currentVisibility === "visible" ? 0 : 1;
                e.currentTarget.style.visibility =
                  currentVisibility === "visible"
                    ? "hidden"
                    : "visible";
              }
            }}
            onMouseLeave={(e) => {
              // Solo per desktop
              if (window.innerWidth > 768) {
                e.currentTarget.style.opacity = 0;
                e.currentTarget.style.visibility = "hidden";
              }
            }}
          >
            {currentBgEffects.map((effect, idx) => ( 
              <div
              key={idx}
              onClick={() => {
                  //console.log("SingleVto: Click su opzione BG:", effect.label, "Index:", idx);
                  if (effect.id === "hdr" && backgroundManagerRef) { // Usa backgroundManagerRef qui
                      const status = backgroundManagerRef.getImmersiveStatus();
                      //console.log("SingleVto: Status immersivo per HDR:", status);
                      if (status.needsUserInteraction) {
                          //console.log("SingleVto: Mostro richiesta permesso per HDR immersivo.");
                          backgroundManagerRef.activeBgEffect = idx; // Pre-seleziona l'effetto
                          setNeedsImmersivePermission(true);
                          // Non chiamare changeBg qui, aspetta il permesso
                          return;
                      }
                  }
                  changeBg(idx); // changeBg è la funzione da PageVto_utils/useThreejsRenderer.js
                                 // che internamente dovrebbe chiamare backgroundManagerRef.toggleBgEffect(idx)
              }}
                style={{
                  padding: "8px  0px",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  transform: "scale(1)",
                  transition: "transform 0.1s ease",
                  // ":hover": { // This CSS-in-JS :hover won't work directly here.
                  // transform: "scale(1.07)", // Handled by onMouseEnter/Leave below
                  // },
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform =
                    "scale(1.05)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform =
                    "scale(1)";
                }}
              >
                { (effect.id === "hdr" && effect.thumbnailSrc) ? (
                        <img 
                            src={effect.thumbnailSrc} 
                            alt={effect.label} 
                            style={{ width: 30, height: 30, borderRadius: 4, border: "1px solid #ccc" }} 
                        />
                    ) : (effect.id === "blur" || (effect.id === "hdr" && !effect.thumbnailSrc)) ? ( // Mostra placeholder per blur o se thumbnail HDR non pronta
                        <div 
                            style={{ 
                                width: 30, 
                                height: 30, 
                                backgroundColor: "#e0e0e0", // Grigio placeholder
                                borderRadius: 4,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '10px',
                                color: '#555'
                            }}
                        >
                            {effect.id === "hdr" ? "HDR" : "Blur"} 
                        </div>
                    ) : effect.src ? ( // Fallback per altri tipi di effetti con 'src' (es. immagine normale)
                         <img 
                            src={effect.src} // Assumendo che per 'image' effect.src sia l'URL dell'immagine
                            alt={effect.label} 
                            style={{ width: 30, height: 30, borderRadius: 4, border: "1px solid #ccc" }}
                        />
                    ) : ( // Fallback finale se nessuna condizione corrisponde
                        <div style={{ width: 30, height: 30, backgroundColor: "#ccc", borderRadius: 4 }} />
                    )}
                    <span style={{ fontSize: 10, color: "#333", marginTop: '2px' }}>
                        {effect.label.replace("HDR Skybox", "Sky").substring(0,10)} 
                    </span>
                    { idx < currentBgEffectsList.length -1 && ( // Evita hr per l'ultimo elemento
                        <hr style={{ width: "80%", margin: "3px 0 0 0", border: "none", height: "1px", backgroundColor: "#e0e0e0" }} />
                    )}
                </div>
            ))}
          </div>
        </div>
                        
                            <SaveFrameButton
                              onClick={handleSaveFrame}
                              brandData={brandData}
                            />
                          </div>


                        </div>
                      </div>
                    )}
                  </div>
                </div>

              <SliderComponent
        handleSelectedIndex={handleSliderSelectedIndex}
        setIsClipped={setIsClipped} // Pass the actual function if needed
        singleView={singleView}     // Pass actual value
        brandData={brandData}       // Pass actual value
        onContinuousChange={handleSliderContinuousChange} // <-- THIS IS THE CRUCIAL CONNECTION
      />

                {modalTakePhoto && (
                  <ModalPhotoShare
                    image={imagePhoto}
                    closeAction={handleModalClose}
                    model={slectedGlassData}
                    isSingleView={singleView}
                    fotoTemplate={takePicTemplate}
                  ></ModalPhotoShare>
                )}

{modelData && singleView && (
  <div className={`${styles["select_size_continer-single"]} `}>
    <div className="">
      {isFisrtPhoto && !modalTakePhoto && (
        <>
          <MiniaturePhoto
            image={imagePhoto}
            openModalAction={handleOpenModal}
            trash={() =>
              handleTrashImage(
                setTakePhoto,
                setIsFirstPhoto,
                setIsModalOpen
              )
            }
            isSingleView={singleView}
          ></MiniaturePhoto>
        </>
      )}


      {/* The following div is modified with Tailwind classes for positioning */}
      <div className="flex justify-between w-full items-center mx-[20px] my-0">
    
        <div style={{ position: "relative" }}>
          <button
            style={{
              display: "flex",
              alignItems: "center",
              padding: "9px",
              backgroundColor: "#fff",
              border: "none",
              zIndex: 999,
              position: "relative",
              border: "1px solid lightgrey",
              borderRadius: "40px",
              cursor: "pointer",
            }}
            onMouseEnter={(e) => {
              const dropdown =
                e.currentTarget.nextElementSibling;
              dropdown.style.opacity = 1;
              dropdown.style.visibility = "visible";
            }}
          >
            <img
              src="./bg_seg/icon_bg_removal.svg"
              style={{ width: 30, height: 30 }}
            />
          </button>
          
          <div
            style={{
              position: "absolute",
              display: "flex",
              flexDirection: "column",
              bottom: "100%",
              left: 1,
              backgroundColor: "#ffffff",
              borderRadius: "4px",
              padding: " 6px 8px",
              opacity: 0,
              borderTopLeftRadius: "40px",
              borderTopRightRadius: "40px",
              paddingBottom: "24px",
              marginBottom: "-24px",
              visibility: "hidden",
              transition: "opacity 0.3s, visibility 0.3s",
            }}
            onMouseEnter={(e) => {
              // Per desktop
              if (window.innerWidth > 768) {
                e.currentTarget.style.opacity = 1;
                e.currentTarget.style.visibility =
                  "visible";
              }
            }}
            onClick={(e) => {
              // Per smartphone
              if (window.innerWidth <= 768) {
                const currentVisibility =
                  e.currentTarget.style.visibility;
                e.currentTarget.style.opacity =
                  currentVisibility === "visible" ? 0 : 1;
                e.currentTarget.style.visibility =
                  currentVisibility === "visible"
                    ? "hidden"
                    : "visible";
              }
            }}
            onMouseLeave={(e) => {
              // Solo per desktop
              if (window.innerWidth > 768) {
                e.currentTarget.style.opacity = 0;
                e.currentTarget.style.visibility = "hidden";
              }
            }}
          >
            {currentBgEffects.map((effect, idx) => ( 
              <div
              key={idx}
              onClick={() => {
                  //console.log("SingleVto: Click su opzione BG:", effect.label, "Index:", idx);
                  if (effect.id === "hdr" && backgroundManagerRef) { // Usa backgroundManagerRef qui
                      const status = backgroundManagerRef.getImmersiveStatus();
                      //console.log("SingleVto: Status immersivo per HDR:", status);
                      if (status.needsUserInteraction) {
                          //console.log("SingleVto: Mostro richiesta permesso per HDR immersivo.");
                          backgroundManagerRef.activeBgEffect = idx; // Pre-seleziona l'effetto
                          setNeedsImmersivePermission(true);
                          // Non chiamare changeBg qui, aspetta il permesso
                          return;
                      }
                  }
                  changeBg(idx); // changeBg è la funzione da PageVto_utils/useThreejsRenderer.js
                                 // che internamente dovrebbe chiamare backgroundManagerRef.toggleBgEffect(idx)
              }}
                style={{
                  padding: "8px  0px",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  transform: "scale(1)",
                  transition: "transform 0.1s ease",
                  // ":hover": { // This CSS-in-JS :hover won't work directly here.
                  // transform: "scale(1.07)", // Handled by onMouseEnter/Leave below
                  // },
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform =
                    "scale(1.05)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform =
                    "scale(1)";
                }}
              >
                { (effect.id === "hdr" && effect.thumbnailSrc) ? (
                        <img 
                            src={effect.thumbnailSrc} 
                            alt={effect.label} 
                            style={{ width: 30, height: 30, borderRadius: 4, border: "1px solid #ccc" }} 
                        />
                    ) : (effect.id === "blur" || (effect.id === "hdr" && !effect.thumbnailSrc)) ? ( // Mostra placeholder per blur o se thumbnail HDR non pronta
                        <div 
                            style={{ 
                                width: 30, 
                                height: 30, 
                                backgroundColor: "#e0e0e0", // Grigio placeholder
                                borderRadius: 4,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '10px',
                                color: '#555'
                            }}
                        >
                            {effect.id === "hdr" ? "HDR" : "Blur"} 
                        </div>
                    ) : effect.src ? ( // Fallback per altri tipi di effetti con 'src' (es. immagine normale)
                         <img 
                            src={effect.src} // Assumendo che per 'image' effect.src sia l'URL dell'immagine
                            alt={effect.label} 
                            style={{ width: 30, height: 30, borderRadius: 4, border: "1px solid #ccc" }}
                        />
                    ) : ( // Fallback finale se nessuna condizione corrisponde
                        <div style={{ width: 30, height: 30, backgroundColor: "#ccc", borderRadius: 4 }} />
                    )}
                    <span style={{ fontSize: 10, color: "#333", marginTop: '2px' }}>
                        {effect.label.replace("HDR Skybox", "Sky").substring(0,10)} 
                    </span>
                    { idx < currentBgEffectsList.length -1 && ( // Evita hr per l'ultimo elemento
                        <hr style={{ width: "80%", margin: "3px 0 0 0", border: "none", height: "1px", backgroundColor: "#e0e0e0" }} />
                    )}
                </div>
            ))}
          </div>
        </div>

        <SaveFrameButton
        onClick={handleSaveFrame}
        brandData={brandData}
      />
      </div>
   </div>
    </div>
)}



                {listLenght > 1 && (
                  <>
                    {!singleView && (
                      <GlassesMenu
                        modelData={modelData}
                        sizeData={sizeData}
                        selectedSizeCode={selectedSizeCode}
                        setSelectedSizeCode={setSelectedSizeCode}
                        setVtoDataModel={setVtoDataModel}
                        setSelectedVariant={setSelectedVariant}
                        handleSelectedGlasses={handleSelectedGlasses}
                        setSelectedCode={setSelectedCode}
                        accessKey={accessKey}
                        selectedCode={selectedCode}
                        brandData={brandData}
                        menuRef={menuRef}
                        cardRefs={cardRefs}
                        isMobile={isMobile}
                        listLenght={listLenght}
                      />
                    )}
                  </>
                )}
              </>
            )}

            {/* Aggiungo il Consent Manager quando l'utente ha dato il consenso */}
            <ConsentManager
              onRevoke={handleRevokeConsent}
              privacyPolicyLink="#"
              onViewPrivacyPolicy={handlePrivacyPolicyView}
              lang={normLang}
            />

            {/* Visualizzatore della Privacy Policy */}
            {showPrivacyPolicy && (
              <PermissionAndPolicy
                isViewMode={true}
                onCloseView={handlePrivacyPolicyView}
                lang={normLang}
                brandData={brandData}
              />
            )}
          </>
        )}
      </div>
    </>
  );
}

export default SingleVto;
