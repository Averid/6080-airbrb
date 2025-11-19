import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import SearchFilters from '../components/SearchFilters';
import { useAuth } from '../context/AuthContext';
import styles from './Listings.module.css';

const curatedShowcase = [
  {
    slug: 'amalfi-serenity',
    title: 'Casa Luminosa',
    location: 'Amalfi Coast · Italy',
    price: 720,
    rating: 4.98,
    reviewsCount: 128,
    image: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1200&q=80',
    badges: ['Infinity pool', 'Private chef', 'Sunset terrace'],
  },
  {
    slug: 'kyoto-teahouse',
    title: 'Sora-ya Pavilion',
    location: 'Higashiyama · Kyoto',
    price: 420,
    rating: 4.92,
    reviewsCount: 203,
    image: 'https://images.unsplash.com/photo-1501117716987-c8e1ecb210cc?auto=format&fit=crop&w=1200&q=80',
    badges: ['Onsen tub', 'Tea ceremony', 'Garden view'],
  },
  {
    slug: 'desert-atrium',
    title: 'Aurora Dune Villa',
    location: 'Joshua Tree · US',
    price: 560,
    rating: 4.97,
    reviewsCount: 187,
    image: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=80',
    badges: ['Stargazing deck', 'Plunge pool', 'Desert sauna'],
  },
  {
    slug: 'bali-haven',
    title: 'Tirta Canopy Estate',
    location: 'Ubud · Bali',
    price: 380,
    rating: 4.95,
    reviewsCount: 254,
    image: 'https://images.unsplash.com/photo-1505691723518-36a5ac3be353?auto=format&fit=crop&w=1200&q=80',
    badges: ['Floating breakfast', 'Jungle views', 'Yoga shala'],
  },
];

export default function Listings() {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [filters, setFilters] = useState({});
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        setIsLoading(true);
        const data = await api.getListings();
        const all = data.listings || [];
        setListings(all);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  function matchesQuery(l) {
    const q = (filters.query || '').trim().toLowerCase();
    if (!q) return true;
    const city = l?.address?.city || l?.metadata?.city || '';
    return (l.title || '').toLowerCase().includes(q) || (city || '').toLowerCase().includes(q);
  }

  const filtered = useMemo(() => {
    let out = listings.filter((l) => l.published);
    out = out.filter(matchesQuery);

    if (filters.minBedrooms || filters.maxBedrooms) {
      out = out.filter((l) => {
        const n = l?.bedrooms || l?.metadata?.bedrooms || 0;
        if (filters.minBedrooms && n < Number(filters.minBedrooms)) return false;
        if (filters.maxBedrooms && n > Number(filters.maxBedrooms)) return false;
        return true;
      });
    }

    if (filters.minPrice || filters.maxPrice) {
      out = out.filter((l) => {
        const p = Number(l?.price || 0);
        if (filters.minPrice && p < Number(filters.minPrice)) return false;
        if (filters.maxPrice && p > Number(filters.maxPrice)) return false;
        return true;
      });
    }

    if (filters.startDate && filters.endDate) {
      const start = new Date(filters.startDate);
      const end = new Date(filters.endDate);
      out = out.filter((l) => {
        const ranges = l?.availability || [];
        return ranges.some((r) => new Date(r.start) <= start && new Date(r.end) >= end);
      });
    }

    if (filters.ratingOrder) {
      out = [...out].sort((a, b) => {
        const ra =
          (a.reviews || []).reduce((acc, r) => acc + (r.rating || r.score || 0), 0) /
          ((a.reviews || []).length || 1);
        const rb =
          (b.reviews || []).reduce((acc, r) => acc + (r.rating || r.score || 0), 0) /
          ((b.reviews || []).length || 1);
        return filters.ratingOrder === 'desc' ? rb - ra : ra - rb;
      });
    } else {
      out = [...out].sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    }

    if (user) {
      const fav = out.filter(
        (l) => l.myBookingStatus === 'accepted' || l.myBookingStatus === 'pending',
      );
      const rest = out.filter(
        (l) => !(l.myBookingStatus === 'accepted' || l.myBookingStatus === 'pending'),
      );
      out = [...fav, ...rest];
    }

    return out;
  }, [listings, filters, user]);

  const hasRealResults = filtered.length > 0;
  const displayCards = hasRealResults ? filtered : curatedShowcase;
  const heroStats = [
    { label: 'Curated stays', value: `${Math.max(listings.length, 24)}` },
    { label: 'Average guest rating', value: hasRealResults ? '4.8+' : '4.9' },
    { label: 'Cities covered', value: `${Math.max(listings.length / 2, 8).toFixed(0)}+` },
  ];

  function deriveImage(listing) {
    return (
      listing.thumbnail ||
      listing.images?.[0] ||
      listing.image ||
      'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80'
    );
  }

  function deriveLocation(listing) {
    return (
      listing.addressString ||
      [listing.address?.city, listing.address?.country].filter(Boolean).join(', ') ||
      listing.metadata?.city ||
      listing.location ||
      'Discover new places'
    );
  }

  function deriveRating(listing) {
    if (listing.rating) return { value: listing.rating, count: listing.reviewsCount || 0 };
    const reviews = listing.reviews || [];
    if (!reviews.length) return { value: null, count: 0 };
    const total = reviews.reduce((acc, r) => acc + (r.rating || r.score || 0), 0);
    return { value: Number((total / reviews.length).toFixed(2)), count: reviews.length };
  }

  function deriveBadges(listing) {
    if (listing.badges) return listing.badges;
    if (Array.isArray(listing.amenities) && listing.amenities.length) {
      return listing.amenities.slice(0, 3);
    }
    return ['Flexible cancellation', 'Verified host', 'Instant booking'];
  }

  const handleRefresh = () => {
    setFilters({ ...filters });
  };

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <p className={styles.heroBadge}>Airbrb Collections</p>
          <h1>Stay anywhere, feel at home</h1>
          <p>
            Browse design-forward homes verified by the Airbrb community. Hand-picked retreats span
            iconic cities, remote escapes, and everything in between.
          </p>
          <div className={styles.heroStats}>
            {heroStats.map((stat) => (
              <div key={stat.label}>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className={styles.heroShowcase}>
          {curatedShowcase.slice(0, 3).map((stay) => (
            <article key={stay.slug} className={styles.showcaseCard}>
              <div
                className={styles.showcaseImage}
                style={{ backgroundImage: `url(${stay.image})` }}
              />
              <div className={styles.showcaseBody}>
                <p className={styles.showcaseLocation}>{stay.location}</p>
                <h3>{stay.title}</h3>
                <p className={styles.showcasePrice}>${stay.price} / night</p>
                <p className={styles.showcaseRating}>
                  ★ {stay.rating} <span>({stay.reviewsCount} reviews)</span>
                </p>
                <div className={styles.showcaseBadges}>
                  {stay.badges.map((badge) => (
                    <span key={badge}>{badge}</span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.filtersSection}>
        <div className={styles.filtersIntro}>
          <p>Trip planner</p>
          <h2>Fine-tune your search</h2>
          <span>Adjust filters to see live availability and pricing.</span>
        </div>
        <SearchFilters value={filters} onChange={setFilters} onSearch={handleRefresh} />
      </section>

      <section className={styles.gridSection}>
        <div className={styles.gridHeader}>
          <div>
            <p className={styles.gridEyebrow}>All stays</p>
            <h2>
              Explore {displayCards.length} {hasRealResults ? 'available' : 'sample'} homes worldwide
            </h2>
          </div>
          <button type="button" className={styles.refreshButton} onClick={handleRefresh}>
            Refresh results
          </button>
        </div>

        {error && (
          <div role="alert" className={styles.errorBanner}>
            {error}
          </div>
        )}

{isLoading ? (
          <div className={styles.loadingState}>Loading the latest stays…</div>
        ) : (
          <div className={styles.cardsGrid}>
            {displayCards.map((listing) => {
              const image = deriveImage(listing);
              const location = deriveLocation(listing);
              const rating = deriveRating(listing);
              const badges = deriveBadges(listing);
              const price = listing.price || listing.pricePerNight || listing.priceFrom || 0;
              const isMock = !listing.id;

              const cardContent = (
                <>
                  <div className={styles.cardMedia} style={{ backgroundImage: `url(${image})` }}>
                    {listing.myBookingStatus && (
                      <span className={styles.cardStatus}>{listing.myBookingStatus}</span>
                    )}
                  </div>
                  <div className={styles.cardBody}>
                    <p className={styles.cardLocation}>{location}</p>
                    <h3>{listing.title || listing.name || 'Untitled listing'}</h3>
                    <div className={styles.cardMeta}>
                      <span>${price}/night</span>
                      {rating.value ? (
                        <span>
                          ★ {rating.value} <small>({rating.count})</small>
                        </span>
                      ) : (
                        <span>New</span>
                      )}
                    </div>
                    <div className={styles.cardBadges}>
                      {badges.map((badge) => (
                        <span key={`${listing.id || listing.slug}-${badge}`}>{badge}</span>
                      ))}
                    </div>
                  </div>
                </>
              );

              return listing.id ? (
                <Link key={listing.id} to={`/listing/${listing.id}`} className={styles.card}>
                  {cardContent}
                </Link>
              ) : (
                <article key={listing.slug || listing.title} className={`${styles.card} ${styles.mockCard}`}>
                  {cardContent}
                </article>
              );
            })}
          </div>
        )}

        {!hasRealResults && !isLoading && (
          <p className={styles.mockNotice}>
            Showing curated Airbrb Collection data to illustrate the new marketplace experience.
          </p>
        )}
      </section>
    </div>
  );
}






