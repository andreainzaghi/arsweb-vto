import styles from "../asset/css_master/SingleVto.module.css"


function Accordion({ panel, openPanel, handlePanelChange, children, title }) {
    const isOpen = openPanel === panel;
  
    return (
      <div className={styles["accordion-close"]} onClick={() => handlePanelChange(panel)}>
        <div className={styles["flex"]}>
        <div className={styles["left-accordion-policy"]}>
        <p className={styles["title_policy_accordion"]} onClick={() => handlePanelChange(panel)}>{title}</p>
        </div>
        <div className={styles["right-accordion-policy"]}>

        <p className={styles["read-policy"]} onClick={()=> handlePanelChange(panel)}> Read </p>
        </div>
        </div>
        {isOpen && children}
      </div>
    );
  }
  
  export default Accordion;