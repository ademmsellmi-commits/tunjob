-- À coller dans Supabase > SQL Editor > Run

create table if not exists public.travaux (
  id bigint generated always as identity primary key,
  sujet text not null check (char_length(sujet) between 1 and 255),
  nom_boss text not null check (char_length(nom_boss) between 1 and 100),
  telephone text not null check (char_length(telephone) between 1 and 20),
  date_debut date not null,
  date_fin date not null,
  created_at timestamptz default now()
);

create table if not exists public.utilisateurs (
  id bigint generated always as identity primary key,
  nom text not null check (char_length(nom) between 1 and 50),
  prenom text not null check (char_length(prenom) between 1 and 50),
  telephone text not null check (char_length(telephone) between 1 and 20),
  date_naissance date not null,
  experience text check (char_length(experience) <= 2000),
  disponible text not null default 'Oui' check (disponible in ('Oui','Non')),
  created_at timestamptz default now()
);

alter table public.travaux enable row level security;
alter table public.utilisateurs enable row level security;

-- Tout le monde peut voir et ajouter (pas modifier ni supprimer)
grant select, insert on public.travaux to anon;
grant select, insert on public.utilisateurs to anon;

create policy "voir les offres" on public.travaux for select to anon using (true);
create policy "ajouter une offre" on public.travaux for insert to anon with check (true);

create policy "voir les travailleurs disponibles" on public.utilisateurs for select to anon using (disponible = 'Oui');
create policy "ajouter un travailleur" on public.utilisateurs for insert to anon with check (true);
