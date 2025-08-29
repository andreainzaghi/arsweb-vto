import styles from "../asset/css_master/SingleVto.module.css";

function HighDefinitionBanner({
  IOS_APP_STORE_URL,
  ANDROID_APP_STORE_URL,
  isMobile,
  isSafari,
  isInIFrame,
  handleOpenAppStore,
  LOGO,
  MESSAGE_TITLE,
  MESSAGE_SUBTITLE
}) {
  // Funzione per rilevare il sistema operativo
  const getOperatingSystem = () => {
    const userAgent = navigator.userAgent || navigator.vendor || window.opera;
    if (/windows phone/i.test(userAgent)) return "Windows Phone";
    if (/android/i.test(userAgent)) return "Android";
    if (/iPad|iPhone|iPod/.test(userAgent) && !window.MSStream) return "iOS";
    if (/Mac/i.test(userAgent)) return "MacOS";
    if (/Win/i.test(userAgent)) return "Windows";
    if (/Linux/i.test(userAgent)) return "Linux";
    return "Unknown OS";
  };

  // Funzione per rilevare il browser
  const getBrowser = () => {
    const userAgent = navigator.userAgent;
    if (userAgent.includes("Chrome")) return "Chrome";
    if (userAgent.includes("Safari") && !userAgent.includes("Chrome")) return "Safari";
    if (userAgent.includes("Firefox")) return "Firefox";
    if (userAgent.includes("MSIE") || userAgent.includes("Trident")) return "Internet Explorer";
    if (userAgent.includes("Edge")) return "Edge";
    return "Unknown Browser";
  };

  // useEffect(() => {
  //   // Stampa il sistema operativo e il browser in console
  //   // console.log("Sistema Operativo:", getOperatingSystem());
  //   // console.log("Browser:", getBrowser());
  // }, []);

  if(getOperatingSystem() ==='iOS'){
    return null;
  }

  if (!(IOS_APP_STORE_URL !== "" || ANDROID_APP_STORE_URL !== "") || !isMobile || isSafari || isInIFrame) {
    return null;
  }

  return (
    <div className={styles["higt-definition-banner"]}>
      <div className={styles["higt-definition-icon"]}>
        <img className={styles["higt-definition-icon-img"]} src={LOGO} alt="" />
      </div>
      <div className={styles["higt-definition-message"]}>
        <div className={styles["higt-definition-message-title"]}>{MESSAGE_TITLE}</div>
        <div className={styles["higt-definition-message-subtitle"]}>{MESSAGE_SUBTITLE}</div>
      </div>
      <div className={styles["higt-definition-button"]}>
        <div className={styles["higt-definition-button-open"]} onClick={handleOpenAppStore}>
          OPEN
        </div>
      </div>
    </div>
  );
}

export default HighDefinitionBanner;
