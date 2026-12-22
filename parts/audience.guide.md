# Audience iframe — composition guide

> Distilled from the retired `aha-design-audience` plugin skill, which the DS now owns. This guide holds the full rationale, worked
> BAD/GOOD examples, the `AHAM-xxx` bug references, and the `C1..C34` judge criteria plus
> the pre-ship checklist; this guide is the shippable construction checklist. When the two
> ever disagree, this guide wins. Evals (the binary PASS/FAIL
> verdict) stay in the skill and the DS anti-slop judge (`audience` surface).

The audience iframe is what a participant sees in their own browser after joining via
`app.ahaslides.com/join/<code>` — the phone-side counterpart to the presenter canvas. It
ships no new component: it reuses Button, Checkbox and Icon, paints with the deck palette /
`textColour` / `fontFamily` the host forwards via `window.xprops`, and bundles semantic
state colours from the design-system package because no `--aha-*` vars cross the iframe
boundary. This pattern carries the **conventions** that keep every slide type's audience
view reading as one product.

**On the Developer Platform** (build-less slide types: `presenter.html` / `audience.html` /
`settings.html`) the audience iframe loads the audience entry `lib/audience.js` (one tag, pinned to a release tag: `<script type="module" src="https://cdn.jsdelivr.net/gh/ahaslides-product/ahaslides-design@__REF__/lib/audience.js"></script>`; it also exports `applyDeck`; `lib/all.js` is the everything option), so the DS elements **are** available
in it: consume `<aha-button>`, `<aha-counted-textarea>`, `<aha-input>`, `<aha-checkbox>`,
`<aha-radio>` and `<aha-tag>` as elements. Never "port 1:1" a component by copying its CSS —
the copy freezes at the version of the day it was built while the page loads a newer DS.
Keep a control custom only where the DS has no element yet, and build it on DS tokens.

## Pick the surface first

A plugin declares **three separate URLs** in its manifest — `canvasUrl`, `editorUrl`,
`audienceUrl` — and each is its own entry page. **Build the `audienceUrl` entry only.** Same
plugin repo, separate entry files; never branch one shared component with
`if (audience) mobile else canvas` — the host loads completely separate documents.

Then pick the mode via `setting.enableFullScreen` in the manifest:

| Surface | Use for |
| --- | --- |
| **Framed** (default) | Most slide types. Host paints the question image, title, description, audio button and countdown progress *above* your iframe; your iframe owns the answer area only. |
| **Full-canvas** (`enableFullScreen: true`) | A slide needing a bespoke header the host chrome can't give — an intro slide, a branded reveal, a fullscreen quote. You render the whole surface, including the title. |

Make the choice **explicit in the manifest**. Mixed mode (framed + your own title)
duplicates the host's title and looks broken.

## How the host talks to the iframe

The iframe runs in its own cross-origin document via the same Zoid model as the canvas,
**but the host forwards a smaller subset** through `window.xprops`.

**Forwarded (the raw materials you paint with):**

| `window.xprops` path | What it is |
| --- | --- |
| `xprops.slide.textColour` | Primary text colour |
| `xprops.presentation.fontFamily` | Deck's font (NAME only — see "Load the deck font") |
| `xprops.presentation.language` | Deck's locale code |
| `xprops.presentationColorPalette` | Accent palette — array of CSS colour strings |
| `xprops.presentationLighterColorPalette` | Lighter-shade palette sibling |
| `xprops.currentUser.presenterLanguage` | Fallback locale |

**NOT forwarded** — don't expect them: `baseColour` (you choose your own background),
`backgroundImage`, any AntD semantic token, any host CSS variable. `--aha-colorSuccess` and
friends **do not exist** inside this iframe.

**Host UI utilities** (host renders them outside the iframe — use them, don't reinvent):
`showToastInfo` / `showToastSuccess` / `showToastError`, `openPluginModal` /
`closePluginModal`, `onSubmitButtonHeightChange(h)`, the `timeLimit` countdown,
`scrollTo(y)` / `getWindowHeight()`, and the **required** `onHeightChange(h)`.

There is **no shared UI kit** injected into the iframe. You build your own input components
with your stack — but **paint them with the palette / `textColour` / `fontFamily` the host
hands you** so they look native to AhaSlides.

## Shape — mobile-first, single column, height-by-content

- **One vertical column.** Question on top, answer area beneath, feedback after. No
  side-by-side panels. The picture answer grid (`<aha-answer-list columns="tiles">`) counts as
  one control in the column, so its tiles may sit two across on a phone. **No horizontal scroll at any width** — fit the narrowest phone (~320px).
- **Fluid width.** Host enforces a max-width (~710–840px framed); be fluid up to the cap,
  don't set or fight it.
- **Height by content.** Report via `onHeightChange(h)` on every size change so the host
  shrink-wraps the iframe. Use `min-height` for affordance and let content drive total
  height — **no fixed pixel heights** that assume a device. Wrong reports cause a scrollbar
  inside the iframe or empty padding around it.
- **Cold-start.** Guard colour-bearing UI behind a `themeReady` check
  (`!!textColour && palette.length > 0`) and render a neutral `color-mix` skeleton while
  `window.xprops` loads — never flash hex-fallback colours that then switch to the real
  palette. The only sanctioned literals are `#FFFFFF` for the surface and `'Plus Jakarta Sans'`
  for the font fallback.

**Native type scale — match it exactly (not "at least"):**

| Role | Value |
| --- | --- |
| Body / option / chip / button label | `16px` — `--aha-size-l` |
| Secondary metadata (vote count, percentage, counter) | `14px` — `--aha-size-default` |
| Help text / captions | `12px` — `--aha-size-sm` |
| Section title / result headline the slide paints itself ("Voting results", a rank, "Correct!") | `20px` — `--aha-size-xl`, weight 600 or 700; never an option label or body copy |
| Question / header | `22px` bold (host-painted in framed mode) |
| Form input (`<input>` / `<textarea>`) | `16px` — the one exception, dodges iOS auto-zoom-on-focus |
| Body line-height | `1.5` |

Spacing follows a multiple-of-8 rhythm (8 / 16 / 24).

**These sizes, and the 48px touch actions, are the build default.** When the slide-type developer
explicitly asks for a smaller size or tap target, set it and mark the declaring line
`/* ds-lint-allow: size (developer request: <their words>) */` (`<!-- … -->` in HTML): screen-lint and the judge (C5, C9,
C19, C28) then pass that size. A bare marker or a reason that does not name the developer request
does not count; a larger size is not covered, and contrast and deck ink still apply.

**Token trap:** `--aha-size-sm` is **12px**, not the 14px that Tailwind calls `text-sm`. Map by
pixel value, not by name: primary copy is `--aha-size-l` (16px), and a "text-sm 14px" note means
`--aha-size-default`. Primary copy bound to `--aha-size-sm` is the classic miss (C19).

## Mode C self-paced view — the wider rules

This is `self-paced-view.*` on a slide type with `setting.audienceQuizSelfPaced: true`. The host gives
the page its full width and hides its own timer, so the page runs the rules, timer and reveal. Nothing
here applies to `audience.*` or to modes A and B.

- **Below 480px wide:** every phone rule holds exactly (one column, 16px body, fixed sizes). The page paints its own question, so it is 22px at weight 600.
- **From 480px wide:** type may scale with the view's smaller side, never below its phone value.

  | Text | Cap |
  | --- | --- |
  | Question | 48px (`--aha-size-h1`) |
  | Option labels, result stamps | 40px (`--aha-size-h2`) |
  | Scene titles (rules, get ready) | 56px (`--aha-size-display2`) |
  | Body lines, notices, messages | 32px (`--aha-size-h3`) |
  | Control labels, metadata, captions | 20px (`--aha-size-xl`) |
  | Countdown numeral | none, as long as it fits |

- **Layout:** grids, rows and side rails are allowed from 480px. From 960px a stretched phone column
  fails: the phone's stack at phone proportions, or a column with no max-width or stretched edge to edge. Two exceptions pass,
  both single centred columns with a bounded max-width and type that still scales. A capped quiz column, when the
  question has no image: max-width 560px to 720px (Pick Answer uses about 680px), the question on top, then the
  options, then a Submit the full width of that column. A gesture column, when the interaction maps a primary
  object to the controls directly below it: a swipe card above the True and False buttons its swipe directions
  match, or a gesture surface above its legend. The capped column fails over 720px, under 560px or with a question image. Horizontal scroll and the height report rules hold at every width.
- **Rules (Get ready) screen:** `<aha-quiz-rules>` from `lib/audience.js`, a direct child of the
  page's flex-column root. The page passes the title, one scoring line (text, no icon) and the Play now
  label, translated, plus `ends-at` or `seconds`, and ends the rules on its `skip` event; while it
  shows, the page hides its timer, progress row, question and its own Skip and Next. Never paste a
  rules block or hand-build one: that is the default an agent builds with. Only when the slide-type
  developer deliberately asks for a different screen, build it and mark its declaring line
  `ds-lint-allow: rules-screen (developer request: <their words>)` (C15).
- **Submit:** full width of its own region, not of the whole view.
- **Time's up and verdict:** the page draws one of each, from its own timer. The host draws neither here.

## Self-paced auto-advance — the bar, the hint and the banner

A self-paced result that moves on to the next question by itself (any slide type, the audience phone
and the mode C self-paced desktop view) uses one DS element and one event, plus an optional hint:

- **`<aha-auto-advance-bar>`** is the 4px full-width bar that drains over the auto-advance time
  (Pick Answer uses 3000ms), in the deck ink (`--aha-deck-ink`, the same for every result: the host
  banner says the result), with no track and no edge line. The iframe is never sent the deck
  background, and the ink is the one deck colour chosen to read on it, so the fill keeps 3:1 on every
  deck, even one whose background is its own accent (3.39:1 to 21:1 on every deck tested).
  `fill="accent"` switches the same bar to the deck accent with one attribute (the `accent` attribute
  still overrides it per element); it falls under 3:1 on mid-tone coloured decks (1.01:1 on a mid
  blue, 1.61:1 on orange, 1.00:1 where the background is the accent). Never hand-build the bar, and
  never restyle the answer countdown or a progress bar into it.
- **The bar is the timing cue for screen readers.** A visually hidden polite status line inside it
  says "Next question in 3 seconds" once at `start()` and `resume()`, and "Paused" at `pause()`, in the same 40
  languages as the hint (`locale`, else the nearest `lang`; `advance-label` and `paused-label`
  override the words). Add no other live timing line.
- **`<aha-pause-hint>`** (optional) is the "Click and hold to pause" line and the hold gesture.
- **Move on at the bar's `aha-advance`**, fired once from a clock keyed on its end instant, so it
  also fires in a background tab. With the hint, ignore the hint's `aha-timeout`.

**Placing it on the banner.** The Correct / Incorrect / Time's up banner belongs to the host: it is
about 95px tall, fixed to the bottom of the host window, outside the slide iframe, and the host adds
about 90px of bottom padding while it shows. The slide cannot draw inside it, so the bar sits in the
iframe with `placement="bottom"`, fixed to the iframe's bottom edge (the iframe is sized to its
content, so its viewport is the whole iframe), and `offset` lifts it so its bottom edge meets the
banner's top edge:

- The page stretches its own height down to the banner's top at the reveal (it knows the host window
  height and the banner height): `offset="0"`.
- The iframe runs under the banner: `offset` = the banner height (95).
- A long question that scrolls can push the bar under the banner or off screen: drop `placement` and
  put the bar in the flow, 16px (`--aha-space-16`) below the last option.

With the optional hint:

```html
<aha-pause-hint seconds="3" hold-anywhere></aha-pause-hint>
<!-- question image, options … -->
<aha-auto-advance-bar placement="bottom" offset="0"></aha-auto-advance-bar>
<script type="module">
  const bar = document.querySelector('aha-auto-advance-bar');
  const hint = document.querySelector('aha-pause-hint');
  function reveal() {                             // the answer is revealed
    bar.start({ duration: 3000 });
    hint.start({ endsAt: bar.endsAt });           // one end instant for both
  }
  hint.addEventListener('aha-pause', () => bar.pause());
  hint.addEventListener('aha-resume', (e) => bar.resume({ endsAt: e.detail.endsAt }));
  bar.addEventListener('aha-advance', () => { hint.reset(); goToNextQuestion(); });
</script>
```

Without the hint, call `bar.start()` at the reveal and move on at `aha-advance`; a page that adds its own
pause calls `bar.pause()` and `bar.resume()` itself. The bar keeps draining under reduced motion (it
carries timing). Its fill is hidden from screen readers; its status line says the wait, and the host
banner says the result.

## Transforms and bounded scrolling stay inside the reported box

`onHeightChange` reports your **resting** layout box; the host paints nothing outside it.

- **A transform that paints outside the box** (swipe tilt, drag ghost, hover pop, settle
  bounce) gets clipped. Budget a little headroom and keep the transform small enough that
  its most-extreme frame's bounding box still fits the reported height. Prefer a cheap cap
  (an 8° tilt over 12°) over a bigger transform that forces a taller reported box.
- **A card that scrolls internally.** Default is no inner scroll — let the host shrink-wrap.
  The **one sanctioned exception** is a *bounded* card (a fixed-size swipe / flash / reveal
  card that must stay one screen): it MAY scroll its own overflow with **no page-level
  scroll**, and MUST show a **fade cue** on the still-hidden edge(s), dropped when it all
  fits. Fade with a CSS `mask-image` (fades to true transparency, works on any deck
  background) — **never a coloured gradient overlay** (there's no `baseColour` to match, so
  a coloured fade shows as a grey smear).

## Swipe / drag gestures must stay smooth (60 fps)

- **Drop expensive continuous effects while moving.** A `backdrop-filter: blur()`, a large
  `box-shadow`, or any `filter` on the dragged element is re-sampled every frame — the single
  biggest cause of a janky swipe. Track a `moving` flag (`dragging || flinging || springing-back`)
  and null the effect out while it's true; restore on settle. Animate **only compositor
  properties** — `transform` and `opacity`, never `width` / `height` / `top` / `left` /
  `margin`. Set `will-change: transform`.
- **Commit on velocity, not distance alone.** Track pointer velocity (px/ms across
  `pointermove`s) and commit when the gesture passes **either** the distance threshold **or**
  a flick-velocity threshold — so a fast flick flings instead of springing back.

## Theme — palette for chart, bundle semantic for state

The same two-jobs split as the canvas, with less theme forwarded.

- **Job 1 — chart / visualization layer.** Bar fills, ring segments, plot dots, selection
  highlights carry magnitude/proportion — pull from `xprops.presentationColorPalette` (or
  `presentationLighterColorPalette`); pick the shade that contrasts your chosen background.
- **Job 2 — state indicator layer.** Error ✗, correct / incorrect, warning,
  info must **not depend on the deck palette** and must **not** come from `--aha-*` vars.
  Bundle the function tokens into the plugin build from the design-system package, so the
  audience sees the same state colours as the presenter canvas. A correct or wrong answer
  uses the bundled answer pair (`--aha-answer-correct`, `--aha-answer-wrong` and their tints,
  colour rules section 11), for answers only.

| Token | Where it goes |
| --- | --- |
| `colorSuccess` | ✓ icon on a real success state |
| `colorError` | ✗ icon, validation error, destructive |
| `--aha-answer-correct` / `--aha-answer-wrong` | the correct-answer and wrong-answer disc (drawn only by `<aha-answer-mark>`), row edge and tints, answers only (colour rules section 11) |
| `colorWarning` | caution, "are you sure?" prompt body |
| `colorInfo` | informational note |

- **Use the FUNCTION token, not a lookalike accent.** `colorSuccess`, `colorError`,
  `colorWarning`, `colorInfo` are the semantic functions (all the default ink #1A1A1A under the colour rules; the glyph and wording carry the meaning). A bright accent
  that merely *looks* green/red (a teal such as `#20E8B5` as a tick) is wrong and fails contrast
  (~1.58:1 on white). On a dark deck the dark
  status glyph fails, so put it on a **bounded light fill** or use a white glyph on a black pill.
- **`textColour` is for text, not borders.** Bind body text to `xprops.slide.textColour`.
  Derive hairlines from `--aha-deck-stroke` (the ink at 12%), never from
  `textColour` directly.
- **Choose your own background.** No `baseColour` is forwarded — default to white / very
  light (works on light and dark decks), or derive a surface from the luminance of
  `textColour`.
- **Load the deck font, don't just name it.** `fontFamily` is only the font's NAME; this
  cross-origin iframe does not inherit the host's `@font-face`, so naming the family without
  loading the face renders all text in the browser serif fallback (the AHAM-642 bug). Call
  `useDeckFont(fontFamily)` in **this** iframe — its own call, separate from the canvas —
  with `'Plus Jakarta Sans'` as the fallback.

**Selection controls track the deck** (AHAM-701):

- **One accent per deck.** `presentationColorPalette[0]` is published as `--aha-color-primary`
  on the iframe's `:root` (with `--aha-button-primary-bg-hover` / `-bg-press` / `-text`) — the
  same value and the same code as the presenter canvas (see the `canvas` guide). `applyDeck` also writes `--aha-deck-palette-<n>` and `--aha-deck-palette-<n>-ink` for every palette colour, so a team bar or chip filled with a palette colour takes its text from the `-ink` token, never a hand-rolled flip. A thin non-text mark in a palette colour on the row surface (the answer list's `option-colours` strip) takes `--aha-deck-palette-<n>-graphic`, the same colour held at 3:1 against the surface. A checked
  **Radio / Checkbox**, a selected chip and the submit fill all read it, never Ant's fixed
  `colorPrimary` purple and never a 'toward-ink' selection variant. A local alias such as
  `--aha-control-accent` must be set from that same value. Only the label ink is picked by
  contrast (white or `#1A1A1A`, never `#000`), and a semantic colour is never a data colour (C31).
  A purple disc on a green deck is the FAIL.
- The **selected-answer ring / edge** takes the deck's **`textColour`** (not a near-black or
  a deepened accent) so it stays visible on a dark deck; the accent still marks the pick on
  the control and in label weight — the ring's only job is to stay visible.
- **Publishing the accent var is not optional.** Something in the render tree must actually
  **set** `--aha-control-accent` (inline `style` / `:style` on the control or an ancestor,
  from `presentationColorPalette[0]`). Referencing the var with only a purple fallback —
  never publishing it — ships purple on every deck.

**Sliders:**

- A slider / progress track is filled with `--aha-deck-stroke`, the deck ink at 12% (the same value as every track and
  panel hairline), and a filled part carries that same 1px hairline, so a coloured fill doesn't sink
  into a same-hue deck. Tracks and panel hairlines are the only 12% edges: a tappable chip, the dashed image drop area and an answer row's letter chip take `--aha-deck-stroke-chip`, the ink at 20%; the radio / checkbox control of an answer row takes `--aha-deck-stroke-hover`, the ink at 60% (3:1 against its surface), and the full ink on hover (the row hairline also rises to the ink at 40%).
- A horizontal slider's rail **lines up** with its min/max end labels — zero out Ant's
  default slider margin (~`margin: 10px 6px`), then either run the rail flush under the captions or
  inset it by the same intended amount on both sides (`<aha-scale-slider>` insets 16px); never an
  uneven leftover component margin.

**Section rhythm:** distinct labelled sections sit **≥24px apart** — wrap each section (its
label + its control) in its own tight `flex flex-col gap-2`, and space whole sections on the
outer column with `gap-6`. The 8px gap is for rows INSIDE one group; don't stand a per-label
`mt-2` / `mt-3` in for a real section break.

### Three tells that read as "AI-generated" — avoid all three

- **No pastel wash under same-hue ink.** Don't pair a pastel/tinted background with icon +
  text in the *same* hue. Bind ink to `textColour` (which tracks and contrasts), or pair a
  tint with genuinely high-contrast ink and clear hierarchy — not one hue at two brightnesses.
- **Corner radius on the DS scale.** Cards and panels **12px** (`--aha-radius-lg`, the DS card);
  option tiles, inputs and the submit button **8px**; nothing rectangular above 12px — including
  the OUTER wrapper, not just the tiles inside. 16 / 24px read toy-like. Intentionally circular elements (pills, chips, badges, avatars, dots,
  progress tracks) stay fully rounded.
- **No extra-bold weight.** Text uses weight **400 or 600 only** (the standard submit button is
  600). The one exception: a 20px section title or result headline the slide paints itself may be 700.
  No 700 anywhere else, and no 800 / 900.

**Borders are hairlines** (C32): a bounded white card **1px `--aha-border-default`** (#E3E3E3); a deck-owned
surface (field, track, panel) a **1px** `--aha-deck-stroke` (the ink at 12%) on every deck, light or dark. The 20% controls: a tappable chip, the dashed image drop area and an answer row's letter chip take `--aha-deck-stroke-chip` (the ink at 20%); an answer row's radio / checkbox control takes `--aha-deck-stroke-hover` (the ink at 60%), so its outline holds 3:1 (the dashed image drop area is one 2px edge, dashed).
The other 2px edge is the **selected-answer ring**: one solid ring of at most 2px, in the deck text colour (C17), with an optional small gap, on the picked answer option only (the native quiz option draws the same 2px ring).
No other 2px outline: never at heavy ink (55% `textColour` on a chip is the miss).

**One dark ink** (C33): `--aha-text-default` **#1A1A1A** on every surface — never the retired
indigo `#1A1A2E`, never `#000` for the dark label on the accent.

## Text economy — say it once, in plain body text

- **Don't label a control with text the control already states.** Two labelled True / False
  buttons don't need a "True or False" header or an "OR" divider — the buttons *are* the
  prompt. Delete any label, header or divider that merely repeats an adjacent control; a word
  earns its place only if it says something the controls don't.
- **Micro-instructions are the shortest possible phrase, in the DEFAULT body.** A hint like
  "Tap or swipe to answer" is one line of **16px, regular (400), the deck's `textColour`** —
  never a full-width pill, tinted card, shadowed chip or button-shaped box, and never semibold
  or muted-grey. Use **ONE shared instruction component** across every slide so the line never
  drifts in size / weight / colour between slides.
- **A self-paced result that moves on by itself** shows `<aha-pause-hint>` between the question
  image and the answer options, never a hand-built "Click and hold to pause" line: mount it from the
  question phase on (its row and its equal gaps above and below are reserved, so the options never
  move), call `start()` at the reveal and move on at its `aha-timeout`; `hold-anywhere` lets it own
  the press-and-hold and Space-hold gesture (hold pauses; letting go, leaving the window or a touch
  that turns into a scroll resumes). Same plain body treatment as the instruction line, centred; its texts are built in for
  40 languages, picked by `lang` or `locale`.
- **Primary copy stays at 16px (`--aha-size-l`), never `text-sm`.** 14px (`--aha-size-default`)
  is legitimate ONLY on secondary metadata beside a label — a vote-count chip, a percentage, a
  counter — never on the answer-option label, a chip label or the question restatement. And
  never `--aha-size-sm` for any of them: that token is 12px.

## Plugin self-renders submitted / waiting / correct-incorrect

For plugins the host shows **no** generic "Waiting…" screen — your iframe stays mounted and
**you render** every post-submission state:

- **Just submitted** — call `xprops.showToastSuccess(t('audience.submitted'))` for the
  announcement (host paints a consistent toast outside the iframe); **don't** re-implement a
  "Submitted" banner inside the iframe. After the toast, transition to results bars / quiz
  feedback / waiting.
- **Waiting for the next slide** — a calm holding state on the same surface; gentle motion if
  any, no noisy spinners.
- **Quiz correct / incorrect** — pair the semantic colour with a non-colour cue (✓ / ✗ plus the
  answer text). Bar fills stay in palette colour; the indicator carries the state.
- **Pre-submission empty state** — show the input affordance with placeholder copy ("Tap an
  option to vote"), never a giant "0" or empty chart (reads as broken).

Transitions must be **smooth** — re-report height via `onHeightChange` when a state change
legitimately changes content height, but avoid layout jumps >16px between adjacent states.

**Every interactive state animates** (C34): hover, selected, pressed and expanded transition with
`--aha-motion-*` durations and `--aha-ease-*` curves on a **persistent** node. Keep the option
nodes and toggle a class; rebuilding the list with `innerHTML =` on every tap gives each node a
fresh start, so the transition never fires. Honour `prefers-reduced-motion`.

## The standard submit button — one spec

Every built-in audience slide type uses ONE submit-button look (the host's `aha-antd-button`
in the **primary-alt** variant). On the **Developer Platform** use the DS element the iframe
already loads — `<aha-button variant="primary" block>`, coloured by `--aha-color-primary` set to
the deck accent. A **built** plugin without the DS package cannot import the host component, so
it rebuilds the same spec:

**Visual spec**

- **Full-width** block, fills the answer area.
- **Height** ~44–48px.
- **Soft rounded corners** 8px (`--aha-radius-default`) — no sharp 0px, no pill unless that's the deck style.
- **Background** = the deck's first palette colour `xprops.presentationColorPalette[0]` (or a
  `presentationLighterColorPalette` shade). **Never hard-code a brand colour, never leave a bare
  `type="primary"` on the fixed purple** (AHAM-701).
- **Text** = a readable ink chosen against the fill by luminance — white on a saturated/dark
  shade, dark ink on a light shade. **Don't hard-code white** (it disappears on a light shade).
  Semi-bold (600).
- **Edge** = a `--aha-deck-stroke` hairline (12% of `textColour`), so a purple button on a purple deck holds its shape.
- **Position** = end of the answer-area block, ~16px below (host may paint a sticky "Scroll to
  submit" pill above when you opt in).

**Interaction states — the part that breaks if skipped**

1. **Invalid input** → **disabled as a distinct NEUTRAL GREY surface** (grey fill + grey text),
   NOT the coloured fill at reduced opacity (a dimmed purple still reads enabled). No pointer
   cursor, `aria-disabled="true"`. Block submit until the user has picked / typed.
2. **Submitting** → an **inline spinner inside** the button — it does not disappear, change
   height, or move (no layout jump); lock it to prevent double-submit.
3. **Host `stopSubmission`** → a **locked state**: lock icon + i18n "submission closed" label
   replacing the submit label; button stays present (no reflow) but uninteractive.
4. **After submit completes** — scored quiz → a **circular badge** (a white ✓ on the correct green / a white ✗
   on the wrong red, from the bundled answer pair, colour rules section 11); non-scored → fire `showToastSuccess(...)` and
   transition to the plugin-rendered submitted / waiting state.

**Secondary actions** (Skip, Start voting) use a **lower-contrast variant** (surface + border,
or a desaturated palette shade), same height, same i18n discipline — the hierarchy must read
clearly as primary vs side option. Never paint two visually equal buttons.

**Wiring you must include**

- **`onSubmitButtonHeightChange(h)`** — the submit button's y-offset, so the host can paint the
  floating "Scroll to submit" pill when it sits below the fold.
- **`data-testid`** on every interactive element, kebab-case, scoped to the slide type
  (`audience-<slidetype>-submit-button`, `audience-<slidetype>-option-3`).
- **Label via `t(...)`** — never hard-coded "Submit" / "Send" / "Vote".

## Stage steppers and pickers — DS elements

On the Developer Platform a stage indicator is `<aha-stepper steps="…" current="…">` and a
type-to-pick field is `<aha-autocomplete size="large">` (16px text, 48px tall), both from
`lib/audience.js`. Never hand-roll the stepper dots or a `<div role="listbox">` under an `<input>`, and
never fill the current stage with the accent — the stepper marks it with ink, leaving the accent
on submit (C35). Mood glyphs are `system-smiley` / `system-sad-face` / `system-angry-face`.

## Host utilities — use them, don't reinvent

- **Toast** (`showToast*`) for any transient confirmation or lightweight error — if you need a
  toast, use the host's, never an in-iframe banner. Recommended for the "Submitted" notice so
  every slide type confirms the same way.
- **Modal**: no modal, sheet, dialog or enlarged picture ever opens inside the slide's iframe,
  whose edge cuts it off. Call `openPluginModal` with a page of the slide type's own: the host
  opens it over the whole screen, above its dark overlay, and `closePluginModal` closes it. On
  that page put `<aha-audience-modal>` (option details, an action, a confirmation). Paint no
  second overlay there. An answer's picture emits a cancelable `picture-expand`: open
  `<aha-audience-modal image fit-image>` with the option text, so the picture and its text show
  together; the sheet it opens when nobody cancels is deprecated in a slide iframe. Keep
  `<aha-image-preview backdrop="none">` for a picture with no text of its own. The example is
  under "Open a picture in the host's modal" below.
- **Sticky "Scroll to submit"** via `onSubmitButtonHeightChange(h)`.
- **Countdown** (`timeLimit`): in framed mode the host already paints the countdown progress bar
  above the iframe — **don't duplicate** it; use `xprops.timeLimit` as **logic only** (e.g. lock
  submit when `timeLimit <= 0`). The **host owns the expiry notice** ("Time's up") — don't draw
  your own deadline card (it double-announces and drifts from the host clock). In the rare
  full-canvas case, render the countdown bound to the live `xprops.timeLimit`, never static text
  or your own `setInterval`. **Never** write static time text ("30 seconds", "1 phút", "đếm
  ngược 30s") anywhere.
- **Layout helpers** — `scrollTo(y)`, `getWindowHeight()`.

### Open a picture in the host's modal

The opener:

```js
// audience.js: the slide itself
document.addEventListener('picture-expand', async (event) => {
  event.preventDefault();   // no sheet inside the slide's iframe
  const { image, title } = event.detail;
  try {
    await A.openPluginModal('/picture-modal.html', { image, title });
  } catch {   // this host rejects the call (it has no openPluginModal): show the picture in the page flow
    largePicture.src = image;
    largePicture.alt = title;
    largePicture.hidden = false;
  }
});
```

The modal page and its script. `<aha-audience-modal>` shows the picture on top and the option
text below; `fit-image` keeps both on screen at once, shrinking the picture to no less than 120px
tall, so a long text scrolls inside the card:

```html
<!-- picture-modal.html: the same <head> as audience.html (tokens, the DS audience entry, the SDK) -->
<body style="background:transparent">
  <aha-audience-modal fit-image></aha-audience-modal>
  <script type="module" src="picture-modal.js"></script>
</body>
```

```js
// picture-modal.js
const A = window.AhaSlidePlugin;
A.initZoidForAudience();
A.initializeApp();
const card = document.querySelector('aha-audience-modal');
A.onPluginModalOpen(async (data) => {   // data is pluginModalData; a preloaded page has none at boot
  const { image = '', title = '' } = data || {};
  if (image) card.setAttribute('image', image); else card.removeAttribute('image');
  card.setAttribute('image-alt', title);
  card.textContent = title;
  A.closePluginModal(await card.show());   // 'dismiss': the close button, Escape or a tap outside
});
```

## Out of reach — don't reinvent or assume

Owned by the host; don't render them and don't assume they're broken if you can't reach them:

- **Edge states** — lost connection, poll closed, kicked, last slide, slide skipped: the host
  overlays its own screen. Don't draw your own.
- **Logo / watermark / branding / plan-gating** — host layers outside the iframe.
- **Locale source** — `xprops.presentation.language` (presenter's choice), not the audience
  browser. Don't override; just translate.
- **RTL flip** — the host does not flip layout by language; if your slide type needs RTL, handle
  it yourself (`dir="rtl"` on the root, logical CSS).
- **Background** — `baseColour` and `backgroundImage` don't reach the iframe.

## Accessibility

- **WCAG AA** against your chosen background — 4.5:1 text, 3:1 large text and meaningful shapes —
  verified on **both** light and dark decks.
- **Focus visible** — keyboard users on tablets / laptops still join; don't remove the ring
  without replacing it.
- **No motion to convey meaning** — lost on bad connections and for `prefers-reduced-motion`.
- **Non-colour cue** paired with every colour-bearing signal — prefer an icon (✓ / ✗) over a
  verbose word chip; compact and language-neutral.
- **Honest chart geometry** — reserve a fixed-width slot on every row for a sometimes-present
  indicator (e.g. a leader trophy) so all bar tracks share width; a 55% bar must occupy 55%.

## Language — initialise from xprops, never browser

- The iframe has its **own** i18n instance (not inherited). Initialise locale from
  `xprops.presentation.language` with `xprops.currentUser.presenterLanguage` as fallback, and
  subscribe to host language changes mid-session.
- Format numbers / percentages with `Intl.NumberFormat(locale)` — not `.toFixed(...)` + `'%'`
  (some locales use `,` as the decimal separator).
- All user-visible text via `t(...)` — no hard-coded English in templates, buttons,
  placeholders, aria-labels, or tooltips.

---

*Full detail, screenshots, worked BAD/GOOD examples and the `AHAM-xxx` bug context live in the
the DS `audience` guide. Self-check any built audience surface with
the DS anti-slop judge (`audience` surface) — it emits a binary PASS/FAIL across the same contracts (C1..C22)
with a `Where / Evidence / Fix` block per failure — and fix every FAIL before shipping.*
