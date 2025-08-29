import { useState, useEffect } from 'react';
import translations from '../Utils/PermissionLang/translations.json'; // Assicurati che il percorso sia corretto

export default function ImmersivePermissionButton({
  backgroundManager,
  onPermissionGranted,
  onCancel,
  lang = 'it', // Imposta una lingua predefinita se lang non è fornito
}) {
  const [needsPermission, setNeedsPermission] = useState(false);
  const [isRequesting, setIsRequesting] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);

  // Seleziona le traduzioni correnti o usa l'inglese come fallback
  const currentTranslation = translations[lang] || translations['en'];

  useEffect(() => {
    if (!backgroundManager) return;
    if (lang && currentTranslation) {

    }

    const status = backgroundManager.getImmersiveStatus();
    setNeedsPermission(status.needsPermissionRequest && !status.permissionGranted);
  }, [backgroundManager, lang, currentTranslation]);

  const requestPermission = async () => {
    if (!backgroundManager || isRequesting) return;

    setIsRequesting(true);
    setPermissionDenied(false);

    try {
      const granted = await backgroundManager.requestOrientationPermission();

      if (granted) {
        setNeedsPermission(false);
        if (onPermissionGranted) {
          onPermissionGranted();
        }
      } else {
        setPermissionDenied(true);
      }
    } catch (error) {
      console.error('Errore richiesta permesso:', error); // Potresti voler tradurre anche questo log
      setPermissionDenied(true);
    } finally {
      setIsRequesting(false);
    }
  };

  const handleCancel = () => {
    setNeedsPermission(false);
    if (onCancel) {
      onCancel();
    }
  };

  if (!needsPermission) return null;

  return (
    <div
      id="permissionContainer"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
      }}
    >
      <div
        style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          padding: '24px',
          maxWidth: '90%',
          width: '400px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        }}
      >
        <h3
          style={{
            fontSize: '20px',
            fontWeight: '600',
            marginBottom: '16px',
            color: '#333',
          }}
        >
          {currentTranslation.immersiveExperienceTitle}
        </h3>

        <p
          style={{
            color: '#666',
            marginBottom: '16px',
            lineHeight: '1.5',
          }}
        >
          {currentTranslation.immersiveExperienceDescription}
        </p>

        {permissionDenied && (
          <div
            style={{
              backgroundColor: '#fee',
              border: '1px solid #fcc',
              color: '#c33',
              padding: '12px',
              borderRadius: '6px',
              marginBottom: '16px',
            }}
          >
            <p style={{ margin: 0, fontSize: '14px' }}>
              {currentTranslation.permissionDeniedError}
            </p>
          </div>
        )}

        <div
          style={{
            display: 'flex',
            gap: '12px',
            marginTop: '20px',
          }}
        >
          <button
            onClick={requestPermission}
            disabled={isRequesting}
            style={{
              flex: 1,
              backgroundColor: '#007aff',
              color: 'white',
              padding: '12px 20px',
              borderRadius: '6px',
              border: 'none',
              fontSize: '16px',
              fontWeight: '500',
              cursor: isRequesting ? 'not-allowed' : 'pointer',
              opacity: isRequesting ? 0.6 : 1,
            }}
          >
            {isRequesting
              ? currentTranslation.requestingButton
              : currentTranslation.enableButton}
          </button>

          <button
            onClick={handleCancel}
            style={{
              flex: 1,
              backgroundColor: '#f0f0f0',
              color: '#333',
              padding: '12px 20px',
              borderRadius: '6px',
              border: 'none',
              fontSize: '16px',
              fontWeight: '500',
              cursor: 'pointer',
            }}
          >
            {currentTranslation.cancelButton}
          </button>
        </div>

        <p
          style={{
            fontSize: '12px',
            color: '#999',
            marginTop: '16px',
            marginBottom: 0,
            textAlign: 'center',
          }}
        >
          {currentTranslation.iosNote}
        </p>
      </div>
    </div>
  );
}