import { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin } from 'lucide-react';
import { supabase } from './lib/supabase';
import type { Court, TimeSlot } from './lib/types';
import CourtCard from './components/CourtCard';
import TimeSlotGrid from './components/TimeSlotGrid';
import BookingModal from './components/BookingModal';

function App() {
  const [courts, setCourts] = useState<Court[]>([]);
  const [selectedCourt, setSelectedCourt] = useState<Court | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourts();
  }, []);

  useEffect(() => {
    if (selectedCourt) {
      fetchTimeSlots();
    }
  }, [selectedCourt, selectedDate]);

  const fetchCourts = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('courts')
      .select('*')
      .order('name');

    if (error) {
      console.error('Error fetching courts:', error);
    } else if (data) {
      setCourts(data);
      if (data.length > 0) {
        setSelectedCourt(data[0]);
      }
    }
    setLoading(false);
  };

  const fetchTimeSlots = async () => {
    if (!selectedCourt) return;

    const { data, error } = await supabase
      .from('time_slots')
      .select(`
        *,
        bookings (id)
      `)
      .eq('court_id', selectedCourt.id)
      .eq('date', selectedDate)
      .order('start_time');

    if (error) {
      console.error('Error fetching time slots:', error);
    } else if (data) {
      const slotsWithAvailability = data.map((slot: any) => ({
        ...slot,
        is_available: slot.is_available && slot.bookings.length === 0
      }));
      setTimeSlots(slotsWithAvailability);
    }
  };

  const handleSlotSelect = (slot: TimeSlot) => {
    if (slot.is_available) {
      setSelectedSlot(slot);
      setShowBookingModal(true);
    }
  };

  const handleBookingSuccess = () => {
    setShowBookingModal(false);
    setSelectedSlot(null);
    fetchTimeSlots();
  };

  const getNextDates = (count: number) => {
    const dates = [];
    for (let i = 0; i < count; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      dates.push(date.toISOString().split('T')[0]);
    }
    return dates;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) return 'Today';
    if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow';

    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading courts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <header className="mb-12 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl mb-4">
            <MapPin className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-2">
            Court Booking System
          </h1>
          <p className="text-slate-600 text-lg">
            Book your favorite court in just a few clicks
          </p>
        </header>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-2xl shadow-sm p-6 border border-slate-200">
              <h2 className="text-xl font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-blue-600" />
                Select Court
              </h2>
              <div className="space-y-3">
                {courts.map((court) => (
                  <CourtCard
                    key={court.id}
                    court={court}
                    isSelected={selectedCourt?.id === court.id}
                    onSelect={() => setSelectedCourt(court)}
                  />
                ))}
              </div>
            </div>

            {selectedCourt && (
              <div className="bg-white rounded-2xl shadow-sm p-6 border border-slate-200">
                <h3 className="text-xl font-semibold text-slate-900 mb-2">
                  {selectedCourt.name}
                </h3>
                <p className="text-slate-600 text-sm mb-4">
                  {selectedCourt.description}
                </p>
                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <span className="text-slate-500 text-sm">Price per hour</span>
                  <span className="text-2xl font-bold text-blue-600">
                    ${selectedCourt.price_per_hour}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm p-6 border border-slate-200">
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-slate-900 mb-4 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-blue-600" />
                  Select Date
                </h2>
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {getNextDates(7).map((date) => (
                    <button
                      key={date}
                      onClick={() => setSelectedDate(date)}
                      className={`flex-shrink-0 px-6 py-3 rounded-xl font-medium transition-all ${
                        selectedDate === date
                          ? 'bg-blue-600 text-white shadow-md scale-105'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {formatDate(date)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-xl font-semibold text-slate-900 mb-4 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-blue-600" />
                  Available Time Slots
                </h2>
                {selectedCourt ? (
                  <TimeSlotGrid
                    timeSlots={timeSlots}
                    onSlotSelect={handleSlotSelect}
                  />
                ) : (
                  <div className="text-center py-12 text-slate-500">
                    Please select a court to view available time slots
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {showBookingModal && selectedSlot && selectedCourt && (
        <BookingModal
          slot={selectedSlot}
          court={selectedCourt}
          onClose={() => {
            setShowBookingModal(false);
            setSelectedSlot(null);
          }}
          onSuccess={handleBookingSuccess}
        />
      )}
    </div>
  );
}

export default App;
