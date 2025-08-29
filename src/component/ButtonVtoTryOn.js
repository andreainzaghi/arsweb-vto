import styles from "../asset/css_master/SingleVto.module.css";

function ButtonVtoTryOn({ glasses, openTryOn, open3DViewer, verticalLayout, brandData }) {
    // Determina i colori da utilizzare
    const buttonStyles = brandData?.catalogsPageStyle ? {
        primaryColor: brandData.catalogsPageStyle.primaryColor || brandData.catalogsPageStyle.primary_color,
        secondaryColor: brandData.catalogsPageStyle.secondaryColor || brandData.catalogsPageStyle.secondary_color
    } : null;
    
    // Se non è disponibile secondaryColor, utilizza primaryColor come fallback
    if (buttonStyles && !buttonStyles.secondaryColor) {
        buttonStyles.secondaryColor = buttonStyles.primaryColor;
    }

    if (verticalLayout) {
        return (
            <div className={styles["card-glasses-content"]}>
                {glasses.nome_modello}

                <div className={styles["button-container-vertical"]}>
                    <div 
                        className={styles["try-now-action-vertical"]} 
                        onClick={openTryOn}
                        style={buttonStyles ? { backgroundColor: buttonStyles.secondaryColor } : {}}
                    >
                        VTO
                    </div>
                    <div 
                        className={styles["view-3d-action-vertical"]} 
                        onClick={open3DViewer}
                        style={buttonStyles ? { backgroundColor: buttonStyles.primaryColor } : {}}
                    >
                        3D
                    </div>
                </div>
            </div>
        );
    } else {
        return (
            <div className={styles["card-glasses-content"]}>
                {glasses.nome_modello}
                <div 
                    className={styles["try-now-action"]} 
                    onClick={openTryOn}
                    style={buttonStyles ? { backgroundColor: buttonStyles.secondaryColor } : {}}
                >
                    Try On Now
                </div>
                <div 
                    className={styles["view-3d-action"]} 
                    onClick={open3DViewer}
                    style={buttonStyles ? { backgroundColor: buttonStyles.primaryColor } : {}}
                >
                    View in 3D
                </div>
            </div>
        );
    }
}

export default ButtonVtoTryOn;