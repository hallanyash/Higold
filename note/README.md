# Pending catalogue work

## Wood furniture from Coffee table.pdf

The 124-page wood furniture catalogue has **20 provisional product groups pending review**. The catalogue already has 65 imported wood products and 9 dressing tables, for 74 listings from this PDF.

| Category | Pending |
|---|---:|
| Coffee tables | 9 |
| Dining tables | 5 |
| Console tables | 3 |
| Desks | 2 |
| TV units | 1 |
| **Total** | **20** |

**Review configuration grouping (10)**  
WF-001, WF-002, WF-004, WF-009, WF-013, WF-023, WF-046, WF-072, WF-086, WF-088.

**Confirm the product or photo match (10)**  
WF-017, WF-033, WF-038, WF-074, WF-089, WF-092, WF-097, WF-099, WF-100, WF-101.

The published count may change if any grouped designs are split. Six side and corner tables (WF-007, WF-010, WF-011, WF-035, WF-036, WF-037) and one bench (WF-039) were set aside under the earlier scope and are outside the totals above.

## Office chairs from chairs.pdf

The 29 imported listings cover 17 of 116 provisional model families. **99 families still have no listing.** The review queue contains **185 candidate rows**, including additional configurations or finishes for some existing families.

- [ ] Correct 18 known photo crops. Start with Chair 090 (`OC-090-01` through `OC-090-05`) on PDF page 36. Keep the whole chair in frame and exclude inset images where possible.
- [ ] Verify model-to-photo matches for the other 167 candidate rows.
- [ ] Keep distinct back and base configurations in separate listings. Group genuine colour and finish options, then validate the reviewed rows before import.

## Bedside and dressing table photo upscaling

The 135 native JPEGs in `data/bedside-native-review/images` range from 120 to 262 px on the longest side. The size report is in `data/bedside-native-review/native-image-sizes.csv`.

- [ ] Download and extract the [official portable Real-ESRGAN Windows ZIP](https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesrgan-ncnn-vulkan-20220424-windows.zip). Keep the executable with its `models` folder.
- [ ] Upscale all 135 images 4× as JPEGs into `data/bedside-native-review/upscaled`, retaining the original filenames and leaving the native files untouched.
- [ ] Run `scripts/pad-catalogue-photos.js` on the upscaled folder into `data/bedside-native-review/padded`.
- [ ] Make a 20-image original-versus-upscaled contact sheet covering round, marble/glass-top, carved K-series and metal-leg designs. Review it for invented details.
- [ ] Record final dimensions and flag any image still under 600 px on its longest side. Keep this image review local.

## Sofas

The 41-product batch remains paused pending approved photos.
