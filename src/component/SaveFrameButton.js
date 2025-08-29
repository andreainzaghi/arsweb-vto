import styles from "../asset/css_master/SingleVto.module.css"
import { faCamera } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

function SaveFrameButton({ onClick, brandData }) {
  const iconStyle = brandData?.catalogsPageStyle ? {
    color: brandData.catalogsPageStyle.primaryColor || brandData.catalogsPageStyle.primary_color
  } : {};

  return (
    <button className={styles["take-photo"]} onClick={onClick}>
      <FontAwesomeIcon 
        icon={faCamera} 
        className={styles["icon-take-photo"]} 
        style={iconStyle}
      />
    </button>
  );
}

export default SaveFrameButton;