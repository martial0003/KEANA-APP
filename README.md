# Keana Beauté — Guide de déploiement

Ce guide te permet de mettre l'application en ligne **sans aucune compétence serveur**.
Tu auras besoin de **~30 minutes** et d'un ordinateur.

---

## Étape 1 — Créer le projet Supabase (base de données)

1. Va sur [supabase.com](https://supabase.com) → **Start for free**
2. Crée un compte (Google ou email)
3. Clique **New project** → donne un nom (ex: `keana-beauty`) → choisis un mot de passe fort → région **West EU** ou **US East** → **Create project**
4. Une fois le projet créé, va dans **SQL Editor** → **New query**
5. Copie-colle tout le contenu du fichier `supabase/schema.sql` → clique **Run**
6. Va dans **Authentication** → **Users** → **Add user** → entre l'email et le mot de passe de la gérante (ce sont les identifiants du dashboard admin)
7. Va dans **Settings** → **API** → copie :
   - `Project URL` → c'est `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` → c'est `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` → c'est `SUPABASE_SERVICE_ROLE_KEY` (⚠️ ne partage jamais cette clé)

---

## Étape 2 — Déployer sur Vercel

1. Va sur [vercel.com](https://vercel.com) → **Sign up with GitHub**
2. Crée un dépôt GitHub avec tous les fichiers de ce projet
3. Sur Vercel : **New Project** → importe le dépôt GitHub
4. Dans **Environment Variables**, ajoute les variables du fichier `.env.local.example` avec tes vraies valeurs
5. Clique **Deploy** → dans 2 minutes l'app est en ligne sur une URL `keana-beauty.vercel.app`
6. Pour un vrai domaine (ex: `keanabeaute.ci`) → **Settings** → **Domains** → ajoute ton domaine

---

## Étape 3 — WhatsApp Business API (pour les notifications)

1. Va sur [developers.facebook.com](https://developers.facebook.com)
2. Crée une application → type **Business**
3. Ajoute le produit **WhatsApp**
4. Dans **WhatsApp** → **Getting Started** → copie le **Phone Number ID** et le **Access Token**
5. Ajoute ces valeurs dans Vercel (Environment Variables) :
   - `WHATSAPP_API_TOKEN`
   - `WHATSAPP_PHONE_NUMBER_ID`
6. Redéploie sur Vercel pour que les nouvelles variables soient prises en compte

> ⚠️ En mode test Meta, tu peux envoyer des messages uniquement aux numéros vérifiés.
> Pour envoyer à toutes les clientes, il faut faire approuver l'app par Meta (compte Business vérifié).

---

## Utilisation au quotidien (pour la gérante)

| Action | Comment |
|--------|---------|
| Se connecter au dashboard | Aller sur `ton-site.com/admin` |
| Publier une promo | Dashboard → onglet **Promotions** → remplir le formulaire |
| Notifier les clientes par WhatsApp | Cliquer **📲 Notifier clientes** sur la promo |
| Voir les clientes inscrites | Dashboard → onglet **Clientes inscrites** |
| S'inscrire pour recevoir les promos | Page `ton-site.com/espace-client` |

---

## Structure du projet

```
keana-app/
├── app/
│   ├── page.tsx              → Page d'accueil (vitrine)
│   ├── espace-client/        → Inscription clients WhatsApp
│   ├── admin/                → Connexion admin
│   ├── admin/dashboard/      → Dashboard gestion promos
│   └── api/notify-whatsapp/  → Envoi notifications WhatsApp
├── components/               → Composants réutilisables
├── lib/supabase.ts           → Client base de données
├── supabase/schema.sql       → Schéma à coller dans Supabase
└── .env.local.example        → Modèle des variables d'environnement
```
