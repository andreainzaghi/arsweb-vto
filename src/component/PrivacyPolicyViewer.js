import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import styles from '../asset/css_master/PrivacyPolicyViewer.module.css';

const PrivacyPolicyViewer = ({ onClose, lang = 'it' }) => {
  const [policyContent, setPolicyContent] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPolicy = async () => {
      try {
        // Normalizza il codice della lingua e costruisci il percorso del file
        const normalizedLang = lang ? lang.toLowerCase().substring(0, 2) : 'it';
        
        // Prova a caricare il file markdown della privacy policy nella lingua selezionata
        let mdFile;
        try {
          mdFile = await import(`../asset/markdown/privacy_policy_${normalizedLang}.md`);
        } catch (error) {

          // Se la lingua non è disponibile, carica la policy in inglese
          mdFile = await import('../asset/markdown/privacy_policy_en.md');
        }

        // Esegui il fetch del file Markdown
        const response = await fetch(mdFile.default);
        const text = await response.text();
        setPolicyContent(text);
        setIsLoading(false);
      } catch (error) {
        console.error('[PrivacyPolicyViewer] Errore nel caricamento della privacy policy:', error);
        setPolicyContent('# Errore nel caricamento della Privacy Policy\n\nSi è verificato un errore durante il caricamento del documento.');
        setIsLoading(false);
      }
    };

    fetchPolicy();
  }, [lang]);

  return (
    <div className={styles.policyOverlay} onClick={onClose}>
      <div className={styles.policyViewer} onClick={e => e.stopPropagation()}>
        <div className={styles.policyHeader}>
          <h2>Informativa sulla Privacy</h2>
          <button 
            className={styles.closeButton} 
            onClick={onClose}
            aria-label="Chiudi"
          >
            &times;
          </button>
        </div>
        
        <div className={styles.policyContent}>
          {isLoading ? (
            <div className={styles.loadingIndicator}>
              <div className={styles.spinner}></div>
              <p>Caricamento...</p>
            </div>
          ) : (
            <ReactMarkdown className={styles.markdown}>
              {policyContent}
            </ReactMarkdown>
          )}
        </div>
        
        <div className={styles.policyFooter}>
          <button 
            className={styles.backButton}
            onClick={onClose}
          >
            Torna indietro
          </button>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicyViewer; 