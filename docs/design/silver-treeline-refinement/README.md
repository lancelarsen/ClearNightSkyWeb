# Silver Treeline With the Big Dipper

Status: revised concept awaiting confirmation. Lance chose Forest Horizon variation 5, Silver Treeline, and requested larger trees and the Big Dipper star pattern.

![Revised Silver Treeline](silver-treeline-big-dipper.png)

## Inspection

Designer inspected the generated image against the [selected base](../forest-horizon-variations/05-silver-treeline.png). The foreground trees remain anchored to the lower edge and now reach roughly the vertical midpoint. The enlargement is approximate, not a measured 2x transformation. Seven principal bright stars appear above them: four form the bowl on the right and three form the bent handle extending left. Smaller background points remain subordinate. There are no connector lines, labels, Sun, or Moon.

The navy rounded-square shape, silver-blue gradients, and illuminated tree edges remain. The artwork is a branding illustration, not a calibrated star chart or prediction of the current sky. Production cropping, icon sizing, and browser checks remain pending confirmation.

## Astronomy Reference

NASA Goddard's archived educational page [Finding the Pole Star](https://pwg.gsfc.nasa.gov/stargaze/Spolaris.htm), read December 1, 2026, describes the Big Dipper as seven bright stars forming a small pot with a long handle. It also distinguishes Polaris from the seven Dipper stars. The revision uses seven principal stars without adding Polaris. The source is archival; the basic asterism description is the relevant evidence.

The requested arrangement uses a four-star bowl and three additional handle stars, stylized to fit above the forest. The astronomical grouping guides the composition; exact angular spacing is not claimed.

## Generation

One built-in image-generation edit call used the selected Silver Treeline image as its reference. Exact prompt and filenames are in [manifest.json](manifest.json). Original generated output remains outside the repository, and this copy preserves the reviewed concept. Weather family 8, modified Clear stars, and fog 8 Misty Pines were not changed. No app source or deployment changed.

## Catalog-Based Star Correction

The current reviewed image is [Silver Treeline With Catalog-Corrected Stars](silver-treeline-catalog-corrected.png). The earlier generated image above remains the unchanged source. This correction was made deterministically, without another image-generation call, following Lance's explicit request to preserve the trees and remaining artwork.

[Coordinate and transform data](coordinate-transform.json) records all seven SIMBAD ICRS J2000 positions, individual source URLs, projected coordinates, and final subpixel centers. The positions are gnomonically projected around RA 185 degrees, Dec 56 degrees. East is left and north is up before a 30-degree clockwise screen rotation. One uniform scale and translation fit the pattern into the existing sky; no independent axis stretching or reflection is applied. The stars are Dubhe, Merak, Phecda, Megrez, Alioth, Mizar, and Alkaid. These are fixed J2000 positions, not a current-epoch astrometric prediction.

Only radius-56-pixel disks around the seven old principal stars were reconstructed, using a local quadratic sky fit with feathered edges. The existing four-point star's light residual was then transplanted at each projected position, with bilinear subpixel sampling and a radius-48-pixel support. The [edit mask](edit-mask.png) shows the union: red marks removal regions, green marks placement regions, and transparent pixels remain untouched. Existing faint stars within a removal disk can be replaced by the smooth local sky; pixels outside the union are preserved exactly.

The [pixel verification](pixel-verification.json) reports 89,320 changed pixels, **zero changed pixels outside the mask**, and **zero changed pixels at or below row 550**. That protected lower region includes the complete forest. The original and corrected PNG hashes are recorded there. Designer inspected the final image for seven principal stars, the projected bowl and bent handle, smooth local sky, and unchanged tree appearance. Final center accuracy remains limited by raster sampling rather than independent artistic placement.

Reproduce from the repository root on Windows with Node and PowerShell 7.6/.NET 10:

```powershell
node docs/design/silver-treeline-refinement/project-stars.mjs
pwsh -NoProfile -File docs/design/silver-treeline-refinement/correct-stars.ps1
```

The C# renderer uses System.Drawing and the Windows drawing assemblies supplied by this host. It needs no additional package installation. Run it in a fresh PowerShell process to avoid reusing a previously loaded C# type.
