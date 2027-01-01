# Blend consolidated product requirements

## Principles
- Adults 18+ only; age assurance before sensitive features.
- Consent is explicit, informed, revocable and never inferred from a match, gift, payment or group-room membership.
- Safety controls, blocking, reporting, account export and deletion are never paywalled.
- No exact coordinates, private intentions, wallet balances or precise last-active data in discovery.
- No false claim of end-to-end encryption. Staff access to content, if supported, must be disclosed and audited.

## Membership and pricing
- Women: free core and premium access.
- Men: free basic access; optional premium tiers.
- Initial proposed premium prices for men (KSh/month): Gen Z 700, Millennials 900, Gen X 1,200, Boomers 1,500. These are proposed test prices, not validated market prices. Offer all plans transparently and avoid coercive age-based pricing; let customers choose.
- M-Pesa Daraja and card payments must be server-initiated and fulfilled through authenticated, idempotent callbacks.
- Gifts are optional, non-refundable only as clearly disclosed by policy, and never buy consent, access, replies or meetups. Women can receive gifts without paying.
- Rewards from games/streaks are capped, non-transferable, non-cashable boost credits, not gambling.

## Core product
- Email and phone login linked to one account; verified contact methods; MFA; recovery; session management.
- Profile, preferences, boundaries, intent, approximate location, pause/incognito/discreet controls.
- Nearby grid and match deck share the same server-side eligibility checks.
- Mutual likes create matches. Requests are rate-limited and expire. Chat only after a mutual match or accepted request.
- Tonight status is opt-in and expires automatically by 04:00 EAT or earlier.
- Vibe Check: three optional questions before chat/call; Daily Spark: one prompt visible for 24 hours.
- Voice intro up to 10 seconds, only with explicit opt-in and moderation.
- Typing glow, message reactions, Would You Rather and Two Truths and a Lie in chat.
- Mutual chat streaks with pause/mute; no manipulative streak-loss messaging.
- Nearby Now shows only an aggregated count for a sufficiently large area cohort; never individual location or movement.

## Media and privacy
- Profile media moderated before public display. Intimate media requires verified adults and current permission.
- View-once requires an explicit recipient action. Explain that screenshots/external recording cannot be prevented.
- Burn-after-read deletes from the conversation after confirmed view/expiry; it is not silently copied into a hidden vault.
- A separate 360 Vault may save content only when sender explicitly enables recipient saving and recipient confirms. Disclose retention, access and deletion behavior to both parties.
- Coin-locked media requires a clear price and a final recipient confirmation before charge. No automatic charge, forced unlock, dark patterns or purchase of consent.
- Private storage, short-lived signed URLs, moderation scan, access audit and revocation. No public bucket for user uploads.

## Offline two-player games
1. Spark Cards: Sweet → Flirty → After Dark; skip any card.
2. Would You Rather: After Dark.
3. Never Have I Ever with optional non-alcoholic counters.
4. Truth or Dare, consent edition: both affirm before each dare; stop ends immediately.
5. Hot & Cold Tic-Tac-Toe.
6. Boundaries Bingo: Yes/Maybe/No; only mutual Yes is revealed.
Offline games keep answers in memory only; no network or persistent storage.

## Rewards
- Earn capped non-cash credits for completed mutually participated games, Daily Spark and streak milestones.
- Credits can buy boosts only; no cash-out, transfers or gambling.
- Server verifies game session completion and applies daily caps/anti-fraud.

## Safety and operations
- Report/block, moderator queue, appeals, trusted-contact check-in, public-first meetup option, post-date check-in.
- Audit staff access; role-based access; reason codes; short-lived media grants.
- Kenya privacy/data-protection review and DPIA where required; age-assurance and prohibited-content escalation; Safaricom business-category approval; legal review.
- Load test for 100,000 registered-user target. This is not a capacity guarantee.
