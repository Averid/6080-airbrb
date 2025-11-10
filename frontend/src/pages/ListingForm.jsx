import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { btn } from '../theme';

// Shared create/edit form.
export default function ListingForm({ mode }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '',
    address: { street: '', city: '', state: '', postcode: '', country: '' },
    price: 0,
    thumbnail: '',
    type: '',
    bathrooms: 1,
    bedrooms: 1,
    beds: 1,
    amenities: [],
    images: [],
    metadata: {},
  });

  useEffect(() => {
    if (mode === 'edit' && id) {
      (async () => {
        try {
          const data = await api.getListing(id);
          const l = data.listing || data;
          setForm({
            title: l.title || '',
            address: l.address || { street: '', city: '', state: '', postcode: '', country: '' },
            price: l.price || 0,
            thumbnail: l.thumbnail || '',
            type: l.type || '',
            bathrooms: l.bathrooms || 1,
            bedrooms: l.bedrooms || 1,
            beds: l.beds || 1,
            amenities: l.amenities || [],
            images: l.images || [],
            metadata: l.metadata || {},
          });
        } catch (err) {
          setError(err.message);
        }
      })();
    }
  }, [id, mode]);

  function update(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function onFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      // Very light validation of shape
      const required = ['title', 'address', 'price', 'thumbnail', 'type'];
      for (const k of required) if (!(k in data)) throw new Error(`Missing field: ${k}`);
      setForm({
        title: data.title,
        address: data.address,
        price: data.price,
        thumbnail: data.thumbnail || '',
        type: data.type || '',
        bathrooms: data.bathrooms ?? 1,
        bedrooms: data.bedrooms ?? 1,
        beds: data.beds ?? 1,
        amenities: data.amenities || [],
        images: data.images || [],
        metadata: data.metadata || {},
      });
    } catch (err) {
      setError(err.message || 'Invalid JSON file');
    } finally {
      e.target.value = '';
    }
  }


  async function onSave() {
    setSaving(true);
    setError('');
    try {
      if (mode === 'create') {
        await api.createListing(form);
      } else {
        await api.updateListing(id, form);
      }
      navigate('/host/listings');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ padding: 16, display: 'grid', gap: 8, maxWidth: 640, margin: '0 auto' }}>
      <h2>{mode === 'create' ? 'Create Listing' : 'Edit Listing'}</h2>
      {error && <div role="alert" style={{ color: 'red' }}>{error}</div>}
      <input placeholder="Title" value={form.title} onChange={(e) => update('title', e.target.value)} />
      <input placeholder="Thumbnail URL" value={form.thumbnail} onChange={(e) => update('thumbnail', e.target.value)} />
      <input placeholder="Type" value={form.type} onChange={(e) => update('type', e.target.value)} />
      <input type="number" placeholder="Price per night" value={form.price} onChange={(e) => update('price', Number(e.target.value))} />
      <input type="number" placeholder="Bathrooms" value={form.bathrooms} onChange={(e) => update('bathrooms', Number(e.target.value))} />
      <input type="number" placeholder="Bedrooms" value={form.bedrooms} onChange={(e) => update('bedrooms', Number(e.target.value))} />
      <input type="number" placeholder="Beds" value={form.beds} onChange={(e) => update('beds', Number(e.target.value))} />
      <input placeholder="Amenities (comma separated)" value={form.amenities.join(', ')} onChange={(e) => update('amenities', e.target.value.split(',').map((t) => t.trim()).filter(Boolean))} />
      <input placeholder="Images (comma separated URLs)" value={form.images.join(', ')} onChange={(e) => update('images', e.target.value.split(',').map((t) => t.trim()).filter(Boolean))} />

      <fieldset style={{ border: '1px solid #eee' }}>
        <legend>Address</legend>
        <input placeholder="Street" value={form.address.street} onChange={(e) => update('address', { ...form.address, street: e.target.value })} />
        <input placeholder="City" value={form.address.city} onChange={(e) => update('address', { ...form.address, city: e.target.value })} />
        <input placeholder="State" value={form.address.state} onChange={(e) => update('address', { ...form.address, state: e.target.value })} />
        <input placeholder="Postcode" value={form.address.postcode} onChange={(e) => update('address', { ...form.address, postcode: e.target.value })} />
        <input placeholder="Country" value={form.address.country} onChange={(e) => update('address', { ...form.address, country: e.target.value })} />
      </fieldset>

      <div>
        <label htmlFor="import-json">Optional: Import listing from JSON</label>
        <input id="import-json" type="file" accept="application/json" onChange={onFileUpload} />
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <button style={btn('primary')} onClick={onSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
        <button style={btn('base')} onClick={() => navigate('/host/listings')} type="button">Cancel</button>
      </div>
    </div>
  );
}
