import starIcon from '../assets/star.svg';
import styles from './RatingStars.module.css';

export default function RatingStars({ value = 0 }) {
  const rounded = Math.round(value);
  const fullStars = Math.min(5, rounded);
  const emptyStars = 5 - fullStars;
  
  return (
    <span className={styles.starsContainer} aria-label={`Rating ${value} out of 5`}>
      {Array.from({ length: fullStars }, (_, i) => (
        <img key={`full-${i}`} src={starIcon} alt="" className={styles.star} />
      ))}
      {Array.from({ length: emptyStars }, (_, i) => (
        <img key={`empty-${i}`} src={starIcon} alt="" className={`${styles.star} ${styles.starEmpty}`} />
      ))}
    </span>
  );
}






