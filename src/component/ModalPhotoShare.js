import { useEffect, useState } from "react";
import styles from "../asset/css_master/SingleVto.module.css"
import { faXmarkCircle } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import arshades_share from '../asset/logo/arshades-share.svg';
import { drawBannerAndWatermark } from "../Utils/imageUtils";

function ModalPhotoShare(props) {
  const [imageBlob, setImageBlob] = useState(null);
  const { fotoTemplate } = props; 

  // Converti base64 in Blob
  useEffect(() => {
    if (props.image && props.image.startsWith("data:image")) {
      const byteString = atob(props.image.split(',')[1]);
      const mimeString = props.image.split(',')[0].split(':')[1].split(';')[0];
      const ab = new ArrayBuffer(byteString.length);
      const ia = new Uint8Array(ab);
      for (let i = 0; i < byteString.length; i++) {
        ia[i] = byteString.charCodeAt(i);
      }
      const blob = new Blob([ab], { type: mimeString });
      setImageBlob(blob);
    }
  }, [props.image]);

  // Funzione per condividere l'immagine tramite Web Share API
  const handleShare = async (platform) => {
  
    if (navigator.share && props.image) {
      try {
        // Aggiungi il banner all'immagine
        const imageWithBannerBlob = await addBannerToImage(props.image, fotoTemplate);
        
        // Ottieni la data attuale nel formato YYYYMMDD
        const oggi = new Date();
        const anno = oggi.getFullYear();
        const mese = String(oggi.getMonth() + 1).padStart(2, '0');
        const giorno = String(oggi.getDate()).padStart(2, '0');
        const dataFormattata = `${anno}${mese}${giorno}`;
        
        // Pulisci il nome dell'occhiale da caratteri speciali problematici
        let nomeOcchiale = props.model.nomeOcchiale || "";
        // Sostituisci i caratteri speciali con underscore mantenendo la forma originale come PLD_567/S
        nomeOcchiale = nomeOcchiale.replace(/[<>:"/\\|?*]+/g, "_");
  
        let title = " PROVA ";
        let text = nomeOcchiale;
        let files = [
          new File(
            [imageWithBannerBlob],
            `${nomeOcchiale}_${dataFormattata}.jpg`,
            { type: 'image/jpeg' }
          ),
        ];
  
        // Usa Web Share API per condividere il file
        await navigator.share({
          title,
          text,
          files,
        });
        // console.log(`Condivisione su ${platform} avvenuta con successo`);
      } catch (error) {
        // console.error(`Errore durante la condivisione su ${platform}:`, error);
      }
    } else {
      alert('Condivisione di file non supportata su questo dispositivo o browser');
    }
  };
  
  // Funzione per aggiungere il banner all'immagine
  const addBannerToImage = (imageDataUrl, fotoTemplate) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.src = imageDataUrl;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
  
        // Aggiungi il banner qui
        if (fotoTemplate && fotoTemplate.areWatermarksLoaded()) {
          if (fotoTemplate.bb_enabled) {
            drawBannerAndWatermark(
              ctx,
              fotoTemplate,
              'bb',
              canvas.height - fotoTemplate.bb_height,
              canvas
            );
          }
          if (fotoTemplate.bt_enabled) {
            drawBannerAndWatermark(ctx, fotoTemplate, 'bt', 0, canvas);
          }
        }
  
        // Converti il canvas in Blob
        canvas.toBlob((blob) => {
          resolve(blob);
        }, 'image/jpeg');
      };
      img.onerror = (err) => {
        reject(err);
      };
    });
  };  

  return (
    <div className={styles["modal-backdrop"]} onClick={props.closeAction}>
      <div className={props.isSingleView ? styles["share-modal-single"] : styles["share-modal"]} >
        <div className={props.isSingleView ? styles["close-icon-single"] : styles["close-icon"]} onClick={props.closeAction}>  <FontAwesomeIcon icon={faXmarkCircle} className={styles["icon-share-photo"]} /></div>
        <img className={props.isSingleView ? styles["photo-modal-single"] : styles["photo-modal"]} src={props.image} />
        <div className={styles["share-line-modal"]}>
          <div
            className={styles["download-button"]}
            onClick={(e) => {
              e.stopPropagation();
              handleShare('download');
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <img src={arshades_share} alt="share-logo" className={styles["icon-share-photo-down"]} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

}

export default ModalPhotoShare;