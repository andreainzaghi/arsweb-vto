import styles from "../asset/css_master/SingleVto.module.css"

import { faTrash } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
function MiniaturePhoto(props) {

    const photoModalClass = props.isModalOpen ? styles["photo-modal"] : styles["photo-modal-close"];

    return (
        <div className={props.isSingleView ? styles["miniature-container-single"] : styles["miniature-container"]}>

            <div className={props.isSingleView ? styles["trash-container-single"] : styles["trash-container"]} onClick={props.trash}>   <FontAwesomeIcon icon={faTrash} className={styles["icon-trash-photo"]} />
            </div>
            <div className={props.isSingleView ? styles["miniature-photo-div-single"] : styles["miniature-photo-div"]}>
                <img
                    className={photoModalClass}
                    src={props.image}
                    onClick={props.openModalAction}
                    alt="photo" // Aggiungi l'attributo alt per l'accessibilità
                />
            </div>
        </div>
    )
}
export default MiniaturePhoto