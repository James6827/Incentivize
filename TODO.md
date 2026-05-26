# Incencitize - TODO (Milestone 4)

## Step 1: Inspect & plan (done)
- Verified current posting create/list/detail screens and missing requirements.

## Step 2: Update data model + Firestore persistence
- [x] Add `serviceCity` string field to `PostingData` (only used when `serviceLocation === 'city'`).
- [x] Persist/load `serviceCity` in `lib/storage.ts` (`createPosting`, `getAllPostings`, `getPostingById`).










## Step 3: Update post creation UI (type city name)
- [x] Add City text input when `serviceLocation === 'city'` in `app/(tabs)/post.tsx`.
- [x] Validate `serviceCity` is required when city-specific.

## Step 4: Update posting cards + detail formatting
- [x] Update bonus formatting in `app/(tabs)/explore.tsx`.
- [x] Update cards to render exactly:
  - “$X per deal” / “$Y per lead” / “$X per deal + $Y per lead”
  depending on bonus type.
- [x] Ensure location label shows city name for city-specific (in popup).
- [ ] Remove username display everywhere (if any exists).

## Step 5: Switch explore card click to popup
- [ ] Replace navigation-on-card-press in `app/(tabs)/explore.tsx` with an in-screen popup/modal.
- [ ] Popup must include: full posting info, full description, “Who you should refer”, “How it works”, sales cycle estimate, provider rating placeholders.
- [ ] Popup must include buttons: “Send Message” and “Submit Referral” that visually exist but do not perform actions.

## Step 6: Validate
- [ ] Run TypeScript/lint checks.
- [ ] Manually test: city typing, correct bonus strings, popup content, non-working buttons.

