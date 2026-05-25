import { Building2, MapPin } from 'lucide-react';
import type { Facility } from '../../types';

interface FacilityCardProps {
  facility: Facility;
  courtCount?: number;
  onClick?: () => void;
}

export default function FacilityCard({ facility, courtCount, onClick }: FacilityCardProps) {
  return (
    <div
      onClick={onClick}
      className="group rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer"
    >
      <div className="h-40 bg-gradient-to-br from-indigo-400 to-indigo-600 relative overflow-hidden">
        {facility.imageUrl ? (
          <img
            src={facility.imageUrl}
            alt={facility.name}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Building2 size={48} className="text-white/50" />
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="text-base font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">
          {facility.name}
        </h3>
        <div className="flex items-center gap-1 mt-1 text-sm text-gray-500">
          <MapPin size={14} />
          {facility.city}, {facility.address}
        </div>
        {facility.description && (
          <p className="mt-2 text-sm text-gray-500 line-clamp-2">{facility.description}</p>
        )}
        {courtCount !== undefined && (
          <div className="mt-3 text-xs font-medium text-indigo-600">
            {courtCount} {courtCount === 1 ? 'корт' : courtCount < 5 ? 'корта' : 'кортов'}
          </div>
        )}
      </div>
    </div>
  );
}
