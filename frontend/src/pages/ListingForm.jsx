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


          {/* Property Details */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Property Details</h2>
            <p className={styles.sectionDescription}>
              Help guests understand the space. Accurate details lead to better bookings.
            </p>
            <div className={styles.fieldGrid}>
              <div className={styles.field}>
                <label className={styles.label}>Bedrooms</label>
                <input
                  className={styles.input}
                  type="number"
                  placeholder="1"
                  min="1"
                  value={form.bedrooms}
                  onChange={(e) => update('bedrooms', Number(e.target.value) || 1)}
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Beds</label>
                <input
                  className={styles.input}
                  type="number"
                  placeholder="1"
                  min="1"
                  value={form.beds}
                  onChange={(e) => update('beds', Number(e.target.value) || 1)}
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Bathrooms</label>
                <input
                  className={styles.input}
                  type="number"
                  placeholder="1"
                  min="1"
                  step="0.5"
                  value={form.bathrooms}
                  onChange={(e) => update('bathrooms', Number(e.target.value) || 1)}
                />
              </div>
            </div>
          </section>

          {/* Address */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Location</h2>
            <p className={styles.sectionDescription}>
              Where is your property located? This helps guests find and plan their stay.
            </p>
            <fieldset className={styles.fieldset}>
              <legend className={styles.fieldsetLegend}>Address Details</legend>
              <div className={styles.addressGrid}>
                <div className={styles.field}>
                  <label className={styles.label}>Street Address</label>
                  <input
                    className={styles.input}
                    placeholder="123 Main Street"
                    value={form.address.street}
                    onChange={(e) => update('address', { ...form.address, street: e.target.value })}
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>City</label>
                  <input
                    className={styles.input}
                    placeholder="New York"
                    value={form.address.city}
                    onChange={(e) => update('address', { ...form.address, city: e.target.value })}
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>State/Province</label>
                  <input
                    className={styles.input}
                    placeholder="NY"
                    value={form.address.state}
                    onChange={(e) => update('address', { ...form.address, state: e.target.value })}
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Postal Code</label>
                  <input
                    className={styles.input}
                    placeholder="10001"
                    value={form.address.postcode}
                    onChange={(e) => update('address', { ...form.address, postcode: e.target.value })}
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Country</label>
                  <input
                    className={styles.input}
                    placeholder="United States"
                    value={form.address.country}
                    onChange={(e) => update('address', { ...form.address, country: e.target.value })}
                  />
                </div>
              </div>
            </fieldset>
          </section>

          {/* Images & Amenities */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Visuals & Features</h2>
            <p className={styles.sectionDescription}>
              Showcase your space with images and highlight what makes it special.
            </p>
            <div className={styles.fieldGrid}>
              <div className={`${styles.field} ${styles.fieldFull}`}>
                <label className={styles.label}>
                  Thumbnail Image URL <span className={styles.labelOptional}>(required)</span>
                </label>
                <input
                  className={styles.input}
                  type="url"
                  placeholder="https://example.com/image.jpg"
                  value={form.thumbnail}
                  onChange={(e) => update('thumbnail', e.target.value)}
                  required
                />
                {form.thumbnail && (
                  <div className={styles.preview}>
                    <p className={styles.previewTitle}>Preview:</p>
                    <img
                      src={form.thumbnail}
                      alt="Thumbnail preview"
                      className={styles.previewImage}
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  </div>
                )}
              </div>

              <div className={`${styles.field} ${styles.fieldFull}`}>
                <label className={styles.label}>
                  Additional Image URLs <span className={styles.labelOptional}>(optional)</span>
                </label>
                <textarea
                  className={styles.textarea}
                  placeholder="Enter image URLs separated by commas&#10;https://example.com/image1.jpg, https://example.com/image2.jpg"
                  value={form.images.join(', ')}
                  onChange={(e) =>
                    update(
                      'images',
                      e.target.value.split(',').map((t) => t.trim()).filter(Boolean)
                    )
                  }
                />
              </div>

              <div className={`${styles.field} ${styles.fieldFull}`}>
                <label className={styles.label}>
                  Amenities <span className={styles.labelOptional}>(optional)</span>
                </label>
                <input
                  className={styles.input}
                  placeholder="WiFi, Kitchen, Parking, Pool, etc. (comma separated)"
                  value={form.amenities.join(', ')}
                  onChange={(e) =>
                    update(
                      'amenities',
                      e.target.value.split(',').map((t) => t.trim()).filter(Boolean)
                    )
                  }
                />
              </div>
            </div>
          </section>

          {/* Import Section */}
          <section className={styles.section}>
            <div className={styles.importSection}>
              <label htmlFor="import-json" className={styles.importLabel}>
                Quick Import from JSON
              </label>
              <p className={styles.sectionDescription}>
                Have a listing JSON file? Upload it to quickly populate all fields.
              </p>
              <input
                id="import-json"
                type="file"
                accept="application/json"
                onChange={onFileUpload}
                className={styles.fileInput}
              />
              <label htmlFor="import-json" className={styles.fileInputLabel}>
                Choose JSON File
              </label>
            </div>
          </section>

          {/* Actions */}
          <div className={styles.actions}>
            <button
              type="submit"
              className={`${styles.button} ${styles.buttonPrimary}`}
              disabled={saving}
            >
              {saving ? 'Saving...' : mode === 'create' ? 'Create Listing' : 'Save Changes'}
            </button>
            <button
              type="button"
              className={`${styles.button} ${styles.buttonSecondary}`}
              onClick={() => navigate('/host/listings')}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
