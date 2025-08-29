import styles from "../asset/css_master/ModalQR.module.css";
import { QRCodeSVG } from "qrcode.react";

function ModalQR(props) {
  return (
    <div>
      {props.isLarge ? (
        <div className={styles.modal}>
          <div className={styles["modal-dialog"]}>
            <div className={styles["modal-body"]}>{props.children}</div>
          </div>
        </div>
      ) : (
        <div
          className={
            props.project?.arPosition === "TOP"
              ? styles["modal-small"]
              : styles["modal-small-bottom"]
          }
        >
          <div className={styles["modal-dialog-small"]}>
            <div className={styles["modal-body-small"]}>
              <div>
                <div className={styles["container-model-ar"]}>
                  <div className={styles["text-modal-view"]}>
                   Try this glasses in High Definition on your mobile<br />
                  </div>
                </div>
                <div className={styles["container-qr"]}>
                  <QRCodeSVG
                    value={props.url}
                    bgColor={props.bgColor}
                    size={210}
                    fgColor={props.fgColor}
                    style={{ borderRadius: "10px" }}
                  />
                </div>
                <div className={styles["container-model-ar"]}>
                  <p className={styles["by-spaarkly"]}>
                    {" "}
                    by{" "}
                    <a
                      href="https://www.arshades.it"
                      target="_blank"
                      rel="noreferrer"
                    >
                      ARShades
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ModalQR;
