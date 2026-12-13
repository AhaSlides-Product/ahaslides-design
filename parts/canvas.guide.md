# Canvas — composition guide

> Distilled from the retired `aha-design-canvas` plugin skill, which the DS now owns. This guide holds the full rationale, worked
> BAD/GOOD examples, the §1–§9 sections, and the canonical `good-fill-in-the-blanks`
> fixture; the design system now OWNS this build ruleset (this guide is its single
> source of truth). The judge, its criteria (C1..C24), and the eval harness stay in the
> skill. When the two ever disagree, this guide wins.

The canvas is the **visual surface** of a slide type — what the audience and presenter
see. A slide type is an embedded iframe app that renders into one canvas in two states —
the **editor preview** and the **live presenting/casting screen** — sharing a single
iframe and differing only by the `presentation.presenting` flag. **Design for both at
once.** This pattern adds no new control; it reuses the shared Icon, the component-library
Button, and the semantic `--aha-color*` tokens, and defines the **conventions** that keep
every slide reading as one product on every theme.

Out of scope: the right-panel settings form (→ the `settings` guide), and the technical
wiring behind the visuals (how height is reported, how actions are delivered, how `setting`
flags are declared).

## Pick the container first

The choice lives in the **plugin manifest** (`plugin-manifest.json`) under
`setting.enableFullScreen`. Make it **explicit** — an absent setting reads as "we forgot",
not "we chose".

| Container | Use for |
| --- | --- |
| **Framed** (`enableFullScreen: false`) | A "question + answer area" slide that should look like every built-in type. The host renders the **title**, **description**, and **question image**; your iframe fills the rest. |
| **Full-canvas** (`enableFullScreen: true`) | A bespoke layout that owns the whole stage. The host hides its chrome (`xprops.fullCanvas = true`); **you** render the title/header yourself. |
| **Presenter control bar** (NCB, outside the iframe) — built plugins | Slide-specific actions (Next / Summarise / Previous) on a built plugin. **Declared** in the manifest, painted by the host — never rendered in-canvas. |
| **In-canvas controls** — Developer Platform | A build-less slide type (the presenter canvas loads `lib/canvas.js`; `audience.html` loads `lib/audience.js` and `settings.html` loads `lib/settings.js` and is linted with `screen-lint.mjs --surface=settings`, each a single tag: `<script type="module" src="https://cdn.jsdelivr.net/gh/ahaslides-product/ahaslides-design@__REF__/lib/canvas.js"></script>`) has no manifest actions: its controls render **inside** the canvas as `<aha-button size="lg">`, themed by `applyCanvasDeck`. |

- **Never `enableFullScreen: true` + `enableQuestionTitle: true` together.** Full-canvas
  hides the host title bar, so the `enableQuestionTitle` value renders **nowhere** and
  vanishes. Pick **framed** (`enableFullScreen` off, `enableQuestionTitle` on) so the host
  paints the title, OR **full-canvas** (`enableFullScreen` on, render `slideProps.title`
  yourself, `enableQuestionTitle` off).
- **A framed slide's root stays transparent** — it must not render its own title (the host
  draws it) nor paint a slide-wide background/backdrop/scrim; let the deck theme show
  through. The only opaque fill it may paint is a surface **bounded to its content** (a
  card, a chip).
- **A framed slide on a photo deck still keeps the deck showing.** When `slide.backgroundImage`
  is set, do not add a scrim, panel or backdrop behind the whole answer board. Cards are
  already bounded; text sits directly on the photo in the deck's `textColour` and needs no
  scrim, chip or caption bar behind it (C18).
- **A full-canvas slide MUST render `slideProps.title`** (`slideProps.value?.title ?? ''`)
  — the host hides its title bar, so rendering only per-item prompts/labels silently drops
  the presenter's title.

## The stage is a 16:9 box

Slides render inside a **16:9 stage** (1280×720 reference) that the host `transform:
scale()`s as one unit to fit any screen. Design against the **proportions**, not pixels.

- **Responsive, nothing clipped.** Use responsive layout so content holds up scaled large
  (projector) or small (preview) and never overflows.
- **The iframe clips everything past its box — box-shadows and glows included.** Keep a
  shadowed element's shadow *inside* the stage padding: size it so its reach
  (offset + blur − spread) fits the margin, keep it near-symmetric, and don't let a
  scale-up animation grow the element into the padding the shadow needs. `0 34px 90px -26px`
  (~98px) on a card 40px from the edge WILL clip; `0 8px 32px -14px` (~30px) inside ~44px of
  padding does not.

## Colours & fonts come from xprops — never hard-code

The plugin runs in its **own iframe** (separate document, separate bundle) and reads host
state via Zoid xprops on `window.xprops`. Host CSS variables do **not** cross the iframe
boundary, and AntD's theme object isn't reachable — so "read the theme" means "read xprops".

| xprops path | What it is |
| --- | --- |
| `xprops.slide.baseColour` | Slide background colour |
| `xprops.slide.textColour` | Primary text colour |
| `xprops.slide.backgroundImage` | Background image URL (largest variant), already composited with the host's overlay |
| `xprops.presentation.fontFamily` | Deck's font (NAME only) |
| `xprops.presentationColorPalette` | Accent palette — CSS colour strings, padded to 30 |
| `xprops.presentationLighterColorPalette` | Lighter-shade accent palette |

- **Never** hard-code hex colours, Tailwind colour utilities, or font families. Must look
  right on **light, dark, and image** backgrounds.
- Use the palette for **accents** so the slide feels part of the deck — but **never pair two
  palette entries as fill-and-text.** The palette is brand accents, not a fill/foreground
  pair, and has no guaranteed contrast (an all-blue deck makes both go blue and the label
  vanishes). When text sits on a coloured fill, derive the ink FROM the fill
  (`isLightColour(fill) ? darkToken : lightToken`) or fill with the item's own accent and
  contrast against that. The palette is safe for a **mark** (bar, dot), never for palette
  **text on a palette fill**.
- **Loading the font NAME is only half — you must LOAD the face.**
  `xprops.presentation.fontFamily` is only a name; the cross-origin iframe doesn't inherit
  the host's `@font-face` rules, so `font-family: <deck name>` alone falls back to **serif**
  (Times). Call the shared **`useDeckFont(fontFamily)`** helper (adds the Google-Fonts
  `<link>`, idempotent, no-ops for bundled Plus Jakarta Sans) in **every** role that renders
  text — the presenter Canvas AND the Audience / report iframes are separate documents.
- **Every DS element on the canvas takes the deck font too.** A DS element (`<aha-segmented>`,
  `<aha-button>`, `<aha-tooltip>`, `<aha-stepper>`, `<aha-chart>` …) sets its font inside its
  shadow root, so a `font-family` on the slide root never reaches it and it stays in Plus
  Jakarta Sans. Pass the deck font once, `applyCanvasDeck(root, { …, font:
  xprops.presentation.fontFamily })`, which writes `--aha-deck-font`; every element reads it.
  Check it on a serif deck (Lora) and a display deck (Bebas Neue) by reading
  `getComputedStyle(node).fontFamily` inside the shadow roots, never by eye on the default
  deck. `screen-lint --surface=canvas` hard-fails a file with an `<aha-*>` and no deck-font
  binding (`canvas-deck-font`; a child component bound in another file carries
  `ds-lint-allow: deck-font (bound in <file>)`).
- **Fallback when unset:** `baseColour #ffffff`, `textColour #313131`. The `textColour`
  fallback fires on the **common** case (default themes leave it unset). On the deck
  background the flat `#313131` is fine — but when the ink sits on a **bounded filled
  surface whose polarity can vary** (a disabled-grey box, a state-tinted card, a coloured
  chip), a *fixed* fallback is invisible on the opposite polarity. Derive it from that
  surface's own background with a luminance flip: `slide.textColour ?? readableInkOn(fill)`,
  not a constant. Bind every copy of the derived ink to **one** computed source.
- The host's `visibility` (overlay opacity) is **not** forwarded — it's already composited
  into the `backgroundImage` you receive.

### Two colour jobs — keep them separate

Draw result charts with the DS **`<aha-chart palette="deck">`** (the same `lib/canvas.js` tag registers it, so one tag covers chart and canvas controls) (Bar, Column, Stacked, Donut, Pie, Radial, Tree map, Quadrant, Bell curve, Radar, Word cloud, Mind map, Line): pass `presentationColorPalette` as `colors` and `slide.textColour` as `ink`, and it applies every rule below — palette-only fills, transparent background, ink derived from fill contrast. The same element with `palette="brand"` renders those results on Report and other app screens.

> **Pick Answer result reveal.** Colour rules section 11 settles the colour: the correct answer's column takes the correct green (`--aha-answer-correct`) and the other columns stay neutral grey, never red. That is the one exception to Job 1. `<aha-chart correct="…">` paints the correct mark `--aha-answer-correct` in both palettes and leaves the rest neutral (`correct-style="fill"`).

| Job | Layer | Colour source |
| --- | --- | --- |
| **Job 1 — chart / visualization** | bar fills, ring segments, plot dots, area shading | the accent palette (`presentationColorPalette` + lighter sibling). Charts **never** carry state meaning. |
| **Job 2 — state indicator** | the ✓/✗ icon, status badge, border accent, label chip that announces correctness | semantic **function tokens** bundled into the plugin's own build |

| Token | Where it goes |
| --- | --- |
| `colorSuccess` (#1A1A1A, colour rules) | ✓ icon, validation-passed border |
| `colorError` (#1A1A1A, colour rules) | ✗ icon, destructive-action chip |
| `--aha-answer-correct` / `--aha-answer-wrong` | the correct-answer and wrong-answer disc (drawn only by `<aha-answer-mark>`), row edge and tints, answers only (colour rules section 11) |
| `colorWarning` | caution icon, "are you sure?" prompt |
| `colorInfo` | informational badge |

- **Bundle the semantic tokens** into the plugin's build (import from the DS package, or
  plugin-local constants matching it) — AntD's `theme.useToken()` isn't available in this
  Vue stack, `--aha-*` vars don't cross the iframe, and xprops doesn't forward them.
- **Use the FUNCTION token, not a lookalike accent.** A bright accent that
  merely *looks* green (a teal such as `#20E8B5` as a "correct" tick) is wrong — it drifts per
  brand and usually fails contrast (~1.58:1 on white).
- **The #1 mistake: applying state colours to the chart.** Painting a bar green or red
  conveys state *through* the chart. The one exception is the correct column of a quiz result
  reveal (colour rules section 11); every other bar stays in palette colours, with a **✓ / ✗ disc**
  beside its label.
- **Job 2 ≠ any emphasis.** Poll-leader, leaderboard-winner, featured item are accents
  *without* a right/wrong axis — they stay in **palette** colours (bar AND icon). Don't tint
  a poll-leader bar with `colorSuccess`; it falsely implies "correct".
- **A ✓/✗ glyph is a verdict, never decorative.** Use it only where there's a real verdict
  (quiz answer, validation pass/fail). Don't drop a ✓ on an opinion poll / This-or-That /
  word cloud as a "done" ornament — use a neutral affordance (hide the countdown chip, a
  plain "done", or nothing).

### Per-option metrics — attach, don't float

When a datum belongs to one option (a vote count, a tally, a share), put it **on that
option's card** — a bounded **corner responder-count badge** (a darker tint of the option's
own accent, e.g. `color-mix(in srgb, <accent> 50%, <space>)`, with white ink). A bounded
surface is contrast-safe by construction. Don't float a detached legend keyed by colour, and
don't hand-draw a second redundant rendering (a colour-split "progress" bar) of a share the
cards already state.

### Four "AI-generated" tells to avoid

- **No pastel wash under same-hue ink.** A card at `color-mix(<accent> 14%, white)` with
  `<accent>`-coloured text reads monotone, low-contrast, "AI". Let the surface be
  deck-owned (transparent, ink from `slide.textColour`) or pair a tint with genuinely
  high-contrast ink — not one hue at two brightnesses.
- **Corner radius follows the DS scale.** Cards and panels are **12px** (`--aha-radius-lg`,
  what the DS card measures); option tiles, answer boxes, inputs and buttons **8px**
  (`--aha-radius-default`); nothing rectangular goes above 12px — `rounded-2xl`/`3xl`/`20px`
  reads toy-like. Intentionally circular elements (pills, chips, badges, avatars, dots,
  progress tracks/fills) stay fully rounded (`999px`).
- **No extra-bold weight.** Display text is **400 or 600 only**; 700/800/900 reads heavy and
  "AI" (a count number at 800 is the classic tell).
- **No decorative brand watermark or meaningless chrome.** The host owns branding — never
  paint a faux `ahaslides.com` badge, a logo chip, a "Powered by…" tag, or an ornamental
  pill. Every on-canvas element must carry a real datum; if it says nothing, delete it.

## Accessibility — readable from across the room (WCAG)

A slide is read from a distance, often on a glare-washed projector. **Design for the worst
seat** — the same bar applies to the small editor preview.

- **Contrast:** WCAG AA floor — **4.5:1 for text, 3:1 for large text and meaningful
  shapes** — checked against the **real composited background** (`baseColour` blended with
  `backgroundImage`). This includes text over a deck
  background image: if it falls below the floor, pick a `textColour` or photo that clears it.
  Never add a slide-wide panel on a framed slide. Go higher when you can.
  - **A slide-painted surface re-anchors the check** against that composited surface. Two
    traps: a **translucent tint** is not a contrast guarantee (only an opaque surface is);
    and any **fixed-colour mark** on it (a semantic `✓`/`✗` token, a palette accent, a
    border) must clear the floor on **both** a light and a dark deck.
  - **A light semantic token on a light surface still fails:** a deck theme's light
    success colour (for example `#16C49A`; deck themes are presenter content, outside the brand
    palette) on white ≈ 2.23:1, below the 3:1 mark floor. Put it on a bounded fill (a `colorSuccess`
    circle with a white ✓) or use it on a dark surface.
- **Type scale — fixed logical px.** The stage transform scales everything as one unit, so a
  **fixed logical px** scales proportionally on every screen. Use the preset roles:

  | role | class | px @720 |
  | --- | --- | --- |
  | caption (floor) | `text-base` | 16 |
  | body (default) | `text-lg` | 18 |
  | subhead | `text-2xl` | 24 |
  | title | `text-5xl` | 48 |
  | hero | `text-7xl` | 72 |

  - **Primary content (title / question / answer) sits at body (18px) or larger;** only
    secondary meta may touch the 16px floor. Text below 16px is illegible on a projector.
  - **The floor is the build default.** When the slide-type developer explicitly asks for a
    smaller size, set it and mark the declaring line `/* ds-lint-allow: size (developer request: <their words>) */`
    (`<!-- … -->` in HTML). screen-lint and the judge (C13) then pass that size; a bare marker or
    a reason that does not name the developer request does not count, and contrast still applies.
  - **Never a `vh`/`vw` font-size** — `vh` resolves against the framed iframe viewport
    (~498px, not 720), so `text-[2.3vh]` renders ~11px, and its basis wobbles by framing.
  - **No `clamp()` px floor** — a px floor pins an absolute size while siblings scale,
    breaking proportion on the transform-scaled canvas. A plain fixed px needs no floor.
  - **The one exception: the shortcut key.** The key inside a shortcut chip is 14px / 400, drawn
    by `<aha-button shortcut>` and `<aha-tooltip size="lg" shortcut>` themselves; button labels and tooltip
    names stay 16px.
  - **Never `text-xs`/`text-sm`** (12/14px) and no arbitrary `text-[…]` font-size — pick a
    role. (`em` is fine — a relative multiplier of a role-sized parent.)
- **Text is for reading, not decorating.** A real word renders as normal running text —
  never stack its letters vertically, rotate it, or over-track it into a mark (the
  stacked-"OR" pill is the classic miss). If a divider must be compact, keep the word
  horizontal at a smaller in-scale role (never below 16px) or let it wrap.
- **Never colour alone** — pair colour with a non-colour cue. **Prefer an icon** (trophy,
  ✓/✗) over a spelled-out chip; use words only when no glyph conveys the meaning ("Closed",
  "Beta"), and almost never stack icon + word.
- **Chart geometry stays honest.** A decorative indicator (leader chip, trophy) must not
  change a row's spatial accuracy — reserve a fixed-width decoration slot on **every** row
  (empty when undecorated) or render it as a positioned overlay, or the decorated row's track
  is narrower and the chart lies.
- **Borders are ornament — never derive them directly from `textColour`, and never 2px.**
  A bounded white card: **1px `--aha-border-default`** (#E3E3E3). A chip: **1.5px** neutral. A
  deck-owned (transparent) surface: a 1px theme-aware hairline
  `--aha-deck-stroke` (the deck ink at 12%). Dashed empty states: 1px (C20). Fix a marginal
  contrast check on a solid fill, not with a darker border. Pick the palette shade
  (saturated on light themes, the lighter sibling on dark themes) that actually clears the
  floor on the current background.
- **Motion:** don't depend on fast or subtle motion to convey meaning — but every
  interactive state (hover, selected, expanded, revealed) **does** animate, with
  `--aha-motion-*` durations and `--aha-ease-*` curves on a **persistent** node. Patch the
  DOM (toggle a class, update `textContent`); rebuilding with `innerHTML =` on each update
  gives every node a fresh start and the transition never fires (C22).

### One accent per deck, one dark ink

The deck accent is `presentationColorPalette[0]`, published **once** as `--aha-color-primary`
on the iframe's `:root`. Canvas, audience view and every `<aha-button>` then show the same
colour; only the **label ink** is picked by contrast (white or `#1A1A1A`). Never mix the
accent toward the ink, darken it in steps, or keep a separate 'selected' variant per surface,
and never reuse a semantic colour (the success teal, the error red) as a data or column
colour (C19).

```js
// Set on :root — the --aha-button-* layer resolves there, so a value set on a descendant
// never reaches the buttons. Hover / press follow the accent instead of the brand purple.
const root = document.documentElement.style;
const accent = xprops.presentationColorPalette[0];
const ink = readableInkOn(accent);            // '#FFFFFF' or '#1A1A1A'
root.setProperty('--aha-color-primary', accent);
root.setProperty('--aha-button-primary-bg-hover', `color-mix(in srgb, ${accent} 88%, ${ink})`);
root.setProperty('--aha-button-primary-bg-press', `color-mix(in srgb, ${accent} 76%, ${ink})`);
root.setProperty('--aha-button-primary-text', ink);
```

The one fixed dark ink is `--aha-text-default` **#1A1A1A** on every surface. The retired
indigo `#1A1A2E` is not a text colour (C21).

## Presenter controls on the Developer Platform — in-canvas, `size="lg"`

A build-less Developer Platform slide type (`presenter.html` / `audience.html` /
`settings.html`, each loading its own surface entry: `lib/canvas.js`, `lib/audience.js`, `lib/settings.js`) declares no manifest actions, so its presenter
controls render **inside** the canvas. Build them from `<aha-button size="lg">` (40px, 8px
corners, 20px side padding, 16px / 600 label, 16px icon; icon-only 40 × 40), and theme them
from the deck once with `applyCanvasDeck`:

```html
<script type="module">
  import { applyCanvasDeck } from 'https://cdn.jsdelivr.net/gh/ahaslides-product/ahaslides-design@__REF__/lib/canvas.js';
  applyCanvasDeck(document.documentElement, {
    accent: xprops.presentationColorPalette[0],
    ink: xprops.slide.textColour,
    background: xprops.slide.baseColour,
    palette: xprops.presentationColorPalette,
  });
</script>
<div class="controls">
  <aha-tooltip size="lg" text="Previous" shortcut="Shift+Enter">
    <aha-button variant="secondary-deck" size="lg" icon-only aria-label="Previous (Shift+Enter)">
      <aha-icon name="system-arrow-left" size="16" decorative></aha-icon>
    </aha-button>
  </aha-tooltip>
  <aha-button variant="secondary-deck" size="lg" shortcut="V">Hide votes</aha-button>
  <aha-button variant="tertiary-deck" size="lg" shortcut="S">Skip</aha-button>
  <aha-button variant="primary" size="lg" shortcut="Enter">Next: Result</aha-button>
</div>
```

- **Size through the attribute only.** Never `aha-button::part(button){height:…;padding:…;font-size:…}`
  or inline sizing — a hand-forced 48px drifts from every other slide (C17).
- **Colour through `applyCanvasDeck`**, never a `::part` recolour or a per-slide `--accent`. It
  puts the deck accent on `--aha-color-primary` and the primary fill, picks a black or white
  label by contrast, darkens hover 12% and pressed 22%, and drops the hover shadow, so hover is
  a fill change only. It is scoped to the element you pass, so app buttons outside the canvas
  keep their look.
- **Text on a palette colour is a token, never a computed flip.** Pass `palette:
  xprops.presentationColorPalette` and `applyCanvasDeck` writes `--aha-deck-palette-<n>` (the
  colour) and `--aha-deck-palette-<n>-ink` (`#1A1A1A` or white, whichever contrasts more, so
  it meets AA 4.5:1) for each colour, 1-based like `--aha-viz-series-<n>`, up to 24. Style an
  option card, bar or chip with `background: var(--aha-deck-palette-2); color:
  var(--aha-deck-palette-2-ink)`. Never hand-roll a "luminance > 0.6 → dark, else white" flip: it
  picks white on mid colours (`#4CAF50` white 2.78:1, ink 6.27:1) and fails AA. For a colour that is
  not in the palette, import `readableTextInk` from `lib/canvas.js` (also `lib/audience.js`).
  Without `palette` nothing changes; `<aha-leaderboard>` then draws its bars in the deck accent, the only fallback.
- The variant hierarchy is the same as the host bar's: at most one `primary`, the rest
  `secondary-deck` (white on every deck), per-round steppers `secondary-deck`. `tertiary-deck`
  is never used directly on the photo of a photographic deck — a borderless button gets lost on
  a busy picture — so the action becomes a `secondary-deck` there. It is allowed on a photographic
  deck when it sits on a bounded surface the slide paints with its own fill (card, panel, popover,
  sheet, chip), so the photo is not its direct backdrop, and its glyph clears 3:1 (a text label
  4.5:1) against that surface as rendered over the photo. A translucent surface (an 80% card)
  counts when it clears that floor.
- Keyboard chips follow the in-canvas affordance rules below.

The host control bar (next section) applies only to **built** plugins that declare manifest
actions.

## Stage steppers, pickers and mood glyphs — DS elements, not hand-rolled

`lib/canvas.js` (and `lib/audience.js`) ships the two controls slide types used to hand-roll:

```html
<aha-stepper size="lg" steps="Ideas|Group|Vote|Discuss" current="1"
  style="color: var(--deck-ink)"></aha-stepper>
<aha-autocomplete placeholder="Owner"></aha-autocomplete>   <!-- set .options to the names -->
```

- **Stage indicator → `<aha-stepper>`** (`size="lg"` on the canvas). It marks the current stage
  with ink (outline + semibold), never the accent, so the accent stays on the one button that
  advances the flow. Set `color` on the element to the deck ink; every state derives from it (C23).
- **Type-to-pick field → `<aha-autocomplete>`** (owner, name, tag), never an `<input>` plus a
  hand-filtered `<ul>` (C23).
- **Mood glyphs** match the word: `system-smiley`, `system-sad-face`, `system-angry-face` — never
  thumbs-down or fire as a stand-in (icons C7).

## The presenter control bar (NCB) — built plugins

Slide-specific actions (Idea board's **Previous** / **Next: vote** / **Summarise**) render
in the presenter control bar (`PresenterControlBarNew.vue`, centre region `ncb-center`, via
`NcbPluginActions.vue`) — **outside** the iframe, and also on the projector during
presenting. You **declare** the action data in the manifest; the host paints each as
`<aha-antd-button>`. The reason is **consistency** (theming, shortcut chips, sound), not
audience visibility. **Declare, don't render.**

Levers per declared action:

| Lever | Type | Use it for |
| --- | --- | --- |
| `id` | `string` | Required, for action callbacks. |
| `label` | `string` (optional) | Short verb-first text ("Summarise"); omit for an icon-only square button. **Raw text**, not a function. |
| `icon` (+ `iconViewBox`) | `string` (optional) | A design-system glyph; set `iconViewBox` for non-square icons. |
| `variant` | `'primary' \| 'secondary'` (default `'secondary'`) | At most one primary = the obvious next step; the rest secondary. |
| `disabled` / `loading` | `boolean` (optional) | Reflect state. **A boolean, never a function.** |
| `shortcut` | `'Enter' \| 'Shift+Enter'` (optional) | Keyboard hint chip. |

- **`secondary` is a solid WHITE button, never a ghost/outline** — white fill, subtle
  border, dark label. The correct resting style for almost every slide action (Show correct
  answer, Group by themes, Hide votes). Declare `variant: 'secondary'` (or omit it) and the
  host renders the white button; never hand-render a transparent/border-only button inside
  the canvas.
- **A repeated per-round stepper is `secondary`, not `primary`.** Reserve the one `primary`
  for a genuinely singular climax (reveal final result, finish activity). Workhorse
  navigation clicked over and over ("Next pair", per-question "Next") is `secondary`, or no
  primary at all.
- **Footgun — `disabled`/`loading` are NOT function-typed.** The host coerces with
  `Boolean(action.disabled)`; a function literal is always truthy, so `disabled: () => votes
  === 0` makes the button **permanently disabled**. Pass a reactive boolean.
- **Feature-flag caveat.** Action buttons are gated behind `canUsePluginActionButtons`. When
  the flag is off, the host doesn't expose `setActionButtons`/`onActionInvoke`, so keep an
  in-canvas button fallback.
- **Reuse the library component — never hand-roll a control.** Any control you render
  (the in-canvas fallback, or any button/input/select/toggle/tooltip/modal) comes from the
  project's component **library** (this app ships **Ant Design Vue**, themed via its
  `ConfigProvider` tokens), not a bespoke `<button>`/`<div>`/`<input>` with hand-written
  fill/border/radius CSS. Reproduce the host's white secondary with your **own** Ant
  `<Button>` under `ConfigProvider`, placed **bottom-centre** so it reads as a slide action.

```ts
// AFTER — the per-round stepper is secondary (This or That "Next pair")
actions: [
  { id: 'previous', icon: 'arrow-left',           variant: 'secondary', shortcut: 'Shift+Enter' },
  { id: 'next',     label: 'thisOrThat.nextPair', variant: 'secondary', shortcut: 'Enter' },
];
// BEFORE — WRONG: shipped as a primary CTA, so every pair shouts the accent
//   { id: 'next', label: 'thisOrThat.nextPair', variant: 'primary' }  // should be secondary
```

## Keyboard-shortcut affordances — for controls you render in-canvas

§5's host-painted actions are the host's to get right, and the judge checks them under
app-shell C6: a key in each control-bar tooltip, popover focus in and back, Esc closing the
popover before exit-presenting, and every key in the presenter hotkey cheatsheet on a panel
joined to its control by the same line and dot as the existing panels, proved by a recorded
keyboard run of the real UI and screenshots of the open cheatsheet. A slide that renders its **own** interactive controls (a
bespoke overlay, a play/pause, a mute button, a settings popover) owns those affordances —
skipping any is a defect.

- **a. A modal/overlay/popover traps focus.** Move focus to an element **inside** it on
  open, keep `Tab`/`Shift+Tab` cycling **within** it (the presenter can't tab out to the
  page behind), and **return focus to the trigger** on close. An overlay that opens but
  leaves focus behind is invisible to keyboard and screen-reader users.
- **b. Every actionable button shows its shortcut; a single character is a SQUARE.** On an
  `<aha-button>`, draw the key with its display-only `shortcut` attribute (`shortcut="M"`,
  `"Esc"`, `"Enter"`, `"Shift+Enter"`, `"Mod+Enter"`), not a hand-made `<kbd>`; a component-library
  button in a built plugin draws the same chip. The chip is a **24 × 24 square with radius 4**
  and a 14px / 400 key; a longer key keeps the 24px height and grows with 6px
  side padding — **never** a wide pill (a pill reads as a tag, a square reads as a key). Mac
  glyphs (⌘ ⇧) or Windows words (Ctrl, Shift) follow the presenter's machine, and Enter draws
  the DS icon `system-key-return`. The chip is `aria-hidden`.
- **c. A labelled button shows its shortcut INLINE next to the label**, 8px after it, always
  visible — never hidden in a hover-only `title="Press X"` tooltip (which makes the presenter
  hunt and hides it from touch).
- **d. An icon-only button carries a name + shortcut tooltip.** Wrap it in
  `<aha-tooltip size="lg" text="Mute music" shortcut="M">`: the tooltip shows the **name
  followed by the shortcut chip**, and the button's `aria-label` is the name plus the shortcut
  in parentheses — `Mute music (M)` — so a screen reader still hears the key. A bare icon, or
  a tooltip that drops the name or the shortcut, leaves the control undiscoverable.

(The buttons above still come from the component library per §5 — the affordance rules are
additive, not a licence to hand-roll the element.)

## Keyboard-only operation — every presenter interaction (C24)

Slide Plugin Policy (POLICY.md) section 6: the presenting view supports full no-mouse,
no-touch operation. C10 above covers the chips, tooltips and focus-trap of controls you
render; this is the reachability test for **every** interaction, in Standard and Immersive
UI styles. The host's control bar and its popovers are app-shell C6. A display-only canvas with nothing to press, hover or drag passes vacuously.

- **a. Reachable and operable.** Each control is in the Tab order in a sensible (reading)
  order, shows a visible focus ring, and activates with `Enter`/`Space`, a declared shortcut,
  or a host-painted action. A `<div>` with a click handler is not a control: use a `<button>`.
- **b. Hover is also focus.** Anything revealed on hover (a result-dot label on a 2x2
  matrix, a tooltip, a highlight) shows on `:focus-visible` too, and the element is focusable.
- **c. Pointer gestures have a keyboard alternative.** A drag, draw or swipe also works with
  arrow keys, Move up / Move down buttons, or Space to pick up and drop (announce the new
  position in a live region).
- **d. No keyboard trap.** Tab always leaves the canvas controls; a modal's contained Tab
  cycle exits with `Esc` or a Close control (C10a).
- **e. Deck keys stay the deck's.** Never swallow `ArrowRight`/`ArrowLeft`, `PageDown`/`PageUp`
  or `Space` with a blanket `keydown` handler. Claim one only to advance a build step through
  the SDK, or while a widget the presenter focused owns it.

## Language

Display in the **presentation's language**, not a fixed one. The plugin runs its own i18n
instance and does **not** inherit the host's locale. Initialise the locale from
`xprops.presentation.language` (or `xprops.currentUser.presenterLanguage`) at startup and
update it when the host emits a change. No hard-coded English; use `Intl.NumberFormat(locale)`
for percentages and counts, not `.toFixed()` with an assumed `.`-as-decimal separator.

## Right panel

The right-panel settings form is **out of scope** — hand it off to the `settings` guide.

---

*Full detail, worked BAD/GOOD examples, and the canonical `good-fill-in-the-blanks` fixture
live in the DS `canvas` guide. Self-check any built canvas with
the DS anti-slop judge (`canvas` surface) — it emits a binary PASS/FAIL across the same contracts
(theme tokens, semantic state colours, NCB control bar, WCAG, non-colour cues,
framed-vs-full-canvas, the full-canvas host title, the on-canvas size floor, i18n,
keyboard-shortcut affordances, keyboard-only operation) — and fix every FAIL before declaring the work `OK TO SHIP`.*
