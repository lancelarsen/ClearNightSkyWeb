# Telescope App Icon Installation

## Request and Scope

Lance selected left-offset option 7, `docs/design/telescope-left-offset-concepts/07-farther-left.png`, and explicitly requested it as the new app icon. Install the exact selected artwork with uniform square resizing into the existing five PNG exports. This selection supersedes the previous production brand artwork; do not redraw the chosen telescope or stars.

## Ownership and Acceptance

Designer owns exports, icon references, provenance, the selected-design record, and desktop/narrow browser comparisons against production. QA independently checks dimensions, selected-source fidelity, cache-version references, manifest identity, and relevant build/tests. Coordinator integrates, commits scoped files, and publishes to the existing public Site using its supported helper. Unrelated Thoth and project-guide work present at intake must remain untouched.

Expected icon sizes are 32, 96, 180, 192, and 512 pixels. Check the 40-pixel header icon at desktop and narrow widths, normal and Red Mode, and favicon/home-screen references. Verify hosted exports after publication. Physical home-screen icon cache behavior remains a device-specific verification limit.

## Verification

QA passed the Node 24 production build, 38 focused App/Worker tests, exact uniform-resize pixel comparisons for all five exports, versioned reference checks, unchanged manifest settings, and built Worker responses. See `qa.md` for hashes and evidence.

Designer inspected the existing live production page, then the updated application at `http://127.0.0.1:5174/` in Chromium at 1440, 390, and 320 pixels in normal and Red Mode. The telescope rendered at the existing 40-pixel desktop and 28-pixel narrow sizes. Narrow scroll widths matched client widths (375 and 305 pixels), and no browser console warnings/errors were observed. Normal mode and viewport were restored. The existing local server was reused. Physical home-screen cache refresh remains unverified.

## Publication

The scoped release is prepared for the existing public Site `appgprj_6b0f2ff610ac8191889c30874fe38c56`. Deployment results are recorded after the supported source/package workflow completes.
