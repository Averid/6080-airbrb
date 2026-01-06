import { useState } from 'react';
import starIcon from '../assets/star.svg';
import styles from './SelectableRatingStars.module.css';

export default function SelectableRatingStars({ value = 0, onChange, disabled = false }) {
  const [hoverValue, setHoverValue] = useState(0);
  const displayValue = hoverValue || value;

  const handleStarClick = (starValue) => {
    if (!disabled && onChange) {
      onChange(starValue);
    }
  };

  const handleStarHover = (starValue) => {
    if (!disabled) {
      setHoverValue(starValue);
    }
  };

  const handleMouseLeave = () => {
    if (!disabled) {
      setHoverValue(0);
    }
  };

  return (
    <div 
      className={`${styles.selectableStarsContainer} ${disabled ? styles.disabled : ''}`}
      onMouseLeave={handleMouseLeave}
      aria-label={`Rating ${value} out of 5`}
    >
      {[1, 2, 3, 4, 5].map((starValue) => {
        const isFilled = starValue <= displayValue;
        return (
          <button
            key={starValue}
            type="button"
            className={`${styles.starButton} ${isFilled ? styles.starFilled : styles.starEmpty}`}
            onClick={() => handleStarClick(starValue)}
            onMouseEnter={() => handleStarHover(starValue)}
            disabled={disabled}
            aria-label={`Rate ${starValue} star${starValue > 1 ? 's' : ''}`}
          >
            <img src={starIcon} alt="" className={styles.star} />
          </button>
        );
      })}
      <span className={styles.ratingText}>
        {disabled 
          ? (value > 0 ? `${value} / 5` : 'Select a booking first')
          : (value > 0 ? `${value} / 5` : 'Click to rate')
        }
      </span>
    </div>
  );
}

