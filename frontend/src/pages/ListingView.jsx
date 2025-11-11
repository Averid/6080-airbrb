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
