import styles from '../asset/css_master/SingleVto.module.css';
import Tooltip from 'react-tooltip-lite';

export default function ListDotsClasses({ colors }) {
    return (
        <div className={styles["color-dots"]}>
            {colors.slice(0, 3).map((color, index) => (
                <div
                    key={index}
                    className={styles["color-dot"]}
                    style={{
                        background: `linear-gradient(to right, ${color.primary}, ${color.secondary})`
                    }}
                />
            ))}
            <div className={styles["more-colors-container"]}>
                {colors.length > 3 && (
                    <Tooltip
                        content={
                            <div style={{
                                backgroundColor: "black",
                                color: "white",
                                padding: "4px 16px",  // Ridotto il padding verticale e aumentato quello orizzontale
                                borderRadius: "8px",
                                boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.2)",
                                position: "relative",
                                zIndex: "9999",
                                whiteSpace: "nowrap",  // Assicurarsi che il testo sia su una riga
                                fontSize: "12px"  // Ridotto il carattere
                            }}>
                                <span style={{
                                    position: "absolute",
                                    bottom: "-10px",
                                    left: "50%",
                                    marginLeft: "-5px",
                                    width: "0",
                                    height: "0",
                                    borderTop: "10px solid black",
                                    borderLeft: "10px solid transparent",
                                    borderRight: "10px solid transparent"
                                }}></span>
                                More Colors
                            </div>
                        }
                        className={styles.tooltip}
                        arrowSize={0}
                        distance={8}
                    >
                        <div className={styles["more-colors"]}>+</div>
                    </Tooltip>
                )}
            </div>
        </div>
    );
}