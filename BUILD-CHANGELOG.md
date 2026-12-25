# Build changelog — responsive reverse-scroll update

- Changed IntersectionObserver to toggle reveal state on both entry and exit, so animations reverse as the user scrolls back up.
- Kept individual left/right directions, per-component motion styles and staggered card entries.
- Added footer reveal stages and immediate reverse transitions.
- Replaced the previous small portrait cutout with a transparent 1312 × 1199 portrait asset and updated hero/About/inner-page fitting rules to `object-fit: contain`.
- Added/adjusted responsive sizing from small phones through tablet, desktop, 2K and 4K widths.
- Logo background is transparent. Portrait pieces now join while the photo is still on screen, then it stays one clean image.
