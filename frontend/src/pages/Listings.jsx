import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import SearchFilters from '../components/SearchFilters';
import { useAuth } from '../context/AuthContext';
import styles from './Listings.module.css';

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
        setError('');
        const data = await api.getListings();
        const all = data.listings || [];
        setListings(all);
        // Debug: log if no listings received
        if (all.length === 0) {
          console.log('No listings received from backend');
        }
      } catch (err) {
        setError(err.message || 'Failed to load listings');
        console.error('Error loading listings:', err);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  function matchesQuery(l) {
    const q = (filters.query || '').trim().toLowerCase();
    if (!q) return true;
    const city = l?.address?.city || l?.metadata?.city || '';
    const title = (l.title || '').toLowerCase();
    const cityLower = (city || '').toLowerCase();
    
    // Case insensitive substring matching of each word in the search field
    const queryWords = q.split(/\s+/).filter(w => w.length > 0);
    return queryWords.every(word => 
      title.includes(word) || cityLower.includes(word)
    );
  }

  const filtered = useMemo(() => {
    // Filter published listings - if published field doesn't exist, show all (backend may not return it)
    let out = listings.filter((l) => l.published !== false);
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
      // Helper function to normalize dates to YYYY-MM-DD format for comparison
      const normalizeDate = (dateInput) => {
        if (!dateInput) return null;
        const date = typeof dateInput === 'string' 
          ? new Date(dateInput + 'T00:00:00') // Add time to avoid timezone issues
          : new Date(dateInput);
        if (isNaN(date.getTime())) return null;
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      };

      const startDateStr = normalizeDate(filters.startDate);
      const endDateStr = normalizeDate(filters.endDate);
      
      if (!startDateStr || !endDateStr) {
        // Invalid dates, skip filtering
        return out;
      }

      out = out.filter((l) => {
        // If availability field doesn't exist or is empty (backend may not return it), show listing
        const ranges = l?.availability;
        if (!ranges || !Array.isArray(ranges) || ranges.length === 0) {
          return true; // Show listing if availability is missing or empty
        }
        return ranges.some((r) => {
          if (!r || !r.start || !r.end) return false;
          const rangeStartStr = normalizeDate(r.start);
          const rangeEndStr = normalizeDate(r.end);
          if (!rangeStartStr || !rangeEndStr) return false;
          // Check if the selected date range is completely within the availability range
          return rangeStartStr <= startDateStr && rangeEndStr >= endDateStr;
        });
      });
    }

    // Count how many filters are applied (excluding query and sort orders)
    const filterCount = [
      filters.minBedrooms,
      filters.maxBedrooms,
      filters.minPrice,
      filters.maxPrice,
      filters.startDate && filters.endDate,
    ].filter(Boolean).length;

    // If multiple filters are applied, only sort by alphabetical order
    if (filterCount > 1) {
      out = [...out].sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    } else {
      // Single filter mode: apply sorting based on selected sort order
      if (filters.bedroomsOrder) {
        out = [...out].sort((a, b) => {
          const na = a?.bedrooms || a?.metadata?.bedrooms || 0;
          const nb = b?.bedrooms || b?.metadata?.bedrooms || 0;
          return filters.bedroomsOrder === 'desc' ? nb - na : na - nb;
        });
      } else if (filters.priceOrder) {
        out = [...out].sort((a, b) => {
          const pa = Number(a?.price || 0);
          const pb = Number(b?.price || 0);
          return filters.priceOrder === 'desc' ? pb - pa : pa - pb;
        });
      } else if (filters.ratingOrder) {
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
        // Default: alphabetical order
        out = [...out].sort((a, b) => (a.title || '').localeCompare(b.title || ''));
      }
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

  const displayCards = filtered;
  
  // Get top-rated listings for hero showcase
  const topRatedListings = useMemo(() => {
    // Filter published listings - if published field doesn't exist, include all
    const published = listings.filter((l) => l.published !== false);
    if (published.length === 0) return [];
    
    // Calculate rating for each listing
    const withRatings = published.map((listing) => {
      const reviews = listing.reviews || [];
      const rating = reviews.length > 0
        ? reviews.reduce((acc, r) => acc + (r.rating || r.score || 0), 0) / reviews.length
        : 0;
      return { ...listing, calculatedRating: rating, reviewsCount: reviews.length };
    });
    
    // Sort by rating (highest first, but prioritize listings with reviews), then by number of reviews
    const sorted = [...withRatings].sort((a, b) => {
      // Prioritize listings with reviews over those without
      if ((a.reviewsCount > 0) !== (b.reviewsCount > 0)) {
        return (b.reviewsCount > 0) ? 1 : -1;
      }
      // If both have reviews, sort by rating
      if (a.reviewsCount > 0 && b.reviewsCount > 0) {
        if (b.calculatedRating !== a.calculatedRating) {
          return b.calculatedRating - a.calculatedRating;
        }
        return b.reviewsCount - a.reviewsCount;
      }
      // If neither has reviews, sort by posted date or keep original order
      return 0;
    });
    
    // Return top 3 highest rated listings (or first 3 if no ratings)
    return sorted.slice(0, 3);
  }, [listings]);
  
  // Calculate average rating for all published listings
  const averageRating = useMemo(() => {
    const published = listings.filter((l) => l.published);
    if (published.length === 0) return '4.9';
    
    let totalRating = 0;
    let totalReviews = 0;
    published.forEach((listing) => {
      const reviews = listing.reviews || [];
      if (reviews.length > 0) {
        const rating = reviews.reduce((acc, r) => acc + (r.rating || r.score || 0), 0) / reviews.length;
        totalRating += rating * reviews.length;
        totalReviews += reviews.length;
      }
    });
    
    if (totalReviews === 0) return '4.9';
    const avg = totalRating / totalReviews;
    return avg.toFixed(1);
  }, [listings]);
  
  // Get unique cities count
  const citiesCount = useMemo(() => {
    const published = listings.filter((l) => l.published);
    const cities = new Set();
    published.forEach((listing) => {
      const city = listing.address?.city || listing.metadata?.city;
      if (city) cities.add(city);
    });
    return Math.max(cities.size, 1);
  }, [listings]);
  
  const heroStats = [
    { label: 'Curated stays', value: `${Math.max(listings.filter((l) => l.published).length, 0)}` },
    { label: 'Average guest rating', value: `${averageRating}+` },
    { label: 'Cities covered', value: `${citiesCount}+` },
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
          {topRatedListings.length > 0 ? (
            topRatedListings.map((listing) => {
              const image = deriveImage(listing);
              const location = deriveLocation(listing);
              const rating = deriveRating(listing);
              const badges = deriveBadges(listing);
              const price = listing.price || 0;
              
              // Build URL with search date params if available
              const showcaseUrl = filters.startDate && filters.endDate
                ? `/listing/${listing.id}?startDate=${filters.startDate}&endDate=${filters.endDate}`
                : `/listing/${listing.id}`;

              return (
                <Link
                  key={listing.id}
                  to={showcaseUrl}
                  className={styles.showcaseCard}
                >
                  <div
                    className={styles.showcaseImage}
                    style={{ backgroundImage: `url(${image})` }}
                  />
                  <div className={styles.showcaseBody}>
                    <p className={styles.showcaseLocation}>{location}</p>
                    <h3>{listing.title}</h3>
                    <p className={styles.showcasePrice}>${price} / night</p>
                    {rating.value ? (
                      <p className={styles.showcaseRating}>
                        ★ {rating.value} <span>({rating.count} reviews)</span>
                      </p>
                    ) : (
                      <p className={styles.showcaseRating}>New listing</p>
                    )}
                    <div className={styles.showcaseBadges}>
                      {badges.map((badge) => (
                        <span key={badge}>{badge}</span>
                      ))}
                    </div>
                  </div>
                </Link>
              );
            })
          ) : (
            <p className={styles.noShowcase}>No featured listings available yet. Check back soon!</p>
          )}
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
              Explore {displayCards.length} available homes worldwide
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

              // Build URL with search date params if available
              const listingUrl = listing.id
                ? filters.startDate && filters.endDate
                  ? `/listing/${listing.id}?startDate=${filters.startDate}&endDate=${filters.endDate}`
                  : `/listing/${listing.id}`
                : null;

              return listing.id ? (
                <Link key={listing.id} to={listingUrl} className={styles.card}>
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

        {displayCards.length === 0 && !isLoading && (
          <p className={styles.emptyState}>
            No listings match your search criteria. Try adjusting your filters or check back later for new listings.
          </p>
        )}
      </section>
    </div>
  );
}






