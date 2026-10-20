import styles from "./loading.module.css";

export default function Loading() {
  return (
    <div className={styles.container}>
      {/* Background ambient glow */}
      <div className={styles.glowWrapper}>
        <div className={styles.glow} />
      </div>

      {/* Direct Luxury Brand Preloader with Logo Emblem */}
      <div className={styles.preloaderWrapper}>
        <div className={styles.brandEmblemWrapper}>
          <img
            src="/images/varina-gold-emblem.png"
            alt="Varina Furniture"
            className={styles.brandEmblem}
          />
        </div>
        <div className={styles.brandSubtitle}>LUXURY ATELIER • SINCE 1977</div>
      </div>

      {/* Progress Bar */}
      <div className={styles.loaderContainer}>
        <div className={styles.loaderBar} />
      </div>
    </div>
  );
}
