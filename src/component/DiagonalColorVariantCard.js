import v2Styles from "../asset/css_master/v2-style.module.css";

function DiagonalColorVariantCard(props) {
  const modello = props.modello;
  const index = props.index;
  const cardRefs = props.cardRefs;
  const selectedCode = props.selectedCode;

  // Funzione per limitare la lunghezza del testo
  function limitText(text, maxLength) {
    if (!text) return "";
    if (text.length > maxLength) {
      return text.substring(0, maxLength);
    } else {
      return text;
    }
  }
  
  // Funzione per schiarire o scurire un colore
  function adjustColor(hex, amount) {
    if (!hex || hex === "#000000" || hex === "#ffffff") {
      return hex === "#000000" ? "#777777" : "#aaaaaa";
    }
    
    // Rimuove il carattere # se presente
    hex = hex.replace('#', '');
    
    // Converte in RGB
    let r = parseInt(hex.substring(0, 2), 16);
    let g = parseInt(hex.substring(2, 4), 16);
    let b = parseInt(hex.substring(4, 6), 16);
    
    // Schiarisce o scurisce
    r = Math.max(0, Math.min(255, r + amount));
    g = Math.max(0, Math.min(255, g + amount));
    b = Math.max(0, Math.min(255, b + amount));
    
    // Converte in hex
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  // Colori primario e secondario
  const primaryColor = modello.esaColorFramePrimary || "#CCCCCC";
  
  // Se il colore secondario non è definito, generiamo una variante del primario
  const secondaryColor = modello.esaColorFrameSecondary || adjustColor(primaryColor, -30);

  // Stile per la parte superiore del quadrato (colore primario)
  const topStyle = {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    background: primaryColor,
    clipPath: "polygon(0 0, 100% 0, 0 100%)"
  };

  // Stile per la parte inferiore del quadrato (colore secondario)
  const bottomStyle = {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    background: secondaryColor,
    clipPath: "polygon(100% 0, 0 100%, 100% 100%)"
  };

  return (
    <div 
      className={v2Styles.variant_card_v2} 
      key={index} 
      onClick={() => props.handleSelectedGlasses(modello, index)} 
      ref={(ref) => (cardRefs.current[index] = ref)}
    >
      <div className={index === selectedCode ? v2Styles.selected_diagonal_color_box : v2Styles.diagonal_color_box}>
        <div style={topStyle}></div>
        <div style={bottomStyle}></div>
      </div>
      
      <p className={v2Styles.model_name_v2}>{limitText(modello.coloreFrame, 10)}</p>
      {index === selectedCode && <div className={v2Styles.selected_indicator_v2}></div>}
    </div>
  );
}

export default DiagonalColorVariantCard; 