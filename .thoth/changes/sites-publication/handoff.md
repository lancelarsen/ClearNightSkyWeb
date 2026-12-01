# Sites Publication and Visual Match

## Authorized Scope

On December 1, 2026, Lance requested publishing to Codex Sites, connecting clearnightsky.ailabs.com, and publishing future verified app updates. He explicitly confirmed public access without sign-in. During this work he started a native goal to match the supplied Moonlit Horizon image as closely as possible. The visual changes and publication are part of the same delivery; the existing app behavior and forecast rules remain required.

## Implementation and Ownership

Coordinator owns Site registration, build packaging, DNS, integration, workflow policy, and publication. Architect owns the shared Web Request/Response NWS handler and Worker entry, with the Node development adapter preserved. Designer owns App markup/styles and final browser comparison. QA independently reviews the runtime/build and final functional checks. Relevant charters and current project authorities were supplied to actual separate child agents.

The Site identity is persisted in .openai/hosting.json as appgprj_6b0f2ff610ac8191889c30874fe38c56. The public Site origin is https://clearnightsky.lancel2.chatgpt.site. Source credentials remain in session memory and stdin only. Publication and domain evidence follows below.

## Visual Asset

The built-in image-generation tool created public/moonlit-horizon.png for this project. Prompt: a realistic midnight navy star field with silver-blue haze, layered alpine mountain ridges, and dark evergreen silhouettes; sky occupies the upper 70 percent, mountain/forest lower 30 percent; dark upper-left space supports white interface text. No text, UI, phone, logo, or moon disc. The generated landscape replaces the simpler silhouette as the main reference-matching background. It is decorative artwork, not a forecast photograph or depiction of the current Moon.

## Verification and Next Action

Publish only the checked source/build and verify the composed hosted forecast. Future delivery policy is in WORKFLOW.md. A successful deployment alone does not establish runtime acceptance.

## Prepublication Evidence

Designer verified the closer reference match in Chrome at 320, 390, and 1440 pixels, including red mode and hourly expansion. Coordinator separately exercised a temporary 5% cloud fixture: seven good rows, six Other Good Nights links, darker windows, and the blue expanded panel all rendered without page overflow. The temporary override was removed by reload. The final design uses actual dates and retains explicit location/provider controls; no decorative full Moon is presented as forecast data.

QA's final Node 24 run passed lint, type checking, all 67 tests across six files, and the Vite/Worker build. The built Worker serves HTML, hashed assets, and exact PNG bytes and successfully fetched live Madison NWS point/grid responses. Worker SHA-256: bf086ff152c4b024341d2b431c8272f7e61d2770fab2f462de666201c112bbdc. Gatekeeper reviewed the Worker resource bounds, local/hosted distinction, and publication/recovery procedure and found no additional source blocker. Deployment, domain, and hosted-browser outcomes follow below when observed.

## Initial Publication and Hosted Correction

Sites version 1 saved source d8b4ebd1d95802496545ab57dd54c6d7f1be14ea and deployment appgdep_6b0f3292b7cc8191ad36872813ce8e02 succeeded at 20:48 UTC on December 1. The public app opened without sign-in. Coordinator added the exact CNAME and two TXT records returned by Sites in Squarespace and verified all three saved rows. The domain clearnightsky.ailabs.com reported active with active SSL at 20:54 UTC and opened the application over HTTPS.

Hosted acceptance found a real defect: ZIP lookup succeeded, but the same-origin NWS points route returned HTTP 502 immediately. Local Node fetch checks had not reproduced it. Architect traced this to [Cloudflare's compatibility-dependent rejection of redirect error mode](https://developers.cloudflare.com/workers/configuration/compatibility-flags/#reject-redirects-in-fetch). The shared handler now requests manual redirect handling and rejects non-OK responses without following them. A regression reproduced the old failure and checks that a redirect to another host is refused.

## Verified Release

QA independently passed lint, type checking, 68 tests across six files, and the final build. Corrected Worker SHA-256: 8cfbce680434d6d15aa0532af9dbbc537a78bc178a8e9c211141ca3adf3038e7. The Sites helper pushed source 96625ea8cebfebf4a4e0f428da396e7c303b87fa, which was also pushed to GitHub main.

- Saved version: 2, appgprj_6b0f2ff610ac8191889c30874fe38c56~appgver_1bc66efba6448191a7eea448cac05c6a.
- Deployment: appgdep_6b0f34a9ac388191bd1d6861ef35cd31, succeeded at 20:57 UTC on December 1, 2026.
- Public URLs: https://clearnightsky.ailabs.com and https://clearnightsky.lancel2.chatgpt.site.
- Custom domain: appgdom_6b0f32a8a704819199d19018b9d14ba5, active with active SSL. Public DNS resolves the CNAME to custom-domains.chatgpt.site; ownership TXT was also resolved.

Coordinator verified the corrected live forecast in Chrome on both origins. ZIP 53703 and the qualified city search Madison, WI returned candidates. The forecast showed seven nights, a five-hour-plus best window, explicit next-morning date, hourly cloud/temperature/wind, and NWS issue/fetch metadata. The live desktop and 390-pixel views retained the selected design, without page overflow; red mode was toggled and returned to regular mode. The custom-domain page was left open as the deliverable.

The generated background path and prompt are recorded above. No rollback, sustained production load, or physical outdoor night-vision validation was exercised. Documentation-only release-record updates after this source revision do not alter the deployed app and need no redeployment under WORKFLOW.md.
