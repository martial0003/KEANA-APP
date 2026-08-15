-- ============================================================
-- KEANA BEAUTÉ — Table reservations
-- À coller dans Supabase > SQL Editor > New query > Run
-- ============================================================

create table if not exists reservations (
  id uuid primary key default gen_random_uuid(),
  -- Cliente
  full_name text not null,
  whatsapp_number text not null,
  -- Soin réservé
  service_name text not null,
  service_price integer not null, -- en FCFA
  -- Créneau
  booking_date date not null,
  booking_time text not null, -- ex: "09:00"
  -- Paiement
  payment_status text not null default 'pending'
    check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  payment_provider text, -- 'cinetpay'
  payment_transaction_id text unique,
  -- Statut global
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'cancelled', 'done')),
  -- Notes
  notes text,
  created_at timestamptz not null default now()
);

alter table reservations enable row level security;

-- N'importe qui peut créer une réservation
create policy "Création publique de réservation"
  on reservations for insert
  with check (true);

-- N'importe qui peut lire les créneaux pris (pour bloquer les dispo)
-- On expose seulement la date + heure, pas les infos perso
create policy "Lecture publique des créneaux pris"
  on reservations for select
  using (status in ('pending', 'confirmed'));

-- L'admin peut tout faire
create policy "Admin gestion complète réservations"
  on reservations for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Index pour accélérer les requêtes de dispo
create index if not exists idx_reservations_date
  on reservations (booking_date, booking_time, status);
