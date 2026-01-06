import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api';
import styles from './BookingRequests.module.css';

export default function BookingRequests() {
  const { id } = useParams();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [info, setInfo] = useState({ bookings: [], since: 0, daysBooked: 0, profit: 0 });
  const [listing, setListing] = useState(null);

  async function load() {
    setError('');
    setLoading(true);
    try {
      // Load listing info to get postedOn date
      const listingData = await api.getListing(id);
      const listingInfo = listingData.listing || listingData;
      setListing(listingInfo);

      // Load bookings
      const { bookings = [] } = await api.getBookingsForListing(id);
      
      // Compute metrics for accepted bookings
      const accepted = bookings.filter((b) => b.status === 'accepted');
      const daysBooked = accepted.reduce((acc, b) => {
        const start = new Date(b.dateRange?.start || b.dateRange?.from);
        const end = new Date(b.dateRange?.end || b.dateRange?.to);
        const nights = Math.max(0, Math.ceil((end - start) / 86400000));
        return acc + nights;
      }, 0);
      
      // Calculate total profit from accepted bookings
      const profit = accepted.reduce((acc, b) => acc + Number(b.totalPrice || b.total || 0), 0);
      
      // Calculate days since listing was posted (if published)
      let daysSincePosted = 0;
      if (listingInfo.published && listingInfo.postedOn) {
        const postedDate = new Date(listingInfo.postedOn);
        const now = new Date();
        if (!isNaN(postedDate.getTime())) {
          daysSincePosted = Math.floor((now - postedDate) / 86400000);
        }
      }
      
      setInfo({ bookings, daysBooked, profit, since: daysSincePosted });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [id]);

  async function respond(bid, accept) {
    try {
      await api.respondToBooking(bid, accept);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  // Format booking history for display
  const history = useMemo(() => {
    return info.bookings
      .sort((a, b) => b.id - a.id)
      .map((b) => {
        const dateRange = b.dateRange?.start && b.dateRange?.end
          ? `${b.dateRange.start} → ${b.dateRange.end}`
          : b.dateRange?.from && b.dateRange?.to
            ? `${b.dateRange.from} → ${b.dateRange.to}`
            : 'N/A';
        return `Booking #${b.id} | ${b.status.toUpperCase()} | ${dateRange} | $${b.totalPrice || b.total || 0}`;
      });
  }, [info.bookings]);

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  // Calculate nights for a booking
  const calculateNights = (booking) => {
    const start = new Date(booking.dateRange?.start || booking.dateRange?.from);
    const end = new Date(booking.dateRange?.end || booking.dateRange?.to);
    const nights = Math.max(0, Math.ceil((end - start) / 86400000));
    return nights;
  };

  // Format time since listing was posted
  const formatTimeSincePosted = (days) => {
    if (days === 0) return 'Today';
    if (days === 1) return '1 day';
    if (days < 30) return `${days} days`;
    if (days < 365) {
      const months = Math.floor(days / 30);
      return `${months} month${months !== 1 ? 's' : ''}`;
    }
    const years = Math.floor(days / 365);
    const remainingMonths = Math.floor((days % 365) / 30);
    if (remainingMonths === 0) {
      return `${years} year${years !== 1 ? 's' : ''}`;
    }
    return `${years} year${years !== 1 ? 's' : ''}, ${remainingMonths} month${remainingMonths !== 1 ? 's' : ''}`;
  };

  if (loading) {
    return (
      <div className={styles.page}>
        <div className={styles.loadingState}>Loading booking requests...</div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <p className={styles.eyebrow}>Booking Management</p>
        <h1 className={styles.title}>Booking Requests</h1>
        <p className={styles.subtitle}>Manage and review booking requests for your listing</p>
      </div>

      {error && (
        <div className={styles.errorBanner} role="alert">
          {error}
        </div>
      )}

      <div className={styles.statsSection}>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Time Online</div>
          <div className={styles.statValue}>
            {listing?.published && listing?.postedOn
              ? formatTimeSincePosted(info.since)
              : 'Not published'}
          </div>
          <div className={styles.statSubtext}>
            {listing?.published && listing?.postedOn
              ? 'Listing has been live'
              : 'Listing is not published yet'}
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Total Requests</div>
          <div className={styles.statValue}>{info.bookings.length}</div>
          <div className={styles.statSubtext}>All booking requests</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Days Booked</div>
          <div className={styles.statValue}>{info.daysBooked}</div>
          <div className={styles.statSubtext}>Accepted bookings this year</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Total Revenue</div>
          <div className={`${styles.statValue} ${styles.currency}`}>
            ${info.profit.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className={styles.statSubtext}>From accepted bookings</div>
        </div>
      </div>

      <div className={styles.requestsSection}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Active Requests</h2>
        </div>

        {info.bookings.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyStateIcon}>📋</div>
            <h3>No Booking Requests</h3>
            <p>You haven&apos;t received any booking requests for this listing yet.</p>
          </div>
        ) : (
          <div className={styles.requestsGrid}>
            {info.bookings.map((booking) => {
              const nights = calculateNights(booking);
              const totalPrice = booking.totalPrice || booking.total || 0;
              const startDate = booking.dateRange?.start || booking.dateRange?.from;
              const endDate = booking.dateRange?.end || booking.dateRange?.to;

              return (
                <div key={booking.id} className={styles.bookingCard}>
                  <div className={styles.bookingHeader}>
                    <div className={styles.bookingInfo}>
                      <div className={styles.bookingId}>Booking #{booking.id}</div>
                      <h3 className={styles.bookingTitle}>
                        {booking.owner ? `${booking.owner}'s Request` : 'Booking Request'}
                      </h3>
                    </div>
                    <div className={`${styles.statusBadge} ${styles[booking.status]}`}>
                      {booking.status}
                    </div>
                  </div>

                  <div className={styles.bookingDetails}>
                    <div className={styles.detailItem}>
                      <div className={styles.detailLabel}>Check-in</div>
                      <div className={styles.detailValue}>{formatDate(startDate)}</div>
                    </div>
                    <div className={styles.detailItem}>
                      <div className={styles.detailLabel}>Check-out</div>
                      <div className={styles.detailValue}>{formatDate(endDate)}</div>
                    </div>
                    <div className={styles.detailItem}>
                      <div className={styles.detailLabel}>Duration</div>
                      <div className={styles.detailValue}>
                        {nights} {nights === 1 ? 'night' : 'nights'}
                      </div>
                    </div>
                    <div className={styles.detailItem}>
                      <div className={styles.detailLabel}>Total Price</div>
                      <div className={`${styles.detailValue} ${styles.price}`}>
                        ${totalPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                    </div>
                  </div>

                  {booking.status === 'pending' && (
                    <div className={styles.bookingActions}>
                      <button
                        className={styles.acceptButton}
                        onClick={() => respond(booking.id, true)}
                      >
                        ✓ Accept Request
                      </button>
                      <button
                        className={styles.declineButton}
                        onClick={() => respond(booking.id, false)}
                      >
                        ✕ Decline Request
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {info.bookings.length > 0 && (
        <div className={styles.historySection}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Booking History</h2>
          </div>
          <div className={styles.historyCard}>
            <div className={styles.historyContent}>
              {history.length > 0 ? history.join('\n') : 'No booking history available'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}






