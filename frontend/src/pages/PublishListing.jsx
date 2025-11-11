import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import DateRangesEditor from '../components/DateRangesEditor';

export default function PublishListing() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [availability, setAvailability] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
 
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

  async function onPublish() {
    if (!availability.length) {
      setError('Please add at least one availability range.');
      return;
    }
    try {
      setError('');
      await api.publishListing(id, availability);
      navigate('/host/listings');
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <div style={{ padding: 16 }}>Loading...</div>;

  return (
    <div style={{ padding: 16, maxWidth: 600, margin: '0 auto', display: 'grid', gap: 12 }}>
      <h2>Publish Listing</h2>
      {error && <div role="alert" style={{ color: 'red' }}>{error}</div>}
      <p>Aggregate multiple availability ranges below. They will be submitted together when publishing.</p>
      <DateRangesEditor value={availability} onChange={setAvailability} />
      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={onPublish}>Publish</button>
        <button type="button" onClick={() => navigate('/host/listings')}>Cancel</button>
      </div>
    </div>
  );
}







