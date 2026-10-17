import styles from "./loading.module.css";

export default function Loading() {
  return (
    <div className={styles.container}>
      {/* Background ambient glow */}
      <div className={styles.glowWrapper}>
        <div className={styles.glow} />
      </div>

      {/* Logo */}
      <div className={styles.logoWrapper}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img 
          src="/images/varina-logo-light.png" 
          alt="Varina Furniture Logo" 
          className={styles.logoImage} 
        />
      </div>

      {/* Progress Bar */}
      <div className={styles.loaderContainer}>
        <div className={styles.loaderBar} />
      </div>
    </div>
  );
}
