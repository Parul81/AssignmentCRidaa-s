import type { TimeSlot } from '../lib/types';

interface TimeSlotGridProps {
  timeSlots: TimeSlot[];
  onSlotSelect: (slot: TimeSlot) => void;
}

export default function TimeSlotGrid({ timeSlots, onSlotSelect }: TimeSlotGridProps) {
  const formatTime = (timeString: string) => {
    const [hours] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:00 ${ampm}`;
  };

  if (timeSlots.length === 0) {
    return (
      <div className="text-center py-12 bg-slate-50 rounded-xl">
        <p className="text-slate-500">No time slots available for this date</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
      {timeSlots.map((slot) => (
        <button
          key={slot.id}
          onClick={() => onSlotSelect(slot)}
          disabled={!slot.is_available}
          className={`p-4 rounded-xl font-medium transition-all ${
            slot.is_available
              ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 text-green-700 hover:border-green-400 hover:shadow-md hover:scale-105'
              : 'bg-slate-100 border-2 border-slate-200 text-slate-400 cursor-not-allowed'
          }`}
        >
          <div className="text-center">
            <div className="text-sm font-semibold mb-1">
              {formatTime(slot.start_time)}
            </div>
            <div className="text-xs">
              {slot.is_available ? 'Available' : 'Booked'}
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}
