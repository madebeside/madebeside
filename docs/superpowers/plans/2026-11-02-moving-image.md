# Moving Image Implementation Plan
> For agentic workers: use superpowers:executing-plans to implement inline.
Goal: Translate the approved Moving Image concept and all supplied references into an original Made Beside film-led experience.
Architecture: Existing React/SSR/Worker, reusable motion hook and cinematic home component. Actual approved media only. Native navigation and scroll; motion is progressive and reduced-motion aware.
Spec: ../specs/2026-11-02-moving-image-design.md
Tasks:
- [x] Build layered film opening with cursor depth, manual sound and pause, and scroll-driven frame expansion. Keep readable initial HTML and offscreen pause.
- [x] Recompose project gallery as a spatial contact sheet with keyboard-accessible links; bring strong typography and brand green into shared routes.
- [x] Verify mobile/menu/reduced motion, playback controls and route regressions. Build and inspect actual browser screenshots.
- [x] Save local review with backup; no push/deploy.
Review focus: motion never hides essential content; pointer effects do not block links; mobile stays native; hidden/offscreen video pauses; existing inquiry flow retained.

Verification: 96 tests passed; browser 25 route/width checks passed; muted playback, scroll progress and mobile Menu/Escape verified. Final review and screenshot evidence included in handoff. No push/deploy.
