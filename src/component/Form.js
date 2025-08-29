import { useState, useEffect } from 'react';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';
import styles from "../asset/css_master/SingleVto.module.css";

const Form = ({ formContent, nomeCatalogo }) => {
  const [formData, setFormData] = useState({ "Nome Catalogo": nomeCatalogo || "" });
  const [validators, setValidators] = useState({});
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false); // Stato per il pulsante
  const [isSubmitted, setIsSubmitted] = useState(false); // Stato per la visualizzazione del modulo

  const getCParamFromUrl = () => {
    const params = new URLSearchParams(window.location.search);
    return params.get('c') || '';
  };

  const url_c = getCParamFromUrl();
  const url_catalogo = `https://safilo.webvto.it/?c=${url_c}`;

  useEffect(() => {
    if (formContent?.fieldsList) {
      const initialData = { "Nome Catalogo": nomeCatalogo || "" };
      const newValidators = {};

      formContent.fieldsList.forEach((field) => {
        initialData[field.label] = initialData[field.label] || '';
        const generateValidator = (value) => {
          // if (value.startsWith("number-")) {
          //   const length = parseInt(value.split("-")[1], 10);
          //   console.log("Validate" ,new RegExp(`^\\d{0,${length}}$`).test(length) )

          //   return (input) => new RegExp(`^\\d{0,${length}}$`).test(input);
          // } else 
          if (value === "string") {
            return (input) => typeof input === "string";
          } else if (value === "email") {
            return (input) => /\S+@\S+\.\S+/.test(input);
          } else if (value === "long-text") {
            return (input) => input.length <= 150;
          }
          return () => true;
        };

        newValidators[field.label] = generateValidator(field.value);
      });

      setFormData(initialData);
      setValidators(newValidators);
    }
  }, [formContent, nomeCatalogo]);

  const sanitizeInput = (value) => value.replace(/<[^>]*>?/gm, '');

  const handleChange = (e) => {
    const { name, value } = e.target;
    const sanitizedValue = sanitizeInput(value);
    if (validators[name]?.(sanitizedValue)) {
      setFormData({ ...formData, [name]: sanitizedValue });
      setErrorMessage('');
      setSuccessMessage('');
    }
  };

  const handlePhoneChange = (value) => {
    setFormData({ ...formData, "Contatto Telefonico": value });
    setErrorMessage('');
    setSuccessMessage('');
  };

  const isValidCodiceCPCO = (codice) => {
    // console.log("Codice CPCO ricevuto:", codice);
  
    // Controlla che il codice sia definito e non vuoto
    if (!codice) {
      // console.log("Codice CPCO è vuoto o non definito.");
      return false;
    }
  
    // Rimuovi spazi iniziali e finali
    const sanitizedCodice = codice.trim();
  
    // Controlla che la lunghezza sia esattamente di 4 caratteri
    if (sanitizedCodice.length !== 4) {
      // console.log("Codice CPCO non è lungo 4 caratteri:", sanitizedCodice);
      return false;
    }
  
  
    // console.log("Codice CPCO valido:", sanitizedCodice);
    return true;
  };
  
  

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage(''); // Resetta il messaggio di errore
    setIsSubmitting(true); // Disabilita il pulsante

    const emailIsValid = /\S+@\S+\.\S+/.test(formData["Contatto Mail"]);
    const phoneIsValid = formData["Contatto Telefonico"].length >= 10;
    const codiceCPCOIsValid = isValidCodiceCPCO(formData["Codice CPCO"]);
    // console.log(codiceCPCOIsValid);

    if (!codiceCPCOIsValid) {
      setErrorMessage("Codice CPCO non valido.");
      setIsSubmitting(false); // Riabilita il pulsante
      return;
    }

    if (!emailIsValid) {
      setErrorMessage("Per favore, inserisci un'email valida.");
      setIsSubmitting(false); // Riabilita il pulsante
      return;
    }

    if (!phoneIsValid) {
      setErrorMessage("Per favore, inserisci un numero di telefono valido.");
      setIsSubmitting(false); // Riabilita il pulsante
      return;
    }

    const merge_info = {
      nome_catalogo: formData["Nome Catalogo"] || "",
      codice_cpco: formData["Codice CPCO"] || "",
      contatto_telefonico: formData["Contatto Telefonico"] || "",
      nome_cognome: formData["Nome e Cognome Richiedente"] || "",
      email_richiedente: formData["Contatto Mail"] || "",
      message: formData["Messaggio"] || "",
      url_catalogo: url_catalogo,
    };

    // console.log(merge_info);

    const subject = "Oggetto predefinito";

    const requestData = {
      recipientEmail: "hello@spaarkly.com",
      recipientName: "Spaarkly",
      merge_info: merge_info,
      subject: subject,
    };

    const functionUrl = 'https://us-central1-arshades-7e18a.cloudfunctions.net/sendZeptoFormEmail';

    fetch(functionUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestData),
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.message) {
          setSuccessMessage(data.message);
          setIsSubmitted(true); // Nascondi il modulo
        } else {
          setErrorMessage(data.error || 'Errore sconosciuto');
        }
      })
      .catch((error) => {
        console.error('Errore nell\'invio dell\'email', error);
        setErrorMessage('Errore nell\'invio dell\'email');
      })
      .finally(() => setIsSubmitting(false)); // Riabilita il pulsante
  };

  const getPlaceholder = (field) => {
    if (field.value && field.value.startsWith("number-")) {
      const length = field.value.split("-")[1];
      return `Inserire codice CPCO`;
    }
    switch (field.label) {
      case "Contatto Mail":
        return "esempio@mail.com";
      case "Nome e Cognome Richiedente":
        return "Inserisci il nome e cognome completo";
      case "Messaggio":
        return "Inserisci un messaggio (max 300 caratteri)";
      default:
        return "Inserisci un valore";
    }
  };

  return (
    <div>
      {isSubmitted ? (
        // Mostra solo il messaggio di successo
        <p style={{ color: 'green', fontSize: '24px', marginTop: '20px', padding:"20px", textAlign:"Center" }}>{successMessage}</p>
      ) : (
        <form onSubmit={handleSubmit} className={styles["form-div"]}>
          {formContent?.title && <h2><strong>{formContent.title}</strong></h2>}
          {formContent?.formDescription && <p>{formContent.formDescription}</p>}
          <input
            type="text"
            name="honeypot"
            value={formData.honeypot || ''}
            onChange={handleChange}
            style={{ display: 'none' }}
            autoComplete="off"
            tabIndex="-1"
          />
          {formContent?.fieldsList.map((field, index) => (
            field.label === "Contatto Telefonico" ? (
              <div key={index}>
                <label>Contatto Telefonico</label>
                <PhoneInput
                  country={'it'}
                  value={formData["Contatto Telefonico"]}
                  onChange={handlePhoneChange}
                  inputProps={{
                    name: 'phone',
                    required: true,
                    autoFocus: true,
                  }}
                />
              </div>
            ) : (
              <div key={index}>
                <label htmlFor={field.label}>{field.label}</label>
                {field.value === 'long-text' ? (
                  <textarea
                    id={field.label}
                    name={field.label}
                    value={formData[field.label] || ''}
                    onChange={handleChange}
                    maxLength={300}
                    rows="4"
                    placeholder={getPlaceholder(field)}
                    required
                  />
                ) : (
                  <input
                    type={field.value === "email" ? "email" : "text"}
                    id={field.label}
                    name={field.label}
                    // value={formData[field.label] || ''}
                    onChange={handleChange}
                    placeholder={getPlaceholder(field)}
                    required
                  />
                )}
              </div>
            )
          ))}
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Invio...' : formContent?.formCallToAction || "Richiedi maggiori informazioni"}
          </button>
          {errorMessage && <p style={{ color: 'red', marginTop: '10px' }}>{errorMessage}</p>}
        </form>
      )}
    </div>
  );
};

export default Form;
