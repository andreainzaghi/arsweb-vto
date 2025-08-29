// Costanti per la durata dei cookie/localStorage
export const MAX_AGE_MINUTES = 2; // Durata del consenso in minuti (2 ore)
export const MAX_AGE_DAYS = 90; // Durata del visited in giorni

export const isInIframe = () => {
  try {
    return window.self !== window.top;
  } catch (e) {
    // Se non possiamo accedere a window.top, siamo probabilmente in un iframe
    return true;
  }
};

export const canUseCookies = () => {
  try {
    // Test per verificare se possiamo scrivere/leggere cookie
    const testName = "_testcookie";
    document.cookie = `${testName}=1; path=/; max-age=10`;
    const canUse = document.cookie.indexOf(testName) !== -1;
    // Pulizia del cookie di test
    document.cookie = `${testName}=1; path=/; max-age=0`;
    return canUse;
  } catch (e) {

    return false;
  }
};

export const checkStoredConsent = () => {

  
  // Controlliamo il tempo rimanente all'inizio della sessione
  checkRemainingTime();
  
  const inIframe = isInIframe();
  const canUse = canUseCookies();
  
  // Se siamo in un iframe o non possiamo usare i cookie, controlliamo prima localStorage
  if (inIframe || !canUse) {

    
    try {
      const storedData = localStorage.getItem('consent');
      if (storedData) {
        const { value, expiry } = JSON.parse(storedData);
        const now = Date.now();
        if (value && now < expiry) {
          const minutiRimanenti = Math.round((expiry - now) / (60 * 1000));

          return true;
        } else {

          localStorage.removeItem('consent');
        }
      }
    } catch (error) {

    }
    
    // Solo se non troviamo niente in localStorage, proviamo con i cookie
    if (canUse) {
      const cookies = document.cookie.split(';');
      const consentFound = cookies.some(cookie => 
        cookie.trim().startsWith('consent=true')
      );
      
      if (consentFound) {

        return true;
      }
    }
  } else {
    // In ambiente normale, prima controlliamo i cookie
    const cookies = document.cookie.split(';');
    const consentFound = cookies.some(cookie => 
      cookie.trim().startsWith('consent=true')
    );
    
    if (consentFound) {

      return true;
    }
    
    // Poi controlliamo localStorage
    try {
      const storedData = localStorage.getItem('consent');
      if (storedData) {
        const { value, expiry } = JSON.parse(storedData);
        const now = Date.now();
        if (value && now < expiry) {
          const minutiRimanenti = Math.round((expiry - now) / (60 * 1000));

          return true;
        } else {

          localStorage.removeItem('consent');
        }
      }
    } catch (error) {

    }
  }

  return false;
};

export const setConsent = (value) => {

  
  const inIframe = isInIframe();
  const canUse = canUseCookies();
  
  try {
    const maxAgeSeconds = MAX_AGE_MINUTES * 60; // Conversione in secondi
    let cookieSaved = false;
    
    // Se non siamo in iframe e possiamo usare i cookie, proviamo prima quelli
    if (!inIframe && canUse) {
      document.cookie = `consent=${value}; path=/; max-age=${maxAgeSeconds}`;
      
      // Verifica se il cookie è stato salvato
      cookieSaved = document.cookie.split(';').some(cookie => 
        cookie.trim().startsWith('consent=true')
      );
      
      if (cookieSaved) {

      }
    }
    
    // Se siamo in un iframe, ci troviamo su Safari, o il cookie non è stato salvato
    // salviamo sempre in localStorage come backup o come metodo principale
    const storageData = {
      value: value,
      expiry: Date.now() + (maxAgeSeconds * 1000) // converti in millisecondi
    };
    localStorage.setItem('consent', JSON.stringify(storageData));


    // Salva anche visited
    setVisited();
    return true;
    
  } catch (error) {

    return false;
  }
};

export const revokeConsent = (reloadPage = false) => {

  
  const canUse = canUseCookies();
  
  try {
    // Rimuovi cookie se possibile
    if (canUse) {
      document.cookie = 'consent=true; path=/; max-age=0';
      document.cookie = 'visited=true; path=/; max-age=0';
    }
    
    // Rimuovi sempre dal localStorage
    localStorage.removeItem('consent');
    localStorage.removeItem('visited');

    
    // Se richiesto, ricarica la pagina
    if (reloadPage) {

      window.location.reload();
    }
    
    return true;
  } catch (error) {

    return false;
  }
};

export const checkVisited = () => {
  // Se non c'è consenso valido, non controlliamo neanche visited
  if (!checkStoredConsent()) {

    return false;
  }

  
  const inIframe = isInIframe();
  const canUse = canUseCookies();
  
  // Se siamo in un iframe o non possiamo usare i cookie, controlliamo prima localStorage
  if (inIframe || !canUse) {
    try {
      const storedVisited = localStorage.getItem('visited');
      
      if (storedVisited) {
        const { value, expiration } = JSON.parse(storedVisited);
        const now = Date.now();
        
        if (now < expiration) {
          const giorniRimanenti = Math.round((expiration - now) / (24 * 60 * 60 * 1000));

          return value;
        } else {

          localStorage.removeItem('visited');
        }
      }
    } catch (e) {

    }
    
    // Solo se non troviamo niente in localStorage e possiamo usare i cookie, proviamo con essi
    if (canUse) {
      try {
        const cookies = document.cookie.split(';');
        const visitedCookie = cookies.find(cookie => cookie.trim().startsWith('visited='));
        
        if (visitedCookie) {

          return true;
        }
      } catch (e) {

      }
    }
  } else {
    // In ambiente normale, prima controlliamo i cookie
    try {
      const cookies = document.cookie.split(';');
      const visitedCookie = cookies.find(cookie => cookie.trim().startsWith('visited='));
      
      if (visitedCookie) {

        return true;
      }
    } catch (e) {

    }
    
    // Poi controlliamo localStorage
    try {
      const storedVisited = localStorage.getItem('visited');
      
      if (storedVisited) {
        const { value, expiration } = JSON.parse(storedVisited);
        const now = Date.now();
        
        if (now < expiration) {
          const giorniRimanenti = Math.round((expiration - now) / (24 * 60 * 60 * 1000));

          return value;
        } else {

          localStorage.removeItem('visited');
        }
      }
    } catch (e) {

    }
  }

  return false;
};

export const setVisited = () => {
  // Verifica che ci sia un consenso valido prima di salvare visited
  if (!checkStoredConsent()) {

    return;
  }

  
  const maxAgeSeconds = MAX_AGE_DAYS * 24 * 60 * 60; // Conversione in secondi
  const inIframe = isInIframe();
  const canUse = canUseCookies();
  
  let cookieSaved = false;
  
  // Se non siamo in iframe e possiamo usare i cookie, proviamo prima quelli
  if (!inIframe && canUse) {
    try {
      // Usa max-age invece di expires
      document.cookie = `visited=true; path=/; max-age=${maxAgeSeconds}`;
      cookieSaved = document.cookie.includes('visited=');
      
      if (cookieSaved) {

      }
    } catch (e) {

    }
  }
  
  // Salva sempre in localStorage come backup o come metodo principale
  try {
    localStorage.setItem('visited', JSON.stringify({
      value: true,
      expiration: Date.now() + (maxAgeSeconds * 1000)
    }));

  } catch (e) {

  }
};

// Funzione per controllare il tempo rimanente per cookie e localStorage
export const checkRemainingTime = () => {

  
  const canUse = canUseCookies();
  const inIframe = isInIframe();
  
  // Controllo tempo rimanente per consenso
  let consentRemainingCookie = 'N/A';
  let consentRemainingStorage = 'N/A';
  
  // Controllo localStorage consenso (che useremo anche per il cookie)
  let consentExpiryTime = null;
  
  try {
    const storedData = localStorage.getItem('consent');
    if (storedData) {
      const { expiry } = JSON.parse(storedData);
      consentExpiryTime = expiry;
      
      const now = Date.now();
      if (now < expiry) {

        const minutiRimanenti = Math.round((expiry - now) / (60 * 1000));
        consentRemainingStorage = `${minutiRimanenti} minuti rimanenti`;
      } else {
        consentRemainingStorage = 'scaduto';
      }
    }
  } catch (e) {

  }
  
  // Controllo cookie consenso usando il tempo di scadenza del localStorage
  if (canUse) {
    try {
      const cookies = document.cookie.split(';');
      const consentCookie = cookies.find(cookie => cookie.trim().startsWith('consent='));
      
      if (consentCookie) {
        if (consentExpiryTime) {
          const now = Date.now();

          if (now < consentExpiryTime) {
            const minutiRimanenti = Math.round((consentExpiryTime - now) / (60 * 1000));
            consentRemainingCookie = `${minutiRimanenti} minuti rimanenti`;
          } else {
            consentRemainingCookie = 'scaduto (ma ancora presente nel browser)';
          }
        } else {
          consentRemainingCookie = `attivo (scade dopo ${MAX_AGE_MINUTES} minuti dall'impostazione)`;
        }
      }
    } catch (e) {

    }
  }
  
  // Controllo tempo rimanente per visited
  let visitedRemainingCookie = 'N/A';
  let visitedRemainingStorage = 'N/A';
  
  // Controllo localStorage visited (che useremo anche per il cookie)
  let visitedExpiryTime = null;
  
  try {
    const storedVisited = localStorage.getItem('visited');
    if (storedVisited) {
      const { expiration } = JSON.parse(storedVisited);
      visitedExpiryTime = expiration;
      
      const now = Date.now();
      if (now < expiration) {
        const giorniRimanenti = Math.round((expiration - now) / (24 * 60 * 60 * 1000));
        const oreRimanenti = Math.round(((expiration - now) % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
        visitedRemainingStorage = `${giorniRimanenti} giorni e ${oreRimanenti} ore rimanenti`;
      } else {
        visitedRemainingStorage = 'scaduto';
      }
    }
  } catch (e) {

  }
  
  // Controllo cookie visited usando il tempo di scadenza del localStorage
  if (canUse) {
    try {
      const cookies = document.cookie.split(';');
      const visitedCookie = cookies.find(cookie => cookie.trim().startsWith('visited='));
      
      if (visitedCookie) {
        if (visitedExpiryTime) {
          const now = Date.now();
          if (now < visitedExpiryTime) {
            const giorniRimanenti = Math.floor((visitedExpiryTime - now) / (24 * 60 * 60 * 1000));
            const oreRimanenti = Math.floor(((visitedExpiryTime - now) % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
            visitedRemainingCookie = `${giorniRimanenti} giorni e ${oreRimanenti} ore rimanenti`;
          } else {
            visitedRemainingCookie = 'scaduto (ma ancora presente nel browser)';
          }
        } else {
          visitedRemainingCookie = `attivo (scade dopo ${MAX_AGE_DAYS} giorni dall'impostazione)`;
        }
      }
    } catch (e) {

    }
  }
  
  // Output risultati

}; 