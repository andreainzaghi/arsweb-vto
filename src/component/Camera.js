import { useEffect, useState } from "react";
import styles from "../asset/css_master/SingleVto.module.css"

function Camera(props) {
  const [hasConsent, setHasConsent] = useState(false);
  const [cameraRequested, setCameraRequested] = useState(false);

  useEffect(() => {
    // Verifichiamo lo stato del permesso solo quando richiesto dall'utente
    // o se il componente è appena stato montato
    async function checkCameraPermission() {
      // Evitiamo richieste multiple
      if (cameraRequested) return;
      
      setCameraRequested(true);

      
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        
        // Chiudiamo lo stream immediatamente dopo aver ottenuto il permesso
        // per evitare di tenere la fotocamera aperta inutilmente
        stream.getTracks().forEach(track => track.stop());
        
        setHasConsent(true);
        props.acceptAction();

      } catch (error) {
        console.error("Camera permission denied:", error);
        props.onError(error);
      }
    }
    
    // Chiamiamo la funzione subito per verificare i permessi
    checkCameraPermission();
  }, [props, cameraRequested]);

  if (!navigator.mediaDevices) {
    return <p>La fotocamera non è supportata dal tuo browser</p>;
  }

  if (!hasConsent) {
    if (props.message === false) {
      if (props.display) {
        return <p className={styles["error-display-camera"]}>Per proseguire devi prima concedere a WebVto.it il permesso di utilizzare la fotocamera</p>;
      }
    }
  }

  return (
    <div>
      {/* Contenuto vuoto quando la fotocamera è accettata */}
    </div>
  );
}

export default Camera;
