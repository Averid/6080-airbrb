import { useMemo, useState } from 'react';
import Modal from './Modal';
import RatingStars from './RatingStars';

function computeBreakdown(reviews = []) {
  const buckets = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const r of reviews) {
    const s = Number(r.rating ?? r.score ?? 0);
    if (s >= 1 && s <= 5) buckets[s] += 1;
  }
  const total = reviews.length || 1;
  const arr = [5, 4, 3, 2, 1].map((k) => ({ stars: k, count: buckets[k], pct: Math.round((buckets[k] / total) * 100) }));
  return { arr, total: reviews.length };
}

export default function RatingBreakdown({ reviews = [] }) {
  const { arr, total } = useMemo(() => computeBreakdown(reviews), [reviews]);
  const [hover, setHover] = useState(false);
  const [open, setOpen] = useState(false);
  const [filterStars, setFilterStars] = useState(null);

  const filtered = useMemo(() => (filterStars ? reviews.filter((r) => Number(r.rating ?? r.score ?? 0) === filterStars) : reviews), [reviews, filterStars]);

  return (
    <div style={{ position: 'relative', display: 'inline-block' }} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <span style={{ textDecoration: 'underline', cursor: 'default' }} aria-label="Rating breakdown">i</span>
      {hover && (
        <div role="tooltip" style={{ position: 'absolute', top: '120%', left: 0, background: '#fff', border: '1px solid #ddd', borderRadius: 6, padding: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)', width: 240, zIndex: 10 }}>
          {arr.map((b) => (
            <div key={b.stars} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button onClick={() => { setFilterStars(b.stars); setOpen(true); }} aria-label={`Show ${b.stars} star reviews`} style={{ padding: 0, background: 'none', border: 'none', textDecoration: 'underline', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                <RatingStars value={b.stars} />
              </button>
              <div style={{ flex: 1, height: 6, background: '#eee', borderRadius: 3 }}>
                <div style={{ height: 6, width: `${b.pct}%`, background: '#f5a623', borderRadius: 3 }} />
              </div>
              <span style={{ minWidth: 40, textAlign: 'right' }}>{b.pct}% ({b.count})</span>
            </div>
          ))}
          <div style={{ textAlign: 'right', marginTop: 4 }}>Total: {total}</div>
        </div>
      )}
      <Modal open={open} onClose={() => setOpen(false)} title={filterStars ? `${filterStars} star reviews` : 'Reviews'}>
        {(filtered || []).map((r, i) => (
          <div key={i} style={{ borderTop: '1px solid #eee', padding: '8px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <RatingStars value={Number(r.rating ?? r.score ?? 0)} />
              <strong>{r.rating ?? r.score}/5</strong>
            </div>
            <div>{r.comment}</div>
          </div>
        ))}
        {filtered.length === 0 && <div>No reviews for this rating.</div>}
      </Modal>
    </div>
  );
}






