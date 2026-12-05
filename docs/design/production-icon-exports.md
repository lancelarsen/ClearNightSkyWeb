# Approved Icon Exports

App source: `docs/design/telescope-left-offset-concepts/07-farther-left.png`, selected by Lance for production on December 5, 2026.
ImageMagick uniformly resizes the complete 1254-pixel square to 32, 96, 180, 192, and 512 pixels, then strips metadata. No crop, redraw, or star correction is applied to the selected artwork. The exact selected composition replaces the earlier Silver Treeline app icon. App, favicon, touch-icon, manifest, and manifest-icon references use `?v=telescope-7` to request the new revision. Existing installed home-screen icons may refresh on the device's own schedule.

Weather source: `docs/design/icon-concepts/selected-2-and-8-comparison.png`. Coordinates below are source pixels, expressed as width × height + x + y.

| Condition | Crop |
| --- | --- |
| Clear | 180x132+505+284 |
| Mostly Clear | 180x130+505+426 |
| Partly Cloudy | 180x128+505+563 |
| Mostly Cloudy | 180x125+505+698 |
| Overcast | 180x136+505+832 |
| Rain | 170x132+1270+284 |
| Snow | 170x130+1270+426 |
| Thunderstorm | 170x128+1270+563 |
| Unknown | 170x136+1270+832 |

Fog source: `docs/design/fog-concepts/08-misty-pines.png`, crop `1000x650+130+240`.

For every weather crop, reset page, enable alpha, and set alpha to `min(1,max(0,(max(r,max(g,b))-0.19)/0.2))` using ImageMagick normalized channels. Resize proportionally to fit 96×82, center on a transparent 96×96 canvas, strip metadata, and encode WebP. This fades the navy presentation matte while retaining the approved brighter forms. No icon was redrawn or generated for these exports.

Production CSS applies the red display filter; it does not alter the source assets. The full concept boards are not shipped in the application.
