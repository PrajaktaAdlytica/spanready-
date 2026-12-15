# SpanReady website QA · 16 December 2026

The local HTML preview was tested in Chromium with Playwright. The following checks cover the 13 website routes and selected interactive states.

## Navigation and layout

- Tested the navbar and Products menu at 320, 375, 390, 430, 640, 844, 768, 980, 981, 1024, 1151, 1280, 1440 and 1920 CSS pixels wide. This included two landscape phone sizes and both sides of the menu breakpoint.
- Followed the desktop and mobile header links and all four product destinations. Checked footer navigation, logo return, menu dismissal and keyboard operation.
- Verified the homepage sequence, product tours, motion controls, end credits, replay, reduced motion and static rendering without WebGL.

## Accessibility

80 axe-core scans reported zero automated violations. These included all 13 routes in four viewport and motion configurations plus 28 checks covering scroll scenes, menus and dialogs. Keyboard and focus checks supplemented the scans.

Changes included a skip link to the current chapter, clearer navigation and review landmarks, corrected heading levels, announced review updates and visible focus when expanding the mobile photo and returning to the decision controls. Home now returns to the opening scene. Back to story resumes the previous position. The motion control reflects the current state after leaving a product tour.

## Interactive checks

- Reviewed HP-17 and kept HP-22 open. Inspected the downloaded simulated records and tested reset.
- Checked role switching, pricing questions, pilot form validation, draft editing, scorecard CSV, contact draft, privacy counters and simulated sign-in.
- No script, asset or console errors surfaced in the five workflow runs.

## Scope and launch limits

Tests used emulated viewport sizes. Physical devices, Safari, Firefox and assistive technology such as VoiceOver and NVDA remain unverified. Automated checks do not establish WCAG conformance. The site is a local concept preview. Forms create unsent drafts, sign-in is simulated and demo exports contain fictional data. No live delivery, authentication, hosting or domain checks were performed.
