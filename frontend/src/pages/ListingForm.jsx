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

