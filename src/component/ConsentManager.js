import { useState, useEffect } from 'react';
import styles from '../asset/css_master/ConsentManager.module.css';
import { checkStoredConsent } from '../Utils/cookiesUtilities';

const ConsentManager = ({ onRevoke, onViewPrivacyPolicy, lang = 'en' }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [hasConsent, setHasConsent] = useState(false);

  // Normalizza la lingua per utilizzare solo le lingue supportate
  const supportedLangs = ['en', 'it', 'es', 'fr', 'de'];
  const normalizeLang = () => {
    const lowerLang = (lang || 'en').toLowerCase();
    let langCode = 'en';
    
    if (lowerLang.includes('-')) {
      const [base] = lowerLang.split('-');
      langCode = supportedLangs.includes(base) ? base : 'en';
    } else {
      langCode = supportedLangs.includes(lowerLang) ? lowerLang : 'en';
    }
    
    return langCode;
  };
  
  const currentLang = normalizeLang();
  
  // Dizionario per le traduzioni
  const translations = {
    en: {
      title: 'Consent Management',
      consentStatus: 'Consent status:',
      active: 'Active',
      inactive: 'Inactive',
      viewPolicyPrefix: 'Read our complete',
      viewPolicyLink: 'Privacy Policy',
      revokeTitle: 'Withdraw consent',
      revokeExplanation: 'When you withdraw consent, we will immediately delete your consent data from both cookies and storage, terminate the current VTO session, and require new consent for any subsequent use of our services.',
      revokeButton: 'Withdraw Consent',
      closeButton: 'Close'
    },
    it: {
      title: 'Gestione Consensi',
      consentStatus: 'Stato del consenso:',
      active: 'Attivo',
      inactive: 'Inattivo',
      viewPolicyPrefix: 'Consulta la nostra',
      viewPolicyLink: 'Privacy Policy',
      revokeTitle: 'Revoca consenso',
      revokeExplanation: 'Quando revochi il consenso, elimineremo immediatamente i tuoi dati di consenso sia dai cookie che dal local storage, termineremo la sessione VTO attuale e richiederemo un nuovo consenso per qualsiasi utilizzo successivo dei nostri servizi.',
      revokeButton: 'Revoca Consenso',
      closeButton: 'Chiudi'
    },
    es: {
      title: 'Gestión de Consentimiento',
      consentStatus: 'Estado actual de consentimiento:',
      active: 'Activo',
      inactive: 'Inactivo',
      viewPolicyPrefix: 'Para más información, consulta nuestra',
      viewPolicyLink: 'Política de Privacidad',
      revokeTitle: 'Retirar consentimiento',
      revokeExplanation: 'Cuando retires el consentimiento, eliminaremos inmediatamente tus datos de consentimiento tanto de las cookies como del almacenamiento local, finalizaremos la sesión VTO actual y requeriremos un nuevo consentimiento para cualquier uso posterior de nuestros servicios.',
      revokeButton: 'Retirar Consentimiento',
      closeButton: 'Cerrar'
    },
    fr: {
      title: 'Gestion du Consentement',
      consentStatus: 'État actuel du consentement:',
      active: 'Actif',
      inactive: 'Inactif',
      viewPolicyPrefix: 'Pour plus d\'informations, consultez notre',
      viewPolicyLink: 'Politique de Confidentialité',
      revokeTitle: 'Retirer le consentement',
      revokeExplanation: 'Lorsque vous retirez votre consentement, nous supprimerons immédiatement vos données de consentement des cookies et du stockage local, mettrons fin à la session VTO actuelle et exigerons un nouveau consentement pour toute utilisation ultérieure de nos services.',
      revokeButton: 'Retirer le Consentement',
      closeButton: 'Fermer'
    },
    de: {
      title: 'Einwilligungsverwaltung',
      consentStatus: 'Aktueller Einwilligungsstatus:',
      active: 'Aktiv',
      inactive: 'Inaktiv',
      viewPolicyPrefix: 'Für weitere Informationen lesen Sie unsere',
      viewPolicyLink: 'Datenschutzerklärung',
      revokeTitle: 'Einwilligung widerrufen',
      revokeExplanation: 'Wenn Sie Ihre Einwilligung widerrufen, löschen wir sofort Ihre Einwilligungsdaten sowohl aus Cookies als auch aus dem lokalen Speicher, beenden die aktuelle VTO-Sitzung und fordern für jede weitere Nutzung unserer Dienste eine neue Einwilligung an.',
      revokeButton: 'Einwilligung Widerrufen',
      closeButton: 'Schließen'
    }
  };
  
  const text = translations[currentLang];

  // Controlla lo stato del consenso all'avvio
  useEffect(() => {
    const consent = checkStoredConsent();

    setHasConsent(consent);
  }, []);

  // Apre/chiude il modal
  const toggleModal = () => {
    setIsModalOpen(!isModalOpen);
  };

  // Gestione revoca consenso
  const handleRevoke = () => {

    onRevoke();
    setHasConsent(false);
    setIsModalOpen(false);
  };

  // Gestione visualizzazione Privacy Policy
  const handleViewPrivacyPolicy = () => {

    toggleModal();
    onViewPrivacyPolicy();
  };

  return (
    <div className={styles.consentManager}>
      {/* Pulsante per aprire il gestore consensi */}
      <button 
        className={styles.toggleButton} 
        onClick={toggleModal}
        aria-label="Gestione consensi"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
        </svg>
      </button>

      {/* Modal per la gestione del consenso */}
      {isModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <h2>{text.title}</h2>
              <button 
                className={styles.closeButton} 
                onClick={toggleModal}
                aria-label={text.closeButton}
              >
                &times;
              </button>
            </div>
            <div className={styles.modalContent}>
              <div className={styles.consentStatus}>
                <div className={styles.statusRow}>
                  <span className={styles.statusLabel}>{text.consentStatus}</span>
                  <div className={styles.statusValue}>
                    <div className={hasConsent ? styles.statusCircleActive : styles.statusCircleInactive}></div>
                    {/* <span className={hasConsent ? styles.consentActive : styles.consentInactive}>
                      {hasConsent ? text.active : text.inactive}
                    </span> */}
                  </div>
                </div>
              </div>
              
              <div className={styles.policyLink}>
                <span className={styles.policyText}>
                  {text.viewPolicyPrefix} <span onClick={handleViewPrivacyPolicy} className={styles.linkText}>{text.viewPolicyLink}</span>
                </span>
              </div>
              
              {hasConsent && (
                <div className={styles.consentActions}>
                <button 
                  className={styles.revokeButton} 
                  onClick={handleRevoke}
                >
                  {text.revokeButton}
                </button>
              </div>
                // <div className={styles.revokeSection}>
                //   <h3>{text.revokeTitle}</h3>
                //   <p className={styles.revokeExplanation}>
                //     {text.revokeExplanation}
                //   </p>
                //   <div className={styles.consentActions}>
                //     <button 
                //       className={styles.revokeButton} 
                //       onClick={handleRevoke}
                //     >
                //       {text.revokeButton}
                //     </button>
                //   </div>
                // </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConsentManager; 