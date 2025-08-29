import styles from "../asset/css_master/SingleVto.module.css"
import { useSpring, animated } from "react-spring";



function FilterModal(props) {

    const styleProps = useSpring({
        transform: props.isVisible ? "translateY(0%)" : "translateY(100%)",
        config: {
          duration: 200000,
          easing: "ease-in-out"
        }
      });
   
return(
    <animated.div className={styles["filter-modal"]} style={{ ...styleProps }}>
      
    </animated.div>
);

}

export default FilterModal;