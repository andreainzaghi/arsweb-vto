import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import styles from "../asset/css_master/SingleVto.module.css";
import v2Styles from "../asset/css_master/v2-style.module.css";
import VariantCard from "./VariantCard";
import DiagonalColorVariantCard from "./DiagonalColorVariantCard";
import { isLayoutV2, handleSelectedSize } from "../Utils/PageVto_utils/helpersFunctions.js";

// Poi rimuovi la definizione locale della funzione handleSelectedSize
function GlassesMenu({
  modelData,
  sizeData,
  selectedSizeCode,
  setSelectedSizeCode,
  setVtoDataModel,
  setSelectedVariant,
  handleSelectedGlasses,
  setSelectedCode,
  accessKey,
  selectedCode,
  brandData,
  menuRef,
  cardRefs,
  isMobile,
  listLenght
}) {
  const [isV2Layout, setIsV2Layout] = useState(false);
  const location = useLocation();

  useEffect(() => {
    // Utilizziamo la funzione isLayoutV2 per verificare il parametro layout
    setIsV2Layout(isLayoutV2());
    //console.log("Layout V2 attivo nel menu:", isLayoutV2());
  }, [location.search]);

  // Funzione per gestire la selezione della taglia
  const handleSizeSelection = (size) => {
    handleSelectedSize(
      size,
      setSelectedSizeCode,
      setVtoDataModel,
      setSelectedVariant,
      handleSelectedGlasses,
      setSelectedCode,
      accessKey,
      selectedCode
    );
  };

  // Se il layout v2 è attivo, renderizziamo il menu con lo stile v2
  if (isV2Layout) {
    return (
      <div className={v2Styles.menu_vto_v2}>
        {modelData && (
          <div className={v2Styles.menu_header_v2}>
            <div className={v2Styles.select_size_v2}>
              {sizeData.length < 2 && (
                <div className={v2Styles.select_size_title_v2}>SIZE:</div>
              )}
              {sizeData.map((size, index) => (
                <div
                  key={index}
                  className={
                    selectedSizeCode === size.codiceTaglia
                      ? v2Styles.item_dot_size_v2
                      : v2Styles.item_dot_size_unselected_v2
                  }
                  onClick={() => handleSizeSelection(size)}
                >
                  {size.size}
                </div>
              ))}
            </div>
            <div className={v2Styles.title_glasses_v2}>
              {modelData[0]?.nomeOcchiale}
              <div className={v2Styles.title_brand_v2}>
                {brandData.nome_brand}
              </div>
            </div>
          </div>
        )}
        <div
          className={
            isMobile && listLenght > 2
              ? v2Styles.menu_container_v2
              : v2Styles.menu_container_desk_v2
          }
          ref={menuRef}
        >
          {modelData &&
            modelData.map((modello, index) => (
              <DiagonalColorVariantCard
                key={index}
                modello={modello}
                index={index}
                cardRefs={cardRefs}
                handleSelectedGlasses={handleSelectedGlasses}
                selectedCode={selectedCode}
              />
            ))}
        </div>
      </div>
    );
  }

  // Altrimenti, renderizziamo il menu con lo stile originale
  return (
    <div className={styles.menu_vto}>
      {modelData && (
        <div className={styles.menu_header}>
          <div className={styles.select_size}>
            {sizeData.length < 2 && (
              <div className={styles["select_size_title"]}>SIZE:</div>
            )}
            {sizeData.map((size, index) => (
              <div
                key={index}
                className={
                  selectedSizeCode === size.codiceTaglia
                    ? styles["item-dot-size"]
                    : styles["item-dot-size-unselected"]
                }
                onClick={() => handleSizeSelection(size)}
              >
                {size.size}
              </div>
            ))}
          </div>
          <div className={styles.title_glasses}>
            {modelData[0]?.nomeOcchiale}
            <div className={styles.title_brand}>
              {brandData.nome_brand}
            </div>
          </div>
        </div>
      )}
      <div
        className={
          isMobile && listLenght > 2
            ? styles.menu_container
            : styles["menu_container-desk"]
        }
        ref={menuRef}
      >
        {modelData &&
          modelData.map((modello, index) => (
            <VariantCard
              key={index}
              modello={modello}
              index={index}
              cardRefs={cardRefs}
              handleSelectedGlasses={handleSelectedGlasses}
              selectedCode={selectedCode}
            />
          ))}
      </div>
    </div>
  );
}



export default GlassesMenu; 