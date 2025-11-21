import { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import RatingStars from '../components/RatingStars';
import RatingBreakdown from '../components/RatingBreakdown';
import SelectableRatingStars from '../components/SelectableRatingStars';
import Modal from '../components/Modal';
import bedroomIcon from '../assets/bedroom.svg';
import bedIcon from '../assets/bed.svg';
import bathroomIcon from '../assets/bathroom.svg';
import wifiIcon from '../assets/wifi.svg';
import airconditioningIcon from '../assets/airconditioning.svg';
import kitchenIcon from '../assets/kitchen.svg';
import harbourviewIcon from '../assets/harbourview.svg';
import styles from './ListingView.module.css';

export default function ListingView() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [listing, setListing] = useState(null);
  const [error, setError] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [startTouched, setStartTouched] = useState(false);
  const [endTouched, setEndTouched] = useState(false);
  const [message, setMessage] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [review, setReview] = useState({ score: 5, comment: '' });
  const [bookingOptions, setBookingOptions] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState('');

  // Get search date range from URL params (if user came from search with date filter)
  const searchStartDate = searchParams.get('startDate');
  const searchEndDate = searchParams.get('endDate');
  const hasSearchDateRange = searchStartDate && searchEndDate;

  useEffect(() => {
    (async () => {
      try {
        const data = await api.getListing(id);
        setListing(data.listing || data);
        if (user) {
          try {
            const bookingData = await api.getBookingsForListing(id);
            const mine = (bookingData.bookings || []).filter(
              (b) => b.owner === user.email && b.status === 'accepted',
            );
            setBookingOptions(mine);
          } catch {
            setBookingOptions([]);
          }
        } else {
          setBookingOptions([]);
        }
      } catch (err) {
        setError(err.message);
      }
    })();
  }, [id, user]);

  const availabilityRanges = useMemo(() => {
    if (!listing) return [];
    return (listing.availability || [])
      .map((range) => {
        const start = new Date(range.start || range.from);
        const end = new Date(range.end || range.to);
        if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;
        return {
          start,
          end,
          label: `${start.toISOString().slice(0, 10)} → ${end.toISOString().slice(0, 10)}`,
        };
      })
      .filter(Boolean);
  }, [listing]);

  // Calculate min and max dates from availability ranges
  const dateLimits = useMemo(() => {
    if (availabilityRanges.length === 0) {
      return { min: '', max: '' };
    }
    const allStarts = availabilityRanges.map(r => r.start);
    const allEnds = availabilityRanges.map(r => r.end);
    const minDate = new Date(Math.min(...allStarts.map(d => d.getTime())));
    const maxDate = new Date(Math.max(...allEnds.map(d => d.getTime())));
    
    // Format as YYYY-MM-DD for input[type="date"]
    const formatDate = (date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };
    
    return {
      min: formatDate(minDate),
      max: formatDate(maxDate),
    };
  }, [availabilityRanges]);
  const startDateObj = startDate ? new Date(startDate) : null;
  const endDateObj = endDate ? new Date(endDate) : null;
  const startInRange = startDateObj
    ? availabilityRanges.some((range) => startDateObj >= range.start && startDateObj <= range.end)
    : false;
  const endInRange = endDateObj
    ? availabilityRanges.some((range) => endDateObj >= range.start && endDateObj <= range.end)
    : false;
  const matchingRange =
    startDateObj && endDateObj
      ? availabilityRanges.find((range) => startDateObj >= range.start && endDateObj <= range.end)
      : null;
  const rangeValid = Boolean(matchingRange) && endDateObj > startDateObj;

  async function makeBooking() {
    setError('');
    setMessage('');
    setShowModal(false);
    try {
      const start = new Date(startDate);
      const end = new Date(endDate);
      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
        throw new Error('Please select valid start and end dates.');
      }
      if (end <= start) {
        throw new Error('End date must be after start date.');
      }
      const nights = Math.round((end - start) / 86400000);
      if (nights <= 0) {
        throw new Error('Booking must be at least one night.');
      }
      if (!matchingRange) {
        throw new Error('Selected dates are not available for this listing.');
      }
      const totalPrice = nights * Number(listing.price || 0);
      await api.createBooking(id, {
        dateRange: {
          start: startDate,
          end: endDate,
          from: startDate,
          to: endDate,
        },
        totalPrice,
      });
      setMessage(`Booking submitted for ${startDate} → ${endDate}. Total: $${totalPrice}.`);
      setShowModal(true);
      setStartDate('');
      setEndDate('');
      setStartTouched(false);
      setEndTouched(false);
    } catch (err) {
      setError(err.message);
    }
  }
  async function submitReview() {
    setError('');
    setMessage('');
    try {
      if (!selectedBooking) {
        throw new Error('Please select a booking to attach this review to.');
      }
      await api.leaveReview(id, selectedBooking, { text: review.comment, rating: Number(review.score), author: user.email });
      setMessage('Review posted.');
      setReview({ score: 5, comment: '' });
      setSelectedBooking('');
      const data = await api.getListing(id);
      setListing(data.listing || data);
      if (user) {
        const bookingData = await api.getBookingsForListing(id);
        const mine = (bookingData.bookings || []).filter(
          (b) => b.owner === user.email && b.status === 'accepted',
        );
        setBookingOptions(mine);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  const photos = useMemo(() => {
    if (!listing) return [];
    return [listing.thumbnail, ...(listing.images || [])].filter(Boolean);
  }, [listing]);

  const reviews = useMemo(() => listing?.reviews || [], [listing]);
  const rating = useMemo(() => {
    if (!reviews.length) return 0;
    return reviews.reduce((a, r) => a + (r.rating || r.score || 0), 0) / reviews.length;
  }, [reviews]);

  // Calculate price display based on search date range
  const priceDisplay = useMemo(() => {
    if (!listing) {
      return {
        label: 'Price per night',
        value: '$0/night',
        subtitle: null,
      };
    }
    if (hasSearchDateRange) {
      const start = new Date(searchStartDate);
      const end = new Date(searchEndDate);
      if (!isNaN(start.getTime()) && !isNaN(end.getTime()) && end > start) {
        const nights = Math.ceil((end - start) / 86400000);
        const totalPrice = nights * Number(listing.price || 0);
        return {
          label: 'Price per stay',
          value: `$${totalPrice}`,
          subtitle: `${nights} night${nights !== 1 ? 's' : ''} × $${listing.price}/night`,
        };
      }
    }
    return {
      label: 'Price per night',
      value: `$${listing.price || 0}/night`,
      subtitle: null,
    };
  }, [hasSearchDateRange, searchStartDate, searchEndDate, listing]);

  if (!listing) return <div className={styles.page}>Loading...</div>;

  // 设施图标映射
  const getAmenityIcon = (amenity) => {
    const amenityLower = amenity.toLowerCase();
    if (amenityLower.includes('wifi') || amenityLower.includes('wi-fi') || amenityLower === 'wi-fi') {
      return wifiIcon;
    }
    if (amenityLower.includes('air conditioning') || amenityLower.includes('airconditioning') || amenityLower.includes('ac')) {
      return airconditioningIcon;
    }
    if (amenityLower.includes('kitchen')) {
      return kitchenIcon;
    }
    if (amenityLower.includes('harbour view') || amenityLower.includes('harbor view') || amenityLower.includes('harbourview')) {
      return harbourviewIcon;
    }
    return null;
  };

  return (
    <div className={styles.page}>
      {error && <div role="alert" className={styles.error}>{error}</div>}
      
      <div className={styles.headerSection}>
        <h1 className={styles.title}>{listing.title}</h1>
        <div className={styles.address}>{listing.addressString || listing.address?.street}</div>
        
        <div className={styles.infoGrid}>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Type</span>
            <span className={styles.typeBadge}>{listing.type}</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>{priceDisplay.label}</span>
            <div className={styles.priceDisplay}>
              <span className={`${styles.infoValue} ${styles.priceHighlight}`}>{priceDisplay.value}</span>
              {priceDisplay.subtitle && (
                <span className={styles.priceSubtitle}>{priceDisplay.subtitle}</span>
              )}
            </div>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>
              <img src={bedroomIcon} alt="" className={styles.infoIcon} />
              Bedrooms
            </span>
            <span className={styles.infoValue}>{listing.bedrooms}</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>
              <img src={bedIcon} alt="" className={styles.infoIcon} />
              Beds
            </span>
            <span className={styles.infoValue}>{listing.beds}</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>
              <img src={bathroomIcon} alt="" className={styles.infoIcon} />
              Bathrooms
            </span>
            <span className={styles.infoValue}>{listing.bathrooms}</span>
          </div>
        </div>

        <div className={styles.ratingSection}>
          <RatingStars value={rating} />
          <span className={styles.ratingText}>({reviews.length} reviews)</span>
          <RatingBreakdown reviews={reviews} />
        </div>

        {listing.amenities && listing.amenities.length > 0 && (
          <div className={styles.amenitiesSection}>
            <div className={styles.amenitiesTitle}>Amenities</div>
            <div className={styles.amenitiesList}>
              {listing.amenities.map((amenity, i) => {
                const icon = getAmenityIcon(amenity);
                return (
                  <span key={i} className={styles.amenityTag}>
                    {icon && <img src={icon} alt="" className={styles.amenityIcon} />}
                    {amenity}
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {photos.length > 0 && (
        <div className={styles.photos}>
          {photos.map((src, i) => (
            <img key={i} src={src} alt={`Property ${i + 1}`} className={styles.photo} />
          ))}
        </div>
      )}
      {user && (
        <div className={styles.bookingSection}>
          <h3>Make a booking</h3>
          <div className={styles.availabilityRanges}>
            {availabilityRanges.length === 0 ? (
              <span className={styles.noAvailability}>Host has not published availability yet.</span>
            ) : (
              availabilityRanges.map((range) => (
                <span key={range.label} className={styles.availabilityChip}>
                  {range.label}
                </span>
              ))
            )}
          </div>
          <div className={styles.dateInputGroup}>
            <input
              type="date"
              aria-label="Start date"
              value={startDate}
              onChange={(e) => { setStartDate(e.target.value); setStartTouched(true); }}
              onBlur={() => setStartTouched(true)}
              min={availabilityRanges.length > 0 ? dateLimits.min : undefined}
              max={availabilityRanges.length > 0 ? dateLimits.max : undefined}
              disabled={availabilityRanges.length === 0}
              className={`${styles.dateInput} ${startTouched && startDate ? (startInRange ? styles.valid : styles.invalid) : ''}`}
            />
            <input
              type="date"
              aria-label="End date"
              value={endDate}
              onChange={(e) => { setEndDate(e.target.value); setEndTouched(true); }}
              onBlur={() => setEndTouched(true)}
              min={startDate || (availabilityRanges.length > 0 ? dateLimits.min : undefined)}
              max={availabilityRanges.length > 0 ? dateLimits.max : undefined}
              disabled={availabilityRanges.length === 0}
              className={`${styles.dateInput} ${endTouched && endDate ? (endInRange && rangeValid ? styles.valid : styles.invalid) : ''}`}
            />
          </div>
          <div className={`${styles.dateValidationMessage} ${startDate && endDate ? (rangeValid ? styles.success : styles.error) : styles.info}`}>
            {startDate && endDate
              ? rangeValid
                ? `✅ Selected stay: ${startDate} → ${endDate} (${matchingRange?.label} availability)`
                : '⚠️ Selected dates are outside available ranges.'
              : 'Select start and end dates within any available range above.'}
          </div>
          <button className={styles.bookingButton} onClick={makeBooking} disabled={!rangeValid}>
            Confirm booking
          </button>
        </div>
      )}

      {user && (
        <div className={styles.reviewSection}>
          <h3>Leave a review (accepted bookings only)</h3>
          <div className={styles.reviewForm}>
            {bookingOptions.length === 0 ? (
              <div className={styles.reviewNotice}>
                You need an accepted booking for this listing before leaving a review.
              </div>
            ) : (
              <select
                value={selectedBooking}
                onChange={(e) => setSelectedBooking(e.target.value)}
                aria-label="Select booking"
                className={styles.reviewField}
              >
                <option value="">Select a booking</option>
                {bookingOptions.map((b) => (
                  <option key={b.id} value={b.id}>
                    Booking #{b.id} — {(b.dateRange?.start || b.dateRange?.from)} → {(b.dateRange?.end || b.dateRange?.to)}
                  </option>
                ))}
              </select>
            )}
            <div className={styles.ratingSelector}>
              <label className={styles.ratingLabel}>Your rating</label>
              <SelectableRatingStars
                value={Number(review.score) || 0}
                onChange={(score) => setReview({ ...review, score })}
                disabled={bookingOptions.length === 0}
              />
            </div>
            <textarea
              value={review.comment}
              onChange={(e) => setReview({ ...review, comment: e.target.value })}
              placeholder="Write your review..."
              className={`${styles.reviewField} ${styles.reviewTextarea}`}
            />
            <button
              onClick={submitReview}
              disabled={bookingOptions.length === 0}
              className={styles.reviewButton}
            >
              Post review
            </button>
          </div>
        </div>
      )}

      <div className={styles.reviewsList}>
        <div className={styles.reviewsHeader}>
          <h3>Reviews</h3>
          <span className={styles.reviewsCaption}>
            {reviews.length ? `${reviews.length} stay${reviews.length > 1 ? 's' : ''} shared` : 'No stays shared yet'}
          </span>
        </div>
        {reviews.length === 0 ? (
          <div className={styles.reviewsEmpty}>
            No reviews yet. Be the first to review this property!
          </div>
        ) : (
          reviews.map((r, i) => {
            const authorName = (r.author && r.author.trim()) ? r.author.trim() : 'Anonymous';
            const initials =
              authorName
                .split(' ')
                .filter(Boolean)
                .slice(0, 2)
                .map((part) => part[0]?.toUpperCase())
                .join('') || 'A';
            const rawScore = Number(r.rating ?? r.score ?? 0);
            const score = Number.isFinite(rawScore) ? (Number.isInteger(rawScore) ? rawScore : rawScore.toFixed(1)) : '-';
            const comment = r.comment || r.text || 'No comment provided.';
            return (
              <div key={`${authorName}-${i}`} className={styles.reviewItem}>
                <div className={styles.reviewHeader}>
                  <div className={styles.reviewAvatar}>{initials}</div>
                  <div>
                    <div className={styles.reviewAuthor}>{authorName}</div>
                    <div className={styles.reviewMeta}>
                      <RatingStars value={rawScore} />
                      <span className={styles.reviewSubtitle}>Verified stay</span>
                    </div>
                  </div>
                </div>
                <div className={styles.reviewText}>{comment}</div>
              </div>
            );
          })
        )}
      </div>
      <Modal open={showModal} onClose={() => setShowModal(false)} title="Booking confirmed">
        <p>{message}</p>
        <button onClick={() => setShowModal(false)}>Close</button>
      </Modal>
    </div>
  );
}
