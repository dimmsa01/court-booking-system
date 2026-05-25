import { Star } from 'lucide-react';

interface RatingBadgeProps {
  rating: number;
  maxRating?: number;
}

export default function RatingBadge({ rating, maxRating = 5 }: RatingBadgeProps) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: maxRating }, (_, i) => (
        <Star
          key={i}
          size={14}
          className={i < Math.round(rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
        />
      ))}
      <span className="ml-1 text-sm font-medium text-gray-600">{rating.toFixed(1)}</span>
    </div>
  );
}
