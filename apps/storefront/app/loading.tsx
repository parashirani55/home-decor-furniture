import styles from "./loading.module.css";

export default function Loading() {
  return (
    <div className={styles.container}>
      {/* Background ambient glow */}
      <div className={styles.glowWrapper}>
        <div className={styles.glow} />
      </div>

      {/* Direct Luxury Gold Spinner Preloader */}
      <div className={styles.preloaderWrapper}>
        <div className={styles.spinnerContainer}>
          <div className={styles.spinnerOuter} />
          <div className={styles.spinnerInner} />
        </div>
        <div className={styles.brandTitle}>VARINA</div>
        <div className={styles.brandSubtitle}>LUXURY ATELIER • SINCE 1977</div>
      </div>

      {/* Progress Bar */}
      <div className={styles.loaderContainer}>
        <div className={styles.loaderBar} />
      </div>
    </div>
  );
}
