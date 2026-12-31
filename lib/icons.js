/**
 * @ahaslides-product/design/icons — the shared, importable icon system.
 *
 *   import '@ahaslides-product/design/icons';                 // registers <aha-icon> (browser)
 *   import { icons, ICON_NAMES } from '@ahaslides-product/design/icons';   // the catalogue (any runtime)
 *
 * This entry carries every glyph. To load one, import '@ahaslides-product/design/icons/<name>' instead.
 *
 * Call a glyph BY NAME — never inline an <svg>:  <aha-icon name="system-bell" size="16" />
 * Colour follows currentColor; size is 12 | 16 | 24 | 32 | 40 | 48 | 64, and the runtime draws every stroke at exactly
 * 1 / 1.5 / 2 / 2.5 px for 12 / 16 / 24 / 32 whatever the glyph's viewBox. Zero dependencies.
 */
import { icons as REGISTRY, meta } from './icons-registry.js';
import { AhaIcon, LINE, defineAhaIcon, registerIcons, strokeWidthFor } from './aha-icon.js';

export const icons = REGISTRY;
export const ICON_NAMES = Object.keys(REGISTRY).sort();
export const iconMeta = meta;
export const hasIcon = (name) => Object.prototype.hasOwnProperty.call(REGISTRY, name);

registerIcons(REGISTRY, { catalogueLoaded: true });

export { AhaIcon, LINE, defineAhaIcon, strokeWidthFor };

export default { icons, ICON_NAMES, hasIcon, AhaIcon, defineAhaIcon };
