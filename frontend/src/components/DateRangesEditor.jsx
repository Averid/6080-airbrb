import { useState } from 'react';
import styles from './DateRangesEditor.module.css';

export default function DateRangesEditor({ value = [], onChange }) {
  const [draft, setDraft] = useState({ start: '', end: '' });

  // Calculate number of nights for a date range
  const calculateNights = (startDate, endDate) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const nights = Math.max(0, Math.ceil((end - start) / 86400000));
    return nights;
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  function addRange() {
    if (!draft.start || !draft.end) return;
    const start = new Date(draft.start);
    const end = new Date(draft.end);
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || start >= end) return;
    
    // Check for overlapping ranges (optional validation)
    const next = [...value, { start: draft.start, end: draft.end }];
    onChange(next);
    setDraft({ start: '', end: '' });
  }

  function removeRange(idx) {
    const next = value.filter((_, i) => i !== idx);
    onChange(next);
  }

  const canAdd = draft.start && draft.end && new Date(draft.start) < new Date(draft.end);

  return (
    <div className={styles.container}>
      <div className={styles.inputGroup}>
        <div className={styles.dateField}>
          <label className={styles.dateLabel} htmlFor="start-date">
            Check-in Date
          </label>
          <input
            id="start-date"
            type="date"
            className={styles.dateInput}
            aria-label="Availability start date"
            value={draft.start}
            onChange={(e) => setDraft({ ...draft, start: e.target.value })}
            min={new Date().toISOString().split('T')[0]}
          />
        </div>
        <div className={styles.dateField}>
          <label className={styles.dateLabel} htmlFor="end-date">
            Check-out Date
          </label>
          <input
            id="end-date"
            type="date"
            className={styles.dateInput}
            aria-label="Availability end date"
            value={draft.end}
            onChange={(e) => setDraft({ ...draft, end: e.target.value })}
            min={draft.start || new Date().toISOString().split('T')[0]}
          />
        </div>
        <button
          type="button"
          className={styles.addButton}
          onClick={addRange}
          disabled={!canAdd}
        >
          + Add Range
        </button>
      </div>

      {value.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyStateIcon}>📅</div>
          <p className={styles.emptyStateText}>
            No availability ranges added yet. Add your first range above.
          </p>
        </div>
      ) : (
        <ul className={styles.rangesList}>
          {value.map((r, i) => {
            const nights = calculateNights(r.start, r.end);
            return (
              <li key={`${r.start}-${r.end}-${i}`} className={styles.rangeItem}>
                <div className={styles.rangeContent}>
                  <span className={styles.rangeIcon}>📅</span>
                  <div className={styles.rangeDates}>
                    <span className={styles.rangeDate}>{formatDate(r.start)}</span>
                    <span className={styles.rangeArrow}>→</span>
                    <span className={styles.rangeDate}>{formatDate(r.end)}</span>
                  </div>
                  {nights > 0 && (
                    <span className={styles.rangeDuration}>{nights} {nights === 1 ? 'night' : 'nights'}</span>
                  )}
                </div>
                <button
                  type="button"
                  className={styles.removeButton}
                  onClick={() => removeRange(i)}
                  aria-label={`Remove availability range ${i + 1}`}
                >
                  ✕ Remove
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}






