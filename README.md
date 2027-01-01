# Blend — build foundation

A mobile-first PWA foundation for Blend, an adults-only, consent-first social dating platform launching in Kenya.

## Included
- Responsive dark-burgundy/pink application shell.
- Offline pass-and-play games (Spark Cards, Would You Rather, Never Have I Ever, consent Truth or Dare, Hot & Cold Tic-Tac-Toe, Boundaries Bingo).
- Product specification covering memberships, M-Pesa, gifts, media consent, vault, streaks, Vibe Check, Daily Spark and rewards.
- Initial Supabase migration for profiles, likes/matches, chat, blocks/reports, plans, gifts, reward ledger, media consent, games and RLS policies.
- PWA manifest and service worker.

## Run locally
Serve this folder with any static server. `index.html` opens the marketing page; `app.html` opens the interactive app shell.

## Supabase setup
1. Create a new Supabase project or use a staging project.
2. Review `supabase/migrations/0001_blend_core.sql` with a database engineer before applying.
3. Configure Auth email/phone providers, SMTP, rate limits, redirect URLs and MFA.
4. Configure private storage buckets and moderation/age-assurance providers separately.
5. Never place a service-role key, M-Pesa secret, webhook secret or media provider secret in browser code.

## Important status
This is a build foundation/prototype, not a production-ready dating service. Authentication, provider-backed age verification, moderation, payment callbacks, call infrastructure, production media storage and load testing require live credentials and independent testing. The existing Vercel production deployment has not been replaced.

## Scale target
100,000 registered users is a target to validate, not a guarantee. Before launch: load-test database queries, connection pooling, RLS, Realtime subscriptions, storage, Edge Functions and payment webhooks; establish backups, alerting and incident response.
