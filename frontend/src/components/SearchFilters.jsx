export default function SearchFilters({ value, onChange, onSearch }) {
  // Enhanced UX: multiple filters maintained, visual chips and clear-all.
  function update(key, v) {
    onChange({ ...value, [key]: v });
  }

  function clearAll() {
    onChange({});
    onSearch?.();
  }

  const chips = [];
  if (value.query) chips.push({ k: 'query', label: `Query: ${value.query}` });
  if (value.minBedrooms) chips.push({ k: 'minBedrooms', label: `Min beds: ${value.minBedrooms}` });
  if (value.maxBedrooms) chips.push({ k: 'maxBedrooms', label: `Max beds: ${value.maxBedrooms}` });
  if (value.minPrice) chips.push({ k: 'minPrice', label: `Min $: ${value.minPrice}` });
  if (value.maxPrice) chips.push({ k: 'maxPrice', label: `Max $: ${value.maxPrice}` });
  if (value.startDate && value.endDate) chips.push({ k: 'date', label: `${value.startDate} → ${value.endDate}` });
  if (value.ratingOrder) chips.push({ k: 'ratingOrder', label: `Rating: ${value.ratingOrder}` });

  return (
    <div style={{ display: 'grid', gap: 8, gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
      <input
        aria-label="Search text"
        placeholder="Search by title or city"
        value={value.query || ''}
        onChange={(e) => update('query', e.target.value)}
      />
      <input type="number" aria-label="Min bedrooms" placeholder="Min bedrooms" value={value.minBedrooms || ''} onChange={(e) => update('minBedrooms', e.target.value)} />
      <input type="number" aria-label="Max bedrooms" placeholder="Max bedrooms" value={value.maxBedrooms || ''} onChange={(e) => update('maxBedrooms', e.target.value)} />
      <input type="number" aria-label="Min price" placeholder="Min price" value={value.minPrice || ''} onChange={(e) => update('minPrice', e.target.value)} />
      <input type="number" aria-label="Max price" placeholder="Max price" value={value.maxPrice || ''} onChange={(e) => update('maxPrice', e.target.value)} />
      <input type="date" aria-label="Start date" value={value.startDate || ''} onChange={(e) => update('startDate', e.target.value)} />
      <input type="date" aria-label="End date" value={value.endDate || ''} onChange={(e) => update('endDate', e.target.value)} />
      <select aria-label="Sort by rating" value={value.ratingOrder || ''} onChange={(e) => update('ratingOrder', e.target.value)}>
        <option value="">Rating sort (none)</option>
        <option value="desc">Highest to lowest</option>
        <option value="asc">Lowest to highest</option>
      </select>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <button onClick={onSearch}>Search</button>
        <button type="button" onClick={clearAll}>Clear</button>
      </div>
      <div style={{ gridColumn: '1/-1', display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {chips.map((c, i) => (
          <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#f3f3f3', borderRadius: 16, padding: '4px 10px' }}>
            {c.label}
            <button aria-label={`Remove ${c.k}`} style={{ background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => {
              if (c.k === 'date') {
                const { startDate, endDate, ...rest } = value; onChange(rest);
              } else {
                const { [c.k]: _, ...rest } = value; onChange(rest);
              }
              onSearch?.();
            }}>✕</button>
          </span>
        ))}
      </div>
    </div>
  );
}


