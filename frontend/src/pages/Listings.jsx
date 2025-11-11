import { useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import SearchFilters from '../components/SearchFilters';
import ListingCard from '../components/ListingCard';
import { useAuth } from '../context/AuthContext';

export default function Listings() {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [filters, setFilters] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => { 
      try {
        const data = await api.getListings();
        // Assume backend returns { listings: [...] }
        const all = data.listings || [];
        setListings(all);
      } catch (err) {
        setError(err.message);
      }
    })();
  }, []);

  function matchesQuery(l) {
    const q = (filters.query || '').trim().toLowerCase();
    if (!q) return true;
    const city = l?.address?.city || l?.metadata?.city || '';
    return (
      (l.title || '').toLowerCase().includes(q) || (city || '').toLowerCase().includes(q)
    );
  }

  const filtered = useMemo(() => {
    let out = listings.filter((l) => l.published);
    out = out.filter(matchesQuery);

    // Bedrooms range
    if (filters.minBedrooms || filters.maxBedrooms) {
      out = out.filter((l) => {
        const n = l?.bedrooms || l?.metadata?.bedrooms || 0;
        if (filters.minBedrooms && n < Number(filters.minBedrooms)) return false;
        if (filters.maxBedrooms && n > Number(filters.maxBedrooms)) return false;
        return true;
      });
    }

    // Price range
    if (filters.minPrice || filters.maxPrice) {
      out = out.filter((l) => {
        const p = Number(l?.price || 0);
        if (filters.minPrice && p < Number(filters.minPrice)) return false;
        if (filters.maxPrice && p > Number(filters.maxPrice)) return false;
        return true;
      });
    }

    // Date availability (simple: ensure a range fully covers requested dates)
    if (filters.startDate && filters.endDate) {
      const start = new Date(filters.startDate);
      const end = new Date(filters.endDate);
      out = out.filter((l) => {
        const ranges = l?.availability || [];
        return ranges.some((r) => new Date(r.start) <= start && new Date(r.end) >= end);
      });
    }

    // Rating sort
    if (filters.ratingOrder) {
      out = [...out].sort((a, b) => {
        const ra = (a.reviews || []).reduce((acc, r) => acc + (r.rating || r.score || 0), 0) / ((a.reviews || []).length || 1);
        const rb = (b.reviews || []).reduce((acc, r) => acc + (r.rating || r.score || 0), 0) / ((b.reviews || []).length || 1);
        return filters.ratingOrder === 'desc' ? rb - ra : ra - rb;
      });
    } else {
      // Default alphabetical by title
      out = [...out].sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    }

    // If user has pending/accepted bookings, bubble those listings to top
    if (user) {
      const fav = out.filter((l) => (l.myBookingStatus === 'accepted' || l.myBookingStatus === 'pending'));
      const rest = out.filter((l) => !(l.myBookingStatus === 'accepted' || l.myBookingStatus === 'pending'));
      out = [...fav, ...rest];
    }

    return out;
  }, [listings, filters, user]);

  return (
    <div style={{ padding: 16 }}>
      <h2>All Listings</h2>
      {error && <div role="alert" style={{ color: 'red' }}>{error}</div>}
      <SearchFilters value={filters} onChange={setFilters} onSearch={() => setFilters({ ...filters })} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12, marginTop: 16 }}>
        {filtered.map((l) => (
          <ListingCard key={l.id} listing={l} />
        ))}
      </div>
      {filtered.length === 0 && <p>No listings match your filters.</p>}
    </div>
  );
}







