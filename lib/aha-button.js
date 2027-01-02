/**
 * @ahaslides-product/design/aha-button — the shared Button primitive.
 *
 *   import '@ahaslides-product/design/aha-button';   // registers <aha-button>
 *   <aha-button variant="primary" size="md">Save</aha-button>
 *   <aha-button icon-only variant="secondary" aria-label="More">…icon…</aha-button>
 *   <aha-button variant="tertiary" icon-only size="xs" corner aria-label="Close"><aha-icon name="system-x" size="16" decorative></aha-icon></aha-button>   // the dismiss ✕: 20px drawn, a 32px hit area, pinned to the first line of its container
 *   <aha-button variant="primary" size="xl">Reveal</aha-button>   // 52px, the twin of React <XLButtonScope>; in-canvas presenter controls are lg with applyCanvasDeck (lib/canvas-deck.js)
 *   <aha-button variant="primary" size="touch" block>Submit</aha-button>   // 48px, 8px corners: the audience phone's primary action
 *   <aha-button variant="secondary-deck" size="touch" block>Upload</aha-button>   // white fill, a 10% dark-ink edge and a solid dark-ink label on every deck: the audience phone's secondary action
 *   <aha-button variant="tertiary-deck" size="touch">Skip</aha-button>   // no fill or edge, label in the deck ink, ink 5% on hover and 10% pressed: the audience phone's low-emphasis action
 *   <aha-button variant="tertiary-deck" size="touch" icon-only aria-label="Remove">…icon…</aha-button>   // 48 x 48, needs a name
 *   <aha-button variant="tertiary-deck" size="md" icon-only aria-label="Close"><aha-icon name="system-x" size="16" decorative></aha-icon></aha-button>   // the audience close ✕: 36 x 36 drawn, a 44 x 44 hit area; add `sheet` on a white modal or sheet for the muted grey glyph
 *   <aha-button variant="tertiary-deck" size="sm" icon-only corner aria-label="Close"><aha-icon name="system-x" size="16" decorative></aha-icon></aha-button>   // the canvas close ✕: 28 x 28, glyph in the deck's secondary ink; secondary-deck (white fill, dark glyph) directly on a deck photo
 *   <aha-button variant="primary" shortcut="Mod+Enter">Save</aha-button>   // the key drawn as a chip after the label (display only; lib/shortcut-key.js)
 *   <aha-button variant="primary" href="https://presenter.ahaslides.com/pages/register">Sign up</aha-button>   // a link drawn as the Button: renders <a href> (target, rel forwarded), so it navigates and is crawlable
 *   <aha-button variant="text-link" size="inline" href="/plans">see plans</aha-button>   // inside a sentence: no box, no padding, the sentence's own line height; href makes it an <a>, without one it is a <button>
 *   <aha-button variant="text-link" size="inline" tone="ink" href="/help">help centre</aha-button>   // tone ink: default-ink label, underlined at rest, Darker Pink on hover and press; for a page or region with many links, and on grey or Vivid Pink at 5%
 *   <aha-button variant="primary" type="submit">Get started</aha-button>   // submits (or with type="reset" resets) its <form>; Enter in a text field submits too, with validation
 *   <aha-button variant="primary" surface="brand">Sign up</aha-button>   // on a Vivid Pink surface: the focus ring turns white with a Vivid Pink gap
 *   <aha-button variant="tertiary" icon-only size="sm" aria-label="Page 2" aria-current="page">2</aha-button>   // aria-current, aria-pressed, aria-expanded and the other state attributes on the host reach the inner button
 *   <aha-button variant="secondary" pressed>Bold</aha-button>   // a toggle that is on: drawn in the variant's press state and announced as pressed; pressed="false" is the off toggle (aria-pressed="false", rest look); an author aria-pressed wins
 *   <aha-button variant="primary">Next<aha-icon slot="icon-end" name="system-arrow-right" size="16" decorative></aha-icon></aha-button>   // a trailing glyph after the label (slot="icon-end"), the leading one is slot="icon"
 *   <aha-button variant="primary" size="touch" block wrap>Zertifikat herunterladen und mit Ihrem Team teilen</aha-button>   // wrap: a label you cannot keep short (a translated action on a phone) goes onto two or more lines and the button grows from the size's own height; a one-line label renders exactly as without it. Ignored by icon-only and size inline
 *   button.focus();   // the shadow root delegates focus, and a variant or size change keeps it
 *
 * ONE element, shadow-DOM CSS, themed only by --aha-* tokens → identical in React and Vue,
 * and outside any app. Zero dependencies (no Lit). Built to the DS V3 Button spec
 * (Figma node 56611-11049), recoloured by the 2026-10-07 colour rules: primary #E70E68 / hover #DB005B / label #FFFFFF, pale-pink
 * secondary & tertiary hover/active with a Vivid Pink label, subtle elevation, icon 16px. Status carries no hue: danger renders exactly as secondary
 * (the name is kept so callers keep working) and positive (Upgrade, encourage) is Vivid Pink like primary.
 * Keyboard focus draws a 2px solid ring outside a 2px gap in Vivid Pink; the ring is an outline, so a box-shadow set on the button (elevation, ::part(button)) cannot hide it.
 *
 * Colours bind to the NAMED button semantic-token layer (--aha-button-*), a definition-layer
 * indirection over the core tokens (e.g. --aha-button-primary-bg: var(--aha-color-primary)), so
 * button theming can move independently of the core palette. Each var() keeps the same effective
 * fallback → the render is byte-identical to the raw --aha-btn-* seeds.
 */
import { SHORTCUT_CHIP_STYLE, fillShortcutChip } from './shortcut-key.js';

const STYLE = `
  :host{ display:inline-block; font-family:var(--aha-deck-font, var(--aha-font-product,"Plus Jakarta Sans",sans-serif)) }
  :host([block]){ display:block }
  :host([hidden]){ display:none !important }
  :host([surface=brand]){ --aha-button-focus-ring:var(--aha-white,#FFFFFF); --aha-button-focus-gap:var(--aha-vivid-pink-100,#E70E68) }
  button{
    font-family:inherit; font-weight:600; font-size:14px; line-height:1;
    display:inline-flex; align-items:center; justify-content:center; gap:8px; width:100%; box-sizing:border-box;
    height:36px; padding:0 16px; border:1px solid transparent; border-radius:var(--aha-radius-default,8px);
    background:var(--aha-button-default-bg,#FFFFFF); color:var(--aha-button-default-text,#1A1A1A); border-color:var(--aha-button-default-border,#E3E3E3);
    cursor:pointer; white-space:nowrap; user-select:none; text-decoration:none; transition-property:background,border-color,box-shadow,color,text-decoration-color; transition-duration:var(--aha-motion-mid,.2s); transition-timing-function:var(--aha-ease-in-out,cubic-bezier(0.645,0.045,0.355,1)) }
  ::slotted([slot=icon]), ::slotted([slot=icon-end]){ display:inline-flex; line-height:0; width:16px; height:16px }
  .spin{ flex:none; width:16px; height:16px; animation:aha-spin .35s linear infinite }
  @keyframes aha-spin{ to{ transform:rotate(360deg) } }
  @media (prefers-reduced-motion: reduce){ button{ transition:none } }
  :host([size=xs]) button{ height:20px; padding:0; border-radius:var(--aha-radius-sm,6px); font-size:14px }
  :host([size=sm]) button{ height:28px; padding:0 8px; border-radius:var(--aha-radius-xs,4px); font-size:14px }
  :host([size=md]) button{ height:36px; padding:0 16px; border-radius:var(--aha-radius-default,8px); font-size:14px }
  :host([size=lg]) button{ height:40px; padding:0 20px; border-radius:var(--aha-radius-default,8px); font-size:16px }
  :host([size=xl]) button{ height:52px; padding:0 var(--aha-space-28,28px); border-radius:var(--aha-radius-lg,12px); font-size:16px }
  :host([size=touch]) button{ height:48px; padding:0 var(--aha-space-24,24px); border-radius:var(--aha-radius-default,8px); font-size:16px }
  :host([size=inline][variant=text-link]){ display:inline; font-family:inherit; --aha-text-link-decoration:underline }
  :host([size=inline][variant=text-link]) button{ display:inline; width:auto; height:auto; padding:0; border:0; background:none; font:inherit; font-weight:400; white-space:normal; text-align:start; user-select:text; vertical-align:baseline; border-radius:var(--aha-radius-xs,4px) }
  :host([size=inline][variant=text-link]) .spin, :host([size=inline][variant=text-link]) slot[name=icon], :host([size=inline][variant=text-link]) slot[name=icon-end], :host([size=inline][variant=text-link]) .shortcut{ display:none }
  :host([icon-only]) button{ padding:0; gap:0; width:36px }
  :host([icon-only][size=xs]) button{ width:20px }
  :host([icon-only][size=xs]) ::slotted(aha-icon){ display:inline-flex; line-height:0 }
  :host([icon-only][size=xs][corner]){ flex:0 0 auto; align-self:flex-start; display:inline-flex; line-height:0;
    margin-block:calc((var(--aha-close-line-height, 21px) - var(--aha-space-20, 20px)) / 2 - 2.5px) 0; /* ds-lint-allow: spacing (2.5px: the ✕ centre sits above the first line centre, off the space scale) */
    margin-inline-start:auto;
    margin-inline-end:calc(var(--aha-close-inset, calc(var(--aha-close-container-padding, var(--aha-space-2, 2px)) - var(--aha-space-2, 2px))) - var(--aha-close-container-padding, var(--aha-space-2, 2px))) }
  :host([icon-only][size=sm][corner][variant=tertiary-deck]), :host([icon-only][size=sm][corner][variant=secondary-deck]){ flex:0 0 auto; align-self:flex-start; display:inline-flex; line-height:0;
    margin-block:calc((var(--aha-close-line-height, 21px) - var(--aha-space-28, 28px)) / 2) 0;
    margin-inline-start:auto;
    margin-inline-end:calc(var(--aha-close-inset, calc(var(--aha-close-container-padding, var(--aha-space-2, 2px)) - var(--aha-space-2, 2px))) - var(--aha-close-container-padding, var(--aha-space-2, 2px))) }
  :host([icon-only][size=sm]) button{ width:28px } :host([icon-only][size=md]) button{ width:36px }
  :host([icon-only][size=lg]) button{ width:40px }
  :host([icon-only][size=xl]) button{ width:52px }
  :host([icon-only][size=touch]) button{ width:48px }
  :host([variant=primary]) button{ background:var(--aha-button-primary-bg,#E70E68); border-color:var(--aha-button-primary-border,var(--aha-button-primary-bg,#E70E68)); color:var(--aha-button-primary-text,#FFFFFF); box-shadow:var(--aha-button-elevate-primary,0 2px 0 0 rgba(0,0,0,.04)) }
  :host([variant=primary]:not([disabled])) button:hover{ background:var(--aha-button-primary-bg-hover,#DB005B); border-color:var(--aha-button-primary-border,var(--aha-button-primary-bg-hover,#DB005B)); box-shadow:var(--aha-button-elevate-primary-hover,0 4px 12px rgba(231,14,104,.32)) }
  :host([variant=primary]:not([disabled])) button:active, :host([variant=primary][pressed]:not([pressed=false]):not([disabled])) button{ background:var(--aha-button-primary-bg-press,#DB005B); border-color:var(--aha-button-primary-border,var(--aha-button-primary-bg-press,#DB005B)); box-shadow:var(--aha-button-elevate-primary,0 2px 0 0 rgba(0,0,0,.04)) }
  :host([variant=secondary]) button, :host([variant=danger]) button{ box-shadow:var(--aha-button-elevate-secondary,0 2px 0 0 rgba(0,0,0,.016)) }
  :host([variant=secondary]:not([disabled])) button:hover, :host([variant=danger]:not([disabled])) button:hover{ background:var(--aha-button-default-bg,#FFFFFF); box-shadow:inset 0 0 0 100vmax var(--aha-button-default-bg-hover,#E70E680D), var(--aha-button-elevate-secondary,0 2px 0 0 rgba(0,0,0,.016)); border-color:var(--aha-button-default-border-hover,#E70E68); color:var(--aha-button-default-text-hover,var(--aha-text-link-hover,#DB005B)) }
  :host([variant=secondary]:not([disabled])) button:active, :host([variant=danger]:not([disabled])) button:active, :host([variant=secondary][pressed]:not([pressed=false]):not([disabled])) button, :host([variant=danger][pressed]:not([pressed=false]):not([disabled])) button{ background:var(--aha-button-default-bg,#FFFFFF); box-shadow:inset 0 0 0 100vmax var(--aha-button-default-bg-hover,#E70E680D), var(--aha-button-elevate-secondary,0 2px 0 0 rgba(0,0,0,.016)); border-color:var(--aha-button-default-border-press,#DB005B); color:var(--aha-button-default-text-hover,var(--aha-text-link-hover,#DB005B)) }
  :host([variant=secondary-deck]) button{ background:var(--aha-white,#fff); border-color:color-mix(in srgb, var(--aha-text-default,#1A1A1A) 10%, transparent); color:var(--aha-text-default,#1A1A1A); box-shadow:var(--aha-button-elevate-secondary,0 2px 0 0 rgba(0,0,0,.016)) }
  :host([variant=secondary-deck]) button:not(:disabled):hover{ background:color-mix(in srgb, var(--aha-text-default,#1A1A1A) 5%, var(--aha-white,#fff)) }
  :host([variant=secondary-deck]) button:not(:disabled):active, :host([variant=secondary-deck][pressed]:not([pressed=false])) button:not(:disabled){ background:color-mix(in srgb, var(--aha-text-default,#1A1A1A) 10%, var(--aha-white,#fff)) }
  :host([variant=tertiary-deck]) button{ background:transparent; border-color:transparent; color:var(--aha-deck-ink,var(--aha-text-default,#1A1A1A)) }
  :host([variant=tertiary-deck]) button:not(:disabled):hover{ background:color-mix(in srgb, var(--aha-deck-ink,var(--aha-text-default,#1A1A1A)) 5%, transparent) }
  :host([variant=tertiary-deck]) button:not(:disabled):active, :host([variant=tertiary-deck][pressed]:not([pressed=false])) button:not(:disabled){ background:color-mix(in srgb, var(--aha-deck-ink,var(--aha-text-default,#1A1A1A)) 10%, transparent) }
  :host([variant=tertiary-deck][icon-only][size=sm]) button{ color:var(--aha-deck-ink-secondary,color-mix(in srgb, var(--aha-deck-ink,var(--aha-text-default,#1A1A1A)) 76%, transparent)) }
  :host([variant=tertiary-deck][icon-only][size=sm]:not([disabled])) button:hover, :host([variant=tertiary-deck][icon-only][size=sm]:not([disabled])) button:active, :host([variant=tertiary-deck][icon-only][size=sm][pressed]:not([pressed=false]):not([disabled])) button{ color:var(--aha-deck-ink,var(--aha-text-default,#1A1A1A)) }
  :host([variant=tertiary-deck][icon-only][size=md]) button{ position:relative }
  :host([variant=tertiary][icon-only][size=xs][corner]) button{ position:relative }
  :host([variant=tertiary][icon-only][size=xs][corner]) button::before{ content:""; position:absolute; inset:-7px } /* 1px border + 7px = 32px hit box around the 20px square */
  :host([variant=tertiary-deck][icon-only][size=md]) button::before{ content:""; position:absolute; inset:-5px } /* 1px border + 5px = 44px hit box around the 36px square */
  :host([variant=tertiary-deck][icon-only][size=md][sheet]) button{ color:var(--aha-icon-muted,#8A8A8A) }
  :host([variant=tertiary-deck][icon-only][size=md][sheet]:not([disabled])) button:hover, :host([variant=tertiary-deck][icon-only][size=md][sheet]:not([disabled])) button:active, :host([variant=tertiary-deck][icon-only][size=md][sheet][pressed]:not([pressed=false]):not([disabled])) button{ color:var(--aha-text-default,#1A1A1A); background:var(--aha-bg-hover,#F7F7F7) }
  :host([variant=tertiary]) button{ background:transparent; border-color:transparent; color:var(--aha-text-default,#1A1A1A) }
  :host([variant=tertiary]:not([disabled])) button:hover{ background:var(--aha-button-ghost-bg-hover,#E70E680D); color:var(--aha-button-default-text-hover,var(--aha-text-link-hover,#DB005B)) }
  :host([variant=tertiary]:not([disabled])) button:active, :host([variant=tertiary][pressed]:not([pressed=false]):not([disabled])) button{ background:var(--aha-button-ghost-bg-press,#E70E680D); color:var(--aha-button-default-text-hover,var(--aha-text-link-hover,#DB005B)) }
  :host([variant=tertiary][icon-only][size=xs]) button{ color:var(--aha-icon-muted,#8A8A8A) }
  :host([variant=tertiary][icon-only][size=xs]:not([disabled])) button:hover, :host([variant=tertiary][icon-only][size=xs]:not([disabled])) button:active, :host([variant=tertiary][icon-only][size=xs][pressed]:not([pressed=false]):not([disabled])) button{ color:var(--aha-text-default,#1A1A1A); background:var(--aha-bg-hover,#F7F7F7) }
  :host([variant=link]) button{ background:transparent; border-color:transparent; color:var(--aha-text-link,#DB005B); font-weight:400; padding:0 4px; text-decoration:underline }
  :host([variant=link]:not([disabled])) button:hover{ color:var(--aha-text-link-hover,#DB005B); text-decoration:underline }
  :host([variant=positive]) button{ background:var(--aha-button-positive-bg,#E70E68); border-color:var(--aha-button-positive-bg,#E70E68); color:var(--aha-button-positive-text,#FFFFFF); box-shadow:var(--aha-button-elevate-primary,0 2px 0 0 rgba(0,0,0,.04)) }
  :host([variant=positive]:not([disabled])) button:hover{ background:var(--aha-button-positive-bg-hover,#DB005B); border-color:var(--aha-button-positive-bg-hover,#DB005B); box-shadow:var(--aha-button-elevate-primary-hover,0 4px 12px rgba(231,14,104,.32)) }
  :host([variant=positive]:not([disabled])) button:active, :host([variant=positive][pressed]:not([pressed=false]):not([disabled])) button{ background:var(--aha-button-positive-bg-press,#DB005B); border-color:var(--aha-button-positive-bg-press,#DB005B); box-shadow:var(--aha-button-elevate-primary,0 2px 0 0 rgba(0,0,0,.04)) }
  :host([variant=primary-alt]) button{ background:var(--aha-button-primary-bg,#E70E68); border-color:var(--aha-button-primary-bg,#E70E68); color:var(--aha-button-primary-text,#FFFFFF) }
  :host([variant=primary-alt]:not([disabled])) button:hover{ background:var(--aha-button-primary-bg-hover,#DB005B); border-color:var(--aha-button-primary-bg-hover,#DB005B) }
  :host([variant=primary-alt]:not([disabled])) button:active, :host([variant=primary-alt][pressed]:not([pressed=false]):not([disabled])) button{ background:var(--aha-button-primary-bg-press,#DB005B); border-color:var(--aha-button-primary-bg-press,#DB005B) }
  :host([variant=text]) button{ background:var(--aha-button-default-bg,#FFFFFF); border-color:transparent; color:var(--aha-text-secondary,#4A4A4A); font-weight:400 }
  :host([variant=text]:not([disabled])) button:hover{ background:var(--aha-gray-40,#E3E3E3) }
  :host([variant=text]:not([disabled])) button:active, :host([variant=text][pressed]:not([pressed=false]):not([disabled])) button{ background:var(--aha-gray-50,#D4D4D4) }
  :host([variant=text-link][tone=ink]){ --aha-text-link:var(--aha-text-default,#1A1A1A); --aha-text-link-decoration:underline }
  :host([variant=text-link]) button{ background:transparent; border-color:transparent; color:var(--aha-text-link,#DB005B); font-weight:400; text-decoration:var(--aha-text-link-decoration,none) }
  :host([variant=text-link]:not([disabled])) button:hover, :host([variant=text-link]:not([disabled])) button:focus-visible{ color:var(--aha-text-link-hover,#DB005B); text-decoration:underline }
  :host([variant=text-link]:not([disabled])) button:active, :host([variant=text-link][pressed]:not([pressed=false]):not([disabled])) button{ color:var(--aha-color-primary-active,#DB005B); text-decoration:underline }
  :host([disabled]) button{ cursor:not-allowed; background:var(--aha-button-disabled-bg,#E3E3E3); border-color:var(--aha-button-disabled-bg,#E3E3E3); color:var(--aha-button-disabled-text,#B5B5B5); box-shadow:none }
  :host([disabled][variant=tertiary]) button, :host([disabled][variant=link]) button,
  :host([disabled][variant=text]) button, :host([disabled][variant=text-link]) button{ background:transparent; border-color:transparent }
  :host([disabled][variant=tertiary][icon-only][size=xs]) button{ color:var(--aha-button-disabled-text,#B5B5B5); background:transparent }
  :host([loading]) button{ cursor:progress }
  :host(:not([loading])) .spin, :host([loading]) slot[name=icon]{ display:none }
  :host([variant]:not([disabled])) button:focus-visible{ outline:var(--aha-button-focus-outline,2px solid var(--aha-button-focus-ring,#E70E68)); outline-offset:var(--aha-button-focus-outline-offset,2px); box-shadow:0 0 0 2px var(--aha-button-focus-gap,var(--aha-bg-base,#FFFFFF)) }
  :host([variant=secondary]:not([disabled])) button:focus-visible:is(:hover,:active), :host([variant=danger]:not([disabled])) button:focus-visible:is(:hover,:active), :host([variant=secondary][pressed]:not([pressed=false]):not([disabled])) button:focus-visible, :host([variant=danger][pressed]:not([pressed=false]):not([disabled])) button:focus-visible{ box-shadow:inset 0 0 0 100vmax var(--aha-button-default-bg-hover,#E70E680D), 0 0 0 2px var(--aha-button-focus-gap,var(--aha-bg-base,#FFFFFF)) }
  :host([variant=secondary-deck]:not([disabled])) button:focus-visible, :host([variant=tertiary-deck]:not([disabled])) button:focus-visible{ box-shadow:none }
  :host([disabled][variant=secondary-deck]) button{ background:var(--aha-white,#fff); border-color:color-mix(in srgb, var(--aha-text-default,#1A1A1A) 10%, transparent); color:color-mix(in srgb, var(--aha-text-default,#1A1A1A) 45%, transparent) }
  :host([disabled][variant=tertiary-deck]) button{ background:transparent; border-color:transparent; color:color-mix(in srgb, var(--aha-deck-ink,var(--aha-text-default,#1A1A1A)) 45%, transparent) }
  :host([disabled][variant=tertiary-deck][icon-only][size=sm]) button{ color:color-mix(in srgb, var(--aha-deck-ink,var(--aha-text-default,#1A1A1A)) 45%, transparent) }
  :host([disabled][variant=tertiary-deck][icon-only][size=md][sheet]) button{ color:var(--aha-button-disabled-text,#B5B5B5) }
  :host([loading][icon-only][variant=secondary-deck]) slot:not([name]), :host([loading][icon-only][variant=tertiary-deck]) slot:not([name]){ display:none }
  :host([size=lg][shortcut]:not([shortcut=""]):not([icon-only])) button{ padding-inline-end:var(--aha-space-8,8px) }
  :host([icon-only]) .shortcut, :host([icon-only]) slot[name=icon-end]{ display:none }
  :host([wrap]:not([icon-only]):not([size=inline])){ max-width:100% }
  :host([wrap]:not([icon-only]):not([size=inline])) button{ height:auto; min-height:36px; padding-block:var(--aha-space-8,8px); white-space:normal; overflow-wrap:break-word; line-height:1.25; text-align:center }
  :host([wrap][size=xs]:not([icon-only])) button{ min-height:20px; padding-block:0 }
  :host([wrap][size=sm]:not([icon-only])) button{ min-height:28px; padding-block:var(--aha-space-4,4px) }
  :host([wrap][size=md]:not([icon-only])) button{ min-height:36px }
  :host([wrap][size=lg]:not([icon-only])) button{ min-height:40px }
  :host([wrap][size=xl]:not([icon-only])) button{ min-height:52px }
  :host([wrap][size=touch]:not([icon-only])) button{ min-height:48px }
  :host([wrap]:not([icon-only]):not([size=inline])) ::slotted([slot=icon]), :host([wrap]:not([icon-only]):not([size=inline])) ::slotted([slot=icon-end]), :host([wrap]:not([icon-only]):not([size=inline])) .shortcut{ flex:none }
  :host([wrap]:not([icon-only]):not([size=inline])) .shortcut{ margin-block:calc(-1 * var(--aha-space-8,8px)) }
  :host([wrap][size=sm]:not([icon-only])) .shortcut{ margin-block:calc(-1 * var(--aha-space-4,4px)) }
  :host([wrap][size=xs]:not([icon-only])) .shortcut{ margin-block:0 }
  :host([variant=primary]) .shortcut, :host([variant=primary-alt]) .shortcut, :host([variant=positive]) .shortcut{ background:var(--aha-button-primary-shortcut-bg,rgba(0,0,0,.2)) }
  :host([disabled]) .shortcut{ background:color-mix(in srgb, currentColor 16%, transparent) }
`;
// The link form draws the same rules on an <a>: the selectors name the inner element by tag.
// `:disabled` on the host also matches a disabled ancestor <fieldset>, which the attribute selector cannot see.
const withAncestorDisabled = (css) => css.replace(/\[disabled\]/g, ':is([disabled],:disabled)');
const HOST_STYLE = withAncestorDisabled(STYLE);
const LINK_STYLE = STYLE.replace(/([\s)])button(?=[{:\s,.])/g, '$1a');
const SPINNER = '<svg class="spin" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="28" stroke-dashoffset="10"/></svg>'; // ds-lint-allow: svg (animated loading spinner — motion chrome, not a static catalogue glyph)

// ds-lint-allow: motion (the aria state attributes patch the inner button in place, they never rebuild the subtree)
const FORWARDED_STATE = ['aria-disabled', 'aria-expanded', 'aria-controls', 'aria-pressed', 'aria-haspopup', 'aria-current', 'aria-keyshortcuts', 'aria-roledescription', 'aria-description', 'aria-busy'];
const REDRAWN = ['disabled', 'loading', 'aria-label', 'href', 'target', 'rel'];
const IMPLICIT_SUBMIT_INPUT_TYPES = new Set(['text', 'search', 'url', 'tel', 'email', 'password', 'date', 'month', 'week', 'time', 'datetime-local', 'number']);
const isNativeSubmitButton = (element) => (element.localName === 'button' && (element.getAttribute('type') || 'submit').toLowerCase() === 'submit') || (element.localName === 'input' && /^(?:submit|image)$/i.test(element.type));

export class AhaButton extends HTMLElement {
  static get formAssociated() { return true; }
  static get observedAttributes() { return ['variant', 'size', 'disabled', 'loading', 'block', 'icon-only', 'aria-label', 'aria-labelledby', 'aria-describedby', 'aria-disabled', 'aria-expanded', 'aria-controls', 'aria-pressed', 'aria-haspopup', 'aria-current', 'aria-keyshortcuts', 'aria-roledescription', 'aria-description', 'aria-busy', 'pressed', 'shortcut', 'href', 'target', 'rel', 'type']; }
  constructor() {
    super();
    // jsdom's attachInternals() has no form API (setFormValue, labels, form); treat it as unsupported
    const internals = typeof this.attachInternals === 'function' ? this.attachInternals() : null;
    this._internals = internals && typeof internals.setFormValue === 'function' ? internals : null;
    this._onFormEnter = (event) => this._submitOnEnter(event);
    // Capture phase on the host runs ahead of its bubble listeners, even ones added before the element upgraded.
    for (const type of ['click', 'dblclick']) {
      this.addEventListener(type, (event) => {
        if (!this.hasAttribute('loading')) return;
        event.preventDefault();
        event.stopImmediatePropagation();
      }, true);
    }
  }
  get form() { return this._formOwner(); }
  connectedCallback() {
    if (!this.hasAttribute('variant')) this.setAttribute('variant', 'secondary');
    if (!this.hasAttribute('size')) this.setAttribute('size', 'lg');
    if (!this.shadowRoot) this.attachShadow({ mode: 'open', delegatesFocus: true });
    this._render();
    this._listenForImplicitSubmit();
  }
  disconnectedCallback() { this._listenForImplicitSubmit(); }
  formAssociatedCallback() { this._listenForImplicitSubmit(); }
  _formOwner() { return this._internals ? this._internals.form : this.closest('form'); }
  _isSubmit() { return (this.getAttribute('type') || '').toLowerCase() === 'submit'; }
  // A form-associated custom element is never the form's default button, so Enter in a field would not submit: listen on the form instead.
  _listenForImplicitSubmit() {
    const form = this.isConnected && this._isSubmit() ? this._formOwner() : null;
    if (form === this._enterForm) return;
    if (this._enterForm) this._enterForm.removeEventListener('keydown', this._onFormEnter);
    this._enterForm = form;
    if (form) form.addEventListener('keydown', this._onFormEnter);
  }
  _submitOnEnter(event) {
    if (event.key !== 'Enter' || event.isComposing || event.keyCode === 229 || event.defaultPrevented) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const field = event.target;
    if (!(field instanceof HTMLInputElement) || !IMPLICIT_SUBMIT_INPUT_TYPES.has(field.type)) return;
    const form = this._enterForm;
    if (field.form !== form) return;
    const defaultButton = [...form.elements].find((element) => isNativeSubmitButton(element) || (element instanceof AhaButton && element._isSubmit()));
    if (defaultButton !== this) return;
    event.preventDefault();
    if (this._isDisabled() || this.hasAttribute('loading')) return;
    form.requestSubmit();
  }
  // variant, size, block and icon-only only drive :host() CSS, so they leave the inner button (and its keyboard focus) alone
  attributeChangedCallback(name) {
    if (!this._button) return;
    if (name === 'type') this._listenForImplicitSubmit();
    else if (name === 'shortcut') fillShortcutChip(this._shortcut, this.getAttribute('shortcut'));
    else if (name === 'aria-describedby') this._forwardDescription();
    else if (name === 'aria-labelledby') this._forwardLabelledBy();
    else if (FORWARDED_STATE.includes(name) || name === 'pressed') this._forwardState();
    else if (REDRAWN.includes(name)) this._update();
    if (name === 'loading') this._forwardState();
  }
  formDisabledCallback(disabled) {
    this._fieldsetDisabled = Boolean(disabled);
    if (this.shadowRoot) this._render();
  }
  _isDisabled() { return this.hasAttribute('disabled') || Boolean(this._fieldsetDisabled); }
  _isInert() { return this._isDisabled() || this.hasAttribute('loading'); }
  _innerTag() { return this.hasAttribute('href') && !this._isInert() ? 'a' : 'button'; }
  _update() {
    if (this._innerTag() !== this._button.localName) { this._render(); return; }
    const aria = this.getAttribute('aria-label');
    if (aria === null) this._button.removeAttribute('aria-label'); else this._button.setAttribute('aria-label', aria);
    if (this._button.localName === 'a') {
      for (const name of ['href', 'target', 'rel']) {
        const value = this.getAttribute(name);
        if (value === null) this._button.removeAttribute(name); else this._button.setAttribute(name, value);
      }
    } else this._button.toggleAttribute('disabled', this._isDisabled());
  }
  _forwardDescription() {
    // an id cannot cross into the shadow root, so the ids are resolved here and handed over as elements
    const root = this.getRootNode();
    const ids = (this.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
    const elements = root.getElementById ? ids.map((id) => root.getElementById(id)).filter(Boolean) : [];
    if ('ariaDescribedByElements' in this._button) this._button.ariaDescribedByElements = elements.length ? elements : null;
  }
  _forwardLabelledBy() {
    const root = this.getRootNode();
    const ids = (this.getAttribute('aria-labelledby') || '').split(/\s+/).filter(Boolean);
    const elements = root.getElementById ? ids.map((id) => root.getElementById(id)).filter(Boolean) : [];
    if ('ariaLabelledByElements' in this._button) this._button.ariaLabelledByElements = elements.length ? elements : null;
  }
  _forwardState() {
    for (const name of FORWARDED_STATE) {
      const value = this.getAttribute(name);
      if (value === null) this._button.removeAttribute(name); else this._button.setAttribute(name, value);
    }
    if (this.hasAttribute('loading') && !this.hasAttribute('aria-busy')) this._button.setAttribute('aria-busy', 'true');
    const pressed = this.getAttribute('pressed');
    if (pressed !== null && !this.hasAttribute('aria-pressed')) this._button.setAttribute('aria-pressed', pressed === 'false' ? 'false' : 'true');
    // an id cannot cross into the shadow root, so aria-controls is handed over as elements
    const root = this.getRootNode();
    const ids = (this.getAttribute('aria-controls') || '').split(/\s+/).filter(Boolean);
    const elements = root.getElementById ? ids.map((id) => root.getElementById(id)).filter(Boolean) : [];
    if ('ariaControlsElements' in this._button) this._button.ariaControlsElements = elements.length ? elements : null;
  }
  _render() {
    const disabled = this._isDisabled();
    const aria = this.getAttribute('aria-label');
    const isLink = this._innerTag() === 'a';
    const hadFocus = Boolean(this._button) && this.shadowRoot.activeElement === this._button;
    const escapeAttribute = (value) => value.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
    const linkAttributes = isLink ? ['href', 'target', 'rel'].filter((name) => this.hasAttribute(name)).map((name) => ` ${name}="${escapeAttribute(this.getAttribute(name))}"`).join('') : '';
    const tag = isLink ? 'a' : 'button';
    this.shadowRoot.innerHTML =
      `<style>${isLink ? LINK_STYLE : HOST_STYLE}${SHORTCUT_CHIP_STYLE}</style><${tag} part="button"${linkAttributes}${disabled ? ' disabled' : ''}${aria ? ` aria-label="${escapeAttribute(aria)}"` : ''}>${SPINNER}<slot name="icon"></slot><slot></slot><slot name="icon-end"></slot><kbd class="shortcut" part="shortcut" aria-hidden="true" hidden></kbd></${tag}>`;
    this._shortcut = this.shadowRoot.querySelector('.shortcut');
    fillShortcutChip(this._shortcut, this.getAttribute('shortcut'));
    this._button = this.shadowRoot.querySelector(tag);
    this._forwardDescription();
    this._forwardLabelledBy();
    this._forwardState();
    if (hadFocus) this._button.focus({ preventScroll: true });
    this._button.addEventListener('click', (e) => {
      if (this._isInert()) { e.preventDefault(); e.stopImmediatePropagation(); return; }
      const type = this.getAttribute('type');
      const form = (type === 'submit' || type === 'reset') && this._formOwner();
      if (!form) return;
      setTimeout(() => {
        if (e.defaultPrevented) return;
        if (type === 'submit') form.requestSubmit();
        else form.reset();
      }, 0);
    });
  }
}
export function defineAhaButton(tag = 'aha-button') {
  if (typeof customElements !== 'undefined' && !customElements.get(tag)) customElements.define(tag, AhaButton);
}
if (typeof window !== 'undefined') defineAhaButton();
export default { AhaButton, defineAhaButton };
