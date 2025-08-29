import styles from '../asset/css_master/SingleVto.module.css';

export default function Badge({ badge, isCataloguePage }) {
    return (
        <>
            {isCataloguePage ? (
                <div className={styles.badge} style={{ backgroundColor: badge.background_color }} >
                    {badge.icon !== null && badge.icon !== "" ? (
                        <img src={badge.icon} className={styles["badge-icon"]} alt={`${badge.name} icon`} />
                    ) : (
                        <span>
                            {badge.name}
                        </span>
                    )}
                </div>
            ) : (
                <div className={styles.badge}  >
                    {badge.icon !== null && badge.icon !== "" ? (
                        <img src={badge.icon} className={styles["badge-icon"]} alt={`${badge.name} icon`} />
                    ) : (
                        <span className={styles["badge-underline"]} style={{ color: badge.background_color }}>
                            {badge.name}
                        </span>
                    )}
                </div>
            )}
        </>
    );
}