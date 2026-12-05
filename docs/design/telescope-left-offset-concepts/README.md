# Left-Offset Telescope Concepts

Eight separate built-in image generation edits move the [angled telescope](../telescope-angled-refinement/telescope-angled.png) slightly left. The [user's photo](../telescope-angled-refinement/source-reference.png) remains the anatomy reference. These are close placement variations, not new telescope designs, and no production asset has changed.

## Small-Size Comparison

![Base and Eight Left-Offset Variations](small-size-comparison.png)

Designer inspected all eight full images against the base and photo, then reviewed the ImageMagick reductions at 32, 48, and 64 pixels alongside 192-pixel previews. Each shifts the telescope left while retaining the compact barrel, broad front rim, dark rear eyepiece, left finder and upward-right orientation. The finder and rim stay within the icon; the mount remains cropped at the bottom. The parts' proportions appear consistent by visual comparison, with no obvious stretched barrel or enlarged finder.

The variations are intentionally subtle and some are very similar. Prompt offsets and scale values are targets, not measured transformations; generated output does not establish exact rigid movement or identical anatomy pixels. Names describe the requested variation, not a verified ordering of offsets. Option 2 offers a restrained move; option 3 leaves more space on the right. At 32 pixels, the large telescope silhouette remains visible while small details merge. This is a visual review, not in-app or physical-device acceptance.

Exact background pixel identity and catalog star geometry have not been verified. Preserve or restore the approved geometry before a selected production export.

## Shared Generation Prompt

Use case: precise-object-edit. IMAGE 1 IS EDIT TARGET, preserve it closely. IMAGE 2 is user telescope photo for anatomy/proportion authority. Produce ONE icon edit. Make ONLY a subtle LEFTWARD PLACEMENT change to the whole existing telescope assembly. Treat the telescope, eyepiece, front hood/rim, left finder and mount as ONE RIGID OBJECT, translated left together. Preserve exact relative proportions: same compact broad barrel length and diameter, same finder size and spacing, same dark rear eyepiece diameter, same front rim, same rear three-quarter orientation aimed up-right, same colors/shading. No stretching, squashing, independently resizing parts, rotation, new perspective, or anatomy redesign. Do not make finder oversized or alter tube length. Keep approximately half-icon prominence, lower mount cropped at bottom, upper rim and finder fully visible. Do NOT move or zoom the icon/background: preserve rounded-square border, sky, stars and trees in place, naturally restore any revealed background. Navy/silver-blue polished illustration stays unchanged. No text or numbers. These are deliberately close placement variations, not new designs. Specific change:

## Individual Placement Prompts

### 01. Soft Left

[Full Image](01-soft-left.png) | [Size Comparison](01-soft-left-sizes.png)

Shift whole telescope exactly 3% of canvas width LEFT, no vertical shift, identical size.

### 02. Light Left

[Full Image](02-light-left.png) | [Size Comparison](02-light-left-sizes.png)

Shift whole telescope 4% of canvas width LEFT and 1% canvas height DOWN, identical size.

### 03. Balanced Left

[Full Image](03-balanced-left.png) | [Size Comparison](03-balanced-left-sizes.png)

Shift whole telescope 5% of canvas width LEFT, no vertical shift, identical size.

### 04. Low Left

[Full Image](04-low-left.png) | [Size Comparison](04-low-left-sizes.png)

Shift whole telescope 6% of canvas width LEFT and 2% canvas height DOWN, identical size.

### 05. Open Right

[Full Image](05-open-right.png) | [Size Comparison](05-open-right-sizes.png)

Shift whole telescope 7% of canvas width LEFT, no vertical shift, uniform 99% scale only if needed to retain finder margin.

### 06. Left and Low

[Full Image](06-left-and-low.png) | [Size Comparison](06-left-and-low-sizes.png)

Shift whole telescope 8% of canvas width LEFT and 2% canvas height DOWN, identical size.

### 07. Farther Left

[Full Image](07-farther-left.png) | [Size Comparison](07-farther-left-sizes.png)

Shift whole telescope 9% of canvas width LEFT, no vertical shift, uniform 98% size to keep all finder inside rounded square.

### 08. Left Anchor

[Full Image](08-left-anchor.png) | [Size Comparison](08-left-anchor-sizes.png)

Shift whole telescope 10% of canvas width LEFT and 3% canvas height DOWN, uniform 98% size to keep finder entirely inside frame.
