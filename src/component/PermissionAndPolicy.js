import React, { useState, useEffect, useRef } from "react";
import styles from "../asset/css_master/SingleVto.module.css";
import Accordion from "./Accordion";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { LOGOPERM } from "../Utils/constant";
import Camera from "./Camera";

function PermissionAndPolicy({ accepAction, isEmptyState, accessError, accessError2, lang, brandData, isViewMode = false, onCloseView }) {
  // Calcola il codice lingua supportato.
  const supported = new Set(["en", "it", "es", "fr", "de"]);
  const lowerLang = (lang || "en").toLowerCase();
  let langCode = "en";
  if (lowerLang.includes("-")) {
    const [base] = lowerLang.split("-");
    langCode = supported.has(base) ? base : "en";
  } else {
    langCode = supported.has(lowerLang) ? lowerLang : "en";
  }

  // Oggetto contenente i testi statici per ciascuna lingua
  const texts = {
    en: {
      subtitle: "Please read and accept the Legal Terms to proceed",
      termsTitle: "Terms and Conditions",
      privacyTitle: "Privacy Policy",
      acceptButton: "Accept",
      declineButton: "Decline",
      closeButton: "Close",
      cameraError: "Allow access to your webcam and check that it is not already in use.",
      accessError: "YOU DON'T HAVE PERMISSION FOR ACCESS.",
      accessError2: "THIS PAGE IS NOT AVAILABLE BECAUSE THE BRAND IS NOT PUBLIC.",
      declineMessage: "You need to reload the page to access the virtual try-on experience.",
      languageSelect: "Select language",
      applyButton: "Apply",
      languageLabel: "Language:"
    },
    it: {
      subtitle: "Leggi e accetta i Termini Legali per procedere",
      termsTitle: "Termini e Condizioni",
      privacyTitle: "Politica sulla Privacy",
      acceptButton: "Accetta",
      declineButton: "Declina",
      closeButton: "Chiudi",
      cameraError: "Consenti l'accesso alla tua webcam e verifica che non sia già in uso.",
      accessError: "NON HAI IL PERMESSO DI ACCEDERE.",
      accessError2: "QUESTA PAGINA NON È DISPONIBILE PERCHÉ IL BRAND NON È PUBBLICO.",
      declineMessage: "È necessario ricaricare la pagina per accedere all'esperienza di prova virtuale.",
      languageSelect: "Seleziona lingua",
      applyButton: "Applica",
      languageLabel: "Lingua:"
    },
    es: {
      subtitle: "Por favor, lee y acepta los T\u00e9rminos Legales para continuar",
      termsTitle: "T\u00e9rminos y Condiciones",
      privacyTitle: "Pol\u00edtica de Privacidad",
      acceptButton: "Aceptar",
      declineButton: "Rechazar",
      closeButton: "Cerrar",
      cameraError: "Permite el acceso a tu webcam y verifica que no est\u00e9 ya en uso.",
      accessError: "NO TIENES PERMISO PARA ACCEDER.",
      accessError2: "ESTA P\u00c1GINA NO EST\u00c1 DISPONIBLE PORQUE LA MARCA NO ES P\u00daBLICA.",
      declineMessage: "Necesitas recargar la página para acceder a la experiencia de prueba virtual.",
      languageSelect: "Seleccionar idioma",
      applyButton: "Aplicar",
      languageLabel: "Idioma:"
    },
    fr: {
      subtitle: "Veuillez lire et accepter les conditions légales pour continuer",
      termsTitle: "Conditions Générales",
      privacyTitle: "Politique de Confidentialité",
      acceptButton: "Accepter",
      declineButton: "Refuser",
      closeButton: "Fermer",
      cameraError: "Autorisez l'accès à votre webcam et vérifiez qu'elle n'est pas déjà utilisée.",
      accessError: "VOUS N'AVEZ PAS LA PERMISSION D'ACCÉDER.",
      accessError2: "CETTE PAGE N'EST PAS DISPONIBLE CAR LA MARQUE N'EST PAS PUBLIQUE.",
      declineMessage: "Vous devez recharger la page pour accéder à l'expérience d'essayage virtuel.",
      languageSelect: "Sélectionner la langue",
      applyButton: "Appliquer",
      languageLabel: "Langue:"
    },
    de: {
      subtitle: "Bitte lesen und akzeptieren Sie die rechtlichen Bedingungen, um fortzufahren",
      termsTitle: "Geschäftsbedingungen",
      privacyTitle: "Datenschutzrichtlinie",
      acceptButton: "Akzeptieren",
      declineButton: "Ablehnen",
      closeButton: "Schließen",
      cameraError: "Erlauben Sie den Zugriff auf Ihre Webcam und überprüfen Sie, ob diese nicht bereits verwendet wird.",
      accessError: "SIE HABEN KEINE BERECHTIGUNG ZUM ZUGRIFF.",
      accessError2: "DIESE SEITE IST NICHT VERFÜGBAR, WEIL DIE MARKE NICHT ÖFFENTLICH IST.",
      declineMessage: "Sie müssen die Seite neu laden, um auf die virtuelle Anprobe-Erfahrung zuzugreifen.",
      languageSelect: "Sprache auswählen",
      applyButton: "Anwenden",
      languageLabel: "Sprache:"
    }
  };

  const [openPanel, setOpenPanel] = useState(isViewMode ? 2 : 0);
  const [error, setError] = useState(false);
  const [isCameraAccepted, setIsCameraAccepted] = useState(false);
  const [displayCameraAccept, setIsCameraAcceptedDisplay] = useState(false);
  const [privacyPolicy, setPrivacyPolicy] = useState('');
  const [termsAndCondition, setTermAndCondition] = useState();
  const [readPolicy, setRead] = useState(false);
  const [declined, setDeclined] = useState(false);
  const [enableAcceptButton, setEnableAcceptButton] = useState(false);
  const [permissionsAccepted, setPermissionsAccepted] = useState(false);
  const [permissionsRequested, setPermissionsRequested] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(langCode);
  const [currentUILang, setCurrentUILang] = useState(langCode);
  const policyContainerRef = useRef(null);



  const handleAnchorClick = (e, targetId) => {
    e.preventDefault(); // Previeni il comportamento predefinito
    e.stopPropagation(); // IMPORTANTE: Ferma la propagazione dell'evento
    
    // Trova l'elemento target usando il suo ID
    const targetElement = document.getElementById(targetId);
    if (!targetElement) return;
    
    // Assicurati che il pannello rimanga aperto
    if (openPanel !== 2) {
      setOpenPanel(2);
      
      // Devi aspettare che il pannello si apra prima di scorrere
      setTimeout(() => scrollToElement(targetElement), 100);
    } else {
      // Il pannello è già aperto, scorri immediatamente
      scrollToElement(targetElement);
    }
  };
  
  // Funzione dedicata per lo scrolling
  const scrollToElement = (element) => {
    if (!element) return;
    
    // Usa il ref al contenitore se disponibile, altrimenti cerca il contenitore nel DOM
    const container = policyContainerRef.current || 
                      document.querySelector(`.${styles["policy-open"]}`);
    
    if (container) {
      const containerRect = container.getBoundingClientRect();
      const elementRect = element.getBoundingClientRect();
      
      // Calcola la posizione di scroll
      const scrollTop = elementRect.top - containerRect.top + container.scrollTop - 20; // -20px per margine
      
      // Esegui lo scroll
      container.scrollTo({
        top: scrollTop,
        behavior: 'smooth'
      });
    }
  };
  // Funzione per trasformare le tabelle Markdown in HTML direttamente
  const convertTablesToHtml = (content) => {
    if (!content) return '';
    
    // Dividi il contenuto in linee
    const lines = content.split('\n');
    let result = [];
    let inTable = false;
    let tableLines = [];
    
    // Cerca le tabelle nel contenuto
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      // Controlla se questa linea inizia una tabella
      if (!inTable && line.startsWith('|') && line.endsWith('|')) {
        inTable = true;
        tableLines = [line];
      }
      // Se siamo già in una tabella, continua ad aggiungere linee
      else if (inTable && line.startsWith('|')) {
        tableLines.push(line);
      }
      // Se eravamo in una tabella ma questa linea non fa parte della tabella
      else if (inTable) {
        // Converti la tabella in HTML
        const tableHtml = processTableToHtml(tableLines);
        result.push(tableHtml);
        inTable = false;
        
        // Aggiungi la linea corrente se non è vuota
        if (line) {
          result.push(line);
        }
      }
      // Linea normale (non in una tabella)
      else {
        result.push(line);
      }
    }
    
    // Gestisci il caso in cui il documento finisca con una tabella
    if (inTable) {
      const tableHtml = processTableToHtml(tableLines);
      result.push(tableHtml);
    }
    
    return result.join('\n');
  };
  
  // Funzione per convertire le linee della tabella in HTML
  const processTableToHtml = (tableLines) => {
    if (tableLines.length < 3) return tableLines.join('\n'); // Tabella non valida
    
    const headerRow = tableLines[0];
    const separatorRow = tableLines[1];
    const dataRows = tableLines.slice(2);
    
    // Estrai le intestazioni della tabella
    const headers = headerRow
      .split('|')
      .filter(cell => cell.trim() !== '')
      .map(cell => cell.trim());
    
    // Costruisci la tabella HTML
    let tableHtml = '<table>\n<thead>\n<tr>\n';
    
    // Aggiungi le celle di intestazione
    headers.forEach(header => {
      tableHtml += `  <th>${header}</th>\n`;
    });
    
    tableHtml += '</tr>\n</thead>\n<tbody>\n';
    
    // Aggiungi le righe di dati
    dataRows.forEach(row => {
      const cells = row
        .split('|')
        .filter(cell => cell.trim() !== '')
        .map(cell => cell.trim());
      
      tableHtml += '<tr>\n';
      cells.forEach(cell => {
        tableHtml += `  <td>${cell}</td>\n`;
      });
      tableHtml += '</tr>\n';
    });
    
    tableHtml += '</tbody>\n</table>';
    
    return tableHtml;
  };

  // Effetto per aggiornare la lingua dell'interfaccia quando cambia selectedLanguage in modalità visualizzazione
  useEffect(() => {
    if (isViewMode) {
      setCurrentUILang(selectedLanguage);
    }
  }, [selectedLanguage, isViewMode]);

  useEffect(() => {
    const loadData = async () => {
      if (!readPolicy) {
        try {
          // Determina quale lingua usare per caricare i file
          const loadLangCode = isViewMode ? selectedLanguage : langCode;
          
          // Costruisci il percorso del file policy da caricare
          const policyPath = `/policies/privacy/${loadLangCode}_arshades_vto_privacy_policy_5_1_ver_21032025.md`;
          
          try {
            // console.log(`[PermissionAndPolicy] Tentativo di caricamento policy da ${policyPath}`);
            // Carica il file con fetch
            const response = await fetch(policyPath, { cache: 'no-cache' });
            
            if (response.ok) {
              const textContent = await response.text();
              // console.log(`[PermissionAndPolicy] Policy caricata con successo, lunghezza: ${textContent.length} caratteri`);
              
              // Converti le tabelle in HTML prima di passare il contenuto a ReactMarkdown
              const processedContent = convertTablesToHtml(textContent);
              setPrivacyPolicy(processedContent);
            } else {
              // console.log(`[PermissionAndPolicy] Policy non trovata al percorso ${policyPath}, utilizzo fallback`);
              // Fallback alla lingua inglese
              const fallbackPath = '/policies/EN_ARShades_VTO_Privacy_Policy_5_ver_20032025.md';
              const fallbackResponse = await fetch(fallbackPath, { cache: 'no-cache' });
              
              if (fallbackResponse.ok) {
                const fallbackContent = await fallbackResponse.text();
                const processedContent = convertTablesToHtml(fallbackContent);
                setPrivacyPolicy(processedContent);
              } else {
                setPrivacyPolicy("Impossibile caricare la Privacy Policy. Contatta l'amministratore del sito.");
              }
            }
          } catch (e) {
            // console.error("[PermissionAndPolicy] Errore nel caricamento del file:", e);
            setPrivacyPolicy("Errore nel caricamento della Privacy Policy. Contatta l'amministratore del sito.");
          }
          
          // Carica i termini e condizioni da file MD (stesso approccio)
          try {
            const termsPath = `/policies/terms/arshades-vto-terms-${loadLangCode}.md`;
            // console.log(`[PermissionAndPolicy] Tentativo di caricamento termini da ${termsPath}`);
            
            const termsResponse = await fetch(termsPath, { cache: 'no-cache' });
            
            if (termsResponse.ok) {
              const termsContent = await termsResponse.text();
              // console.log(`[PermissionAndPolicy] Termini caricati con successo, lunghezza: ${termsContent.length} caratteri`);
              
              const processedContent = convertTablesToHtml(termsContent);
              setTermAndCondition({ content: processedContent });
            } else {
              // Fallback
              const fallbackTermsPath = '/policies/terms/arshades-vto-terms-en.md';
              const fallbackTermsResponse = await fetch(fallbackTermsPath, { cache: 'no-cache' });
              
              if (fallbackTermsResponse.ok) {
                const fallbackTermsContent = await fallbackTermsResponse.text();
                const processedContent = convertTablesToHtml(fallbackTermsContent);
                setTermAndCondition({ content: processedContent });
              } else {
                setTermAndCondition({ content: "Impossibile caricare i Termini e Condizioni. Contatta l'amministratore del sito." });
              }
            }
          } catch (e) {
            // console.error("[PermissionAndPolicy] Errore nel caricamento dei termini:", e);
            setTermAndCondition({ content: "Errore nel caricamento dei Termini e Condizioni. Contatta l'amministratore del sito." });
          }
          
          setRead(true);
        } catch (error) {
          // console.error("Errore nel caricamento dei dati:", error);
        }
      }
    };

    loadData();
  }, [langCode, readPolicy, selectedLanguage, isViewMode]);

  useEffect(() => {
    setEnableAcceptButton(
      (isViewMode || isCameraAccepted) && !error && privacyPolicy && termsAndCondition && !isEmptyState
    );
  }, [isCameraAccepted, error, privacyPolicy, termsAndCondition, isEmptyState, isViewMode]);

  useEffect(() => {
    if (permissionsAccepted) {
      setEnableAcceptButton(true);
    }
  }, [permissionsAccepted]);

  useEffect(() => {
    // Se siamo in modalità visualizzazione, apri automaticamente il pannello della Privacy Policy
    if (isViewMode) {
      setOpenPanel(2); // 2 è il numero del pannello della Privacy Policy
    }
  }, [isViewMode]);

  const handlePanelChange = (panel) => {
    setOpenPanel(panel === openPanel ? 0 : panel);
  };

  function handleCameraAccept() {
    setIsCameraAccepted(true);
    setPermissionsAccepted(true);
  }

  function handlePrivacyAccept() {
    // console.log('[PermissionAndPolicy] Inizio handlePrivacyAccept');
    
    if (isViewMode && onCloseView) {
      onCloseView();
      return;
    }
    
    if (error) {
      // console.log("[PermissionAndPolicy] Camera access error:", error);
      return;
    }
    
    if (!isCameraAccepted) {
      // console.log("[PermissionAndPolicy] Camera non ancora accettata");
      setIsCameraAcceptedDisplay(true);
      return;
    }
    
    if (!termsAndCondition || !privacyPolicy) {
      // console.log("[PermissionAndPolicy] Terms o Privacy non accettati");
      return;
    }
    
    // console.log("[PermissionAndPolicy] Tutte le condizioni verificate, chiamando accepAction");
    if (permissionsRequested) {
      accepAction();
    } else {
      setPermissionsRequested(true);
      accepAction();
    }
  }

  function handlePrivacyDecline() {
    // console.log('[PermissionAndPolicy] Utente ha declinato i termini');
    
    // Inizializza i permessi necessari per assicurare che il sistema sia pronto
    setIsCameraAccepted(false);
    setPermissionsAccepted(false);
    setPermissionsRequested(false);
    
    // Mostra la pagina nera
    setDeclined(true);
  }

  function handleCameraError(error) {
    setError(error);
  }
  
  function handleLanguageChange(e) {
    setSelectedLanguage(e.target.value);
    if (isViewMode) {
      // In modalità visualizzazione, aggiorna immediatamente la lingua e forza il ricaricamento
      setRead(false);
    }
  }

  const createIdFromText = (children) => {
    if (!children) return '';
    
    // Converti il contenuto del children in stringa
    const text = React.Children.toArray(children)
      .map(child => {
        if (typeof child === 'string') return child;
        if (typeof child === 'object' && child.props && child.props.children) {
          return React.Children.toArray(child.props.children).join('');
        }
        return '';
      })
      .join('');
    
    // Crea un ID valido dal testo (rimuovi caratteri speciali, spazi, ecc.)
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };
  

  
  function applyLanguageChange() {
    if (isViewMode) {
      // In modalità visualizzazione, abbiamo già cambiato lingua tramite useEffect,
      // non serve ricaricare la pagina, ma forziamo il ricaricamento dei contenuti
      setRead(false);
    } else {
      // In modalità normale, ricarica la pagina con il nuovo parametro di lingua
      const url = new URL(window.location.href);
      url.searchParams.set('lang', selectedLanguage);
      window.location.href = url.toString();
    }
  }

  const buttonStyle = brandData?.catalogsPageStyle ? {
    backgroundColor: brandData.catalogsPageStyle.primaryColor || brandData.catalogsPageStyle.primary_color
  } : {};
  
  const containerStyle = isViewMode ? { 
    position: 'fixed', 
    top: 0, 
    left: 0, 
    right: 0, 
    bottom: 0, 
    zIndex: 9999, 
    background: 'white',
    overflow: 'auto' 
  } : {};

  // Stile per la pagina di declino
  const declinePageStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10000,
    backgroundColor: 'black',
    color: 'white',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'column',
    textAlign: 'center',
    padding: '20px'
  };
  
  // Stile per il pulsante Apply
  const applyButtonStyle = brandData?.catalogsPageStyle ? {
    // backgroundColor: brandData.catalogsPageStyle.primaryColor || brandData.catalogsPageStyle.primary_color
  } : {};


  

  // Utilizza la lingua attuale per i testi dell'interfaccia
  const currentTexts = isViewMode ? texts[selectedLanguage] : texts[langCode];

  // Stile per il selettore di lingua con posizionamento assoluto
  const languageSelectorStyle = {
    position: 'absolute',
    bottom: '40px',
    left: '0',
    right: '0',
    textAlign: 'center',
    zIndex: '100',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '10px'
  };

  const languageLabelStyle = {
    color: brandData?.catalogsPageStyle?.primaryColor || brandData?.catalogsPageStyle?.primary_color,
    fontSize: '14px'
  };

  // Se l'utente ha declinato, mostra la pagina nera con il messaggio
  if (declined) {
    return (
      <div style={declinePageStyle}>
        <p style={{ fontSize: '18px', margin: '20px' }}>
          {currentTexts.declineMessage}
        </p>
      </div>
    );
  }

  // Renderizzazione del componente
  return (
    <div className={styles["permission_policy"]} style={containerStyle}>
      <div className={styles["logo_policy_arshades"]}>
        <img className={styles["logo_iamge_policy"]} src={LOGOPERM} alt="Logo" />
      </div>
      <div className={styles["title"]}>
        {/* Ver 1.0 (1001) */}
      </div>
      
      <div className={styles["subtitle-policy"]}>
        {!isViewMode && currentTexts.subtitle}
      </div>
      
      {/* Privacy Policy Accordion */}
      <Accordion
        panel={2}
        openPanel={openPanel}
        handlePanelChange={handlePanelChange}
        title={currentTexts.privacyTitle}
      >
        <div className={styles["policy-open"]} ref={policyContainerRef}>
          {privacyPolicy ? (
      <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeRaw]}
      components={{
        p: ({node, ...props}) => <p className={styles["paragrafo-policy"]} {...props} />,
        h1: ({node, ...props}) => <h1 className={styles["title-policy"]} id={createIdFromText(props.children)} {...props} />,
        h2: ({node, ...props}) => <h2 className={styles["title-policy"]} id={createIdFromText(props.children)} {...props} />,
        h3: ({node, ...props}) => <h3 className={styles["title-policy"]} id={createIdFromText(props.children)} {...props} />,
        ul: ({node, ...props}) => {
          const filteredProps = { ...props };
          delete filteredProps.ordered;
          return <ul className={styles["lista-policy"]} {...filteredProps} />;
        },
        li: ({node, ...props}) => {
          const filteredProps = { ...props };
          delete filteredProps.ordered;
          return <li className={styles["item-policy"]} {...filteredProps} />;
        },
        a: ({node, href, ...props}) => {
          if (href && href.startsWith('#')) {
            return (
              <a
                href={href}
                onClick={(e) => {
                  // Ferma l'evento completamente qui
                  e.preventDefault();
                  e.stopPropagation();
                  // Usa un piccolo timeout per assicurarsi che l'evento non raggiunga l'Accordion
                  setTimeout(() => handleAnchorClick(e, href.substring(1)), 0);
                  return false; // Per sicurezza aggiuntiva
                }}
                className={styles["link-policy"]}
                {...props}
              />
            );
          }
          return <a href={href} className={styles["link-policy"]} {...props} />;
        },
        table: ({node, ...props}) => <table className={styles["tabella-policy"]} {...props} />,
        thead: ({node, ...props}) => <thead className={styles["tabella-header"]} {...props} />,
        tbody: ({node, ...props}) => <tbody className={styles["tabella-body"]} {...props} />,
        tr: ({node, ...props}) => {
          const filteredProps = { ...props };
          delete filteredProps.isHeader;
          return <tr className={styles["tabella-riga"]} {...filteredProps} />;
        },
        th: ({node, ...props}) => {
          const filteredProps = { ...props };
          delete filteredProps.isHeader;
          return <th className={styles["tabella-intestazione"]} {...filteredProps} />;
        },
        td: ({node, ...props}) => <td className={styles["tabella-cella"]} {...props} />
      }}
    >
      {privacyPolicy}
    </ReactMarkdown>
          ) : (
            <p>Caricamento in corso...</p>
          )}
        </div>
      </Accordion>
      
      {/* Terms & Conditions Accordion */}
      <Accordion
        panel={1}
        openPanel={openPanel}
        handlePanelChange={handlePanelChange}
        title={currentTexts.termsTitle}
      >
        <div className={styles["policy-open"]}>
          {termsAndCondition?.content ? (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeRaw]}
              components={{
                p: ({node, ...props}) => <p className={styles["paragrafo-policy"]} {...props} />,
                h1: ({node, ...props}) => <h1 className={styles["title-policy"]} {...props} />,
                h2: ({node, ...props}) => <h2 className={styles["title-policy"]} {...props} />,
                h3: ({node, ...props}) => <h3 className={styles["title-policy"]} {...props} />,
                ul: ({node, ...props}) => {
                  const filteredProps = { ...props };
                  delete filteredProps.ordered;
                  return <ul className={styles["lista-policy"]} {...filteredProps} />;
                },
                li: ({node, ...props}) => {
                  const filteredProps = { ...props };
                  delete filteredProps.ordered;
                  return <li className={styles["item-policy"]} {...filteredProps} />;
                },
                table: ({node, ...props}) => <table className={styles["tabella-policy"]} {...props} />,
                thead: ({node, ...props}) => <thead className={styles["tabella-header"]} {...props} />,
                tbody: ({node, ...props}) => <tbody className={styles["tabella-body"]} {...props} />,
                tr: ({node, ...props}) => {
                  const filteredProps = { ...props };
                  delete filteredProps.isHeader;
                  return <tr className={styles["tabella-riga"]} {...filteredProps} />;
                },
                th: ({node, ...props}) => {
                  const filteredProps = { ...props };
                  delete filteredProps.isHeader;
                  return <th className={styles["tabella-intestazione"]} {...filteredProps} />;
                },
                td: ({node, ...props}) => <td className={styles["tabella-cella"]} {...props} />
              }}
            >
              {termsAndCondition.content}
            </ReactMarkdown>
          ) : (
            <p>Caricamento in corso...</p>
          )}
        </div>
      </Accordion>
     
     
      {/* Bottoni Accept/Decline */}
      <div className={styles["privacy-button-container"]}>
        {!isViewMode && (
          <button
            className={styles["decline-container"]}
            onClick={handlePrivacyDecline}
            disabled={!isViewMode && (!isEmptyState || accessError2)}
            style={brandData?.catalogsPageStyle?.backgroundColor ? {
              color: brandData.catalogsPageStyle.backgroundColor,
              border: `2px solid ${brandData.catalogsPageStyle.backgroundColor}`
            } : {}}
          >
            {currentTexts.declineButton}
          </button>
        )}
        <button
          className={styles["accept-container"]}
          onClick={handlePrivacyAccept}
          disabled={!isViewMode && (!isEmptyState || accessError2)}
          style={buttonStyle}
        >
          {isViewMode ? currentTexts.closeButton : currentTexts.acceptButton}
        </button>
      </div>
      
      {/* Camera Component (if not in view mode) */}
      {!isViewMode && !isCameraAccepted && (
        <Camera
          acceptAction={handleCameraAccept}
          onError={handleCameraError}
          message={error}
          display={displayCameraAccept}
        />
      )}
      
      {/* Error messages */}
      {!isViewMode && error && (
        <div>
          <p>UNABLE TO DETECT CAMERA</p>
          <p className={styles["error-display-camera"]}>
            {currentTexts.cameraError}
          </p>
        </div>
      )}
      {!isViewMode && accessError && (
        <div>
          <p className={styles["error-display-camera"]}>
            {currentTexts.accessError}
          </p>
        </div>
      )}
      {!isViewMode && accessError2 && (
        <div>
          <p className={styles["error-display-camera"]}>
            {currentTexts.accessError2}
          </p>
        </div>
      )}
     
      {/* Selettore lingua - posizionamento assoluto prima del footer */}
      <div className={styles["language-selector"]} style={languageSelectorStyle}>
        <span className={styles["language-apply-button"]} style={languageLabelStyle}>{texts[isViewMode ? selectedLanguage : langCode].languageLabel}</span> 
        <select 
          className={styles["language-select"]} 
          value={selectedLanguage}
          onChange={handleLanguageChange}
        >
          <option value="en">English</option>
          <option value="it">Italiano</option>
          <option value="es">Español</option>
          <option value="fr">Français</option>
          <option value="de">Deutsch</option>
        </select>
        <button 
          className={styles["language-apply-button"]}
          onClick={applyLanguageChange}
          style={applyButtonStyle}
        >
          {texts[selectedLanguage].applyButton}
        </button>
      </div>
      
      {/* Footer */}
      <div className={styles.poweredby}>
        Powered by <a href="https://www.arshades.it/it/" className={styles.poweredbyARShades}>ARShades</a>
      </div>
    </div>
  );
}

export default PermissionAndPolicy;