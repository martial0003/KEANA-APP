import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Promotion = {
  id: string;
  title: string;
  description: string;
  type: "promo" | "nouveau";
  cta_label: string;
  cta_link: string;
  starts_at: string;
  ends_at: string | null;
  is_active: boolean;
  notified_at: string | null;
  created_at: string;
};

export type Reservation = {
  id: string;
  full_name: string;
  whatsapp_number: string;
  email: string | null;
  service_name: string;
  service_price: number;
  booking_date: string;
  booking_time: string;
  status: "pending" | "confirmed" | "cancelled" | "done";
  notes: string | null;
  created_at: string;
};

export type Client = {
  id: string;
  full_name: string;
  whatsapp_number: string;
  email: string | null;
  created_at: string;
};

export type Review = {
  id: string;
  full_name: string;
  service_name: string | null;
  rating: number;
  comment: string;
  is_approved: boolean;
  created_at: string;
};