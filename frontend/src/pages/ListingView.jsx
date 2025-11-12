import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import RatingStars from '../components/RatingStars';
import RatingBreakdown from '../components/RatingBreakdown';
import Modal from '../components/Modal';

export default function ListingView() {
  const { id } = useParams();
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

  const validStyle = { backgroundColor: '#eafaf1', border: '1px solid #2ecc71' };
  const invalidStyle = { backgroundColor: '#fdecea', border: '1px solid '#e74c3c' };
  const fieldStyle = (touched, value, valid) => {
    if (!touched || !value) return {};
    return valid ? validStyle : invalidStyle;
  };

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

  if (!listing) return <div style={{ padding: 16 }}>Loading...</div>;

  const photos = [listing.thumbnail, ...(listing.images || [])].filter(Boolean);
  const reviews = listing.reviews || [];
  const rating = reviews.length ? reviews.reduce((a, r) => a + (r.rating || r.score || 0), 0) / reviews.length : 0;

  return (
    <div style={{ padding: 16 }}>
      {error && <div role="alert" style={{ color: 'red' }}>{error}</div>}
      <h2>{listing.title}</h2>
      <div>{listing.addressString || listing.address?.street}</div>
      <div>Type: {listing.type}</div>
      <div>Price: ${listing.price}/night</div>
      <div>Amenities: {(listing.amenities || []).join(', ')}</div>
      <div>Bedrooms: {listing.bedrooms}, Beds: {listing.beds}, Bathrooms: {listing.bathrooms}</div>
      <div style={{ margin: '12px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
        <RatingStars value={rating} /> <span>({reviews.length} reviews)</span> <RatingBreakdown reviews={reviews} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 8 }}>
        {photos.map((src, i) => (
          <img key={i} src={src} alt={`Property ${i}`} style={{ width: '100%', height: 160, objectFit: 'cover' }} />
        ))}
      </div>
      {user && (
        <div style={{ marginTop: 16, display: 'grid', gap: 8, maxWidth: 400 }}>
          <h3>Make a booking</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {availabilityRanges.length === 0 ? (
              <span style={{ color: '#e67e22' }}>Host has not published availability yet.</span>
            ) : (
              availabilityRanges.map((range) => (
                <span key={range.label} style={{ padding: '4px 10px', borderRadius: 999, background: '#eafaf1', border: '1px solid #2ecc71', color: '#1e8449' }}>
                  {range.label}
                </span>
              ))
            )}
          </div>
          <input
            type="date"
            aria-label="Start date"
            value={startDate}
            onChange={(e) => { setStartDate(e.target.value); setStartTouched(true); }}
            onBlur={() => setStartTouched(true)}
            style={fieldStyle(startTouched, startDate, startInRange)}
          />
          <input
            type="date"
            aria-label="End date"
            value={endDate}
            onChange={(e) => { setEndDate(e.target.value); setEndTouched(true); }}
            onBlur={() => setEndTouched(true)}
            style={fieldStyle(endTouched, endDate, endInRange && rangeValid)}
          />
          <div style={{ fontSize: 14, color: rangeValid ? '#1e8449' : '#c0392b' }}>
            {startDate && endDate
              ? rangeValid
                ? `✅ Selected stay: ${startDate} → ${endDate} (${matchingRange?.label} availability)`
                : '⚠️ Selected dates are outside available ranges.'
              : 'Select start and end dates within any available range above.'}
          </div>
          <button onClick={makeBooking}>Confirm booking</button>
        </div>
      )}

      {user && (
        <div style={{ marginTop: 24, display: 'grid', gap: 8, maxWidth: 480 }}>
          <h3>Leave a review (accepted bookings only)</h3>
          {bookingOptions.length === 0 ? (
            <div style={{ fontSize: 14, color: '#c0392b' }}>
              You need an accepted booking for this listing before leaving a review.
            </div>
          ) : (
            <select
              value={selectedBooking}
              onChange={(e) => setSelectedBooking(e.target.value)}
              aria-label="Select booking"
            >
              <option value="">Select a booking</option>
              {bookingOptions.map((b) => (
                <option key={b.id} value={b.id}>
                  Booking #{b.id} — {(b.dateRange?.start || b.dateRange?.from)} → {(b.dateRange?.end || b.dateRange?.to)}
                </option>
              ))}
            </select>
          )}
          <input type="number" min="1" max="5" value={review.score} onChange={(e) => setReview({ ...review, score: e.target.value })} aria-label="Score" />
          <textarea value={review.comment} onChange={(e) => setReview({ ...review, comment: e.target.value })} placeholder="Comment" />
          <button onClick={submitReview} disabled={bookingOptions.length === 0}>Post review</button>
        </div>
      )}

      <div style={{ marginTop: 24 }}>
        <h3>Reviews</h3>
        {(reviews || []).map((r, i) => (
          <div key={i} style={{ borderTop: '1px solid #eee', padding: '8px 0' }}>
            <strong>{r.rating || r.score}/5</strong> — <span style={{ color: '#555' }}>{r.author || 'Anonymous'}</span>
            <div>{r.comment || r.text}</div>
          </div>
        ))}
      </div>
      <Modal open={showModal} onClose={() => setShowModal(false)} title="Booking confirmed">
        <p>{message}</p>
        <button onClick={() => setShowModal(false)}>Close</button>
      </Modal>
    </div>
  );
}
