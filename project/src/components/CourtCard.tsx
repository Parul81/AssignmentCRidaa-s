import type { Court } from '../lib/types';

interface CourtCardProps {
  court: Court;
  isSelected: boolean;
  onSelect: () => void;
}

export default function CourtCard({ court, isSelected, onSelect }: CourtCardProps) {
  return (
    <button
      onClick={onSelect}
      className={`w-full text-left p-4 rounded-xl transition-all ${
        isSelected
          ? 'bg-blue-50 border-2 border-blue-600 shadow-sm'
          : 'bg-slate-50 border-2 border-transparent hover:border-slate-300'
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="font-semibold text-slate-900 mb-1">{court.name}</h3>
          <p className="text-sm text-slate-500">{court.type}</p>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold text-blue-600">${court.price_per_hour}</p>
          <p className="text-xs text-slate-500">per hour</p>
        </div>
      </div>
    </button>
  );
}
