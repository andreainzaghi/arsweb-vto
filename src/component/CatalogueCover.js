import styles from "../asset/css_master/SingleVto.module.css";
import { LOGO } from "../Utils/constant";
import { useEffect, useState } from "react";

function CatalogueCover(props) {
  const { catalogsPageStyle } = props.brandData;
  const template = catalogsPageStyle?.cover_template || "DEFAULT";
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // Gestione responsive
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  if (template === "DEFAULT") {
    // Layout DEFAULT originale
    return (
      <div className={styles["catalogue_header"]}>
        <img
          src={props.brandData.url_logo}
          className={styles["catalogue_image"]}
          alt="Brand Logo"
        />
        <div className={styles["catalogue-info-container"]}>
          <div className={styles["catalogue_name"]}>
            {props.brandData.nome_brand}
          </div>
        </div>
      </div>
    );
  }

  // Calcolo dell'altezza responsive
  const height = isMobile 
    ? (catalogsPageStyle?.cover_height_mobile || '180px')
    : (catalogsPageStyle?.cover_height_desktop || '250px');

  // Calcolo della larghezza massima del logo responsive
  const logoMaxWidth = isMobile
    ? (catalogsPageStyle?.catalogue_logo_max_width_mobile || '200px')
    : (catalogsPageStyle?.catalogue_logo_max_width || '350px');

  // Layout COVER con proprietà da catalogsPageStyle
  return (
    <div 
      className={styles["catalogue_header_cover"]}
      style={{ 
        background: catalogsPageStyle?.cover_img ? `url(${catalogsPageStyle.cover_img})` : '',
        backgroundColor: catalogsPageStyle?.cover_color || "#FFFFFF",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        height: height
      }}
    >
      {catalogsPageStyle?.catalogue_logo && (
        <div 
          className={styles["catalogue_logo_container"]}
          style={{
            position: 'absolute',
            display: 'flex',
            alignItems: 'center',
            height: '100%',
            ...(catalogsPageStyle?.catalogue_logo_position === 'left' 
              ? { left: '15%' } 
              : catalogsPageStyle?.catalogue_logo_position === 'right' 
                ? { right: '15%' } 
                : { left: '50%', transform: 'translateX(-50%)' })
          }}
        >
          <img
            src={catalogsPageStyle.catalogue_logo}
            className={styles["catalogue_logo"]}
            alt="Catalogue Logo"
            style={{
              maxWidth: logoMaxWidth
            }}
          />
        </div>
      )}
    </div>
  );
}

export default CatalogueCover;