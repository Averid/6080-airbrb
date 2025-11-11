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
