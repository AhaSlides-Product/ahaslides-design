/**
 * The picture for an option that has none: a landscape drawing that fills its box, cropped from the bottom.
 * It carries no fill, so set `fill` on `.no-picture` and give it the box's width and height.
 *
 *   import { noPictureHtml } from '@ahaslides-product/design/canvas';   // or /audience
 *   box.innerHTML = noPictureHtml;
 */
// The sun sits above the middle of the box, where a count chip goes.
export const noPictureHtml = '<svg class="no-picture" viewBox="0 0 160 120" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="80" cy="42" r="17"/><path d="M0 120V106L36 72Q42 66 48 72L72 95L121 43Q128 36 135 43L160 69V120Z"/></svg>'; // ds-lint-allow: svg (placeholder artwork that fills the panel, not a glyph)
