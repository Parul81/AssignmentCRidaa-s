export interface Database {
  public: {
    Tables: {
      courts: {
        Row: {
          id: string;
          name: string;
          type: string;
          description: string;
          price_per_hour: number;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['courts']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['courts']['Insert']>;
      };
      time_slots: {
        Row: {
          id: string;
          court_id: string;
          date: string;
          start_time: string;
          end_time: string;
          is_available: boolean;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['time_slots']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['time_slots']['Insert']>;
      };
      bookings: {
        Row: {
          id: string;
          time_slot_id: string;
          customer_name: string;
          customer_email: string;
          customer_phone: string;
          booking_status: string;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['bookings']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['bookings']['Insert']>;
      };
    };
  };
}

export type Court = Database['public']['Tables']['courts']['Row'];
export type TimeSlot = Database['public']['Tables']['time_slots']['Row'];
export type Booking = Database['public']['Tables']['bookings']['Row'];
