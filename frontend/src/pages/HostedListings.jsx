import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import ProfitGraph, { computeDailyProfit } from '../components/ProfitGraph';
import { useAuth } from '../context/AuthContext';
import styles from './HostedListings.module.css';

export default function HostedListings() {
  const { user } = useAuth();
  const [mine, setMine] = useState([]);
  const [error, setError] = useState('');
  const [bookingsByListing, setBookingsByListing] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  async function load() {
    try {
      setIsLoading(true);
      const data = await api.getListings();
      const all = data.listings || [];
      const myEmail = user?.email;
      const owned = myEmail ? all.filter((l) => l.owner === myEmail) : [];
      setMine(owned);
      const result = {};
      for (const l of owned) {
        try {
          const { bookings = [] } = await api.getBookingsForListing(l.id);
          result[l.id] = bookings;
        } catch (_) {
          // ignore per-listing fetch errors
        }
      }
      setBookingsByListing(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [user]);

  async function remove(id) {
    if (!confirm('Delete this listing?')) return;
    setError('');
    try {
      await api.deleteListing(id);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  function publish(id) {
    navigate(`/host/publish/${id}`);
  }

  async function unpublish(id) {
    setError('');
    try {
      await api.unpublishListing(id);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  const totalListings = mine.length;
  const publishedCount = mine.filter((l) => l.published).length;
  const avgNightlyRate = totalListings
    ? Math.round(mine.reduce((acc, l) => acc + Number(l.price || 0), 0) / totalListings)
    : 0;
  const upcomingBookings = useMemo(() => {
    return Object.values(bookingsByListing)
      .flat()
      .filter((b) => ['pending', 'accepted'].includes(b.status)).length;
  }, [bookingsByListing]);

  const stats = [
    { label: 'Active listings', value: totalListings },
    { label: 'Published', value: publishedCount },
    { label: 'Avg nightly rate', value: avgNightlyRate ? `$${avgNightlyRate}` : '$0' },
    { label: 'Upcoming bookings', value: upcomingBookings },
  ];

  const profitSeries = computeDailyProfit(mine, bookingsByListing);

  const highlightListing = useMemo(() => {
    if (!mine.length) return null;
    return [...mine].sort(
      (a, b) => (bookingsByListing[b.id]?.length || 0) - (bookingsByListing[a.id]?.length || 0),
    )[0];
  }, [mine, bookingsByListing]);

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.heroEyebrow}>Hosting dashboard</p>
          <h1>Welcome back, {user?.name || 'Superhost'}</h1>
          <p>
            Keep track of your portfolio, publish new stays, and monitor booking performance in one
            consolidated workspace.
          </p>
        </div>
        <div className={styles.heroStats}>
          {stats.map((stat) => (
            <div key={stat.label}>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.actionBar}>
        <div>
          <h2>Manage your stays</h2>
          <p>Publish, edit, or retire listings as your hosting strategy evolves.</p>
        </div>
        <div className={styles.actionButtons}>
          <button type="button" className={styles.secondaryButton} onClick={load}>
            Refresh data
          </button>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={() => navigate('/host/create')}
          >
            Create new listing
          </button>
        </div>
      </section>

      <section className={styles.analyticsSection}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div>
              <p>Revenue insight</p>
              <h3>Past 30 days</h3>
            </div>
          </div>
          <div className={styles.graphWrapper}>
            <ProfitGraph series={profitSeries} />
          </div>
        </div>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <p>Top performer</p>
            <h3>{highlightListing ? highlightListing.title : 'No listings yet'}</h3>
          </div>
          {highlightListing ? (
            <div className={styles.highlightBody}>
              <p>{highlightListing.addressString || highlightListing.address?.city}</p>
              <ul>
                <li>${highlightListing.price}/night</li>
                <li>{highlightListing.beds} beds · {highlightListing.bathrooms} baths</li>
                <li>
                  {(bookingsByListing[highlightListing.id] || []).length} total bookings
                </li>
              </ul>
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={() => navigate(`/host/edit/${highlightListing.id}`)}
              >
                Update listing
              </button>
            </div>
          ) : (
            <p className={styles.emptyHighlight}>
              Start hosting to see performance insights populate automatically.
            </p>
          )}
        </div>
      </section>

      {error && (
        <div role="alert" className={styles.errorBanner}>
          {error}
        </div>
      )}

      <section className={styles.listSection}>
        <div className={styles.listHeader}>
          <div>
            <p className={styles.gridEyebrow}>Portfolio overview</p>
            <h2>{totalListings ? `${totalListings} listings` : 'No listings yet'}</h2>
          </div>
        </div>

        {isLoading ? (
          <div className={styles.loadingState}>Loading your homes…</div>
        ) : mine.length ? (
          <div className={styles.cardsGrid}>
            {mine.map((l) => (
              <article key={l.id} className={styles.listingCard}>
                <div
                  className={styles.listingMedia}
                  style={{ backgroundImage: `url(${l.thumbnail || l.images?.[0] || ''})` }}
                >
                  <span className={`${styles.statusBadge} ${l.published ? styles.live : styles.draft}`}>
                    {l.published ? 'Live' : 'Draft'}
                  </span>
                </div>
                <div className={styles.listingBody}>
                  <div className={styles.listingHeader}>
                    <h3>{l.title}</h3>
                    <p>{l.addressString || l.address?.city || 'Unspecified location'}</p>
                  </div>
                  <div className={styles.listingMeta}>
                    <span>${l.price}/night</span>
                    <span>{l.beds} beds · {l.bathrooms} baths</span>
                    <span>{(l.reviews || []).length} reviews</span>
                  </div>
                  <div className={styles.listingBadges}>
                    <span>{l.type}</span>
                    <span>{l.amenities?.slice(0, 1).join(', ') || 'Flexible cancel'}</span>
                  </div>
                  <div className={styles.listingActions}>
                    <Link to={`/host/edit/${l.id}`} className={styles.ghostButton}>
                      Edit
                    </Link>
                    <Link to={`/host/requests/${l.id}`} className={styles.ghostButton}>
                      Bookings
                    </Link>
                    <button type="button" className={styles.ghostButton} onClick={() => remove(l.id)}>
                      Delete
                    </button>
                    {!l.published && (
                      <button type="button" className={styles.primaryButton} onClick={() => publish(l.id)}>
                        Publish
                      </button>
                    )}
                    {l.published && (
                      <button type="button" className={styles.secondaryButton} onClick={() => unpublish(l.id)}>
                        Unpublish
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <h3>No homes hosted yet</h3>
            <p>Showcase your first stay to unlock analytics, bookings, and payouts.</p>
            <button
              type="button"
              className={styles.primaryButton}
              onClick={() => navigate('/host/create')}
            >
              Start hosting
            </button>
          </div>
        )}
      </section>
    </div>
  );
}


