// @ahaslides-product/design/tokens — the canonical design tokens (generated from tokens.canonical.json).
export const tokens = {
  "$about": "R1 — the single canonical token set for the AhaSlides design-system-for-agents. Resolved from two disagreeing sources; see TOKENS.canonical.md for the ledger.",
  "$precedence": "MEASURED component-standard contract.json (what ships) > DS EXPORT (brand/identity/palette, Brian's stated SoT) > aha-design SKILL data (rules/format). Non-canonical skill bolt-ons (Tailwind neutrals, black-alpha text) discarded.",
  "color": {
    "$colourRules": "Colour rules of 7 October 2026 (brand guideline v8) override the DS V3 values below: Vivid Pink #E70E68 is the one primary, Darker Pink #DB005B is hover and press, Vivid Pink at 5% (#E70E680D, about #FEF3F7 on white) is light hover and selected backgrounds, status (success, warning, error, info) is the default ink with an icon, never red, amber, green or blue (the tokens alias textDefault, so they cannot drift from it), and links are Darker Pink (textLink aliases vividPink.dark, which reaches 4.5 to 1 on white, the alert grey and Vivid Pink at 5%; textLinkHover aliases primaryHover and adds the underline). Black is #1A1A1A: primitives.black aliases primitives.gray.100, bgDark aliases primitives.black and bgDarkRaised is gray.95 #303030, one step above it; pure black #000000 is never a solid token value, only a transparency (bgOverlay, the inkA alphas, shadows). The only other colour tokens are primitives.logoPurple #6A1EBB, for the logo alone, primitives.g2Orange #FF492C, G2's own brand colour, for the stars of a G2 rating badge on hover and focus alone (colour rules 2.6c), and the correct and wrong answer pair under answer, for marking an answer correct or wrong and nothing else (colour rules section 11); the DS V3 hue ramps (purple, pink, teal, coral, red, yellow, indigo, soft indigo, lavender) and the 13 brand slots are removed, and standards.mjs fails any colour token that is not on the allowed list.",
    "$source": "Full color system, transcribed from the DS-EXPORT (palette.css + semantic.css), which is 'verbatim from the Figma DS V3 Variable collections'. Verified 2026-09-08. Two corrections applied per Brian: bgContainerDisabled gray-40→gray-30 (Figma bg-container-disabled); checkboxBorder off-palette #B4BCCF→gray-50 #D4D4D4.",
    "primary": "#E70E68",
    "primaryHover": "#DB005B",
    "primaryActive": "#DB005B",
    "success": "#1A1A1A",
    "warning": "#1A1A1A",
    "error": "#1A1A1A",
    "info": "#1A1A1A",
    "textDefault": "#1A1A1A",
    "textSecondary": "#4A4A4A",
    "textTertiary": "#616161",
    "textPlaceholder": "#616161",
    "textDisabled": "#B5B5B5",
    "textInverse": "#FFFFFF",
    "textLink": "#DB005B",
    "textLinkHover": "#DB005B",
    "textPrimaryInk": "#4A4A4A",
    "textPositive": "#1A1A1A",
    "textNegative": "#1A1A1A",
    "textWarning": "#1A1A1A",
    "borderDefault": "#E3E3E3",
    "borderInput": "#D4D4D4",
    "borderSecondary": "#F1F1F1",
    "borderStrong": "#D4D4D4",
    "borderDisabled": "#EBEBEB",
    "borderHover": "#E70E68",
    "borderActive": "#DB005B",
    "borderError": "#1A1A1A",
    "borderSuccess": "#1A1A1A",
    "borderWarning": "#1A1A1A",
    "borderInfo": "#1A1A1A",
    "checkboxBorder": "#D4D4D4",
    "focus": "#E70E68",
    "focusRingSoft": "rgba(231,14,104,.3)",
    "bgBase": "#FFFFFF",
    "bgContainer": "#FFFFFF",
    "bgContainerSecondary": "#F7F7F7",
    "bgContainerDisabled": "#F1F1F1",
    "bgElevated": "#FFFFFF",
    "bgLayout": "#F7F7F7",
    "bgAccent": "#E70E680D",
    "bgInformative": "#FFFFFF",
    "bgHover": "#F7F7F7",
    "bgPositive": "#FFFFFF",
    "bgNegative": "#FFFFFF",
    "bgWarning": "#FFFFFF",
    "bgWarningSubtle": "#FFFFFF",
    "bgOverlay": "rgba(0,0,0,.4)",
    "bgDark": "#1A1A1A",
    "bgDarkRaised": "#303030",
    "iconDefault": "#4A4A4A",
    "iconStrong": "#1A1A1A",
    "iconMuted": "#8A8A8A",
    "iconDisabled": "#B5B5B5",
    "iconInverse": "#FFFFFF",
    "iconActive": "#E70E68",
    "button": {
      "$source": "DS V3 Button component (Figma node 56611-11049) — latest & authoritative per Brian. Supersedes the older export for hover/fg where they disagreed.",
      "primaryBg": "#E70E68",
      "primaryBgHover": "#DB005B",
      "primaryBgPress": "#DB005B",
      "primaryFg": "#FFFFFF",
      "secondaryBg": "#FFFFFF",
      "secondaryBgHover": "#E70E680D",
      "secondaryBorder": "#E3E3E3",
      "secondaryBorderHover": "#E70E68",
      "secondaryBorderPress": "#DB005B",
      "tertiaryBgHover": "#E70E680D",
      "tertiaryBgActive": "#E70E680D",
      "disabledBg": "#E3E3E3",
      "disabledFg": "#B5B5B5",
      "dangerBg": "#1A1A1A",
      "dangerBgHover": "#4A4A4A",
      "dangerBgPress": "#616161",
      "dangerRing": "#1A1A1A",
      "positiveBg": "#E70E68",
      "positiveBgHover": "#DB005B",
      "positiveBgPress": "#DB005B",
      "positiveFg": "#FFFFFF",
      "focusRing": "#E70E68",
      "focusRingSuccess": "#1A1A1A",
      "elevatePrimary": "0 2px 0 0 rgba(0,0,0,.04)",
      "elevatePrimaryHover": "0 4px 12px rgba(231,14,104,.32)",
      "elevateSecondary": "0 2px 0 0 rgba(0,0,0,.016)",
      "encourageBg": "#E70E68",
      "encourageBgHover": "#DB005B",
      "encourageBgPress": "#DB005B",
      "$note": "Colour rules 2026-10-07: primary Vivid Pink with a solid white label, Darker Pink on hover and press; secondary and tertiary hover Vivid Pink at 5% with a Vivid Pink border; status carries no colour: the danger button renders exactly as secondary (the dangerBg tokens remain for the dropdown danger item and antd), the success button variant is removed, positive (Upgrade, encourage) is Vivid Pink like primary; primary press is Darker Pink like hover but drops the hover shadow, since the guideline defines no press shade. Keyboard focus is a solid 2px ring outside a 2px gap (Vivid Pink), 4.51:1 and 17.4:1 against white."
    },
    "primitives": {
      "white": "#FFFFFF",
      "black": "#1A1A1A",
      "vividPink": {
        "5": "#E70E680D",
        "30": "#E70E684D",
        "100": "#E70E68",
        "dark": "#DB005B"
      },
      "logoPurple": "#6A1EBB",
      "g2Orange": "#FF492C",
      "gray": {
        "0": "#FFFFFF",
        "10": "#FDFDFD",
        "15": "#FAFAFA",
        "20": "#F7F7F7",
        "25": "#F3F3F3",
        "30": "#F1F1F1",
        "35": "#EBEBEB",
        "40": "#E3E3E3",
        "50": "#D4D4D4",
        "55": "#CCCCCC",
        "60": "#B5B5B5",
        "65": "#A8A8A8",
        "70": "#8A8A8A",
        "80": "#616161",
        "90": "#4A4A4A",
        "95": "#303030",
        "100": "#1A1A1A"
      }
    },
    "viz": {
      "$source": "Data-visualisation palette for <aha-chart>. Every value aliases ({color.…}) a colour token; generate.mjs emits var(--aha-…) in tokens.css and resolves hex in tokens.js. Brand charts use four colours in order (colour rules section 8): Vivid Pink for the main series, Vivid Pink at 30% for the second, dark grey #303030 for the third, light grey #A8A8A8 for the fourth; series 5 and 6 repeat the first two, so a chart past four series also separates them with a dashed line or pattern and a written label. Vivid Pink at 30% and light grey are faint on white, so every mark carries its value as text and a tooltip. Tints sit behind ink text: Vivid Pink at 5% for the pink series, light grey for the two grey series. Ink is textDefault, the inverse is textInverse, and neutral (Other, non-correct Pick Answer) is iconMuted. Secondary/tertiary text, axis, grid, track, hover and mark outlines use textSecondary, textTertiary, borderStrong, borderDefault, borderSecondary, bgHover and inkA10 inside the element. A deck-palette chart replaces the series with the deck's presentationColorPalette (customer content, exempt from the colour rules).",
      "ink": "#1A1A1A",
      "inkInverse": "#FFFFFF",
      "neutral": "#8A8A8A",
      "series": {
        "1": "#E70E68",
        "2": "#E70E684D",
        "3": "#303030",
        "4": "#A8A8A8",
        "5": "#E70E68",
        "6": "#E70E684D"
      },
      "tint": {
        "1": "#E70E680D",
        "2": "#E70E680D",
        "3": "#F7F7F7",
        "4": "#F7F7F7",
        "5": "#E70E680D",
        "6": "#E70E680D"
      }
    },
    "answer": {
      "$source": "Colour rules section 11 (the requester's round 18 mockup): one green and one red that mark an answer correct or wrong after a quiz reveal, on the presenting screen, the audience phone and the report, and nothing else: never status, alerts, validation, a rise or a fall, a button or decoration; in a chart only the correct answer's column of a quiz result, never any other series or column. correct and wrong are the solid colours for the tick or cross disc, a row edge and the correct chart column; the Tint5 and Tint30 steps are each colour at 5% and 30% flattened on white, for areas. Labels stay the default ink or white on a tint, never green or red text. standards.mjs allows these values at these paths only.",
      "correct": "#008A05",
      "wrong": "#C7401E",
      "correctTint5": "#F2F9F2",
      "correctTint30": "#B2DCB4",
      "wrongTint5": "#FCF5F4",
      "wrongTint30": "#EEC6BC"
    },
    "alpha": {
      "inkA10": "rgba(0,0,0,.1)",
      "inkA30": "rgba(0,0,0,.3)",
      "inkA50": "rgba(0,0,0,.5)",
      "inkA70": "rgba(0,0,0,.7)",
      "inkA90": "rgba(0,0,0,.9)",
      "whiteA0": "rgba(255,255,255,0)",
      "whiteA50": "rgba(255,255,255,.5)",
      "whiteA70": "rgba(255,255,255,.7)",
      "whiteA90": "rgba(255,255,255,.9)"
    },
    "$note": "Solid warm-gray text (export) chosen over the skill's black-alpha-of-indigo — alpha text is the dark-surface-invisible trap aha-design-antd itself warns about."
  },
  "font": {
    "product": "\"Plus Jakarta Sans\", \"Cairo\", -apple-system, \"Segoe UI\", Roboto, sans-serif",
    "display": "\"Plus Jakarta Sans\", \"Cairo\", -apple-system, \"Segoe UI\", Roboto, sans-serif",
    "secondary": "\"Plus Jakarta Sans\", \"Cairo\", -apple-system, \"Segoe UI\", Roboto, sans-serif",
    "mono": "Menlo, Monaco, monospace",
    "stylized": null,
    "$deprecated": "--aha-font-display and --aha-font-secondary are deprecated aliases of --aha-font-product: the font is Plus Jakarta Sans only (colour rule 2.4), and Nunito and Nunito Sans are no longer used. Use --aha-font-product.",
    "$scriptFallback": "Cairo is a script fallback, not a second brand face: Plus Jakarta Sans has no Arabic glyphs, so Latin text never reaches Cairo while Plus Jakarta Sans loads, and only Arabic text does. The DS does not load Cairo; an app that serves Arabic self-hosts it with an Arabic unicode-range. Without it the browser skips the name and Arabic uses the system face, as before.",
    "$note": "NO Inter. The export (SoT) declares Inter a Figma-local system face, 'not a brand face, not loaded'. The skill's Inter label rule is from a different Figma frame and is overruled. Load product self-hosted (aha-design-antd)."
  },
  "weight": {
    "regular": 400,
    "semibold": 600,
    "$note": "400/600 ONLY (design-owner decision 2026-09-14: 700 dropped from the product type scale — Display uses 600, not Bold). Export's unused 500 also removed. The sole remaining literal font-weight:700 is the MEASURED aha-tabs primary-tab active label (lib/aha-tabs.js) — a component-standard exception pending re-measure, not part of the scale."
  },
  "size": {
    "sm": 12,
    "default": 14,
    "l": 16,
    "h6": 18,
    "xl": 20,
    "h4": 24,
    "h3": 32,
    "h2": 40,
    "h1": 48,
    "display2": 56,
    "display1": 64,
    "$note": "18 (h6) added from skill; export's size-tiny 8px is spacing, not a text role — smallest text role is 10 (skill 'tiny')."
  },
  "lineHeight": {
    "tight": 1.2,
    "heading": 1.3,
    "body": 1.5,
    "normal": "normal",
    "$note": "Unitless RATIOS, not px. body 1.5 → 21px at 14 — matches the MEASURED shipped components (checkbox 21px). The export token file's px line-heights (22/28) are drift from what ships; export's --aha-lh-tight:8px is a bug, discarded."
  },
  "letterSpacing": {
    "headlines": "0px",
    "subheadings": "0.2px",
    "paragraph": "0.2px",
    "subtext": "0.3px"
  },
  "radius": {
    "xs": 4,
    "sm": 6,
    "default": 8,
    "lg": 12,
    "xl": 16,
    "pill": 999,
    "marketing": 20,
    "$note": "MEASURED wins: default=8 (button md / input / modal), card=12. Export MISLABELS default as 6 and lg as 8 — corrected. Export's radius-64 is off-scale (audit: likely 80) — see open items."
  },
  "controlHeight": {
    "root": 32,
    "sm": 24,
    "lg": 40,
    "button": {
      "sm": 28,
      "md": 36,
      "lg": 40,
      "xl": 52
    },
    "$note": "MEASURED wins: fields (Input/Select/DatePicker) inherit root 32 (sm 24 / lg 40); Button carries 28/36/40/52 via components.Button. Export specimen field heights (32/36/40) are drift."
  },
  "space": [
    0,
    2,
    4,
    6,
    8,
    10,
    12,
    14,
    16,
    20,
    24,
    28,
    32,
    36,
    40,
    44,
    48,
    56,
    60,
    64,
    68,
    80,
    96,
    100
  ],
  "sectionSpace": {
    "$note": "Website section spacing levels (guideline W2). One ladder 96, 64, 48, 32, 24, 16: each level is one step below the level above, and each smaller breakpoint moves every level one step down. desktop is the default; tablet applies when the nearest container is 767px or narrower, phone at 479px or narrower. Spacing inside a component is not a level.",
    "block": {
      "desktop": 96,
      "tablet": 64,
      "phone": 48
    },
    "header": {
      "desktop": 64,
      "tablet": 48,
      "phone": 32
    },
    "group": {
      "desktop": 48,
      "tablet": 32,
      "phone": 24
    },
    "item": {
      "desktop": 32,
      "tablet": 24,
      "phone": 16
    }
  },
  "webFrame": {
    "$note": "Website page frame (guideline W2, W3): the Navigation, every section and the Footer put their content in one frame, contentMax wide at most and centred, padded on each side by the gutter, so the logo, headings, text, buttons and images of every band line up on the Navigation's edges. A section box is max-width calc(contentMax + 2 * gutter) with gutter side padding. The gutter steps like sectionSpace: desktop is the default, tablet when the nearest container is 767px or narrower, phone at 479px or narrower.",
    "contentMax": 1280,
    "gutter": {
      "desktop": 32,
      "tablet": 24,
      "phone": 16
    }
  },
  "breakpoints": {
    "phone": 375,
    "tablet": 768,
    "desktop": 1280,
    "$note": "From the export README; export space.css omits 375 (internal export nit) — README value used."
  },
  "layout": {
    "contentMaxWidth": 1440,
    "tooltipMaxWidth": 280,
    "$note": "Default max-width for centred app content: the page/screen container caps here and centres with auto side margins (max-width:var(--aha-content-max-width); margin-inline:auto). 1440 is the DS V3 desktop content ceiling — one step above the 1280 desktop breakpoint. Consume via --aha-content-max-width."
  },
  "effect": {
    "$source": "Visual effects. blur.md is the frosted-glass backdrop blur behind translucent surfaces (chart tracks, chips, legend hover, mind-map controls), from the PRO38-69 chart mockup (--viz-backdrop-blur 20px). New token; px.",
    "blur": {
      "md": 20
    }
  },
  "viz": {
    "$source": "Chart geometry + deck ink mixes for <aha-chart>. Geometry aliases the spacing scale ({space.N}) where a step exists; barThickness 38 and plotHeight 260 have no step and stay literal. Type sizes come from the type scale (--aha-size-*), not viz tokens. mix.* apply only to deck-palette charts, where the greys must be derived from the deck's own text colour; brand charts use the semantic text/border/bg tokens. The exceptions are mix.dim and mix.fade, which apply on both palettes: dim (40) is the rest state of marks outside highlight-top and the text of an out-of-focus series, fade (15) is the mark of an out-of-focus series while another is hovered or focused, lighter than the 30% series so it cannot be mistaken for it.",
    "barThickness": 38,
    "barGap": 32,
    "columnWidth": 96,
    "columnGap": 28,
    "plotHeight": 260,
    "stubLength": 12,
    "markMinLength": 24,
    "columnMinHeight": 16,
    "legendSwatch": 14,
    "mix": {
      "secondary": 76,
      "tertiary": 54,
      "axis": 24,
      "grid": 12,
      "track": 8,
      "stroke": 12,
      "strokeChip": 20,
      "hover": 12,
      "active": 16,
      "dim": 40,
      "fade": 15
    }
  },
  "openItems": [
    "radius-64: off the 4/6/8/12/16 scale; export README documents an 80px outlier, not 64 — confirm 80 or remove.",
    "H5/H6 line-height: skill says 1.3; confirm against any shipped h5/h6 component."
  ]
};
// Tokens defined as aliases of another token: path → the referenced token path and its CSS var.
export const tokenAliases = {
  "color.success": {
    "ref": "color.textDefault",
    "cssVar": "--aha-text-default"
  },
  "color.warning": {
    "ref": "color.textDefault",
    "cssVar": "--aha-text-default"
  },
  "color.error": {
    "ref": "color.textDefault",
    "cssVar": "--aha-text-default"
  },
  "color.info": {
    "ref": "color.textDefault",
    "cssVar": "--aha-text-default"
  },
  "color.textLink": {
    "ref": "color.primitives.vividPink.dark",
    "cssVar": "--aha-vivid-pink-dark"
  },
  "color.textLinkHover": {
    "ref": "color.primaryHover",
    "cssVar": "--aha-color-primary-hover"
  },
  "color.textPositive": {
    "ref": "color.textDefault",
    "cssVar": "--aha-text-default"
  },
  "color.textNegative": {
    "ref": "color.textDefault",
    "cssVar": "--aha-text-default"
  },
  "color.textWarning": {
    "ref": "color.textDefault",
    "cssVar": "--aha-text-default"
  },
  "color.borderError": {
    "ref": "color.textDefault",
    "cssVar": "--aha-text-default"
  },
  "color.borderSuccess": {
    "ref": "color.textDefault",
    "cssVar": "--aha-text-default"
  },
  "color.borderWarning": {
    "ref": "color.textDefault",
    "cssVar": "--aha-text-default"
  },
  "color.borderInfo": {
    "ref": "color.textDefault",
    "cssVar": "--aha-text-default"
  },
  "color.bgAccent": {
    "ref": "color.primitives.vividPink.5",
    "cssVar": "--aha-vivid-pink-5"
  },
  "color.bgDark": {
    "ref": "color.primitives.black",
    "cssVar": "--aha-black"
  },
  "color.bgDarkRaised": {
    "ref": "color.primitives.gray.95",
    "cssVar": "--aha-gray-95"
  },
  "color.button.secondaryBgHover": {
    "ref": "color.primitives.vividPink.5",
    "cssVar": "--aha-vivid-pink-5"
  },
  "color.button.tertiaryBgHover": {
    "ref": "color.primitives.vividPink.5",
    "cssVar": "--aha-vivid-pink-5"
  },
  "color.button.tertiaryBgActive": {
    "ref": "color.primitives.vividPink.5",
    "cssVar": "--aha-vivid-pink-5"
  },
  "color.button.dangerBg": {
    "ref": "color.textDefault",
    "cssVar": "--aha-text-default"
  },
  "color.button.dangerBgHover": {
    "ref": "color.primitives.gray.90",
    "cssVar": "--aha-gray-90"
  },
  "color.button.dangerBgPress": {
    "ref": "color.primitives.gray.80",
    "cssVar": "--aha-gray-80"
  },
  "color.button.dangerRing": {
    "ref": "color.textDefault",
    "cssVar": "--aha-text-default"
  },
  "color.button.focusRingSuccess": {
    "ref": "color.textDefault",
    "cssVar": "--aha-text-default"
  },
  "color.primitives.black": {
    "ref": "color.primitives.gray.100",
    "cssVar": "--aha-gray-100"
  },
  "color.viz.ink": {
    "ref": "color.textDefault",
    "cssVar": "--aha-text-default"
  },
  "color.viz.inkInverse": {
    "ref": "color.textInverse",
    "cssVar": "--aha-text-inverse"
  },
  "color.viz.neutral": {
    "ref": "color.iconMuted",
    "cssVar": "--aha-icon-muted"
  },
  "color.viz.series.1": {
    "ref": "color.primitives.vividPink.100",
    "cssVar": "--aha-vivid-pink-100"
  },
  "color.viz.series.2": {
    "ref": "color.primitives.vividPink.30",
    "cssVar": "--aha-vivid-pink-30"
  },
  "color.viz.series.3": {
    "ref": "color.primitives.gray.95",
    "cssVar": "--aha-gray-95"
  },
  "color.viz.series.4": {
    "ref": "color.primitives.gray.65",
    "cssVar": "--aha-gray-65"
  },
  "color.viz.series.5": {
    "ref": "color.primitives.vividPink.100",
    "cssVar": "--aha-vivid-pink-100"
  },
  "color.viz.series.6": {
    "ref": "color.primitives.vividPink.30",
    "cssVar": "--aha-vivid-pink-30"
  },
  "color.viz.tint.1": {
    "ref": "color.bgAccent",
    "cssVar": "--aha-bg-accent"
  },
  "color.viz.tint.2": {
    "ref": "color.bgAccent",
    "cssVar": "--aha-bg-accent"
  },
  "color.viz.tint.3": {
    "ref": "color.primitives.gray.20",
    "cssVar": "--aha-gray-20"
  },
  "color.viz.tint.4": {
    "ref": "color.primitives.gray.20",
    "cssVar": "--aha-gray-20"
  },
  "color.viz.tint.5": {
    "ref": "color.bgAccent",
    "cssVar": "--aha-bg-accent"
  },
  "color.viz.tint.6": {
    "ref": "color.bgAccent",
    "cssVar": "--aha-bg-accent"
  },
  "sectionSpace.block.desktop": {
    "ref": "space.96",
    "cssVar": "--aha-space-96"
  },
  "sectionSpace.block.tablet": {
    "ref": "space.64",
    "cssVar": "--aha-space-64"
  },
  "sectionSpace.block.phone": {
    "ref": "space.48",
    "cssVar": "--aha-space-48"
  },
  "sectionSpace.header.desktop": {
    "ref": "space.64",
    "cssVar": "--aha-space-64"
  },
  "sectionSpace.header.tablet": {
    "ref": "space.48",
    "cssVar": "--aha-space-48"
  },
  "sectionSpace.header.phone": {
    "ref": "space.32",
    "cssVar": "--aha-space-32"
  },
  "sectionSpace.group.desktop": {
    "ref": "space.48",
    "cssVar": "--aha-space-48"
  },
  "sectionSpace.group.tablet": {
    "ref": "space.32",
    "cssVar": "--aha-space-32"
  },
  "sectionSpace.group.phone": {
    "ref": "space.24",
    "cssVar": "--aha-space-24"
  },
  "sectionSpace.item.desktop": {
    "ref": "space.32",
    "cssVar": "--aha-space-32"
  },
  "sectionSpace.item.tablet": {
    "ref": "space.24",
    "cssVar": "--aha-space-24"
  },
  "sectionSpace.item.phone": {
    "ref": "space.16",
    "cssVar": "--aha-space-16"
  },
  "webFrame.gutter.desktop": {
    "ref": "space.32",
    "cssVar": "--aha-space-32"
  },
  "webFrame.gutter.tablet": {
    "ref": "space.24",
    "cssVar": "--aha-space-24"
  },
  "webFrame.gutter.phone": {
    "ref": "space.16",
    "cssVar": "--aha-space-16"
  },
  "viz.barGap": {
    "ref": "space.32",
    "cssVar": "--aha-space-32"
  },
  "viz.columnWidth": {
    "ref": "space.96",
    "cssVar": "--aha-space-96"
  },
  "viz.columnGap": {
    "ref": "space.28",
    "cssVar": "--aha-space-28"
  },
  "viz.stubLength": {
    "ref": "space.12",
    "cssVar": "--aha-space-12"
  },
  "viz.markMinLength": {
    "ref": "space.24",
    "cssVar": "--aha-space-24"
  },
  "viz.columnMinHeight": {
    "ref": "space.16",
    "cssVar": "--aha-space-16"
  },
  "viz.legendSwatch": {
    "ref": "space.14",
    "cssVar": "--aha-space-14"
  }
};
export default tokens;
