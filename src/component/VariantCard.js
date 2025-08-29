import styles from "../asset/css_master/SingleVto.module.css"

function VariantCard(props){
    
    const modello = props.modello
    const index = props.index
    const cardRefs = props.cardRefs
    const selectedCode = props.selectedCode

    function limitText(text, maxLength) {
        if (text.length > maxLength) {
          return text.substring(0, maxLength);
        } else {
          return text; // Se il testo è più corto, restituisci il testo intero
        }
      }

    return (
        <div className={styles["variant_card"]}  key={index} onClick={()=> props.handleSelectedGlasses(modello, index)} ref={(ref) => (cardRefs.current[index] = ref)}>
       <img src={modello.poster} className={index === selectedCode ? styles["variant-image-selected"] : styles["variant-image"]}/>
      
       <p className={styles["model-name"]}>{limitText(modello.coloreFrame,12)}</p>
       <div className={index === selectedCode ? styles["selected-indicator"] : styles[""]}></div>
       </div>
       );
}

export default VariantCard;