import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Types based on the database schema
export interface User {
  id: string;
  sender_name: string;
  sender_email: string;
  lover_name: string;
  lover_email: string;
  photo_url: string | null;
  scheduled_for: string | null;
  is_sent: boolean;
  key_blob: string | null;
  created_at: string;
}

export interface Appreciation {
  id: string;
  user_id: string;
  content: string;
  rating: number;
  category: string | null;
}
