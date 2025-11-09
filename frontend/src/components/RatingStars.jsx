export default function RatingStars({ value = 0 }) {
  const rounded = Math.round(value);
  return (
    <span aria-label={`Rating ${value} out of 5`}>
      {'★★★★★☆☆☆☆☆'.slice(5 - Math.min(5, rounded), 10 - Math.min(5, rounded))}
    </span>
  );
}






