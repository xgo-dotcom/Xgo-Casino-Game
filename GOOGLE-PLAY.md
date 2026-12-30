# Xgo Casino Play-Money — Google Play summary

**Status: PREPARATION ONLY — not submitted, not on Google Play.**
Owner moelzy chose **Personal** developer account, developer name **Xgo Australia**; signup is at the payments-profile step, **not yet paid (US$25) / not yet created**. Nothing here claims otherwise.
Condensed 30 Dec 2026 from `~/workspace/xgo-games-google-play-2026-12-30/play-packs/casino-play-money/LISTING.md` + `RELEASE-CHECKLIST.md` (full pack there: listing, privacy, data safety, content rating, assets, release checklist). Verify Play rules again before paying/submitting.
Source in workspace: `~/workspace/new-projects-xgo/xgo-casino-game/` · Category: Games > Casino (simulated gambling) · Target audience: ADULTS ONLY (18+ target as rated) — never kids/families

## Listing draft
- **Title:** Xgo Casino Play-Money
- **Short description:** Play-money slots, roulette and blackjack. No real money or prizes.
- Full description, free scope and support email: owner approves final copy in the full pack — do not publish placeholders.
- No keyword stuffing, no other brands, no "best/#1" claims, no fake multiplayer/real-money/server claims. Screenshots/feature graphic must show this game as it actually plays.

## Subscription design (proposed, not live)
- **$4/month, currency unconfirmed** (AUD or USD — owner to confirm before creating products), auto-renewing, in-app via **Google Play Billing only** (Play Billing Library: purchase/acknowledge/restore, manage/cancel link, expiry locks premium gracefully, licence-tester sandbox).
- Stripe A$20/month Premium is **web-only**: no Stripe/PayPal links or buttons in the Play app or listing to unlock in-app content.
- Price/period/renewal shown clearly on the in-app paywall; cancel anytime in Play subscriptions.

## Honest limits
- ⚠️ ADULTS ONLY. Simulated gambling. No real money, no prizes, no cash-out, no real-gambling links, ever.
- Chips are free demo points with no value; winning does not predict real gambling outcomes.
- Simulated lobby/seats are not real people unless verified — do not claim real multiplayer.
- Highest policy risk of the catalogue: submit last, or keep web-only. Rating likely 18+/restricted.

## Release gates
- [ ] Owner-only: finish Personal account (US$25, identity/device verification, payments/tax/bank), confirm $4 currency + scope, create/back up upload keystore, enrol in Play App Signing. Signing is owner's.
- [ ] Build: Android wrap targeting **Android 16 / API 36**, shipped as signed **AAB**, tested on a real phone (all modes, sound, controls, save/restore).
- [ ] Privacy policy URL live (not 404); Data safety + content rating match final build; assets complete.
- [ ] Internal testing first (does not start the closed-test clock), then **closed testing: >=12 testers opted in continuously >=14 days** (recruit 15-20 real testers; personal-account gate), then apply for production access, staged rollout.
- [ ] One game first (Marlin Cay recommended), learn, then others — do not submit all at once.

## Game-specific blockers
- [ ] Simulated-gambling policy + rating review before building Play version
- [ ] Adults-only target audience declaration
- [ ] No real-gambling links/ads anywhere
- [ ] Consider web-only instead of Play
