import { useEffect, useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import DateRangesEditor from '../components/DateRangesEditor';
import styles from './PublishListing.module.css';

export default function PublishListing() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [availability, setAvailability] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);
 
  useEffect(() => {
    (async () => { 
      try {
        const data = await api.getListing(id);
        const l = data.listing || data;
        setAvailability(l.availability || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  // Calculate total days from all availability ranges
  const totalDays = useMemo(() => {
    return availability.reduce((total, range) => {
      const start = new Date(range.start);
      const end = new Date(range.end);
      const days = Math.max(0, Math.ceil((end - start) / 86400000));
      return total + days;
    }, 0);
  }, [availability]);

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  async function onPublish() {
    if (!availability.length) {
      setError('Please add at least one availability range before publishing.');
      return;
    }
    try {
      setError('');
      setPublishing(true);
      await api.publishListing(id, availability);
      navigate('/host/listings');
    } catch (err) {
      setError(err.message);
      setPublishing(false);
    }
  }

  if (loading) {
    return (
      <div className={styles.page}>
        <div className={styles.loadingState}>Loading listing details...</div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.header}>
          <p className={styles.eyebrow}>Publish Your Listing</p>
          <h1 className={styles.title}>Set Availability</h1>
          <p className={styles.subtitle}>
            Define when your property is available for bookings. You can add multiple date ranges.
          </p>
        </div>

        {error && (
          <div className={styles.errorBanner} role="alert">
            {error}
          </div>
        )}

        <div className={styles.contentCard}>
          <div className={styles.infoSection}>
            <h3 className={styles.infoTitle}>How it works</h3>
            <p className={styles.infoDescription}>
              Add one or more date ranges when your property is available. Guests will only be able to book 
              within these ranges. You can add multiple ranges to handle different availability periods throughout the year.
            </p>
          </div>

          <div className={styles.editorSection}>
            <h3 className={styles.sectionLabel}>Availability Ranges</h3>
            <DateRangesEditor value={availability} onChange={setAvailability} />
          </div>

          {availability.length > 0 && (
            <div className={styles.summarySection}>
              <h4 className={styles.summaryTitle}>Summary</h4>
              <ul className={styles.summaryList}>
                <li className={styles.summaryItem}>
                  <span className={styles.summaryItemText}>Total Ranges</span>
                  <span className={styles.summaryItemBadge}>{availability.length}</span>
                </li>
                <li className={styles.summaryItem}>
                  <span className={styles.summaryItemText}>Total Available Days</span>
                  <span className={styles.summaryItemBadge}>{totalDays} days</span>
                </li>
              </ul>
            </div>
          )}

          <div className={styles.actionsBar}>
            <div className={styles.actionButtons}>
              <button
                className={styles.publishButton}
                onClick={onPublish}
                disabled={publishing || availability.length === 0}
              >
                {publishing ? 'Publishing...' : '✓ Publish Listing'}
              </button>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={() => navigate('/host/listings')}
                disabled={publishing}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}







