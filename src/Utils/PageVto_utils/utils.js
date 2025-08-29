import { whitelist } from "../constant";
import { SKIP_PRIVACY_POLICY_WITH_COOKIE } from "../constant";
import { setConsent } from "../cookiesUtilities";

export const setPermisionPolicy = (value) => {
  if (!SKIP_PRIVACY_POLICY_WITH_COOKIE) {
    return false;
  }

  setConsent(value);
  return value;
};

// Function to generate a random string of digits
export function generateRandomString(length = 16) {
    const characters = '0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
  }
  
  // Function to check if a domain is in the whitelist
  export function isDomainInWhitelist(domain) {
    return whitelist.some((url) => {
      const whitelistUrl = new URL(url);
      return whitelistUrl.hostname === domain;
    });
  }


  
  // Funzione di normalizzazione del parametro lang
export function normalizeLang(langParam) {

  // console.log("normalizeLang", langParam);
  // Se non viene passato nessun parametro, usa "en" di default
  if (!langParam || typeof langParam !== "string") return "en";

  const lowerLang = langParam.toLowerCase();

  // Definiamo il set di lingue supportate in forma generica (ISO 639-1)
  const supportedGeneric = new Set(["en", "it", "es", "de", "fr"]);
  
  // Definiamo eventuali codici specifici (con regione) che supportiamo direttamente
  // Ad esempio, se supportassimo "en-us" in modo esplicito (se necessario)
  const supportedVariants = new Set(["en-us"]);
  
  // Se il parametro corrisponde esattamente a un codice supportato (sia variante che generico)
  if (supportedVariants.has(lowerLang) || supportedGeneric.has(lowerLang)) {
    return lowerLang;
  }
  
  // Se il parametro contiene un trattino (es. "it-ch", "ko-kr")
  if (lowerLang.includes("-")) {
    // Estrae il codice base (es. "it" da "it-ch")
    const [base] = lowerLang.split("-");
    if (supportedGeneric.has(base)) {
      return base;
    }
  }
  
  // Se non riconosciamo il codice, usiamo "en" come default
  return "en";
}
