import { Link } from 'react-router-dom';
import RatingStars from './RatingStars';

export default function ListingCard({ listing }) {
  const { id, title, thumbnail, price, reviews = [] } = listing;
  const rating = reviews.length
    ? reviews.reduce((acc, r) => acc + (r.rating || r.score || 0), 0) / reviews.length
    : 0;

  return (
    <div style={{ border: '1px solid #eee', borderRadius: 8, padding: 12 }}>
      <Link to={`/listing/${id}`}>
        <img src={thumbnail} alt={`${title} thumbnail`} style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 6 }} />
        <h3 style={{ margin: '8px 0' }}>{title}</h3>
      </Link>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>${price}/night</span>
        <div>
          <RatingStars value={rating} />
          <span style={{ marginLeft: 6 }}>({reviews.length})</span>
        </div>
      </div>
    </div>
  );
}






