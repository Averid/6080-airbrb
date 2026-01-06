import styles from './SearchFilters.module.css';

export default function SearchFilters({ value = {}, onChange, onSearch }) {
  function update(key, v) {
    onChange({ ...value, [key]: v });
  }

  function clearAll() {
    onChange({});
    onSearch?.();
  }

  const chips = [];
  if (value.query) chips.push({ k: 'query', label: `Search · ${value.query}` });
  if (value.minBedrooms) chips.push({ k: 'minBedrooms', label: `≥ ${value.minBedrooms} beds` });
  if (value.maxBedrooms) chips.push({ k: 'maxBedrooms', label: `≤ ${value.maxBedrooms} beds` });
  if (value.minPrice) chips.push({ k: 'minPrice', label: `Min $${value.minPrice}` });
  if (value.maxPrice) chips.push({ k: 'maxPrice', label: `Max $${value.maxPrice}` });
  if (value.startDate && value.endDate) chips.push({ k: 'date', label: `${value.startDate} → ${value.endDate}` });
  if (value.bedroomsOrder) chips.push({ k: 'bedroomsOrder', label: `Beds ${value.bedroomsOrder === 'desc' ? 'max→min' : 'min→max'}` });
  if (value.priceOrder) chips.push({ k: 'priceOrder', label: `Price ${value.priceOrder === 'desc' ? 'high→low' : 'low→high'}` });
  if (value.ratingOrder) chips.push({ k: 'ratingOrder', label: `Rating ${value.ratingOrder === 'desc' ? 'high→low' : 'low→high'}` });

  return (
    <div className={styles.panel}>
      <div className={styles.inputGrid}>
        <label className={styles.field}>
          <span>Destination</span>
          <input
            className={styles.input}
            aria-label="Search text"
            placeholder="Search by title or city"
            value={value.query || ''}
            onChange={(e) => update('query', e.target.value)}
          />
        </label>

        <label className={styles.field}>
          <span>Min bedrooms</span>
          <input
            className={styles.input}
            type="number"
            min="0"
            aria-label="Min bedrooms"
            placeholder="2"
            value={value.minBedrooms || ''}
            onChange={(e) => update('minBedrooms', e.target.value)}
          />
        </label>

        <label className={styles.field}>
          <span>Max bedrooms</span>
          <input
            className={styles.input}
            type="number"
            min="0"
            aria-label="Max bedrooms"
            placeholder="6"
            value={value.maxBedrooms || ''}
            onChange={(e) => update('maxBedrooms', e.target.value)}
          />
        </label>

        <label className={styles.field}>
          <span>Min price</span>
          <input
            className={styles.input}
            type="number"
            min="0"
            aria-label="Min price"
            placeholder="120"
            value={value.minPrice || ''}
            onChange={(e) => update('minPrice', e.target.value)}
          />
        </label>

        <label className={styles.field}>
          <span>Max price</span>
          <input
            className={styles.input}
            type="number"
            min="0"
            aria-label="Max price"
            placeholder="550"
            value={value.maxPrice || ''}
            onChange={(e) => update('maxPrice', e.target.value)}
          />
        </label>

        <label className={styles.field}>
          <span>Arrive</span>
          <input
            className={styles.input}
            type="date"
            aria-label="Start date"
            value={value.startDate || ''}
            onChange={(e) => update('startDate', e.target.value)}
          />
        </label>

        <label className={styles.field}>
          <span>Depart</span>
          <input
            className={styles.input}
            type="date"
            aria-label="End date"
            value={value.endDate || ''}
            onChange={(e) => update('endDate', e.target.value)}
          />
        </label>

        <label className={styles.field}>
          <span>Bedrooms sort</span>
          <select
            className={styles.input}
            aria-label="Sort by bedrooms"
            value={value.bedroomsOrder || ''}
            onChange={(e) => update('bedroomsOrder', e.target.value)}
          >
            <option value="">None</option>
            <option value="desc">Max to min</option>
            <option value="asc">Min to max</option>
          </select>
        </label>

        <label className={styles.field}>
          <span>Price sort</span>
          <select
            className={styles.input}
            aria-label="Sort by price"
            value={value.priceOrder || ''}
            onChange={(e) => update('priceOrder', e.target.value)}
          >
            <option value="">None</option>
            <option value="desc">Highest to lowest</option>
            <option value="asc">Lowest to highest</option>
          </select>
        </label>

        <label className={styles.field}>
          <span>Rating sort</span>
          <select
            className={styles.input}
            aria-label="Sort by rating"
            value={value.ratingOrder || ''}
            onChange={(e) => update('ratingOrder', e.target.value)}
          >
            <option value="">None</option>
            <option value="desc">Highest first</option>
            <option value="asc">Lowest first</option>
          </select>
        </label>
      </div>

      <div className={styles.actionsRow}>
        <div>
          <p className={styles.actionsLabel}>Fine-tune the search and refresh the feed.</p>
        </div>
        <div className={styles.actionsGroup}>
          <button type="button" className={styles.secondaryButton} onClick={clearAll}>
            Clear
          </button>
          <button type="button" className={styles.primaryButton} onClick={onSearch}>
            Search
          </button>
        </div>
      </div>

      {chips.length > 0 && (
        <div className={styles.chipsRow}>
          {chips.map((c, i) => (
            <span key={`${c.k}-${i}`} className={styles.chip}>
              {c.label}
              <button
                aria-label={`Remove ${c.k}`}
                type="button"
                onClick={() => {
                  if (c.k === 'date') {
                    // eslint-disable-next-line no-unused-vars
                    const { startDate, endDate, ...rest } = value;
                    onChange(rest);
                  } else {
                    // eslint-disable-next-line no-unused-vars
                    const { [c.k]: removed, ...rest } = value;
                    onChange(rest);
                  }
                  onSearch?.();
                }}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}



