import { useEffect, useState } from "react";
import styles from "../asset/css_master/SingleVto.module.css";
import { WEBSITE, WEBSITEIOS } from "../Utils/constant.js";
import Badge from "./Badge.js";
import ListDotsClasses from "./ListDotsClasses.js";
import ButtonVtoTryOn from "./ButtonVtoTryOn.js";
import { ACTIVE_BASE_URL } from "../root.js";

function GlassesCard(props) {
  const [badge, setBadge] = useState(null);
  const [colors, setColors] = useState([]);
  const [iframeLink, setIframeLink] = useState(null); // Stato per l'iframe link
  const [showPopup, setShowPopup] = useState(false); // Stato per mostrare il popup

  function openTryOn() {
    const isIOS =
      /iPad|iPhone|iPod|Macintosh.+notch/.test(navigator.userAgent) &&
      !window.MSStream;
    let link = null;
    if (isIOS) {
      link = `${WEBSITEIOS}?c=${props.catalogue}&m=${props.glasses.listaTaglieOBJ[0].listaModelli[0].id}`;
    } else {
      link = `${WEBSITE}?c=${props.catalogue}&m=${props.glasses.listaTaglieOBJ[0].listaModelli[0].id}`;
    }
    window.open(link, "_blank", "noopener,noreferrer");
  }

  useEffect(() => {
    const elements = document.querySelectorAll('model-viewer');
    elements.forEach(element => {
      element.addEventListener('wheel', function (e) {
        e.preventDefault();
      }, { passive: true });
    });
  
    return () => {
      elements.forEach(element => {
        element.removeEventListener('wheel', function (e) {
          e.preventDefault();
        });
      });
    };
  }, []);

  
  function open3DViewer() {
    let link = "";
    if (colors.length === 1) {
      // Quando c'è solo un colore, aggiungi il percorso per il variant
      link = `${ACTIVE_BASE_URL}/Arshades3d/${props.visualizzatore3D}/glasses/${props.glasses.id}/variant/${props.glasses.listaTaglieOBJ[0].listaModelli[0].id}`;
    } else {
      // Link standard quando ci sono più colori
      link = `${ACTIVE_BASE_URL}/Arshades3ds/${props.visualizzatore3D}/glasses/${props.glasses.id}`;
    }
    // Imposta il link nell'iframe e mostra il popup
    setIframeLink(link);
    setShowPopup(true);
  }

  useEffect(() => {
    props.glasses.listaCategorieObj.forEach((tag) => {
      if (tag?.group === "Featured") {
        setBadge(tag);
      }
    });

    const newColors = [];
    let uniqueColorsCount = 0; // Contatore per il numero di colori unici
    if (props.glasses.listaTaglieOBJ && props.glasses.listaTaglieOBJ.length > 0) {
      props.glasses.listaTaglieOBJ.forEach((taglia) => {
        taglia.listaModelli.forEach((modello) => {
          newColors.push({
            primary: modello.esaColorFramePrimary,
            secondary: modello.esaColorLensesPrimary
          });
          uniqueColorsCount++;
        });
      });
    }

    setColors(newColors.slice(0, 3)); // Limita i colori visualizzati a 3
    if (uniqueColorsCount > 3) {
      setColors((prevColors) => [...prevColors, "+"]);
    }
  }, [props.glasses]);

  function closePopup() {
    // console.log("CLOSE")
    setShowPopup(false); // Chiudi il popup
  }

  return (
    <div className={styles["card-glasses"]}>
      <div className={styles["cardHeaderContainer"]}>
        {badge && <Badge badge={badge} isCataloguePage={true} />}
  
        {/* Mostra ListDotsClasses solo se ci sono più di un colore */}
        {colors.length > 1 && <ListDotsClasses colors={colors} />}
      </div>
      <div className={styles["container-card-glasses-img"]}>
        <img
          className={styles["card-glasses-img"]}
          src={props.glasses.url_image}
        />
      </div>
      <ButtonVtoTryOn
        glasses={props.glasses}
        openTryOn={openTryOn}
        open3DViewer={open3DViewer}
        verticalLayout={true}
        brandData={props.brandData}
      />

      {/* Popup fullscreen per visualizzare l'iframe */}
      {showPopup && (
  <div className={styles["popup-overlay"]} onClick={closePopup}>
    <div className={styles["popup-content"]} onClick={(e) => e.stopPropagation()}>
      <button className={styles["close-button"]} onClick={closePopup}>
        X
      </button>
      <iframe
        src={iframeLink}
        allow="xr-spatial-tracking"
        allowFullScreen
        className={styles["iframe-fullscreen"]}
        frameBorder="0"
        title="3D Viewer"
      />
    </div>
  </div>
)}

    </div>
  );
}

export default GlassesCard;
