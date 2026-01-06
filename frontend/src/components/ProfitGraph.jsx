export default function ProfitGraph({ series }) {
  // series: array of { dayAgo: number (0..30), amount: number }
  const points = Array.from({ length: 31 }, (_, i) => ({ x: 30 - i, y: 0 }));
  for (const s of series) {
    if (s.dayAgo >= 0 && s.dayAgo <= 30) points[30 - s.dayAgo].y += s.amount;
  }
  const maxY = Math.max(10, ...points.map((p) => p.y));
  const w = 640;
  const h = 220;
  const pad = 24;
  const sx = (i) => pad + (i / 30) * (w - pad * 2);
  const sy = (v) => h - pad - (v / maxY) * (h - pad * 2);
  const d = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${sx(i)} ${sy(p.y)}`).join(' ');

  return (
    <div style={{ border: '1px solid #eee', padding: 16, borderRadius: 16, width: '100%' }}>
      <div style={{ marginBottom: 12, fontWeight: 600 }}>Profit last 30 days</div>
      <svg
        role="img"
        aria-label="Profit graph"
        viewBox={`0 0 ${w} ${h}`}
        width="100%"
        height="auto"
        preserveAspectRatio="xMidYMid meet"
      >
        <polyline points={`${pad},${h-pad} ${w-pad},${h-pad}`} stroke="#ccc" fill="none" />
        <path d={d} stroke="#4a90e2" fill="none" strokeWidth={2} />
        {points.map((p, i) => (
          <circle key={i} cx={sx(i)} cy={sy(p.y)} r={2} fill="#4a90e2" />
        ))}
      </svg>
    </div>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function computeDailyProfit(listings = [], bookingsByListing = {}) {
  // For each accepted booking, allocate price per night to each day in range.
  // If booking.total exists, divide equally by nights; otherwise use listing.price.
  const out = [];
  const today = new Date(); today.setHours(0,0,0,0);
  const listingById = Object.fromEntries(listings.map((l) => [l.id, l]));
  for (const [lid, bookings] of Object.entries(bookingsByListing)) {
    const l = listingById[lid]; if (!l) continue;
    for (const b of bookings) {
      if (b.status !== 'accepted') continue;
      const start = new Date(b.dateRange?.start); const end = new Date(b.dateRange?.end);
      if (isNaN(start) || isNaN(end)) continue;
      // nights: difference in days
      const nights = Math.max(0, Math.ceil((end - start) / 86400000));
      const perNight = Number(b.total ?? l.price ?? 0) / (nights || 1);
      for (let d = new Date(start); d < end; d = new Date(d.getTime() + 86400000)) {
        const dayDiff = Math.floor((today - d.setHours(0,0,0,0)) / 86400000);
        if (dayDiff >= 0 && dayDiff <= 30) out.push({ dayAgo: dayDiff, amount: perNight });
      }
    }
  }
  return out;
}






