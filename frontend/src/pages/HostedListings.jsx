import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import ProfitGraph, { computeDailyProfit } from '../components/ProfitGraph';
import { btn } from '../theme';
import { useAuth } from '../context/AuthContext';

export default function HostedListings() {
  const { user } = useAuth();
  const [mine, setMine] = useState([]);
  const [error, setError] = useState('');
  const [bookingsByListing, setBookingsByListing] = useState({});
  const navigate = useNavigate();

  async function load() {
    try {
      const data = await api.getListings();
      const all = data.listings || [];
      const myEmail = user?.email;
      const owned = myEmail ? all.filter((l) => l.owner === myEmail) : [];
      setMine(owned);
      // Load bookings for profit graph
      const result = {};
      for (const l of owned) {
        try {
          const { bookings = [] } = await api.getBookingsForListing(l.id);
          result[l.id] = bookings;
        } catch (_) {
          // ignore fetch errors per listing
        }
      }
      setBookingsByListing(result);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => { load(); }, [user]);

  async function remove(id) {
    if (!confirm('Delete this listing?')) return;
    setError('');
    try { await api.deleteListing(id); await load(); } catch (err) { setError(err.message); }
  }

  function publish(id) {
    navigate(`/host/publish/${id}`);
  }

  async function unpublish(id) {
    setError('');
    try { await api.unpublishListing(id); await load(); } catch (err) { setError(err.message); }
  }

  return (
    <div style={{ padding: 16 }}>
      <h2>My Hosted Listings</h2>
      {error && <div role="alert" style={{ color: 'red' }}>{error}</div>}
      <div style={{ margin: '12px 0' }}>
        <ProfitGraph series={computeDailyProfit(mine, bookingsByListing)} />
      </div>
      <div style={{ margin: '12px 0' }}>
        <button style={btn('primary')} onClick={() => navigate('/host/create')}>Create new listing</button>
      </div>
      <div style={{ display: 'grid', gap: 8 }}>
        {mine.map((l) => (
          <div key={l.id} style={{ border: '1px solid #eee', padding: 12, borderRadius: 6 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <img src={l.thumbnail} alt={l.title} style={{ width: 96, height: 72, objectFit: 'cover', borderRadius: 4 }} />
              <div style={{ flex: 1 }}>
                <div><strong>{l.title}</strong></div>
                <div>Type: {l.type} | Beds: {l.beds} | Bathrooms: {l.bathrooms} | Reviews: {(l.reviews || []).length} | ${l.price}/night</div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Link to={`/host/edit/${l.id}`} style={btn('base')}>Edit</Link>
                <Link to={`/host/requests/${l.id}`} style={btn('base')}>Bookings</Link>
                <button style={btn('base')} onClick={() => remove(l.id)}>Delete</button>
                {!l.published && <button style={btn('primary')} onClick={() => publish(l.id)}>Publish</button>}
                {l.published && <button style={btn('base')} onClick={() => unpublish(l.id)}>Unpublish</button>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


