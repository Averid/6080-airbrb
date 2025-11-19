import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import styles from './ListingForm.module.css';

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
      setError('');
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
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.header}>
          <p className={styles.eyebrow}>Host Dashboard</p>
          <h1 className={styles.title}>
            {mode === 'create' ? 'Create a new listing' : 'Edit your listing'}
          </h1>
          <p className={styles.subtitle}>
            {mode === 'create'
              ? 'Share your space with travelers from around the world. Fill in the details below to get started.'
              : 'Update your listing information to keep it current and attractive to guests.'}
          </p>
        </div>

        <form
          className={styles.form}
          onSubmit={(e) => {
            e.preventDefault();
            onSave();
          }}
        >
          {error && (
            <div role="alert" className={styles.error}>
              {error}
            </div>
          )}

          {/* Basic Information */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Basic Information</h2>
            <p className={styles.sectionDescription}>
              Start with the essentials. Give your listing a memorable title and set the right price.
            </p>
            <div className={styles.fieldGrid}>
              <div className={`${styles.field} ${styles.fieldFull}`}>
                <label className={styles.label}>
                  Listing Title <span className={styles.labelOptional}>(required)</span>
                </label>
                <input
                  className={styles.input}
                  placeholder="e.g., Cozy Downtown Apartment with City Views"
                  value={form.title}
                  onChange={(e) => update('title', e.target.value)}
                  required
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label}>
                  Property Type <span className={styles.labelOptional}>(required)</span>
                </label>
                <select
                  className={styles.select}
                  value={form.type}
                  onChange={(e) => update('type', e.target.value)}
                  required
                >
                  <option value="">Select type</option>
                  <option value="Apartment">Apartment</option>
                  <option value="House">House</option>
                  <option value="Condo">Condo</option>
                  <option value="Villa">Villa</option>
                  <option value="Cabin">Cabin</option>
                  <option value="Studio">Studio</option>
                  <option value="Loft">Loft</option>
                  <option value="Townhouse">Townhouse</option>
                </select>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>
                  Price per Night <span className={styles.labelOptional}>(required)</span>
                </label>
                <input
                  className={styles.input}
                  type="number"
                  placeholder="0"
                  min="0"
                  step="1"
                  value={form.price || ''}
                  onChange={(e) => update('price', Number(e.target.value) || 0)}
                  required
                />
              </div>
            </div>
          </section>

