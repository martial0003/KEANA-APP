-- ============================================================
-- KEANA BEAUTÉ — Schéma Supabase
-- À coller dans Supabase > SQL Editor > New query > Run
-- ============================================================

-- Extension nécessaire pour générer des UUID
create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------
-- Table : promotions
-- Une ligne = une promo ou une nouveauté affichée sur le site
-- ----------------------------------------------------------------
create table if not exists promotions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  type text not null default 'promo' check (type in ('promo', 'nouveau')),
  cta_label text not null default 'J''en profite',
  cta_link text not null default '/#contact',
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  is_active boolean not null default true,
  notified_at timestamptz, -- renseigné quand la notif WhatsApp a été envoyée
  created_at timestamptz not null default now()
);

alter table promotions enable row level security;

-- Tout le monde peut lire les promos actives et dans leur période de validité
create policy "Lecture publique des promos actives"
  on promotions for select
  using (
    is_active = true
    and starts_at <= now()
    and (ends_at is null or ends_at >= now())
  );

-- Seul un utilisateur connecté (l'admin) peut créer / modifier / supprimer
create policy "Admin peut tout faire sur les promos"
  on promotions for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ----------------------------------------------------------------
-- Table : clients
-- Les clientes qui s'inscrivent pour recevoir les promos par WhatsApp
-- ----------------------------------------------------------------
create table if not exists clients (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  whatsapp_number text not null unique,
  created_at timestamptz not null default now()
);

alter table clients enable row level security;

-- Une visiteuse peut s'inscrire (insert) mais ne peut rien lire
create policy "Inscription publique"
  on clients for insert
  with check (true);

-- Seul l'admin peut consulter la liste des clientes inscrites
create policy "Admin peut lire les clientes"
  on clients for select
  using (auth.role() = 'authenticated');
