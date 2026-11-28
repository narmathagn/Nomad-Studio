# Nomad Studio

Website and admin dashboard for **Nomad Studio**, a wedding and event photography studio.

Visitors browse published wedding stories, view each gallery and send a booking enquiry.
Studio admins sign in to manage galleries, photographs, hero slides, services and enquiries.

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router, Server Components, Server Actions)
- React 19 and TypeScript
- Tailwind CSS 4
- [Supabase](https://supabase.com): Auth, PostgreSQL (with Row Level Security) and Storage

## Features

**Public website**
- Full-screen homepage hero with a gallery carousel that syncs the background photo with the active story
- Weddings page with category filters
- Gallery pages with a photo mosaic and a full-screen viewer (keyboard and swipe)
- Services page
- Booking enquiry form
- Dark, gold-accented design that works on desktop, tablet and mobile

**Admin dashboard** (`/admin`)
- Overview of content and recent enquiries
- Galleries: create, edit, publish or unpublish, upload a cover and multiple photos, delete
- Hero slides and services: add, edit, show or hide, reorder, delete
- Bookings: search, filter by status, update status, delete

## Getting started

### 1. Requirements

- Node.js 20 or later
- A Supabase project

### 2. Install

```bash
git clone https://github.com/narmathagn/Nomad-Studio.git
cd Nomad-Studio
npm install
```

### 3. Environment variables

Create a file called `.env.local` in the project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
```

Both values are in your Supabase dashboard under **Project Settings → API**.
Never commit `.env.local` (it is already in `.gitignore`) and never use the service-role key in this app.

### 4. Run locally

```bash
npm run dev
```

Open http://localhost:3000. The admin area is at http://localhost:3000/admin.

## Supabase setup

The app expects these tables:

| Table | Purpose |
| --- | --- |
| `profiles` | User profiles; `role = 'admin'` grants dashboard access |
| `galleries` | Wedding stories (`status` is `draft` or `published`, `cover_image_path`) |
| `gallery_images` | Photographs belonging to a gallery (`storage_path`, `display_order`) |
| `hero_slides` | Homepage hero slides (`image_path`, `is_active`, `display_order`) |
| `services` | Photography services (`image_path`, `is_active`, `display_order`) |
| `bookings` | Booking enquiries from the website |

Storage buckets (both public for viewing; only admins can upload or delete):

- `wedding-covers`: gallery covers, hero images and service images
- `wedding-photos`: gallery photographs

Row Level Security lets visitors read published galleries, their images, active hero slides and active services, and insert bookings. Everything else requires an admin, checked with the `public.is_admin()` helper.

To make a user an admin, set their `profiles.role` to `admin` in Supabase.

## Project structure

```
src/
  app/
    (home)/            Homepage hero and its navigation
    (site)/            Public pages: galleries, services, booking
    admin/
      login/           Admin sign-in
      (protected)/     Dashboard pages and Server Actions (protected by requireAdmin)
  components/
    home/              Logo, navigation, hero carousel
    site/              Public page components
    admin/             Dashboard components
  lib/
    supabase/          Server and browser clients, requireAdmin helper
    data/public.ts     Read-only queries for the public site
    storage.ts         Public Storage URL helpers
  proxy.ts             Refreshes the Supabase session on each request
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Run the production build |
| `npm run lint` | Run ESLint |

## Deployment

The app deploys to any Next.js host, for example [Vercel](https://vercel.com).
Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` as environment variables in the host's settings, then deploy the `main` branch.
