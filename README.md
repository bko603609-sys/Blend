# Blend

Blend is an 18+, consent-first connection PWA for Kenya (static pages + Supabase + M-Pesa).

## Source of truth

**The live production deployment on Vercel (project `blend-ke`, https://blend-ke.vercel.app) is the source of truth.**
This repository mirrors it. The files in this branch are a byte-for-byte copy of production deployment
`dpl_EofPLqCrc6NGJcDX1nGVeSM2ripg` (downloaded through the Vercel API on 2027-01-02), plus this README,
`.gitignore`, and a `git` block in `vercel.json` that stops Vercel from building the sync branch.

If the repo and production ever disagree, production wins until the difference is reviewed.

## Layout

Plain static site, no build step. Everything is served from the repository root:

- `index.html` landing, `live.html` the app (`app.html` redirects to it), `admin.html` owner console (magic link, owner only)
- `games.html`, `map.html`, `checkin.html`, `keys.html` (local VAPID key generator; keys never leave the device)
- `privacy.html`, `terms.html`, `guidelines.html`
- `config.js` public Supabase URL + **anon** key (public by design; Row Level Security protects data) + VAPID **public** key.
  On `live.html` it also loads the add-on scripts: `music.js social.js two.js feed.js gallery.js invite.js review.js playroom.js` and adds the Map button.
- `cms.js`, `theme.css`, `sw.js`, `manifest.json`, `icon.svg`
- `vercel.json` security headers and cache rules used in production

## Secrets

No secrets live here. Service-role key, Daraja (M-Pesa), Sightengine, VAPID private key, webhook secrets and API tokens
are set only as Supabase Edge Function secrets (`supabase secrets set ...`). Never commit them.

## Deploying

This repo is linked to the Vercel project with production branch `main`: **any push or merge to `main` deploys to
production.** Only merge after previewing. Database changes (Supabase project `knpcxdjgrfecaqanowgt`) are not part of this repo's deploys.
