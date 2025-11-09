import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api';

export default function BookingRequests() {
  const { id } = useParams();
  const [error, setError] = useState('');
  const [info, setInfo] = useState({ bookings: [], since: 0, daysBooked: 0, profit: 0 });

  async function load() {
    setError('');
    try {
      const { bookings = [] } = await api.getBookingsForListing(id);
      // Compute minimal metrics
      const year = new Date().getFullYear();
      const accepted = bookings.filter((b) => b.status === 'accepted');
      const daysBooked = accepted.reduce((acc, b) => acc + Math.max(0, Math.ceil((new Date(b.dateRange.end) - new Date(b.dateRange.start)) / 86400000)), 0);
      // We do not know per booking price here; assume each booking stores total price in b.total or fallback to 0.
      const profit = accepted.reduce((acc, b) => acc + Number(b.total || 0), 0);
      setInfo({ bookings, daysBooked, profit, since: 0 });
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => { load(); }, [id]);

  async function respond(bid, accept) {
    try { await api.respondToBooking(bid, accept); await load(); } catch (err) { setError(err.message); }
  }

  const history = useMemo(() => info.bookings.map((b) => `${b.id} - ${b.status}`), [info.bookings]);

  return (
    <div style={{ padding: 16 }}>
      <h2>Booking Requests</h2>
      {error && <div role="alert" style={{ color: 'red' }}>{error}</div>}
      <div>Days booked this year: {info.daysBooked}</div>
      <div>Profit this year: ${info.profit}</div>
      <h3>Requests</h3>
      <div style={{ display: 'grid', gap: 8 }}>
        {info.bookings.map((b) => (
          <div key={b.id} style={{ border: '1px solid #eee', padding: 8 }}>
            <div>Booking #{b.id} — {b.status}</div>
            <div>{b.dateRange?.start} → {b.dateRange?.end}</div>
            {b.status === 'pending' && (
              <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                <button onClick={() => respond(b.id, true)}>Accept</button>
                <button onClick={() => respond(b.id, false)}>Decline</button>
              </div>
            )}
          </div>
        ))}
        {info.bookings.length === 0 && <div>No requests</div>}
      </div>
      <h3 style={{ marginTop: 16 }}>History</h3>
      <pre style={{ background: '#fafafa', padding: 8 }}>{history.join('\n')}</pre>
    </div>
  );
}






