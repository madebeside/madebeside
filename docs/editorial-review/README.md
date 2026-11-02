# Made Beside editorial review — 2 November 2026

Review only. No push or deployment performed. The live site is unchanged.

## What changed
- Paper/ink/lilac editorial design, DM Sans, native scrolling, visible content without motion.
- Work immediately visible; asymmetric open gallery replaces the timeline. Featured order: Never gets old, Altree Developments, Cravin Sim Golf. Each has a dedicated project URL.
- Film and Photography, Ongoing Content, Campaign Creative and Strategy, plus supporting Social Media Management pages.
- Public Studio process page; existing owner upload UI preserved at `/owner/`, with unchanged authenticated API. Owner access still depends on the existing hosting identity integration; this redesign does not repair or replace that provider integration.
- Existing published uploads still render from the portfolio API in From the collection. Drafts remain private. Fixed case studies are edited in `client/editorial/data.js`.
- Intentional film playback; Vimeo is not contacted before play. Custom play/pause, sound, seek and fullscreen action; native controls for hosted MP4s. Other playing films stop, and offscreen/hidden-page films pause.
- Direct contact form, local validation, accessible status, retained text on failure, existing storage/deduplication/email backend retained.
- Shared policy navigation/footer; policy wording reconciled with click-to-load Vimeo. No analytics added.
- Unique metadata, initial rendered HTML, updated sitemap, permanent redirects preserving queries. Public Studio indexable; owner tools noindex.

## Route map
- `/approach/` → `/studio/` (301)
- `/services/content-strategy/` → `/services/campaign-creative-strategy/` (301)
- `/services/digital-marketing/` → `/services/campaign-creative-strategy/` (301)
- New `/services/ongoing-content/`
- New `/portfolio/never-gets-old/`, `/portfolio/altree-developments/`, `/portfolio/cravin-sim-golf/`, `/portfolio/photography/`
- Existing project IDs remain gallery anchors.

## Verification
- Production client, server rendering and Worker build passed.
- 96 automated tests pass. Existing backend tests retained. New tests cover featured links/spec attribution, no public placeholder results, manual media loading, route consolidation, owner preservation and public link/media resolution.
- 35 browser route/viewport checks: 320, 390, 768, 1024, 1440 widths. No horizontal overflow or broken loaded images. See responsive.json.
- Mobile Menu opens, focuses Work, Escape closes and returns focus. Shared navigation across policies.
- Vimeo Altree playback, pause, mute/unmute and keyboard seek observed working. Fullscreen action is implemented; successful fullscreen entry could not be conclusively observed in the in-app browser. Verify in normal Chrome/Safari before publishing. No claim of listening/audio quality QA.
- Local inquiry success saved to preview SQLite; no external email sent. Offline failure visibly preserves the message and offers retry/email. Required fields rejected before submission. Backend validation and deduplication covered by tests.
- Reduced-motion emulation exercised. No essential content relies on animation. Browser settings restored.
- Browser zoom shortcut did not change device scale in the in-app browser; genuine 200% zoom is still a release check. The 320px reflow check passed.

## Performance evidence and limits
Final build: JS 228.86 kB (72.04 kB gzip), CSS 13.31 kB (3.66 kB gzip). Homepage loads still images; no full films or Vimeo frame on initial load. Fonts are self-hosted with swap; below-fold images lazy load.
Local warm-browser CDP samples, no network or CPU throttling: desktop 1440px DOMContentLoaded approximately 120 ms after NavigationStart; phone viewport 390px approximately 26 ms. These are local navigation timings, NOT Lighthouse, LCP, INP, CLS, field performance or before/after speed claims. No comparable pre-change benchmark was captured. Run production mobile Web Vitals/Lighthouse before release.

## Owner content checklist (kept private)
1. Confirm public full names, responsibilities, concise bios and portrait permissions for Spencer and Danny. No invented team size, role titles or experience claims are published; Studio currently explains the verified working model and process.
2. Supply project briefs, specific creative decisions and accurate individual credits for fuller case studies. Current text stays short rather than fabricating process history.
3. Confirm all project and wedding-image publication permissions remain current. Spec film is clearly labeled independent, not a commissioned relationship.
4. Altree 82.3% impressions / 29.2% reactions: supply platform, dates, comparison period, paid/organic context and permission before restoring these numbers. They are omitted from the public review.
5. Supply approved captions/transcripts for films with speech. No unavailable caption control is claimed. Some source videos contain burned-in captions; those are not equivalent to selectable captions/transcripts.
6. Confirm supported social platforms, engagement-specific production inclusions, access arrangements and reporting cadence before adding detail. No prices or turnaround promises invented.
7. Final normal-browser fullscreen, 200% zoom, mobile Safari and live notification-delivery checks remain before release.

## Review and rollback
Preview: http://127.0.0.1:4190/ (local server must remain running).
Screenshots: desktop.png, gallery.png, mobile.png.
Previous committed version: 6eefa3b. Keep the review commit local; do not push until approved. A backup branch is created in the GitHub Desktop repository before applying the review.
