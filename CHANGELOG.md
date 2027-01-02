# Changelog

All notable changes to `@ahaslides-product/design`, **newest first**.

**The rule:** every merge adds one entry here, and you bump the version by hand. The entry heads as
`## X.Y.Z — YYYY-MM-DD` and the PR sets `version` in `package.json` and `agent/.claude-plugin/plugin.json`
to the same `X.Y.Z`. The top entry's version MUST equal `package.json` → `version` — `standards.mjs`
enforces it, so a PR that forgets either goes red. The `v<version>` release tag (what `npm publish`
ships) matches too. An undated or unnumbered heading fails the gate.

The gate rejects an unfilled `(#129)` placeholder in every released entry: link the **real** PR number.

**Format** — one entry per version:

```
## X.Y.Z — YYYY-MM-DD
### Added        ← new component / prop / token / export
### Changed      ← behaviour or API change to something that already shipped
### Fixed        ← bug / gate / doc fix, no API change
### Removed       ← a removed export / component / token
- one short bullet per change, written for a consumer; link the real PR: (#123) — never a bare (#125)
```

Include only the sections you touched. **Versioning is [SemVer](https://semver.org)** — pre-1.0:
an additive change (new component/prop/token) bumps **MINOR** (`0.x.0`); a fix with no API change
bumps **PATCH** (`0.0.x`); a breaking change also bumps MINOR until 1.0, and is called out in the bullet.

## 0.1224.0 — 2027-01-02
### Added
- Four icons for `<aha-icon>` moved unchanged from the old kit, with their own colours: `system-cloud-check-filled`, `system-cloud-warning-filled` and `system-cloud-slash` (connection good, unstable, lost) and `system-answer-wrong` (wrong answer). (#883)

### Changed
- Colour rules 7.1 and 11.1 and the colour judge name these four icons as the only ones that keep a green, yellow or red of their own. (#883)

## 0.1221.2 — 2027-01-02
### Fixed
- `<aha-modal>`: on a page laid out wider than the phone screen, such as the presentation editor, the window is at most as wide as the screen less 16 on each side. Before, it was up to 718 wide on a 375 screen. `contained` and `inline` windows are unchanged. (#885)

## 0.1221.1 — 2027-01-02
### Fixed
- `<aha-modal>`: footer buttons that do not fit side by side wrap onto the next line, for the built-in buttons and for `slot="footer"`. Before, two long labels on a phone ran out of the window. (#884)

## 0.1221.0 — 2027-01-02
### Added
- `<aha-chat-message>`: one line of a live chat for the presenter and audience apps. Avatar (emoji, picture, or a host's initials), the name in the participant's colour, a host mark, the message, the time on hover, join and leave lines (`kind="status"`), and a retry button on a message that failed to send (`state="failed"`, one composed `retry` event; `retry-label` is required, there is no built-in name, and focus stays on the line when a retry succeeds). `surface="deck"` follows the deck tokens for a dark deck; names and messages keep their own direction in right-to-left chats. A screen reader reads a line as "name: message". Display only: the app passes finished, translated strings. It imports nothing, shares one stylesheet across every line and adds no listener to an ordinary line, so it loads on its own when the chat opens. (#882)
- Icons: `system-presenter` and `system-info-filled`, the old kit's presenter and information glyphs unchanged, for the chat's host mark and retry mark. `lib/static-icons` carries both, which `<aha-chat-message>` draws as masks. (#882)

## 0.1220.0 — 2027-01-02
### Added
- 14 icons for `<aha-icon>` moved from the old icon kit the presenter and audience apps use, with their drawing and drawn size kept (single-colour ones take the text colour, multi-colour ones keep their own): `system-eraser`, `system-tray-arrow-down`, `system-line-segment`, `system-arrow-up-right`, `system-cell-signal`, `system-triangle`, `system-qr-code-sample`, `system-chat-check-filled`, `system-prohibit`, `system-profile-filled`, `system-user-filled`, `system-projector-screen-filled`, `system-emoji-bubble-filled`, `slidetype-idea-board`; and two pictures for `<aha-illustration>` from the same kit in their own proportions: `laptop-and-pc` and `audience-feedback`. (#879)
### Fixed
- `<aha-modal>` keeps 4px free around a field it scrolls into view, so the lower edge of the field's focus ring is no longer clipped. (#879)

## 0.1219.1 — 2027-01-01
### Fixed
- `<aha-modal>`: a field with `autofocus` low in a scrolling modal is fully in view in Safari too, where its lower edge could be cut off. (#880)

## 0.1219.0 — 2027-01-01
### Changed
- `<aha-modal>` starts focus on the first field inside it that carries `autofocus` (a native field or a DS field such as `<aha-input autofocus>`), and scrolls it into view. Without one, or when that field is hidden or disabled, focus starts on the dialog as before. (#878)

### Fixed
- `<aha-modal>`: Tab goes on from a scrolling list inside it, and reaches one that is the last stop, where it used to jump back to the ✕. (#878)
- `<aha-modal>`: Tab stays inside a modal that ends in a scrolling list in Safari too, where such a list is no Tab stop. (#878)
- `<aha-modal>`: Tab reaches the controls of an open popover that is drawn outside the modal, right after its trigger. The trigger names the popover with `aria-describedby`, or with `aria-controls` and `aria-expanded="true"`. (#878)

## 0.1218.2 — 2027-01-01
### Changed
- `<aha-select>`: picking the option that is already selected closes the list and emits no `change` (it used to emit `change` with the same value, so a host saved and reloaded for nothing) (#877)
### Fixed
- `<aha-select>`: the list takes focus as soon as it opens by click, Enter, Space or ArrowDown, so arrows, typed letters, Enter, Escape and Tab work at once. While open only opacity and transform animate, as on `<aha-dropdown>`; the list no longer stays unfocusable during its fade-in (#877)
- `<aha-select>` under `dir="rtl"`: the value on the closed control starts on the right (#877)
- `<aha-dropdown>`: a flyout that would leave the viewport flips to the other side only when that side has more room (it used to flip on any overflow, even into less room) (#877)
- `<aha-dropdown>`: a menu moved to another parent (a sorted or re-ordered row) acted twice on Enter or Space, because every attach added another `keydown` listener; the host listener is now bound once (#877)
- `<aha-dropdown>` under `dir="rtl"`: menu rows start on the right (label text, leading icon, locked crown and shortcut on the logical sides), the submenu caret and arrow keys mirror (ArrowLeft opens a submenu, ArrowRight closes it) and the flyout opens to the left, flipping to the right only when it would leave the viewport and the right has more room (#877)

## 0.1218.1 — 2027-01-01
### Changed
- `<aha-loader>`: every splash loader now starts on the finished logo, including one that replaces another. A loader no longer carries on the loop of the one before it, so a screen that swaps one loader for another shows the logo again at the swap; an app that needs unbroken motion keeps one loader on screen. No API change. (#876)

## 0.1218.0 — 2026-12-31
### Changed
- `<aha-button loading>` does nothing when activated: a click by mouse, Enter, Space or `element.click()`, and a double click, is stopped on the element, so it reaches no `click` or `dblclick` listener there, is not tracked again, and does not follow a link or open a card around the button. Focus, hover, tooltips and the `progress` cursor work as before. Two kinds of capture listener still hear the click, as before: one added to the element before it is defined, and one on an element around the button. (#872)

### Fixed
- `<aha-button loading>` tells screen readers it is busy: the inner button gets `aria-busy="true"` while loading, unless the element carries its own `aria-busy`. Nothing to change in your code. (#872)

## 0.1215.4 — 2026-12-31
### Fixed
- `<aha-loader>`: a loader drawn within one second of the last visible one carries on that loop without a jump, even when the old one was removed first. 0.1215.3 only carried on while the old loader was still on screen, so a short blank between two loaders (a direct link that swaps its loader for another) restarted the loop. A loader that appears alone later than that still opens on the finished logo, and a loader that was hidden and not removed counts from the last moment it was visible. Nothing to change in your code. (#875)

## 0.1215.3 — 2026-12-31
### Fixed
- `<aha-loader>`: a loader that shows up on its own opens on the finished logo every time, not only the first one on a page. 0.1215.1 counted one shared loop from the moment the page opened, so a loader shown later started mid-loop. A loader now joins the loop only when another loader is visible on the page as it appears, which is how a hand-over looks (the next loader is added before the last one is removed), so a hand-over still carries on without a jump. A hidden loader (a closed panel's, say) does not hold the loop for a new visible one. Nothing to change in your code. (#874)

## 0.1215.2 — 2026-12-31
### Fixed
- The publish job that should have opened version-raise pull requests in the apps is gone: its token was never set, so it never opened one. `.github/scripts/bump-consumer.sh` stays for running by hand or by an agent, and `.github/ds-consumers.json` now lists ten apps. Nothing to change in your code. (#873)

## 0.1215.1 — 2026-12-31
### Changed
- `<aha-loader>`: every splash loader on a page now plays at the same point of its loop, so when one loader replaces another (the editor opening through two to four loaders in a row) the motion carries on instead of jumping back to the logo. A new loader joins mid-loop rather than opening on the finished logo. The tiles, `engine="svg"` and reduced motion are unchanged. Nothing to change in your code. (#869)

## 0.1213.0 — 2026-12-31
### Changed
- 14 properties that could only be read can now be set too, and setting one does the same as setting the attribute: `name` on `<aha-radio>`; `options` on `<aha-segmented>` (a list, or its JSON or pipe text); `name`, `src`, `size` and `tooltip` on `<aha-avatar>`; `flip` and `trigger` on `<aha-popover>`; `readonly` on `<aha-rate>`; `name`, `email` and `src` on `<aha-user-info>`; `accept` and `multiple` on `<aha-uploader>`. Vue 3 and React 19 set these as properties, so until now Vue 3 lost the value and React 19 threw an error. HTML, `setAttribute`, Vue 2 and React 18 are unchanged. If a Vue 3 page has one of these without `.attr`, the value now shows, so check that page when you update. (#868)

## 0.1212.3 — 2026-12-31
### Fixed
- Marketing cards (Cards, Features, Pricing): the card eyebrow (`.aha-marketing-card__eyebrow`) is no longer styled in capitals, so it shows as written, in sentence case (voice rule 10.7). Write eyebrow text in sentence case. (#867)
- UX writing guideline: the all-caps label exception now says marketing surfaces follow voice rule 10.7. (#867)

## 0.1212.2 — 2026-12-30
### Fixed
- `<aha-loader>`: a loader inside an iframe that the page then removes no longer keeps running. It raised a "ResizeObserver loop" error on every frame and kept its animation loop going until the page closed. Looks and timing are unchanged, nothing to change in your code. (#866)

## 0.1212.1 — 2026-12-30
### Fixed
- `<aha-answer-list>` and `<aha-answer-option>`: setting an attribute to the value it already has no longer redraws the rows, so a page that sets every attribute again on each live count stays responsive on slow phones. Nothing to change in your code. (#865)

## 0.1212.0 — 2026-12-30
### Changed
- Voice rules, the brand director's social copy rules of 17 December: new 13.30 to 13.37 (don't manufacture profundity, every hook makes sense on first reading, don't manufacture problems to create hooks, don't force metaphors, don't narrate what the audience can already see, don't rewrite copy per channel without a good reason, simplicity can be the strongest choice, and the final editorial checks). Tagged external, social-ads; they cross-reference 13.2, 13.3, 13.4 and 13.20. (#861)
- Voice rules, the brand director's calls of 30 December: the homepage headline is never a description in body copy and feature pages may describe AhaSlides by their feature (5.5); "maths" in everything people read, "math" only in search keyword fields, hashtags and URLs (10.6, 14.3); sentence case applies in every language, styled capitals count and a genuine question keeps its question mark (10.7); local language only in checked emails aimed at one market (new 10.12). (#861)
- Colour rules, the brand director's calls of 30 December: an unfamiliar audience is no reason to leave the brand look (4.5); a real product screenshot may sit in its own white card (4.7). (#861)

## 0.1210.4 — 2026-12-29
### Fixed
- Features and Testimonials card scrollers: a linked card's hover shadow is no longer cut off at the bottom or at the sides of the first and last card. (#864)

## 0.1210.3 — 2026-12-29
### Fixed
- `<aha-rank-list>`: the ordinal badge now fills with the deck accent and takes its numeral from `--aha-deck-accent-ink` (black or white, whichever reads on the accent), instead of a fixed white numeral on the 3:1 deepened mark. A light accent such as yellow gets a readable black numeral; a Vivid Pink (#E70E68) or dark accent gets a white numeral, whatever the deck ink is. With no deck variables the badge is unchanged. (#862)

## 0.1210.2 — 2026-12-29
### Changed
- Linked website cards (Marketing cards, including those in the Features and Pricing sections, and Testimonials cards) no longer move up on hover: they keep the pink border and drop shadow. (#863)

## 0.1210.1 — 2026-12-23
### Changed
- Picture tiles (`<aha-answer-option tile>`, set by `<aha-answer-list columns="tiles">`): the picture panel now sits flush with the card's top, left and right edges, inside the 1px border, with its top corners following the card's inner radius (7). The label and control area keeps its padding; stack rows are unchanged. (#860)

## 0.1210.0 — 2026-12-22
### Added
- `noPictureHtml` from `@ahaslides-product/design/canvas` and `/audience`: the landscape drawing for an option that has no picture. Use it instead of a picture icon, give it the box's width and height, and set `fill` on `.no-picture`. (#859)
### Changed
- `<aha-chart type="bar">`: when other options have pictures, an option without one now shows that drawing in its square, instead of a small picture icon. The square keeps its size. (#859)

## 0.1209.1 — 2026-12-22
### Changed
- `<aha-answer-list columns="tiles">` and `<aha-answer-option tile>`: an option with no picture, or one that fails to load, now shows a faint landscape drawing that fills its 4:3 panel, instead of a picture icon that changed size and shade once the option had votes. It looks the same with and without votes, so the count stays easy to read. Nothing to change in your code (#858)

## 0.1209.0 — 2026-12-22

### Changed
- The AhaSlides CDN (`assets-cdn-public.ahaslides.com/ahaslides-design/…/lib/`) now serves `canvas.js`, `audience.js`, `settings.js` and `all.js` as one esbuild bundle each, at the same URLs and with the same exports, so a page loads the surface in a handful of requests instead of 20 to 150. The modules that hold state other files share (`deck.js`, `audience-deck.js`, `canvas-deck.js`, the icon and illustration registries, `illustrations*.js`, `aha-audience-modal.js`, `aha-toast.js`, `aha-notification.js`) stay separate files the bundles import. Every per-component file is still published, and each original entry stays reachable as `<entry>.unbundled.js`. Git `lib/`, jsDelivr and the npm package are unchanged (#857)

## 0.1208.1 — 2026-12-22

### Changed
- Audience: an answer picture's `picture-expand` now opens `<aha-audience-modal image fit-image>` with the option text (`detail.title`) on the modal page, so the picture and its text show together; the example removes `image` when there is none. The guide, guidelines, library example and the answer-option, answer-list, rank-list and audience-modal contracts say so; `<aha-image-preview backdrop="none">` stays for a picture with no text of its own (#856)

### Fixed
- `<aha-audience-modal fit-image>` keeps the whole picture and a short text on a phone screen at once: the picture shrinks to leave room for the text, to no less than 120px tall, and a long text scrolls inside the card. A tall picture with two lines of text used to scroll on a 360x640 phone. A details modal without `fit-image` is unchanged (#856)
- `<aha-audience-modal>` with a picture and no text leaves the same 24px under the picture as beside it; it used to leave 40px (the picture's 16px margin on top of the body padding) (#856)

## 0.1208.0 — 2026-12-21

### Added
- Audience: the expand button of a picture in `<aha-answer-option>` (rows and tiles, also through `<aha-answer-list>`) and `<aha-rank-list>` emits a cancelable, composed `picture-expand` (`detail: { image, title }`). Call `preventDefault()` and open a modal page with `openPluginModal`. Nothing changes when nobody cancels it (#855)
- `<aha-image-preview backdrop="none">` for that modal page: no overlay of its own (the host paints it), the whole picture fits any phone, and the close button is 36px in the window's top right corner. It also loads with `lib/audience.js`. Without the attribute it looks and works as before (#855)

### Changed
- Audience guideline: no modal, sheet, dialog or enlarged picture opens inside a slide type's iframe. Open a page of your own with `openPluginModal`, holding `<aha-audience-modal>` or `<aha-image-preview backdrop="none">`; the guide has a copyable opener and modal page. Anti-slop audience C4 checks it. The built-in picture sheet is deprecated in slide iframes and still opens when `picture-expand` is not cancelled (#855)

## 0.1206.3 — 2026-12-21

### Changed
- `<aha-loader>`: 78px is the largest logo size. `--aha-loader-size` now defaults to 78px (was 112px) and is capped at 78px: a larger value draws at 78px, a smaller one is unchanged, and the drawing box (1.5 × the logo) and the four/six-dot pick read the same capped value. Percentage, `min()` and `calc()` values still work. Loaders set above 78px shrink on upgrade: workspace-app large 96px, aha-report 160px, stpancras-presenter-app large 96px and 78.4px (#854)

## 0.1206.1 — 2026-12-17
### Changed
- Every loading spinner turns twice as fast (DESY-656, #853). `<aha-loader>`: the splash speed is 2.3x (was 1.15x), so the loop and `element.cycleMs` / `AhaLoader.CYCLE_MS` are 2000ms (was 4000) for every look; the dot ring now gathers in 0.22s (was 0.43s) and spins for about 0.5s (was about 1s) before it gathers again. `<aha-spin>` ring 0.45s per turn (was 0.9s), and the `loading` rings of `<aha-button>` and `<aha-dropdown>` 0.35s (was 0.7s), as does the docs-search spinner. Shape, size and colour are unchanged. Unchanged on purpose: `prefers-reduced-motion` (aha-spin 2.4s, the still logo), the `variant="tiles"` fallback (7.5s) and the rings already at `--aha-motion-slow` (.3s: aha-switch, aha-image-dropzone, aha-image-action-button).

## 0.1206.0 — 2026-12-17
### Added
- `<aha-breadcrumb no-current>`: a boolean attribute for a trail whose page heading sits right below it. No crumb is the current page, so the last entry with an `href` renders as a link instead of bold text, and the heading is not repeated. Default behaviour is unchanged. (#852)

## 0.1205.3 — 2026-12-15
### Fixed
- Audience criterion C3 (one column on a phone) now passes the design system's picture answer grid, `<aha-answer-list columns="tiles">`, whose tiles sit two across on a phone. It is one control in the column, not side-by-side panels. A hand-built two-column grid of answers still fails. The audience guideline and guide say the same. (#851)

## 0.1205.2 — 2026-12-15
### Fixed
- `<aha-answer-list columns="tiles">` and `<aha-answer-option tile>`: a picture that fails to load now shows the same placeholder picture icon as an option with no picture, instead of an empty grey box, and drops its expand button. A new `image` value is tried again, and a picture that loads later comes back. The placeholder now also stays behind a count or the reveal result, larger and fainter, instead of leaving a plain grey panel. Rows outside tiles are unchanged. (#850)

## 0.1205.1 — 2026-12-15
### Fixed
- `<aha-answer-list columns="tiles">` and `<aha-answer-option tile>`: an option with no picture now shows a placeholder picture icon on its 4:3 panel, so the panel no longer looks like an empty grey box. The icon is decorative and steps aside when a count or the reveal result sits in the middle of the panel. Nothing to change in consumer code; rows outside tiles are unchanged. (#849)

## 0.1205.0 — 2026-12-15
### Added
- `<aha-answer-list columns="tiles">`: a picture grid for the audience phone. Tiles are at least 140px wide (two across from 288px), each with its picture on top at 4:3 (whole picture shown), the control and the whole label under it with no line limit, and the expand button as a corner chip that is hidden until the tile is hovered, keyboard focused, or (on touch devices) picked, so a tap on the picture picks the option and reveals the chip; it stays in the tab order and the accessibility tree, fades in over 200ms and does not move under reduced motion. Tiles side by side are always the same height, with the pictures level. An option with no picture keeps an empty grey picture panel so the row lines up. At the reveal the picture darkens and the tick or cross sits in its middle with the count under it, as in the classic audience app; the radio, checkbox or letter chip stays, disabled, so the label never moves, and `result-position` and `control-at-reveal` have no effect in tiles. Before the reveal a count sits in the middle of the picture in a dark pill. Tiles draw no colour strip, so `option-colours` has no effect on them; list rows keep it. New `tile` attribute on `<aha-answer-option>`, which the list sets. `stack` and `grid` are unchanged; Other and expandable rows are not supported in tiles (#845)
- `<aha-answer-list option-labels>`: while the letter or number chips show, pressing that key on a keyboard picks the row, as a tap does. On by default wherever `option-labels` is set; `letter-keys="off"` turns it off. It is ignored with a modifier key, while typing in a field, under an open dialog and once the question is answered; a page with several lettered lists needs focus in the list. Each row announces its key with `aria-keyshortcuts` (#845)

## 0.1204.0 — 2026-12-15
### Added
- Every component names its keys: `a11y.keyboard` in each contract lists the keys that work and what each does, where focus goes (tab order, on open, on close, when disabled), the keys that do not work yet, and the code it was read from. It renders as a Keyboard section on each component page, in `<slug>.md`, `llms-full.txt` and `<slug>.llms.txt`, and as `a11y` in `<slug>.agent.json`. `standards.mjs` fails a contract without it, and one that claims nothing to focus while its `lib/` source has a control, `tabindex` or key handler (#847).

## 0.1203.0 — 2026-12-15
### Added
- Every guideline rule states how strong it is: `level` (must, must-not, should, should-not) and `checkedBy` (automated or manual), with `checks` naming the gate check for the 28 automated rules. Guideline pages, `.md` files and `agent.json` feeds show it as a label, e.g. **[MUST · manual]**; `standards.mjs` fails a rule with no level or a `checks` id that no gate has (#848)
- `notAllowed` on component contracts: the prop combinations and uses a component does not support, each citing the prop description or gate check that already says so. 21 components carry 36 entries; they show as a "Not allowed" table on the component page, on the Settings page and its `.md`, in the component's `.md` and `.llms.txt`, and in its `agent.json` (#848)
- `custom-elements.json`, a Custom Elements Manifest 2.x for every `<aha-*>` element (attributes with type, default and description, events, slots, methods, CSS properties and parts), set as `customElements` in `package.json` and served on the docs site (#848)
- `tokens.dtcg.json`, every token in the W3C Design Tokens Format (`$value`, `$type`, aliases kept), exported as `@ahaslides-product/design/tokens.dtcg.json` and served on the docs site; `llms.txt` lists both files (#848)

## 0.1201.0 — 2026-12-14
### Removed
- Breaking: `<aha-loader logo-only>` is gone (the logo alone, with no dot ring), with its examples and playground control; an element that still carries `logo-only` shows the default splash. No app rendered it (#846).

## 0.1198.3 — 2026-12-11
### Fixed
- `<aha-tooltip>` no longer measures its trigger or places its bubble when it connects closed: it does both on first show (hover, focus, tap, click or `open`). A list of 50 closed tooltips now connects with 1 layout instead of 101, in about half the time; position, `data-placement`, a11y and events are unchanged (#844)

## 0.1198.2 — 2026-12-11
### Changed
- CDN `latest/` files add `stale-while-revalidate=86400`: CloudFront serves them with an `Age` past the 10-minute browser lifetime, so browsers re-fetched every module on each load; now they use the cached copy and refresh it in the background (#843)

## 0.1198.1 — 2026-12-11
### Fixed
- `<aha-checkbox>` no longer holds a hidden native `<input>` inside its `role="checkbox"` host, so axe no longer reports `nested-interactive` (WCAG 4.1.2) and a screen reader meets one control. Clicking the label and Space still toggle; `change` fires as before. (#842)
- `<aha-popover>` sets `aria-haspopup` and `aria-expanded` on the focusable control in its trigger slot (a slotted `<button>`, the control inside an `<aha-tooltip>`, or the inner button of an `<aha-button>`) instead of the role-less `span.trigger`, which axe reported as `aria-allowed-attr`. The state is kept when an `<aha-button>` re-forwards its own host attributes or swaps its inner element, and `<aha-modal>` still takes Escape while a hover or focus popover's trigger is expanded. (#842)

## 0.1198.0 — 2026-12-11
### Changed
- Voice rules, brand director calls from the BRGO-43 retro: 10.6 governs spelling, not word choice ("co-worker" is fine when spelled the British way). New 10.11: greet people as "Hi {first name}", "Hi there" with no name, never an invented group name. New 9.11: community replies may be looser, as long as nothing is completely outrageous. 10.10: a newsletter may carry one clear call to action per section. Colour rule 2.11: a requester who insists may use the partner logo in full colour as an exception, raised with the brand director first. (#841)

## 0.1197.0 — 2026-12-11
### Changed
- Voice rules: the discount wording (say what it is off, "up to" only across several discounts, compare like with like) is now a suggestion anyone may overrule without sign-off (13.28, out of 13.27; 16.5 says so). New rule 13.29: an AI-made presenter is labelled on YouTube, in the description and with the "altered or synthetic content" setting. (#840)

## 0.1196.0 — 2026-12-10
### Fixed
- Nine slide-type icons (`slidetype-spinner-wheel`, `-qa`, `-poll`, `-youtube`, `-qr`, `-image`, `-list`, `-document`, `-ranking`) are redrawn on whole-pixel coordinates (24 grid, 2px stroke, same shapes), so they render as crisp as the rest at 24px instead of grey and soft. (#839)

## 0.1195.0 — 2026-12-10
### Removed
- `<aha-loader look="eight-dots">` and its 3652ms loop are gone, together with the eight-dot code path. `look="eight-dots"` and `<html data-aha-loader-look="eight-dots">` now show the default sized-dots like any unknown value; every element's `cycleMs` and `AhaLoader.CYCLE_MS` are 4000. The only known consumer, stpancras-presenter-app PR #7845, is updated in the same task (DESY-614, #838).

## 0.1193.0 — 2026-12-09
### Added
- `<aha-loader look="sized-dots">`: plays four-dots when the logo is 48px or less and six-dots above, picked from `--aha-loader-size` as drawn. It is the new default (below) and can also be set explicitly or page-wide with `<html data-aha-loader-look="sized-dots">` (DESY-614, #836).
### Changed
- **`<aha-loader>` now plays `look="sized-dots"` by default** (DESY-614, #836). With no `look` attribute and no `<html data-aha-loader-look>`, the splash draws four dots when the logo (`--aha-loader-size` as drawn, so `min()`/`calc()` values work) is 48px or less and six dots above, and re-picks on the next frame when the size crosses 48px. With no layout to measure it shows six dots. Every consumer app sees this on its next bump of the DS; the loop is 4000ms for both rings, so `AhaLoader.CYCLE_MS` is now 4000 (it was 3652) and `element.cycleMs` is 4000. A `look` value that is not a look shows the new default. Both engines, both entries (`aha-loader`, `aha-loader-splash`); `logo-only`, `variant="tiles"`, `four-dots` and `six-dots` are unchanged. To go back, set `look="eight-dots"` on a loader (or `<html data-aha-loader-look="eight-dots">` for the page), which keeps the previous ring of eight small dots and its 3652ms `cycleMs`, or revert this release.

## 0.1191.1 — 2026-12-09
### Fixed
- **Interactive-states gate: a page whose React demo never rendered is no longer judged** (DESY-645, #837). When a CDN script (antd, React) failed to load, `state-check.mjs` measured the empty page, so baselined controls such as the Slider handle and the Data table sort headers read as fixed and the gate went red on unrelated commits. It now reloads the page and, if `#react-root` is still empty, reports the page as not measurable. No component change.

## 0.1190.0 — 2026-12-08
### Added
- **Menu: a leaf with `href` is a real link** (DESY-644, #835). `<aha-menu>` draws it as an `<a>` that looks the same as a button row, so a side nav gets the browser's URL preview, open in new tab and Copy link address. A plain click or Enter emits `select` and follows the link; a host that routes in JS calls `preventDefault()` on `select`, now cancelable. Rows without `href` are unchanged. To revert, remove `href` from the items.

## 0.1189.0 — 2026-12-08
### Added
- `<aha-loader look="six-dots">` (or `<html data-aha-loader-look="six-dots">`): an opt-in look with six smaller dots (radius 60, about 20% under four-dots) that turn one full turn per 4.6s loop (`element.cycleMs` 4000), twice as fast as four-dots. Same gather, bloom and flower close; both engines. `four-dots` and the default `eight-dots` are unchanged (DESY-614, #834).

## 0.1188.0 — 2026-12-08
### Changed
- **Auto-advance bar: no top line, and the fill is the deck ink** (DESY-643, #833). The 1px deck-ink line along the top of `<aha-auto-advance-bar>` is gone, with no option to bring it back. The fill is now the deck ink (`--aha-deck-ink`, `--aha-text-default` without a deck; the `ink` attribute overrides it per element) instead of the deck accent: the audience iframe is never sent the deck background, and without the line the accent falls to 1.00:1 on a deck whose background is its accent and to 1.01:1 to 1.61:1 on mid-tone coloured decks, while the ink keeps 3.39:1 to 21:1 on every measured deck. The host is no longer `aria-hidden`; the fill is.
### Added
- **Auto-advance bar: `fill="ink|accent"`** (DESY-643, #833). `fill="accent"` paints the deck accent (`--aha-deck-accent`, the DS primary without a deck; the `accent` attribute still overrides it), so a page can switch the look with one attribute; switching it mid-run recolours the bar without restarting the drain. Ink stays the default, and any other value is ink. The accent falls under 3:1 on mid-tone coloured decks (1.01:1 on a mid blue, 1.33:1 on teal green, 1.61:1 on orange, 1.58:1 on violet, 1.00:1 where the background is the accent).
- **Auto-advance bar: it says the wait to screen readers itself** (DESY-643, #833), so it needs no `<aha-pause-hint>` for an accessible timing cue. A visually hidden polite `role="status"` (`::part(status)`) says "Next question in 3 seconds" once at `start()` and `resume()`, "Paused" at `pause()`, and empties at `reset()`, at the end and on disconnect. Built-in words for the same 40 languages as the pause hint, picked by the new `locale` attribute or the nearest `lang`, with the seconds phrase from `Intl.RelativeTimeFormat`; `advance-label` (`{time}`, `{n}`) and `paused-label` override them. New exports `autoAdvanceBarText` and `AUTO_ADVANCE_BAR_STRINGS`. MINOR, not a patch, because it adds attributes (`fill`, `locale`, `advance-label`, `paused-label`), a part and exports.

## 0.1187.0 — 2026-12-08
### Added
- **Auto-advance bar: `<aha-auto-advance-bar>`, the 4px full-width bar a self-paced view shows while a result moves on to the next question by itself** (DESY-643, #832), in `lib/audience.js` and as `@ahaslides-product/design/aha-auto-advance-bar`. The fill is the deck accent (`--aha-deck-accent`, the DS primary without a deck; `accent` and `ink` override per element), the same for every result; a 1px deck-ink edge along its top keeps 3:1 against coloured decks, including a deck whose background is its own accent. It drains as one linear scaleX animation on a persistent node over `duration` (default 3000ms), keeps draining under reduced motion, and fires `aha-advance` once (`{ remaining, endsAt }`) from a timer keyed on `endsAt`, so a background tab still moves on. `start({ duration, endsAt })`, `pause()`, `resume({ endsAt })`, `reset()`, `autostart`, reflected `state`, `remaining`, `endsAt` and `fraction`. `placement="bottom"` fixes it to the iframe's bottom edge and `offset` (or `--aha-auto-advance-bar-offset`) lifts it to the top edge of the host's result banner. Hidden from screen readers. Pairs with `<aha-pause-hint>`: forward its `aha-pause` and `aha-resume`. To revert, delete `lib/aha-auto-advance-bar.js`, its contract and parts, and its `exports` and `files` lines.
- Audience guide section "Self-paced auto-advance" (placing the bar on the host banner, wiring it to the pause hint); audience judge criterion C15 names `<aha-auto-advance-bar>` as the one auto-advance bar; the audience guideline and Audience Library list it (DESY-643, #832).

## 0.1186.0 — 2026-12-07
### Added
- **Pause hint: `<aha-pause-hint>`, the "Click and hold to pause (2s)" line of a self-paced view whose result moves on by itself** (DESY-640, #831), in `lib/audience.js` and as `@ahaslides-product/design/aha-pause-hint`. Plain body text like `<aha-instruction-line>` (16px / 24px regular deck ink, centred, unboxed, `::part(text)` for the self-paced size steps), with an equal gap above and below from `--aha-pause-hint-gap` (default `--aha-space-16`). It owns the countdown (`seconds`, default 2; `start({ seconds, endsAt })`, `pause()`, `resume()`, `reset()`, `autostart`), reflects `state` (idle, running, paused), and fires `aha-pause`, `aha-resume` and `aha-timeout` (once) with `{ remaining, endsAt }`. Wording follows the last pointer ("Click" for a mouse, "Tap" for touch and pen; `(hover: hover) and (pointer: fine)` before any press; `mode` forces one). All three labels share one grid cell, so the row is reserved from mount and the options never move. Opt-in `hold-anywhere`: pressing and holding off a control pauses, and pointer up, a touch that turns into a scroll (pointercancel), losing focus, the pointer leaving the document, the page going hidden, a disconnect or removing `hold-anywhere` resumes with the time left; holding Space with focus off a control does the same (key repeat ignored; Space with a modifier or while composing is left alone). A release never undoes the page's own `pause()`. Pointer listeners are passive and never call `preventDefault`, so touch scrolling still works; a touch hold only blocks the long-press menu. A polite status line says each state once. The texts are built in for 40 languages ("Click and hold to pause ({n}s)", "Tap and hold to pause ({n}s)", "Paused. Release to continue"; i18n keys `paHoldClick`, `paHoldTap`, `paHeld`), picked by the `locale` attribute or the nearest `lang`, with `{n}` formatted for the locale (the `locale` property sets the attribute; `wording` reads click or tap); `click-label`, `tap-label` and `paused-label` override one. Also exported: `PAUSE_HINT_STRINGS`, `pauseHintStrings(locale)`, `isOnControl` and `PAUSE_HINT_CONTROLS`. To revert, delete `lib/aha-pause-hint.js`, its contract and parts, and its `exports` and `files` lines.
- Audience judge criterion C13 names `<aha-pause-hint>` as the one self-paced pause hint; the audience guideline and Audience Library list it (DESY-640, #831).

## 0.1185.0 — 2026-12-07
### Added
- `<aha-leaderboard>` `highlight` attribute and property: the entry id of one row to pick out (the player's own row on a results screen), at size="stage" and size="phone". The row keeps its deck palette bar, gets a 2px deck-ink ring 2px outside its track, carries `aria-current="true"` and is scrolled into view on render and when it moves, on the canvas too. Opt-in: a board without `highlight` renders as before, and `me` still adds "(you)" on the phone (DESY-638, #830)

## 0.1184.4 — 2026-12-06
### Changed
- `<aha-slide-type-row>` hover: the row no longer fills on hover, focus or press; the slide type name turns pink (`--aha-text-link`) with a colour transition instead. The tile pink 5%, Try, preview card and focus ring are unchanged (LASP-118, #829)

## 0.1184.3 — 2026-12-05
### Fixed
- `<aha-slide-type-row>` preview card: the card is now radius 12 and the 16:9 media inside it radius 8, so the inner corner is no rounder than the outer one (LASP-111, #828)

## 0.1184.2 — 2026-12-05
### Fixed
- The render gate no longer fails intermittently on untouched components with `readyExpr never became true within timeout` (DESY-634, #827): the page-ready wait now has its own budget that starts after Chrome has launched and connected, instead of sharing one clock with the launch, and a conformance probe that still hits that timeout is retried once with a fresh Chrome and a visible `retry:` line. A real hang still fails on the second attempt. Test harness only; no rendered component, token or export changes.

## 0.1184.1 — 2026-12-04
### Fixed
- `--aha-deck-answer-wrong` on a light deck is now deepened 15% toward black like the green, so the cross disc holds 3:1 on a mid-grey deck (WCAG 1.4.11): 2.65:1 on the tinted wrong row and 2.53:1 on a dimmed row before, 3.43 and 3.28:1 after, with the mark at the start or the end. The tick holds 3.2:1 or more on every deck, unchanged; white, light-grey and pastel crosses rise to 4.0:1 or more, dark decks are unchanged, and the white glyph on the disc rises from 5.0 to 5.9:1 (#826)

## 0.1184.0 — 2026-12-04
### Changed
- Website > Cards is split into two groups, Library and General: a marketing page's `groups` list and each snippet's `group` field drive the headings in the grid and list views, the Markdown and the agent feed (#817)
- Website > Cards, Library: the Slide type row card is the shared `<aha-slide-type-row>` web component (#818), so the row the library profile page shows is documented in one place (#817)
### Removed
- Website > Cards: the standalone Slide type card snippet and its Developer and Rating facts strip (`aha-marketing-card__facts`, `__fact`, `__count`). Breaking for a page that pasted the old card; use `<aha-slide-type-row>` (#817)

## 0.1183.0 — 2026-12-04
### Fixed
- `<aha-answer-option>` reveal: the tick and cross discs now hold 3:1 against the tinted correct and wrong rows (WCAG 1.4.11), including the self-paced view with `result-position="end"`. `applyDeck` writes `--aha-deck-answer-correct` and `--aha-deck-answer-wrong`: on a dark deck both are the fixed answer colours lifted 25% toward white; on a light or pastel deck the green is deepened 15% toward black and the red is unchanged. Measured on decks from near-black to mid-grey, dark before to after: cross on the picked row 2.52 to 3.79, tick on the picked row 2.77 to 4.08; light, light-grey and pastel tick on the picked row 3.67 to 3.94 before, 4.80 to 5.16 after (#822)
- `control-at-reveal="keep"`: a picked control stays at full strength on the tinted verdict row (it was faded to 70%), lifting the checkbox fill from 2.85 to 3.0:1 on light and pastel decks in our rendering to 3.6 to 3.9:1 (#822)
- `control-at-reveal="keep"` on a dark deck: the picked control gets a deck-ink border (`--aha-deck-control-ring`, written by `applyDeck`; none on a light deck), so its edge holds 12.7 to 13.8:1 against the tinted wrong row on near-black and mid-grey decks whatever the accent. The fill alone cannot reach both 3:1 on the row and 4.5:1 for the white tick (#822)
- A count slot with no votes yet is empty until the reveal: with `count-mode` set from the open state and `count` absent or 0, the slot no longer shows "0" before the reveal; a live count above 0 and a revealed 0 still show (#822)

## 0.1181.0 — 2026-12-04
### Added
- **`control-at-reveal="keep"` on `aha-answer-list` and `aha-answer-option`** (opt-in, forwarded to every row): the radio or checkbox control stays at the reveal, disabled (no pointer events, `.7` opacity, `.55` on a dimmed row) with a picked row still checked, for single and multi select. With the mark at the start the order is control, mark, text, and the mark slot is reserved from the open state so the label never moves at the reveal; with `result-position="end"` the control shows in the slot it already keeps. Image-only and `no-control` rows are unchanged. The default is unchanged: the control disappears at the reveal. DESY-631 (#825)
### Fixed
- The count slot is reserved for `result-position="start"` too whenever `count-mode` is set from the open state, so a long label no longer rewraps when counts arrive at the reveal (320px to 284px, a 150-character row 112px to 136px before). The slot is now 6ch, right-aligned, for both positions: 4ch was 2px short of a two-digit people count, which still rewrapped a long row at the reveal. DESY-631 (#825)

## 0.1179.1 — 2026-12-04
### Changed
- CDN `latest/` files are cached for 10 minutes in browsers and 1 day at the CloudFront edge (was 5 minutes for both); every publish already invalidates `latest/*` (#824)
### Fixed
- `standards.baseline.json` lowers `lib/aha-counted-textarea.js` from 5 to 3 raw spacing px, matching its source since #806 (#824)

## 0.1179.0 — 2026-12-04

- **`strip-at-reveal="keep"` on `aha-answer-list` and `aha-answer-option`** (opt-in, forwarded to every row): the deck-palette colour strip stays on the row's leading edge at the reveal, on correct, wrong and unpicked rows, beside the green or red tint. The default is unchanged: the strip fades so only the answer colours show the result. The strip still uses `--aha-deck-palette-N-graphic`, and a dimmed row keeps its `.55` opacity. DESY-630 (#823)
- **Result at the end holds the row still when counts arrive:** with `result-position="end"` the count slot is reserved (4ch, right-aligned, hidden until the reveal), so a 2-line row never becomes 3 lines at the reveal. The host keeps `count-mode` set from the open state. DESY-630 (#823)
- **A dimmed row keeps its text readable:** the row surface, picture and pick control dim to `.55`; the label, count and cross stay at full ink, so they hold 4.5:1 (text) and 3:1 (glyph) on dark, light and pastel decks, where the label measured 3.6 to 3.9:1 on light and pastel before. DESY-630 (#823)

## 0.1176.0 — 2026-12-04
### Added
- `<aha-answer-list option-colours="palette">` (and `<aha-answer-option colour-index="N">`): a 6px strip on each row's leading edge in the next deck palette colour, cycling over `palette-size` (default: the colours the deck defines). Tile, border and label are unchanged; at the reveal the strip fades out on every row, so only the answer green and red show the result. Off by default (#820)
- The strip takes the new `--aha-deck-palette-<n>-graphic` that `applyDeck` writes: the palette colour verbatim when it already holds 3:1 against the row surface (WCAG 1.4.11 non-text contrast), else moved toward the deck ink until it does. Measured on the composite tile, raw → shipped: dark deck #E70E68 2.93 → 3.04 (#F5A524 6.47, #4CC9F0 6.87, #9B5DE5 3.20 unchanged); light deck #A8A8A8 2.38 → 3.28, #F8B7D2 1.65 → 3.23 (#E70E68 4.51, #303030 13.20 unchanged); pastel deck #F28FAD 2.17 → 3.10, #8EC5FC 1.75 → 3.10, #9ADBB4 1.53 → 3.09, #F9D976 1.33 → 3.07 (#820)
- `result-position="end"` on `<aha-answer-list>` and `<aha-answer-option>`: the reveal tick or cross sits after the text on the trailing edge, its slot reserved from the start, so the row height and text position never move when it appears. Off by default (#820)

## 0.1174.0 — 2026-12-04
### Added
- Canvas DS elements take the deck font. `applyCanvasDeck` takes an optional `font` (`font: xprops.presentation.fontFamily`) and writes `--aha-deck-font`; `<aha-segmented>`, `<aha-button>`, `<aha-tooltip>`, `<aha-canvas-count>`, `<aha-canvas-status>`, `<aha-stepper>`, `<aha-chart>`, `<aha-autocomplete>`, the shortcut chip and `<aha-leaderboard>` read it inside their shadow roots, which a font-family on the slide root never reaches. With the variable unset (every product screen, and a canvas that does not pass `font`) they render exactly as before.
- `screen-lint --surface=canvas` rule `canvas-deck-font` (hard): a file with an `<aha-*>` that draws text and no deck-font binding (`applyCanvasDeck` with `font`, or `--aha-deck-font` set) fails; a child component bound in another file carries `ds-lint-allow: deck-font (bound in <file>)`. A slide type that passes no `font` today goes red after this bump: add `font: xprops.presentation.fontFamily` to its `applyCanvasDeck` call.
### Changed
- Canvas C1 (no hard-coded colours or fonts) now judges the deck font on every DS element: verified on a serif (Lora) and a display (Bebas Neue) deck by reading `getComputedStyle(…).fontFamily` inside the shadow roots, never by eye on the default deck; canvas evals 83 and 84 cover it. The canvas guideline, canvas components snippets, Deck tokens "Role to token" table, the nine contracts, AGENTS.md and the aha-design skill say the same, and the presenter control-bar tooltip guidance (app-shell C6) names the `deck-font` opt-out for host chrome (DESY-628) (#822).

## 0.1171.0 — 2026-12-03
### Added
- `<aha-segmented>` options take an optional `shortcut` (`[{"value":"whole","label":"Whole quiz","shortcut":"1"}, …]`): it draws the shared keyboard chip (`lib/shortcut-key.js`) inside that option's button, after its label, 18px with a 12px key at small and medium and 24px with a 14px key at large and canvas, in the tab's own label ink so it reads on the selected thumb and on the track. Display only: it binds no key (the host app handles the keydown), the chip is aria-hidden, the button carries `aria-keyshortcuts`, and an `ariaLabel` on a labelled option with a shortcut now names its button (`Whole quiz (1)`). Options without a shortcut render as before; changing `options` now updates the segment nodes in place instead of rebuilding the shadow DOM. Canvas C10 and the canvas guideline say a segmented tab with its own key shows it this way (DESY-625) (#819).
- `<aha-segmented size="canvas">`: a slide-canvas size of the Segmented switch, 48px track with 40px segments, 18px / 600 labels and 20px icons, the height of the lg presenter controls. It is inked by applyCanvasDeck's `--aha-deck-*` ladder (container fill track, 16% fill thumb with a 20% ring, ink and ink-secondary labels), so it reads on light, dark and photo decks, and falls back to the product colours with no deck applied. The small, medium and large sizes render exactly as before. To move a canvas switch back, set its `size` to the previous value (DESY-623, DESY-625) (#819).
- Canvas components: a "Segmented switch" section with when to use it (2–4 live modes such as a leaderboard's Rank by) and a spacing rule (at least 24px from the title, the content and a player count on the same row); `lib/canvas.js` now registers `<aha-segmented>` (DESY-623, DESY-625) (#819).

## 0.1170.0 — 2026-12-03
### Added
- **Slide type row, `<aha-slide-type-row>`** (LASP-100, #818). One slide type in a library list: a 48px icon tile, the name on one line and the description. Hover or focus fills the row Vivid Pink at 5%, turns the tile pink, shows a secondary sm Try button with the description held to its rest line count (the row never changes height), and opens a 400px preview card beside the row through CSS anchor positioning, flipping to the other side, then below or above: 16:9 media (the video plays only while the card shows, never under reduced motion; else the thumbnail; else the icon), name, description, Developer with the verified seal and Rating with the stars and count. The card is aria-hidden with no pointer events. Try stays visible on touch screens; Try stays visible and the card stays closed without anchor positioning and in compact mode (`compact`, or `compact-below` measured on the `compact-within` ancestor).

## 0.1169.0 — 2026-12-03
### Changed
- **Voice rules v10: the opinion bank is opt-in** (BRGO-42, #816). Rule 7.2 now says most copy needs no opinion: use one only when a team member asks for a more opinionated piece, or when the writer judges it genuinely adds to that piece; never add one to fill a slot, and no need to note that none was used. The sheet link and the existing lines (lead with the supporting opinion, at most one per piece, check the product, reword cells that break the voice rules) stay.

## 0.1168.0 — 2026-12-03
### Added
- Website > Cards: a Slide type card (16:9 preview, name, one-line description, Developer with the verified badge, Rating with read-only `aha-rate` stars in the default ink (colour rule 6.9) and the count, a secondary View details button) and its compact Slide type row for lists (icon tile, name as the row link, star rating line, small Try button, a divider between rows), plus a Slide type rows layout (`aha-marketing-cards__grid--rows`) that lays rows in columns of three, one column below 992px (#815).

## 0.1167.2 — 2026-12-02
### Fixed
- `system-user` icon is now drawn inside the same 2px margin as the other system icons, with Phosphor User proportions (head radius 4, shoulders to x 2 and 14), so it no longer looks larger than its neighbours at the same size (#813). `system-user-plus` and the other person icons were already inset and are unchanged.

## 0.1167.1 — 2026-12-02
### Changed
- `<aha-loader look="four-dots">` spins longer before it gathers into the logo: its loop is 4s (`element.cycleMs` 4000, was 2957), and the extra second is the settled ring of four dots turning, at two dot spacings per loop as before. The default eight-dot splash, `AhaLoader.CYCLE_MS` (3652), `logo-only` and the tiles do not change. An app that waits on `cycleDone` with this look waits about 1s longer for a full cycle. To get the old timing back, revert this release (DESY-614) (#812).
## 0.1167.0 — 2026-12-02
### Changed
- `aha-numbered-item`: collapse and delete now match a Question list item. With `collapsible` the whole header is the toggle (button semantics, Enter/Space, `aria-expanded`) with a caret at its start that turns down when open. The delete is the secondary small icon-only trash button in a tooltip on the card's top-right corner (-14px), shown on card hover or focus and a Tab stop; the list needs a 14px gap or padding. New `deletelabel` attribute for the tooltip text. The `delete` and `toggle` events and every other attribute are unchanged (DESY-617) (#807).
- Guidance: a list of questions is always `aha-question-list`, never Numbered item; the Numbered item docs, settings guideline, settings guide, anti-slop C13 and the settings-design skill now use a Card, a Round or a Team as the examples (DESY-617) (#807).
- Docs: the Numbered item page demo now shows real fields inside each card (a Match Pairs "Pair" with a Prompt and an Answer field in `aha-setting-row` stack rows), in the live preview and the HTML snippet (DESY-617) (#807).

## 0.1166.0 — 2026-12-02
### Added
- `<aha-loader look="four-dots">`: an opt-in look of the splash with four bigger dots (about 2.5× the default dot) turning at a steady speed, on a shorter loop (2.96s; `element.cycleMs` is 2957). The bloom and the flower close are the same. To switch it on for every loader in an app at one entry point, set `document.documentElement.dataset.ahaLoaderLook = 'four-dots'` (`<html data-aha-loader-look="four-dots">`) before the loaders connect; a `look` attribute on one loader wins over it. Both entries (`aha-loader`, `aha-loader-splash`) and both engines draw it, and it honours `prefers-reduced-motion`. Without the attribute nothing changes: the default eight-dot splash, `AhaLoader.CYCLE_MS` (3652), `logo-only` and the tiles render exactly as before. To turn it off, remove the attribute (DESY-614) (#811).

## 0.1165.1 — 2026-12-01
### Fixed
- `<aha-input type="search">` shows one clear ✕, the DS one. Chromium drew its own blue search ✕ beside the DS circled ✕ (and WebKit its own cancel glyph); the browser's search cancel button is now hidden. A search field is always clearable, with or without `clearable`, so it keeps a way to clear in every browser (Firefox had none without `clearable`). It keeps the searchbox role, and other input types do not change. To get the old look back, revert this release (DESY-620) (#810).

## 0.1164.1 — 2026-12-01
### Fixed
- `node screen-lint.mjs --self-test` passes again (it exited 1, so `npm run check` was red on master). No rendered change. `alert-button-link` no longer reads an `<aha-alert>` or `<aha-button>` named in an HTML comment or a `//` note as markup. The product `raw-hex` rule no longer counts a deck's own colours (the theme handed to `applyDeck()` / `applyCanvasDeck()`, or `ink` / `accent` on a `palette="deck"` element) as UI hex; a hex in the same element's `style` still fails. The Canvas count snippet's stage background binds to `var(--aha-bg-dark)` (the same #1A1A1A). The Article body self-test page loads `lib/marketing/cards.css`, as the guideline tells a host page with content cards to (DESY-619) (#809).

## 0.1164.0 — 2026-11-30
### Added
- **One website page frame**: tokens `--aha-web-content-max` (1280 px) and `--aha-web-gutter` (32 px, 24 px at 767 px and below, 16 px at 479 px and below), stepped by the token layer. The Navigation, every Hero, every Marketing section and the Footer now share it (`max-width: calc(var(--aha-web-content-max) + 2 * var(--aha-web-gutter))`, centred, side padding the gutter), so headings, text, buttons and images line up on the nav's logo and last button at every width. Before, sections sat 32 to 88 px inside the nav at 1440 and 40 px inside at 1024 (DESY-618) (#808).
- `screen-lint --surface=website` hard-fails `frame-off-gutter`: page CSS that gives a section frame (`__inner`, `__wrap`) or the Navigation side padding other than `var(--aha-web-gutter)`, or redeclares the gutter (W3).
### Changed
- Website guideline W3 restated: every section's content sits in the same frame as the Navigation and the Footer (max 1280 px, centred, one gutter 32/24/16). W2's desktop gutter is 32 px (was 64 px), and the Navigation keeps 32 px from 992 to 1099 px (was 24 px).

## 0.1162.0 — 2026-11-30
### Fixed
- `aha-counted-textarea`: the counter's room is padding on the wrap instead of inside the scrolling textarea, so scrolled text no longer runs under the count (and Safari caret scrolling keeps clear of it). The box keeps its size. (#806)

## 0.1161.0 — 2026-11-29
### Added
- **Four panel-position icons**: `system-dock-float`, `system-dock-right`, `system-dock-left` and `system-dock-bottom`, a window outline with the panel's spot shaded in, for a "Panel position" picker (DESY-611) (#805).

## 0.1160.0 — 2026-11-28
### Added
- **Article body: content cards, call to action, playable game and poll or quiz** in `lib/article.css`. `div.aha-article-cards` lays 1 to 3 Marketing Cards in the 720 px column (one on its side, two or three in a row, stacked below 768 px) and resets the body rules for them; the Marketing Cards gain a **Course card** (`aha-marketing-card--course`: lessons, author, Take the course) and a **Game card** (`aha-marketing-card--game`: one line, Play) beside the Template and Article cards, all opening in a new tab (W15). `aside.aha-article-cta` holds an optional heading, one line and a primary plus optional secondary `<aha-button>`, and replaces the promo box. `figure.aha-article-game` is a cover with a Play panel, and the new `lib/article-game.js` (`@ahaslides-product/design/article-game`) loads the game iframe on click from `https://audience.ahaslides.com` only. `div.aha-article-poll` (a labelled region; add `--quiz`) renders the open, answered and pending states with `<aha-chart type="bar" number-format="percent">` results, `aha-answer-mark` on the right option and a wrong pick, and an explanation. The [Article body](https://design.ahaslides.io/guidelines/article-prose/index.html) page documents the markup and states, and screen-lint checks the new class families (DESY-608) (#804).

## 0.1159.0 — 2026-11-28
### Added
- **Article body: click-to-load video and chart figure** in `lib/article.css`. `figure.aha-article-video` is a facade, one `button.aha-article-video__play` with a YouTube poster or a neutral tile, a play circle and the title, and the new `lib/article-video.js` (`@ahaslides-product/design/article-video`) swaps it for a youtube-nocookie, Vimeo or Loom player on click, with `articleVideoEmbedUrl` and `articleVideoPosterUrl` for hosts that render the player themselves. `figure.aha-article-chart` holds a title, an optional unit, `<aha-chart palette="brand">`, the server-rendered numbers under a Show data `<details>` (shown open before the chart upgrades) and a `Source:` line. The [Article body](https://design.ahaslides.io/guidelines/article-prose/index.html) page has markup, states and the embed URLs per provider, and screen-lint checks both class families (DESY-608) (#803).

## 0.1158.0 — 2026-11-28
### Added
- **Article body: image gallery, picture sizes and pull quote** in `lib/article.css`. `figure.aha-article-gallery` lays 2 to 4 pictures in `.aha-article-gallery__grid` (one column below 480px); `.aha-article-figure--wide`, `--full` and `--small` size a figure, with wide and full bleed needing the new `.aha-article-frame` wrapper; `blockquote.aha-article-pullquote` sets a sentence from the article large and centred with an optional cite. The [Article body](https://design.ahaslides.io/guidelines/article-prose/index.html) page has markup examples, and screen-lint checks the new class families (DESY-607) (#802).

## 0.1157.0 — 2026-11-28
### Added
- **Article body class layer: `lib/article.css`** (`@ahaslides-product/design/article.css`, and the same rules as a string from `@ahaslides-product/design/article-css`). One `.aha-article-prose` root styles long-form article text on the library article page and the article editor canvas: paragraphs, `h2` with a 96px anchor offset, `h3`, lists, quotes with a cite, figures with a caption, a 16:9 video frame, `hr`, code and inline marks (`b`, `i`, `s`, `code`, links with visited, hover, active and focus states). Callouts take `.aha-article-callout--info`, `--tip` or `--warning`, each carried by a DS icon; a table sits in `.aha-article-prose__table`, which scrolls sideways inside its own frame. Values come from the blog article section in #684. New [Article body](https://design.ahaslides.io/guidelines/article-prose/index.html) guideline page, a `llms.txt` line, and screen-lint checks the layer's classes on a page that links it (DESY-606) (#801).

## 0.1156.0 — 2026-11-27
### Added
- **Dropdown: `badgeKind` on leaf and switch rows** ('new' or 'beta') sets the badge kind outright, so a translated label such as "Neu" or "Mới" keeps the pink New tag instead of falling back to the grey Beta one. Without it, the text decides as before (DESY-597) (#799).

## 0.1155.1 — 2026-11-27
### Fixed
- **`<aha-popover>` `placement="right"` and `placement="left"` centre the panel on the trigger** (#800). The cardinal side placements now sit level with the middle of the trigger, as AntD and Floating UI do, with `flip` and without; the arrow stays centred and the viewport clamp still keeps the panel 8px inside the edges. `-start`/`-end` stay edge-aligned, and `top`/`bottom` are unchanged.

## 0.1155.0 — 2026-11-26
### Changed
- **Voice rules v9 and colour rules v44: the brand director's rulings of 26 November** (BRGO-38). New rule 13.27 (a "was" price must be a price really charged; "up to N% off" only across several different discounts). Rule 10.8 also bans a spaced hyphen used as a dash and writes ranges in words. Rule 13.20: "Warm up the room" is fine, only a room that acts is out. Rule 10.7 covers ad headlines and template titles. Rule 14.2 adds the homepage title as a keyword example. New rule 16.6 and colour rules 3.8 and 4.2: a black ground is allowed for Black Friday pieces only, replacing the 29 October ruling; rule 16.5's example updated.

## 0.1154.0 — 2026-11-26
### Changed
- **Voice rules v8: rule 10.8 is for customer-facing copy** (#797). No em or en dashes as punctuation in anything people outside AhaSlides read; internal messages, such as the fleet bot's Slack status lines, may use them.

## 0.1153.0 — 2026-11-25
### Added
- `<aha-upgrade-mark>` (`@ahaslides-product/design/aha-upgrade-mark`): the paywall's 16px Vivid Pink circle with a white crown as the `slot="icon"` of an `<aha-button>`; inside a primary button it inverts itself to a white circle with a pink crown, `inverse` forces it elsewhere (DESY-594) (#796)

## 0.1152.0 — 2026-11-25
### Changed
- screen-lint: a report page declares itself with `<meta name="aha-surface" content="report">` and may then carry as many accent Stat tiles as it needs (colour rule 3.11); the one-accent-tile limit stays on app screens. The report page head guide lists the line (#794)

## 0.1151.1 — 2026-11-25
### Changed
- Site navbar: the Products, Solutions, Resources and language menus open 8 px below their menu item (`--aha-space-8`, was 0 px, flush with the item). An invisible strip fills the gap, so a hover-opened menu stays open while the pointer moves from the item into it. The 991 px and below drawer is unchanged (#793)
- Site navbar: every dropdown entry and every language entry is now a DS Menu row: 36 px minimum height (was 34 px for a text row, 40 px for a row with an app logo), 12 px side padding (was 8 px), a 20 px line (was 1.3) and an 8 px radius (was 4 px). The top-level items were already 36 px (#793)

## 0.1151.0 — 2026-11-25
### Added
- screen-lint: three hard rules for a complete standalone HTML page (a report or dashboard page, a demo), in `lib/screen-lint-document.js`. `ds-not-loaded` fails a page that styles itself but never loads the DS (no tokens.css, all.js or other `lib/` file, no `var(--aha-…)`), naming the report-images guideline and the AhaSlides CDN head lines; a page with a local script or stylesheet entry, an app shell and an email are skipped. Off the slide surfaces, `custom-property-hex` (group `hex`) fails raw hex in a custom property that is not an `--aha-*` token, the private palette the raw-hex rule never read, and `off-ds-font` (group `font`) fails a `font-family` or `font` that names a family without Plus Jakarta Sans. Snippets and component files are not checked. Revert: drop the `documentFindings` loop in `lib/screen-lint.js` (#790)
- Report images guideline: a "page head" rule, self-check line and guide section with a minimal report page head on the AhaSlides CDN `latest` paths; the `report-image` lint route and the aha-design skill name the new rules (#790)
- `lib/fonts.css` (`@ahaslides-product/design/fonts.css`): the Plus Jakarta Sans `@font-face` rules (400, 600, relative `../fonts/` URLs, so it works from the CDN and node_modules). tokens.css only names the family, so a page that loaded just tokens.css and all.js still rendered in a system font; the report page head, the `ds-not-loaded` message and the llms.txt line now include it (#790)

## 0.1150.0 — 2026-11-25
### Added
- `lib/marketing-motion.js` reveals every section below the hero as it scrolls into view: Comparison (header, table, call to action), Logos (label and strip as one block each, the loop keeps running) and Footer banner (the card as one block) join Features, Numbers, Testimonials, FAQ, Pricing and Cards. The Hero stays still, and so does a Logos strip nested in a Vivid Pink hero (`aha-logos--brand`). A Footer banner with the `--reveal` modifier keeps its own reveal script; the motion script leaves it alone so nothing animates twice. Same once-only, reduced-motion, no-IntersectionObserver and `data-aha-motion="off"` behaviour (#792)

## 0.1149.2 — 2026-11-25
### Fixed
- Every Hero layout title (the page h1) was 32 px on tablet and 24 px on a phone, the same as a section heading. It is now 40 px at 991 px and below and 32 px at 479 px and below, so the h1 stays one step above the h2 at every width. Desktop 48 px and the gallery and page-header titles are unchanged. The website type ramp (W14) and its criterion state the Hero title sizes. (#788)

## 0.1149.1 — 2026-11-25
### Fixed
- Site navbar: View all integrations links to `https://ahaslides.com/marketplace/`, the page live headers already use (`/integrations/` redirects there) (#791)

## 0.1148.0 — 2026-11-25
### Changed
- Site navbar (Marketing > Navigation): menu items take the DS Menu row states. Top links and the language button are 36px tall with 0 12px padding, 14px SemiBold, text-default, 4px apart; hover and open use the hover fill, the current page the accent fill, focus a 2px inset ring; the carets are 12px and follow the text colour; dividers use border-secondary; mega-menu entries fade their fill; the language menu has an 8px padded 1px-bordered large-radius panel with Regular entries (current one accent and SemiBold). The drawer below 992px keeps its row style (#789)
### Added
- Site navbar: a View all integrations entry after MCP Server in the Solutions panel, reusing the `system-plus` icon (#789)

## 0.1146.0 — 2026-11-23
### Changed
- Behaviour change: OptionRow Enter now moves focus to the next option row (caret at the end) and fires a cancelable `enter-next`, on by default. In multi-line rows Enter no longer inserts a newline; Shift+Enter does. The last row stays put. `enternext="false"` on a row, or on QuestionList for all its rows, restores the old behaviour. (#787)

## 0.1144.1 — 2026-11-23
### Fixed
- Audience Submit and every primary button on an audience page: the hover glow now takes the deck accent, like the fill, instead of a fixed Vivid Pink. `deckVars()` / `applyDeck()` publish `--aha-button-elevate-primary-hover` from the accent (#786)

## 0.1144.0 — 2026-11-21
### Added
- New icon `system-circle` (16 grid, 1.5 stroke, same weight and grid as `system-rectangle`), meaning: circle, oval, ellipse, shape, round, draw circle. For the Oval tool in a sketch board toolbar, instead of the dashed circle that reads as pending (#785)

## 0.1143.0 — 2026-11-21
### Added
- New icon `system-rectangle` (16 grid, 1.5 stroke, rounded corners like `system-square-split-horizontal`), meaning: rectangle, box, draw shape, frame, wireframe block. For the Box tool in a sketch board toolbar (#784)

## 0.1142.0 — 2026-11-20
### Added
- New icon `system-headphones` (16 grid, 1.5 stroke, same style as `system-user-headset`), meaning: audio, listening. For the Audio Quiz slide type (#783)

## 0.1141.0 — 2026-11-20
### Added
- New guideline page "Popups and interruptions": a popup, popover, modal, drawer, toast, coachmark, tour or announcement opens only as the direct result of an explicit user action, never on load, a timer, scroll, idle, exit intent, sign-in or a first visit; a timer the user set (a slide timer closing submissions with Time's up) is their own action; two exceptions (obvious damage; a promotional popup for a free-plan user past 14 days); the rule never asks to change an existing feature. Usability U11 now points to it as its check and the overlays guideline links to it (#782)

## 0.1140.0 — 2026-11-20
### Added
- Usability criterion U11, "No uninvited popup or popover", judged on every UI change: an overlay opens only from an explicit user action, never on load, a timer, scroll, sign-in or a first visit, with two exceptions (information whose absence causes obvious damage; a promotional popup for free users past 14 days). Added to the overlays guidelines and the overlay nudge, per product leadership (#781)

## 0.1139.0 — 2026-11-19
### Added
- Colour rule 1.2a: the colour standard for house-style 3D icons (five reference icons, body pink with lilac, within ΔE 3.65, lilac at least 3.5%, no other variation); rules 1.1 and 1.2 point to it (#780)

## 0.1138.0 — 2026-11-19

### Added
- `aha-setting-row`: a `required` attribute puts a neutral `<aha-tag>` "Required" after the label's "?" help (or the locked crown) and sets `aria-required="true"` on the slotted control, removing both when the attribute goes. Replaces a plain-text "Required" line or a bare asterisk; `required-label` sets the tag text for a translated app. The Settings guideline says so (DESY-574, #779)

## 0.1137.1 — 2026-11-19

### Fixed
- `aha-segmented`: with `block`, every option is now the same width (`flex: 1 1 0`) as the contract says; before, options sized to their label (127, 111 and 108px in the Radar slide type). A segmented control in a stacked `aha-setting-row` now fills the row width (DESY-574, #778)

## 0.1137.0 — 2026-11-18

### Fixed
- `aha-poll`: `value`, `options` and `counts` set on the element before its tag was defined are now applied when it connects, where they sat as own properties and shadowed the setters. Every form control with a `value` property now does this (the shared `upgrade-properties.js` helper), and a new test fails the build if one is added without it. A page on a release before 0.581.1 still needs the DS upgraded for `aha-counted-textarea` and the other controls. (#773)

## 0.1136.0 — 2026-11-18

### Added
- `<aha-audio-player>` (`@ahaslides-product/design/aha-audio-player`): play and pause, a seek bar with current and total time, mute and volume around one audio file, built from `<aha-button>` and `<aha-slider>`. `compact`, or any box under 400px, is one 56px row (play, name over time, seek, mute, volume) for a 300px side panel or a table row. Attributes `src`, `track-title`, `compact`, `muted`; events `play`, `pause`, `ended`, `timeupdate` and `volumechange` (with `muted` in the detail). Replaces the native `<audio controls>` (DESY-568, #774)
- `<aha-audio-track>` (`@ahaslides-product/design/aha-audio-track`): one row of an audio track list in the compact player's layout: a preview play and pause button, the file name over its duration and a check when selected; emits `play`, `pause` and `select`, and the consumer plays the audio (DESY-568, #774)
- `empty-audio` illustration for "no audio tracks yet": the empty-files document with a music note in place of the text lines; the Empty state guideline lists it (DESY-568, #774)

## 0.1134.0 — 2026-11-18

### Added

- Screen-reader fixes found in the Correct Order self-paced audit (DESY-571, #777). `aha-rank-list` takes `move-up-label`, `move-down-label` (both with {name}), `moved-label` (with {name}, {position}, {total}) and `image-option-label`, English defaults kept. `aha-answer-list` takes `position-label`; once `revealed` it is a plain list and each row a list item named with its state ("Venus, correct, position 2"). `aha-quiz-rules` keeps the Play now button's name stable ("Play now") while the count ticks and takes `heading-level` (1 to 6) for its title. `aha-option-row` names its drag handle and Delete with the row's text ("Delete Venus"), and its label attributes take {label}.

## 0.1129.1 — 2026-11-18

### Changed

- Audience judge C3 Mode C adds the capped quiz column exception: with no question image, one centred column with a max-width from 560px to 720px (Pick Answer about 680px) passes from 960px; a stretched, uncapped, over-720px, under-560px or image-question column still fails. The audience guideline and guide match, eval 96 now fails for its 1120px width, and evals 115 and 116 are the bad and good pair (#775).

## 0.1128.0 — 2026-11-18

### Changed
- `aha-uploader`: the drop-zone upload icon takes the zone's neutral text colour (`currentColor`: tertiary at rest, default on hover) instead of the brand pink; only the "Click to upload" link stays primary. The description line sits 4px (`space-4`) below the prompt, where it touched it (DESY-566, #772).

## 0.1127.0 — 2026-11-18

### Changed
- `aha-setting-group`: the gap from a labelled heading to its first setting now equals the group's own row gap (24px; 8px for the `data-option-rows` layout), where it was a fixed 8px. Contract text updated. Every labelled `aha-setting-group` in a settings panel changes visibly, with the heading-to-first-setting gap growing from 8px to 24px; groups of Option Rows and groups with no label render as before. Requested by Lan (DESY-565) (#771).

## 0.1126.0 — 2026-11-18
### Added
- **Screen lint `tooltip-size`** (hard, every surface but canvas) (#767): a literal `size="lg"` on `<aha-tooltip>`, `<AhaTooltip>` or any tag whose name contains tooltip (a wrapper such as `<DesignSystemTooltip size="lg">`) fails, since lg is the canvas tooltip (16px name) and renders larger than every other tooltip on an editor screen. A presenting-view control-bar line opts out with `ds-lint-allow: tooltip-size (presenter control bar)`; the in-canvas Button snippet carries that marker. New overlays criterion C10 and guideline rule OVERLAY-11, the tooltip contract's `size` prop says where lg belongs.
- **Screen lint `button-size-unset`** (warning, `--surface=product`): an `<aha-button>` (or `AhaButton`, `DesignSystemButton`, `ds-button`) with no `size` inside a header or toolbar row (`<header>`, `role="toolbar"`, a header/toolbar/top-bar class or tag), in a file whose other buttons set a size, or icon-only. New app-shell rule and criterion C7: header and toolbar actions are `size="md"` (36px), set on every button. A bound or spread size is skipped; opt out per line with `ds-lint-allow: button-size-unset (why)`.
- One bad eval case each (app-shell C7, overlays C10), modelled on the presenter editor's Virtual host entry, which shipped with both mistakes while screen-lint passed it (PRE-332). To revert, drop `lib/screen-lint-control-size.js` and its two calls in `lib/screen-lint.js`.

## 0.1125.0 — 2026-11-18
### Added
- **`aha-uploader` takes a `description` attribute** for the accepted formats and size limit, shown inside the drop zone under "Click to upload or drag files here": `<aha-uploader accept="image/png,image/jpeg,image/gif,image/svg+xml" description="PNG, JPEG, GIF or SVG, up to 15 MB">`. One 14/21 line in text-secondary (the image dropzone's detail line), escaped, in the text-mode zone only (not in picture-card mode or at the upload limit); without it the zone renders exactly as before. Put format and size text here, never in a line under the zone (DESY-563, #769).
- **Overlays rule `focus-ring-never-clipped` (OVERLAY-10) and judge criterion overlays C9: a focus ring is never clipped by an overflow container.** DS rings reach out 4px at most (2px `--aha-border-focus` outline at a 2px offset; a field's 2px `--aha-focus-ring-soft` shadow), so a scroll container pads 4px (`--aha-space-4`) and pulls back with an equal negative margin. `screen-lint.mjs --measure` hard-fails `focus-ring-clip`: it focuses every reachable control on the screen and fails a ring an overflow container cuts off, and warns (never fails) when a screen has more than 200 reachable controls and only the first 200 were checked (DESY-563, #769).
### Fixed
- `<aha-modal>`: a control at the edge of the body (a search field on its first line) no longer loses the top and side of its focus ring. The scrolling body pads 4px and pulls back 4px, so content and the body's own ring stay where they were. A consumer that sets both `padding` and `margin` on `::part(body)` keeps its own values; one that sets only `padding` should also set `margin: 0` (or keep the 4px inset) (DESY-563, #769).
- Revert: revert the PR; it touches `lib/aha-uploader.js`, `lib/aha-modal.js`, `lib/focus-ring-clip.js`, `lib/clip-geometry.js`, `lib/overlay-clip.js`, `screen-lint.mjs`, the uploader and modal contracts and parts, `guidelines/overlays.json` and `anti-slop/criteria.json`.

## 0.1124.0 — 2026-11-18

### Changed
- `<aha-submitted-card>` shows no icon unless the caller passes `icon`; the default `system-check-circle` is gone. Visible change: every consumer that relied on the default (the audience submitted state in `audience/library.json`, its html, React and Vue snippets and the preview) now renders heading and subtitle only. The card's own submitted and waiting state stays (#770)
- Audience criterion C4 and the `self-render-states` guideline no longer ask for a ✓ on the just-submitted state; the plugin still renders its own submitted and waiting state. Quiz correct and incorrect marks and any ✓ that carries information, such as a selected option, are unchanged (#770)

## 0.1121.0 — 2026-11-18
### Changed
- **Quiz rules screen v2: one scoring line, Play now, new sizes** (DESY-562, #768), for Lan's self-paced build skill (SLPV-315). A rule line carries no icon by default: pages pass one scoring line (the time line is dropped) and a list whose lines all lack an icon is centred; the `icon` field stays optional. Rule text is regular weight (400). Sizes step once at 960px: title 24px (h4) then 32px (h3), rule text 16px then 20px, optional icons 24px at every width, gaps 24px, list gap 16px, rule gap 12px. The Play now button is as wide as the rule line at every width, including phones (240 to 480px, never wider than the view). The fallback `skip-label` is "Play now" (countdown kept: "Play now (5)"). Doc, contract, preview, snippets, guideline `self-paced-rules-screen`, criterion C15 and the tests follow.

## 0.1119.0 — 2026-11-17
### Added
- **Quiz rules: `<aha-quiz-rules>`, the rules (Get ready) screen of a mode C self-paced quiz** (DESY-559, #766), in `lib/audience.js` and as `@ahaslides-product/design/aha-quiz-rules`. One block centred in the page's height: the title (20px, 24px from 480px, 48px from 960px), the rule lines (icon and text, 16px with 24px icons, 24px with 32px icons from 960px, left-aligned together, the list centred) and Skip rules (`<aha-button variant="secondary-deck" size="touch" block>`, full width on a phone, from 480px as wide as the rule list, 240 to 480px) counting down "Skip rules (N)" off `ends-at` or `seconds`. The page passes `heading`, `rules` (`[{ icon, text }]`, attribute or property), `skip-label` and `skip-testid`, and gets a `skip` event. Deck ink, `dir="auto"` text, the arrow mirrors right to left. Self-paced quiz pages that adopt it get every later fix from `latest` without a resubmit. To revert, delete `lib/aha-quiz-rules.js`, its contract and parts, and its `exports` and `files` lines.
- Audience guideline rule `self-paced-rules-screen` and judge criterion C15: a mode C rules screen is `<aha-quiz-rules>`; a hand-built one fails unless its declaring line carries `ds-lint-allow: rules-screen (developer request: <their words>)`. Three new audience eval cases (110 to 112) (DESY-559, #766).

## 0.1118.0 — 2026-11-17
### Added
- screen-lint hard-fails `audience-field-size`: on the audience surface, and on any page named `self-paced-view.*` whatever its surface, an `aha-input`, `aha-counted-input`, `aha-counted-textarea`, `aha-select` or `aha-autocomplete` without `size="lg"` (or `large`) fails, in markup, in `el('…', { size })` and through `setAttribute`. A line marked `ds-lint-allow: size (developer request: …)` keeps another size (DESY-559, #765).
- Audience criterion C5 names the 48px field size and the lint rule as its mechanical twin, with a bad and a good eval pair (DESY-559, #765).

## 0.1116.4 — 2026-11-17
### Changed
- **Button: a `text-link` has a transparent background** (DESY-557, #763). `:host([variant=text-link]) button` drew `var(--aha-button-default-bg, #FFFFFF)`, a white box carried over from the antd port; only `tone="ink"` overrode it. It is now `transparent` for every text-link (inline size already was); disabled was already transparent, and a text-link on white looks unchanged.
- **Alert: a `banner` action is the pink text-link button; colour rule 6.7 covers it** (DESY-557, #763). The trailing action of a full-width banner is `<aha-button slot="action" variant="text-link" size="sm">` (Darker Pink `#DB005B`, 4.65:1 on the branding fill, 4.55:1 on grey); rule 6.7 is extended in place (requested by UKVEE87DY). Guidance only: the element does not force a variant. In a banner the heading runs on in the same line as the message as one paragraph, at the message's 14px / 21px and still weight 600; the inline alert keeps its stacked heading.
- **Alert: the action is a secondary button, centred on the text, and the banner has a hairline shadow** (DESY-557, #763). A button in `slot="action"` of an inline alert is `<aha-button variant="secondary" size="sm">` in every example, snippet and in Feedback criterion C4; the element does not restyle a primary a consumer passes. Beside the text the action is now centred vertically on the text block (`.main` `align-items: center`, was `flex-start`); on a one-line message the 28px button overhangs the line by 3.5px each way (5px on small), so the icon, the text and the ✕ stay on one line. When the action wraps below the text it stays left-aligned, 8px under it (6 small), as before. `banner` adds `box-shadow: 0 2px 8px var(--aha-ink-a10)` and makes the host `position: relative`, so the shadow paints over the page content that follows; inline alerts stay flat. To revert, restore `lib/aha-alert.js` from 0.1116.1.

## 0.1116.3 — 2026-11-17
### Fixed
- Answer option and Answer result: a wrong answer now has the same 1px `--aha-answer-wrong` edge as a right one, with the cross mark and the 5% tint; the 2px ring (3px in the audience row) is gone. Colour rule 11.5, the contracts, the feedback guide and the answer criteria say so (DESY-558, #764).

## 0.1116.1 — 2026-11-16
### Fixed
- Modal, Drawer, Toast and Notification: the ✕ close button is now a Tab stop, so forward Tab reaches it inside antd's focus trap (DESY-541, #761).
- antd controls (Cancel, Apply and every other antd button or input) draw the 2px DS focus ring instead of antd's 3px default (DESY-541, #761).

## 0.1116.0 — 2026-11-16
### Added
- **Loader: a splash-only entry, `@ahaslides-product/design/aha-loader-splash`** (DESY-539, #760). It registers the same `<aha-loader>` with the same exports (`AhaLoader`, `defineAhaLoader`, default) and never refers to an illustration, so a bundler adds no illustration chunk: importing `aha-loader` emits the 166 KB gzip catalogue chunk for its tiles even in an app that never shows them. On this entry `variant="tiles"` and `<html data-aha-loader="tiles">` show the splash. `@ahaslides-product/design/aha-loader` is unchanged: the tiles still load the catalogue on first render, so current consumers see no change when they bump. On the splash entry, an element that asks for the tiles logs one `console.warn` per page naming `@ahaslides-product/design/aha-loader`. Both entries define the same tag, so an app imports only one of them; the first to load defines the element and the other is a no-op. The shared element moved to `lib/aha-loader-core.js`, which is not an entry. To revert, delete `lib/aha-loader-splash.js` and its `exports` and `sideEffects` lines.

## 0.1115.0 — 2026-11-16
### Changed
- **Audience criterion C32 allows a 2px selected-answer ring** (#762). The picked answer option may draw one solid ring of at most 2px in the deck text colour (C17), with an optional small gap, matching the native quiz option; every other outline stays a 1px hairline, and a 2px border on a card, chip or input still fails. C17 states the 1px to 2px width, the audience guide and guideline carry the same rule, and two evals (a 2px picked ring passes, a 2px card or chip border fails) cover it.

## 0.1113.0 — 2026-11-16
### Changed
- **Slide-type minimum sizes are build defaults, not hard floors** (#758). The 16px canvas floor, the audience type scale and the 48px audience touch actions stay the default every build and judge applies. When the slide-type developer explicitly asks for smaller, mark the declaring line `ds-lint-allow: size (developer request: <their words>)` (`/* … */` in CSS or JS, `<!-- … -->` in HTML): `screen-lint.mjs` group `size` then silences `canvas-tiny-font` and `audience-button-size`, and the judges pass that size (canvas C13 and C5's size axis; audience C5, C9, C19 and C28; the canvas and audience guidelines). A `size` marker whose reason does not name a developer request suppresses nothing and warns (`ds-lint-allow-size-reason`); viewport-unit fonts, contrast, deck ink and font family are unchanged. Six matched bad/good eval pairs plus one bad case for a marker without a developer request. To revert, drop the `size` group in `lib/screen-lint.js` and the carve-out sentences.

## 0.1112.0 — 2026-11-16
### Removed
- Footer: remove the WhatsApp contact icon and link, leaving seven contact and social icons (LAPA-577, #759).

## 0.1111.0 — 2026-11-13
### Changed
- **Stat tile: the plain look draws a soft grey top bar; the pink bar is the accent look's** (#757). `<aha-stat-tile>` (look `plain`, the default) and the `.aha-stat-strip__item` and Discourse `.about__stats-item` tiles in `lib/stat-strip.css` now draw the 4px top bar in `--aha-border-strong` (`#D4D4D4`, a soft grey) instead of Vivid Pink, so a row of six to eight tiles stays quiet. `look="accent"` is unchanged (Vivid Pink at 5% with the Vivid Pink bar) and is the emphasis look; report number plates (rule 3.11) stay accent. No new attribute. Every consumer sees the soft grey bar on its next DS bump; to revert, restore `--aha-color-primary` in the plain look's `box-shadow`.
- **Colour rule 6.8** names the accent Stat tile's bar instead of "the Stat tile bar", and says the accent tile on an app screen is still the one highlighted panel of rule 3.7 (colour-rules v40, requested by Dave Bui, DESY-549; no rule id changed).
### Added
- **Screen lint `stat-tile-accent`** (`--surface=product`): a second `<aha-stat-tile look="accent">` (or `<AhaStatTile>`, Vue `:look`) in one file hard-fails, citing rules 3.7 and 6.8; opt out per line with `ds-lint-allow: stat-tile-accent (why)`. Tiles inside HTML comments are not counted.

## 0.1110.0 — 2026-11-13
### Changed
- **aha-loader: the splash now plays on compositor layers by default, so it keeps moving while an app boots** (#756). Each petal and dot is its own layer moved only by CSS transform and opacity keyframes sampled from the same timeline, so the browser plays the motion even while an app's startup code blocks the page (measured on a page blocked 150 ms every 180 ms: 49 moving frames a second, longest freeze 33 ms, against 17 a second and 167 ms before). The petals cross-fade into the finished logo as they open instead of melting together. `engine="svg"` restores the previous renderer; `engine="layers"` names the default. `CYCLE_MS`, `cycleDone`, `aha-loader-cycle`, reduced motion, logo-only and tiles are unchanged.

## 0.1109.0 — 2026-11-12
### Changed
- **Product lockup: the word AhaSlides is the official wordmark artwork** (#753). `<aha-product-lockup>` no longer types AhaSlides in Plus Jakarta Sans 600, which drew a heavier A and S than the logo. It now draws `logo/ahaslides-wordmark.svg` (white: `ahaslides-wordmark-white.svg`), the official logo's own paths in its ink `#1A1A2E`, with capitals level with the product name, and the official logo's Splash-to-word gap (0.188em, was 0.36em). With no product the lockup matches the logo file. The product name stays live Plus Jakarta Sans. Attributes, sizes, variants and the accessible name are unchanged.
- Product lockup contract, app-shell C1, the C1 criterion, the logo page, the agent nudge and the prompt mandate now say the word AhaSlides is always the wordmark artwork, never typed text.
### Added
- screen-lint `typed-wordmark` (warning): the word AhaSlides typed as text beside The Splash or in a header brand slot. `ds-lint-allow: lockup` covers it.

## 0.1108.0 — 2026-11-12
### Added
- **aha-loader waits for one full splash cycle** (#752). `AhaLoader.CYCLE_MS` (3652) is the length of one cycle, `loader.cycleDone` is a Promise that resolves once the splash has played in full since it connected (at once under reduced motion, for variant="tiles" and for logo-only), and an `aha-loader-cycle` event (detail.count) fires at each completed cycle. An app that wants the splash to finish a bloom before it lifts can await it. Default rendering is unchanged.
### Changed
- aha-loader loads the illustration catalogue only when `variant="tiles"` renders, so the default splash no longer downloads it (about 166 KB gzipped). Importing `aha-loader` alone no longer registers `<aha-illustration>`; import `@ahaslides-product/design/illustrations` where you use it (#752).

## 0.1106.1 — 2026-11-12
### Fixed
- AnswerOption: hovering an enabled row you have not picked now draws the row hairline at 40% ink and the control outline at full ink (radio, checkbox and letter chip), so the hover reads on a white panel; every hover rule sits in `@media (hover: hover)`, so a tap on touch no longer leaves a row looking hovered; picked and verdict rows keep their own edge (#754)

## 0.1106.0 — 2026-11-12

- **G2 brand colour for the G2 rating badge stars (DESY-544).** New colour token `color.primitives.g2Orange` (`--aha-g2-orange`, #FF492C, G2's published colour from `logo/original/g2.svg`) and `<aha-rate brand="g2">`, which draws the filled stars and focus ring in it. New colour rule 2.6c (colour rules v39) allows it only on a G2 rating badge on hover and keyboard focus; rules 2.6 and 2.6b are unchanged, and `standards.mjs` allows the hex at that token path only. Existing ratings are unchanged without the attribute. Revert: remove the token, the `brand` styles in `lib/aha-rate.js`, rule 2.6c and the standards allowance. (#751)

## 0.1105.0 — 2026-11-12
### Changed
- Audience judge C9 lets a mode C self-paced view centre its submit from 600px wide at `max(240px, 50%)` of the answer area, with Skip and Next question the same width, so it no longer stretches across a wide answer grid. The full-width block still passes there and is the only pass below 600px. The `submit-button-spec` guideline and the `aha-audience-submit` spec say the same. Two new audience eval cases. (#755)

## 0.1102.0 — 2026-11-12
### Added
- **Voice rules v7: eyebrows and rule breaches** (#750). Rule 10.7 now puts eyebrows in sentence case, never all capitals. New rule 16.5: a piece that breaks a voice rule or a brand director call waits for the brand director's OK, and without it goes back to its creator to be brought in line before it ships.

## 0.1101.2 — 2026-11-12
### Changed
- `system-user-headset` now draws the Phosphor Regular headset (band, two ear cups, mic boom) on the 16 grid with the DS 1.5 stroke, in place of the person-with-headset glyph. The name is unchanged, so consumers need no rename. (#749)

## 0.1101.1 — 2026-11-12
### Changed
- Audience judge C3: from 960px a mode C self-paced view may keep a single centred column with a bounded max-width when the interaction maps a primary object to the controls directly below it (a swipe card above the True and False buttons its swipe directions match, a gesture surface above its legend). The reviewer must name the object and the control; no max-width, unscaled type or a tap-only stack still FAILs. `guidelines/audience.json` `self-paced-mode-c` and the audience guide say the same; eval cases 96 and 97 cover it (#748)

## 0.1101.0 — 2026-11-12
### Added
- `<aha-loader logo-only>`: the finished AhaSlides logo alone, with no dot ring or bloom, for short and inline loads at 16–48px. The first frame is the logo; it holds, turns once with a gentle shrink and settles upright again (2.2s loop). Its drawing box is exactly `--aha-loader-size` with no min-height; reduced motion shows it still. Without the attribute the splash is unchanged. (#747)

## 0.1100.0 — 2026-11-11
### Removed
- Auto-versioning: `auto-version.mjs`, its tests, the `AUTO_VERSION` switch and the `AUTO_VERSION_PUSH_TOKEN` release step are gone from `publish.yml`, `ci.yml` and `standards.mjs`. Every PR bumps the version by hand: head the entry `## X.Y.Z — YYYY-MM-DD` and set `package.json` and `agent/.claude-plugin/plugin.json` to the same version. A PR whose entry is headed with an undated placeholder now fails the gate. Revert the PR to bring the code back (still gated by the `AUTO_VERSION` variable) (#734)

## 0.1099.1 — 2026-11-11
### Fixed
- `<aha-loader>` splash no longer throws on connect in jsdom-based app test suites (Vitest, Jest): the blur filter is found by class, not by its camelCase SVG tag name. (#744)

## 0.1099.0 — 2026-11-11
### Added
- Button `tone="ink"` for `variant="text-link"`, at every size including `inline`: the link in the default ink `#1A1A1A`, underlined at rest, Darker Pink `#DB005B` on hover and press. Use it where a page or region has many links (link lists, footers, long articles) and for links on grey or Vivid Pink at 5%; one or two links on white stay pink. Colour rules 6.5, 6.6, 6.8 and 6.9 name it. The pink default is unchanged (#743)

## 0.1098.0 — 2026-11-11
### Changed
- `<aha-loader>` now shows the animated AhaSlides splash by default: a ring of eight brand dots gathers, the four logo petals bloom with a quarter-turn, hold, then close one by one (3.65s loop). The logo is `--aha-loader-size` wide (default 112px), centred on the same white ground, so it also fits small inline boxes (min-height 240px stays); under `prefers-reduced-motion` it shows the finished logo, still (#741)
### Added
- `<aha-loader variant="tiles">` keeps the previous five-tile look, and `<html data-aha-loader="tiles">` (read when each loader connects) switches every loader on the page to it at one entry point, for a flagged rollout; the attribute wins (#741)

## 0.1097.0 — 2026-11-11
### Removed
- Audience criterion C5 no longer judges touch targets (~44-48px height, 8px between tappables): its title is now "WCAG AA contrast + mobile readability", and the clause is gone from the criteria store, the agent copy, `guidelines/audience.json` (the `touch-targets` rule), the audience guide and the C5 eval, since slides use the DS components. The `touch` variants of `aha-rank-list`, `aha-button` and the slider field stay available (#738)

## 0.1096.0 — 2026-11-11
### Added
- `aha-tooltip` fires `aha-tooltip-room` (bubbles, composed) with detail `{ open, bottom, top }`: the y of the bubble's bottom edge placed below the trigger and of its top edge placed above. An auto-height embed (an iframe sized to its content, such as a slide-type settings panel) grows to at least `bottom` while `open` is true, so a `?` hint is no longer cut off in a one-row panel. The tooltip re-places itself on window resize. (#735)

### Changed
- Audience typography (criterion C5, rules `native-type-scale` and `primary-copy-16px`): a section title or result headline the slide paints itself ("Voting results", a rank, "Correct!") may now use 20px (`--aha-size-xl`) at weight 600 or 700, as the native audience app does. 16px stays the minimum for text a participant must read; option labels and body copy never go to 20px, and any other size (18px included) still fails. C10c and `weight-400-600` allow weight 700 for that tier only. Three new audience evals cover the tier (#736)

### Fixed
- A closed `aha-tooltip` bubble (and so the `?` hint of `aha-setting-row`) no longer adds to its panel's scrollable overflow: it is taken out of layout once its fade-out ends, so a one-row panel measures its real 56px, not 80px at rest and 99px after a hover. (#735)

## 0.1095.0 — 2026-11-10
### Added
- `<aha-button wrap>`: opt-in boolean attribute for a long or translated label. It wraps onto two or more lines and the button grows from the size's own height; a one-line label renders exactly as without it. Ignored by `icon-only` and `size=inline`; the hand-rolled-button lint message now points to it instead of `::part(button)` height and white-space overrides (#730)
- `<aha-tooltip shortcut="…">` now works on the default (foundation) size, no `size="lg"` needed: the bubble keeps its 12px type and 30px height and the chip scales to 18 × 18 (12px key, 12px return icon). `size="lg"` is unchanged. For the editor header: Undo `Mod+Z`, Redo `Mod+Shift+Z`, Present `Shift+P`. (#732)
- `aha-tabs` gets `size="large"` (16px SemiBold label, 24px line height, roomier padding and gap) for line, primary and card types in both tab positions; default and small are unchanged. Contract, docs and the Vue example updated (#731)
### Fixed
- The Hero G2 reviews row shows AhaSlides' real G2 figures: 4.7 stars and "on G2 from 380+ reviews", not 4.8 and 1,000+ (#729)

## 0.1094.0 — 2026-11-09
### Added
- `<aha-canvas-count size="sm">`: one smaller step (32px tall, 16px verdict discs, 14px count, 12px person glyph) sanctioned for the audience phone and the self-paced phone. Omitting `size` keeps the 40px default unchanged; presenter canvases keep the default. (#727)
- `aha-csat` `confirmation-sent`: text shown after a feedback Send instead of `confirmation-like` / `confirmation-dislike` / `confirmation`; unset, those show as before (#720)
### Changed
- `aha-csat` with `feedback-display="inline"` has no feedback close button: Send or Escape closes it; the default popover keeps its X (#720)
- `aha-csat` with `feedback-display="inline"`: the Feedback button only opens the field; clicked while it is open, it keeps it open and focuses the textarea instead of closing it (the popover is unchanged) (#720)
- `aha-csat` confirmation (`confirmation`, `confirmation-like`, `confirmation-dislike`) is text only: the 16px `system-check` icon in front of it is gone, and the text is regular weight (400, was semibold) at 14px; with `layout="stacked"` it gets an 8px top margin, 10px below the buttons with the 2px row gap (#720)
- The Hero G2 reviews row drops the G2 logo and its white tile: five stars, then "4.8 on G2 from 1,000+ reviews" in the default ink, on every hero and gallery layout that carries the row (#724)
### Fixed
- `AGENTS.md` says how to tell whether `AUTO_VERSION` is on: master's log shows a `chore(release): X.Y.Z` commit after each merge (#725)
- Marketing Testimonials (case study cards) and Features (compact scrollers): a linked card's hover lift and shadow are no longer cropped by the sideways card scroller; the scroller keeps room above and below it (#723)
### Removed
- `marketing/images/reviews/g2-logo.png` and the unused `__reviews-logo` CSS (#724)

## 0.1092.8 — 2026-11-09
### Changed
- A plan badge with `cycle` follows the plan name: "Pro Yearly" and "Essential Monthly", with no separator between the plan and the cycle (#722)

## 0.1092.5 — 2026-11-09
### Fixed
- The AUTO_VERSION switch reads as on for `on` in any case, with spaces or quotes around it, or the literal `AUTO_VERSION=on`; `publish.yml` gates on that one reading, and CI and publish print the raw variable for diagnosis (#726)

## 0.1092.1 — 2026-11-09
### Fixed
- `<aha-countdown variant="points">` keeps its fill in the deck accent all the way down to `min`: `urgent-below-ms` no longer turns the points bar to the error colour near the end, which on a dark deck made it a near-black fill that almost disappeared. The timer (no variant) is unchanged (#721)

## 0.1092.0 — 2026-11-09
### Added
- `aha-select` takes `max-tag-count="responsive"` with `mode="multiple"`: chips that do not fit collapse into a "+N" tag and the control stays one row; `more-label` names the tag (#713)

## 0.1090.0 — 2026-11-09

### Changed
- **Default change: Paywall hides See all plans unless `show-plans` is set.** `<aha-paywall>` now shows only the Upgrade button by default; the new boolean `show-plans` adds the secondary See all plans button back, with `plans-label`, `plans-url` and the `paywall-plans` event working as before. Consumers that want See all plans must add `show-plans` after bumping to this version. A locked Dropdown row does not pass `show-plans`, so its popover is Upgrade alone. The crown mark's default accessible name is now "Upgrade required. See details", since See all plans is no longer there by default (#686)

## 0.1089.2 — 2026-11-08
### Fixed
- 20 `empty-*` illustrations drop their dashed lines, so each drawing is simpler: copy lines are solid rounded bars, and a line, ring or wave that only added detail is gone (`empty-groups` loses its dashed ring, `empty-voice` its outer wave, `empty-fields` its placeholder line). `empty-presentation-list` is redrawn as a deck of three 16:9 slides with the title slide in front. Names, canvases and colours are unchanged (#719)
### Changed
- `standards.mjs` fails an `empty-*` drawing with a dashed stroke (`stroke-dasharray`); the Empty state guideline and the Illustration contract say each drawing uses solid lines (#719)

## 0.1089.1 — 2026-11-07
### Fixed
- `empty-presentation-list`, `empty-templates`, `empty-trash` and `empty-feedback` are redrawn flat, in the same family as the other `empty-*` art, so each shows what is missing: a row of presentation cards, a gallery of slide layouts, a plain bin and a speech bubble of five unrated stars. The names are unchanged, so every call site picks up the new drawings (#718)
### Changed
- `standards.mjs` fails an `empty-*` drawing with a gradient, filter, mask, pattern, opacity or any colour but the Illustration tints and white; the Empty state guideline and the Illustration contract say the same. (#718)

## 0.1089.0 — 2026-11-07
### Added
- 23 empty-state illustrations, so each state's art names what is missing: `empty-files`, `empty-folder`, `empty-search`, `empty-shared`, `empty-notifications`, `empty-document`, `empty-surveys`, `empty-lessons`, `empty-knowledge-base`, `empty-learners`, `empty-groups`, `empty-team`, `empty-certificates`, `empty-activity`, `empty-fields`, `empty-domains`, `empty-sign-in`, and for the brand kit `empty-logos`, `empty-colours`, `empty-fonts`, `empty-images`, `empty-themes`, `empty-voice` (#717)
### Changed
- EMPTY-03 lists the new names, says `empty-search` covers a no-match on any list, and says only `empty-table` and `empty-list` repeat by design (#717)

## 0.1088.0 — 2026-11-07
### Added
- CSAT `confirmation-like` and `confirmation-dislike` say which rating was given (for example "You liked this. Thanks for letting us know!"); `confirmation` stays the fallback and the only text after a Feedback-button Send with no rating, so existing consumers read the same (#714)
### Changed
- CSAT confirmation line is now 14px semibold in the default text colour, led by a 16px check icon, instead of the 12px muted caption (#714)
### Fixed
- CSAT `feedback-display="inline"` fits its container: the panel, field and Send take the CSAT's width (no 220px minimum) and the close X sits inside the edge, so nothing spills out of a narrow popover or card (#714)

## 0.1085.0 — 2026-11-06
### Added
- `aha-dropdown` rows take `attrs`: `data-*` (not `data-key`) and `aria-label` reach the row, the same rule as `aha-menu`, so each item can carry its own `data-tracking-name` (#712)

## 0.1083.1 — 2026-11-06
### Fixed
- Landing Webflow scan records why the Webflow secondary buttons drifted from the DS and the full measured delta (label, border, weight, shadow, hover, press, focus, XL size, Vivid Pink sections), and marks the purple-era secondary-button items superseded (#715)

## 0.1083.0 — 2026-11-06
### Added
- Twelve slide-type icons for AhaSlides Games formats that had none: `slidetype-annotate`, `slidetype-escape-room`, `slidetype-halloween-race`, `slidetype-duck-race`, `slidetype-photo-share`, `slidetype-interactive-image`, `slidetype-true-or-false`, `slidetype-2x2-matrix`, `slidetype-missing-letters`, `slidetype-pin-on-image-quiz`, `slidetype-pumpkin-head-swap` and `slidetype-team-retro`, each with search words in `icons/meaning.json` (#716)

## 0.1078.1 — 2026-11-06
### Fixed
- Footer award badges are sized by height, 80px (64px at 767px and below), width auto, so the G2 and Training Magazine Network row follows colour rule 2.6b at every width (#711)

## 0.1078.0 — 2026-11-05
### Added
- Colour rule 2.6b and exemption 9.6: third-party award badges (G2, Capterra and similar) sit only in an award row at one fixed height (80px, 64px on mobile), always in the issuer's full colour as published, with the colour criterion C7, the Footer rule and two eval cases updated to match (#696)

## 0.1059.0 — 2026-11-05

### Added
- CSAT: opt-in `feedback-display="inline"` (default `popover`) opens the feedback field in flow under the buttons, in the same card, instead of a second popover, for a CSAT that already sits inside a popover. Same opening rules, once-per-rating rule, confirmation and `rate`/`feedback` events; the X, Send, or Escape with focus inside collapses it; the panel is a labelled group (no dialog role), the opener carries `aria-expanded` and `aria-controls`, and its height animates on the motion tokens (none under reduced motion) (#700)

### Changed
- CSAT: the Good, Not good and Feedback buttons are now the DS icon button, `<aha-button variant="tertiary" icon-only size="sm">` (28×28, 16px icons), with the chosen thumb in its `pressed` state; the bespoke button CSS is gone. At rest the icon is `text-default` #1A1A1A (was #4A4A4A) and on hover it turns #DB005B on the ghost fill, as every tertiary icon button does. `::part(button)` now names the `<aha-button>` host (#700)

## 0.1054.0 — 2026-11-05

### Added
- Avatar: a Third-party initials rule. Any initials avatar on a host the DS does not own (a Discourse letter avatar) uses the Initials style already on the contract (bg-accent ground, ink #1A1A1A, SemiBold 600), never a hashed colour; no new value. A new Discourse theme tab carries an initializer that swaps each server-rendered letter-avatar `<img>` for `<aha-avatar name>` (#695)

## 0.1051.1 — 2026-11-05

### Fixed
- Dropdown: a `danger` row (Delete) hovers on the same light `bg-hover` #F7F7F7 surface as every other row, keeping `color-error` on its text and icon only; it no longer fills solid `button-danger-bg` #1A1A1A with white text, and its shortcut chip and description keep their rest colours (#694)

## 0.1051.0 — 2026-11-05

### Added
- `screen-lint --surface=website` reports `img-letterbox`: a picture whose `width` and `height` differ in ratio from the forced-ratio slot around it (a DS ratio class, page CSS or an inline `aspect-ratio`), so bars of the slot's background show around it. Slots whose pictures must line up (slideshow, carousel, case study track, marquee, Gallery and Features tabs) and screenshots in the Vivid Pink frame are exempt. New W6 eval case 35 and fixture `fail-w6-letterboxed-photo` (DESY-509, #693)

### Changed
- **A photo fills its slot, with no visible letterbox and no crop.** Website rule W6 and its anti-slop criterion (both copies) now fail a photo contained in a fixed-ratio slot of another ratio; a fixed ratio with `object-fit: contain` stays only for slots that must line up and for screenshots in the Vivid Pink frame (DESY-509, #693)
- The Testimonials split portrait (Simple left aligned, `aha-testimonials__frame--square`) and the Numbers split image (`aha-numbers__frame`) take the photo's own ratio: no forced 3:4 or 4:3, height auto, no grey slot background. The Features photo (Icon list with photo) uses `aha-features__photo--fill`. A re-exported page shows its photo edge to edge instead of between grey bars (DESY-509, #693)
- Revert: revert the PR; the three slot rules, the W6 text, the criterion, the lint rule and its tests, and eval 35 go back together

## 0.1050.5 — 2026-11-05

### Fixed
- **Site navbar no longer clips "Sign up" from 992px to 1099px.** In that band the bar gets 24px side padding, 8px link padding and 8px action gaps, so the Log in and Sign up buttons stay inside it; 1100px and wider is unchanged. The inline script now asks whether the hamburger toggle is displayed instead of comparing against a fixed 991px, so a host page that raises the breakpoint keeps click-to-open in the drawer. Copy: the Solutions menu and the Footer say "Microsoft Teams" instead of "MS Teams"; "Reports & analytics" and "Training & workshops" were already plural on master (DESY-505, #692)

## 0.1050.4 — 2026-11-05

### Fixed
- **Paywall regression test no longer flakes on a busy machine.** The narrowed-viewport cases wait for the resize to land before measuring the popover. Test only, no component change (DESY-504, #690)

## 0.1050.3 — 2026-11-05

### Fixed
- **Navigation: the open Solutions panel is one column of sections again, 642px wide.** 0.1047.0 left a stray `nn` in front of the `.aha-header__panel--solutions` rule, so the selector matched nothing and the Use cases and Integrations sections sat side by side at their natural width (DESY-505, #688)

## 0.1050.1 — 2026-11-05

### Fixed
- **Autoplay marketing videos follow Reduce Motion switched on or off while the page is open.** The preference was read once at start, so loops kept playing and later in-view entries could restart them. It is now re-checked on every observer entry and on the preference's change event: reduce pauses the videos and shows their controls, and turning it off resumes only those in view and restores their controls (DESY-508, #691)

## 0.1048.3 — 2026-11-05

### Added
- `fitPaywallFromAnchor` is a new named export of the paywall (DESY-504, #689)

### Fixed
- **A stale open paywall refits when keyboard focus reaches it, and clicking its text keeps it open.** Tabbing from a locked radio to Upgrade after the viewport narrowed left the popover off-screen; clicking popover text in a locked row closed it (DESY-504, #689)

## 0.1048.1 — 2026-11-05

### Fixed
- **Upgrade and See all plans work in a locked row, settings-list item, radio and checkbox.** Pressing a button inside the open paywall re-fitted it and rewrote the button text, so the browser dropped the click. The paywall now writes text only when it changed, and the locked-row listeners skip events from inside the popover (DESY-504, #687)

## 0.1048.0 — 2026-11-05
### Added
- **`aha-tag` `href`, `target` and `rel`** (#681). A category tag that navigates is now one element: `<aha-tag href="/blog/category/polls">Polls</aha-tag>` renders a real `<a>` that is keyboard focusable, with a `:focus-visible` ring and a hover state on existing tag and link tokens. `target="_blank"` without a `rel` gets `noopener noreferrer`. `href` is ignored on a `checkable` or `closable` tag. Without `href` nothing changes. Revert: drop the three attributes.

## 0.1047.0 — 2026-11-05
### Fixed
- **Navigation: the open Products panel stays inside the viewport from 992px up.** At 992 to about 1105px the 988px panel lost up to 81px of content to the header's clip. On desktop it now narrows to the viewport width less a 32px gutter either side and shifts left only as far as needed, positioned from its Products item with CSS anchor positioning. From about 1105px the panel is where it was. Browsers without anchor positioning keep the previous placement (#685)

## 0.1044.1 — 2026-11-05
### Fixed
- **`<aha-alert>` action wraps below the text in a narrow alert** (#680). The `slot="action"` button stays beside the text while the alert keeps at least 200 px of text beside it, and moves below the text (8 px under it, 6 px small) when it does not. It follows the alert's own width, not the viewport, so a 222 px card no longer squeezes the message to one word per line. Wide alerts look the same as before.

## 0.1044.0 — 2026-11-05
### Added
- **`brand-whatsapp` icon and the WhatsApp logo** (#682). `<aha-icon name="brand-whatsapp">` joins the Brand family (Phosphor whatsapp-logo, MIT), with the logo in `logo/` (line, original colours and greyscale). Colour rule 2.6a and AGENTS.md now name it for social links in place of `system-whatsapp-logo`, which stays in the registry. New colour-rules change v37.
### Fixed
- **Footer social links use Brand icons, and the DMCA badge links to DMCA.com** (#682). WhatsApp, LinkedIn, YouTube, Facebook, Instagram and Reddit take `brand-*` icons (colour rule 2.6a) instead of `system-*-logo` and `slidetype-youtube`; email and Help Centre keep their system glyphs. The DMCA badge links to AhaSlides' DMCA.com protection status page instead of the G2 reviews page. `docs/landing-webflow-scan.md` items 38 and 40 updated. Supersedes the Footer part of #349.

## 0.1041.0 — 2026-11-05
### Added
- **Voice rule 7.2: the opinion bank** (#683). Rule 7.2 points every external writer at the brand director's opinion bank from `voice-rules.md`, with the use rule: lead with the supporting opinion, at most one per piece, only when it fits, check the product before naming a feature, and the voice rules still win on wording.

## 0.1040.0 — 2026-11-05

### Fixed
- Marketing Cards: a link inside a linked card other than the card link (an Article topic or author) now sits above the stretched link, so it is clickable and shows its own focus ring; the Article snippet's topic is a link (#678)

## 0.1037.0 — 2026-11-05
### Fixed
- **Navigation: the closed Products panel no longer widens the page.** The 988px panel is hidden with `visibility` only, so it still took layout width and, from 992 to about 1100px, pushed the page past the viewport (`scrollWidth` 1073 at 1024). `.aha-header` now has `overflow-x:clip`, so the section clips its own panels and the host page needs no `overflow-x` stopgap. Open and close transitions are unchanged. The Products panel opened at 992 to 1073px is clipped at the viewport edge, as it was with the stopgap (#679)

## 0.1033.0 — 2026-11-05
### Changed
- **`aha-input` is tagged for the `web` environment** (#677). Website pages (blog newsletter and search fields) now get `aha-input` from the web route in `llms.txt`; the contract keeps `product` and `audience`. No change to the element.

## 0.1029.0 — 2026-11-05
### Added
- **`brand-tiktok` icon and the TikTok logo** (#676). `<aha-icon name="brand-tiktok">` joins the Brand family for social links (AhaSlides Community footer), with the logo in `logo/` (line, original colours and greyscale). WhatsApp needs no new icon: it stays `system-whatsapp-logo`, and the social-links lists in AGENTS.md and colour rule 2.6a now name `brand-tiktok`.

## 0.1028.0 — 2026-11-05
### Changed
- **Colour rules 11.1, 11.2 and 11.3: the True or False exceptions are withdrawn** (#675). Green and red mark correct and wrong answers only. The two True or False answer buttons are no longer filled with the answer pair, the result stamp word is default ink again, and rule 11.3 lists the tick or cross disc, an answer row's edge and the correct column of a result chart. Withdrawn on 5 Nov at Lan's request in SLPV-260, undoing v31 (0.990.0, 0.996.1) and v35 (0.1025.0); those change-log entries stay. `screen-lint` no longer accepts a True or False button selector or a result stamp as an answer context, so those fail `answer-colour-context` and `answer-colour-text` again. Colour criteria C1 and C5, canvas C2 and C19, audience C31, feedback C2, the answer token note, the README and the aha-design skill say the same; colour eval cases 17 to 22 now expect NEEDS FIX for green or red True or False buttons and stamp words. New colour-rules change v36.

## 0.1027.0 — 2026-11-05
### Added
- `system-user-headset`, a person wearing a headset, for a "talk to a person" or human support entry point, with meaning words for `npm run icon-search headset support agent`. Same 16px grid, 1.5 stroke and round caps as `system-user`, with the ear cups as small solid shapes. `system-question` and `system-question-bubble` stay "help or FAQ", and `system-user` stays a plain person. The README and Icon contract name counts are now 403 (#674)

## 0.1026.0 — 2026-11-05

### Added
- **Voice rules: never invent a fact (rule 13.26) and a new section 17 for one-to-one email sent in a named person's
  name** (#627). From the Head of Growth's corrections to customer emails on 3 November; adopted by the brand
  director on 5 November.

## 0.1025.0 — 2026-11-05
### Changed
- **Colour rule 11.2, True or False result stamp exception** (#672). The result stamp of a True or False question on the audience phone (the small tilted label on the card corner that names the correct side at result) writes its word in the answer colour: True in `--aha-answer-correct` (`#008A05`, 4.53 to 1 on white), False in `--aha-answer-wrong` (`#C7401E`, 5.02 to 1), on white only. Every other text stays the default ink. `screen-lint` accepts the answer token as a text colour only in a selector that names a True or False result stamp (`tof-result-stamp`, `true-false-result-stamp`); `result-stamp` alone, `tof-true` and `tofu-result-stamp` still hard-fail. Criteria colour C1 and C5, feedback C2 and audience C31, the deck-tokens Correct and wrong row, the answer token note, README and the aha-design skill say the same; three colour evals added.

## 0.1024.0 — 2026-11-05
### Added
- Four layer-order icons for an Arrange or right-click menu, each with meaning words for `npm run icon-search layer order`: `system-bring-to-front` and `system-send-to-back` (one layer, the arrow leaves it upwards or downwards) and `system-bring-forward` and `system-send-backward` (the same with a second layer, for one step). `system-stack` stays the generic layers glyph, and `system-arrow-up` / `system-arrow-down` stay plain directions. The README and Icon contract name counts are now 402 (#670)

## 0.1022.2 — 2026-11-05

### Fixed

- A failed load of a decorative chunk (the empty-state illustrations, icons, or a sibling component) no longer raises an unhandled promise rejection: the fire-and-forget `import()` in Empty, Data table, antd Empty, Close button row, Table expandable and Shortcut key now swallows the failure and the component renders without the decoration (#669).

## 0.1022.1 — 2026-11-05

### Changed

- Colour rule 7.2 (v34), Background C2 and C5, Colour C5, the Background guideline and evals: a status surface is neutral, and the neutral grey `--aha-gray-25` that the DS Alert, Info box and quiet Status badge ship with is one of three allowed grounds, beside white with an outline and a black fill. Nothing changes on screen: the rule said status surfaces stay white, which never matched the shipped Alert. (#668)

## 0.1022.0 — 2026-11-04
### Added
- Button: `size="inline"` for `variant="text-link"`, one approved form for a control inside a sentence. It has no padding, border or fill, takes the sentence's font and line height, and keeps the hover, press and keyboard focus treatment of text-link. At `sm` the same text-link added 8px each side and grew the line from 21px to 28px. With `href` it renders `<a href>` and navigates; without one it renders `<button>` and acts on the page, with `aria-expanded` or `pressed` for a toggle. The rule is in the Button contract. (#667)
- Button: `size="inline"` is underlined at rest, its text is selectable, a wrapped button label aligns to the start, and it draws no icon, spinner or shortcut, so a line never grows. The new `inline-button` screen-lint rule hard-fails a fixed variant other than `text-link`, no variant, or `shortcut`; a variant bound at runtime is not flagged. (#667)

### Changed
- Background task: the `link` slot uses the approved form, `<aha-button variant="text-link" size="inline">`, in the contract and preview, replacing `<a href="#" role="button">`. (#667)

## 0.1021.2 — 2026-11-04
### Changed
- **One answer for a retryable error, in every copy of the rule.** `overlays` C6 said `type="error"` and `ux-writing` C5 said a calm info or warning. A retryable error (the action failed, nothing was lost, trying again can work) is now `type="warning"` with a calm "Try again", on every surface, overlays included. `type="error"` is for a failure trying again can't fix, or one that lost the user's work. C6 still owns placement: inline, overlay open, no nested modal, no toast. The type now belongs to C5, and the `alert` contract note points at it. Criteria, guides, guidelines and evals changed together. (#666)
- **`ux-writing` C7 carries its full rule again.** Seeding kept only the scope line, so the store, `anti-slop.md` and `anti-slop.agent.json` had no sub-tests. The two sub-tests, (a) Survives and (b) Shape, are restored word for word from the original judge, and the C5 sentence on destructive outcomes that seeding cut is back. `sync-skills.mjs` no longer drops a rule that follows a scope line or a fail-on-any lead-in. (#666)
- **Every criterion that lost its rule at seeding carries it again.** Restored word for word from the source judges, rationale left out: `canvas` C9, `audience` C5 (touch targets, spacing, mobile readability), C9 (visual, interaction state, wiring and secondary action checks), C10, C14, C22, C24 (b), C25 (b, c), C28 (b) and C29 (b, c, d). The seeder now normalises whitespace before it spots a lead-in, stops at headings, quotes and rationale labels, and caps a multi-part rule at 5,000 characters on a paragraph boundary (#666)
- **Examples follow the retryable rule.** The toast and notification snippets for a failure the user can retry now use `warning`, a self-retrying sync message is `info`, and the `aha-toast` contract and the `empty-state` guideline state the type. An upload over the size limit stays `error`, because trying again can't fix it (#666)

## 0.1021.1 — 2026-11-04
### Fixed
- Paywall: the popover is 300px wide outside, padding included, as the contract says (it rendered 332px). `width` now means the outer width, padding included, so a consumer passing `width` gets a popover 32px narrower than before. To keep today's size, add 32: aha-survey's `width={216}` (`BrandThemeCard.tsx:121`, `SurveyCustomisePanel.tsx:298`) renders 248 today and should become `width={248}` on its next bump. Content narrows from 300 to 268px; Upgrade and See all plans still sit on one row, and the row wraps when translated labels do not fit. (#665)
- Paywall: the title line height is 1.5 on the type scale (it was 1.4). (#665)
- Paywall: the See all plans border is `--aha-gray-70` #8A8A8A, as the contract says (it resolved #616161), 3.82:1 on the dark surface where it was 2.14:1. (#665)
- Paywall: `fitPaywall` no longer clips in a viewport too short for above or below, such as a 280px-tall report iframe: it sits beside the anchor, and with no room there it scrolls inside, keeping See all plans reachable by Tab. Normal placement is unchanged. (#665)

### Docs
- Paywall: the guide, the contract and judge criteria C1 and C7 cover a crown beside its own button, with examples in every flavour; criterion C7 says the mark is a real button with an accessible name, not `role="img"`; `toggleLockedPaywall` is documented for any control and `togglePopover({ source })` beside it. (#665)

## 0.1021.0 — 2026-11-04
### Added
- `<aha-timepicker>` (`@ahaslides-product/design/aha-timepicker`): a framework-free 24-hour time field with hour and minute columns, the sibling of `<aha-datepicker>`, so an app can drop antd TimePicker. The value is an `HH:mm` string, or null when empty, and seconds in a value are dropped; a pick commits at once; a typed time that is not real goes back to the last value. Sizes, error status, disabled, label, error and info messages, translated `hour-label`, `minute-label` and `clear-label`, form-associated, one tab stop, full keyboard path. 12-hour clock, seconds, ranges, minute steps and disabled times stay on the antd composite (#664)
### Changed
- `<aha-form-item>` reads, validates and resets `<aha-timepicker>`; a time that is not real reads as empty, so `required` fires (#664)

## 0.1020.3 — 2026-11-04
### Fixed
- Alert: small text is 12px, on the type scale, as the guideline already said (it was 13px, which no step of the scale allows); the small close button's line height follows at 18px. The contract matches, and the feedback guideline now states the shipped padding and radius (regular 10/14, small 6/10, both 8px radius). (#659)

## 0.1020.2 — 2026-11-04

### Fixed
- Answer option: the person icon beside a `count-mode="people"` count is 12px, one step down from 16px, with the paired 1px stroke. Every row in people mode changes, inside `<aha-answer-list>` too. (#663)

## 0.1020.0 — 2026-11-04

### Added
- **`<aha-carousel>`, the Carousel as a framework-free element (#662).** An app can now drop antd and slick for its carousels. It draws what `carouselTheme` draws, with arrows as `<aha-button>`, and moves by swipe, arrows, dots and keys, right to left included. Each child is one slide and nothing is cloned. The element owns the position: `index` moves as a move starts, together with the dots, `aria-current` and a polite live region ("Item 2 of 5"). `change` fires once on the element as a move starts, without bubbling, and `after-change` once at rest. `adaptive-height`, `loop` and overridable labels (`prev-label`, `next-label`, `dotLabel`, `positionText`) cover the rest. One slide shows no controls; no slides renders nothing. Autoplay, fade and side dots stay on the antd Carousel, unchanged apart from a pointer to this element.

## 0.1019.0 — 2026-11-04
### Added
- Paywall: `mark-label` attribute, the accessible name of the crown upgrade mark, so a translated product can pass its own. It applies only when the mark is the anchor and a later change applies in place. (#658)
- Paywall: `togglePopover({ source })` names the element that opened the popover, so `close()` and Escape return focus to it. Dropdown locked rows pass their row. (#658)
- Paywall: public `close()` method, for a host closing the popover from code. It returns focus to the element that opened it, and leaves focus alone when no opener was recorded and focus is not inside the popover. Click-away and the two buttons still close without moving focus. (#658)

### Changed
- Paywall: the mark's default accessible name is "Upgrade required. See plans" (no dash, ux-writing C8). (#658)
- Paywall: Escape closes an open popover first, before any host handler (Ant Drawer, aha-drawer, aha-modal never see that key press), so a popover can no longer be left floating after its host closes. The listener is taken on window in the capture phase. (#658)
- Paywall: Escape and `close()` return focus to the element that opened the popover (a locked-row button through `toggleLockedPaywall` included), falling back to the anchor when it is gone or refuses focus, instead of always landing on the mark. (#658)

### Fixed
- Paywall: an open popover no longer closes itself inside a drawer. The visibility check counted the body as a clip box, and a drawer's scroll lock sets body overflow on a body as tall as the page behind it; the visibility check now walks the flat tree (slotted content in an `aha-drawer` included), applies each ancestor's clip and stops at a fixed-position ancestor, and the body clips only when its overflow does not propagate to the viewport. Real scroll containers still clip. (#658)
- Paywall: `toggleLockedPaywall` records the opener only from the path up to the row's own handler, so a focusable ancestor (`main tabindex=-1`, a drawer body) is never the opener; focus restore works on a `delegatesFocus` host such as `aha-button` and does not scroll; an element connected already open records its opener; an empty `mark-label` keeps the default name. (#658)
- Paywall: the focus fallback no longer matches the aria-hidden mark in the popover header, so a slotted anchor gets focus back. (#658)

## 0.1018.0 — 2026-11-04
### Added
- `aha-card-select` takes `min-tile-width`: it keeps `columns` while a tile can stay that wide, then wraps to fewer, reading the element's own width, so `columns="3" min-tile-width="110"` drops to 2 across inside a narrow modal (#656)
- `empty-courses` and `empty-automation` join the `empty-*` illustrations (#656)
- `--aha-font-product` adds Cairo after Plus Jakarta Sans as an Arabic script fallback. Latin text is unchanged; an app that serves Arabic self-hosts Cairo, and without it the browser skips the name (#656)
### Fixed
- DataTable filter panels and the Edit columns panel stay inside the viewport from 320px with no page overflow. antd's corner placements only flip, so a panel too wide for either side of a mid-table trigger stayed off-screen and `placement` looked ignored; they now shift along the edge (#656)
- `screen-lint` `multi-primary` no longer counts primary buttons in opposite arms of a ternary as two loud actions; only the louder arm counts (#656)

## 0.1016.0 — 2026-11-04
### Added
- Slider field: `<aha-slider>`, a framework-free single-thumb slider in the antd Slider look (4px gray-30 rail, brand track, 14px handle). Drag or use the arrow keys, Page Up / Page Down, Home and End; `input` fires while dragging and `change` on release (antd onChange and onChangeComplete), `e.detail.value` is a number snapped exactly to `step` (0.01 included). `valueText` formats the value label above the handle and its aria-valuetext (an empty string shows the number), `tooltip="false"` hides the label and a disabled slider shows none, right to left fills from the right, and the handle is the role="slider" named by `aria-label` or `aria-labelledby`. Form-associated, and `<aha-form-item>` reads it as a number. The contract shows it beside an `<aha-input-number>` in a 1fr 88px grid; range, marks and vertical stay on the antd Slider composite, which is unchanged (#650)

## 0.1015.0 — 2026-11-04
### Added
- `<aha-flex scroll>`: a chip or toggle row stays on one line and scrolls sideways inside its own box, fading the start or end edge only while there is more to see that way (the fade grows with the distance left, so it is none at an edge already reached and needs no motion). No scrollbar; Tab scrolls a clipped item clear of the fade; RTL and `direction="row-reverse"` fade the right-hand start edge. The responsive rule in `AGENTS.md` and the `overflow-x-scroll` lint hint name it as the one-line row exception (#654)

## 0.1011.1 — 2026-11-04
### Fixed
- The v2.3 brand guidelines PDF carries the chart order of rule 8.1 on pages 58, 59, 65 and 78, with rules 8.2 and 8.6 on page 65; title, version line and file name are unchanged (#661)

## 0.1011.0 — 2026-11-04
### Added
- Token `--aha-viz-mix-fade` (15%): the opacity of a chart mark out of focus on hover or keyboard focus (#652)

### Changed
- **The `aha-chart` brand series order is now Vivid Pink, Vivid Pink at 30%, dark grey `#303030`, light grey `#A8A8A8`** (#652). `--aha-viz-series-2` and `-6` are Vivid Pink at 30%, `--aha-viz-series-3` is dark grey, and tint 3 and 4 are `gray-20`. A host that reads `--aha-viz-series-2` or `-3` directly for a dark mark gets a different colour: pick the series by colour. Colour rule 8.1, section 10 and v33, decided by Dave Bui
- **Marks out of focus on hover or keyboard focus fade to 15%, their text stays at 40%** (#652), so a faded Vivid Pink cannot pass for the 30% series. New colour rule 8.6. `highlight-top` at rest stays at `--aha-viz-mix-dim`
- With no host palette, a word cloud sets the words in the pale series in secondary ink, because Vivid Pink at 30% and light grey miss 3 to 1 on white (#652)
- The NPS detractor default is the second series, so it is now pale pink; it draws as a solid colour over the bracket track when the host sets no `colors` (#652)

## 0.1010.0 — 2026-11-04
### Added
- Answer option: `no-control` attribute hides the radio or checkbox control for rows that are already big filled buttons, such as True or False. The control stays in the DOM, visually hidden, so focus, role and keyboard behaviour are unchanged on plain, `other` and empty `expandable` rows; tones, stroke, dimming, the verdict mark and the bold label are untouched, and a row without the attribute renders exactly as before. With `letter` the chip goes too. (#660)

## 0.1005.1 — 2026-11-04
### Fixed
- The 0.998.1 entry links its PR (#651); 0.998.1 was not published, and its answer-option fix first shipped in 0.998.2 (#653)

## 0.1005.0 — 2026-11-04
### Added
- Paywall: `unlock-label` and `plan-label` attributes so a translated product can pass its own unlock line. `unlock-label` is the whole line and its `{plan}` token becomes the bold plan name (`unlock-label="Mở khoá với gói {plan}."`); `plan-label` renames the plan ("Pro plan" / "Essential plan"). Both render as text, never HTML. With neither set the English line is unchanged. (#657)

### Changed
- Paywall judge criterion C2 and the paywall guide now describe the shipped two-button popover (Upgrade positive + See all plans secondary, both `<aha-button>`) instead of a single Upgrade CTA; the settings criterion, the paywall evals and the flavour snippets match. The agent copy of the criteria is regenerated. (#657)

## 0.1000.0 — 2026-11-04
### Changed
- **Brand logos are now the Brand icon family in the Icon library** (#647). A fourth chip, Brand, sits after System in the Icon library; its 29 icons are ordinary icon cards in the same grid, search and totals, and are used by name, `<aha-icon name="brand-zoom">`, so they follow the icon rules (sizes, stroke by size, `--aha-icon-default` ink). The glyphs live in `icons/svg/brand/` with meaning words; sources and the stand-in list are in `icons/svg/brand/BRAND-CREDITS.md`.
- Colour rules 2.6 and 2.6a, criterion C7, `llms.txt`, `icons.llms.txt`, `icons.agent.json`, `AGENTS.md`, `PRINCIPLES.md`, the aha-design skill, the icon guard hook and the `brand-logo-colour` lint message point at Brand icons instead of `logo/line/` files. Social links use `brand-youtube`, `brand-instagram`, `brand-linkedin`, `brand-facebook`, `brand-reddit`, `brand-x`, and `system-whatsapp-logo`.
- `logo/line/`, `logo/original/` and `logo/manifest.json` stay at the same paths, unchanged. The original-colour files are only for a Marketplace listing and the Sign in with Google, Microsoft or Apple buttons; the Icon library's brand note lists their URLs.
### Removed
- The Icon library's Brands tab, its Line / One colour / Original switch and the per-version rule table. Old links (`?tab=brands`, `?mode=`, the Logo page's brand anchors) open the Icon library filtered to Brand.

## 0.998.2 — 2026-11-04
### Fixed
- DataTable: an empty table no longer overflows its container by 2px (permanent right-edge scroll shadow, empty state centred 1px off at every width). The 1px table border no longer narrows the scroll container; populated tables, sticky headers, scroll y and radius clipping are unchanged. (#644)

## 0.998.1 — 2026-11-04
### Fixed
- `aha-answer-option` with `count-mode="off"` removes the count slot (`display:none`) instead of hiding it, so a short label such as "False" no longer truncates on a narrow phone (#651)

## 0.996.1 — 2026-11-04
### Fixed
- Colour rule 11.1, True or False exception: on reveal the wrong answer's button dims (it read "the other button"), as the requester confirmed; the 0.990.0 entry links its PR (#646)

## 0.996.0 — 2026-11-04
### Changed
- **The `aha-countdown` points bar reads "500 pts" and "1,000 pts", and speaks "700 points"** (#649). `p` read as pence or pixels, so the sample format is now `label-format="{n} pts"`, and `{n}` is grouped with `Intl.NumberFormat` in the element's language (closest `lang`, else the document's, else English). A new `spoken-format` attribute (default: the `label-format` value) feeds `aria-valuetext`, so a screen reader says "700 points" rather than "seven hundred p". Both formats come from the consumer's i18n catalogue, never hard-coded English; translator note for `label-format`: short for points, keep it to 3 or 4 characters. The default timer render is unchanged. Contract props, snippets, preview and the Audience Library describe it.

## 0.994.0 — 2026-11-04

### Changed
- **Input and Input number small is 32px** (#640). `<aha-input size="small">` and `<aha-input-number size="small">`
  (and `sm`) are 32px tall, was 24px: the same small as `<aha-select>` and `<aha-counted-input>`, and the height of
  antd's default field, so an app leaving antd (Manage, MAAP-179) keeps its compact rows. Padding is unchanged (0 8 on
  Input, 0 4 0 8 on Input number); the small clear button is 24px (was 20px) and the ▲/▼ stepper keeps its 18×14
  buttons in every size (was 11px tall in small). Default 40px and large 48px are unchanged. A screen that used small
  for a 24px row grows 8px. Both contracts carry a From antd row: antd default 32 and antd small 24 map to
  `size="small"`, antd large 40 maps to the default.

## 0.993.0 — 2026-11-04
### Added
- **`<aha-countdown variant="points">`, the points bar of a self-paced quiz** (#648). No seconds count: `min` sits at the left end and `max` at the right, each written through `label-format` (`"{n}p"` gives `500p` and `1000p`), in the deck ink with tabular numerals. The bar starts full (max points) and drains toward `min` off the same `ends-at` / `total-ms` sync, or sits at `progress` (0 to 100) when the host drives it; `stopped` freezes it. The element's `value` property reads the points still available, and it announces as a progress bar (`aria-valuenow`, `aria-valuetext` in the label format, named "Points available" by default). Without `variant` the countdown renders exactly as before. Contract props, spec, self-check, snippets, preview, the Audience Library and the audience guideline describe it.

## 0.990.0 — 2026-11-04
### Changed
- **Colour rule 11.1, True or False exception** (#645). The two answer buttons of a True or False question may be filled with the answer pair, True in `--aha-answer-correct` and False in `--aha-answer-wrong`, with a white label (4.5 to 1 or more on both), on the canvas and the audience phone. On reveal the tick or cross disc still gives the verdict and the wrong answer's button dims, so a red False carrying the correct tick is right. Every other button, answer option, status and question type still fails. Rule 11.3, the colour criteria C1 and C5, canvas C2 and C19, audience C31 and the answer token note say the same; `screen-lint` accepts a True or False button selector (`tof-true`, `true-false-button`) as an answer context. New colour eval cases 17 to 19: True or False buttons pass, the pair on Pick Answer options or a sent status fails.

## 0.989.0 — 2026-11-04
### Changed
- **Brand logos move into the Icon library** (#642). The third-party brand logos, with their Line / One colour / Original switch, the when-to-use rule per version, Stand-in tags, None cells, SVG links, the Line logos and Brand logo colour (rule 2.6) sections and the three copy-paste patterns, are now the Brands tab of the Icon library (`icons/index.html?tab=brands`, `?mode=` kept). The Logo library keeps the AhaSlides logo, The Splash, the favicon set and the lockup rules, and links to the new tab. Old Logo library links (`?tab=brands`, `?mode=`, `#brands`, `#line`, `#third-party-marks`, `#brand-logo-*`) forward to the Brands tab. Rule 2.6 and 2.6a, the C7 criterion, `llms.txt`, `icons.llms.txt`, `icons.agent.json` (`brandLogos`), the environment routes, the aha-design skill and the icon guard hook point at the new home. Logo files, their paths and `logo/manifest.json` are unchanged.

## 0.988.0 — 2026-11-04
### Changed
- Anti-slop app-shell criterion C6 d: a presenter control-bar key now passes only when the cheatsheet (K) shows it on a panel next to its control, joined by the same line and dot as the Back to Editor, QR code and Confetti panels, and still joined after the bar changes. The judge checks the connector, that its dot sits on the control's on-screen position, and that no panels overlap, from two whole-screen cheatsheet screenshots (at rest and after a bar change). A floating or corner-pinned panel fails even when the key and name match. New eval case 11 covers the floating Annotate panel (#643)

## 0.985.0 — 2026-11-04
### Added
- Logo library, Brands tab: a Line / One colour / Original switch (`aha-segmented`, default Line, kept in `?mode=`) shows one larger version per card, with a one-line rule per version on when to use it, linked to colour rule 2.6 (#639)

## 0.984.1 — 2026-11-04

### Changed
- **Site navbar copy** (#641). The Features entry reads "Reports & analytics" and the Use cases entry reads "Training & workshops", in the Navigation docs preview and the anti-slop website fixtures that copy the navbar.

## 0.984.0 — 2026-11-04

### Added
- **Card select preview tiles** (#633). `<aha-card-select tile="preview">`: an option with `slot: '<name>'` shows the
  app's own light-DOM child (`slot="<name>"`) as the card's preview, in a frame sized by
  `--aha-card-select-preview-ratio` (default 4 / 3). The element keeps the roving radiogroup, keyboard, checked state,
  focus ring and `change`. The selected preview tile is a white gap and a 2px brand ring, with no fill over the preview. `hide-labels`
  keeps each label as the aria-label only. The host is now the radiogroup, so its `aria-label` names the group once. A
  disabled preview takes no pointer events and greys its ring; forced colours draw the selected ring as an outline. An options
  array equal to the last one no longer rebuilds the cards. Manage's certificate design
  picker (MAAP-179) can drop its raw radio inputs. Icon and icon-only layouts render as before.

## 0.983.1 — 2026-11-04

### Fixed
- **Placeholder text reads at 6.2:1 on white** (#637). `--aha-text-placeholder` is now `#616161` (gray-80, the
  same value as `--aha-text-tertiary`) instead of `#999999` (2.85:1), and every antd composite theme
  (`antd-base-theme`, select, autocomplete, datepicker, time-picker, input-number, form, textarea) sets
  `colorTextPlaceholder` to the same `#616161` instead of `#8A8A8A` (3.45:1). This moves the placeholder in
  `aha-select`, `aha-autocomplete`, `aha-select-tags`, `aha-counted-input`, `aha-counted-textarea`, the input-number
  CSS and every antd input, select and picker. Course theming derives its placeholder from this token, so a themed
  course placeholder darkens too. A disabled `aha-select`, `aha-autocomplete`, `aha-select-tags`, `aha-counted-input` or
  `aha-counted-textarea` keeps its placeholder at `--aha-text-disabled`, so it still reads as disabled. The eight
  `aha-select` placeholder contrast entries leave the state-check baseline.
- **Answer row radio and checkbox outlines hold 3:1** (#637). The unchecked control in `aha-answer-option` (and so
  `aha-answer-list`) takes `--aha-deck-stroke-hover`, the deck ink at 60% (4.5:1 on a white row), instead of
  `--aha-deck-stroke-chip`, the ink at 20% (1.5:1); hover moves it to `--aha-deck-ink-secondary`, the ink at 76%.
  The letter chip keeps its 20% outline, since the letter carries the meaning. The audience guide, deck ladder notes
  and both contracts say so.

## 0.983.0 — 2026-11-04

### Added
- Avatar `tooltip`: the shared Tooltip on an avatar, on mouse hover and keyboard focus (never a tap), with the avatar focusable; a bare `tooltip` shows its `name`. Works inside `aha-avatar-group` with the same stack, overlap, tint cycle and +N count. Absent, nothing changes (#638)
- Avatar group `overflow-tooltip`: the shared Tooltip on the +N chip, listing the hidden names (or your own text), and the chip becomes focusable (#638)
- Avatar group `add-tooltip`: the shared Tooltip on the round + button, with your text or its `add-label` (#638)
- Dropdown per-row `selected` (true or false) on a leaf: the current choice inside that one list, such as a Visibility submenu. Its rows are `menuitemradio` with `aria-checked` and the selected look; other rows stay `menuitem`; the mark moves only when you re-set `items`. `value` is unchanged (#638)

## 0.981.0 — 2026-11-04

### Added
- **Data table checklist filter can be single-choice** (#636). `filter: { type: 'checklist', options, multiple: false }`
  shows DS radios in the same panel, so picking an option replaces the last, and sets antd `filterMultiple: false`
  on the column. Without `multiple` the filter is multi-select exactly as before. A column that uses it needs
  `Radio` in the antd members passed to `createDataTable`. For a server that takes one value, `onChange` receives
  a one-item array: read `filters.status?.[0]`.

## 0.980.1 — 2026-11-04
### Fixed
- Logo library, Brands tab: each brand card puts the name on top and its versions in one row of three equal cells, in the order Line, One colour, Original. Each cell holds its preview tile, its label and its own SVG download link (the full path is in the link's tooltip and accessible name), so no file name is cut off. Every line cell is labelled Line; a drawn stand-in carries a Stand-in tag instead of a different label. A missing version shows an empty cell, cards in a row are the same height, and the white Claude mark sits on a Vivid Pink tile. (#635)

## 0.979.1 — 2026-11-04

### Fixed
- **The Site navbar preview shows its open menu** (#634). The preview frame was sized to the closed navbar, so the
  Products, Solutions and Resources panels were clipped and looked blank. A layout can now set `previewMinHeight`;
  the Site navbar reserves 560 px so the open panel fits.

## 0.979.0 — 2026-11-04
### Changed
- Colour rule 2.6: a third-party logo in any interface (website header, pricing row, presenter app) is its line mark from `logo/line/` in `--aha-icon-default`, 24px, with no tile or border; a row after a label sits 12px after it and 8px apart. Only a listing page (Marketplace) shows the colour image, greyscale at rest and in colour on card hover and keyboard focus, with no fade under reduced motion. Anti-slop C7, the colour evals, the skill, AGENTS.md and PRINCIPLES.md follow. (#557)
- Navigation: the Products menu app entries show the line logos straight on the menu, without the white square tile. (#557)
- Integration card: the logo is the colour file with the `brand-logo-listing` class, greyscale until the card is hovered or focused. The `brand-logo-colour` lint accepts that class. (#557)
- Colour rule 2.6 finalised: provider sign-in buttons (Google, Microsoft, Apple) keep the provider's full-colour mark; a navigation-menu logo stays in its ink on hover; a line logo as a tab or menu icon takes the item's text colour (pink when active); a Coming soon card hovers like a live one; a decorative logo row next to named cards may omit the names. Rule 2.6a: social links use line logos. (#557)
### Added
- Logo library: line marks for 29 brands under `logo/line/`, a G2 logo (original, greyscale and line), and copy-paste patterns for a line logo, a logo row after a label and a listing card. Redrawn Canva, Zapier and Claude line stand-ins. (#557)

## 0.977.1 — 2026-11-04

### Fixed
- **Avatar group never shows a solid pink avatar** (#632). The default tint cycle was Vivid Pink 5%, 30%, then solid
  Vivid Pink 100 with white initials, so a third child (or one left alone among hidden siblings) competed with a
  primary button. It is now a four-step cycle of Vivid Pink 5%, grey 40, grey 25 and grey 50 with ink #1A1A1A
  (11.7:1 or better); the +N chip moves to grey 60 so it stays distinct. The `color` attribute still overrides.

## 0.977.0 — 2026-11-04

### Added
- **Google Sheets in the Logo library** (#631). `logo/google-sheets.svg` (greyscale, colour rule 2.6) and
  `logo/original/google-sheets.svg` (brand colours, for hover and listing pages), beside Microsoft Excel. Survey's
  Connect results modal can drop its inline brand SVGs.

## 0.976.0 — 2026-11-04

### Changed
- **Textarea and Counted textarea contracts point to the plain multi-line answer** (#630). An app that is not on antd uses
  `<aha-counted-textarea maxlength="none">` for plain multi-line text: no cap, no counter, `minrows` / `maxrows` for the
  height and `--aha-field-width:100%` for full width. No new element and no API change.

## 0.975.0 — 2026-11-04

### Added
- **`<aha-datepicker>`: a single-date field that replaces antd `DatePicker` for one date** (#629). It looks like
  `aha-input` (40px, `size="small"` 24px, `size="large"` 48px, radius 8) with a calendar glyph that turns into a clear
  button on hover and focus once a date is set (`allow-clear="false"` hides it). A click or ArrowDown opens a month
  calendar in the top layer: arrows move a day or a week, Home / End the week, PageUp / PageDown a month (Shift for a
  year), Enter picks, Escape closes. The value is an ISO `YYYY-MM-DD` string or `null`, with no Day.js; it can be typed,
  and text that is not a real date inside `min` / `max` goes back to the last value. `input` and `change` carry
  `e.detail.value`. Month and weekday names follow `locale`, the first column follows `week-start` or the locale. It has
  `role="combobox"` over a `role="grid"` calendar, passes `aria-label` and `aria-labelledby` through, supports
  `disabled`, `status`, `label` and the field messages, and joins forms. The antd `datepicker-theme` composite stays
  for ranges, times and the week, month and year pickers.
- **`aha-form-item` reads `aha-datepicker`** (#629): the value is the ISO date, `''` when empty, and the field fills the
  item's width.

## 0.974.0 — 2026-11-04

### Added
- **`<aha-input-number>`: a numeric field that replaces antd `InputNumber`** (#628). It looks like `aha-input` (40px,
  `size="small"` 24px, `size="large"` 48px, radius 8) with the ▲/▼ stepper revealed on hover and focus;
  `controls="false"` hides it. It takes decimals and negatives, `min`, `max`, `step` and `precision`, clamps and rounds
  when the field is left or Enter is pressed, and steps with ArrowUp / ArrowDown (Shift for ten). `string-mode` keeps
  the value an exact decimal string with no float rounding; `valueAsNumber` reads it as a number, and an empty field is
  `null`. A pasted number keeps its exponent (`1e5` is 100000), pasted text with no number in it is refused, and IME
  input (full-width digits too) is read when composition ends. `input` and `change` carry `e.detail.value`. It has `role="spinbutton"` with `aria-valuenow/min/max`, passes
  `aria-label` and `aria-labelledby` through, supports `disabled`, `readonly`, `status`, `prefix`, `suffix`, `label`
  and the field messages, and joins forms. `increase-label` / `decrease-label` rename the stepper buttons
  (default "Increase" / "Decrease"). The `input-number` antd theme and `aha-number-with-unit` are unchanged.
- **`aha-form-item` reads `aha-input-number`** (#628): the value is a number (its string under `string-mode`) or `null`,
  and the field fills the item's width.

## 0.973.0 — 2026-11-04

### Added
- **`aha-select` `mode="multiple"`: pick several options as closable `aha-tag` chips** (#626). The list stays open after a
  pick, with checked rows (`aria-multiselectable`, `aria-selected`). It reads `values` and emits `change` with
  `{values}`, like tags mode. With `show-search` the inline field filters the rows. Also new: `max-count` (antd
  `maxCount`), which disables the rows not yet picked once the limit is reached, and `filter-prop` (antd
  `optionFilterProp`), which picks the option field the filter matches. `allow-clear` empties every value and Backspace
  removes the last chip. An option `suffix` (a trailing count) shows in the rows.
- **`aha-select` `mode="tags"` with `options` shows them as suggestions**, as antd tags mode does (#626). Typing filters
  them, Arrow keys and Enter pick one, and typed text is still added as a free-entry tag. Without options, tags mode is
  unchanged.
- **`aha-select` option groups** (#626): an options entry `{ label, options: [...] }` renders a header row over its
  options (`role="group"`) in single, multiple and tags modes. The keyboard skips headers, and filtering hides a group
  with no match.
- **`aha-autocomplete` option `suffix`** (#626): trailing text in tertiary ink at the end of a row, the same look as
  `aha-select`. Typing matches it as well as the label.
- **Spoken names for rows and chips** (#626). An option `ariaLabel` (in `aha-select` and `aha-autocomplete`) names a row
  for screen readers when its visible text is only a label and a count, such as "Design, 6 members". Rows without it are
  unchanged. A chip's close button is now named "Remove {label}" (for example "Remove Design"); `remove-label` on
  `aha-select` changes the wording, and a standalone `aha-tag` takes `close-label` (default "Remove").

### Fixed
- **`aha-form-item` treats an `aha-select mode="multiple"` as a list** (#626), as it does tags mode, so `required` fails
  on an empty list and passes once a value is picked.
- **`aha-select` multiple and tags-with-options keyboard and pointer fixes** (#626). Home and End move to the first or
  last enabled row, the active row survives an options update while open, clicking a chip's close button or the clear
  button keeps the list open with focus in the field, an IME word filters the list when composition ends, and text that
  `max-count` refuses stays in the field instead of being lost.

## 0.972.1 — 2026-11-04

### Fixed
- **`aha-popconfirm`: a prompt inside an `aha-modal` no longer closes the modal, a disabled trigger never opens it, and Escape
  closes the newest prompt** (#625). Its `open`, `confirm`, `cancel`, `close` and `closed` events stay composed but no longer
  bubble, so a modal's or drawer's own `cancel` / `closed` listener (the documented React pattern) never runs when the prompt
  is dismissed. A trigger with `disabled`, `:disabled` or `aria-disabled="true"` no longer opens it. With two prompts open,
  Escape closes the one opened last instead of the first. A prompt already in the page when the script loads now opens in the
  browser top layer too (it was left at z-index 20, so a sticky header or a transformed ancestor could cover or clip it), and
  `open = ''` (what React 19 assigns) opens it instead of closing it. Demo copy follows the UX writing review (UXWR-27).

## 0.972.0 — 2026-11-04

### Added
- **`aha-popconfirm`: the Popconfirm as a web component** (#624). A small prompt anchored to its trigger (the element's child)
  that matches the antd Popconfirm themed by `popconfirm-theme.js` value for value: the shared `aha-popover` frame with its arrow,
  twelve placements, flip and top layer, the warning glyph in the default ink, a 14/22 SemiBold title, an optional description,
  and Cancel and OK at the DS small size (28 high, 4 corners). Its attributes follow the antd props one for one: `heading`,
  `description` (or the `title` / `description` slots), an `icon` slot or `no-icon`, `ok-text`, `cancel-text`, `ok-danger` (the
  `destructiveConfirm` look: Cancel is the primary), `ok-disabled`, `confirm-loading`, `disabled`, `placement`, `open`, and
  `ok-test-id` / `cancel-test-id` for a data-testid on each button. A trigger click emits a cancelable `open`; OK a cancelable
  `confirm`; Cancel, Escape and an outside click a cancelable `cancel` with its source, then `close` and `closed`. Focus moves to
  the primary button on open and back to the trigger on close. The antd `popconfirm-theme.js` is unchanged.

## 0.971.0 — 2026-11-04

### Added
- **`aha-modal`: the Modal as a web component** (#623). A white dialog over a dimmed mask that matches the antd Modal themed by
  `modal-theme.js` value for value (radius 8, 20/24 padding, 18px SemiBold ink title with the shared ✕, Cancel and OK at 36 high,
  the simple / complexity / rich size cap), for apps dropping antd and pages that never load it. Its attributes follow the antd
  props one for one: `ok-text`, `cancel-text`, `ok-disabled`, `ok-danger` (Cancel becomes the primary and a mask click never
  closes it), `confirm-loading` (Cancel, ✕, Escape and the mask wait), `width`, `size`, `centered`, `closable`, `mask-closable`,
  `keyboard`, `no-footer` and a `footer` slot that replaces the buttons. OK emits a cancelable `ok`, every dismiss a cancelable
  `cancel` with its source, then `close` and `closed`. It traps Tab, locks page scroll and gives focus back to the opener. The
  antd `modal-theme.js` is unchanged.

## 0.970.0 — 2026-11-04

### Added
- **`aha-form` and `aha-form-item`: the antd Form and Form.Item as web components** (#622). The label, an ink
  required `*` (or `required-mark="optional"`), help text and the error row around any DS control, with the
  form-theme.js look: 14/22 ink label 4 above the field, 20 between items, the 12/18 ink error with its glyph,
  never a status hue. `required`, `required-message` and a `validator(value)` property (sync or async) validate on
  leaving a field and on submit; `<aha-form>` lays items out vertical, horizontal or inline, submits on a
  `type="submit"` button or Enter, focuses the first invalid field and fires `submit` with `{ values }` or
  `invalid` with `{ errors }`. No provider: works in React, Vue and plain HTML.

### Changed
- `aha-input`, `aha-counted-input`, `aha-counted-textarea` and `aha-select` forward `aria-required` to their
  inner field, and `aha-counted-input` now forwards `aria-describedby` like `aha-input`, so a form item's
  error and help describe the field (#622).
- `aha-audience-contact`: the default required message is now "We need this one." (was "This field is
  required"), the same as `aha-form-item`'s (#622).

## 0.969.0 — 2026-11-04

### Added
- **`aha-toast` and `aha-notification`: the toast and the notification card as web components with an imperative API**
  (#620). `toast.success('Slide saved')` and `notify({ title, description, action })` work from any handler in React, Vue
  or plain HTML, with no provider and no antd. Both stack in one bottom-right `<aha-toaster>` region (Feedback C1) and
  match the antd message and Notification themes value for value; the glyph stays in the default icon colour (C6). They
  are announced through a persistent live region (assertive for an error), never take focus, pause on hover or focus,
  close on Esc or the shared ✕, and `duration: 0` keeps them until dismissed. A call with a `key` updates in place
  (loading, then saved). The antd `toast-theme.js` and `notification-theme.js` are unchanged.
- `STATUS_GLYPH` is now exported from `status-icon-css.js`.
## 0.968.1 — 2026-11-03
### Fixed
- `<aha-avatar-group add>` stacks left over right: each avatar and the +N chip sits on top of the item to its right, so the + button tucks under the item on its left (it rises above its neighbour on hover and keyboard focus so the focus ring shows whole); groups without `add` are unchanged (#621)
- `<aha-avatar-group>`: the 2px white ring around each avatar and the +N chip now follows the avatar's shape (round on a circle, radius 8 on a square). It was drawn square, so where avatars overlapped it showed as a straight white strip cutting across the neighbour instead of a curve; with and without `add` (#621)
- Revert: revert the PR; stacking order only

## 0.967.1 — 2026-11-03
### Fixed
- Option row, Counted textarea, Counted input and Input: a typed space (or the last few keystrokes) no longer disappears when the host writes back an older or trimmed copy of the value while the field has focus, for example after a debounced save. A value the field itself sent earlier in the same focus session no longer overwrites what is typed; an empty value (a clear after submit), a value set from the `input` handler itself (a filter or clamp) and any other value (a reset, a collaborator's edit) still apply. A value set during IME composition (Vietnamese Telex, Chinese, Japanese) no longer breaks the composition (#613)

## 0.967.0 — 2026-11-03
### Changed
- Tokens: `--aha-text-tertiary` is grey 80 `#616161` (6.19:1 on white) instead of `#8A8A8A` (3.45:1), so tertiary text passes AA. `--aha-icon-muted` stays `#8A8A8A`: icons need 3:1 (#619)
- Tokens: `--aha-text-link` is Darker Pink `#DB005B` (`--aha-vivid-pink-dark`) instead of Vivid Pink. A link now passes AA on white (5.04:1), on the alert grey `#F3F3F3` (4.55:1) and on Vivid Pink at 5% (4.65:1); it was 4.51, 4.06 and 4.16:1. `--aha-color-primary` and every button and fill keep Vivid Pink. Colour rule 6.7 is updated (#619)
- Course theme: tertiary text is floored at 4.5:1 on the surface, page and light greys; links are floored at 4.5:1 on the alert grey and the accent tint too; the secondary text floor also covers the grey-30 tag fill, so a default `<aha-tag>` keeps 4.5:1 in a tinted theme. Muted icons keep their 3:1 floor (#619)
- `<aha-flex>` no longer sets a text colour; its children inherit the parent's (#619)

### Fixed
- `<aha-collapse>` header text is the 14px body size, not 15px (#619)
- `<aha-chart>` value sub-line and `<aha-result>` subtitle use the secondary text grey `#4A4A4A` instead of `#8A8A8A` (#619)
- The shared dismiss ✕ (`<aha-button variant="tertiary" icon-only size="xs" corner>`, drawn by `dismissibleModalTitle` and the Toast, Notification and Drawer close rows) keeps its 20px look and gets an invisible 32 × 32 hit area (#619)
- `antd-base-theme` sets `fontHeight` from the DS line height 1.5 (21 at 14px; `dsAntdTheme` recomputes it when a composite sets `fontSize` or `lineHeight`), so a Select is 40px, not 39. It also sets `colorTextPlaceholder` to `#8A8A8A`, as the input composites do, instead of antd's 25% black (#619)
- `<aha-avatar>` initials take the type-scale step nearest 38% of the size, never below 12px: 12 at 24 (was 9), 16 at 40 (was 15), 24 at 64 (#619)
- DataTable: the idle sort arrow is the muted icon grey `#8A8A8A` (3.45:1), not the disabled grey `#B5B5B5`, which is for disabled states only (#619)
- `table-theme` (Table and DataTable): header labels use the tertiary text grey `#616161` (6.19:1 on white, 5.48:1 on the hover fill) instead of `#8A8A8A` (3.45:1) (#619)
- `state-check.mjs` no longer waives a Vivid Pink link in an Alert or info box: links are Darker Pink and pass 4.5:1 there (#619)
- antd base theme: `colorLink` is `--aha-text-link` Darker Pink `#DB005B` instead of Vivid Pink, so an antd `Typography.Link` or `Button type="link"` matches the DS link (#619)
- antd base theme: Message and Notification pin their own text colours, so a toast or notification never inherits a faint page colour. Message text and the notification title are `--aha-text-default` `#1A1A1A` (17.4:1 on white), the notification description is `--aha-text-secondary` `#4A4A4A` (8.86:1) (#619)

## 0.966.0 — 2026-11-03
### Fixed
- DataTable: each column filter trigger is now a real `<button>` reached with Tab, named "Filter: <column>" (`labels.filterColumn`), opened with Enter or Space into a `role="dialog"` panel of the same name, and closed with Escape, which puts focus back on the trigger. Keys pressed in the panel stay in it, so Alt+Arrow no longer moves the column. Columns using antd's own `filters` keep antd's trigger and icon. Before, antd's trigger had `tabIndex=-1` and no name, so a keyboard user could not filter (#614)
- DataTable: the toolbar title is a heading (`<h2>` by default, `toolbarTitleLevel` picks 1–6) instead of a `<span>`; it looks the same (#614)
- DataTable: the first click on a sortable column now sorts ascending (↑ → ↓ → none), and an unsorted column's grey arrow points up to match. A column's own `sortDirections` still wins, and its idle arrow follows the first entry (#614)

### Changed
- DataTable: the Edit columns footer button reads "Reset columns" (`labels.resetColumns`); the filter popovers keep "Reset" (#614)

### Added
- DataTable `columnsSearchable`: a Search columns field above the Edit columns list (`labels.searchColumns`), cleared when the popover closes, with "No columns match" (`labels.noColumnsMatch`) when nothing matches (#614)
- DataTable `highlightedRowKey`: marks the current row with Vivid Pink 5% (`--aha-bg-accent`) and `aria-current="true"` (#614)
- DataTable `toolbarSearch`: a search slot between the toolbar title and its actions (#614)
- DataTable `data-testid` hooks on the toolbar, every filter trigger and panel control, and the Edit columns button, panel, search, checkboxes (`<prefix>-columns-column-<key>`), empty line and Reset columns; `testIdPrefix` (default `aha-data-table`) keeps two tables on a page apart (#614)
- DataTable: the date value filter has a Clear button (`labels.clearValue`); it empties the date and puts focus back in the field (#614)
- DataTable: the contract lists every `labels` key; `freezeColumn` and `defreezeColumn` translate the freeze menu (#614)

## 0.965.0 — 2026-11-03
### Added
- `<aha-avatar-group add>` appends a round + button after the avatars and the +N chip, at the group's size and shape with the same white ring, and a group with `add` overlaps its avatars, the +N chip and the button only slightly (an eighth of the size: 3px, 5px, 8px) instead of the default stack overlap, drawn like the secondary Button (pink on hover and press, the pink focus ring). Click, Enter or Space fires a bubbling `aha-add` event; `add-label` names it (default "Add") and `add-disabled` disables it. Groups without `add` render as before (#615) The default `add-label` is "Add person".
### Changed
- `<aha-avatar-group>` builds its shadow tree once and updates it in place, so a member added by an `aha-add` handler keeps keyboard focus on the add button (#615)

## 0.964.1 — 2026-11-03
### Fixed
- CHANGELOG: the 0.964.0 entry links its real PR number instead of the `(#630)` placeholder that auto-merge shipped, which turned the standards gate red on master and held back the 0.964.0 publish; this release ships the Dropdown switch row and badge (#618)
- Revert: revert the PR; changelog text only

## 0.964.0 — 2026-11-03
### Added
- Dropdown: a `{type:'switch', key, label, checked?, description?, icon?, badge?, disabled?, testid?}` row draws the shared Switch at the row's trailing edge for a setting inside the menu (Full screen beside Present). It is a `menuitemcheckbox` with `aria-checked`; click, Enter or Space flips it in place, the menu stays open with focus on the row, and a composed `change` fires with detail `{ key, checked }` (never `select`). Re-set `items` with a new `checked` to control it: only the switch updates (#617)
- Dropdown: `badge` ("Beta", "New") on a leaf or switch row draws the shared Badge kind tag right after the label, before a shortcut chip, crown or switch; "New" is the pink New tag, any other text the grey Beta tag, and the row's accessible name gains ", Beta". Use it instead of a "(Beta)" suffix in the label (#617)

## 0.962.0 — 2026-11-03
### Changed
- aha-design skill, route table and Stop hook: presenter-app work on the presenting screen (`src/components-v2/presentation-editor/middle/**` in `stpancras-presenter-app`, the presenter control bar and its popovers, anything drawn over a live slide such as ink annotation) is always judged on `canvas` plus `app-shell` C6, whoever builds it (#616)
- Canvas C10 and app-shell C6 now name the same host controls (every control-bar button, manifest actions included, the popovers they open, host layers over the slide such as ink annotation) and the same rule for them: the canvas C10 shortcut chip, sized and themed by the host, never `applyCanvasDeck` or the in-canvas `size="lg"` (#616)
### Fixed
- Every anti-slop surface's `skillRef` now names a skill the plugin ships (`ahaslides-design:aha-design`, settings `ahaslides-design:settings-design`) instead of the retired `aha-design:aha-design-<x>-judge` skills, and the standards gate fails a `skillRef` that does not resolve under `agent/skills` (#616)

## 0.959.1 — 2026-11-03
### Fixed
- Website Logos strip: with the label hidden (the docs Label: Off switch, or a hidden `aha-logos__label` left in the markup) the logos sat 24px below the top and 96px above the bottom. A hidden label now counts as no label, so the strip has equal Section space above and below the logos, and the one-Group pull-up after a same-surface section still applies (#606)

## 0.959.0 — 2026-11-03

### Added
- Rate: `min="0"` on `character="number"` adds a 0 cell before 1, so `<aha-rate count="10" character="number" min="0" readonly>` shows a 0 to 10 score in the product app; `value="0"` fills the 0 cell and no `value` fills nothing (#598)

### Fixed
- Chart, stacked: series 5 and 6 repeat Vivid Pink and black with a white diagonal hatch on the segment, its legend swatch and its tooltip swatch, so every series up to the fold reads apart (colour rule 8.2); a short `colors` list that wraps gets the same hatch (#598)
- Chart, stacked: the "Other (n)" legend item lists the merged series on hover, the Other segment's tooltip lists each merged series with its value in that row, and the hidden data table keeps every series as its own column (#598)
- Chart: every label taken from data (options, series, rows, ticks, words, mind-map nodes, tooltips, table cells) has `dir="auto"`, so mixed right-to-left and left-to-right labels each keep their own direction (#598)

## 0.958.0 — 2026-11-03
### Added
- Upload: `removelabel` attribute sets the aria-label of each item's remove button; `{name}` becomes the escaped file name, default `Remove {name}` (identical output when absent). Stacked on #609: with its `label`, `hint` and `limitlabel`, an app can localise all of the Upload copy. (#612)
- Revert: revert the PR; opt-in attribute with the old text as default, no other change.

## 0.957.0 — 2026-11-03
### Added
- Upload: `label`, `hint` and `limitlabel` attributes set the drop-zone text, so an app can localise or reword it instead of the fixed English; the defaults are the current text. `label` is also the picture-card add-box text. (#609)
- Revert: revert the PR; opt-in attributes with the old text as default, no other change.

## 0.956.3 — 2026-11-03
### Fixed
- Dropdown: a closed menu no longer takes up space under its trigger (it stretched scrolling lists and added a horizontal scrollbar), and opening one dropdown closes any other open one, even when the click lands on another dropdown's trigger (#611)

## 0.956.1 — 2026-11-03
### Changed
- Join bar code field placeholder reads "Enter code" in the string, not "ENTER CODE..."; the field's own uppercase styling still shows it in capitals, so the only visible change is the three dots going (#608)

## 0.956.0 — 2026-11-03
### Added
- DataTable value filter: `filter: { type: 'value', inputType: 'text' | 'number' | 'date', label }` takes one typed value; text matches a case-insensitive substring, number an equal value, date the same calendar day (#593)
- DataTable controlled column visibility: `visibleColumns` + `onVisibleColumnsChange(visibleKeys)`, or `defaultVisibleColumns` uncontrolled, so an app can save each creator's columns and feed its export (#593)
- DataTable column-editor events: `onColumnsEditorOpenChange(open)`, `onColumnToggle(key, visible)` and `onColumnsReset()`; Edit columns shows a Reset footer when the app passes `visibleColumns`, `defaultVisibleColumns` or `onColumnsReset` (#593)
### Fixed
- Table criterion C6 now says DataTable icons are DS `<aha-icon>` by name, as the component ships, instead of `@phosphor-icons/react`, which screen-lint hard-fails as `foreign-icon-library` (#593)

## 0.955.1 — 2026-11-03
### Fixed
- `aha-dropdown` ships about 0.5 KB less gzip: the explanatory comments inside its shadow CSS string, which no minifier removes, move to JavaScript comments. The CSS rules are unchanged, so the dropdown looks and behaves exactly as before (#607)
- Revert: revert the PR; nothing else depends on it

## 0.954.0 — 2026-11-03

### Added
- Marketing: a screenshot outline for product screenshots whose own edge is white, so they no longer float shapeless on a white band. `aha-features__photo--outline` on the Features photo slot draws a 1 px `--aha-border-default` hairline on the slot's radius; `aha-marketing-card__media--outline` draws the same line between the picture and the card body. No fill, no shadow, no inset; never on a photo or with the Vivid Pink frame. Features Alternating with screenshots gets an Outline choice in its Image switch (Fill, Outline, Pink frame) (#599)

### Changed
- W6 (website imagery) names the screenshot outline as an exception to the light grey frame ban, beside the Hero split Rise exception (both now worded "Named exception, <name>:"), in every copy (`guidelines/website.json`, `anti-slop/criteria.json`, `agent/anti-slop/criteria.json`); a light grey fill or rail still fails (#599)

## 0.953.0 — 2026-11-03
### Changed
- The Websites > Marketing **Sections** list (sidebar, Marketing index, `marketing.llms.txt`, `marketing.agent.json`) follows the order a landing page reads top to bottom: Join bar, Navigation, Hero, Logos, Numbers, Features, Comparison table, Testimonials, Pricing, FAQ, Footer banner, Footer. It was alphabetical. Cards, the building block, stays ahead of the sections. Order only: no section is renamed or changed (#604)

## 0.950.0 — 2026-11-03
### Changed
- The shared antd base theme (`antdBaseTheme`, so every `dsAntdTheme` ConfigProvider) carries the DS type scale: antd Title levels 1 to 5 are 32 / 24 / 20 / 18 / 16 on a 1.3 line (the aha-text levels; antd drew 38 / 30 / 24 / 20 / 16), body text sits on a 1.5 line (14/21, was 14/22), `Text type="secondary"` is #4A4A4A (`colorTextDescription`, the aha-text secondary grey; antd drew black at 45%), `colorTextTertiary` is #8A8A8A and headings are #1A1A1A. Values are read from `tokens.js` (#596)
- The base theme also sets Modal: 18px title on a 1.5 line, #1A1A1A, radius 8, so `Modal.confirm` and `useModal` dialogs outside the modal theme match DS dialogs (they drew a 16px title and radius 10) (#596)
- antd Tooltip, Tag and Segmented under the base theme take the aha-tooltip, aha-tag and aha-segmented look: Tooltip solid #1A1A1A, 12/18, radius 6, padding 6 10, max-width 280 (was 14/22 on black at 85%, radius 8); Tag #F1F1F1 with a #4A4A4A label, 20px tall, radius 4, no border (was #F5F5F5, 22px, radius 6); Segmented #F7F7F7 track, 32px items padded 16, #4A4A4A labels, white radius-4 thumb, 2px focus ring (was 28px items padded 11) (#596)
- `<aha-popover>` whose body is only a menu and that has no `title` drops its own padding and border, so a menu in a popover shows one frame, not two. A titled popover, or one with other content, is unchanged (#596)
### Added
- `tooltip-theme` (`tooltipTheme`, `brandTooltip`, `vueTooltip`: the 280px width ant-design-vue 4 cannot take from the theme), `tag-theme` (`tagTheme`, `tagCss`: the 600 weight and 6px padding antd has no token for, added on import) and `segmented-theme` (`segmentedTheme`), each with a docs page (antd Tooltip, antd Tag, antd Segmented) and a render contract. New UI keeps using the aha-* elements (#596)
- Revert: revert the PR; apps then draw antd's own heading sizes, greys, tooltip, tag, segmented and confirm dialogs again, and a popover around a menu shows two frames

## 0.949.0 — 2026-11-03
### Added
- Alert: opt-in `padding="even"` gives the same padding on all four sides at the size's side value: regular 14px, small 10px. Gap, text, glyph and the close ✕ position are unchanged, and an alert without the attribute renders exactly as before. Vue 2 apps, which may not size an `<aha-*>` through `::part` (VUE2-6), now have a sanctioned way to get even alert padding (#603)
### Changed
- VUE2-6 and feedback criterion C4 (in `anti-slop/criteria.json` and `agent/anti-slop/criteria.json`) name `padding="even"` as the way to get even alert padding; a `::part(alert)` or inline padding override fails C4. Two feedback eval cases cover it: a `::part(alert)` override and the passing attribute (#603)

## 0.947.1 — 2026-11-03
### Fixed
- `screen-lint --surface=website` W9: an autoplaying video outside the hero needs `lib/marketing-motion.js` 0.947.0 or later to count as stopped under reduced motion; older scripts pause only the hero video (#602)

## 0.947.0 — 2026-11-03
### Changed
- Website rule W9: any video may play by itself when it is muted, loops, has playsinline, no controls and a poster, not only the one hero video. `lib/marketing-motion.js` now starts every `video[autoplay]` only while it is scrolled into view, pauses it off-screen, and under reduced motion pauses it and shows the poster with controls. Testimonial carousels still never autoplay (#601)
- `screen-lint --surface=website` drops `autoplay-video-extra`; `autoplay-video-attributes` and `autoplay-video-motion` now apply to every autoplaying video. The W9 criteria, the website guideline, the Hero video notes and a Features product-demo video note follow; the second-autoplaying-video eval is now a good control

## 0.946.0 — 2026-11-03
### Added
- Anti-slop app-shell criterion C6: presenter control-bar buttons and the popovers they open must show their key in the tooltip, take focus on open and return it to the trigger, close on Esc before Esc can exit presenting, and list every key in the presenter hotkey cheatsheet. The judge must drive the real presenting UI with the keyboard and record each keypress; with no run it marks C6 `FAIL — UNVERIFIED`, never PASS. Three eval cases cover it: an Annotate-style failure, a passing bar, and the same passing code with no recorded run (#600)
### Changed
- Canvas criteria C10 and C24 (and the canvas guide) now point host-painted control-bar actions at app-shell C6 instead of calling them out of scope (#600)
- The App shell guideline declares its environments (product, web) and leaves the environments baseline (#600)

## 0.942.0 — 2026-11-03
### Added
- Marketing → Hero split: an opt-in Rise picture switch for a tall phone screenshot, so the picture no longer makes the hero far taller than its copy. Rise (`aha-header-section-hero-split--rise`) drops the hero's bottom padding and lets the screenshot rise from the hero's bottom edge, cut off there at 560 px tall; a Logos strip goes in its own white band after the hero, never inside it. Inset stays the default, so no existing page moves (#586)
### Changed
- Website guideline W6 (in `guidelines/website.json`, `anti-slop/criteria.json` and `agent/anti-slop/criteria.json`) gets one named exception: Hero split Rise may show a phone screenshot cut off by the hero's bottom edge; nothing else changes in W6 (#586)
- Revert: revert the PR; additive CSS behind one modifier class in `marketing/hero.json`, and the W6 exception sentence

## 0.941.0 — 2026-11-03

### Added
- Join bar: its own Marketing page (`marketing/join-bar.json`, class `aha-join-bar`, Webflow component Join bar), listed in the Marketing sidebar next to Navigation. The markup and CSS are the former Navigation "Join bar" layout moved as is, with no visual change. Place it directly before the Site navbar as a sibling and it scrolls away while the navbar stays stuck to the top (#597)

### Changed
- Navigation: holds only the Site navbar; the Join bar layout moved out to its own page and the two pages link each other in their usage notes (#597)
- Revert: revert the PR; it moves one layout between two marketing JSON files and the generated Marketing CSS, with no token or component API change

## 0.935.0 — 2026-11-03
### Added
- Navigation: new Join bar layout (`aha-join-bar`, Webflow component Join bar), the dark "Are you a participant?" bar with the access-code field and Join button, taken out of the Site navbar. Place it directly before the Site navbar as a sibling and it scrolls away while the navbar stays stuck to the top, with no positioning script (#594)
### Changed
- Navigation Site navbar: the join bar markup, CSS and sticky-offset script are removed (`aha-header__join*` classes are gone, so a page using them must add the Join bar layout above the navbar); the navbar now sticks at `top:0` (#594)
- Navigation Site navbar: the Products menu preview slot is a video, the same clips as the live ahaslides.com menu: Word cloud by default, and the clip of each Interactive slides entry under the pointer or focus. It has no `autoplay`: it plays muted and looped only while the Products menu is open, pauses when it closes, shows only its poster under prefers-reduced-motion or `data-aha-motion="off"`, and is hidden at 991px and below, where its clip never loads (#594)
- W9 (website guideline, anti-slop criterion and the Hero video note): the Products menu preview clip is allowed beside the one autoplaying hero video and does not count as a second autoplaying video (#594)
- Revert: revert the PR; it changes marketing/navigation.json, the generated Marketing CSS and the W9 prose only, with no token or component API change

## 0.934.1 — 2026-11-03

- Split button is part of the Button page: a "Split" section shows the shipped `<aha-split-button>` live (primary with and without an icon, secondary, disabled) and links to its full spec. Split button no longer has its own Components sidebar item; its spec page stays (props, events, code, agent feeds) and lights up Button in the sidebar. No API, token or icon change. (#595)
- Revert: revert this PR; the sidebar item comes back from the `generate.mjs` catalogue.

## 0.932.0 — 2026-11-03
### Added
- `<aha-split-button>`, Button's split variant: a main action joined to a caret that opens a menu of related actions (Present with Present from start / from current slide). Both halves are the shipped `aha-button` (primary or secondary, sm / md / lg, lg default) and the menu is the shipped `aha-dropdown` (same `items`), so every per-state value and the menu behaviour are theirs, not copies. Outer corners keep the size's radius, inner corners are square, and a 1px divider separates the halves (white at 24% on primary, the default border on secondary, the disabled ink when disabled). The caret is its own button (`caret-label`, default "More options", `aria-haspopup="menu"`, `aria-expanded`; opens on click, Enter, Space, ArrowDown). `click` fires for the main half only; choosing a row emits `select`. `disabled` disables both halves, `loading` spins the main half only. Linked from the Button and Dropdown pages. No new token or icon; the Button and Dropdown APIs are unchanged. (#589)
- Split button is listed in the Components sidebar under Button, so its page is reachable from every Components page.
- Revert: revert the PR; a new element, contract and parts, plus one line each in `lib/all.js`, `package.json`, the Components sidebar catalogue in `generate.mjs` and the Button and Dropdown "When to use" lists

## 0.930.0 — 2026-11-03
### Added
- Menu and Dropdown rows take an optional `shortcut` ("Mod+D", "Del"): the action's key drawn as the shared DS shortcut chip at the row's trailing edge on the label line, on gray-35 #EBEBEB (lighter than the Button and Tooltip chip), ⌘D on a Mac and Ctrl D elsewhere, for a context menu. Display only and aria-hidden; the row gets `aria-keyshortcuts`. It works beside a `description`, on disabled and danger rows, and before a locked row's crown; rows without it are unchanged. New docs example "Context menu with shortcuts" (#591)
- `ariaKeyShortcuts()` in `shortcut-key`: the same shortcut as an `aria-keyshortcuts` value (#591)

## 0.928.0 — 2026-11-03
### Changed
- Website item grids follow the kind of item and the heading above them, W11: bordered cards under a centred heading (Cards grid, Steps row, Features icon cards and compact see-all, Testimonials quote cards, Pricing plan grid) still centre a single card and the short last row, now from 992 px only; borderless items (every Numbers layout, the Features icon grid) keep straight columns with the short last row under column 1; under a left aligned heading (Features side header, Numbers split image and actions with icons, Pricing featured plans) no item is centred (#590)
- At tablet (768 to 991 px) every bordered card grid stacks to one column of full-width cards, even for 2 or 4 cards; Templates and the image-led grid keep their 2 columns, borderless grids keep 2 straight columns, except Numbers Divided, which keeps its 3 divided columns (2 for 2 or 4 stats) (#590)
- Numbers centred: the Number style switch defaults to Left aligned (left aligned numbers, no dividers); Divided is the alternative and drops the divider at the start of each row (#590)
- Revert: revert the PR; it changes Marketing section CSS, the Numbers default option and the W11 text only, with no API or token change

## 0.925.0 — 2026-11-03
### Changed
- Destructive confirm: `destructiveConfirm` now gives the confirm button `type: 'default'` (white, 1px #E3E3E3 border, #1A1A1A label, the look of `aha-button` secondary) instead of a solid #1A1A1A danger fill, so a destructive confirm shows one primary, the pink Cancel. The overlays rule `danger-confirm-button`, its anti-slop criterion, the Modal and Popconfirm examples and contracts say the same (#581)
- antd Button disabled colours match `aha-button`: #E3E3E3 fill and border, #B5B5B5 label, set on the Button component only (#581)
- Popconfirm theme pins the small button radius to 4px, so a host's own `borderRadiusSM` no longer applies inside it (#581)
- Documented difference: antd has no hover-shadow token, so an antd primary hovers Darker Pink without `aha-button`'s pink glow; the Popconfirm spec says so (#581)
- Form render contract expects the #1A1A1A label that `form-theme` has set since 0.915.2, so the standards gate passes again (#581)
- Revert: revert the PR; `lib/popconfirm-theme.js` and one block in `lib/antd-base-theme.js` return to the previous values

## 0.920.1 — 2026-11-03
### Changed
- Docs → Leaderboard: the previews sit in a fixed 16:9 slide frame, and the phone example is gone from the page (the phone size and its code sample are unchanged). The Show winner banner fills the same frame however many rows the leaderboard has; it no longer grows with the list (#585)
- Canvas Library → Leaderboard: the light, dark and orange deck demos are 16:9 slide frames with an outline instead of a fixed 300px strip, so the list scrolls inside the frame and Show winner covers the same size at 5 or 14 rows. On a narrow screen the frame scrolls rather than cutting off the winner banner (#585)

## 0.917.2 — 2026-11-03
### Fixed
- Input docs page shows the built-in `label`: a new Label row with a default, large and disabled field, so the label colour and size can be checked on the page (#592)
- Revert: revert the PR; one demo row in `parts/input.preview.html`

## 0.917.0 — 2026-11-03
### Added
- Colour rule 6.9 (web): on a page built from full-width sections, at rest Vivid Pink fills only each section's primary button; the site header counts as one section (Sign up primary, Log in secondary). Icons and icon tiles, ticks, card borders and accent lines, plan outlines, banners and callouts, stat numbers, rating stars and table group headings stay the default ink, and pink shows on hover, focus or selection. Rule 6.8 now points the website to 6.9; website guideline W4 and its anti-slop criterion carry the same rule (#563)
### Changed
- Website Marketing sections follow rule 6.9: Cards, Comparison, Features, Hero, Numbers and Pricing icons and icon tiles (ink glyph on light grey), ticks, featured borders and plan column outlines, banners, callouts, numbers and rating stars are ink at rest. Pink surfaces (Vivid Pink and pale pink sections, the Footer banner card), tags, inline links, the pink screenshot frame, selected tabs, the current carousel dot, the focus ring and the Pricing slider fill are unchanged (#563)
- Testimonials stars (the `aha-rate` host included) and the Navigation menu preview tile are ink at rest (rule 6.9); Logos, FAQ, Footer and Footer banner already had no at-rest pink beyond their hover colour, pink surfaces and the one primary button, so they are unchanged. (#563)
- Pricing "Simple cards" with features: each non-recommended plan's second action "Chat to sales" is a Button link variant, so every card has one secondary Button. (#563)
- Pricing layouts: only the recommended plan's call to action is the primary Button; every other plan's is the secondary Button (#563)
- Step-number badges (Cards and Features steps) are an ink digit on a pale pink circle instead of a solid ink circle; the Features swipeable card scrollers drop the "1 to 3 of 5" counter beside the arrows; Pricing cards drop the grey footer band, so the buttons sit on the white card (#563)
- Revert: revert the PR; it changes colours and button variants in the Marketing section markup and CSS only, with no API or token change

## 0.916.3 — 2026-11-03
### Fixed
- Every Marketing item grid that had a fixed column count now balances by item count, W11: Numbers centred stats (4 stay a row, 1/2/3/5+ balance), the Numbers split image and actions with icons stats centre an odd last stat, Testimonials quote cards (from 768 px) and the Pricing plan grid balance 1, 2, 4 and 5+ cards, and a lone last item is centred on tablet (#587)

## 0.916.2 — 2026-11-03
### Fixed
- Avatar: an image that fails to load (deleted file, CDN error) showed the browser's broken-image icon. `aha-avatar` now shows the no-src content (the `icon` if set, else the initials of `name`) when the image errors, and keeps it until `src` changes. The contract and the JSDoc say so (#584)

## 0.916.1 — 2026-11-03
### Fixed
- Marketing → Features, Cards: the Features icon cards list was a fixed four-column grid, so three cards sat left of the centred heading with an empty fourth column, although W11 says the grid balances by item count. It now follows the item count at 992px and wider (1 card one centred column, 2 and 3 cards 2 and 3 columns, 4 stay one row of 4, 5 or more 3 columns with a short last row centred) and centres a lone last card at 768 to 991px. The compact see-all list balances the same way from 768px, and the icon cards with a side header centre an odd last card (#583)
- Marketing → Cards: the Steps row (`aha-marketing-cards__grid--row`) was always 3 columns, so four steps rendered 3 plus a lone left card. From 768px four steps are 2 by 2 and five or more are 3 columns with a short last row centred; 1 to 3 steps are unchanged (#583)
- Guidelines → Website composition: W10 and W11 and their criteria name the grids that balance, so the rule matches what the CSS does (#583)

## 0.915.2 — 2026-11-03
### Changed
- The built-in text-field label (`<aha-input label>`) and the Form label are now textDefault #1A1A1A (`--aha-text-default`), matching each other; they were textSecondary #4A4A4A. Weight 400, sizes and the disabled colour are unchanged. (#582)
- Revert: revert the PR; one colour value in `lib/aha-input.js` and `lib/form-theme.js`, plus the contract and preview text

## 0.915.1 — 2026-11-03
### Fixed
- `<aha-dropdown>` locked rows: an open Paywall is re-fitted whenever the menu is repositioned, so resizing from a wide to a narrow viewport moves it inside the screen (switching to above or below the row) instead of clipping its actions. (#580)
- Revert: revert the PR; one added call at the end of `_place()` in `lib/aha-dropdown.js`

## 0.915.0 — 2026-11-03
### Added
- `<aha-dropdown>` locked rows: a leaf item with `locked: true` (plus optional `plan: 'pro' | 'essential'`, `featureKey`, `upgradeBody`) keeps its normal look, shows the shared `<aha-paywall>` crown at its trailing edge, and a click, Enter or Space opens that row's Paywall popover beside the row (above or below it via `fitPaywall` when the side lacks room) instead of emitting `select`. Tab moves into Upgrade / See all plans, Escape closes the popover and then the menu, and choosing Upgrade or See all plans closes the menu. The Paywall's composed `paywall-shown`, `paywall-upgrade` and `paywall-plans` events bubble out of the dropdown. No new icon or token; rows without `locked` are unchanged. (#579)
- Revert: revert the PR; additive code in `lib/aha-dropdown.js` behind the `locked` item field, plus docs

## 0.914.0 — 2026-11-03
### Added
- `<aha-counted-input>` and `<aha-audience-field>`: a `focus(options)` method and an `autofocus` attribute. `el.focus()` focuses the inner field (the audience field forwards to its slotted control), so a consumer no longer reaches into `shadowRoot`; `autofocus` focuses it once on connect, with the existing focus ring. `aha-counted-input` also delegates focus like `aha-input`, so a click on its box lands in the field. (#578)
- Revert: revert the PR; additive method, attribute and `delegatesFocus` in the two lib files, no existing attribute changes

## 0.913.1 — 2026-11-03
### Fixed
- **aha-popover**, **aha-dropdown** `open="false"` now counts as closed, at parse and when the attribute is set later; React 18 writes `open={false}` as that string and it used to open the panel. The `open` attribute is removed when it reads "false". The contracts and agent.json say which to use: React 19 `open={isOpen}`, React 18 `open={isOpen ? '' : undefined}` (#577)
- Revert: revert the PR; one guard in `connectedCallback` and `attributeChangedCallback` of each component

## 0.913.0 — 2026-11-03
### Added
- `<aha-card interactive disabled>`: an inert card. It gets `aria-disabled="true"` and `tabindex="-1"` (out of the tab order), fires no click from the mouse, Enter, Space, `click()` or a dispatched click, loses the hover lift, and takes the DS disabled look (`bg-container-disabled`, `border-disabled`, `text-disabled`, as `aha-card-select`); no new token. Removing `disabled` restores everything; a card without `interactive` ignores it. Also a `disabled` property. (#575)
- Revert: revert the PR; additive CSS rules and handlers in `lib/aha-card.js`, no existing behaviour changes

## 0.912.0 — 2026-11-03
### Fixed
- **aha-popover** setting `open` to an empty string opens the popover, so `<aha-popover open>` in React 19 (which assigns `''` to the property) no longer closes it; `open = 'false'` closes it (#576)
- Revert: revert the PR; one line in `lib/aha-popover.js`

## 0.911.0 — 2026-11-03
### Added
- **aha-dropdown** `open` attribute and property (set it to open or close the panel from code) and composed `open` / `close` events on every user open and close; choosing an item fires `close` then `select`; setting `open` fires neither (#572)
### Fixed
- **aha-dropdown** the open panel renders in the browser top layer at a position measured from the trigger, so a card or scroll area with overflow hidden no longer clips it; it follows scroll and resize, opens above when there is no room below and stays 8px inside the viewport (#572)

## 0.910.0 — 2026-11-03
### Added
- `aha-select` server search: `filter="off"` (with `show-search`) emits `search` with {query} on every keystroke but keeps every option the host sets, opens with no options yet, and keeps the picked option's label on the trigger after a new search replaces the options; `loading` puts a small `aha-spin` in place of the caret, marks the list `aria-busy` and shows `loading-text` (default "Loading…") while no option is listed (#574)
- `aha-select mode="tags"`: free-entry values as closable `aha-tag` chips before an inline field in the select's own chrome; `values` (array property or JSON attribute), `separators` (default `,;`; a pasted list also splits on new lines and tabs), Enter or leaving the field adds the text, Backspace in an empty field removes the last tag, exact duplicates are skipped, and `change` carries {values} (#574)
- `aha-select` option fields `prefix` (leading text such as a flag emoji, hidden from assistive tech), `suffix` (trailing text in tertiary ink such as a dial code, matched by type-to-filter) and `selectedLabel` (what the closed trigger shows for that option, like antd optionLabelProp) (#574)
- `aha-select width="content"`: the control is as wide as its longest option or placeholder, so it does not jump as the value changes (#574)
### Changed
- `aha-select`'s open list now sits in the browser top layer (Popover API, `popover="manual"`) and is placed with `position:fixed` from the control, so an `overflow:hidden` card such as `aha-card`, a transform or a z-index ancestor no longer cuts it off; it opens above when there is more room there, stays 8px inside the viewport and follows scroll and resize, with a fixed-position fallback where the Popover API is missing. Same look and keyboard; `mode="tags"` has no list and is unchanged (#574)
- Revert: revert the PR; every attribute and option field is new and opt-in, and a select without them renders as before; the top-layer list is the one default change and goes with the revert

## 0.909.0 — 2026-11-03
### Added
- `aha-color-picker` takes an opt-in `custom` attribute: a custom-colour row under the presets with an `<aha-input>` hex field (`#rgb` or `#rrggbb`, with or without the `#`, committed on Enter or blur and normalised to upper-case `#RRGGBB`; anything else shows an error line and fires nothing), a palette button that opens the browser's own colour picker, and a Pick from screen button for the EyeDropper API, each shown only where the browser supports it. Custom entry fires the same `change` event as a swatch; `detail` is now `{value, source}` with `source` one of `swatch`, `hex`, `native`, `eyedropper`. `normaliseHex` is exported. Without `custom` the picker renders and behaves as before (#571)
- Revert: revert the PR; the attribute is new and opt-in, and `detail.source` is an added field

## 0.908.0 — 2026-11-03
### Added
- `aha-audience-contact` dial codes take `country` (ISO 3166 alpha-2), plus optional `dial` and `name`: the closed Select reads flag and code ("🇻🇳 +84"), the open list flag, country name and code ("🇻🇳 Vietnam (+84)"); the name comes from `name`, else `Intl.DisplayNames` in the new `locale` attribute (else the nearest `lang`, else English). `label` defaults to the flag and code, and the Select widens from 88px to 120px so the flag and a four-digit code fit. (#573)
- `aha-audience-contact` `strings` (JSON attribute or object property, as on `aha-chart`) overrides every built-in text: `groupLabel`, `optionalLabel`, `requiredMessage`, `emailMessage`, `phoneMessage`, `dialCodeLabel`, `nameLabel`, `emailLabel`, `phoneLabel`; English defaults unchanged, and the dedicated attributes still win. Exported as `contactStrings` with `countryName()`. (#573)
- `aha-audience-contact` `testid="<prefix>"` stamps `data-testid` on each field (`<prefix>-<id>`), its text box (`-<id>-input`, or `-<id>-number` behind a dial code), the dial code Select (`-<id>-country`) and the error (`-<id>-error`); new parts `phone`, `dial-code`, `input`, `error`. (#573)

## 0.907.0 — 2026-11-03
### Added
- `<aha-audience-date>` has a read-only `state` property, also on every `change` detail (`{ value, valid, state }`): `empty` (nothing typed, so a cleared answer), `partial` (a field blank or a year under 4 digits), `invalid` (all three typed but not a real date, such as 31/02) or `valid`. A host no longer reads the inner fields to tell a cleared date from a part-filled one (#569)
- `<aha-audience-date status="error">` shows `error-message` at once in the element's own respondent error, for a host that blocks the page on its own check (a required answer, a part-filled date on Next). The host passes its message there instead of rendering a second error under the date, which showed the same message twice (#569)
- Revert: revert the PR; `state` and `status` are new and opt-in, `value`, `valid` and the existing `change` keys are unchanged

## 0.906.0 — 2026-11-03
### Added
- `<aha-chart type="nps">` takes two more data shapes beside the 11 per-score counts: `{ ratings: [...] }`, each response's 0 to 10 rating (a number or `{ score }`; anything else is skipped), drawn as the same 11 columns; and `{ promoters, passives, detractors }`, bracket totals only, drawn as one bar split by bracket share with the key row and the score, and no per-score columns. Any object shape may add `score` to show the host's own NPS instead of the computed one. The 11-count input renders exactly as before (#570)
- Revert: revert the PR; the shapes are new and opt-in

## 0.905.0 — 2026-11-03
### Added
- `<aha-input prefix-shrink>`: a long text `prefix` (a URL before a slug) truncates with an ellipsis instead of pushing the field, and the field keeps at least 96px to type in. `prefix-shrink="start"` cuts the start of the prefix, so its end (`…/survey/s/`) stays next to the field. Opt-in: without it the prefix keeps its full width as before (#567)
- Revert: revert the PR; CSS and the prefix markup in `lib/aha-input.js`, no consumer uses the attribute yet

## 0.904.0 — 2026-11-02
### Added
- Seven icons for survey blocks and rating states, each with meaning words for `npm run icon-search`: `system-door` (welcome or start screen, an entrance; `system-sign-out` stays the leave or log out arrow), `system-chalkboard` (classroom and teaching), `system-address-book` (a contact list; `system-identification-card` stays one person's details), and the filled states `system-check-circle-filled`, `system-smiley-filled`, `system-heart-straight-filled` and `system-thumbs-up-filled`, so every rating icon (star, heart, thumbs up, smiley) now has a selected glyph beside its outline. The registry now holds 369 names (#568)
- Revert: revert the PR; additive glyphs only, no existing icon changes

## 0.903.0 — 2026-11-02
### Fixed
- `aha-rate size="lg"` wraps its stars onto further centred rows when the host is narrower than the row (8 to 10 stars at 360px) instead of overflowing; widths where they fit render as before. (#566)

## 0.897.1 — 2026-11-02
### Fixed
- `<aha-input>` built-in label (`label` attribute) is regular 400 in secondary ink (#4A4A4A), matching the Form label; it was semibold 600 in default ink. Size 14/21 and the 4px gap are unchanged. `<aha-counted-input>` and other fields that wrap `<aha-input>` follow. Group headers and SectionHeader stay semibold (#514)
- `<aha-input size="large">` label is 16/24, matching the large field text (#514)
- Revert: revert the PR; one CSS rule in `lib/aha-input.js`

## 0.897.0 — 2026-11-02
### Added
- `aha-submitted-card` takes an opt-in `size`: `sm` (24px glyph, 14px / 22px heading, 12px / 18px subtitle) and `lg` (20px / 28px heading, 16px / 24px subtitle) from the DS type scale; `md` and no `size` render exactly as before (#560)
- Revert: revert the PR; the attribute is new and opt-in

## 0.896.0 — 2026-11-02
### Added
- `aha-audience-contact`: a contact-details answer for the audience phone. Each entry of the `fields` JSON list (`id`, `kind` name, email, phone or text, `label`, `required`, `placeholder`) is an `aha-audience-field` around an `aha-counted-input`, with the phone keyboard, autofill hint and text direction of its kind (email and phone stay left to right in a right-to-left page); an optional `dial-codes` list puts an `aha-select` before the phone field; a missing required field, a bad email or a bad phone shows its message in `aha-field-error variant="respondent"` after leaving the field or on `showErrors()`, linked to its input, with the warning glyph; required inputs carry `aria-required` and only `required: true` counts; a repeated field id is skipped with a console warning; the 88px dial code stays first in right-to-left, and the phone autofill is `tel` (`tel-national` with a dial picker). `group-label`, `optional-label` (default "(optional)"), `required-message` / `email-message` / `phone-message`, `disabled`, `lock-key`, `ink` / `accent`, and a `change` event with `{value, valid}` (#551)
- `aha-counted-input` takes `type="tel"` and passes `autocomplete` to its inner field; without them it renders as before (#551)
- Revert: revert the PR; the element and the two attributes are new and opt-in

## 0.895.0 — 2026-11-02
### Added
- `aha-audience-date`: a date answer for the audience phone. Day, month and year `aha-counted-input` fields in the order `format` sets (DMY, MDY, YMD) with a `separator`, a numeric keypad, digits only and auto-advance; the value is ISO `YYYY-MM-DD`, or empty until the date is real; after leaving the group with a part-filled or impossible date, `error-message` shows in `aha-field-error variant="respondent"`. `birthday` opts into birthday autofill (autocomplete is off otherwise), `group-label`, `day-label` / `month-label` / `year-label`, placeholders, `disabled`, `lock-key`, and a `change` event with `{value, valid}`; each input points at the error through `aria-describedby`, the whole box is the tap target and the pink focus ring shows over the error border (#544)
- Revert: revert the PR; the element and the attributes are new and opt-in

## 0.894.0 — 2026-11-02
### Added
- `aha-matrix`: a matrix question for the audience phone (rows × columns, one or several picks per row). Each statement is a labelled group of `aha-answer-option` rows, stacked on a 360px phone and side by side when there is room; `rows`, `columns`, `selection-mode`, `value` (`{rowId: columnId[]}`), `group-label`, `disabled`, `lock-key`, and a `change` event with `{value, row, column}` (#534)
- `aha-matrix` options use the roving Tab stop (one per row, Tab moves row to row, arrows move within a row). `aha-answer-option[roving]` now mirrors ArrowLeft and ArrowRight in right-to-left (#534)
- Revert: revert the PR; the element is new and opt-in

## 0.893.0 — 2026-11-02
### Added
- `aha-number-scale`: a row of tappable whole numbers for the audience phone, 0–10 by default for a Net Promoter Score (`min`, `max` for any short numeric rating). 48px numbers at least 44px wide, six per row whenever one row would squeeze a number under 44px (an 11-point scale under 524px), the pick filled with the deck accent, `low-label` / `high-label` under the scale, a radio group with arrow keys, Home and End (mirrored in right-to-left), `group-label`, `disabled`, `lock-key`, and a `change` event with `{value}` (#541)
### Fixed
- `aha-list` `selectable`: a picker row's description reads in secondary text, so it passes 4.5:1 on the selected tint and the hover fill (the tertiary grey measured 3.18:1) (#541)
- Revert: revert the PR; the element is new and opt-in, and the list fix is one CSS line

## 0.892.0 — 2026-11-02

### Added

- `aha-input` `type` accepts `url` and `tel` in the contract (the element already set them on the inner field), so typed consumers can pass them (#565)
- `aha-popover` `aria-label`: names the dialog panel, wins over `title`, and is forwarded inside the shadow root (#565)

### Fixed

- `aha-popover` whose body is only an `<aha-menu>` or a `role="menu"` element no longer wraps the menu in an unnamed `role="dialog"`: the panel takes no role and the trigger wrapper reads `aria-haspopup="menu"`. A dialog popover with neither `title` nor `aria-label` logs one console warning the first time it opens (#565)
- `aha-csat` names its feedback popover with `feedback-prompt`, else the `feedback-label` text (Feedback) (#565)

## 0.890.1 — 2026-11-02

### Fixed

- `<aha-leaderboard>` Show winner: the list's scrollbar is hidden while the winner banner covers it, so its track no longer shows as light corners outside the banner's rounded corners on a dark deck (#562)

## 0.884.0 — 2026-11-02
### Added
- `<aha-rate size="lg">` draws 32px stars inside a 44px hit area each (6px padding, gap 4), for touch surfaces; the focus ring and keyboard behaviour are unchanged and the default size is unchanged. With `character="number"` the cells become 44×44 (radius 12, number 16/600) and wrap onto a new row instead of shrinking. A custom `icon` character is drawn at 32px. No new colour values. (#555)
- Revert: revert the PR; `size="lg"` falls back to the default 24px star, nothing else uses it

## 0.883.1 — 2026-11-02
### Fixed
- `<aha-progress>` and `<aha-progressbar>`: `ink` and `accent` now apply only with `palette="deck"`, as the contract says. Before, `<aha-progress accent="#000">` recoloured the product fill and ring. `palette` is now observed, so adding or removing it re-reads the attributes and removing it clears the inline deck variables (#548)
- The deck-palette test uses a non-pink accent so it can tell the deck fill from the product fill, and covers own ink and accent, the ring, steps and attribute changes after connect
- `tests/segmented-testid.test.mjs`, `tests/dropdown-loading.test.mjs` and `tests/stat-tile-icon.test.mjs` wait for the component module before reading the shadow root, so they no longer fail on a race
- `<aha-list selectable>`: the row description uses `--aha-text-secondary` (#4A4A4A), not `--aha-text-tertiary` (#8A8A8A, 3.18 to 3.45:1), so picker rows meet the 4.5:1 interactive-state contrast gate, as `aha-select` option descriptions already do; lists without `selectable` are unchanged
- Revert: revert the PR; the default render is unchanged and only a stray `ink` / `accent` without `palette` changes (it now does nothing)

## 0.857.2 — 2026-11-02

### Fixed
- `aha-tooltip`: a hidden tooltip no longer adds to the page's layout overflow. Its 9px hover bridge took a box while the bubble was hidden, so a tooltip at the right edge of the page gave the whole page a horizontal scrollbar; the bridge now exists only while the bubble is shown, and hover onto the bubble still works. (#564)

## 0.857.0 — 2026-11-02
### Added
- `aha-icon` sizes 40, 48 and 64 with 3, 3.5 and 4px strokes (backed by the 40, 48 and 64 size tokens), for empty states and illustrations; static icon files are generated for the new sizes (#554)
- `aha-button` forwards `aria-disabled` and `aria-labelledby` to its inner button and keeps both in sync when they change (#554)
- `aha-button` gains a trailing icon: `<aha-icon slot="icon-end">` draws after the label, for buttons such as "Next →"; hidden on icon-only (#554)
- `aha-input` gains `borderless` (no border or fill at rest or on hover, the DS border and focus ring on keyboard focus, error status keeps its border) for inline editing, and `monospace` (field text in `--aha-font-mono`) (#554)
- `aha-collapse` `slot="extra"` now takes a button: a click inside it no longer toggles the panel (#554)
- `<aha-stat-tile icon="…">`: an optional DS icon name shown before the label in the muted icon colour at 16px. Without it the tile renders exactly as before. (#554)
- `<aha-dropdown loading>`: shows the DS spinner in place of the caret and blocks opening, as Button's `loading` does; the trigger carries `aria-busy`. (#554)
- `<aha-dropdown>` items take an optional `testid`, rendered as `data-testid` on the row. (#554)
- `aha-chart` grouped columns: `type="column"` with `{series, rows:[{label, values}]}` (or the line shape `{labels, series:[{label, values}]}`) draws one column per series side by side inside each row, with a series legend, value labels and a data table; up to 4 series (#554)
- `aha-chart` attributes `x-title` and `y-title` on bar, column and line: one line of secondary text above (y) and under (x) the plot (#554)
### Changed
- `aha-chart` pie and donut fit a small host: a pie no longer keeps the 140px floor or overflows a host narrower than 320px, a host with a set height shortens it and swaps the callouts for the legend below 224px tall, and the legend wraps, is capped at half the width and scrolls inside the host. Only the first 4 slices have distinct fills (slices 5 and 6 repeat 2 and 3), now stated in the Chart contract (#554)
### Fixed
- `aha-button` is disabled by a disabled ancestor `<fieldset>`, like a native button (#554)
- `aha-popover` no longer announces a default "More information" name: its panel is named only by `title`, so a popover without one adds no extra dialog name for screen readers (#554)
- Revert: revert the PR; every addition is opt-in (new sizes, attributes, slots and data shape) and the pie, donut and fieldset changes only affect hosts that were already overflowing or sat in a disabled fieldset

## 0.856.1 — 2026-11-02

### Fixed

- CHANGELOG: the 0.840.0 Show winner entry links its PR (#559) instead of a placeholder, so the standards gate passes on master (#561)

## 0.855.0 — 2026-11-02
### Added
- `aha-button` `pressed`: a toggle button that is on (Bold in a toolbar, a selected filter) keeps its variant's press look, the same fill, edge and label as `:active`, and the inner button gets `aria-pressed="true"`. `pressed="false"` is the toggle when off: `aria-pressed="false"` and the rest look. An `aria-pressed` set on the host wins, and a disabled button draws no pressed look. No new colour: each variant reuses its existing press values (#547)
- Button contract: a "Contextual theming" row names the existing hook for a button on a themed survey or deck: the `--aha-button-*` tokens (and `--aha-deck-ink` for tertiary-deck) set on any ancestor, all filled from a theme by `applyCanvasDeck` in `lib/canvas-deck.js` (#547)
- Revert: revert the PR; `pressed` is opt-in and off by default, so existing buttons are unchanged

## 0.840.0 — 2026-11-02

### Changed

- `<aha-leaderboard>` Show winner: the avatar now sits before the name on one line (the same order as the list rows, 16px apart, the avatar as tall as the name), and the name is bigger than the score: name 64px semibold with a 64px avatar, score 48px (below 340px: 32px name and avatar, 24px score). The pop order is avatar, name, score. The list rows are unchanged. (#559)

## 0.837.0 — 2026-11-02
### Changed
- Canvas Library Leaderboard: each deck (light, dark and a new orange-accent deck with a tied first place) has a "Demo: show winner" button that replays the `showWinner()` reveal, so the banner, centre glow in `--aha-deck-accent`, count-up and confetti can be seen on the page; new Show winner rule row and `showWinner()` in the snippet. Docs and demo only, the component is unchanged (#556)
- Revert: revert the PR; docs data only

## 0.835.0 — 2026-11-02
### Added
- `aha-button` copies `aria-current` to its inner button and keeps it in step, so a pagination dot or step marked `aria-current="page"` is announced as current; `aria-keyshortcuts`, `aria-roledescription`, `aria-description` and `aria-busy` are forwarded the same way (#531)
### Fixed
- `aha-button`, `aha-switch` and `aha-select` delegate focus from the host, so `host.focus()` moves keyboard focus to the inner control (it did nothing before). `aha-input` already did; `aha-checkbox` is focusable on the host itself (#531)
- `aha-button` updates its inner button in place when `variant`, `size`, `block`, `icon-only`, `loading`, `disabled` or `aria-label` change, so a focused button keeps keyboard focus; it was redrawn and focus dropped. A colour change on a variant swap now runs the button's existing 0.2s transition instead of snapping. Only a link that turns into a button (or back) is redrawn, and it takes focus with it (#531)
- Revert: revert the PR; no API is removed

## 0.813.0 — 2026-11-02
### Added
- `<aha-image-resize-frame>`: the editor's on-canvas image frame. Wraps your `<img>`; click to select (2px Vivid Pink outline, four corner handles), drag a corner or use the Arrow keys on a handle to resize by width percent (floor max(15%, 120px), never past the natural width), and a hover mask with Preview (secondary) and Delete (danger) buttons, both size md (`actions` slot replaces them); handles draw 12px with an invisible 24px hit zone (44px under a coarse pointer). Emits `preview`, `delete`, `select-change`, `width-input` and `width-change`; the host owns the lightbox and the data. Opt-in, existing tokens only (#549)

## 0.811.0 — 2026-11-02
### Added
- `<aha-palette-swatch>` (`@ahaslides-product/design/aha-palette-swatch`): a theme's colour palette as five rounded chips of rising heights, the presenter's theme-thumbnail palette. `colors` takes the theme's pipe-separated colours (first five; a shorter palette leaves later chips outlined), `label` gives it an accessible name, otherwise it is decorative. It fills its host's width at 152:33 (#519)
- Revert: revert the PR; a new element only, nothing else imports it

## 0.803.0 — 2026-11-02
### Added
- Chart: `type="nps"` draws the 0 to 10 answers of an NPS question as eleven columns under three brackets (Detractors 0 to 6, Passives 7 to 8, Promoters 9 to 10), each bracket with its count and share, plus the signed score (`NPS +26`, the displayed % promoters minus the displayed % detractors). With 0 responses it shows "No responses yet" and no stubs; under 480px the column counts go compact (18K). `data` is the 11 counts as an array or `{counts}`; `colors` takes the three bracket colours in the order detractor, passive, promoter, so a survey keeps its own hues (matched by position: a missing or invalid entry takes that bracket's default); without `colors` the brackets use the existing brand series and neutral (no new hue). `options.showScore` (default true) hides the score; on a narrow host the bracket names move to a key row under the chart. The text summary and data table list every rating and bracket, and the new copy keys (`typeNames.nps`, `npsDetractors`, `npsPassives`, `npsPromoters`, `npsScore`, `npsRating`, `npsSummary`) override through `strings`, in `en` and `vi`. Other chart types render exactly as before (#553)
- Revert: revert the PR; only charts that set `type="nps"` change, and before it they fell back to a bar chart

## 0.802.0 — 2026-11-02
### Added
- `<aha-answer-list>` opt-in wiring for the 0.627.0 row additions (#538), each off by default so existing lists render unchanged: `roving` (one Tab stop, Arrow keys, Home and End), `option-labels="alphabet|number"` (a letter chip per row, A … Z, AA; `answerOptionLabel` exported), an `options[]` entry with `other: true` (and `otherValue`) for the inline Other row, with `other-placeholder`, `other-input-label` and `other-maxlength`, and an `other-input` event carrying `detail.id` and `detail.value` (#542)
- Revert: revert the PR; every addition is opt-in

## 0.800.1 — 2026-11-02
### Fixed
- `<aha-menu>` a row that is both `danger` and `disabled` now takes the disabled colour (text-disabled #B5B5B5) like every other disabled row; before, the danger ink won and the row looked enabled. (#552)
- Revert: revert the PR; only the danger+disabled row colour changes

## 0.800.0 — 2026-11-02
### Added
- `aha-dropdown` takes a `slot="trigger"` control that replaces the default button, so an icon-only `aha-button` makes a kebab (three-dot) menu. It gets `aria-haspopup` and `aria-expanded`, opens on click, Enter, Space and ArrowDown, and takes focus back on close. Without the slot the dropdown renders as before (#523)
- Revert: revert the PR; nothing else uses the slot

## 0.774.0 — 2026-11-02

### Added
- `<aha-image-preview>` (`@ahaslides-product/design/aha-image-preview`): a full-screen image lightbox the host opens with `open` (or `show()`), with an opt-in `toolbar` to zoom (1x to 5x), rotate and flip. Escape, the mask and the close button emit a cancelable `close` (`detail.source`), then `closed`. Same overlay as the `<aha-image>` preview; modal, with a Tab trap, scroll lock and focus back to the opener. Translatable accessible names via `close-label`, `zoom-in-label` and the rest. (#540)
- Revert: revert the PR; a new element only, nothing else imports it.

## 0.780.0 — 2026-11-02
### Added
- `aha-counted-textarea` passes `inputmode` and `dir` to its inner field, as `aha-counted-input` does: `dir="auto"` reads a right-to-left answer right to left. `aha-audience-field` documents it for the textarea. Fields without the new attributes render unchanged (#550)
- Revert: revert the PR; nothing else depends on the new attributes

## 0.765.0 — 2026-11-02
### Added
- `<aha-segmented>` options take an optional `testid`, rendered as `data-testid` on that option's button, the same name `<aha-dropdown>` items use (#535). String options and options without `testid` render unchanged; icons (`icon`) and `ariaLabel` already worked.
- Revert: revert the PR; `testid` is ignored by older releases

## 0.761.0 — 2026-11-02
### Added
- Tooltip: `trigger="hover-tap"` shows the bubble on mouse hover, keyboard focus and a touch tap. A tap toggles it, a tap elsewhere or Esc closes it; pointer type and `:focus-visible` decide, so a mouse click adds nothing and the focus a tap leaves behind never shows it (#536)
- Tooltip: `open-change` event (bubbles, composed) with detail `{ open: boolean }` on every show and hide, from any trigger or the `open` attribute, never twice in a row for one state, so analytics can fire on the first reveal (#536)
- Tooltip: `help-label` names the built-in `?` help button for screen readers; it stays "More info" when unset (#536)
- Revert: revert the PR; all three are opt-in, and a tooltip without them renders and behaves as before

## 0.730.0 — 2026-11-02
### Added
- `<aha-select>` opt-in `allow-clear`: a clear button beside the caret while a value is set; a click, or Delete / Backspace on the closed trigger, empties the value and emits `change` and a new `clear` event with `{value:''}`; `clear-label` names the button (#537)
- `<aha-select>` opt-in `show-search`: type to filter the options (ARIA 1.2 combobox with list autocomplete, Arrow / Enter / Escape / Tab), a `search` event with `{query}` and an `empty-text` no-match row (#537)
- `<aha-select>` option objects take `description` (a second, smaller line under the label) and `title` (the row's native tooltip); `popup-width="match | content | <length>"` sets the popup width (#537)
- Revert: revert the PR; every addition is opt-in, so an existing `<aha-select>` renders unchanged

## 0.726.0 — 2026-11-02
### Added
- Chart: `strings` is now also a JSON attribute (`<aha-chart strings='{"emptyNote":"No answers yet"}'>`), so a static page or a framework binding can override any built-in text without a script. Every key of `chartStrings.en` is overridable, per key: type names, the empty-state note and summary, pager labels, legends, axis and tooltip text, summaries and live-region text, and the word-cloud and mind-map controls; the chart docs and contract list every key. Keys left out fall back to the locale's built-in copy (`en`, `vi`), then English; the `strings` property still wins over the attribute until the attribute changes. A chart without `strings` renders exactly as before (#545)
- Revert: revert the PR; only charts that set the `strings` attribute change, and none shipped before it existed

## 0.725.0 — 2026-11-02
### Added
- `<aha-menu>` rows take an optional `testid` (rendered as `data-testid`, as in `<aha-dropdown>`), an `attrs` map that passes `data-*` and `aria-label` through to the row, and a `slot` name that projects rich light-DOM content (text with an `<aha-tag>`, say) in place of the label. Rows without them render unchanged. (#526)
### Fixed
- `<aha-menu>` disabled rows now carry `aria-disabled="true"` beside the native `disabled`; the render is unchanged. (#526)
- Revert: revert the PR; the new item fields are opt-in

## 0.702.0 — 2026-11-02
### Added
- Chart: `colors` now applies with either palette. On the default `palette="brand"` it replaces the `--aha-viz-series-*` series (and their tints) with the host's own colours, in series order, and keeps the brand ink, so an app screen can pass its own palette (a survey's answer colours, Yes / No). The host picks the hues; a chart without `colors` renders exactly as before, and `palette="deck"` is unchanged (#532)
- Revert: revert the PR; only charts that set `colors` without `palette="deck"` change, and no shipped consumer does

## 0.701.0 — 2026-11-02
### Added
- Paywall: `placement="left"` and `placement="right"` hang the popover 8px beside the anchor, vertically centred on it, with the arrow on the facing edge; top and bottom are unchanged, and `align` and `fitPaywall` still work only with top and bottom (#546)
- Paywall: `width` sets the popover width as a CSS length (a bare number is px), never past 82vw; the default stays 300px (#546)
- Paywall: `slot="body"` takes the benefit sentence as rich content (a link, emphasis) in place of the plain-text `body`; the title, the fixed unlock line and both CTAs stay baked in, a link slotted directly (`<a slot="body">`) takes the white body text, underlined, and a body-slot child alone keeps the crown mark as the anchor (#546)
### Fixed
- Paywall: an open popover moves to its new spot when `placement`, `align` or `width` changes; before, it stayed where it was until the next scroll or resize (#546)
- Paywall: an open popover also re-places itself when its own size changes (fonts loading, a body slot filled or edited), so a top or side popover no longer drifts off the anchor (#546)
- Revert: revert the PR; all three are opt-in, and a paywall without them renders and behaves as before

## 0.681.0 — 2026-11-02
### Added
- `aha-list` picker mode: the opt-in `selectable` attribute makes the `items` rows a single-choice listbox (rows `role="option"` with `aria-selected`; click, Enter or Space selects; ArrowUp, ArrowDown, Home and End move focus; one tab stop with a `:focus-visible` ring; picker rows render no `actions` buttons, since a listbox option holds no controls). `value` names the selected row's `key` (a row without `key` answers to its index), a row's `selected: true` is the initial pick, and the list emits a composed `select` with `{ key, index }`. The selected row takes the Menu's `bg-accent` tint. Without `selectable` the list is unchanged (#529)
- Revert: revert the PR; the attribute is opt-in and the default list renders as before

## 0.680.0 — 2026-11-02
### Added
- `aha-counted-input` takes `type="email"`, `"url"` and `"password"` (masked), and passes `inputmode` and `dir` to its inner field: `inputmode="decimal"` gives a number keypad on a text field and keeps partial input such as `1e`, and `dir="auto"` reads a right-to-left answer right to left. `aha-audience-field` documents the new field options. Fields without the new values render unchanged (#539)
- Revert: revert the PR; nothing else depends on the new values

## 0.670.0 — 2026-11-02
### Added
- `aha-input` passes `inputmode` and `dir` to its inner field, so `inputmode="decimal"` gives a number keypad on a text field and `dir="auto"` reads a right-to-left entry right to left, and gains a `select()` method that selects the field's text. Fields without the new attributes render unchanged (#520)
- Revert: revert the PR; nothing else depends on the new attributes

## 0.660.0 — 2026-11-02
### Added
- Logo library: the Claude mark (Brands, Integrations) in `logo/claude.svg` (greyscale on white), `logo/claude-white.svg` (white on Vivid Pink) and `logo/original/claude.svg` (as published), for AhaSlides × Claude co-brand lockups (#543)
- Revert: revert the PR; three asset files and one manifest entry pair

## 0.627.0 — 2026-11-02
### Added
- `<aha-answer-option>` opt-in additions, each off by default so existing rows render unchanged: `letter` shows an option letter chip (24px, filled in the deck accent mark on my pick) in place of the radio or checkbox; `roving` makes sibling rows one Tab stop with Arrow keys, Home and End; `other` is an inline editable "Other (please specify)" row that emits `other-input` (`detail.value`), with `other-value`, `other-placeholder`, `other-input-label`, `other-maxlength` and the `otherValue` property; `--aha-answer-option-surface(-hover|-disabled)` replace the row surface for a host whose rows sit on a panel of the same frosted surface (#538)
- Revert: revert the PR; every addition is opt-in, so no consumer depends on it yet

## 0.624.0 — 2026-11-02
### Added
- `palette="deck"` on `<aha-progress>` and `<aha-progressbar>`: the audience flavour of the bar. Track, fill, steps, ring and label take the shared `--aha-deck-*` ladder that `applyDeck()` writes (track ink at 12% with the 1px hairline and frost, fill the deck accent, label ink-secondary, the deck's own font), the same bar as `<aha-countdown>`, so it no longer shows a bright product track on a dark deck. `ink` / `accent` set the deck on one element. Without `palette` the bar renders as before (#528)
- `DECK_VARIABLES` export from `audience-deck`: the deck ladder's private variables as bare declarations, for an element that offers the deck as an opt-in flavour; `DECK_STYLE` is built from it and unchanged (#528)
- Revert: revert the PR; the attribute is opt-in, so no consumer changes render

## 0.621.1 — 2026-11-02
### Fixed
- CHANGELOG: the 0.609.0 entry links its real PR number instead of the `(#630)` placeholder that auto-merge shipped, which turned the standards gate red on master (#533)
- Revert: revert the PR; changelog text only

## 0.621.0 — 2026-11-02
### Added
- Rate: `character="number"` draws a numbers-only rating, cells 1 to `count` in place of the glyph. A cell is 32×32 and shrinks to 24 so ten fit a 360px phone (`size="sm"` 24×24), radius 8 (sm 6), gap 4. Empty is a 1px gray-40 outline with the number in text-default 14/600 (sm 12), filled is color-primary with a white number, and the fill sweeps in on hover and selection like the stars. Whole steps only: `allow-half` and `precision="exact"` are ignored (#530)
- Rate: `surface="deck"` for an audience or canvas deck. The empty star or icon and the number cell outline take `--aha-deck-stroke-chip` (the deck ink at 20%, as radio and checkbox outlines), the number `--aha-deck-ink`, a number on a fill `--aha-deck-accent-ink`, and the focus ring `--aha-deck-ink`, all from the ladder `applyDeck` and `applyDeckTokens` write. The filled star stays `color-primary`, which `applyDeck` already sets to the deck accent. With no deck tokens on the page it renders as before (#530)
- Revert: revert the PR; both are opt-in attributes, and a Rate without them renders unchanged

## 0.618.0 — 2026-11-02
### Added
- `aha-scale-slider` takes an optional `track` (`stroke`, `stroke-chip` or `line`) that puts its rail on that rung of the deck ladder (ink at 12%, 20% or 24%), so a rail can read on a dark deck. Unset, the rail stays on `--aha-deck-stroke` exactly as before (#525)
### Fixed
- `aha-scale-slider` in a right-to-left page: the low and high labels collapsed towards the middle and sat under the wrong ends, because each label is `dir="auto"` and aligned by its own text. They now sit under the rail's left (min) and right (max) ends, aligned outward; a left-to-right page with left-to-right labels renders as before (#525)
- Revert: revert the PR; `track` is opt-in and the label fix changes only labels whose direction differs from the rail's

## 0.616.0 — 2026-11-02
### Added
- Card: `slot="title"` takes a rich header title (text with an icon, tag or link) and wins over `card-title`, which stays plain text (escaped since 0.604.1, #513) (#527)
- Card: `interactive` makes the whole card one keyboard-reachable button. The host gets `role="button"` and `tabindex="0"` (author values are kept), Enter and Space fire the native `click` event, the card lifts on hover like `hoverable`, and keyboard focus draws the DS focus ring (2px `--aha-focus-ring`, 2px offset). Keys pressed on a control inside the card are left to that control, and a `loading` card ignores Enter and Space (#527)
- Card: `stretch` makes the card fill its grid or flex cell, so cards with uneven content in one row share one height; the body grows and the actions row sits at the bottom (#527)
### Changed
- Card builds its shadow DOM once and updates persistent nodes when `card-title` or `loading` changes; without the new slot or attributes it renders as before (#527)
- Card: a light-DOM child that already carried `slot="title"` was never shown; it now renders as the header title (#527)
- Revert: revert the PR; the slot and both attributes are opt-in, so existing cards are untouched

## 0.613.0 — 2026-11-02
### Added
- `aha-rank-list` `touch` attribute: the move up / down buttons become 44 x 44 side by side with 8px between them (the audience touch-targets rule), with an 18% ink press state and disabled buttons at 55% opacity (about 3.9:1 on white) instead of 40%. Off, the 24px stacked buttons render unchanged (#522)
- `aha-rank-list` `hide-caption` attribute: `group-label` still names the list for assistive technology (the list's aria-label) but the visible caption above the rows is hidden (#522)
- Revert: revert the PR; both attributes are opt-in and default off

## 0.612.0 — 2026-11-02
### Added
- Seven icons for survey building, each with meaning words for `npm run icon-search`: `system-hash` (number rating), `system-arrows-split` (branching and skip logic), `system-check-square` (checkbox question, beside `system-minus-square`), `system-flag`, `system-megaphone` (announcement), `system-neutral-face` (the neutral point between `system-sad-face` and `system-smiley`) and `system-star-filled` (the filled state of `system-star` for rating stars, any size). The first four and the tick come from Phosphor Icons Regular (MIT) on the DS 16px grid with the 1.5 stroke; the registry now holds 362 names (#521)
- Revert: revert the PR; additive glyphs only, no existing icon changes

## 0.609.1 — 2026-11-02
### Added
- `lib/static-icons` gains `system-cursor-click`, `system-check` and `system-arrow-right` (click here, check this, next step), so how-to and tutorial step images take their marks from the DS instead of inlined registry paths; the report-image guideline and feeds now describe the set as status and how-to glyphs (#524)
- Revert: revert the PR; additive, no existing glyph changes

## 0.609.0 — 2026-11-02
### Added
- `aha-skeleton` takes optional `width` and `height` (a number is px, or a CSS length: px, rem, em, %, vw, vh, calc()), so a placeholder can match the real content; on a paragraph they size the stack and each row. Unset, every variant renders as before (#518)
- Revert: revert the PR; the attributes are opt-in

## 0.605.2 — 2026-11-02
### Changed
- Contracts Icon, Button, Tooltip, Tag, Avatar and Switch now declare the `web` environment, and Product lockup declares `product, web` (it leaves the environment baseline), so the Websites route lists all nine web components the Marketing sections use: aha-icon, aha-button, aha-tooltip, aha-tag, aha-segmented, aha-avatar, aha-product-lockup, aha-rate and aha-switch (#516)
- Revert: revert the PR; only `environment` metadata changes

## 0.605.0 — 2026-11-02
### Added
- `screen-lint` hard-fails three new rules on every surface: `status-hue-class` (a `text-red-*`, `bg-green-*`, `border-yellow-*`, `text-danger` or similar utility class painting status in a hue; error text stays the default ink in `<aha-field-error>` or `<aha-alert type="error">`), `foreign-icon-library` (`<font-awesome-icon>`, `fa fa-*`, `zmdi`, `material-icons` and other icon libraries; glyphs are `<aha-icon>`) and `brand-logo-colour` (a `logo/original/` file outside the Logo library hover pattern, or the kit's `icon-maintain-color`, colour rule 2.6). Escape with `ds-lint-allow: status-hue`, `icon` or `brand-logo (why)` (#495)
- Icons `system-google-logo` (the Google G) and `system-microsoft-logo` (the four squares): one-colour brand glyphs drawn like `system-facebook-logo` and `system-linkedin-logo` (#495)
### Changed
- Colour rule 2.6 and criterion C7: a Log in with Google or Log in with Microsoft button shows the brand's glyph from the icon library (`<aha-icon name="system-google-logo">`, default ink) at rest and the original colour logo (`logo/original/`) on hover and keyboard focus. Other third-party logos are unchanged (#495)
- Revert: revert the PR; the icons and lint rules are additive

## 0.604.1 — 2026-11-02
### Fixed
- Security: text from attributes and JSON no longer renders as HTML in five elements. `aha-card` `card-title`, `aha-rate` `icon`, `aha-card-select` option `icon`, `aha-descriptions` `items` label and value, and `aha-tabs` panel `id` (in `aria-controls`) are now escaped, so a survey question title like `<img src=x onerror=…>` shows as literal text and creates no element. Light-DOM content of `aha-descriptions` keeps its markup. No visual change (#513)

## 0.601.0 — 2026-11-02
### Added
- Chart: `<aha-chart type="pie">`, a solid pie with no centre hole. It is the donut renderer with the same slices, palette, labels, legend, tooltip, empty state and screen-reader summary (named "Pie chart"). `type="donut"` with `options.variant: "pie"` keeps working. Contract, all flavour files, docs and a Pie default snippet updated together.
- Revert: revert the PR; `pie` is one new value in the chart type list that reuses the donut renderer, so existing donut and `variant: "pie"` markup is untouched (#508)

## 0.600.0 — 2026-11-02
### Added
- Course theme: `applyCourseTheme(root, theme)` and `courseThemeVars(theme)` from `@ahaslides-product/design/course-theme` re-skin every `<aha-*>` component inside a customer course theme. Inputs: primary, pageBg, surface, textBody, textHeading, accent, fontBody, fontHeading, radius. Every semantic colour token, the grey ramp, fonts and the radius ladder resolve inside the scope; text and labels are floored at 4.5:1 and fills and focus rings at 3:1 on every state. The default theme reproduces the DS values exactly. New tokens `--aha-course-text-heading` and `--aha-course-accent`. Docs: Foundations › Course theme, with a learner-page `--lp-*` mapping; feed `course-theme.agent.json` (#510)
### Fixed
- `aha-loader` paints its overlay on `--aha-bg-container` instead of a fixed white, so it follows dark and course themes (#510)
- `aha-checkbox` (tick, indeterminate bar), `aha-switch` (checked content) and `aha-tag` (solid, checked) take their foreground from `--aha-button-primary-text`; `aha-tabs`, `aha-radio` (button), `aha-breadcrumb`, `aha-pagination`, `aha-uploader`, `aha-screen-heading` and the checkable `aha-tag` hover colour text with `--aha-text-link`. Unthemed values are identical (`#FFFFFF` and primary) (#510)
- The interactive-state colour-list check also waives a subtree that carries a course theme (`--aha-color-primary` set inline); contrast and focus are still measured, and the checkbox tick now carries its colour as `color` so the probe reads it
- Revert: revert the PR; additive module and docs page, the loader change is one background value

## 0.599.0 — 2026-11-02
### Added
- Icons for course and rich-text UI, 22 one-colour glyphs from Phosphor Icons Regular (MIT) on the DS 16px grid with the 1.5 stroke: the rich-text toolbar set `system-text-b`, `system-text-italic`, `system-text-underline`, `system-text-strikethrough`, `system-text-h-one`, `system-text-h-two`, `system-text-h-three`; device preview `system-monitor` and `system-device-tablet` (beside `system-device-mobile`); and `system-arrow-line-down`, `system-caret-circle-down`, `system-certificate`, `system-crop`, `system-flow-arrow`, `system-gauge`, `system-image-broken`, `system-map-pin`, `system-minus-circle`, `system-puzzle-piece`, `system-ruler`, `system-scroll`, `system-target`. Each has meaning words for `npm run icon-search`; the registry now holds 353 names (#509)

## 0.597.0 — 2026-11-02
### Added
- `<aha-text>` (`@ahaslides-product/design/aha-text`): body copy, captions, paragraphs and in-page headings on the DS type scale, the replacement for antd Typography (Title, Text, Paragraph). `size` (12 · 14 · 16 · 18 · 20 · 24 · 32), `weight` (regular / semibold), `tone` (default, secondary, tertiary, disabled, inverse, inherit; no status hue), `level` 1-6 (role heading with aria-level), `as="p"`, `ellipsis` and `lines` (multi-line clamp, full text as the title when cut) (#507)
### Changed
- Shared components rule `text-and-colour` and its judge criterion name `<aha-text>` for visible text in place of AntD Typography (#507)
- Revert: revert the PR; the element is a new file and nothing else imports it (#507)

## 0.596.2 — 2026-11-02
### Fixed
- CHANGELOG: the 0.595.1 entry links its real PR number instead of the `(#630)` placeholder that auto-merge shipped, which turned the standards gate red on master (#506)
- Revert: revert the PR; changelog text only

## 0.596.1 — 2026-11-02
### Fixed
- `screen-lint`: `no-dash-punctuation` no longer fires on dashes inside CSS, SCSS and Less comments; `min-width-trap` no longer fires on a `min-width` inside an `@media` or `@container` condition on the product, canvas, audience and settings surfaces (website keeps its on-scale breakpoint check); `chart-lib-import` now catches `@ant-design/plots` (allow a type `<aha-chart>` lacks with `ds-lint-allow: chart-lib-import (why)`) (#505)

## 0.595.1 — 2026-11-02
### Fixed
- Features Marketing page: the Accent code pane of the Alternating screenshots layout wrote `aha-features--alternating-screenshots--accent`, which no CSS defines, so a pasted snippet rendered white. It now writes `aha-features--accent`; the state class of every Marketing section now comes from the section, then the layout (#504)
- Revert: revert the PR; only the generated Accent code pane of one layout changes, no CSS or markup

## 0.595.0 — 2026-11-02
### Added
- `lib/marketing.css`: every website Marketing section's CSS in one generated stylesheet (`@ahaslides-product/design/marketing.css`), and `lib/marketing/<slug>.css` for one section. A no-build website page now links `tokens.css`, `marketing.css`, `all.js` and `marketing-motion.js` from a pinned tag and pastes only each section's HTML; it renders pixel-identical to the paste-and-run snippet at 1440, 768 and 375 px. Paste-and-run stays the Webflow route (#503)
- `screen-lint --surface=website`: `ds-class-without-css` reads a linked `lib/marketing.css` or `lib/marketing/<slug>.css` as the page's CSS, so a page that links the stylesheet is checked against it (#503)
### Changed
- The Websites pages, `marketing.llms.txt`, `marketing.agent.json` (`consume.noBuild`), `llms.txt`, the README and website rule W1 document the linked-stylesheet recipe first, paste-and-run second (#503)
- Docs: the leaf components are described as standard, dependency-free web components (Custom Elements + shadow DOM), usable in plain HTML, React, Vue or any framework, not as Lit components: the README, the site header label (now `HTML · React · Vue`), the agent feed overview, the Components page and 58 contract badges. No `lib/aha-*.js` file has ever imported Lit; the internal tier id `leaf-lit` is unchanged. The 16 of those contracts that had no `environment` now declare one and leave the environments baseline (#503)
- Revert: revert the PR; the stylesheets are new generated files and the docs return to paste-and-run only, no section CSS or markup changes (#503)

## 0.593.0 — 2026-11-02
### Added
- Guidelines can carry live examples: an optional `examples` array in a guideline JSON renders an Examples section on the guideline page (each example live, with a Show code toggle for its markup and CSS), and the same markup goes into the guideline's `.md` and agent feed. Guidelines without `examples` render unchanged.
- Empty state guideline Examples: page scale (Session detail with no data), panel scale (Feedback tab), compact scale (Insights card under 240 px), plain `<aha-empty>` in a table body (do), the full pattern in a table row (don't), and the "No answer" caption on a repeated item (#411)
- Revert: revert the PR; one new optional field and one render function in `generate.mjs`, no existing guideline, component or token changes (#411)

## 0.591.0 — 2026-11-01
### Added
- Leaderboard: Show winner. `showWinner()` (or the `winner` attribute) covers the whole list with one rounded, frosted banner (deck modal fill, container stroke and radius) and reveals rank 1 in it, every tied rank 1 side by side, at once, however many people played: the banner fades in while a soft deck-accent glow blooms from its centre outward and fades, and the name, avatar and score scale in one after another at the centre with the score counting up from 0, while 120 pieces of confetti (rectangles, circles and streamers in the full-strength deck palette colours) burst once from the banner centre and both bottom corners and fall away; the winner stays until `hideWinner()`, the close ✕ in the banner's top-right corner or Esc, which fire `winner-close`, and `showWinner()` again shows it again with the reveal replayed. Translatable `winner-score-label` ("{score} points"), `winner-label` (announced politely) and `close-label`. Canvas (`size="stage"`) only: on `size="phone"` it does nothing and returns false; under reduced motion it appears with no glow, pop, count-up or confetti; does nothing with no entries or when nobody has scored (#490)
- Revert: revert the PR; Show winner is additive, so drop any `showWinner()` call or `winner` attribute first

## 0.590.0 — 2026-11-01
### Added
- Opt-in auto-versioning: with the repo variable `AUTO_VERSION=on`, a PR writes its entry under `## Unreleased` and leaves the version files alone; on merge, `publish.yml` runs `auto-version.mjs` to pick the number (a `Version-bump:` line in the PR body overrides it), date the entry, fill the PR numbers and commit `chore(release): X.Y.Z` before publishing. Off by default, so today's hand bump is unchanged (#499)
- Revert: unset the `AUTO_VERSION` variable to go back to hand bumps at once; revert the PR to remove the release step, the gate hook and `auto-version.mjs`

## 0.586.1 — 2026-11-01
### Changed
- The framed photo on a website page now only fades in a beat after its row's reveal: the in-frame parallax drift, the 112% overscan and the 1.08x settle are removed from `lib/marketing-motion.js`, because any enlargement hides edges of the photo and no image is cropped. Website rule W9 and its anti-slop criterion now fail a picture scaled above 100% or drifting inside its frame (#502)

## 0.586.0 — 2026-11-01
### Changed
- A screenshot or photo is never cropped on a website page, in the hero (Hero split `--brand` included) or in any band: website rule W6 and its anti-slop criterion now fail `object-fit: cover`, a forced ratio that clips edges, or a trimmed file, and the bento/collage/masonry cover allowance is gone (#501)
- Every DS Marketing media slot shows the picture whole: Hero split, Hero photo stack, floating images and Features sticky stack follow the image's own ratio; slideshow, carousel, marquee, Gallery tabs and masonry, Features photo and frame, Cards, Numbers, Testimonials and the hero video use `object-fit: contain` (#501)
- `screen-lint --surface=website` reports `object-fit: cover` in page CSS or an inline style as `img-cover-crop` (#501)
- Revert: revert the PR; the slot CSS, W6 text, criterion and the lint rule return together

## 0.581.1 — 2026-10-30
### Fixed
- `shortcut="+"` on `aha-button` and `aha-tooltip` size lg now draws one square "+" key chip, and "Ctrl++", "Mod++" and "Shift++" keep their final "+" key; before, the chip was hidden or lost the plus. Other shortcuts render as before (#498)
- Revert: revert the PR; only `shortcutPieces` in `lib/shortcut-key.js` and the shortcut prose change

## 0.579.2 — 2026-10-30
### Fixed
- `aha-tooltip` narrows its bubble to the width of a clipping panel narrower than its 280px max width (for example a 240px overflow panel) and wraps, so a section-header help hint is no longer cut at the edge; a wider panel restores the full max width (#496)

## 0.579.1 — 2026-10-30
### Fixed
- A popover trigger click now bubbles, so opening one `aha-popover` or `aha-csat` feedback popover and then clicking another's trigger (or a thumb) closes the first; a host can also listen to those clicks. Escape, outside click and focus return are unchanged (#494)

## 0.579.0 — 2026-10-30
### Added
- `screen-lint.mjs --measure` hard-fails `overlay-clip` (OVERLAY-09) on every surface: at each viewport it opens every `<aha-tooltip>` and `<aha-popover>`, checks every `[role="tooltip"]` already shown, and fails when a bubble paints outside a clipping ancestor (overflow or paint containment, through shadow roots and slots, honouring absolute, fixed and top-layer placement) or the viewport (#493)
- `qa.mjs` (`npm run check`) runs the same check on every built DS page, so a DS change that makes an overlay clip fails the DS render gate. The probe ships once, as `lib/overlay-clip.js` (#493)
### Fixed
- The package ships `cdp.mjs`, so `screen-lint.mjs --measure` runs from an installed package (#493)
- Revert: revert the PR; `lib/overlay-clip.js`, the measured pass in `screen-lint.mjs` and the overlay block in `qa.mjs`

## 0.577.5 — 2026-10-30
### Fixed
- Tooltip: a visible tooltip also re-picks its side when a scroller inside a shadow root moves, such as the body of an `aha-drawer` (its scroll event never reaches the window) (#489)
- Revert: revert the PR; the shadow-root listeners in `_syncScrollWatch` in `lib/aha-tooltip.js`
## 0.577.4 — 2026-10-30
### Changed
- Dropdown and Menu: a row's description sits 6px below its label (was 4px) (#492)
- Revert: revert the PR; one `gap` declaration in `lib/aha-dropdown.js` and `lib/aha-menu.js`, and the matching contract rows

## 0.577.3 — 2026-10-30
### Fixed
- `<aha-empty>`, DataTable and `createRenderEmpty` load only their own two pictures (`empty-list`, `empty-table`) instead of the whole illustration catalogue: `import '@ahaslides-product/design/aha-empty'` drops from 190.7 KB to 2.3 KB gzipped in a bundle with dynamic imports inlined. `import '@ahaslides-product/design/illustrations'` behaves as before. A slot="image" picture with any other name now needs that import; until the full set loads, such a name stays a blank box, and an already-rendered element redraws when it arrives. (#491)

## 0.577.1 — 2026-10-30
### Fixed
- Tooltip: a tooltip that stays visible (held `open`, or toggled open by click) now re-picks its side as its panel or the page scrolls, so it no longer keeps a side that has since become clipped. It listens for scroll only while visible, one measure per frame (#488)
- Revert: revert the PR; one `_syncScrollWatch` method and its calls in `lib/aha-tooltip.js`, one clause in the tooltip contract's Placement row
## 0.577.0 — 2026-10-30
### Added
- Illustration `empty-list`: pink stacked cards with empty dashed rows, drawn in the illustration tints; reads at 64 px and 48 px; 35 illustrations now (#487)
- `@ahaslides-product/design/antd-render-empty`: `createRenderEmpty({ h, labels })` returns the `renderEmpty` prop for an app's root antd `ConfigProvider` (React `createElement` or Vue 3 `h`), so every antd Select, TreeSelect, Cascader, AutoComplete, Transfer, List and Table with nothing to show draws `<aha-empty>` instead of antd's grey Empty picture: `empty-table` in a table body, `simple` empty-list art in a dropdown, default empty-list art elsewhere (#487)
### Changed
- Illustration `empty-sessions`: redrawn as a presentation canvas on an easel with a play mark and a live signal (a session is hosted, not browsed), replacing the computer monitor; same name (#487)
- Empty: the built-in art is now the pink `empty-list` illustration rendered through `<aha-illustration>` (64 px for `image="default"`, 48 px for `simple`), replacing the grey folder line art; `image` values and the `image` slot are unchanged. The illustration registry loads lazily in the browser (#487)
- Empty state guideline and guide, Empty and Illustration contracts, anti-slop shared-components criterion and the Empty snippets: lists and dropdowns show the empty-list art; antd components get it through `createRenderEmpty` on the root ConfigProvider (#487)
- Revert: revert the PR; `empty-sessions.svg` goes back to the monitor, `<aha-empty>` back to the grey folder art, and `antd-render-empty` is removed (drop its `renderEmpty` from any ConfigProvider first)

## 0.576.1 — 2026-10-30
### Fixed
- Dropdown and Menu: a row's description wraps onto as many lines as it needs instead of truncating with an ellipsis; the row grows to fit, and the label still truncates on one line. The Dropdown panel and flyout now size to their content up to `max-width: min(320px, 90vw)` before a description wraps, instead of shrinking to their minimum width (#486)
- Revert: revert the PR; one `.description` declaration in `lib/aha-dropdown.js` and `lib/aha-menu.js`, a `width:max-content` on the Dropdown panel and flyout, and the Description and Panel rows in the dropdown and menu contracts
## 0.576.0 — 2026-10-30
### Changed
- Tooltip: `placement` is now a preference. On show the bubble is measured against its clipping panel (the nearest `overflow` ancestor, across shadow roots and slots, cut down to the viewport); with no room on that side it moves to the opposite side, then the roomier perpendicular side, then slides along that side to stay inside, with the arrow kept on the trigger. The attribute is never rewritten; the side used is reflected as `data-placement`, which the bubble CSS now reads. A `?` help tooltip at a drawer's edge is no longer cut off (#485)
### Added
- Overlays criterion C8 and guideline rule OVERLAY-09: an overlay is never clipped by its panel or the viewport (both criteria copies, the overlays guideline and guide, eval cases 11 and 12); gate test `tests/tooltip-clip.test.mjs` opens every placement at the edges of an `overflow: hidden` panel, a slotted shadow panel and the viewport and fails on any cut-off bubble (#485)
- Revert: revert the PR; tooltips go back to their fixed side

## 0.575.0 — 2026-10-30
### Added
- Illustration `empty-table`: a pink table card (Vivid Pink header row, empty dashed rows) drawn in the illustration tints to match the other `empty-*` art; 34 illustrations now (#484)
### Changed
- DataTable: with no rows the body shows `<aha-empty>` with the `empty-table` illustration at 64 px and the caption "No data" (new `labels.noData`), instead of antd's default grey Empty; `locale.emptyText` still replaces it. The Table page and its HTML, React and Vue snippets pass the same `emptyText` to a plain antd Table, and both pages show a "No rows" case (#484)
- Empty state guideline and guide, Empty, Table, Data table and Illustration contracts: a table body with no rows takes `<aha-empty>` with `empty-table` at 64 px; lists, dropdowns and widgets keep the plain grey `<aha-empty>` (#484)
- Revert: revert the PR; `illustrations/svg/empty/empty-table.svg` and the regenerated registry, the `locale` default and `noData` label in `lib/aha-data-table.js`, the table snippets and the prose above

## 0.574.3 — 2026-10-30
### Fixed
- Dropdown and Menu: a row's description sits 4px below its label (it touched the label before); the Dropdown panel and its flyout stop at `max-width: min(320px, 90vw)`, the same cap as the Select popup, so a long description truncates with an ellipsis instead of stretching the panel (#483)
- Revert: revert the PR; a `gap` declaration in `lib/aha-dropdown.js` and `lib/aha-menu.js`, two `max-width` declarations in `lib/aha-dropdown.js`, and their spec rows

## 0.574.2 — 2026-10-30
### Changed
- Canvas criterion C17 and every copy of the rule (Button contract, Canvas Library, canvas guideline and guide, the agent skill, the button snippets): `tertiary-deck` stays banned directly on the photo of a photographic deck, and is now allowed there when it sits on a bounded surface the slide fills itself (card, panel, popover, sheet, chip) and its glyph clears 3:1 (a text label 4.5:1) against that surface as rendered over the photo. A translucent card counts when it clears that floor. New canvas eval 77 (tertiary-deck ✕ on an 80% card over a photo deck = PASS) beside eval 69 (directly on the photo = FAIL). (#481)

## 0.574.1 — 2026-10-30
### Fixed
- Dropdown with `value`: the selected row's description stays Regular 400 under the SemiBold label, as in the role picker design (#482)
- Revert: revert the PR; one font-weight declaration in `lib/aha-dropdown.js` and a spec sentence

## 0.574.0 — 2026-10-30
### Added
- Dropdown `value` attribute: a short single-choice picker with no Popover or Menu wrapper. The row whose key equals `value` is the brand-tinted selected row (bg-accent, SemiBold 600, no check mark) with `role=menuitemradio` and `aria-checked`; the trigger shows its label unless `label` is set; choosing a row sets `value`, closes the panel and emits `select`; opening focuses the selected row. Without `value` every row stays a plain `menuitem` and nothing changes for action dropdowns. Docs, playground, examples and a role-picker example updated (#480)
- Revert: revert the PR; one attribute and one `_syncValue` method in `lib/aha-dropdown.js`, its contract and example text, and one test file. No existing behaviour changes

## 0.573.0 — 2026-10-29
### Added
- Hero and Logos read as one surface: a Vivid Pink Logos strip (`aha-logos--brand`) nested as the last child of any Vivid Pink hero, Gallery or page header (`--brand`) drops its own flat fill, so the hero's Splash runs behind it with no seam, and it sits one Group below the hero's content (a page header with tabs keeps its tab rule, so no pull-up there). Before, the strip placed after the hero showed the Splash cut at the hero's edge and a flat pink strip below; at 1440 the Splash now ends at the strip's bottom edge (DESY-408)
- screen-lint `band-after-brand-hero` (website, hard): fails a Vivid Pink Logos strip or any other coloured band (`--brand` or `--accent`) placed straight after a Vivid Pink hero as its own section, and names the fix (nest the Logos strip inside the hero). The band after a hero holding the Logos strip must be white (`band-order`) (DSN-992) (#478)
### Changed
- Hero composition rule 6 (Colour) and Background, the Logos placement and Vivid Pink background notes, website rules W1, W2 and W5 (guideline, criteria and the agent copy) agree: after a Vivid Pink hero the Logos strip goes inside it as its last child with `aha-logos--brand`; the first section after the hero is full white. The website eval fixtures nest their Logos strip the same way
- Revert: revert the PR; one generated token rule pair, one screen-lint rule with its tests, rule text and eval fixtures. No section CSS changes

## 0.572.2 — 2026-10-29
### Removed
- Every image aspect-ratio requirement is removed from the website rules: W6 no longer makes portrait or square images, or sections of mixed sizes, use the Vivid Pink frame, no longer requires one frame ratio per section (4:3 in a Features row, 3:2 on a card), and the criterion no longer fails a framed landscape image; images show at their own ratio. The Vivid Pink frame stays as an optional look. The `square-image-unframed` screen-lint rule is removed. Rules that protect the image stay: never cropped, never stretched or distorted, screenshots exported tight to the UI (#470)
- Revert: revert the PR; only website guideline text, the W6 criterion and one eval, the Features and Cards usage text, and one screen-lint rule with its test change. No component CSS changes

## 0.572.1 — 2026-10-29
### Fixed
- Cards, the Steps row band: its heading pads the top and its button the bottom with Section (`--aha-section-space-block`: 96, 64, 48 by width) instead of a fixed 64, 48, 32, so the gap from the button to the next band is one Section step like every other Marketing section (DESY-407). The width overrides are gone, the token steps itself.
- Testimonials, Quote cards: the author row aligns to the top of its shared bottom track, so a role that wraps to two lines no longer lifts that card's name above the others; names share one baseline whatever the role length. W19 prose (guideline, criterion and its agent copy, section summary) says so (#477)

## 0.572.0 — 2026-10-29
### Added
- Menu and Dropdown: optional `description` on a leaf item (DESY-403). It renders as a second line under the label, 12px in `text-secondary` (`text-disabled` on a disabled row, `text-inverse` while a Dropdown danger row is hovered), one line with an ellipsis, with `part="description"` and linked to the row by `aria-describedby`. The row grows to fit it; the selected tint, danger colour and every state are unchanged, and an item without `description` renders exactly as before. Menu and Dropdown gain a role picker example (Editor "Edit and present", Presenter "Present only, cannot edit"). (#475)

## 0.571.0 — 2026-10-29
### Added
- Hero split: the 16:9 Video slot is back (DESY-404), the markup and CSS `hero.md` already described (`<video class="{{c}}__video">`, the ambient form with `autoplay muted loop playsinline` and no controls, paused under `prefers-reduced-motion` by `lib/marketing-motion.js`). The slot narrows and centres on a wide screen instead of letterboxing.
- Cards: the Steps row as its own band takes an optional centred heading, lead and one button (`aha-marketing-cards__header`, `__title`, `__lead`, `__cta`), same type as the Features header, so a page no longer needs a Features section around the Steps row to get them. New snippet "Steps row with heading, lead and button".

### Changed
- Features, Icons around a phone screenshot: below 767px the image now follows the text (`order:1`) instead of sitting above it, like Hero split, Compact tabs and Alternating rows, so W8 passes on a page that uses both. The W8 rule, its criteria copy and the layout summary say text first.
- Navigation and Footer snippets: "Word Cloud" and "Spinner Wheel" are sentence case ("Word cloud", "Spinner wheel"), as are the website eval fixtures that paste them.

### Fixed
- `variables.css` and `lib/tokens.css` header comments no longer carry an em dash (#476)

## 0.569.0 — 2026-10-29
### Added
- Button: the canvas close ✕ (DESY-402). `<aha-button variant="tertiary-deck" size="sm" icon-only corner>` is the 28 × 28 dismiss for a panel or overlay on the presenter canvas, glyph in the deck's secondary ink (76%) at rest and the full ink on a 5% wash on hover; on a photographic deck it is `secondary-deck` (white fill, dark glyph). The app close ✕ (xs) and the audience close ✕ (md) are unchanged. Canvas Library gets a Close button section (#474)
- Icons: `system-thumb-up-down`, a thumb up and a thumb down side by side, for helpful or not-helpful feedback (#474)

## 0.568.0 — 2026-10-29
### Added
- Menu: `borderless` attribute drops the container's border, radius, fill and padding, for a side nav inside a surface that already frames it (a settings modal's left column), so Vue 2 apps no longer need `::part` to remove the box. Rows, group titles, dividers and every state are unchanged. The guidance now says group titles separate side-nav sections with no divider between groups; a divider only rules off a destructive action. ([#472](https://github.com/AhaSlides-Product/ahaslides-design/pull/472))

## 0.567.0 — 2026-10-29
### Added
- Brand voice rules: new rules 13.18 to 13.25 carry the general half of the brand director's 29 October editorial feedback (SOMW-153): tell-tale AI language, varying familiar brand phrases, saying what you mean, challenging briefs, product precision, consistent audience perspective, framing stories about people, and hard rules versus editorial judgement. Rules 13.12 and 13.13 are extended. The change log gains v4. The social-only half lives in the social channel's brand-feedback log. Revert: revert the PR.

## 0.566.0 — 2026-10-29
### Changed
- Audience: in `<aha-answer-option>` and `<aha-rank-list>`, a row with text and a picture now has the same gap above the picture, to its right and below it (answer option 8px: the unused count space is collapsed when the count is off; rank list 6px between the picture and the move buttons). A tall row centres the picture vertically and keeps the same right gap. ([#466](https://github.com/AhaSlides-Product/ahaslides-design/pull/466))
- Audience: image-only rows in `<aha-answer-option>` and `<aha-rank-list>` now show the whole picture instead of cropping it to a 120px strip: `object-fit: contain`, the box is as tall as the picture's aspect ratio gives (never above 200px, never below 48px) and the letterbox is `--aha-gray-25`. Image-only rows also get equal 8px gaps above, below and to the right of the picture (answer option: the hidden count space is collapsed when the count is off; rank list: 8px between the picture and the move buttons). With a visible count, the count still sits to the right. ([#466](https://github.com/AhaSlides-Product/ahaslides-design/pull/466))
- Audience: every picture in `<aha-answer-option>` and `<aha-rank-list>` (rows that are not `expandable`) now has the same dark full-picture overlay with the centred expand icon as an `expandable` row (24px icon): it shows on hover or keyboard focus, covers text-and-picture and image-only rows alike, and is a real button named "View larger picture". On touch screens (`hover: none`) the overlay stays hidden and a tap on the picture opens the sheet. It opens the picture large in `<aha-bottom-sheet>` (contained, titled with the option text when there is one) and never selects the option or starts a drag. New `expand-picture-label` attribute (default "View larger picture"); `<aha-bottom-sheet>` / `<aha-audience-modal>` gain `fit-image`, which caps the picture at the viewport height. `expandable` rows keep their existing picture overlay and `expand` event. ([#466](https://github.com/AhaSlides-Product/ahaslides-design/pull/466))
- Audience: in `<aha-answer-option>` and `<aha-rank-list>` the side controls (radio or checkbox, rank number badge, move up/down buttons, drag handle) and the picture now sit at the vertical middle of a tall row instead of the top, for image-only and long-text rows. ([#466](https://github.com/AhaSlides-Product/ahaslides-design/pull/466))
- Revert: revert the PR; only the picture alignment and padding of rows with text and a picture, the size and fit of image-only pictures, and the new corner expand button change

## 0.565.1 — 2026-10-29
### Fixed
- Testimonials: the author row stays pinned to the card bottom outside the Quote cards grid too. A quote card placed in the Case study carousel track lost the grid subgrid, so authors followed quote length and sat at different heights (LAPA-307 saw a 154px spread); `.aha-testimonials__card--quote` now pins its author with `align-self:end`, and a card body whose last slot is the author pushes it down with `margin-top:auto`. ([#471](https://github.com/AhaSlides-Product/ahaslides-design/pull/471))
- Features compact layouts: the title keeps its gap to the lead. `margin-bottom:0` now applies only when the title is the header's last child, so a compact header with a lead no longer sets the lead about 4px under the title (20px now, as in every other Features header). ([#471](https://github.com/AhaSlides-Product/ahaslides-design/pull/471))
### Changed
- Testimonials guidance and website rule W19: one card anatomy per row. Every card in a row has the same slots in the same order (stars, title, quote, author); a testimonial with no rating or title goes in its own Simple left aligned section; the author row is pinned to the card bottom in the grid and in the carousel. ([#471](https://github.com/AhaSlides-Product/ahaslides-design/pull/471))
- Revert: revert the PR; `marketing/testimonials.json`, `marketing/features.json` and `anti-slop/criteria.json` return to the previous rules

## 0.565.0 — 2026-10-29
### Added
- `<aha-option-row>` opt-in `colordot` + `colorindex`: a 12px decorative dot before the text, filled from the deck palette (`--aha-deck-palette-<n>`), neutral grey without one. The dot and the correct toggle never show together: `colordot` is ignored on a `correctable` row. `<aha-question-list>` gains `colordots` + `palette-size` for unscored lists (Poll): option n takes colour ((n-1) % palette-size) + 1 by position and the rows show the dot instead of the correct toggle. ([#463](https://github.com/AhaSlides-Product/ahaslides-design/pull/463))
### Changed
- `<aha-option-row>` right padding is 4px (was 10px): padding is now 3 4 3 10, and the focused correct row 2 3 2 9 so nothing shifts. ([#463](https://github.com/AhaSlides-Product/ahaslides-design/pull/463))

## 0.563.1 — 2026-10-29
### Removed
- Website rule W20 is retired, with every height limit in the website rules: the Features band cap (at most 800 px tall at 1440), the Navigation plus Hero within 720 px at 1280 x 720, and the Hero line "visible without scrolling at 1280 by 720". Criteria W1 to W19 keep their ids. The W20 eval and its fixture are removed and the evals renumbered. ([#467](https://github.com/AhaSlides-Product/ahaslides-design/pull/467))
- Revert: revert the PR; only website guideline text, one criterion, one eval and its fixture change

## 0.563.0 — 2026-10-29
### Removed
- Website > Marketing > Hero: the Hero stacked, Hero bento collage and Gallery bento grid layouts, with the Video slot that only Hero stacked had. Their classes join `marketing/data/removed-layouts.json`, so website rule W1 fails a page that still uses them. The Hero page keeps 11 layouts. (#468)
- Revert: revert the PR; `marketing/hero.json`, `marketing/data/removed-layouts.json`, `guidelines/website.json` and `tests/marketing-gallery.test.mjs` return to the previous layouts

## 0.560.0 — 2026-10-29
### Added
- Radio and Checkbox: new `help` attribute shows the muted "?" tooltip after the label, and `locked` (with `plan`, `feature-key`, `upgrade-body`, same as Setting row) shows the crown paywall instead. Works on every Radio variant (dot, card, button) and on each option of a group. A click on the icon, or on a locked option, never selects or ticks; a locked option opens the paywall on click or Space, sends no `change`, and arrow keys skip it. The help text is the option's accessible description, with no extra tab stop. Contracts, snippets and previews updated. ([#465](https://github.com/AhaSlides-Product/ahaslides-design/pull/465))
- Revert: revert the PR; without the new attributes nothing in Radio or Checkbox changes

## 0.559.0 — 2026-10-29
### Changed
- Audience: `<aha-answer-option>` and `<aha-rank-list>` rows with both a picture and a text label now put the picture after the text (rank list: badge, text, picture, move buttons and grip). DOM order matches visual order. Image-only rows, sizes, gaps, expandable behaviour and verdict styling are unchanged. ([#464](https://github.com/AhaSlides-Product/ahaslides-design/pull/464))
- Revert: revert the PR; only the order of the picture in the two rows changes

## 0.557.1 — 2026-10-29
### Changed
- Website rule W20 (guideline, judge criterion and its eval): drop the whole-page height cap (at most 5000 px at 1440). The Features band cap (800 px) and the Navigation plus Hero within 720 px at 1280 x 720 stay. ([#462](https://github.com/AhaSlides-Product/ahaslides-design/pull/462))
- Revert: revert the PR; only text in W20 changes

## 0.557.0 — 2026-10-29
### Added
- Brand voice rules: new rule 14.3 allows a retired phrase or an American spelling only in search keyword fields and hashtags (SEO and ad keywords, meta keywords, social hashtags such as #InteractivePresentations), never in copy people read. Rule 10.6 points to it. (#461)
### Changed
- Brand voice rules: rule 10.7 now says a product or feature name keeps its capitals inside a sentence-case headline or CTA, and title-case copy from a brief is changed to sentence case with the requester told. The change log gains v3 (it also records rule 14.2). Revert: revert the PR. (#461)

## 0.556.1 — 2026-10-29
### Fixed
- Icons: `system-palette` rendered as four large dark blobs instead of four small dots. The Figma export kept a mask-and-inside-stroke construct (a 1.5 px ring path per dot) that the icon build cannot carry, because it drops the mask id; the ring path then drew as a solid fill. The source SVG now holds the outline and four filled dots only, and the registry and `lib/icons-registry.js` are rebuilt. The name is unchanged, so no alias is needed (#451)
- Revert: revert the PR; only `system-palette` changes (DSN-987)

## 0.556.0 — 2026-10-29
### Added
- screen-lint, website surface: six page rules for a whole page of Marketing sections. `section-gap` fails a margin, padding, gap, spacer, divider or per-band wrapper that makes the gap between two bands anything but one Section step (96, 64 and 48 px at 1440, 768 and 375); `motion-script-copy` fails a `marketing-motion.js` that differs from the shipped `lib/marketing-motion.js`, compared when the lint runs, so no hash is kept; `step-numbers` fails numbered steps that are not the Cards Steps row (`aha-marketing-cards__grid--row`) with the DS number ring; `ds-class-without-css` fails markup that uses a DS section class the page's pasted CSS does not style; `page-font` fails a body or h1 to h6 font that does not resolve to Plus Jakarta Sans; `card-description-long` fails a Cards, Features or Numbers description over 25 words (DSN-980, DSN-981, DSN-982, DSN-983, DSN-984, DSN-985) (#454)
### Changed
- Website guideline and judge criteria W1, W2, W9, W10, W12 and W14 state the same six checks and say which part only a render can verify (the measured gap at each width, a font set by a linked stylesheet, whether a section is text-led with four or more points). New eval case 30 (`fail-w10-wordy-cards`) covers the Cards word limit.

## 0.555.0 — 2026-10-29
### Added
- Brand guidelines v2.3 (29 October 2026, final) is published at `https://design.ahaslides.io/brand/ahaslides-brand-guidelines-v2.3.pdf`. (#459)

### Fixed
- The render gate treats the new `brand` output folder as a support folder, not a component page. (#459)

### Changed
- Brand voice rules: the lede names v2.3 and links the PDF, new rule 16.4 sets the three sources of truth (design system, voice rules online, the PDF) and that the first two win. The colour rules lede carries the same precedence line. (#459)

## 0.554.1 — 2026-10-29
### Fixed
- Form controls (`aha-counted-input`, `aha-counted-textarea`, `aha-input`, `aha-number-with-unit`, `aha-select`, `aha-autocomplete`, `aha-color-picker`, `aha-segmented`, `aha-tabs`, `aha-rate`, `aha-radio`, `aha-checkbox`, `aha-switch`, `aha-card-select`, `aha-mode-field`, `aha-option-row`, `aha-answer-list`, `aha-rank-list`, `aha-scale-slider`, `aha-audience-image-upload`): a property such as `value`, `checked` or `options` set on the element before its tag was defined used to sit on the element as an own property and shadow the control's setter, so the inner field stayed out of sync and the first keystroke after a re-render wiped the typed text. Each control now moves such a property back through its setter when it connects, through one shared `upgrade-properties.js` helper (#460)
- Revert: revert the PR; a property set before the tag is defined is ignored again, so set the attribute instead (#460)

## 0.554.0 — 2026-10-29
### Changed
- Website > Marketing > Features, Tabs with screenshots: the tab list now stretches to the height of the image slot instead of being centred against it. The left column fills the grid row, the tab list takes the space above the call to action and shares it between the tabs, so the rail runs the full height of the image. Every other value (rail width and colours, padding, gaps, tab text, the 4:3 slot, the 991 px stack) is unchanged, and the stacked phone layout keeps its natural height. The removed Compact accordion layout stays removed (#453)
- Revert: revert the PR; only the three `tabs-screenshots` CSS declarations and its summary change in `marketing/features.json` (DSN-986)

## 0.553.0 — 2026-10-29
### Fixed
- Marketing sections no longer pick up the Webflow site's base CSS. Testimonials and Cards clear the quote border (a grey stripe on the left of every quote from `blockquote{border-left:5px solid #e2e2e2}`), and every section title rule (Hero, Features, Numbers, Pricing, Testimonials, FAQ, Comparison, Footer banner) sets `display:block`, so a host `h2{display:flex;text-align:left}` can no longer pull a centred title off-centre.
- Step card: the pink number badge rule (`.aha-marketing-card__number`) now ships in the Cards base CSS, so every section that embeds Cards carries it and a pasted Steps row keeps its badge.
### Added
- A node test fails when a marketing blockquote reset leaves the border, when a section title rule has no `display`, or when the Step number rule leaves the Cards base CSS.
- Supersedes the earlier 0.497.1 attempt. Revert: revert the PR; the sections go back to relying on the host CSS (#438)

## 0.551.0 — 2026-10-29
### Added
- Tokens: four website section spacing levels, `--aha-section-space-block` (Section, 96 px), `--aha-section-space-header` (Header, 64), `--aha-section-space-group` (Group, 48) and `--aha-section-space-item` (Item, 32). Each level is one step below the one above on the ladder 96, 64, 48, 32, 24, 16, and each steps one down when the section's own container is 767 px or narrower and again at 479 px, so a section never switches them itself (#439)
- Logos: a Vivid Pink background, `aha-logos--brand`, so the strip can sit inside a Vivid Pink hero as its last group (one Group below the hero's content, as under White and Accent sections). The label turns solid white and the logos turn one colour, white, per colour rules 6.4 and 2.6 (#439)
### Changed
- Marketing sections (Header, Logos, Numbers, Features, Testimonials, FAQ, Footer banner, Footer, Pricing, Comparison table): section padding, heading spacing, group spacing and item gaps now use the four levels in place of per-section values and breakpoint overrides. Visible changes: Hero layouts and the Page header step their spacing at 767 px, not 991 px; the Page header pads 96 px like every section; compact Features pads 96 px; alternating Features rows sit 48 px apart (was 96); the Footer keeps the Section padding on a phone; spacing inside a component (card padding, title to text, a button under its text) is unchanged (#439)
- Logos: after a section on the same surface the strip is that section's last group, sitting one Group below its content; after a surface change it pads one Section above; it pads one Section below; with the label on, the label takes that Group gap (its own 32 px top padding is gone) and sits 24 px above the logos (#439)
- Neighbouring sections: the visible space between two sections' content is one Section level. Across a surface change each side keeps its padding up to the edge; on a shared surface (White and White, Accent and Accent, Vivid Pink and Vivid Pink) `tokens.css` drops the second section's top padding, through one generated sibling rule per surface built from every section's surface options, so it holds in any order. Sections wrapped in their own element are not neighbours and keep both paddings; the Footer keeps its top padding below its divider. A Page header with tabs ends on its tab rule, so the next section keeps its top padding; a snippet's trailing init script between two sections does not break the rule (#439)
- Screen lint: a `<style>` block that defines `--aha-section-space-block` is the inlined DS token sheet, so `section-spacing-override` skips it the same way it skips inlined section CSS; the neighbouring-section rule no longer fails a page that inlines `tokens.css` (#439)
- Numbers, Centred: the stat row no longer pads 8 px above and below, so the space under the stats is exactly one Section level (#439)
- Website guideline W2 and its anti-slop criterion: rewritten around the four levels, the one-Section-space rule between neighbouring sections and the Logos rule; a new W2 eval fails two White sections wrapped apart (#439)
- Revert: revert the PR; the sections go back to their own padding values and breakpoints, the four tokens and the neighbouring-section rule are removed, and the Centred Numbers stats pad 8 px again (#439)

## 0.550.0 — 2026-10-29
### Changed
- Website rule W6 (guideline, anti-slop criterion in both copies): photos of people, customers and events come only from the AhaSlides Drive photo library or Customer Love; stock photos (Unsplash, Pexels, Picsum, Shutterstock, iStock, Getty, Adobe Stock, Freepik and the like) are banned. Product screenshots and the DS placeholder stay allowed. (#458)
- Testimonials: the 9 stock photos (5 Unsplash avatars, 1 Unsplash portrait, 3 Lorem Picsum covers) and their manifest entries are removed. The Simple left aligned portrait and the Case study covers are the DS image placeholder, and a case study reviewer with no photo shows name and role only, with no avatar or initials. (#458)
### Added
- `screen-lint --surface=website` hard-fails `stock-photo`: an `<img>`, `<source>` srcset or CSS `url()` pointing at a stock photo host. (#458)
- `standards.mjs` fails a marketing image manifest photo entry whose new `source` field is not `drive` or `customer-love`; the 3 customer quote photos carry `customer-love`. (#458)
- Revert: revert the PR; nothing depends on the removed files.

## 0.549.0 — 2026-10-29
### Changed
- Anti-slop W9 and the website guideline: the hero may carry exactly one video that plays by itself (autoplay, muted, loop, playsinline, a poster, paused under `prefers-reduced-motion`); a second autoplaying video, one outside the hero, a missing attribute or no reduced-motion stop still fails. Hero guidance and the Video slot describe the ambient form. (#452)
- Anti-slop W6 and the website guideline, Features and Cards: a square image sits in the Vivid Pink frame like a portrait one (only a landscape image fills its slot); a quote, rail or image frame is never light grey (`#F6F6F6`, `#F7F7F7`). (#452)
### Added
- Anti-slop W20: the whole page is at most 5000 px at 1440, each Features band at most 800 px, and the Navigation plus Hero fit within 720 px at 1280 x 720. Judged from a render; the lint cannot read heights. (#452)
- `screen-lint --surface=website` rules `autoplay-video-extra`, `autoplay-video-attributes`, `autoplay-video-motion`, `grey-quote-or-frame` and `square-image-unframed`. `lib/marketing-motion.js` pauses a hero `<video autoplay>` under reduced motion. Four eval cases (hero video control, second autoplay video, no reduced-motion stop, long Features band). (#452)
- Revert: revert the PR; W9 and W6 go back to "no autoplaying video" and "square fills", W20 and the five lint rules go.

## 0.548.1 — 2026-10-29
### Changed
- Brand voice rules: "Our why" (1.1) and the "What we believe" aha-moments paragraph (1.4) now carry the approved page 05 and page 07 wording of the brand guidelines; the duplicate buzz-you-can-feel quote under 1.5 is folded into 1.4. (#457)

## 0.548.0 — 2026-10-29
### Changed
- Colour rule 3.5, anti-slop W5 and the website guideline: a landing page's Hero must open in its Vivid Pink state (`--brand`), not the White default of the snippet; the "a white hero is also allowed" line is gone and a white hero is only for a Page header page or a hero the requester names. The Hero guidance carries a "Surface" point saying so.
- Anti-slop W12, the website guideline, the Features guidance and the Cards Steps note: a numbered how-to or how it works is Step cards (Steps row, a Cards grid for four or more), never Features Tabs; a tab description is one short sentence of 90 characters or fewer. Rebuilding a section keeps every point, step and image: five steps become five Step cards with their images, never fewer.
### Added
- `screen-lint --surface=website` rules `hero-not-brand` (the first band is a Hero not in the Vivid Pink state), `steps-as-tabs` (a Features Tabs section whose heading, eyebrow or tablist label says how it works or steps, or with numbered tab titles) and `tabs-description-long` (a tab description over 90 characters); escape `ds-lint-allow: page (why)`.
- Features: new layout Compact: swipeable card scroller with images (`compact-scroller-images`), the scroller with a numbered Step card and a screenshot at the foot of each card (optional image slot, `aha-marketing-card__media--scroller`, ordered-list track); the Features, Steps and W12 guidance now say a how it works with images may use it as well as the Step grid.
- Revert: revert the PR; the rules go back to "may be Vivid Pink" and the lint drops the three rules (#440); the scroller-with-images layout is removed
### Fixed
- Features layouts built from cards now load the Step card styles too, so the numbered badges in the scroller with images render in the preview and the copied snippet (#440).

## 0.547.0 — 2026-10-29
### Added
- `screen-lint --surface=website` hard-fails seven more website guideline rules: W3 `content-width-uncapped` (section container over 1280 px, heading block over 720 px, lead over 44ch), W4 `missing-h1` and `multiple-primary-buttons`, W6 `img-empty-alt` (an empty alt on a picture that is not decorative), W7 `brand-not-lockup` and `missing-navigation`, W9 `motion-library`, `motion-own-script` and `motion-own-animation`, and W15 `card-link-same-tab` and `new-tab-on-sign-up`. W8 is `--measure`, which now renders a website page at 375, 768 and 1440 px. The matching `selfCheck` verdicts and anti-slop criteria name the new rules. (#456)

## 0.546.0 — 2026-10-29
### Changed
- Hero page: every layout now has White and Vivid Pink only, and Vivid Pink is the default. The Accent surface is gone from all 14 layouts (the `--accent` classes are listed as removed, so screen-lint flags a page that still uses one). (#455)
- The five Gallery layouts (bento grid, masonry, carousel, marquee rows, tabbed images) gain a Vivid Pink surface on the DS Splash background, with the button on `secondary`, white carousel dots and white tabs, and it is their default. (#455)
### Fixed
- The Grid and List thumbnails on a Marketing layouts page now show each layout's default surface; before, every thumbnail rendered White. (#455)

## 0.541.0 — 2026-10-29
### Added
- Brand voice rules: rule 14.2 lets a retired phrase stay as a search keyword that a specific page or ad targets (page title, H1, URL, ad headline), never as a description of AhaSlides. The Google Ads landing page /features/interactive-presentation-tool/ is the example. (#450)
### Changed
- Brand voice rules, section 14: "interactive presentation tool" and "live audience engagement platform" join the retired wording table, and the copy lint (`retired-wording`) now catches them. A keyword-target page marks its lines with `ds-lint-allow: retired-wording (14.2, keyword target: ...)`.

## 0.540.0 — 2026-10-28
### Changed
- Marketing: the Header page is now Hero (`marketing/hero/`, `marketing/hero.json`). `marketing/header/` stays as a redirect to it, and `marketing/hero.md` and `hero.agent.json` replace the `header` feed files. The Navigation site header and the Page header layout keep their names.
- Hero: every layout that has a Vivid Pink state opens on Vivid Pink in the preview (the three heroes, the five multi-image heroes and Page header). The five Gallery layouts have White and Accent only, so they still open on White. The pasted code of the first tab stays the White version, so the HTML shown always matches its tab.
- Testimonials → Case study cards and Quote cards: the gap between the cards and the call to action is `--aha-space-48` (`--aha-space-32` on a phone), the same as Numbers, Features and FAQ. It was 112 px because the section's 64 px flex gap was added to the button's 48 px margin; the header now carries its own `--aha-space-64` bottom margin instead of the flex gap.
- Features: no layout has a Learn more link or button any more, including the three buttons under each item in Alternating with screenshots (kept: its Demo button) (Icon grid, Icon list with photo, Icon cards, Icon cards with side header, Tabs with screenshots, Compact tabs, Compact swipeable card scroller, Compact top three and See all features). The `aha-features__more` rules are gone, and the Feature card snippet in Cards loses its Learn more line too. Rule W15 no longer mentions a Features Learn more link.
- Hero: the Reassurance line switch from 0.527.0 now sits on seven heroes (Hero split, Hero stacked and the five multi-image heroes), as Hero card is removed.
### Removed
- Hero → Hero card (`aha-header-section-hero-card`): the layout is gone, with its Vivid Pink panel and email field. Its classes join the removed-layout list that screen-lint W1 checks. Hero split and Hero stacked still offer the Email form call to action.
- Revert: revert the PR; Hero card, the Header page name, the Learn more links and the 112 px Testimonials gap come back (#445)

## 0.539.0 — 2026-10-28
### Added
- `<aha-number-with-unit>`: `increase-label` and `decrease-label` set the stepper buttons' accessible names (defaults `Increase` and `Decrease`); `aria-label`, `aria-labelledby` or `label` now name the inner input. When a name is given the inner input is the one `spinbutton` and the host drops its role, so a screen reader announces it once; with no name the host stays the spinbutton as before. (#448)
### Fixed
- `<aha-number-with-unit>` unit text and `<aha-counted-textarea>` counter now use `--aha-text-secondary` (#4A4A4A, 8.9:1 on white, 8.3:1 on the read-only fill); before they used `--aha-text-placeholder` (2.84:1) and `--aha-text-tertiary` (3.45:1), below the 4.5:1 AA minimum. Token values are unchanged. The antd `textarea-counted.css` counter is not part of this change. (#448)
- Revert: revert the PR; it restores the grey unit and counter and the fixed English stepper labels (#448)

## 0.538.1 — 2026-10-28
### Changed
- CSAT: the chosen thumb is now drawn in the Button's Tertiary active ink (`--aha-text-link-hover`, #DB005B, 4.66:1 on white) on the accent fill, with or without `confirmation`; before, only a CSAT with `confirmation` showed a coloured thumb (colour-primary #E70E68, now aligned to the same token) and every other CSAT kept it dark. Hover on the chosen thumb keeps the same ink; focus ring, rest and disabled are unchanged (#447)
- Revert: revert the PR; it restores the dark chosen thumb and the colour-primary ink with `confirmation` (#447)

## 0.538.0 — 2026-10-28
### Added
- Eight plugin slide-type icons in the `slidetype` family: `slidetype-fill-in-the-blanks`, `slidetype-split-the-points`, `slidetype-drag-and-drop`, `slidetype-bubble-rush`, `slidetype-tournament-bracket`, `slidetype-radar`, `slidetype-calm` and `slidetype-push-race`. 24 px grid, 2 px round stroke, DS ink, registered through `node build-icons.mjs` (registry, `meaning.json` words, `lib/icon-names.js`, `lib/icons-registry.js`), so every flavour of the icon feed carries them (#435)
- Revert: revert the PR; it removes the eight SVGs, their `meaning.json` lines and the regenerated registry entries (#435)

## 0.534.1 — 2026-10-28
### Fixed
- `aha-chart`: moving the pointer between bars or columns hands the highlight straight from one to the next; the other bars no longer dim, reappear and dim again as the pointer crosses the gap. The highlight clears only when the pointer leaves the plot. (#443)
- `<aha-chart type="bar">`: the other rows now fade in and out over the same 0.2s transition as columns (`--aha-motion-mid`) when the highlight moves, instead of switching at once; the image, label and fill each carry the transition, and reduced motion still turns it off. (#443)

## 0.534.0 — 2026-10-28
### Added
- CSAT: an optional `feedback-hint="<text>"` shows a helper line under the feedback text box, beside the counter, reusing the text box's `info-message`; for example `What you write goes to the developer`. Not set, nothing changes. Changing or removing it updates the open popover (#446)
### Changed
- CSAT: the feedback popover now anchors to the whole thumbs group (Good, Not good and the Feedback button), so `feedback-placement="start"` and `"end"` line up with the group's edge instead of the Not good button's. The Good thumb joins the popover's trigger; the popover still opens only after the ratings that ask for feedback (#446)
- CSAT: while the feedback popover is open the thumbs' hover tooltips are hidden, so the Good tooltip no longer renders under the popover (#446)
- Revert: revert the PR; it removes the `feedback-hint` attribute and restores the popover's old anchor and the tooltips' behaviour while open (#446)

## 0.530.0 — 2026-10-28
### Added
- Logos: an optional "Trusted by teams at" label centred above the strip (new Label switch, `aha-logos__label`): the meta role of the type ramp (`--aha-size-default`, regular) in `--aha-text-secondary`, 32px above and 24px below. Off by default: the strip, its snippet and its tests are unchanged until the paragraph is added. `generate.mjs` takes a section-level `options` key (the same `data-choice` switches the layouts use) for single-block sections; the other Marketing pages' output is byte-identical (#432)
- Revert: revert the PR; it removes the `options`, `class` and label keys from `marketing/logos.json` and four small hooks from `generate.mjs` (`bakeMarketingOptions`, `expandMarketingData`, the preview bar and the code panes) (#432)

## 0.527.0 — 2026-10-28
### Added
- Header: an optional reassurance line ("Free forever. No credit card needed.") under the call to action on the eight heroes that hold the button in their copy block (Hero split, stacked, card and the five multi-image heroes), above the G2 row. New Reassurance line switch (Off / On), off by default; it reuses each layout's existing muted `__hint` style (meta role, secondary ink), so no new CSS or type-ramp line. Default snippets and every other marketing page are unchanged (#444)
- Revert: revert the PR; it removes the `data-choice="reassurance"` paragraph and the Reassurance line option from the eight layouts in `marketing/header.json` and two prose sentences (#444)

## 0.526.0 — 2026-10-28
### Added
- Cards: an optional New badge for the Template card (new snippet "Template card, New badge"). It sits in the cover's top-left corner and carries the DS Tag solid values (`--aha-color-primary` fill, `--aha-text-inverse` label at 4.51:1, 20px high, 12px semibold, `--aha-radius-xs`), bound to the same tokens because `<aha-tag>` is not a website component. Off by default: the Template card and the templates grid are unchanged. Website rule W14 names the badge label in the type ramp (#431)
- Revert: revert the PR; it removes one snippet and one highlight from `marketing/cards.json` and one sentence from the W14 type-ramp copies (`guidelines/website.json`, `anti-slop/criteria.json`, `agent/anti-slop/criteria.json`) (#431)

## 0.524.0 — 2026-10-28
### Changed
- Features: Alternating with screenshots and Alternating with mixed-size screenshots were the same layout, so they are now one, Alternating with screenshots, with an Image switch: Fill (the default; the screenshot fills its slot, `aha-features__photo--fill`) or Pink frame (every screenshot whole in a 4:3 Vivid Pink frame with the Splash, `aha-features__photo--pink-frame`). The "Fill the slot, or frame mixed sizes" rule is unchanged; the switch applies it to the whole section. Eleven layouts instead of twelve; the old `#alternating-mixed-screenshots` link lands on the merged layout.
- Marketing pages: a layout can list `formerSlugs`; each renders an anchor before the layout heading so an old link keeps working after a merge.
- Revert: revert the PR; Alternating with mixed-size screenshots comes back as its own layout (#430)

## 0.523.0 — 2026-10-28
### Changed
- Header: every layout has one button, the primary call to action. The white Learn more buttons and the Sign up with Google button on Split with form are gone.
- Header → Page header: its Get started button is always there; the Buttons switch is removed, so every Header layout has exactly one call to action (a button, or the email form on Hero split, Hero stacked, Hero card and Hero split form). On Hero split and Hero stacked the Call to action choice is now named Button.
- Header: no small label above any headline. The badge pill and the Badge switch on Split and Stacked are removed, with their `__badge` rules.
- Header → Hero image marquee and Gallery marquee rows: the Pause button is gone, like the Logos strip. The rows still pause while hovered or focused and stand still under reduced motion, in print and under `data-aha-motion="off"`. W9 and its criterion now say photo marquees carry no Pause button.
- Header → Gallery carousel: the Previous and Next buttons are gone, so every slider uses the same Carousel dots as Hero slideshow; swipe, scroll and arrow keys still move it.
- Header: on centred layouts the G2 stars and score line up on the left of the G2 block instead of each being centred.
- Header → Hero stacked, Gallery bento grid and Gallery tabs: the picture under the copy sizes to the window, so the section no longer needs a long scroll at 1440 × 900. Hero stacked's screenshot is never cropped: its width is `min(100%, clamp(300px, 100svh − 576px, 400px) × 16/9)`, all from `--aha-space-100` and `--aha-space-96`. The bento's height is `clamp(300px, 100svh − 384px, 500px)` and the tab photo's `clamp(300px, 100svh − 480px, 500px)`, both photos with object-fit cover. Phones are unchanged (full width). Other Header layouts already fit one window or, like Gallery masonry, must not crop.
- `lib/marketing-motion.js`: the carousel's `[data-aha-gallery-prev]` and `[data-aha-gallery-next]` handlers and the `data-aha-gallery="marquee"` Pause handler are removed, as no layout uses them any more; the marquee rows drop that attribute. A page that still has those buttons keeps them on screen, but they do nothing.
- Header → Hero card: it opens on Vivid Pink, so its Get started button now starts as the secondary Button with `surface="brand"` (white, readable on the pink) instead of a pink primary that vanished into the card. The White and Accent states still switch it back to the primary.
- Revert: revert the PR; the second buttons, badge, Pause buttons, carousel arrows, their script handlers and centred stars come back (#429)

## 0.522.0 — 2026-10-28
### Changed
- Numbers: three layouts instead of five, each with one button. Simple centred now carries three switches (Number style: Divided or Left aligned; Icon; Description) and replaces Simple with actions 01 (`actions-row`), which is Simple centred with Left aligned, Icon Off and Description On. Split image 02 gains a Vivid Pink background (`aha-numbers--brand`) and replaces Split image 02 brand (`split-image-brand`); its button turns secondary with `surface="brand"`, so it no longer disappears into the pink. The old layout links still land on the merged layouts.
- Numbers → Simple with actions 02: the secondary Demo button is gone; Get started stays.
- Numbers: the button comes after the numbers. Split image 02 now reads title, numbers, button in all three backgrounds (48 px above the button, 32 px on a phone). On Simple with actions 02 the button stays under the header beside the grid on wide screens, and follows the numbers once the columns stack (grid areas instead of a wrapper `div`). Simple centred already ended on its button.
- Numbers → Split image 02: the image sits edge to edge in its slot with no pale pink or white card around it; the `aha-numbers__card` rules are removed.
- Marketing pages: a layout can list `formerSlugs`; each renders an anchor before the layout heading so an old link keeps working after a merge.
- Revert: revert the PR; the five Numbers layouts, both buttons, the picture card and the button above the numbers come back (#428)

## 0.521.0 — 2026-10-28
### Changed
- Testimonials → Simple left aligned: the section has no button any more; it ends on the quote, name and role. Rule and criterion W18 list it as exempt from the one-call-to-action rule, beside the Logos strip. The unused `aha-testimonials__actions` rule is removed from the section CSS and from the website eval fixture `sections.css`.
- Revert: revert the PR; the Read customer stories button comes back under the quote (#427)

## 0.517.2 — 2026-10-28
### Fixed
- Marketing Header: the hero video slot no longer shows dark side bars on wide screens. The frame is 16:9 and narrows to fit the height cap, centred, instead of a full-width box letterboxing the clip (#442)

## 0.517.1 — 2026-10-28
### Fixed
- `aha-drawer` `placement="bottom"`: a tap on a header button (close, actions) on a touch screen no longer starts a swipe and is no longer swallowed; Esc and Tab only defer to a real popup (`aria-haspopup` or a combobox), so an open accordion inside the sheet no longer blocks them (#441)

## 0.517.0 — 2026-10-28
### Added
- Drawer (web component): `placement="bottom"` is a bottom sheet for a surface launched from a list of objects. Full width, a 48px gap above it (`--aha-drawer-top-gap`) that closes on click, 16px top corners, a 40 × 4 grab handle (`part="handle"`), slide-up with an upward shadow, and a full page with no gap or radius under 768px. Swipe down on the handle or header (touch and pen) closes it past 25% of its height or faster than 0.5 px/ms, otherwise it snaps back; `close` has a new `detail.source` of `"swipe"`. New `slot="subtitle"` under the title and `slot="actions"` between the title and the ✕, both hidden when empty and usable by side drawers too. `width` and `size` are ignored for bottom; an unknown placement keeps the right-side look.
- Drawer docs, OVERLAY-05 and its anti-slop criterion: side drawers stay `placement="right"`; a list-launched surface is the bottom sheet, never a fixed `div`. New pass and fail eval cases. workspace-app joins the consumer bump list (#436)
### Changed
- Drawer (web component): Esc and Tab now leave an open popup inside the drawer (an `aria-expanded="true"` trigger, or an open `aha-select`, `aha-dropdown`, `aha-menu` or `aha-popover`) and a key pressed in an overlay portalled outside it (an antd Modal or DatePicker) to handle their own keys, so Esc closes the menu, not the drawer behind it. This also applies to right and left drawers (#436)
- Revert: revert the PR; nothing renders `placement="bottom"` until an app asks for it, and an unknown placement falls back to the right-side drawer. The keyboard change is the only shared behaviour; reverting it restores Esc closing the drawer first (#436)

## 0.509.1 — 2026-10-28
### Fixed
- Header and Footer banner: every Button on a Vivid Pink surface (the Vivid Pink state of the nine Hero layouts and Page header, and the Footer banner) now carries `surface="brand"`, so its keyboard focus ring is white and reads on the pink. The Header code panes show `surface="brand"` in the Vivid Pink state only; the live preview sets it when the state is switched. State hooks `data-surface-<state>` sit next to `data-variant-<state>`.
- Revert: revert the PR; the Buttons go back to the Vivid Pink focus ring, which disappears on pink (#426)

## 0.509.0 — 2026-10-28
### Added
- Button: `surface="brand"` for a Button on a Vivid Pink band (marketing hero, footer banner). Keyboard focus draws a white ring (`--aha-white`) outside a Vivid Pink gap (`--aha-vivid-pink-100`), 4.51:1 against the pink, in place of the Vivid Pink ring that vanished there. It sets `--aha-button-focus-ring` and `--aha-button-focus-gap` on the host, so a page rule on the element still wins; fill, border and label are unchanged (#398)
- Revert: revert the PR; it removes one CSS line in `lib/aha-button.js`, the `surface` row and Focus sentence in the Button contract, and the test (#398)

## 0.508.1 — 2026-10-28
### Fixed
- CSAT: with `feedback-on="any"` and `feedback-button`, a thumbs-up after using the Feedback button now shows `feedback-placeholder` in the popover instead of `feedback-button-placeholder`; the React, Vue and preview snippets now show `feedback-on` and `confirmation` (#425)
- Revert: revert the PR; no contract or API change (#425)

## 0.508.0 — 2026-10-28
### Added
- Icon `system-youtube-logo`, the one-colour Phosphor bold glyph that completes the social set (`system-instagram-logo`, `-linkedin-logo`, `-facebook-logo`, `-reddit-logo`, `-whatsapp-logo`).
- Colour rule 2.6a: social-media links (follow us and join us rows, footers, share links) use the one-colour `system-<brand>-logo` glyph at currentColor, never a greyscale or filtered copy of the colour brand logo, and no brand colour on hover. Rule 2.6 stays for third-party tool logos. Also in `AGENTS.md`.
- Revert: revert the PR; one icon file and meaning entry, one rule in `brand/colour-rules.json` and one line in `AGENTS.md` (#421)

## 0.507.0 — 2026-10-28
### Added
- Website > Marketing > Header: five multi-image heroes — fanned photo stack (`aha-header-section-hero-photo-stack`), bento collage beside the copy (`aha-header-section-hero-bento-collage`), photo marquee under centred copy with a Pause button (`aha-header-section-hero-image-marquee`), crossfading slideshow with dot controls (`aha-header-section-hero-slideshow`) and floating framed photos either side of the copy (`aha-header-section-hero-floating-images`). Each ships White, Accent and Vivid Pink states (#394)
- Website > Marketing > Header: five gallery layouts under a centred page header — Gallery bento grid (`aha-header-section-gallery-bento`), Gallery masonry (`aha-header-section-gallery-masonry`), Gallery carousel with arrows and dots (`aha-header-section-gallery-carousel`), Gallery marquee rows with a Pause button (`aha-header-section-gallery-marquee-rows`) and Gallery tabbed images (`aha-header-section-gallery-tabs`). Each has White and Accent backgrounds (#394)
- Website > Marketing > Features: Sticky stack (`aha-features--sticky-stack`), four white step cards that stick near the top of the screen and slide over each other as the page scrolls; pure CSS, no script (#394)
- `lib/marketing-motion.js` arms `data-aha-gallery` slideshows, carousels, tabs and marquees: keyboard-reachable controls, nothing autoplays unless `data-aha-autoplay` is set, and all motion stops under reduced motion, `data-aha-motion="off"` and print (#394)
- A Marketing page may list `previewModules` to load extra scripts into its docs previews (#394)
### Changed
- Website guideline and judge, W6: one narrow exception for photos (never screenshots) in the Header's multi-image heroes and Gallery layouts and the Features Sticky stack — the photo stack and floating images may tilt a photo in the photo frame (8 px white border and 1 px ring, no shadow), and bento, collage and masonry cells may differ in size or ratio and fill with `object-fit: cover` (#394)
- Website guideline and judge, W9: the photo marquees (Hero image marquee, Gallery marquee rows) may loop like the Logos strip, keeping their pause while hovered or focused, their Pause button and their stop under reduced motion, print and `data-aha-motion="off"`; at most one looping photo band per page, never next to the Logos strip (#394)
- Header guidance: a Photo frame point records the frame rule — 8 px white border, `--aha-radius-xl` corner and 1 px ring in the layout's frame colour, no drop shadow; Layout by page goal and One moving band per page cover the Gallery layouts (#394)
- Revert: revert the PR; the W6 and W9 edits in `guidelines/website.json` and `anti-slop/criteria.json` (and its generated `agent/` copy), the five multi-image heroes and five Gallery layouts in `marketing/header.json`, one new layout in `marketing/features.json`, and an appended block at the end of `lib/marketing-motion.js` — the existing Header layouts are untouched (#394)

## 0.506.0 — 2026-10-28
### Added
- CSAT: two opt-in attributes so the presenter can collect more slide-type feedback. `feedback-on="any"` (default `down`) also opens the feedback popover after a thumbs-up, once per rating, and the `feedback` event then carries rating `up`. `confirmation="<text>"` shows a "received" line inline beside the thumbs (under them with `layout="stacked"`) once rated and again after a feedback Send, in a `role=status` live region, and draws the chosen thumb in colour-primary ink (#424)
- Revert: revert the PR; both attributes are opt-in, so a CSAT that sets neither renders and behaves as before (#424)

## 0.505.0 — 2026-10-28
### Added
- Website > Marketing > Comparison table: a new section page with one comparison table in five forms — two, three (with or without a highlighted column), four and five compared columns beside a feature column (`aha-comparison`). Grouped rows under a group heading, tick, cross or short text cells, and the Pricing Large table's highlighted-column outline with a Recommended tag. On a phone two and three columns stay a table; four and five scroll sideways with the feature column held in place (#395)
### Changed
- Website guideline and judge, W1: Comparison table joins the list of DS Marketing sections a page band may be (#395)
- Website guideline and judge, W8: one exception to no horizontal scroll — a Comparison table with four or five compared columns scrolls sideways inside its own table frame on a phone, feature column sticky, while the page never scrolls; the table's `ds-lint-allow` now cites W8 (#395)
- Revert: revert the PR; it adds `marketing/comparison.json`, its test and a gutter test entry, and the W1 and W8 edits in `guidelines/website.json` and `anti-slop/criteria.json` (with its generated `agent/` copy) (#395)

## 0.503.3 — 2026-10-28
### Changed
- All six file-type icons now use stroke glyphs: `filetype-presentation`, `filetype-survey`, `filetype-course`, `filetype-lesson` and `filetype-report` reuse `system-presentation-chart`, `system-form`, `system-book`, `system-file-text` and `system-chart-bar`, and `filetype-knowledge-base` is a new stroke bookshelf (narrow book, banded book, leaning book) drawn as the stroke version of the original solid glyph; the solid blobs are gone and names and meaning are unchanged (#422)
- Revert: revert the PR; six SVGs under `icons/svg/filetype/`, regenerated registry and the pairs in `icon-duplicates.intentional.json` (#422)

## 0.503.2 — 2026-10-28
### Changed
- Website rule W6 and its anti-slop criterion judge image size and ratio by the visible UI, not the file: a screenshot padded, letterboxed or placed on a plain canvas to match other files counts at its own size and ratio, so mixed-size screenshots padded to one file size need the Vivid Pink frame. An image never carries its own background margin; export each screenshot tight to its UI. The Features "Fill the slot, or frame mixed sizes" note says the same. Website eval 29 (fail) added for landscape tab screenshots of different sizes padded to one canvas (#423)
- Revert: restore the previous W6 text in `guidelines/website.json` and `anti-slop/criteria.json`, and remove eval 29 and `fixtures/fail-w6-padded-screenshots` (#423)

## 0.502.0 — 2026-10-27
### Added
- Colour rule 6.8 (product app only): at rest, Vivid Pink fills only the primary button of each region; text, borders and icons stay ink, and pink appears on hover, focus or selection. Rules that name their own pink (text links 6.6 and 6.7, tags, charts, logo, illustrations, focus ring, chat launcher, selected or on states, the one 5% highlighted panel of rule 3.7, and fills and marks a DS component ships at rest from its own contract) are listed as exceptions. Colour anti-slop criterion C9 and evals 13 (fail) and 14 (pass) added to match (#420)
- Revert: revert the PR; the change is one rule in `brand/colour-rules.json`, one criterion in `anti-slop/criteria.json` and two evals (#420)

## 0.501.0 — 2026-10-27
### Fixed
- The pill is back on the presenting canvas too. The canvas kit badge (`.canvas-lib .badge` in `canvas/canvas.css`) is `var(--aha-radius-pill)` again instead of 4px, the Canvas guideline and guide say avatars, dots, chips, badges and bar tracks may be fully rounded again, the canvas anti-slop evals and fixtures read as before 0.441.0 (999px bars and badges, 50% marks), and the canvas-only pill check in `standards.mjs` and the canvas pill rule in screen-lint are removed. `--aha-radius-pill` (999px) stays the one token. (#410)
- Marketing Header: the Hero split and Hero stacked badge is a pill again (`var(--aha-radius-pill)`), as every Header badge was before 0.441.0; it stayed at 6px when the Header layouts were merged into five. An audit of every radius against 0.440.0 found no other change: rounded rectangles keep their radius, and only what was fully round before is fully round again. Revert: revert the PR (#410)

## 0.498.1 — 2026-10-27
### Fixed
- `aha-input` and `aha-button` keep their `ElementInternals` only when it has the form API (`setFormValue`); jsdom's partial internals is treated as none, so `form` and `labels` fall back and `aha-input` no longer throws "this._internals.setFormValue is not a function" in consumer unit tests. Browsers are unchanged. No API change. Revert: revert this PR. (#419)

## 0.498.0 — 2026-10-27
### Changed
- `<aha-chart type="bar">`: new row layout. The label (one line, ellipsis, at least 16px clear of the value) and the value sit on one line above the bar, the track spans the row, and the image (or placeholder tile) moves to the end of the row. The label-to-bar gap goes from 4 to 8px (`--aha-space-8`) and the bar from 38 to 34px (28 in a dense chart), so the row and image tile stay 68px. In the Ranking variant (`sort="desc"`) the rank number takes the `<aha-leaderboard>` rank chip: a 32px neutral circle on the track colour with a 16px semibold tabular number, centred on the label line; the image tile grows with that line so it still lines up. Bar and column labels (stacked column too) go up one size, to `--aha-size-xl` (20px) (#412)
- `<aha-chart type="bar">`: when any option has an image, every row keeps the image column and an option without one shows a placeholder tile (`system-image-square` glyph on the track colour), so all bars start at the same x and stay comparable. Charts with no images are unchanged; column charts were already aligned (#412)
- `<aha-chart type="column">`: when the columns do not fill the width (two to four on a 16:9 stage), they sit together in the centre with the label-width slot between them, instead of spreading to the edges (two columns were 506px apart on a 1280 stage, now 172px); stacked columns keep their layout (#412)
- Charts docs page: every chart case sits in a 1280 × 720 stage frame at 1:1 (slide surface, 48px stage padding), scrolling inside its own container on a narrow viewport; new column case "Two options", new bar cases "Some without image" (#412)
- Revert: revert the PR; the change sits in `BarRenderer.draw` and the `.bar-*` and `.col-label` rules in `lib/aha-chart.js`, plus `parts/chart.preview.html` (#412)

## 0.497.2 — 2026-10-27
### Fixed
- `aha-input`: the `labels` getter falls back to an empty list when the environment's `attachInternals()` has no `labels` (jsdom), so `_syncName` no longer throws "this.labels is not iterable" in consumer unit tests. No API change. Revert: revert this PR. (#418)

## 0.497.1 — 2026-10-27
### Changed
- The Leaderboard docs page moves out of the global Components area into the Canvas Library: `contracts/leaderboard.json` gains `libraryArea: "canvas"`, so `/leaderboard/` opens with Canvas Library active and no Components sidebar, the docs search files it under Canvas Library, and `llms.txt` lists it under "Canvas and Audience Library components" instead of "Components" (it is also out of the `design.md` component list). The Canvas Library and Audience Library Leaderboard sections carry a "Full Leaderboard docs" link to `/leaderboard/`, which keeps its URL. The component and its API are unchanged. (#417)
### Fixed
- The Canvas Library Leaderboard demo fills the deck width; it had shrunk to its scores inside the wrapping deck row. (#417)

## 0.497.0 — 2026-10-27
### Changed
- Websites → Features: in the split layouts (`icon-list-photo`, `tabs-screenshots`, and an alternating section with a single row) the section button sits in the text column under the text, left aligned with it (`aha-features__column` and `aha-features__cta--start`), even under a centred heading, instead of centred under the whole row. Rule W18 says so.
- Websites → Testimonials: at most three testimonial or case cards per section, and quotes of similar length (the longest within about 1.5 times the shortest, none over 160 characters); the Quote cards sample's long middle quote is trimmed. Rule W19 and the Testimonials page carry both.
- Websites → new tab: the section link-out buttons (Read customer stories, Read the docs, and Browse all templates, See all integrations) open in a new tab with `rel="noopener"` and visually-hidden "(opens in a new tab)" text, Sign up and the hero's primary call to action stay in the same tab (W15, W18). In the Footer every link that leaves AhaSlides (the three G2 badges that had no `target`, the Training Magazine Network and DMCA badges, System status, the social channels) opens in a new tab with `rel="noopener"` and a new-tab cue in its label. Revert: revert this PR; no API change. (#357)

## 0.494.0 — 2026-10-27
### Removed
- No section on a website page carries an eyebrow (the small label above a heading, hero included): the Features, Numbers, Pricing and Header section layouts lose their `__eyebrow` element and CSS, and website rules W14 and W17 now say a heading block is the h2 and its lead. Card category labels (`aha-marketing-card__eyebrow`) stay. (#414)
### Added
- `screen-lint --surface=website` fails a page on four more checks: a section eyebrow (W14, W17), three white content bands in a row or two coloured bands touching (W5), page CSS that overrides a Marketing section's padding, margin or gap (W2), and a class of a layout the DS has removed (W1, list derived from release history in `marketing/data/removed-layouts.json`). (#414)
- Website eval fixture `fail-w14-eyebrow`. (#414)
- To revert: revert this commit; the removed eyebrow markup returns with it and the lint checks go away.

## 0.491.0 — 2026-10-27
### Added
- `<aha-leaderboard>`, one ranked list for the slide canvas and the audience phone: neutral rank circle, a bar per row in the deck palette colours (row n takes colour n and its ink) inside a full-width track, the score with its unit and the points gained, an optional heading with a player count, a stub for a zero score, an opt-in trophy, ties ranked 1, 2, 2, 4, every participant listed, the list scrolling inside the board with the heading fixed, on the phone the participant's own row marked with a plain "(you)" after the name and scrolled into view (never on the canvas, which everyone sees); text meets WCAG AA 4.5:1 against its composited background, teams, empty and loading states, and a row slide with score count-up (none under reduced motion); the audience phone shows row text at the body default size and draws no outline round the own row; a bar edge that falls mid-name splits the name between the palette ink and the deck ink; themed only by `--aha-deck-*` tokens; the bars follow the deck palette on both surfaces (`applyCanvasDeck` with `palette: xprops.presentationColorPalette`, `applyDeck` from `slide.presentationColorPalette`), falling back to the accent only where a deck has no palette, and the element re-reads the palette when the host applies the deck after the tag has loaded; with `bar="false"` the name is drawn whole in the deck ink; the canvas library snippet passes the palette and the HTML snippet shows the one-tag `lib/canvas.js` / `lib/audience.js` import (#390)
- Revert: revert the PR; a new component, nothing else changes (#390)

## 0.490.0 — 2026-10-27
### Added
- `applyDeck` (the audience phone) writes `--aha-deck-palette-<n>` and `--aha-deck-palette-<n>-ink` for each colour of `slide.presentationColorPalette`, the same pairs `applyCanvasDeck` writes (1-based, up to 24, the ink `#1A1A1A` or white by contrast); the pairs come from one shared `paletteVars` in `lib/deck.js`, so the canvas and the phone cannot drift. Without a palette nothing is written
- Revert: revert the PR; additive, no existing token changes (#391)

## 0.489.0 — 2026-10-27
### Added
- `<aha-question-list>` host API, so a slide type's settings use the list instead of hand-building it: `notices` (InfoBoxes with links that open a question), `accordion`, a cancelable `question-toggle` event, `setQuestionOpen(id, open)`, a `question-leave` event, `change` `detail.edit` naming each edit, `singlecorrect`, `multiline` (a 1 to 3 row prompt), `promptmaxlength` / `optionmaxlength`, per-question `current` and `untitled`, the `markAsCorrect` and plural `countZero` / `countTwo` / `countFew` / `countMany` strings, `testid` hooks and `data-question-id` / `data-option-id`. Every one is opt-in; without them the list behaves as before (#397)
### Changed
- `<aha-alert>` and `<aha-info-box>`: a plain `<a href>` written in the message is an inline text link: inherits the message size, weight 400 and line height, no padding, the DS text-link exactly as on white (Vivid Pink `--aha-text-link`, no underline at rest, underline and `--aha-text-link-hover` on hover and focus, the Button focus ring). Vivid Pink on the alert grey is 4.06:1 and on the branding fill 4.16:1: a recorded AA exception for these links only, colour rule 6.7 (#397) Hosts never put an `aha-button` in the sentence. `inlineLinkCss(selector)` is exported from `aha-alert.js` for hosts that wrap the message in their own element (#397)
- `<aha-question-list>` `notices`: the question links are now that inline `<a href="#<question id>">` (still open and announce the question, keyboard reachable) instead of `aha-button variant="link"`, so they no longer enlarge the first line or render black (#397)
- Setting `questions` again with the same question and option ids in the same order now updates the list in place, so focus and the caret survive a host that writes every edit back (#397)
- `<aha-question-list accordion>`: when a host writes back several open questions, only the first stays open, so at most one is open as the contract says
- llms.txt: a DS gap is never a ds-lint-allow reason; check the component at the latest release, bump the pin, and add what is still missing to the DS (#397)
- Revert: revert the PR; the changes sit in `lib/aha-question-list.js`, `lib/aha-alert.js`, `lib/aha-info-box.js`, their contracts, the feedback guideline and one llms.txt line in `generate.mjs` (#397)

## 0.486.0 — 2026-10-27
### Added
- Empty state guideline (`guidelines/empty-state.json`, Patterns badge): the full pattern (an `empty-*` spot illustration, a semibold title, one or two short sentences, at most one action, centred) at page scale (art 128, 16 px gaps, 18 px title) and panel scale (art 100, 144 px padding, 16 and 8 px gaps, 16 px title), when to use plain `<aha-empty>` instead (table bodies, lists, dropdowns, widgets; a card under 240 px takes the compact scale), copy rules, do and don't, and "no content is never an error". Built from the three approved Reports states; listed in `guidelines.llms.txt`, the guideline agent feed and the product route
- Eight illustrations in the `empty` family: `empty-report`, `empty-participants`, `empty-feedback` from the approved Reports states, and `empty-sessions`, `empty-slides`, `empty-insights`, `empty-leaderboard`, `empty-responses` drawn in the same flat pink-tint style for the other Report empty states (33 in the registry, up from 25)
### Changed
- Illustration, Empty, UX writing and Shared components prose point at the Empty state guideline; the Illustration contract counts say 33
- UX writing UXW-6 now says an empty state has at most one next action, matching the Empty state guideline; its composed-of list points at `empty` instead of a missing empty-state component
- A guideline can set `patternsNav` to list itself, and render, under the Patterns sidebar (group "Composition guides"); the Empty state guideline does, and its panel padding is `calc(var(--aha-space-80) + var(--aha-space-64))` so no value is off the token scale
- Empty state guideline also has a compact scale (art 64, `--aha-space-24` padding, 14 px title, 12 px body, no action) for a card under 240 px whose content is the empty thing, and a repeated-item caption rule: a small item repeated per slide or row shows a plain one-line caption ("No answer"), never the pattern (EMPTY-12, EMPTY-13)
- Revert: revert the PR; a new doc page and eight additive illustrations, no existing name or value changes (#388)

## 0.484.0 — 2026-10-27
### Added
- Docs site, Websites > Sections: the Header, Features, Pricing, Numbers, Testimonials and Cards pages open in a Grid view, a three-column gallery of live thumbnails (two columns on a tablet, one on a phone) captioned "layout name · page name", with a Grid / List switch and a search box that filters by layout name and "Use for" text. Clicking a card switches to List view at that layout's `#<slug>` anchor; a URL with a hash opens in List view, and the last choice is remembered per browser. List view is the previous page unchanged. Pages with fewer than two layouts are unchanged. Revert: revert the PR; the change is the `sectionGallery*` functions in `generate.mjs` plus one hook in each of the two marketing page renderers. (#409)
### Fixed
- `aha-segmented`: the selected pill is re-measured when the segments or the track resize (a font that loads late no longer leaves it narrower than its label, which clipped Grid to Gri at 375px). Revert: revert the PR; the `_observeSizes` and `_placeThumb` methods in `lib/aha-segmented.js`.

## 0.482.0 — 2026-10-27
### Added
- `--aha-radius-pill` (999px) is back in the foundation tokens, and the pill shape is back outside the presenting canvas: the components, contracts, guidelines, audience kit, marketing sections and screen-lint scale that 0.441.0 moved off the pill use it again. The switch track is `var(--aha-radius-pill)` like the others. The deck tokens and the canvas kit stay pill-free, and `standards.mjs` still fails a pill radius in canvas sources. (#407)

## 0.479.0 — 2026-10-27
### Changed
- Website > Marketing > Header: 24 layouts down to 5, one per structure: Hero split, Hero stacked, Hero card, Hero split form and Page header. Layouts that differed only by colour, alignment, picture or call to action are now switches on the one layout: every layout has a White / Accent / Vivid Pink surface switch; Hero split adds Image (Inset, Bleed), Call to action (Buttons, Email form) and Badge; Hero stacked adds Alignment (Centre, Left), Call to action and Badge; Page header adds Alignment (Left, Centre, Space between), Buttons and Tabs. Merged: Hero Pink, Hero Pale Pink, Hero split image 01, 03 and 05, Hero screen mockup 02 and 04, Hero iPhone mockup 03 and Hero card mockup 07 into Hero split; Hero Pink Vertical, Hero Pale Pink Vertical, Hero screen mockup 01, 03 and 05, Hero simple text 01 and Hero card mockup 08 into Hero stacked; Hero color card 04 is Hero card, Hero split form 01 is Hero split form; the six page headers are Page header. Class names change to `aha-header-section-<layout>`; pasted copies of the old classes keep working where they are. The Video slot moves to Hero stacked; the G2 reviews row stays on the three heroes. Choosing a header, the website guideline W2 and W5 sources follow.
- Website composition eval fixtures: the hero in every fixture page is now Hero split on its Vivid Pink surface (`aha-header-section-hero-split--brand`) instead of the removed Hero Pink, with `fixtures/sections.css` carrying the Hero split CSS; the good-control expected output names it.
- The Header previews fit their section: the preview box is as tall as the section (up to the old 640px cap) instead of a fixed 640px, so short layouts no longer sit above a blank area (a page header preview drops from 630px to 227px).
### Added
- `generate.mjs`: an optional `options` list on a marketing layout (each choice either adds a `--<value>` modifier or keeps the elements marked `data-choice="<value>"`), rendered as switches beside the surface switch, with one code tab per choice and the choices in the `.md` and `.agent.json` feeds; and an optional page-level `previewFit`. Pages without them render byte-identically.
- Revert: revert the PR; `marketing/header.json`, the `options` and `previewFit` branches in `generate.mjs` and two source lines in `guidelines/website.json`, the eval fixture heroes and `fixtures/sections.css` (#399)

## 0.472.0 — 2026-10-27
### Changed
- Website > Marketing > Features: the Compact tabs layout puts the Create your quiz free button in the text column of each panel, under Learn more and left aligned, instead of centred under the whole section. Uses the `aha-features__column` and `aha-features__cta--start` classes. (#406)

### Removed
- Website > Marketing > Features: five near-duplicate layouts, 16 down to 11. Compact: accordion beside one image and Compact: pick from a list (use Tabs with screenshots or Compact tabs), Feature card row with 3 cards (use Icon cards), Icons around a results screenshot (use Icons around a phone screenshot), Alternating with portrait screenshots (use Alternating with mixed-size screenshots; the portrait framing rule is unchanged). Revert: restore the five layouts from `marketing/features.json`. (#406)

## 0.455.1 — 2026-10-27
### Fixed
- `aha-checkbox`: with a multi-line label the box stays on the first line (centre of line 1) instead of floating to the middle of the label. Single-line rendering, and a checkbox with no label, are unchanged.
- Revert: revert the PR; the change is confined to `lib/aha-checkbox.js` and `contracts/checkbox.json` (#403)

## 0.455.0 — 2026-10-27
### Changed
- Marketing motion: parallax now moves the picture inside its frame instead of sliding the frame. The picture is drawn 112% of the frame, drifts at most 6% of the frame height (never more than 48 px) and is clipped by the frame, so the frame's box, radius and position stay still. A picture drifts only when it sits in an `aha-features__frame`, `aha-testimonials__frame` or `aha-numbers__frame`; screenshots get no frame wrapper and never drift. (#365)
- Marketing motion: the same framed picture now has an entrance as it scrolls into view. It fades in and settles from 1.08x down to its parallax scale, a beat after its row's reveal, on `--aha-motion-viz-enter` and `--aha-ease-out`, composed with the parallax in one transform inside the still frame. Off under reduced motion, `data-aha-motion="off"` and print. (#365)
- Features: new `aha-features__frame` clipping wrapper, used by Icon list with photo.
- Testimonials: the Simple left aligned photo sits in an `aha-testimonials__frame` wrapper (was a bare `<img>`); Numbers split-image: the image sits in an `aha-numbers__frame` inside the card. A page with the old markup simply does not drift.
Revert: restore `lib/marketing-motion.js`, `marketing/testimonials.json` and `marketing/numbers.json` and the wording in `guidelines/website.json` and `anti-slop/criteria.json`.

## 0.451.0 — 2026-10-27
### Added
- Icon library: `system-ai-credit`, a circle with a four-point spark, for AI credit usage and balances. Same stroke style as the other `system-*` glyphs; no existing icon changes
- Revert: revert the PR; one new SVG and its meaning words, nothing else references it (#400)

## 0.444.0 — 2026-10-27
### Added
- Colour rules v24: rule 2.1 allows the black logo and the black Splash (both #1A1A1A) for one-colour print on white only; new rule 2.11 and a Logo library section for the AhaSlides × Partner co-brand lockup (order, ×, spacing, sizes, greyscale at rest, white on Vivid Pink); new rules 4.10 and 4.11 for photography (real moments and relaxed portraits; avoid staged shots and stiff portraits) (#404)
- `aha-tag` `color="solid"`: a Vivid Pink fill with a white label (4.51:1), for a tag on white or on Vivid Pink at 5%. This is a visible addition to the Tag component (#404)
### Changed
- Rule 4.6 covers Vivid Pink at 5% surfaces and forbids Vivid Pink text on them (4.16:1); the Tag contract now states what `color="primary"` already renders, a black label on the 5% fill (#404)
- The contrast table names the app's light grey as #F7F7F7 (4.21:1 with Vivid Pink), not #FAFAFA (#404)
- `ahaslides-logo-black.svg` is #1A1A1A, the same black as `thesplash-black.svg` (was #000) (#404)
- `--aha-font-display` and `--aha-font-secondary` are deprecated aliases of Plus Jakarta Sans (were Nunito and Nunito Sans, never loaded); the canvas and audience library headings use `--aha-font-product` (#404)

## 0.443.0 — 2026-10-26
### Added
- `aha-input` is form-associated: its value submits under `name`, form reset restores the initial value, a disabled fieldset disables it, and Enter calls the form's `requestSubmit()` like a native text input, with a native default `<button>` or `<input>` as the submitter, deferred by one task so a host-level Enter keydown listener can veto it with `preventDefault()` (skipped for a disabled or loading default button, and for several fields with no submit button).
- `aha-input` `label` attribute: a visible label rendered as a real `<label for>` to the inner field; an external `<label for="host-id">` now focuses the field and names it.
- `aha-input` `aria-controls`: resolved to element references on the inner field where the browser supports ARIA element reflection (Chrome, Safari), so a field can point at a light-DOM results list.
### Fixed
- `aha-select`: Escape on the trigger closes the open list and keeps focus on the trigger, as a native select does; Escape from the list or the trigger no longer reaches a surrounding modal or drawer while the list is open, and does nothing when the list is closed.
- `aha-drawer` and `aha-audience-modal`: Escape pressed inside an open `aha-select` closes only the list, not the surrounding drawer or modal.
- `aha-button`: `aria-expanded`, `aria-controls`, `aria-pressed` and `aria-haspopup` on the host are copied to the inner button and follow later changes, so a disclosure toggle built on it announces open and closed.
- Revert: revert the PR; the input changes are additions in `lib/aha-input.js` and its contract, the select and button fixes are small additions in `lib/aha-select.js` and `lib/aha-button.js` (#393)

## 0.441.0 — 2026-10-26
### Removed
- **Breaking:** the `--aha-radius-pill` token (`radius.pill`, 999px) and the pill shape. AhaSlides has no pill: a true circle (avatar, dot, radio mark, slider thumb, spinner, count disc) is `border-radius: 50%`; every elongated shape (badge, count bubble, chip, tag, switch track, progress and slider tracks) takes a radius from the 4 · 6 · 8 · 12 · 16 scale. Consumers that read `--aha-radius-pill` fall back to their own value: replace it with `50%` or a scale token (#337).
- `<aha-image radius="pill">`: the option is gone, an unknown value keeps the default 8px frame (#337).
### Changed
- Components re-shaped: Badge count bubble 4px, Progress / Countdown / Uploader / background task tracks 4px, Stat tile fall chip 4px, Switch track 6px, tooltip help trigger 4px; avatars, dots, radio-like marks, thumbs and spinners are 50% circles. Skeleton `round` now softens corners to `radius-lg` (12px) and leaves the avatar a circle (#337).
- Audience and canvas kits, Marketing sections (Cards, FAQ, Header badges, Pricing slider) and the docs search chips follow the same rule; the Foundations Radius page, `design.md` and the canvas / audience / settings / feedback / report-image guidelines say there is no pill shape (#337).
- `standards.mjs` fails a 999px radius and any `--aha-radius-pill` reference in component source (#337).
- `screen-lint` fails a 999px or 9999px `border-radius` as `radius-off-scale` (#337).

## 0.437.0 — 2026-10-26
### Added
- `aha-setting-row` and `aha-settings-item`: a `badge` slot for a New or Beta tag (a DS `<aha-badge kind="new|beta">`). It sits in the label line after the "?" help or the locked crown, never beside the control; works inline and stacked, locked and unlocked. A stacked row's full-width rule now applies to the control slot only (#392)
### Fixed
- `aha-paywall`: only one upgrade popover is open at a time; opening any paywall (hover, focus, click, or the disabled control of a locked setting row) closes the one that was open (#392)
- `aha-paywall`: the first open no longer slides sideways. The align set just before the first open made the horizontal offset glide from its stale value (about 166 px on a start-aligned popover); the offset now sits in the non-animated translate property, so every open is a 4 px vertical lift (#392)
- Revert: revert the PR; the badge slot is additive in `lib/aha-setting-row.js` and `lib/aha-settings-list.js`, the paywall fixes are inside `lib/aha-paywall.js`, no existing API changes (#392)

## 0.434.0 — 2026-10-26
### Fixed
- `<aha-button>` keyboard focus is now an outline, a 2px solid ring 2px outside the button (`--aha-button-focus-ring`), with the gap still a box-shadow (`--aha-button-focus-gap`). The ring used to be a box-shadow, the same property as the elevation, so a box-shadow a consumer put on the button (a `::part(button)` rule built on `--aha-button-elevate-secondary`, for example) replaced it and a Tab-focused secondary button showed no ring. `secondary-deck` and `tertiary-deck` now draw the same ring instead of the browser's `outline:auto`. Default look, hover and press are unchanged; `--aha-button-focus-outline` and the new `--aha-button-focus-outline-offset` re-point the outline. (#372)
- The Button contract's Focus row and the deck variants' rows (and the audience tertiary-deck entry) describe the outline ring; the deck variants no longer say "the browser's own focus ring".
- `<aha-audience-submit>` keeps its focus ring 1px off the button (`--aha-button-focus-outline-offset:1px`), so it looks as before. The Button contract's hooks paragraph lists the new default outline and `--aha-button-focus-outline-offset`.

## 0.417.1 — 2026-10-26
### Changed
- `system-bug` redrawn after the Lucide bug icon (ISC, credits in `icons/svg/system/LUCIDE-CREDITS.md`): rounded head with two antennae, split body, three legs a side. Same name and size. (#402)

## 0.417.0 — 2026-10-26
### Added
- Icon library: `system-bug`, a beetle with antennae and legs, for reporting a bug or giving feedback. Same stroke style as the other `system-*` glyphs; no existing icon changes. No `-filled` pair: `system-chat-*` and the rest of `system-*` have none
- Revert: revert the PR; one new SVG and its meaning words, nothing else references it (#401)

## 0.403.1 — 2026-10-26
### Changed
- Website > Marketing pages: prose longer than about two lines is a closed disclosure with its heading still visible (Choosing a header, Which is which, video slot, Composed of, Details, and any long layout or card summary). Native `<details>`, keyboard accessible, opens when a link targets its anchor. The `.md` and llms feeds keep the full text.
- Revert: revert the PR; only the docs generator changed, no component or contract (#396)

## 0.396.0 — 2026-10-26
### Added
- Website > Marketing > Features: five Compact layouts that keep the section within one screen (about 560 to 800 px at 1440): accordion beside one image (`aha-features--compact-accordion`), tabs over one screenshot with a centred tab row (`aha-features--compact-tabs`), swipeable card scroller (`aha-features--compact-scroller`), pick from a list (`aha-features--compact-master-detail`) and top three with a See all features button (`aha-features--compact-see-all`). 48 px top and bottom padding on the shipped side gutters, the shipped closing call-to-action row, no intro sentence under the title, closed content stays in the HTML (#386)
- Revert: revert the PR; five new layouts in `marketing/features.json`, the 11 existing layouts are untouched (#386)

## 0.395.0 — 2026-10-26
### Added
- `applyCanvasDeck` takes an optional `palette` (the deck's `presentationColorPalette`) and writes `--aha-deck-palette-<n>` (the colour) and `--aha-deck-palette-<n>-ink` (`#1A1A1A` or white, whichever contrasts more, AA 4.5:1) for each colour, 1-based, up to 24; a slide type styles a palette container with tokens only. Without `palette` nothing changes
- `readableTextInk` is exported from the canvas and audience entries (`lib/canvas.js`, `lib/audience.js`)
- Revert: revert the PR; additive and opt-in, no existing caller changes (#387)

## 0.391.0 — 2026-10-24
### Added
- `<aha-canvas-play>`, the centred Play control for a slide canvas: a flat disc on `--aha-color-primary` with the white `system-play` glyph, sizes `md` (48), `lg` (64, default) and `hero` (96), the deck focus ring, no shadow; registered in the canvas bundle (#385)
- Revert: revert the PR; a new component, nothing else changes (#385)

## 0.390.0 — 2026-10-24
### Added
- Question list: `strings` (property or JSON attribute) translates every built-in string (count, Add question, Question, Options, Add option, Delete question, the accessible names and the option rows' placeholder, delete and drag-handle copy); cancelable `question-add` (`detail.index`) and `question-delete` (`detail.index`, `detail.question`) intent events let a host insert at its own position and offer Undo; the whole-list `change` event and the English copy are unchanged (#384)
- Option row: `correctlabel`, `deletelabel`, `deletehint`, `reorderlabel` and `reorderhint` carry the toggle, delete and drag-handle copy in the host's language (English defaults) (#384)
- Canvas count: `total` shows "12 of 30" with the name "12 of 30 answered" (answered-only form); `strings` translates the "of" copy and the accessible names; without `total` it renders exactly as before (#384)
- Collapse: `status="error"` or `"warning"` paints the panel border with `--aha-border-error` or `--aha-border-warning`; `selected` keeps the head on the hover background and sets `aria-current` on it, replacing a hand-set `::part(head)` background; without either attribute it renders exactly as before (#384)
- Settings entry (`lib/settings.js`) registers `aha-tag`, so screen-lint no longer reports it as an unregistered element in a settings panel (#384)
- Revert: revert the PR; all additions are opt-in and default to the previous behaviour (#384)

## 0.387.0 — 2026-10-24
### Changed
- Splash rules apply to any splash background in any medium, with no exceptions: colour rules 5.1 to 5.5, 5.7 to 5.11, 5.14, 5.15, 5.17 to 5.19, the splash layouts table and the Splash in CSS block now cover every environment, including report images, which draw a hero band splash with the Splash in CSS block on the band's own frame and never place it by hand; 5.6, 5.12, 5.13 and 5.16 keep their scope (#383)
- Background criterion C8 now also judges splash geometry on every surface that carries a splash: a DS layout drawn by the colour-rules geometry for its own frame, never hand-placed; fail and pass fixtures added to the background evals (#383)
- Revert: revert the PR; only environment tags, one criterion and two eval cases change, no rule id or rule text changed (#383)

## 0.386.1 — 2026-10-23
### Fixed
- Brand voice rules and Brand colour rules pages render inside the shared site shell (header, Foundations nav with its entry highlighted, search, footer) instead of as standalone documents; content and rule anchors unchanged (#381)
- Revert: revert the PR; only the two page templates, their render functions and the nav entry change

## 0.386.0 — 2026-10-23
### Added
- Brand voice rules: `brand/voice-rules.json` is the one source of the verbal brand (v2.2 why, positioning, audiences, messaging, opinions, spices, tone, writing rules, plus British spelling, one clear CTA, retired wording and which rules apply to which kind of communication). Rendered as `foundations/brand-voice-rules.html`, `voice-rules.md` and `voice-rules.agent.json`, listed in `llms.txt`, the Assets navigation and every environment's route, and exported as `@ahaslides-product/design/voice-rules.json` (#370)
- screen-lint copy rule `retired-wording`: fails a screen that describes AhaSlides with retired wording such as "interactive presentation software" (#370)
- Colour rules 2.8 to 2.10: logo clear space and isotype sizes, favicon and avatar use, from brand guidelines v2.2; mirrored on the Logo library page (#370)
### Fixed
- Contrast figures in the colour rules: Vivid Pink text on Vivid Pink at 5% is 4.16 to 1 (was 4.18), 86% white on Vivid Pink is 3.58 to 1 (was about 3.7) (#370)
- Page title example in `guidelines/page-title-favicon.json` uses the v2.2 description (#370)
- Revert: revert the PR; it adds new files and one lint rule, and no existing colour, button, hero, background, logo, font or icon rule changed (#370)

## 0.385.1 — 2026-10-23
### Fixed
- `<aha-question-nav>`: the current item's tint fallback is `#E70E680D` (5%), matching `--aha-bg-accent`, so it renders at the right tint without `tokens.css`; the contract summary says the current item is ringed, not filled. (#380)

## 0.385.0 — 2026-10-23
### Added
- `<aha-question-nav count current results>`: a numbered jump list for the questions of a report. The current question is ringed in the brand colour with `aria-current`; arrow keys, Home and End move focus (one tab stop), Enter or a click picks one and emits `change` `{value, index}`. A long list scrolls in the strip with scroll buttons that appear only on overflow, or `wrap`s onto lines. `results="correct|incorrect||correct"` adds an `<aha-answer-mark>` beside the number; the number stays ink (colour rule 11.3). It reuses the page cell of `aha-pagination`; segmented, pagination and tabs do not cover a per-question jump list with results. (#378)

## 0.384.0 — 2026-10-23
### Added
- `<aha-answer-result result="correct|incorrect|key" label>`: a read-only answer row for the Report and Session Report participant view. A wrong response is a 2px `--aha-answer-wrong` ring over the 5% wrong tint plus the answer mark (cross); a correct response is a 1px `--aha-answer-correct` edge over the 5% correct tint plus the mark (tick); the answer key (default) is plain, with no tint, edge or mark. The text stays the default ink at regular weight (colour rules 11.2 and 11.5). Stacked on #375 (`<aha-answer-mark>`): merge after it. (#379)

## 0.383.0 — 2026-10-23
### Added
- `<aha-badge kind="partial">`: a partially correct answer (some points, not all), such as a match pairs card with some pairs wrong. Label "Partially correct" in the default ink on the grey Beta fill, with a 16px neutral `system-minus` glyph; no answer colour (colour rules 11.1 and 11.4 keep green and red for a fully correct or wrong answer). Sizes `sm` (default) and `default`. (#377)

## 0.382.0 — 2026-10-23
### Added
- `<aha-drawer>`, the side Drawer as a web component for pages that cannot load antd (Vue 2 apps taking `<aha-*>`, plain HTML, standalone demos), which hand-drew the panel before. It copies the antd Drawer as themed by `drawerTheme`: white panel 378 wide (`size="large"` 736, or `width`), header padding 16 24 with a 16px SemiBold ink title and the shared dismiss ✕ (tertiary icon-only xs `aha-button`, `system-x`), body padding 24 that scrolls, a `footer` slot with padding 8 16, split-colour rules, the antd drawer shadow, the overlay mask and the 0.3s slide. `open`, `heading`, `placement` (right or left), `static`, `contained` and `inline` attributes; Escape, mask and ✕ emit a cancelable `close`, then `closed`; Tab is trapped, page scroll locked and focus returned to the opener; reduced motion switches the slide off. The antd Drawer is unchanged and still the choice where antd is loaded; both contracts now say when to use which. `lib/aha-audience-modal.js` now shares its open-overlay stack, page scroll lock and layer order with the drawer: it exports `openModals`, `lockPageScroll`, `unlockPageScroll`, `raiseLayer`, `lowerLayer`, `focusableWithin` and `deepActiveElement`, and a modal opened over a drawer (or a drawer over a modal) is the one that paints on top and takes Escape and Tab, in either DOM order. Revert: `git revert` the merge commit, which removes `lib/aha-drawer.js`, its contracts, parts and tests, the `package.json` and `all.js` lines, and the `lib/aha-audience-modal.js` changes. (#376)

## 0.381.0 — 2026-10-23
### Added
- Colour rule 11.5, weight: right and wrong carry equal weight (edge, 5% tint, mark), and on answer reveal and review screens (the audience reveal, the Report participant drawer) a wrong answer may add a 2px ring in the wrong red outside its edge. The answer key stays plain, and text never changes weight by verdict. Docs and agent guidance only. (#374)
### Fixed
- Feedback rule `inline-result-tokens` and judge criterion C2 colour an inline correct or incorrect result with the `--aha-answer-correct` / `--aha-answer-wrong` edge over the 5% tint, not `--aha-colorSuccess` / `--aha-colorError`, which are ink. The answer-option contract states the same.
- Status badge rule `app-colours` no longer lets the Report app keep its own Correct, Partially correct and Incorrect colours: answer results are excluded, Correct and Incorrect use `aha-badge` `kind="correct|incorrect"`, and Partially correct takes no answer colour.

## 0.380.0 — 2026-10-23
### Added
- `<aha-answer-mark result="correct|incorrect" size>`: the one mark for a correct or incorrect answer, a white `system-check` / `system-x` on a solid `--aha-answer-correct` / `--aha-answer-wrong` disc (colour rule 11.3). Sizes 16, 20 (default), 24 and 32, with a 12, 12, 16 or 24px glyph. Named "Correct" / "Incorrect" for screen readers (`label` to translate), or `decorative` beside visible text. (#375)

### Changed
- `<aha-answer-option>` shows the 20px answer mark on a revealed row, in the place of the 20px pick control, instead of a bare 16px tick or cross in the answer colour. Row height and gaps are unchanged. (#375)
- `<aha-badge kind="correct|incorrect">` leads with the 16px answer mark instead of the outline `system-check-circle` / `system-x-circle` in the answer colour, at both sizes (sm was a 12px icon). Fill, label, height and padding are unchanged. (#375)
- `<aha-canvas-count>` draws its verdict discs with the answer mark; the render is unchanged. (#375)
- `<aha-chart>` draws the correct option's disc with the answer mark (20px, 6px before the label); the render is unchanged. (#375)

## 0.374.2 — 2026-10-23
### Fixed
- The three canvas C24 eval fixtures (`bad-c24-drag-only-reorder`, `bad-c24-hover-only-dots`, `good-c24-keyboard-operable`) paint borders and the label background with the deck tokens (`--aha-deck-container-stroke`, `--aha-deck-modal-fill`) instead of product tokens, so they pass canvas C1 as evals 74-76 expect. The good fixture's label now fades in with `--aha-motion-mid` and `--aha-ease-out`, so it passes C22. Each fixture still fails or passes C24 as before. Evals only, no component change. (#373)

## 0.374.0 — 2026-10-23
### Added
- Canvas anti-slop criterion C24 "Keyboard-only operation": every presenter interaction must work with the keyboard alone (Tab order with a visible focus ring, hover also on focus, a keyboard alternative to any drag or pointer gesture, no trap, deck navigation keys never swallowed), per Slide Plugin Policy section 6. Three evals (hover-only result dots, drag-only reorder, a good control) and a Canvas guide section. C10 is unchanged. (#328)

## 0.373.0 — 2026-10-23
### Added
- `<aha-setting-row>` and `<aha-settings-item>` take `locked` (plus `plan`, `feature-key`, `upgrade-body`) for a setting that needs an upgrade. A locked row reads: the label, the shared `<aha-paywall>` crown in the place of the "?" help (the "?" is hidden), and the real control disabled. The label keeps its normal colour. The Paywall feature label is the row label.
- `<aha-paywall>` takes an opt-in `align` (`center` default, unchanged; `start` puts the popover's left edge on the anchor with the arrow under it; `end` mirrors it) and exports `fitPaywall(el)`, which picks align and placement from the room around the anchor and keeps the popover inside the viewport. Locked setting rows call it before the popover opens, so a short label in a narrow left-aligned panel no longer clips.
- Clicking the disabled control of a locked setting row (`<aha-setting-row>`, `<aha-settings-item>`, so also `<aha-settings-list>` rows) opens the same Paywall popover as the crown; the control stays disabled and unfocusable. `<aha-paywall>` gains `togglePopover()` and the `toggleLockedPaywall(el, event)` export.
- With `align`, the popover now hangs 12px past the anchor edge so its arrow sits 20px in, clear of the rounded corner, and points at the crown's centre.

### Changed
- The Setting row docs page gains a "Locked, in a right-hand panel" example: a narrow scrolling panel at the right edge, where the Paywall popover opens to the left of the crown. (#371)
- `<aha-settings-list>` schema rows with `locked: true` use the same layout and render their `control` disabled; before, the crown replaced the control on the right. New row keys `featureKey` and `upgradeBody` pass through to the Paywall. The settings guide, `plan-gated` guideline and criterion C6 describe the new layout. (#371)
### Fixed
- `<aha-paywall>`'s popover is no longer cut off by a scrolling or overflow-hidden ancestor, such as a right-hand settings panel. It now renders in the browser's top layer (`popover="manual"`, with `position:fixed` as the fallback where the Popover API is missing), is positioned from the anchor on open, follows the anchor on scroll and resize, and closes when the anchor scrolls out of view. Its text always starts at the left edge, even when the popover opens to the left of the anchor. The default look and the open and close motion are unchanged. (#371)

Revert: restore `lib/aha-paywall.js`, `contracts/paywall.json`, the paywall parts, `lib/aha-setting-row.js`, `lib/aha-settings-list.js`, the setting-row and settings-list contracts and parts, `guidelines/settings.json`, the C6 text in `anti-slop/criteria.json` and `tests/setting-row-locked.test.mjs` from git.

## 0.372.0 — 2026-10-23
### Added
- Deck tokens: a "Role to token" table says which `--aha-deck-*` token paints text, secondary text, divider, chip outline, fill, hover, pressed, panel, modal, frosted panel and a verdict mark on a hand-built canvas or audience element. The aha-design skill (step 13) now says any hand-built element calls `applyCanvasDeck` / `applyDeck` once and paints only with that ladder, never its own shade of the ink or a product colour token. (#363)
- screen-lint: new `canvas-off-deck-colour` warning on the canvas and audience surfaces for `color-mix()` and product colour tokens (`--aha-text-*`, `--aha-border-*`, `--aha-bg-*`, `--aha-surface-*`, `--aha-icon-*`, `--aha-color-*`, `--aha-link-*`) in a colour declaration. It never fails the build, so existing slide types are not blocked.
### Changed
- Anti-slop canvas and audience C1 now require colour on a hand-built element to come from the `--aha-deck-*` ladder written from xprops, and FAIL its own `color-mix` or opacity of the ink and product colour tokens. Two canvas evals added.

## 0.367.2 — 2026-10-22
### Fixed
- `<aha-button>` declares `formAssociated` as a static getter instead of a static class field, which Safari and iOS below 14.1 cannot parse. Behaviour is unchanged. The browser-syntax test now also fails on a static class field in any browser-shipped `lib/*.js` file. (#367)
Revert: restore `lib/aha-button.js` and the second test in `tests/browser-lib-syntax.test.mjs` from git.

## 0.367.1 — 2026-10-22
### Fixed
- `<aha-button>` no longer uses a regex lookbehind to build its link-form style, which Safari and iOS below 16.4 cannot parse (the chunk holding the button failed to load there). The rewritten rule produces a byte-identical stylesheet. A test now fails when any browser-shipped `lib/*.js` file contains a lookbehind. (#366)
Revert: restore `lib/aha-button.js` and remove `tests/browser-lib-syntax.test.mjs` from git.

## 0.367.0 — 2026-10-22
### Added
- Website guideline W2 now carries two spacing rules. Page gutter: every Marketing section keeps the same side padding, 64px on desktop, 24px at 767px and below, 16px at 479px and below (a section reads it as `--aha-web-gutter` on its inner element). Content to button: a button directly under its own text sits 32px below it (24px at 479px and below), a closing call to action after a list or grid sits 48px below (32px at 479px and below), buttons next to each other 12px. A new test (`tests/web-gutter.test.mjs`) fails when a section's side padding differs from the gutter at 375 and 600px. (#360)
### Changed
- Mobile side padding is now one value across Features, Numbers, Pricing, Testimonials, Cards, FAQ, Footer banner, Footer, Navigation, the 6 page headers, the 14 heroes and the 4 Hero Pink layouts: 24px at 767px and below, 16px at 479px and below (it was 32, 16, 64, 0 and 24 depending on the section). The Footer banner card also steps 24px / 16px inside. Desktop side padding of heroes, page headers, Hero Pink, Footer, Navigation and Cards is unchanged. (#360)
- Button spacing on desktop: Features and Numbers action row 16px to 32px under the text, the 14 heroes' action row and form 40px to 32px, Footer banner paragraph to button 24px to 32px. FAQ keeps its desktop layout and no longer uses `--aha-faq-gutter` (the Frequently asked questions heading and button spacing moved from the inner gap to margins). Revert: undo this release's `marketing/*.json` edits. (#360)
- The Webflow scan lists the live gutter and button gaps as consumer-to-update items. (#360)

## 0.365.0 — 2026-10-22
### Changed
- Colour rule 6.2: on Vivid Pink the button is the standard secondary Button; on Vivid Pink at 5% (light pink) and on white it is the primary Button. The white primary with a Vivid Pink label, and the paragraph that called it the one exception to "every button is the design system Button", are gone. Colour-rules version row v20.
- Header hero-pink, hero-pink-vertical, hero-pale-pink, hero-pale-pink-vertical and the Footer banner draw their call to action as `<aha-button variant="secondary">` on the solid Vivid Pink surface, with no `--aha-button-*` re-theme or `ds-lint-allow` line. The Pale Pink state of the four Hero Pink layouts is Vivid Pink at 5%, so its button is the primary: a `data-variant-pale="primary"` (Hero Pink, Hero Pink Vertical) or `data-variant-default="secondary"` (Hero Pale Pink, Hero Pale Pink Vertical) hook switches the variant per state in the live preview.
- The 15 other Header layouts with a Vivid Pink (`--brand`) state lose their `--aha-button-*` re-theme and `ds-lint-allow` lines too. Their primary buttons carry `data-variant-brand="secondary"`, so White and Accent (Vivid Pink at 5%) keep the primary and only the Vivid Pink state shows the secondary.
Revert: restore `brand/colour-rules.json`, `marketing/header.json`, `marketing/footer-banner.json`, the wording in `guidelines/website.json` and `anti-slop/criteria.json`, and the `data-variant-` line in the layout variant script of `generate.mjs` from git.

## 0.362.0 — 2026-10-22
### Added
- Button: `href` draws `<aha-button>` as a link (it renders `<a href>`, forwarding `target` and `rel`, so header Log in / Sign up and marketing calls to action navigate and are crawlable), and `type="submit"` / `"reset"` submits or resets its form; the Button is now form-associated, and Enter in a text field of the form submits it, as with a native submit button (not while the Button is disabled or loading) (#332).
- screen-lint: the `hand-rolled-button` rule hard-fails on every surface a button the screen draws itself (a `button` / `btn` / `cta` class, `<button>`, `[role=button]` or link painted with a fill and a button shape, or state fills) and any restyle of `<aha-button>` (a colour, fill, border, shadow, height or `:hover` / `:active` / `:focus` rule on it, its `::part` or a `--aha-button-*` token); only layout may be set on it. Opt-out: `ds-lint-allow: hand-rolled-button (why)` (#332).
- Websites → Website composition: rule and criterion W16 "Every button is the DS Button, never restyled", with a failing eval of the games.ahaslides.com header case; aha-design skill rule 12 (#332).
### Changed
- Marketing Navigation, Header (all layouts), Features, Numbers and Footer banner draw every button with `<aha-button variant size>` (Log in secondary, Sign up primary, Join `type="submit"`), and their own button CSS (`aha-header__button`, `aha-header__join-button`, `aha-header-section-*__button` / `__cta`, `aha-features__button`, `aha-numbers__button`, `aha-footer-banner__cta`) is removed. The label is now the Button's semibold; on a Vivid Pink surface the Button is made white through the `--aha-button-*` tokens, marked `ds-lint-allow: hand-rolled-button`, until the Button has an on-brand variant. Revert: revert this change; the bespoke classes come back with it (#332).
### Fixed
- Button: a submit or reset `<aha-button>` defers the form action with `setTimeout`, so a click listener on the host that calls `preventDefault()` cancels it for a real mouse click too.
- screen-lint: `hand-rolled-button` no longer flags a decorative `::before` / `::after` underline on a link, nor hyphenated names such as `a-card` and `aha-button-group`, nor a card or tile link (`a.card` with a fill and radius), nor any `::before` / `::after` rule such as `.btn::after`. (#332)

## 0.356.0 — 2026-10-22
### Removed
- Canvas status: the response count line (people glyph and "8 of 24 answered") is gone, along with the `answered`, `total` and `count-text` attributes; `<aha-canvas-status>` now shows only the status line. Consumers passing those attributes no longer see a count. Docs section renamed "Status line"; contract, canvas guideline and snippets updated. (#356)
### Changed
- Canvas count: the count is 16px / 600 (was 20px) and the rest steps down with it. The container is 40px tall (was 48), the verdict disc 20px with a 12px check or cross (was 24 with 16), the person glyph stays 16, padding is 8 on the disc side and 16 on the glyph side (was 12 / 20; `--aha-space-8` / `--aha-space-16` instead of the deck container padding), 6px inside a part and 8px between parts (was 8 / 12). Radius, fill, blur and deck inking are unchanged; no API change. (#356)

## 0.354.1 — 2026-10-22
### Fixed
- Anti-slop criteria: 22 judge rules in `anti-slop/criteria.json` stopped mid-sentence with "…" (canvas C2 stopped at its lead-in), so a judge saw only part of each rule. They now carry the whole rule from the aha-design judge they were seeded from: canvas C2, C7, C16; audience C4, C15, C24, C26 to C29; settings C5, C9, C10, C12, C14, C15; feedback C1, C2, C4, C5; overlays C1; paywall C2. Another 27 rules had been cut to their first two sentences without a "…" (canvas C12 kept only its scope, audience C13 ended at "Two facets: 1."); they now carry their whole rule too: canvas C8, C11, C12, C14; audience C2, C3, C7, C8, C11, C12, C13, C16, C17, C21, C23, C25; settings C2, C3, C7, C8; feedback C3; overlays C2, C4, C6; paywall C4, C6, C7. Wording the store had already changed stays. `standards.mjs` now fails a criterion whose test ends in "…", in a ":" or in a list number with nothing after it (#355)

## 0.354.0 — 2026-10-22
### Changed
- Marketing → Header: the optional Hero Video slot sizes to the clip's own aspect ratio (from its `width` and `height` attributes) instead of a fixed 16:9 frame, so wide demo clips no longer show dark bands. A height cap of `min(80vh, 40rem)` stops a tall clip taking over the hero. Still off by default; no other layout changes. (#352)

## 0.353.1 — 2026-10-22
### Fixed
- Icons: the dots in 23 system glyphs (smiley, sad-face, angry-face, question, question-mark, exclamation-mark, info, warning-circle, dots-three and others) no longer render as hollow rings on iOS Safari. Each dot was a tiny closed path with a 1.5 stroke wider than the shape; WebKit strokes it as an outer and an inverted inner contour. Each is now a plain filled circle of the same size, so desktop rendering is unchanged. The icon build fails if a source icon draws a stroked closed path smaller than its stroke width (#354)

## 0.353.0 — 2026-10-22
### Added
- Websites → Header: the G2 reviews row shows the G2 logo in a white rounded card (committed in `marketing/images/reviews/`) instead of five avatars, and is on by default: the layout html and css include it, the preview switch starts on On, and the agent feed and Markdown say it is removable. The row is baked into the layout before the section html and css are composed, so the paste-and-run code, `header.md` and the agent feed carry it. Layouts without `reviews` are unchanged. Revert: restore the previous `reviews` object, highlight and guidance line in `marketing/header.json`, remove `bakeMarketingReviews` from `generate.mjs` and delete `marketing/images/reviews/`. Environment: marketing-web (#345)

## 0.348.1 — 2026-10-22
### Changed
- Chart → Pick Answer: the correct option now uses the answer colour `--aha-answer-correct` in both palettes (the deck palette no longer turns it into the deck ink), and the correct mark beside the label is the DS tick disc: a white tick on a solid green disc, the label text stays ink. Incorrect options stay unmarked. (#346)

## 0.348.0 — 2026-10-22
### Added
- Screen-lint: three hard UX writing rules on every surface (product, settings, canvas, audience, website), reading user-visible UI strings only (HTML text nodes, `title`, `aria-label`, `aria-description`, `placeholder`, `alt`, `label` and `heading` attributes, and string literals under UI-text keys in scripts; never comments, CSS, URLs, identifiers, `<code>`, `<pre>` or `<kbd>`): `no-dash-punctuation` (UXW-8, em or en dash, raw or as an entity), `vague-error-copy` (UXW-2, "Something went wrong", "An error occurred", "Oops", "Unexpected error", "Some items could not be loaded") and `title-case-slide-name` (UXW-1, "Multiple Choice", "Word Cloud", "Open-Ended", "Spinner Wheel", "Rating Scale"). Opt out per line with `ds-lint-allow: <rule> (why)` or `ds-lint-allow: copy (why)`. Pass `path` to `lintHtml` for a `.js` or `.ts` file so it is read as script. Revert by reverting this commit; the rules are additive (#351)
### Changed
- UX writing guide and guideline say which rules `screen-lint` enforces; the Alert, Illustration and Spin snippets lose the em and en dashes the new gate found (#351)

## 0.346.0 — 2026-10-22
### Added
- Screen lint: `node screen-lint.mjs --surface=website <files>` for a whole website page of Marketing sections. It runs the product rules (raw hex, off-scale radius and weight, gradients, icons) and accepts the `min-width` breakpoints the shipped Marketing sections use (768 and 992, generated into `lib/marketing-breakpoints.js` from `marketing/*.json`) inside `@container` and `@media` conditions; any other `min-width` still fails `min-width-trap`. It adds two hard rules from the website guideline: `multiple-h1` (W4, one H1 per page) and `img-no-alt` (W6, every picture has alt). Product, canvas, audience and settings behave as before. Revert: remove `lib/screen-lint-website.js`, `lib/marketing-breakpoints.js`, their hooks in `lib/screen-lint.js` and `generate.mjs`, and the `website` entry in `screen-lint.mjs` (#348)

## 0.345.0 — 2026-10-22
### Added
- Foundations → Logo → Integrations: Canva, Zapier, D2L Brightspace and Cornerstone OnDemand join the integration logos (`logo/canva.svg`, `logo/zapier.svg`, `logo/d2l-brightspace.svg`, `logo/cornerstone-ondemand.svg`; full-colour originals in `logo/original/`). Each is taken from the brand's own site or brand page, with the source and fetch date in `logo/manifest.json`. (#350)

## 0.344.0 — 2026-10-22
### Added
- Marketing → Header: an optional Video slot (off by default) for Hero Pink Vertical and Hero Pale Pink Vertical: a `<video>` with native controls, poster, captions track and download fallback, never autoplaying or looping. The layout html and css are unchanged when it is off. Docs page section, markdown and `marketing.agent.json` `video` entry. (#347)
### Fixed
- Marketing → Header: Hero Pink Vertical and Hero Pale Pink Vertical show the image whole at its own ratio at every width instead of cropping it to a fixed 4:3 or 16:9 frame with `object-fit: cover` (on phones the crop was severe), as rule W6 requires. Header guidance names the Hero video and the uncropped image. (#347)

## 0.343.0 — 2026-10-22
### Added
- Deck: one shared deck token module, `@ahaslides-product/design/deck`, with `applyDeckTokens(target, { ink })` and `deckTokens(ink)`, re-exported from both `lib/audience.js` and `lib/canvas.js`. The canvas and the audience phone now write the same `--aha-deck-*` ladder; `applyCanvasDeck` adds only its button, container and modal variables and `applyDeck` only its accent set. Both signatures are unchanged. Environment: audience, product (#343)
- Audience: `applyDeck` now also writes `--aha-deck-ink-secondary`, `--aha-deck-stroke`, `--aha-deck-stroke-chip`, `--aha-deck-stroke-hover`, `--aha-deck-line` and the fill and surface tokens the canvas already had (#343)
### Changed
- Audience: secondary text (counts, captions, hints, sub-lines, eyebrows) moves from the ink at 65% to 76%, and panel and track hairlines from 10% to 12%, matching the canvas. Affects answer list, image upload, rank list, scale slider, submit button, submitted card, countdown, swipe card, waiting-for-host and identity strip; the 20% chip and control edge, the 60% hover edge and the surfaces are unchanged (#343)
- Docs: the Deck tokens page moves out of Canvas Library into Foundations, next to Tokens, and says the canvas and the audience share it. Its URL stays `deck-tokens/index.html` (#343)
### Deprecated
- `--aha-deck-ink-muted`, `--aha-deck-edge` and `--aha-deck-edge-hover` are still written, as aliases of `--aha-deck-ink-secondary`, `--aha-deck-stroke` and `--aha-deck-stroke-hover`; move to the new names. `audienceSurface` and `audienceBorder` stay exported as aliases of `deckSurface` and `deckStroke` (#343)

## 0.341.0 — 2026-10-22
### Added
- Marketing → motion script `lib/marketing-motion.js` (`@ahaslides-product/design/marketing-motion`): Marketing sections reveal on scroll with an 80 ms stagger, section photos drift up to 48 px against the scroll, and Numbers values count up from 0 once in view. Off under `prefers-reduced-motion`, per section or page with `data-aha-motion="off"`. (#341)
- Marketing → Features, Numbers, Testimonials and FAQ: every content section ends with a shipped call to action row (`__cta`, or `__actions` in a split header): the hero's call to action (sample label Sign up), or a link to the section's own page in Templates, Integrations, case-study and FAQ sections (W18); the FAQ links to the AhaSlides docs (`Read the docs`). Same tab, centred under a centred heading, left under a left heading. (#341)
- Websites → Website composition: rules and criteria W17 heading alignment, W18 section call to action and W19 testimonial author alignment, with failing evals and fixtures. (#341)

### Changed
- Websites → Website composition: W18 now says when a call to action is Sign up and when it goes to another page. Only the Templates, Integrations, case-study (testimonials included) and FAQ sections link out, to the template library, the integrations page, the case studies and the AhaSlides docs, with a label naming the destination; every other content section ends with the hero's primary call to action as a primary button, with the hero's own label (the page-specific label W4 asks for; Sign up in the snippets is only the example), so W4 and W18 never ask for different labels. W1 drops its limit of one mid-page Sign up. The pass fixtures' section calls to action repeat their hero label, master's W4 fixture gains the section call to action rows, and a test checks every fixture's section primary matches its hero. (#341)
- Websites → Website composition: W9 motion now asks for the staggered reveal, light photo parallax and count-up numbers from the DS script (it banned parallax before). (#341)
- Marketing → Testimonials: quote and author block left aligned in every layout, and quote cards share one author baseline through subgrid. (#341)
- Marketing → FAQ: the title centres itself with `text-align:center`, so a Webflow or page reset cannot pull it left. Numbers `actions-row` puts its actions below the stats under a centred header; Features, Numbers and Pricing symmetric layouts ship the `--center` header. (#341)

## 0.339.0 — 2026-10-22
### Changed
- Website rule W4: the Sign up / primary call to action label is written for the page's context (a verb plus what the visitor gets), with Get started free only as the fallback; the Footer banner repeats the hero's label. Header and Footer banner docs say the sample label is per page. New website eval case for a generic label; the pass fixtures use page-specific labels. (#344)

## 0.335.1 — 2026-10-22
### Fixed
- Chart: with `palette="deck"`, Pick Answer paints the correct mark (`correct-style=fill` bar or column, and the ✓ badge) with the deck ink instead of `--aha-color-success`, so it no longer disappears on a dark deck or turns unreadable on a blue one. Brand mode is unchanged. Revert: delete `--_correct:var(--_ink);` from the `.root.is-deck` rule in `lib/aha-chart.js`. Environment: product, audience (#342)

## 0.335.0 — 2026-10-22
### Changed
- Website FAQ: hovering a question with a mouse turns its text and the plus or minus Vivid Pink (`--aha-color-primary`) over `--aha-motion-fast`, and the plus/minus loses its circle outline (the two bars and their rotation stay). Real pointers only (`@media (hover:hover)`), open and closed rows, no layout shift; reduced motion stops the transition. (#340)

## 0.334.0 — 2026-10-22
### Added
- Canvas: `<aha-canvas-count>` (`@ahaslides-product/design/aha-canvas-count`), the answer count drawn on a slide canvas, with its own contract and docs page. `correct` and `wrong` show the verdict form (green tick disc, count and person glyph, a divider, red cross disc, count); `answered` alone shows how many people answered, with no verdict. A 48px small deck container (radius 8, padding 12 left and 20 right, 1.5 times the review page's), filled from the deck tokens with no stroke, frosted on a photo deck; one accessible group named by `label` (default "12 correct, 3 incorrect"). Environment: product (#338)
- Canvas: `<aha-canvas-status>` (`@ahaslides-product/design/aha-canvas-status`), the status line and response count: `text` (default "Waiting for answers…", empty hides it) above "N of M answered" from `answered` and `total` (or a translated `count-text`). Free-floating deck ink with no backing, a polite live region (#338)
- Canvas: deck token ladder from `applyCanvasDeck`, all aliases of the deck ink: `--aha-deck-ink-secondary` (76%), `--aha-deck-line` (24%), `--aha-deck-stroke-chip` (20%), `--aha-deck-fill-active` (16%), `--aha-deck-stroke` and `--aha-deck-fill-hover` (12%), `--aha-deck-fill` (8%), `--aha-deck-surface` (the opposite of the ink at 80%). Container set for rounded rectangles on any deck, white or black ink: `--aha-deck-container-fill`, `-stroke` (1px), `-stroke-empty` (1px dashed, an empty slot only), `-radius-lg` 12 and `-radius-sm` 8, `-padding-sm` 12, `-md` 20 and `-lg` 32, and for a canvas modal such as the presenter leaderboard `--aha-deck-modal-fill` (the opposite of the ink at 92%, so the slide behind barely shows) and `--aha-deck-modal-backdrop`. `applyCanvasDeck({ image: true })` makes the container fill the frosted surface on a photo deck. Canvas library: Correct / incorrect count, Status line and response count, Stepper and Deck containers and modals cards on light, dark and photo decks in both inks (#338)
- Canvas: `<aha-stepper>` is listed as a canvas component and reads the deck ladder when it sits inside a deck, so it is inked by the deck with no fork; with no deck tokens it renders exactly as before (#338)
### Changed
- Tokens: `--aha-viz-mix-*` steps are multiples of 4: axis 24 (was 26), track 8 (was 7), stroke 12 (was 10), hover 12 (was 8) and dim 40 (was 38); `secondary` 76, `grid` 12, `stroke-chip` 20 and `active` 16 already were. Charts shift by at most 4 points of opacity; `tertiary` 54 stays until the chart labels are reviewed. Revert: restore `viz.mix` in `tokens.canonical.json` and drop `lib/aha-canvas-count.js`, `lib/aha-canvas-status.js`, their contracts and parts and the ladder in `lib/canvas-deck.js` (#338)
- Docs: the Canvas Library dropdown is now Chart, Components and Deck tokens. Correct / incorrect count, Status line and Stepper are cards on Components (they no longer have their own entries in the Components sidebar; their `canvas-count` and `canvas-status` contract pages and agent feeds stay). The `--aha-deck-*` ink ladder and the container and modal tokens move to the new Deck tokens page at `deck-tokens/index.html`. `lib/canvas.js` already registers every canvas component and exports `applyCanvasDeck`, so the one CDN tag loads all three pages (#338)

## 0.325.1 — 2026-10-21
### Fixed
- Audience library: every example is in English. The answer list, rank list, text fields, slider, chips, image upload and audience modal demos had Vietnamese labels, options and placeholders. (#339)

## 0.325.0 — 2026-10-21
### Added
- Audience: `<aha-audience-modal>` (`@ahaslides-product/design/aha-audience-modal`), the audience phone's modal and the mobile twin of the DS Modal, with its own contract and docs page. One centred card in three types: `details` (one option in full, the default, opened from an expandable option), `action` (a heading, a task and its actions) and `confirmation` (a question, one line and two named answers, announced as an alertdialog, no close button, focus on its first non-`danger` action when it opens). Buttons in `slot="actions"` stay pinned below the scrolling body, stacked full width on a phone and in one row from a 400px card. A tap on a button with `data-action` emits a cancelable `action` event and closes with that value; every close fires `close` with `detail.returnValue` (`dismiss` for the close button, Escape or a tap outside), and `show()` returns a promise of it. `destructive` ignores the tap outside. It has no dark backdrop and no swipe to dismiss, so nothing is cut off inside an iframe: the card has a 1px border and a soft shadow, and closes on a tap outside it through an invisible layer. Audience library: the Modal card shows all three types in a phone frame, opened by a tap.

### Changed
- Audience: the option detail is the audience modal's `details` type, a centred card, instead of a bottom sheet that slid up from the screen edge. `<aha-bottom-sheet>` stays registered as a deprecated alias of the same element, so 0.307.0 consumers keep working. Breaking for those callers: no swipe-down to close, no `::part(backdrop)`, no slide-up bottom position or 75% height cap, `close` now carries `detail.returnValue`, and removing `open` from outside also fires `close`. Revert: restore `lib/aha-bottom-sheet.js` from 0.321.0 and drop `lib/aha-audience-modal.js`, its contract and parts (#334).

## 0.322.0 — 2026-10-21
### Added
- Websites → Website composition: three global rules and criteria, W11 balanced grids (a card or feature grid never leaves an empty column slot; the column count follows the item count), W12 no layout fatigue (at most 3 alternating rows in a section, never two alternating sections back to back, steps use the Steps row, neighbouring sections change layout) and W13 Testimonials and FAQ are the current DS sections pasted unchanged. Three new failing eval pages and `tests/website-composition.test.mjs`; the pass pages now use the current Testimonials and FAQ. Revert: remove W11 to W13, the three eval pages and the grid block at the end of the Cards and Features CSS; no existing class changed (#321)
- Marketing → Cards, Features and Numbers: the Cards grid, the Features icon grid and the Numbers stats (centred layout; the 4-up row at 3 stats) balance by item count with no modifier. At 992px and wider: 1 item is one centred column, 2 items 2 columns, 4 items 2 by 2, 5 or more 3 columns with the short last row centred; at 768 to 991px a lone last card is centred. The image-led grid and the Steps row are untouched. Environment: marketing-web
- Marketing → Features and Cards: `aha-features__photo--fill` and `aha-marketing-card__media--fill`. The image fills its container edge to edge at its own ratio (the slot takes the image's ratio), so a same-size image needs no crop and no frame. New Features layout "Alternating with mixed-size screenshots", Cards snippets "Use-case row, images fill" and "Mixed-size row with a Vivid Pink frame", and two placeholders, `marketing-assets/image-placeholder-wide.svg` (16:9) and `image-placeholder-tall.svg` (3:4). Environment: marketing-web (#321)
- Websites → Website composition: rule and criterion W15 content card links open in a new tab. Every Template, Testimonial or case-study, Integration, Article, Feature and Use-case card link and every Features `Learn more` link in the Marketing snippets now has `target="_blank" rel="noopener"` and a visually-hidden "(opens in a new tab)" (`aha-marketing-card__visually-hidden`, new `aha-testimonials__visually-hidden` and `aha-features__visually-hidden`); Sign up and other call-to-action buttons and the Navigation and Footer links stay in the same tab. New failing eval page `fail-w15-cards-same-tab` and a test. Revert: restore the snippet links without the attributes, remove the two hidden-text classes, W15, the eval page and the test. Environment: marketing-web (#321)
- Websites → Website composition: templates are always a 3 by n grid on desktop. Rule and criterion W10 carve templates out of the 2-column image-led layout and W11 out of count balancing: a grid of Template cards is 3 columns at 992 px and wider, a multiple of 3 templates (no 2 by 2 for four, no centred lone card), tablet and phone unchanged. Marketing → Cards: new `aha-marketing-cards__grid--templates` modifier and "Templates grid, 3 by n" snippet; the 992 px balancing rules skip it. New failing eval page `fail-w10-templates-two-columns` and a test. Revert: remove the modifier, the snippet, the `:not(...--templates)` additions, the eval page and test and restore the W10 and W11 text. Environment: marketing-web (#321)
- Websites → Website composition: rule and criterion W1 now say the Logos strip (customer logos, Trusted by) is always the band directly below the hero, never later in the page; the Top of the page / body examples, the Logos section highlights, one new failing eval page `fail-w1-logos-mid-page` and a test follow, and the other eval pages that placed Logos mid-page now put it directly below the hero. Revert: restore the W1 text and the guideline lines, remove the eval page, the Logos highlight and the test; no class changed (#321)
- Websites → Website composition: rule and criterion W14 one type ramp per page. Each text role uses one DS type token across every Marketing section: section heading (h2) `--aha-size-h2` 40 px (32 at 991 px and below, 24 at 479 px and below) semibold, line-height heading; section lead and quote text the lead clamp 16 to 20 px regular; alternating row title `--aha-size-h4` 24 px semibold; every item or card title `--aha-size-xl` 20 px semibold; body `--aha-size-l` 16 px regular; meta `--aha-size-default` 14 px; stat number 40 to 48 px semibold; all Plus Jakarta Sans. New failing eval page `fail-w14-mixed-type-ramp` and ramp tests in `tests/website-composition.test.mjs`. Revert: remove W14, its eval page and tests, and revert the Marketing CSS bullet under Changed (#321)

### Changed
- Marketing → every section follows the W14 type ramp by default: no section sets `--aha-font-display` (Nunito, which the DS never loads) any more, so the Hero title, every section h2, the alternating row titles, Numbers and Statistic card values and the Pricing card amount inherit Plus Jakarta Sans; section h2s use line-height heading (1.3) and FAQ and Footer banner titles step 40/32/24 px like the rest (FAQ was 36/28); Testimonials quote text in every layout is the lead size, regular (the large 32 px and the 18 px semibold Quote cards styles are gone; `--large` and `--card` stay in the markup with no type of their own); image-led card titles and FAQ questions are 20 px at every width (were 24 px, and FAQ 18 to 24 px); alternating row titles are 24 px (were 32); the Pricing benefit list is 20 px title and 16 px text (was 16 and 14); Numbers and Footer banner leads use the lead size. Environment: marketing-web (#321)
- Websites → Website composition: rule and criterion W5 say the section directly after the Logos strip (the customer logos band) is always full white, never the pale pink accent or another tint.
- Websites → Website composition: rule and criterion W6 use the Vivid Pink frame for any portrait image (taller than wide), even alone or when every image is the same size, and when a section holds more than one image of differing size or ratio; a landscape or square image, alone or among others of the same size, fills its container with no frame. New Features layout "Alternating with portrait screenshots" and Cards snippet "Portrait pictures, framed". Never crop a screenshot and one ratio per section stay. The "Alternating with screenshots" layout and the image-led Cards grids now show fill; the pink-frame examples show mixed sizes. Revert: remove the `--fill` classes, the new layout and snippets and restore the previous W6 text; no existing class changed

## 0.321.0 — 2026-10-21
### Added
- Settings: new rule "Labels: say what the setting does" and judge criterion C20 "Labels are self-explanatory". A first-time reader of only the label can say what changes; no coined term or lone abstract noun ("Opening", "Mode"), the conventional term, the unit in the label, one term per concept, and a `label | "Changing this …" sentence | tooltip` table in the PR. A worked-examples table of 14 real e-learning labels (before, after, which rule). UXW-10 points every form label at it. Eight new C20 evals (#336).
- Agent plugin: a second skill, `ahaslides-design:settings-design`, the one mandatory runbook for any settings UI (settings panel, page, modal or drawer, a slide type's `settings.*` panel, preferences, an options dialog). It sequences the work and points at the DS sources: hub control table, label rule, the required `label | "Changing this …" sentence | tooltip` table, grouping, `screen-lint --surface=settings`, the settings judge. The settings lines in `aha-design` move into it and `aha-design` routes there (#336).
- Agent plugin enforcement, no exception: the prompt hook adds a "load settings-design first" line on any settings prompt; the write guard blocks a Write or Edit to settings UI (a slide type's `settings.*` file, or a file routed to the `settings` surface) until the session has loaded the skill (fail-open without a transcript; `AHA_DESIGN_SETTINGS_SKILL_DISABLE=1` turns off only this block); the end-of-turn judge asks for the label table when a settings file changed (#336).

### Changed
- Settings C1, the settings guide and the group rule: "short noun phrase" becomes "clear noun phrase", and a name or group header may be a short when/who/what clause ("When the module opens", "Who can open this course") when that is clearer. Group headers go from 1–3 words to 2–6, so the old rules no longer contradict the new label rule (#336).

## 0.319.0 — 2026-10-21
### Added
- Question list: a body slot `body-<id>` puts interactive light-DOM content (a SettingRow with a time input and stepper, say) inside the open body of question `<id>`, above the "Question" row. Children stay focusable; clicks, keys and edits in the slot never toggle the collapse; a closed question hides it; it follows its question by id across reorder, add and delete. Native `input` / `change` events from slotted children now reach the list's host (the list's own `change` still carries `detail.questions`). Revert: remove the `.body-slot` holder, its CSS and the `slotted('body-slot', …)` call in `lib/aha-question-list.js`, and restore the `stopPropagation` guard to unconditional. (#335)

## 0.315.0 — 2026-10-21
### Removed
- Marketing → Sections: the standalone `Hero` page is removed (`marketing/hero.json`, its nav entry and generated page). The hero layouts on the `Header` page are unchanged. The old `landing/` and `landing/hero` stubs now forward to the `Header` page. No tokens, colours or components change. Revert: restore `marketing/hero.json` and point the `''` and `hero` entries of `LANDING_REDIRECTS` in `generate.mjs` back at `marketing/hero/index.html`. (#298)

## 0.314.0 — 2026-10-21
### Removed
- Marketing Features: the Icon list with video, Icon list with wide photo and Alternating with photos layouts, with the classes only they used (`aha-features__band`, `__frame--video`, `__play`, `__checks`, `__check`, `__photo--16x9` and others); the page now lists nine layouts (#331).

## 0.312.0 — 2026-10-21
### Removed
- Marketing → FAQ: the Accent background and its White / Accent switch. The FAQ always sits on white; the `aha-faq--accent` class is gone, so remove it from any page that added it (#330).

## 0.310.1 — 2026-10-21
### Fixed
- Marketing Footer banner: on a phone (479px and below) the card's left and right padding is 32px, equal to top and bottom (was 64px); tablet unchanged (#329).

## 0.309.0 — 2026-10-21
### Added
- `aha-option-row`: the drag handle is now an opt-in keyboard-operable reorder grip. Set `reorderable` (alongside `orderable`, on a non-`disabled` row) to make the handle a tab stop that emits composed `reorder-move` (`detail.direction` "up"/"down") on ArrowUp/ArrowDown, `reorder-grab` (`detail.{pointerId,clientX,clientY}`) on pointerdown, and `reorder-activate` (no detail) on Enter/Space; the row never reorders itself — a host reorders its list and calls the new `focusHandle()` to restore focus after moving the row element. Without `reorderable` the handle is unchanged (decorative, no tab stop, no events). (#327)

## 0.308.0 — 2026-10-21
### Added
- Question list: header slots keyed by question id — `start-<id>`, `marker-<id>` (in place of the number), `before-<id>`, `after-<id>` and `end-<id>`, each taking any number of children — and a per-question `status: { message, tone }` supporting line (FieldError) under the header, with a warning or error border on the card (#325).
### Changed
- Question list: the header prompt wraps to at most two lines, and the delete is OptionRow's — secondary small icon Button on the card's top-right corner, revealed on hover or keyboard focus and a Tab stop with the DS focus ring (was an always-visible tertiary trash) (#325).
- Option row: the delete is now a Tab stop (after the field, skipped when disabled), revealed when the row or the delete has keyboard focus; hover look and Backspace-when-empty unchanged (#325).

## 0.307.0 — 2026-10-21
### Added
- `<aha-bottom-sheet>`: an audience sheet that slides up to show one option in full, picture on top and the whole text below. It scrolls when long and closes on the backdrop, the close button, Escape and a swipe down; focus is trapped inside and returned to the opener. The close button is the audience close button (tertiary-deck icon-only md), which needs #317 to draw as designed (#319)
- `<aha-answer-option expandable>`: a long-text variant. The label clamps to 4 lines with More (a Button link in the deck ink) inside the card, the picture stays on the left like a default row and shows a dark overlay with an expand arrow on hover, and a one-line option lines up with a default row. More and the picture emit `expand` (#319)

- `<aha-rank-list expandable>`: the same long-text treatment for ranking rows: clamped label, More, picture on the left with the expand overlay, and an `expand` event (`detail.id`, `detail.source`) to open `<aha-bottom-sheet>`. Docs show a long option with a picture (#319)

### Changed
- `<aha-bottom-sheet>`: the top corners use the 8px radius (`--aha-radius-default`), and a new `contained` attribute slides the sheet up inside the nearest positioned ancestor instead of the viewport (#319)
- `<aha-answer-list expandable>`: forwards `expandable` to every row and re-emits `expand` with `detail.id` and `detail.source`, so the list gets More and the picture tap like a single `<aha-answer-option>` (#319)
- Audience library: the AnswerOption, AnswerOption List, Bottom sheet and DraggableOptions demos show the long-text rows inside a 360 by 640 phone frame; More or the picture slides the sheet up from the bottom of that frame over a backdrop (#319)
- Audience library: Bottom sheet is an Audience library entry only (no standalone component page); AnswerOption and DraggableOptions show the long-text and picture case beside their demos, with More and the picture opening the sheet; the BottomSheet demo shows a picture on top (#319)

### Fixed
- `<aha-rank-list>`: the end padding of a row is halved to 8px, so the drag handle sits closer to the edge (#319)
- Audience library: the light and dark deck columns shrink with the card, so a phone-frame demo is no longer cut off on the dark side (#319)
- `<aha-answer-option>`: the revealed tick and cross, and the correct / incorrect ring, use `--aha-answer-correct` and `--aha-answer-wrong` instead of the ink, so they read in light and dark decks (#319)
- `<aha-answer-option>` and `<aha-rank-list>`: the picture always fills its slot (cover, no slot background) whatever its ratio; long rank rows get equal top and bottom padding; the rank order badge steps down from 28px to 24px (12px numeral) (#319)
- `<aha-answer-option>` and `<aha-rank-list>`: a long text option centres its control, picture and badge vertically in the card instead of pinning them to the top (#319)
- `<aha-chart>`: the hover panel that shows a full label is wider (up to 480px or 90% of the chart) and now stays inside the viewport or iframe on every side, flipping above or below the pointer and shifting sideways (#319)

## 0.306.0 — 2026-10-21
### Added
- Audience → Close: a ✕ for a modal, sheet or overlay on the audience phone, `<aha-button variant="tertiary-deck" size="md" icon-only aria-label="Close">` with the 16px `system-x`. Drawn 36 × 36 (the foundation md icon-only square) instead of the 48 × 48 touch icon-only, with an invisible 44 × 44 hit area so the touch floor still holds; no other button changes. New `sheet` attribute for a white modal or sheet: the glyph is muted grey (`--aha-icon-muted`, 3.45:1 on white) and text-default on hover and press, because the deck ink can be white. Actions (Skip, Back, Remove) stay size touch. (#317)
### Fixed
- Audience → SubmittedCard: the check pip no longer sits on a grey square (the 10% deck-ink wash behind the glyph is removed), and the check is 32px, the size of the WaitingForHost hourglass. (#317)

## 0.303.0 — 2026-10-21
### Added
- Marketing → Testimonials, Pricing, Numbers, Header, FAQ, Logos and Hero: every section now has the same White / Accent background switch as Features. Add the section's `--accent` class (for example `aha-testimonials--accent`, or the layout's own `--accent` class on a Header layout) to lay the pale pink bgAccent surface over white. The pale pink icon squares and picture card in Numbers and the progress track in Hero turn white on Accent so they stay visible; plan cards, tables and testimonial cards stay white. The Hero Pink, Hero Pale Pink and brand Header layouts, the Pricing plan card styles gallery and the Numbers brand band have no switch because they are already coloured surfaces. Footer, Footer banner, Cards and Navigation are not full-width sections on a white page, so they have none. (#322)

### Changed
- Marketing → Testimonials: the Quote cards layout is now white by default, with the pale pink band as its Accent state, like every other section.

## 0.300.1 — 2026-10-21
### Changed
- Marketing → Cards: in the Steps row the optional 3:2 image now sits below the text (number, title, sentence, then image) ([#324](https://github.com/AhaSlides-Product/ahaslides-design/pull/324)).

## 0.300.0 — 2026-10-21
### Added
- Marketing → Cards: a steps row. `aha-marketing-cards__grid--row` lays three Step cards in one horizontal row (three across, `--aha-space-24` gap, one column below 768px, no two-column step), with a three-card example (Build your slides, Share the code, See every answer) beside the Step card. Each card in the row takes an optional 3:2 image above the number (an `<img>` in the card media block, filling it); drop the block for a text-only row. The Step card and every other card are unchanged ([#323](https://github.com/AhaSlides-Product/ahaslides-design/pull/323)).

## 0.294.1 — 2026-10-21
### Fixed
- Collapse: content of an open panel can now overflow it, so a `?` help tooltip, a select dropdown or a popover inside an open `aha-collapse` (ghost or bordered) is no longer clipped. The body is still clipped while it animates open or closed, and reduced motion lifts the clip at once. (#320)

## 0.294.0 — 2026-10-21
### Added
- Marketing → Features and Cards: a Vivid Pink image frame for screenshots and assets whose ratio differs from their slot, or that are light enough to fade into a white card. Add `aha-features__photo--pink-frame` (4:3 rows) or `aha-marketing-card__media--pink-frame` (3:2 cards): the picture is contained, never cropped, with an even inset on `--aha-vivid-pink-100` and the centre Splash from the Background library behind it (its CSS recipe, unchanged). Photos that fill the slot keep `object-fit: cover`. The Features "Alternating with screenshots" layout now uses it, and Cards gets a framed Template card.
- Marketing → Cards: an image-led grid layout, `aha-marketing-cards__grid--image-led`, for sections where readers compare the pictures: two columns at most on desktop, so every image is at least half the content width; four items make a 2 by 2 grid; an odd count makes the first item a wide feature card (image two thirds, title beside it); one column below 768px (a viewport `@media`, not a container query). Text-led sections keep three or four columns.
- Websites → Website composition: rule W10 and criterion W10 ("In an image-led section, is every image at least half the content width and uncropped?"), and the never-crop-a-screenshot and one-frame-ratio-per-section rule with the Vivid Pink frame added to W6.

### Changed
- Marketing → Cards: `.aha-marketing-cards` is transparent in every section, not only `aha-features--accent`; inside a Features section `.aha-marketing-cards__grid` drops its 64px padding and 72rem cap.
- Websites → Website composition: rule W5 now names the pale pink band as the `aha-features--accent` class, never an inline `background: var(--aha-bg-accent)` style. Revert: remove the new classes, rule W10 and criterion W10; the previous Cards and Features CSS is restored by reverting this change. (#318)

## 0.293.0 — 2026-10-21
### Added
- Marketing → Sections → Testimonials: a "Quote cards" layout cloned from the "What our users say" section of the ahaslides.com slide-type pages. A centred heading and lead on the pale pink band (`--aha-bg-accent`), then three equal white cards with the quote at the top and the avatar, name and role pinned to the bottom, stacking to one column at 767px. Three customer avatars are added to `marketing/images/testimonials/` and listed in its manifest. (#316)

### Removed
- Marketing → Sections → Testimonials: the layouts Simple centred 01 to 03, Split image 01 to 03, Card, Card split image and Abstract image, with the CSS only they used (single, caption, logos row, split, panel, media, overlay, collage, dots) and the 19 images only they used. The page now keeps Simple left aligned, Case study cards and the new Quote cards. (#316)

## 0.292.0 — 2026-10-21
### Added
- Websites → Features: every layout has two backgrounds, White (the default, unchanged) and Accent. Add `aha-features--accent` to the section to lay the pale pink `--aha-bg-accent` over white; the icon squares and check marks turn white and keep their pink glyph; cards stay white with their pink icon tile. The docs page gets a White / Accent switch and a code tab for each, plus a "Choosing a background" note: never place an Accent section next to another coloured section. The switch is an opt-in `states` key in `marketing/<page>.json`, off for every other marketing page. (#309)
- Websites → Features: a new layout, Feature card row with 3 cards: a header above one horizontal row of the same DS Feature card as Icon cards, stacking to one column at 767 px. For a row of four, use Icon cards. It supports the White and Accent backgrounds. Revert: remove the `icon-cards-row-3` entry from `marketing/features.json`. (#309)

## 0.290.0 — 2026-10-21
### Added
- Marketing → Sections → Header: an optional G2 reviews row on the 17 layouts whose copy block holds the buttons (Hero Pink, Hero Pink Vertical, Hero Pale Pink, Hero Pale Pink Vertical, Hero Split Image 01, 03 and 05, Hero Screen Mockup 01 to 05, Hero iPhone Mockup 03, Hero Color Card 04, Hero Card Mockup 07 and 08, Hero Simple Text 01). It is five avatars (`aha-avatar-group`), five stars (`aha-rate`, filled to 4.8) and "4.8 Based on 1000 reviews", with a visually hidden label, readable on White, Pale Pink and Vivid Pink. It is off by default: the layout code leaves it out. Hero Split Form 01 (the button sits in the sign-up card) and the six page headers (no button in the copy block) do not get it. (#302)
- Marketing → Sections → Header: a "G2 reviews: Off / On" switch beside the width and surface switches on each layout that has the row. `generate.mjs` gains one generic step: any `marketing/*.json` may carry a block-level `reviews` template and a per-layout `reviews` key. The md and agent.json feeds describe the row and how to turn it on. Other marketing pages are byte-identical. (#302)

### Changed
- Header guidance "Above the fold": the badge slot no longer carries a G2 rating; it points to the G2 reviews row instead. (#302)

## 0.289.0 — 2026-10-21
### Changed
- Icon library: `system-reveal-pinwheel` and `system-reveal-vortex` are redrawn as Bloom wedge (Variant 2), picked from a proposal because the previous pair looked identical to each other at 16–24px and read denser than Bloom, Radar sweep and Crystallise in the same row. Pinwheel is a solid hub with four arrows pointing outward and a clockwise arc above; Vortex is an open 270° clockwise ring with three arrows pointing inward to a centre dot. Names, wrapper attributes and colour are unchanged. The redraw no longer reads as near-identical (about 31% overlap, under the 86% near-duplicate threshold), so `icon-duplicates.intentional.json`'s Pinwheel/Vortex exemption is removed — the pair stands on its own in the near-duplicate gate like every other icon. (#314)

## 0.286.0 — 2026-10-20
### Changed
- Report tables (a report image or a read-only report page) keep the white and light grey zebra rows but drop the horizontal row dividers; the zebra already separates the rows and the lines only added clutter. Updated colour rule 3.11 (changelog v18), the report-images guideline and guide, and the C11 criterion and its evals. Screens of the product app (table surface C4) keep their dividers and plain rows. Requested by Dave Bui. (#313)

## 0.284.0 — 2026-10-20
### Changed
- Bar chart: the value column is now as wide as the widest final value in the chart (measured on data change, resize and font load, never on the count-up text), right-aligned, so every track still ends at the same x and the widest value sits one 12 px gap from the bar end. It was a fixed 100 px column, which left a large gap before short values such as `0`. The unused `--aha-viz-value-width` token (`viz.valueWidth`) is removed; nothing else read it. The gap between bar items goes from 24 to 32 px (`--aha-viz-bar-gap`, `viz.barGap`) and the label-to-bar gap from 8 to 4 px (bar chart only), so each label reads as belonging to the bar below it, not the one above; an image thumbnail, sized as bar + label gap + one label line, shrinks by the same 4 px, and the chart contract now says so. Revert: restore the token and the fixed `min-width` on `.bar-line .value`, `viz.barGap` space-24 and the 8 px label gap. (#312)

## 0.283.0 — 2026-10-20
### Added
- Guideline `Website` (Patterns, environment `web`): how a whole website page is composed from the Marketing sections. Nine rules, each citing the section, token or colour rule it comes from: every band is a DS section (a missing one is a DSN ticket), the padding each section ships, never overridden (96/64 px, 48/24 at 767 px, 32/16 at 479 px for Features, Numbers, Pricing and Testimonials; Hero, Logos and FAQ keep their own), with nothing between sections, 1280 px content and 720 px / 44ch heading blocks, one H1 and one primary action per section with the hero's call to action repeated at the end, band backgrounds by colour rules 3.2 to 3.5, 3.8 and 3.10 (a pale band is a page-level `background: var(--aha-bg-accent)`), real images and registry icons, the Navigation header with `<aha-product-lockup>`, checks at 1440, 768 and 375 px, and gentle motion only. (#310)
- Anti-slop surface `website` (W1 to W9) with its eval set (2 good controls, 10 bad examples on page fixtures, one shared `sections.css` built from the Marketing section CSS and the shipped Navigation markup). The `web` route lists the guideline and judges every website page on `website`, `colour` and `background`; the `aha-design` skill picks `website` for any web page. Anti-slop targets may now name the Marketing library (`marketing`, published as `marketing.llms.txt`). (#310)
### Changed
- Colour rule 3.5 keeps the white first screen for the product app and now lets a web page built from full-width sections open with a Vivid Pink hero (the Hero Pink header layout, Darker Pink Splash hooks per rule 5.1). That hero is one of the two Vivid Pink sections of rule 3.4; the body then alternates white and pale pink (Vivid Pink at 5%) starting with white, so rule 3.3 holds. Website guideline rule W5, the `website` W5 criterion and the Header colour guidance say the same; the eval fixtures now open with the pink hero, and a new bad example (a Darker Pink hero) joins the touching-bands and grey-band ones. Revert: restore rule 3.5, W5 and the fixtures from git. (#310)

## 0.282.1 — 2026-10-20
### Changed
- Canvas judge C5 and C18, the Canvas guideline and the canvas guide no longer tell a builder to put a scrim, chip, caption bar or card behind text. C5 keeps its contrast axis everywhere, including text over a deck background image (WCAG AA against the real composited background); a low-contrast fix is a `textColour` or photo that clears the floor, not a backing layer. C18's ban on a slide-wide scrim is unchanged. Canvas evals 5 (contrast axis restored, neutral fix), 59, 1171, 1198 and the C18 good control re-worded to match (#311).

## 0.282.0 — 2026-10-20
### Added
- The browser files (`lib/`, plus the `fonts/` and `logo/` folders `lib/` loads) are also published to the AhaSlides CDN on every release: `https://assets-cdn-public.ahaslides.com/ahaslides-design/latest/lib/<file>` (5-minute cache, invalidated on each release) and `https://assets-cdn-public.ahaslides.com/ahaslides-design/<version>/lib/<file>` (immutable). The files are byte-identical to jsDelivr's, so a page can switch hosts by changing the base URL only. jsDelivr keeps working unchanged. New workflow `.github/workflows/publish-cdn.yml` (same bucket, CloudFront distribution and AWS secrets as aha-slide-plugin's standalone SDK); `workflow_dispatch` re-publishes. Revert: delete the workflow. (#297)

## 0.281.0 — 2026-10-19
### Added
- Info message under Input, Textarea and InputNumber: help text that is not an error (for example `3 of 10 rows`). Text only, 12/18 in `--aha-text-secondary`, in the error slot with the same 4px gap; the border is unchanged and the field is not `aria-invalid`. Input takes `info-message`; Textarea and InputNumber take a sibling `<aha-field-error tone="info" message="…">`. The consumer passes the string, the DS computes nothing, and an error message replaces it, never stacked (#299)
- `@ahaslides-product/design/input-number.css`: InputNumber now copies Number with unit on antd v6 and ant-design-vue v4. A tertiary ▲/▼ stepper (`system-caret-up/down`) appears on hover or focus, 6px after the digits; `addonAfter` is the muted inline unit (14/21, `--aha-text-placeholder`) 4px after the stepper, inside the field, and `addonBefore` is the same muted text leading (#299)
### Changed
- Field error docs page: demos and snippets for the `icon` variant (under DS inputs) and `tone="info"` (help text), each labelled by when to use it; the default variant is labelled as the hand-built form and respondent one. No change to `aha-field-error.js` (#299)
- Field error glyph is now `system-warning-circle` (was `system-x-circle`) on Input, Select, Counted input, Counted textarea, Textarea, InputNumber, Number with unit and the antd Form error text (#299)
- Error and warning are merged on Input, Textarea and InputNumber: `status="error"` is the one invalid state. `status="warning"` stays as a deprecated alias that renders and behaves as error on Input and Counted textarea (including `aria-invalid` and the error message); on the antd Textarea and InputNumber themes it already renders identically, as both colour tokens are `#1A1A1A` (#299)

## 0.278.1 — 2026-10-20
### Changed
- Colour rules 5.3 and 5.4 (centre and right splash) now state the size basis in the rule itself: the icon's own 802-unit frame (the full 802 by 788 canvas of `logo/thesplash.svg`, margins included) is 4.5 times the shorter side, and a copy cropped to the hooks must be sized by its width over 802, so a hooks-only bounding box (731.4 units, 91.2%) is 4.104 times the shorter side, never 4.5. Both rules had left this to a note on the meeting point, and one port applied 4.5 to a cropped file and came out 9% too big.
- Colour rules section 5 gains "Centre and right in CSS": one copy-paste container-query block (`splash.cssRecipe` in `brand/colour-rules.json`) for the full icon, 4.5 times `min(100cqw, 100cqh)`, meeting point 414 / 802 and 336 / 802 of the icon width from its left and top, 55% down, growing by the square root of the aspect past 16:9 or 9:16 inside `@supports` (older browsers keep the base size), with `--splash-across` set to `.5` (centre) or `.75` (right). Rendered at 16:9, 21:9, 9:16 and 32:9 it differs from `build-splash.mjs` in under 0.01% of pixels. The block is also in `colour-rules.md` and the `splash` object of `colour-rules.agent.json`. A `css-recipe` block type in `colour-rules.mjs` renders it, and a test keeps its figures tied to the generator's. (#306)
Revert: restore rules 5.3 and 5.4 from git and delete `splash.cssRecipe`, the `css-recipe` block and heading in section 5, the `css-recipe` branch and "Splash in CSS" markdown in `colour-rules.mjs`, the `pre` rule in the template and the new test.

## 0.278.0 — 2026-10-20
### Added
- `screen-lint` hard-fails two misuses of the answer colours (colour rules section 11): `answer-colour-text` (11.2) when an `--aha-answer-*` token is a text colour (`color`, `-webkit-text-fill-color`, `caret-color`, a JS style object key, or a Tailwind `text-[…]` / `caret-[…]` value), and `answer-colour-context` (11.1) when one is used where nothing in the rule's selector, the element's attributes or the style object's line names an answer, a correct or wrong mark or a result (`correct`, `wrong`, `incorrect`, `answer`, `result`, `tick`, `cross`, `reveal`, `verdict`, `score`). Rules 11.3 and 11.4 stay with the judge. Opt out per line with `ds-lint-allow: answer-colour (why)`. Revert: delete `lib/screen-lint-answer.js` and its three hook lines in `lib/screen-lint.js`. (#307)

## 0.277.0 — 2026-10-20
### Changed
- Marketing section `Footer banner` is now a Vivid Pink card on the centre Splash background (Darker Pink hooks) with a white heading, white optional paragraph and a white Get started free button with Vivid Pink text, replacing the pale pink Webflow `bg-pink.png` illustration (no image URL left). Button hover, press and focus states are the Hero Pink ones; the section around the card stays white. (#308)

## 0.274.1 — 2026-10-20
### Changed
- Icon library: `system-reveal-pinwheel` and `system-reveal-vortex` are now 1:1 copies of the Radar slide's gen3 reveal icons (slide-type-creator `revealIcons.ts`, last changed in a2a102309), generated by running gen3's own functions: six spokes with open chevron heads, a filled hub (Pinwheel) or centre dot (Vortex), and gen3's clockwise top arc with an open chevron head on its end tangent. The art keeps gen3's `-4 -4 128 128` viewBox and stroke 10, with the ink as the DS source colour so it renders in `currentColor`; `<aha-icon>` still draws the stroke at each size's paired width, which equals gen3's stroke exactly at 32px. Names are unchanged, so consumers only bump the pin. The near-duplicate icon gate gains `icon-duplicates.intentional.json`: a list of exact pairs kept on purpose, each with a required written reason, and the gen3 Pinwheel / Vortex pair is its only entry; every other near-duplicate still fails and the shrink-only baseline is unchanged. An entry whose pair is no longer near-identical fails like a stale baseline entry. Revert: restore the two SVG files from 0.272.2 and re-run `node build-icons.mjs`, then delete `icon-duplicates.intentional.json` and the `intentional` hook in `evaluateDuplicateGate`. (#304)

## 0.274.0 — 2026-10-20
### Changed
- Option row → keyboard: the hover-revealed delete button is no longer a tab stop, so Tab goes from one row's text field straight to the next row's field. Backspace in an empty field of a row that can be deleted (`candelete` not `false`) is the keyboard delete: it emits the same `delete` event and the field declares `aria-keyshortcuts="Backspace"`. The Delete tooltip now reads "Delete (Backspace when empty)". `delete` now carries `detail.source`: `"keyboard"` for Backspace, `"pointer"` for a click, so a host can move focus to the previous row's field after a keyboard delete. `<aha-option-row>` gains a public `focus(options)` method that focuses its own text field, and `<aha-question-list>` uses it to put focus in the previous option's field after a keyboard delete. Mouse behaviour, the event name and `candelete` are unchanged. (#305)

## 0.272.2 — 2026-10-19
### Changed
- Select → caret: the composite Select now shows the same `<aha-icon name="system-caret-down" size="16">` as Select field (passed as `suffixIcon`, #8A8A8A) and flips up while open. `select-theme` exports `selectCaretCss` for the colour and flip; with a custom `suffixIcon` antd no longer swaps in its magnifier while searching. All four Select code flavours and the preview use it. (#301)
- Select field → dropdown: option rows now match Select (40px, 9px 12px padding, 14/22), the popup sits 4px below the control, and the hover and keyboard-active row is #F7F7F7 (`--aha-bg-hover`) instead of the brand tint, which was also the only state it had; hover had no style before. Both popups now use radius 8: Select's was antd's derived 10, off the radius scale (`borderRadiusLG: 8` in `selectTheme`, which also keeps the large control at 8). The selected row now matches Select too: #E70E680D background (`--aha-bg-accent`) with a #E70E68 semibold label, and the check is gone. (#301)

## 0.272.1 — 2026-10-19
### Fixed
- `aha-setting-row`: the "?" help bubble opens below the trigger and fits inside the viewport (start- or end-aligned, wrapping when narrow), so it no longer clips inside a 320 to 383px settings iframe. Slides can drop the `placement="bottom-start"` patch. (#303)
- `aha-option-row`: the inner field's `input` listener ignores any event whose `detail.value` is not a string, so the `value` attribute can never become "undefined" and plain-DOM hosts need no MutationObserver workaround. (#303)

## 0.271.0 — 2026-10-19
### Added
- Logo library: each third-party brand logo fetched from theSVG now also ships in its original colours at `logo/original/<file>`, beside the one-colour file (`originalFile` in `logo/manifest.json`; PDF has no original source and has none). The Foundations → Logo library page shows both files on every brand tile and gives the hover and focus pattern as copy-paste HTML and CSS. `recolour-art.mjs` leaves `logo/original/` alone, and `standards.mjs` checks that every original sits beside its one-colour file and is declared. The Model Context Protocol original is its mark in black, as the source file is the white mark for dark backgrounds. (#262)
### Changed
- Colour rule 2.6, third-party logos: in every interface, the presenter app and website headers and menus alike, a brand logo is one colour at rest and shows its own colours on hover and keyboard focus (a short fade, none under reduced motion), with the tool's name always beside it. A page that lists other products (Marketplace, integrations directory) keeps logos in their own colours at rest as content, in the DS white tile with a grey border, 32px at most; a tool not available yet is greyscale with a Coming soon tag (`<aha-tag color="primary" bordered>`). Brand colour never spreads beyond the logo. Customer logo strips stay one colour. Judge criterion C7, rule 9.4, the colour eval set (case 7 reworded, cases 11 and 12 added), AGENTS.md, PRINCIPLES.md, the `aha-design` skill and `llms.txt` say the same. (#262)
- The design system covers every AhaSlides website: there is no separate marketing web surface. The `marketing-web` environment is renamed `web` ("Websites": landing, pricing, blog, careers and campaign pages) and now routes like `product`: owner the design system team (#design-system-agents), plugin `ahaslides-design:aha-design`, judge `anti-slop.md`, lint `screen-lint.mjs --surface=product`. Breaking for any item that declares `marketing-web`: declare `web` instead. Video and social / ads keep their own route. (#262)
- Agent plugin: the `aha-design` skill description, the prompt mandate hook and the plugin description now send landing, pricing, blog and careers pages to `aha-design`; only brand voice, email, video and social / ads creative go to aha-marketing-skills. (#262)
- Typography judge J7: the DS type scale governs every screen and website page; a landing-page hero takes a display role instead of being treated as a separate brand surface. The matching eval now expects J2 and J7 to fail and a display role as the fix. (#262)
- Docs site: the "Marketing" header tab is renamed "Websites", matching the `web` environment; docs search labels those pages Websites too. The `marketing/` folder, its page URLs and the `marketing.*` feed names are unchanged. (#262)
- The old `marketing-web` id is still accepted for one release as a deprecated alias of `web`: items that declare it validate and route as `web`, and `colour-rules.agent.json` `rulesByEnvironment['marketing-web']` mirrors `web`. It is not a sixth environment and is not listed in `llms.txt` Routes. (#262)

## 0.270.0 — 2026-10-19
### Added
- Marketing → Sections → Header: a "Choosing a header" block (one goal and one primary button, layout by page goal, copy, above the fold, colour rule 3.5, one h1, measuring) and a "Use for" line on each of the 24 layouts. `generate.mjs` gains one generic step: any `marketing/*.json` may carry a page-level `guidance` block (`title`, `intro`, `points`) and a `useFor` line per layout, rendered on its docs page and added to its `.md` and `.agent.json` feeds; sections without them are unchanged. Environment: marketing-web. Every Vivid Pink surface on the Header page now carries the DS Splash, drawn to the exact frame in CSS rather than from a cropped file: a splash layer (`position:absolute; inset:0; overflow:hidden; container-type:size`) behind the copy holds one `<img>` of the new single-colour icon `backgrounds/splash-icon-pink.svg` (the real Splash icon in Darker Pink, built by `build-splash.mjs`, with a white twin and an `icons` list in `backgrounds/manifest.json`). Container units size it as the generator does (4.5 times the shorter side, growing by the square root of the aspect past 16:9) and put the meeting point 50% across (centre) or 75% across (right) and 55% down; at 1440x640, 1280x520 and 375x720 the position matches `buildSplash` within 0.01px. Right where the copy is on the left (Hero Pink, Hero Pale Pink, Hero split image 01, 03 and 05, Hero split form 01, Hero screen mockup 02 and 04, Hero iPhone mockup 03, Hero color card 04, Hero card mockup 07, Header left tabs, Header left brand and Header left tabs brand), centre for the rest; white and Pale Pink states are unchanged and the inline hook SVG is gone from Hero Pink and Hero Pink Vertical. `generate.mjs` also maps `/backgrounds/` to the build site. Revert: delete `guidance` and the `useFor` lines from `marketing/header.json`, the `guidance`/`useFor` branches in `generate.mjs`, the splash layer markup and rules in each layout, and the two icon files, `buildSplashIcon`/`iconSet` and their manifest and test entries (restore the two inline hook SVGs from git). (#300)
- Marketing → Sections → Header: a White / Vivid Pink switch beside the width switch on each layout (Hero Pink and Hero Pale Pink families: Vivid Pink / Pale Pink), driven by a per-layout `states` list in `marketing/header.json`. `generate.mjs` renders the switch only for a layout with more than one state, so every other marketing page is unchanged.

### Changed
- Header → every layout, every state: no image has a white or framed border any more. The white 12px card behind the image on Hero Pink, Hero Pink Vertical, Hero Pale Pink and Hero Pale Pink Vertical is gone, as are the padded, bordered frames on Hero Screen Mockup 01 and 03; each image keeps its own `--aha-radius-xl` corners and sits straight on the section surface. The dead `__card` rules on the image-only layouts are deleted. The sign-up form card on Hero Split Form 01 is kept (it holds a form, not an image). Colour rule 4.7 now reads "The key visual image sits directly on the surface with no white card, border or frame around it." (#300)

### Fixed
- Header → Hero Split Form 01, Vivid Pink state: the buttons inside the white sign-up card took the on-pink styling (white on white). They now keep the standard primary and secondary styling.
- Header → Hero Card Mockup 08, Vivid Pink state: the checklist heading was dark on Vivid Pink; it now uses the surface's ink colour.

## 0.268.0 — 2026-10-19
### Added
- Icon library: five reveal-pattern glyphs, drawn in the DS for the Radar slide's settings panel, as four diagonal arrows with solid wedge heads on the 16px grid (straight vertices on the 0.5 grid): `system-reveal-bloom` (four arrows outward from a solid hub), `system-reveal-pinwheel` (an X of outward arrows with a hub under a clockwise arc arrow), `system-reveal-radar-sweep` (a hexagon with a sweeping hand and a filled sector), `system-reveal-vortex` (four inward wedges under a clockwise arc arrow) and `system-reveal-crystallise` (four arrows inward to the centre). Wedge heads are filled paths with the stroke on top, as in `system-info`; `currentColor`, three or more meaning words each. The registry now holds 310 names (305 glyph files plus 5 aliases). `aha-card-select` icon-only mode now shows each card's label as an `<aha-tooltip>` bubble (the shared tooltip look), on mouse hover and keyboard `:focus-visible` only, never on a tap or pointer focus. The native `title` is dropped in that layout so the browser draws no second tooltip; `aria-label` stays. The bubble opens above the card, flips below near the top of the viewport and aligns to the grid edge near a side. The labelled layout is unchanged. Revert: delete the five `icons/svg/system/system-reveal-*.svg` files and their `icons/meaning.json` lines, restore the 305 count, re-run `node build-icons.mjs`; for the tooltip, revert `lib/aha-card-select.js` and delete `tests/card-select-tooltip.*`. (#296)

## 0.265.0 — 2026-10-18
### Changed
- Marketing → Sections: the site navbar is now its own `Navigation` page (`marketing/navigation.json`, one layout, `Site navbar`); the `Header` page keeps the four Hero Pink banners, the fourteen heroes and the six page headers (twenty-four layouts) and its summary and highlights no longer mention the navbar. The navbar's HTML, CSS and `aha-header__*` classes are byte-identical, so pasted code keeps working. The old `marketing/header/` URL stays valid and now shows the heroes. No new tokens, colours or components. Environment: marketing-web. Revert: delete `marketing/navigation.json` and move its `Site navbar` layout back to the front of `marketing/header.json`. (#292)

## 0.264.0 — 2026-10-18
### Changed
- Marketing → Sections: the buttons in `Hero`, the four header heroes (`Hero Pink`, `Hero Pink Vertical`, `Hero Pale Pink`, `Hero Pale Pink Vertical`) and `Features` now copy the Button contract's xl size per state: 52px high (`height`, line-height 1, no wrap), radius `--aha-radius-lg` instead of the pill (the header heroes were radius 8), primary elevate shadow and press colours, a 2px `--aha-bg-base` gap plus a 4px `--aha-button-focus-ring` focus ring, secondary with the elevate-secondary shadow, an inset pale-pink fill on hover and press and the contract's border-hover and border-press colours, and no press lift (the `translateY(1px)` is gone). The transition is on background, border-colour, shadow and colour only, and off under reduced motion. The white button on the pink header heroes keeps its colours: only shape and states change, and its focus ring stays white on the pink surface. ([#291](https://github.com/AhaSlides-Product/ahaslides-design/pull/291))

## 0.262.0 — 2026-10-16
### Added
- Marketing section `Testimonials` (Marketing → Sections), in the layouts of the Untitled UI testimonial sections the marketing team picked (layout only; no Untitled UI photo or asset): Simple centred 01-03, Simple left aligned, Split image 01-03, Card, Card split image, Case study cards and Abstract image. Each layout has its own labelled preview and paste-and-run snippet. Every placeholder (customer photos, split photo, collage, case study covers) is an `<img>` on a real image file with alt text, and every avatar an `<aha-avatar>` on a photo, listed with source and licence in `marketing/images/testimonials/manifest.json`. Every value comes from the DS: `<aha-rate readonly size="sm">` for the rating, `<aha-avatar>` (40 and 64) for avatars, `<aha-button variant="secondary" icon-only>` for arrows, the Cards page Testimonial and Case study cards for the quote, person and card anatomy, the Features section for the frame, header block, split grid, photo ratios and breakpoint padding, the Logos section for the greyscale logo row, and `carouselTheme` for the dots. What the DS does not define yet is listed under Composed of as missing, each with a DSN ticket (DSN-956 to DSN-963) and its stand-in. Carousel layouts are a native scroll-snap track, no autoplay, and a track that scrolls with the arrow keys. Company logos are trimmed copies of the Logos section data (no baked-in whitespace) rendered at one fixed 32px height with width auto, object-fit contain and the left edge on the text column, so every logo shares one alignment and optical size. `generate.mjs` gains one optional step and one small change for marketing sections: the `layouts` step of the Features section (#286) gains `layoutKind` and `classes` so another section can reuse it, and an `imagePath` field resolves the `{{images}}` and `{{logos}}` tokens to the docs site and ships `marketing/images`; a marketing section with `composedOf` gets a Composed of table, and the preview frames also load `aha-avatar` and `aha-rate`; sections without them are unchanged. Revert: delete `marketing/testimonials.json`, `marketing/images/` and the `imagePath` branch in `generate.mjs`. (#290)

## 0.261.0 — 2026-10-18
### Added
- Marketing section `Numbers` (Marketing → Sections), logged from the Webflow Numbers sections: five layouts, each with its own labelled preview and paste-and-run snippet, in the layouts of the Untitled UI metrics sections the marketing team picked (layout only; no Untitled UI photo or asset). Simple with actions 01 (header and buttons across the top, four numbers in a row), Simple with actions 02 (header and buttons beside a two-by-two grid with an icon), Simple centred text (centred icon and header, three numbers split by dividers), Split image 02 (picture beside a two-by-two grid) and Split image 02 brand (the same on the brand band). Every value is a DS token or the value an existing DS component ships. A number is the Statistic card's (display font, `--aha-size-h2` to `--aha-size-h1`, semibold, primary colour, the card's title and text). The buttons are the Button contract's xl size, state for state (52 high, `--aha-radius-lg`, 16px semibold, the primary and secondary hover, press and focus-ring values, no lift). The icon is the Feature card's (48px, `--aha-radius-default`, 24px glyph). The brand band is the Hero banner's solid Vivid Pink with its white text. The picture is the DS image placeholder (4:3, as in the Hero banner) in a card: pale pink on white and white on Vivid Pink, per colour rule 4.7. Classes are `aha-numbers` plus one `aha-numbers--<layout>` modifier, each section is a container-query block (991, 767 and 479 px). `generate.mjs` reuses the marketing `layouts` branch (its `layoutsIntro` names the Untitled UI metrics family, each layout names its `class`), plus one small change: a layout snippet points the placeholder image at the build. Revert: delete `marketing/numbers.json`; the snippet change is inert for the other sections. (#289)

## 0.259.0 — 2026-10-18
### Changed
- Marketing → Sections → `Header` is now one section with twenty-five layouts, each with its own name, labelled preview and paste-and-run code (the Features pattern): `Site navbar` (the existing header, unchanged), the four Hero Pink banners (`Hero Pink`, `Hero Pink Vertical`, `Hero Pale Pink`, `Hero Pale Pink Vertical`), fourteen heroes (`Hero split image 01`, `03`, `05`, `Hero split form 01`, `Hero screen mockup 01` to `05`, `Hero iPhone mockup 03`, `Hero color card 04`, `Hero card mockup 07`, `08` and `Hero simple text 01`) and six page headers (`Header centered`, `Header left tabs`, `Header centered brand`, `Header left brand`, `Header left tabs brand`, `Header space between buttons brand`; "brand" is our Vivid Pink surface). The heroes and headers are rebuilt from layout only, in DS tokens and the DS button and input styles (no third-party code, text or assets). Every picture, screenshot and phone or card visual is a real `<img>` of the DS placeholder image (`marketing-assets/image-placeholder.svg`), cropped to its slot by CSS; nothing is drawn in HTML. Dropped because the DS has no equivalent: avatar stacks, star ratings, logo rows, the grid and dot backdrops, and the decorative arrows. Each layout's classes are scoped to it (`aha-header-section-<layout>`), so any of them can share a page. They replace the separate `Header section` nav group and its four Hero Pink pages; the optional `group` field on a marketing section (0.222.0) is removed, as nothing else used it. `generate.mjs` lets a `layouts` entry carry an optional `class` and no `reference`; Features renders byte-identically. No new tokens, colours or components. Revert: restore `marketing/header.json` and the four `marketing/hero-*pink*.json` files and the `group` branch of the Marketing nav in `generate.mjs` from before this change. (#287)

## 0.258.0 — 2026-10-18
### Added
- Marketing section `Pricing` (Marketing → Sections) and a new `Pricing card` type on the Marketing Cards page, in the layouts of the Untitled UI pricing sections the marketing team picked (layout only; no Untitled UI image or art). The Pricing card (plan name, optional Most popular DS Tag, price and period, billing line, feature list, buttons) is one Cards type on the Card anatomy with the marketing radius and `--aha-*` tokens, with style modifiers (featured in Vivid Pink, centred, wide, gray, tint, badge, dot, accent line, icon offset, banner, callout, plan icon, second button). The Pricing page adds ten section layouts around it: Simple cards (icon, callout, features, wide), Featured cards (icon, callout, offset icon, benefits) and Large table (plain, and with a highlighted plan and a team-size slider), plus a gallery of the twelve single-plan Untitled UI styles as options of the one card. Plan buttons are the DS Button, tags the DS Tag, the billing toggle the DS Segmented control (DS Switch for the Abstract angles style) with a DS Tag for "Save 33%", Yearly selected first and only where the Untitled UI original has a toggle; comparison tables are semantic `table`s with DS Table values, a help DS Tooltip on each row, check and minus icons with hidden text, and one block per plan on phones, as in Untitled UI. Untitled UI dark surfaces are Vivid Pink surfaces (logged in `docs/landing-webflow-scan.md`). `generate.mjs` gains one optional step for marketing sections: `includeCards` prepends the named Cards snippets' CSS to the section; sections without it are unchanged, and the frame preview imports the Segmented, Tag, Switch and Tooltip components. Revert: delete `marketing/pricing.json`, the `pricing` snippet in `marketing/cards.json` and the `includeCards` step in `generate.mjs`. (#288)
### Changed
- `aha-switch` and `aha-segmented` forward a host `aria-label` to their inner `role="switch"` and `role="tablist"`, so a billing switch or toggle has an accessible name. No change when the attribute is absent. (#288)

## 0.255.0 — 2026-10-18
### Fixed
- `aha-scale-slider`: the thumb's hover ring only shows under `(hover: hover) and (pointer: fine)`, so a tap-then-stick hover on a touch screen no longer paints a ring clipped flat at the min/max ends; the keyboard focus indicator is unaffected. The live readout no longer repeats an end label that is just the value's own text (`5` instead of `5: 5`); a label that differs from the value still shows (`5: Always`). (#294)

## 0.244.0 — 2026-10-15
### Added
- Marketing > Components > Cards is now one block per card type: the card name, a live preview of that card at its real grid-column size (one cell of the 3 / 2 / 1 column grid, the other cells empty) with its own breakpoint switcher (Wide, Desktop, Tablet, Phone), then its Show code toggle (the card inside its grid wrapper). Each switcher resizes only its own preview. The page-top whole-grid preview and the "The whole grid" code section are gone; the Load the tokens once footer stays. (#272)

## 0.237.0 — 2026-10-16
### Added
- Usability review (Nielsen Norman Group's 10 heuristics) on top of the anti-slop judge: new `usability` surface (U1 to U10) in `anti-slop/criteria.json`, a "Usability review" section in the `aha-design` skill (tier 1 from the diff on every UI change, tier 2 from a rendered screenshot only for a new or reshaped screen, dialog, form or flow), and the Stop hook adds the surface to every judged UI change. `AHA_DESIGN_USABILITY_DISABLE=1` switches only this review off. (#293)

## 0.223.0 — 2026-10-16
### Added
- Marketing section `Features` (Marketing → Sections), logged from the Webflow Features sections: eleven layouts, each with its own labelled preview and paste-and-run snippet, in the layouts of the Untitled UI features sections the marketing team picked (layout only; no Untitled UI photo, device image or asset). Alternating with screenshots (Alternating layout 02), Alternating with photos (04), Icon grid (Simple icons 03), Icon list with photo (Icons and image 02), Icon list with video (03, poster and play button, no autoplay), Icon list with wide photo (04), Icon cards (Icon cards 01), Icon cards with side header (02), Icons around a phone screenshot (Icons and mockup 04), Icons around a results screenshot (05) and Tabs with screenshots (Tabs mockup 07, working WAI-ARIA tabs with arrow keys, Home and End, mapping onto the Webflow Tabs element). Every picture is a neutral image slot (4:3, 16:9 or portrait 3:4, the Cards and Hero banner ratios) to swap for a real image; nothing is recreated in HTML. Values follow what the DS already ships: the eyebrow, title, lead and buttons are the Hero section's, the icon square and Learn more link are the Feature card's, section padding and width are the Footer banner's and Cards', the framed overlap is the Hero banner's, and the tab rail follows the DS Tabs left rail. The two icon-card layouts reuse the DS Feature card from the Cards page unchanged and only add the grid. Classes are `aha-features` plus one `aha-features--<layout>` modifier, and each section is a container-query block stepping down at 991, 767 and 479 px. `generate.mjs` gains one optional step for marketing sections: a `layouts` list renders a preview and code panel per layout; sections without it are unchanged. Revert: delete `marketing/features.json` and the `layouts` branches in `generate.mjs`. (#286)

## 0.222.0 — 2026-10-16
### Changed
- Marketing → Sections: the four heroes are now four separate sections, each with its own name, nav entry, preview and code panel: `Hero Pink`, `Hero Pink Vertical`, `Hero Pale Pink` and `Hero Pale Pink Vertical` (replacing the single `Hero banner` page), listed together under a new left-nav group `Header section` (an optional `group` field on a marketing section; sections without it stay where they were). Markup, styles and tokens are identical to 0.221.0; the old `Hero` section is unchanged. The `variants` option added to `generate.mjs` in 0.221.0 is removed (nothing else used it). The image slot in each hero is a real `<img>` (with alt text) pointing at a new DS placeholder image, `marketing-assets/image-placeholder.svg` (served at `/marketing-assets/image-placeholder.svg`, published in the package), not a div. `generate.mjs` copies the folder to the site and points a section's placeholder URL at the build being previewed. Revert: restore `marketing/hero-banner.json` and the `variants` branches in `generate.mjs`, delete the four new JSON files and `marketing-assets/`. (#285)

## 0.221.1 — 2026-10-16
### Fixed
- **`<aha-chart>` column values moved inside a bar now read at 4.5:1 and stay within the bar.** The ink is whichever of the chart ink and solid white has the higher contrast ratio on the bar fill (`readableInkOn` assumed pure black, which left `#1A1A1A` at 3.86:1 on Vivid Pink); Vivid Pink always takes solid white (colour rule 6.4). A label is only placed inside when its text and padding fit the bar width, otherwise it sits just beyond the reference line. New "Signed decimals on the line" case on the chart page and tests at 358 px with two-digit and signed decimal values. (#284)

## 0.221.0 — 2026-10-16
### Added
- Marketing section `Hero banner` (Marketing → Sections), logged from the Webflow components Hero Pink and Hero Pink Vertical (Top sections): a Vivid Pink section with Darker Pink Splash hooks, white headline and body, a white Get started button and a white image card, with the image beside the copy or under centred copy (`--vertical`). Each layout also has a pale pink version (`--pale`: Vivid Pink at 5% surface, black text, the DS primary button, hooks in Vivid Pink at 5%), so one block gives four combinations. The existing `Hero` section is unchanged. Rule 3.5 (the first screen is white) clashes with a coloured hero; the clash is logged in `docs/landing-webflow-scan.md` and the colour rules are not edited. `generate.mjs` gains one optional step for marketing sections: a `variants` list shows every variant in the preview and adds a code panel for each; sections without it are unchanged. Revert: delete `marketing/hero-banner.json` and the `variants` branches in `generate.mjs`. (#280)

## 0.220.3 — 2026-10-16
### Fixed
- **`<aha-stat-tile>` shows whole numbers in its change.** A percentage-point change was one decimal ("0.3 pts"); it now rounds to whole points ("3 pts", singular "1 pt", "<1 pt" for a non-zero change under one point, arrow direction kept), and a relative change under 1% reads "<1%" instead of a decimal, as the Report images guideline (C8) requires. An unchanged value still reads "No change", never "0" or "-0". A new "Whole percentage points" demo on the stat tile page and `tests/stat-tile-whole-points.test.mjs` cover it. (#283)

## 0.220.2 — 2026-10-16
### Fixed
- **`<aha-chart>` column values no longer sit on the reference line.** When a value label's box would cross an OKR target or Average line, the label moves inside the top of its bar in whichever ink reads on that fill (or just beyond the line when the bar is too short), so the number stays readable. Negative columns mirror this; the line type is untouched. A new "Value on the line" case on the chart page and a `tests/column-reference-labels.test.mjs` contract check that no value label box intersects the line or its label. (#282)

## 0.220.1 — 2026-10-16
### Fixed
- **`screen-lint` and the judge no longer flag the Skeleton loading shimmer as a gradient fill.** A `linear-gradient` whose stops are only the neutral skeleton greys (`--aha-bg-hover`, `--aha-bg-container-secondary`, `--aha-split`, or their `#F7F7F7` / `#F1F1F1` values), in a rule that sets an `animation` swept by a `background-position` keyframe, is the DS Skeleton's sanctioned loading animation, so `lib/aha-card.js` and `lib/aha-statistic.js` pass unchanged and consumers vendoring them can drop their `ds-lint-allow` lines. Any static grey gradient, and any gradient with a coloured stop, still fails. No component's look changes; rule 3.10, the Background guideline and the judge criterion state the exception (#281)

## 0.220.0 — 2026-10-16
### Changed
- **Colour rules v15: rule 3.11 covers reports, not only images**, asked for by Dave Bui. A read-only report page that a report routine publishes (a dashboard opened from a link, never operated) looks the same as the static image of the same report: Vivid Pink at 5% number plates (`<aha-stat-tile look="accent">`, as many as the report needs) and table rows that alternate white and light grey `#F7F7F7` (`--aha-bg-container-secondary`, the light grey rule 3.6 allows for table surfaces). Report zebra rows were Vivid Pink at 5% in 0.215.0 and are light grey now: too much pale pink, Dave said. The `report-image` environment keeps its name and is now labelled "Reports: static images and read-only report pages"; the Report images guideline becomes "Report images and pages" (same URL), and the judge passes a report page with accent tiles and light grey zebra rows on the `background`, `table` and `report-images` surfaces and fails pale pink table rows (6 new eval cases). Screens of the product app, its Report screens included, are unchanged (rules 3.2 and 3.7) (#279)
### Fixed
- **`<aha-chart type="column">` labels no longer collapse to "1…" on a phone.** On a signed column chart (negative values or a reference line), labels that do not fit their columns on two lines stay on one line and show every Nth label, counted back from the latest, which is always labelled; a value label never overlaps a neighbouring bar or label (it steps down to 14px, then 12px, then only the clear values show, counted back from the latest), which also removes the square notch a neighbour's label cut into a bar; and dense charts keep the 8px phone gap, so 12 columns stay columns at 390px. Wide charts are unchanged (#279)
- **`screen-lint` no longer flags a one-colour gradient as `gradient-fill`.** A gradient whose stops are all the same colour (the `linear-gradient(tint, tint), white` idiom that lays a translucent tint flat over white) is a flat fill, so `lib/aha-chart.js` passes unchanged and consumers can drop their `ds-lint-allow` line; any gradient that changes colour still fails (#279)

## 0.216.0 — 2026-10-16
### Added
- **Counted Textarea variant (React antd v6 and Vue ant-design-vue v4).** The character count now sits inside the field, bottom-right, and shows the characters left (193 for 7 of 200) only while the field is focused, like `<aha-counted-textarea>`; the field reserves a 22px bottom gutter so revealing it never shifts text, resize is off and the count stops at 0. Opt in with `className="aha-textarea-counted"`, `showCount={{ formatter: textareaRemainingCount }}` and `import '@ahaslides-product/design/textarea-counted.css'`; the plain Textarea is unchanged. New exports `textareaRemainingCount`, `textareaCountedClassName` and `textarea-counted.css`. (#278)

## 0.215.1 — 2026-10-16
### Fixed
- **`<aha-stat-tile>` keeps a very long value inside the card.** The value now shrinks (32px down to 12px) to fit the tile's inner width, so a figure such as 1,234,567,890 or $1,234,567.89 no longer spills past the card edge in a 160px or 240px tile, and it never breaks mid-number; short values keep 32px wherever they fit. (#277)

## 0.215.0 — 2026-10-16
### Added
- **`<aha-chart type="line">`** for 1 to 4 series over time, in the chart colour order: end-value labels that never overlap (pushed apart, with a short leader in the series colour), one marker shape per series at labelled ticks and the last point, `null` breaking the line, x labels thinned back from the latest period, and an optional right axis (`axis: 'right'`) whose legend names each series' axis, with the end labels outside its ticks. Live data morphs the existing lines to the new values, and the axis picks the division count that wastes the least span (a top value of 50 reads 0 to 50). Options `height`, `endLabels`, `format` (number, compact, percent), `rightFormat`, `zero` (DSN-943) (#276)
- **Column charts take negative values and a reference line.** A negative value draws below a zero baseline in `--aha-border-strong`, same colour as a positive one, with direction shown by position and corner shape; `options.reference: { value, label }` adds a dashed `--aha-text-secondary` line with its label at the right end, or in a key above the plot when the label would take more than 30% of the width. Once a column chart has gone signed it stays signed, so live data crossing zero animates in place; on a narrow chart the column labels end in an ellipsis (DSN-944) (#276)
- **Report images guideline** (`guidelines/report-images.json`) and its judge surface `report-images` (13 criteria, 15 eval cases): size and density, type, series order and the top 3 plus Other rule, end labels, twin-axis legends, gaps, notes on real zero runs, tick density and K, M and whole-percent formats, sentence-case titles with no em or en dashes, missing-glyph fallback, zebra rows on static tables only (white and Vivid Pink at 5%, a 2px Vivid Pink header rule) and the number plate look (DSN-945) (#276)
- **`<aha-stat-tile>`**, a KPI tile: a large semibold value, the change against `previous` as an absolute number and a percent (percentage points for a percent value), and a comparison caption; a rise is black with an up arrow, a fall white on a black pill with a down arrow. Flat white card with a Vivid Pink top bar, or `look="accent"` (Vivid Pink at 5%) for a static report image or the one highlighted panel; 1 to 6 per row with `<aha-grid min="160px">`, wrapping as the row narrows (DSN-946) (#276)
- **Colour rules v14: a `report-image` environment and rule 3.11**, asked for by Dave Bui. In a static report image, table rows alternate white and Vivid Pink at 5% and a number plate sits on Vivid Pink at 5% with black text and a Vivid Pink top bar; rules 3.2 and 3.7 do not apply there (#276)
- **Static status glyphs** for images, email and exports: `lib/static-icons/<ink>/<size>/<name>.svg` (ink or white; 12, 16, 24, 32), ten registry glyphs under their registry names with the colour baked in and the `<aha-icon>` stroke width, generated by `build-static-icons.mjs` and checked by a test; also exported as `@ahaslides-product/design/static-icons/*` (DSN-947) (#276)

## 0.213.2 — 2026-10-15
### Changed
- Marketing section previews sit in a fixed-height container (640px, or 70% of the screen height when that is smaller): a tall section scrolls inside it and a short one is centred, so switching width or opening a menu no longer moves the rest of the page. (#275)

## 0.213.1 — 2026-10-15
### Changed
- Marketing pages: each Paste-and-run HTML, Load the tokens once and card-type block shows its one-line description and Show code on the same row; the button drops below the text on narrow screens. (#274)

## 0.213.0 — 2026-10-15
### Added
- Marketing section `Logos` (Patterns → Marketing sections, Webflow CMS collection list `div-block-250`), matched to the live ahaslides.com survey creator page at 1440px, 991px, 767px and 390px: a row of greyscale customer logos that slides left over 20s, linear and repeating, like the Webflow Infinite logo interaction, and stops under reduced motion. The loop shifts by one set plus the gap, so it restarts with no 40px jump (the live strip jumps), and the logos load eagerly so none is blank when it slides in. Below 768px the set grows to its content, so the logos no longer overlap the second copy (they do on live). The logos are not typed into the markup: the section renders them from `marketing/data/logos-cms.json`, the published CMS list with its source URL and fetch date. `generate.mjs` gains one optional step for marketing sections: a `dataFile` plus an `itemHtml` template expand `{{items}}` in the section HTML; sections without them are unchanged. (#267)
### Changed
- Logos strip: the logos are about 25% larger than live at every width (80px to 100px wide at most, 110px to 138px at 1920px, 40px to 50px tall at 991px and below, 60px to 75px tall at 479px and below); the loop shift is unchanged. Growth to align the live site. (#267)

## 0.211.1 — 2026-10-15
### Changed
- The Marketing sidebar lists Components above Sections, and the Marketing tab opens on the first component. (#273)

## 0.211.0 — 2026-10-15
### Changed
- Settings fields fill a stacked row: `<aha-setting-row layout="stack">` and the settings list's stacked item make every DS field in the control slot (input, counted input and textarea, number with unit, select) full width, also when the field sits inside a wrapper with helper text. Inline rows are unchanged (fields keep their 240px width). The fields read a new inherited `--aha-field-width` (fallback 240px). (#271)
- Settings fields have one size, the 40px default: no small and no large. `<aha-number-with-unit>` (settings only) drops its `size` attribute: `size="large"` now renders the 40px default. `<aha-input>`, `<aha-counted-input>`, `<aha-counted-textarea>` and `<aha-select>` keep `small` and `large`/`lg` for the audience field and other surfaces, but the Input, Counted input and Select field pages no longer show a small or large example (their size playground control is gone) and say a settings panel uses the default only. The AntD Select page is unchanged. (#271)
### Added
- `screen-lint --surface=settings` hard-fails `size="small"`/`"sm"`/`"large"`/`"lg"` on a settings field (rule `field-size`, markup, factory, schema and `setAttribute` forms) and `maxlength` on `<aha-input>` (rule `input-maxlength`; use `<aha-counted-input>`, counter inside the field on focus). The plugin blocks both at write time in a slide type's `settings.*`. (#271)
- Settings rule `field-size-and-width` and judge criterion C19: default size only, full width when stacked, counter inside the field shown on focus; the skill notes that an AntD or slide-type-creator `size="large"` field maps to the DS default, as does a `size="small"` one. (#271)
### Fixed
- The settings guideline described the CountedInput counter as a sibling beside the field; it is an overlay inside the field. `<aha-select>` (select field) now declares its environment. (#271)

## 0.209.0 — 2026-10-15
### Changed
- Right splash (Brand colour rules 5.4, 5.7 and the layouts table): the icon is now 4.5 times the shorter side and grows in frames wider or taller than 16:9 like the centre splash (1.41 times at 32:9, 1.15 times at 21:9). The meeting point moves to 75% across and 55% down. New `wideFrameAspectThreshold` and `wideFrameFollow` fields on `splash.layouts.right`. The six right files in the Background library are rebuilt. Rule 5.7 no longer says the right splash matches the PDF. Centre and minimal are unchanged. (#270)

## 0.206.0 — 2026-10-15
### Fixed
- Marketing section pages: an opened Show code block is capped at 70% of the screen height again and scrolls inside, as the code blocks did before 0.200.2. (#266)

## 0.204.0 — 2026-10-15
### Added
- Marketing → Components → Cards: eight meaning cards for the marketing sites (Testimonial card, Case study card, Template card, Feature card, Step card, Statistic card, Article card, Integration card), built on the Card anatomy with the marketing radius. Framework-free HTML and CSS bound to `--aha-*` tokens under the `aha-marketing-card` class with one `aha-marketing-card--<type>` modifier per card, one paste-and-run snippet per type plus the 3, 2 and 1 column grid (breaks at 991, 767 and 479px). Linked cards use one stretched link and lift on hover; Testimonial, Statistic and Step cards stay static. Images are neutral placeholders.
### Changed
- The Marketing sidebar is split into Sections (Header, Hero, FAQ, Footer banner, Footer) and Components. Section pages are unchanged. (#269)

## 0.203.1 — 2026-10-15
### Fixed
- Minimal splash: the longer side counts as at most twice the shorter side, so in very wide or tall frames (a 6:1 web hero) the hooks keep their 2:1 size and stay in their corners instead of crossing the middle. Frames between 1:2 and 2:1 and all ready-made backgrounds are unchanged. (#263)

## 0.203.0 — 2026-10-15
### Changed
- Centre splash (Brand colour rules 5.3, 5.7 and the layouts table): in frames wider or taller than 16:9 the icon grows by the square root of how far the frame goes past 16:9, so a 32:9 frame gets 1.41 times the size and a 21:9 frame 1.15 times, and the top-right hook no longer dominates. The meeting point now sits 50% across and 55% down in every centre frame. New `wideFrameAspectThreshold` and `wideFrameFollow` fields on `splash.layouts.centre`. The six centre files in the Background library are rebuilt. Right and minimal are unchanged. (#265)

## 0.202.0 — 2026-10-15
### Added
- `screen-lint.mjs --surface=settings` for a slide type's settings panel. On top of the product checks it hard-fails a raw `<button>`, `<input>`, `<select>`, `<textarea>` or `role="switch"` (`raw-control`) and any `<aha-*>` tag that `lib/settings.js` does not register (`unregistered-element`). The allowed tags are generated from the settings entry into `lib/settings-elements.js`, so the list cannot drift. A control the DS does not ship keeps its tag with `ds-lint-allow: raw-control (why)`. The settings anti-slop judge gains C18, "Settings controls come from lib/settings.js". The canvas, audience and product surfaces are unchanged. (#268)

## 0.200.2 — 2026-10-15
### Changed
- Marketing section pages (Marketing → every section) are shorter. The intro is one line, the first highlight. Paste-and-run HTML and Load the tokens once sit behind the docs' Show code toggle, and the remaining highlights move to a Details list at the end of the page. The paste-and-run code and the feeds are unchanged. (#264)

## 0.200.0 — 2026-10-15
### Added
- Marketing section `FAQ` (Patterns → Marketing sections, Webflow component FAQ, built on Relume `uui-faq01`), matched to the live ahaslides.com AI presentation maker page at 1440px, 768px and 375px: a centred heading over four question rows. Each row is a real button with `aria-expanded` and `aria-controls`, so Tab, Enter and Space work and the DS focus outline shows; the answer opens over 0.3s ease-out (`--aha-motion-slow`, `--aha-ease-out`) and the plus turns into a minus. All rows start closed and any number can be open at once. The motion stops under reduced motion. Side padding steps to 64px at 991px and 32px at 479px, the heading and question type step down at 991px and 767px, and every value is an `--aha-*` token. Where the DS still differs from Webflow is listed in `docs/landing-webflow-scan.md`. (#256)

## 0.198.2 — 2026-10-15
### Changed
- Canvas Library: the Chart and Components pages show the same single CDN tag, `lib/canvas.js`, which registers `<aha-chart>` and the canvas controls. `lib/aha-chart.js` still works on its own. (#261)

## 0.198.1 — 2026-10-15
### Fixed
- Marketing tab: the sidebar group heading reads "Sections" instead of repeating the tab name "Marketing". (#260)

## 0.198.0 — 2026-10-15
### Changed
- Marketing sections move out of the Patterns sidebar into their own header tab, "Marketing", placed right after Patterns. The tab has its own sidebar and breadcrumb and opens on the first section. Docs search labels them Marketing. Page URLs (`marketing/<slug>/`) and the marketing feeds are unchanged. (#259)

## 0.197.2 — 2026-10-15
### Fixed
- Button docs page: the playground controls drove the small Primary button in the Tones row, so choosing Danger turned it white and looked like a broken Primary. They now drive their own Live example button at the top of the examples, and the Tones row stays fixed. Choosing Danger, Positive or Primary alt shows a note, read from the contract, that each looks like Secondary or Primary on purpose (status carries no hue). No component change. (#253)

## 0.197.1 — 2026-10-15
### Fixed
- Marketing sections preview: with the Header's mobile drawer open at Phone 375, the preview frame no longer grows a step taller on every click or hover. Viewport-height elements such as the drawer are left out of the height measure, while their contents still count. (#258)

## 0.197.0 — 2026-10-15
### Added
- Image Dropzone draws its `hint` as a second line under the label (text-secondary, since the lab's #8A8A8A is 3.22:1 on the grey fill), as the settings lab shows "PNG, JPG, GIF, WebP"; the label itself is now text-default (#249).
- Image Action Button `variant="tertiary"`: no border or fill until hover, then the tertiary Button hover (Vivid Pink 5% fill, text-link-hover glyph). Option Row uses it for its per-option image (#249).
- Alert `icon`: a named DS icon in place of the type's status glyph (#249).
### Changed
- Secondary Button (and Danger, which renders as secondary) hover and active: the pale pink fill is now an inset tint over the button's own opaque fill (white), not a see-through fill, so the button no longer shows a non-white surface through it (an Option Row's hover delete over the row). The same fix is applied to Pagination's page and nav buttons, which use the same hover token. Components that alias or override the secondary tokens (Paywall plans button, Audience Image Upload buttons) keep their transparent rest fill and look unchanged (#249).
- Option Row focus on a correct row is a single 2px answer-correct border (was a 1px border plus a 1px outline); the padding drops by 1px on focus so the row does not move (#249).
- Numbered Item title is regular weight (400), was semibold (#249).
- Question List question header takes the settings lab's look through the Collapse's `head` part: 14/22 regular on `--aha-gray-15`, 52px high, a hairline under it when open. Scoped to Question List; Collapse is unchanged (#249).
- Setting Group: a group whose direct children are Option Rows sits them 8px apart (`--aha-space-8`), as the settings lab's answer list does, instead of the 24px between settings (#249).
- Alert dismiss runs once: a second click while it fades out is ignored, and the fallback timer is cleared once the fade ends (#249).
- Counted Input and Counted Textarea counters show the characters left (36 for 24 of 60) at every size, as the settings lab does, instead of used/max (#249).
- Number With Unit draws its error message with the shared `<aha-field-error icon>` (12px system-x-circle + the message), the same as Input and Counted Textarea, and links it through aria-describedby. The colour is unchanged (#249).
- Mode Field is composed from DS components instead of its own buttons: its mode control is the Radio-Button-Group (`<aha-radio variant="button">` in a role=radiogroup, regular 14/21, padding 0 16, hover = brand label with the border unchanged, arrow keys from the radio), as on the Radio page. The `seg-btn` part now names each `aha-radio` (#249).
- Add Item Button is the DS secondary Button (`<aha-button variant="secondary" size="md" block>`): solid 1px #E3E3E3 border, white fill, #1A1A1A 14/600 label, 36 high (was a 40px dashed row), with the Button's own hover, focus and disabled states (#249).
- Option Row: every part (drag handle, toggle, text, image) is centred on the row's vertical middle, in a 44px row; the correct toggle has a 1px outline at rest (was 2px); the hover delete is the secondary small icon Button (28px, radius 4) with a "Delete" tooltip, centred on the top-right corner, as the settings lab draws it (#249).
- Question List is laid out as the settings lab's: a Setting Row head with the "N questions" count, a bordered Collapse per question ("N. prompt" header, trash on its trailing edge), a "Question" field and "Options" rows inside, and full-width secondary "Add option" and "Add question" buttons. New `label`, `help` and `allowimage` attributes, and `open` per question in the model (#249).
- Card Select hover and selected follow the checkable Tag at size large: hover moves only the border to Vivid Pink, selected is the Vivid Pink 5% fill (bg-accent) with a Vivid Pink border and a text-link-hover label (#DB005B; text-link #E70E68 is 4.16:1 on that fill) (#249).
- Setting Group: groups sit 24px apart (was 32) and the header sits 8px above its rows (was 12), on the space tokens, as the settings lab does. The danger zone stays 48px (#249).
- state-check allows the correct-answer green and its 5% and 30% tints (colour rule 11), so an answer row may carry them (#249).
- Option Row correct state uses the answer colours of colour rule 11: an answer-correct edge over the answer-correct-tint-5 fill and the toggle filled answer-correct. Focused, a correct row keeps its 1px edge and adds a 1px answer-correct outline 2px outside it (3:1 or more on the page) (#249).
- Info Box is now a thin wrapper over Alert: its variants map to the Alert types, so it takes the Alert look (grey surface, no border, grey status glyph) and roles. Its API (`variant`, `icon`, `dismissible`, `dismiss`) is unchanged (#249).
- Image Dropzone hover softens only the dashed edge to Vivid Pink 30% (vivid-pink-30); the fill and text stay (#249).
### Removed
- Mode Field `variant="segmented"` (breaking): the mode control is always the Radio-Button-Group; a leftover `variant` attribute is ignored. No consumer repo used it (searched every repo in the fleet cache, including the four DS consumers) (#249).
- Numbered Item `variant="plain"` (breaking): the item is always the grey card; a leftover `variant` attribute is ignored. No consumer repo used it (searched every repo in the fleet cache, including the four DS consumers) (#249).
### Fixed
- Option Row no longer turns its text into "undefined" on the first keystroke: it read the textarea's native `input` event as well as the field's own, and the native one has no value. It now emits one `input` per keystroke (the field's own also leaked out, so listeners saw two). Question List had the same fault for its prompt and options, and no longer lets the inner fields' `change` escape as its own (#249).
- Image Action Button filled state: the pencil overlay is now positioned on the button, so it fills the frame's inner box concentrically (it was offset by the 4px line-box gap under the inline host); the thumbnail and overlay corners follow the frame's inner radius (#249).
- Mode Field docs playground: its controls had no labels and drew empty pills (#249).
- Setting Row, Settings Item, Counted Input and Number With Unit now carry the paragraph letter-spacing (`--aha-letter-spacing-paragraph`, 0.2px) on the row label, the field text and the unit, and the subtext letter-spacing (0.3px) on the counter and the error message, as the settings lab does. The tokens already existed; the components did not use them (#249).
- Setting Row and Settings Item `layout="stack"`: the slotted control now fills the row width (#249). The DS text fields (`aha-input`, `aha-select`, `aha-counted-input`, `aha-counted-textarea`) ship a 240px default width and stayed at it inside a stacked row, where the settings lab shows them full width. The Setting Row contract already said "control full-width".

## 0.196.0 — 2026-10-15
### Added
- Marketing sections preview (Patterns → Marketing sections, every page): a width switch above the preview ordered wide to narrow: Wide 1440, Desktop 1280, Tablet 768 and Phone 375, taken from the breakpoint and content-width tokens. The switch is the shared `aha-segmented`. The section renders in a frame at the chosen width, with the DS elements and Plus Jakarta Sans loaded, so media queries, container queries and `vw` sizes all respond as they would on a real page. Wider frames scale down to fit the docs column with a "1280 px · 56%" label, the choice is remembered across section pages, and arrow keys move within the switch. The paste-and-run code is unchanged. (#255)

## 0.194.0 — 2026-10-15
### Added
- Marketing section `Footer banner` (Patterns → Marketing sections, Webflow `card-based-section img-card-section`), matched to the live ahaslides.com word-cloud page at 1440px, 768px and 375px: the pale pink illustrated call-to-action card above the Footer with a centred heading and a Get started free button in the DS primary colours (Vivid Pink, `#DB005B` on hover, the DS focus outline). The card reflows at 991px and 479px, an optional paragraph slot covers the Enterprise variant, and an opt-in `aha-footer-banner--reveal` modifier reproduces the Compare page's scroll-in fade-up (skipped under reduced motion). Every value is an `--aha-*` token. Where the DS still differs from Webflow is listed in `docs/landing-webflow-scan.md`. (#257)

## 0.193.0 — 2026-10-15
### Added
- Marketing section `Header` (Patterns → Marketing sections, Webflow component Header, variant name "Variant"), matched to the live ahaslides.com at 1440px and 390px: a dark participant join bar that scrolls away above a sticky navigation; Products, Solutions and Resources mega-menus that open on hover with a fade and slide (Products in three columns with a preview slot, Solutions with use cases and integration logos, Resources in two columns); Pricing, Enterprise, a language menu that opens on click, and Log in / Sign up. At 991px and below a hamburger drawer slides down and its menus become an accordion. The brand mark is `<aha-product-lockup>`, icons are `<aha-icon>` by name, logos come from the Logo library, and every value is an `--aha-*` token. Where the DS still differs from Webflow is listed in `docs/landing-webflow-scan.md`. (#247)
- Icon `system-menu` (three lines), for a menu button. (#247)
- Slack and Model Context Protocol (MCP) logos in the Logo library, in greyscale. (#247)

## 0.191.0 — 2026-10-14
### Added
- Marketing section `Footer` (Patterns → Marketing sections, Webflow component Footer, built on Relume `uui-footer06`), matched to the live ahaslides.com at 1440px, 768px and 375px: the AhaSlides lockup above five link columns (Features, Resources, Integrations, Pricing, Company) with absolute ahaslides.com links. Links fade to Vivid Pink on hover over 0.3s and show the DS focus outline on keyboard focus. The columns reflow to three at 991px and below (Features spans two rows), spacing tightens at 767px, and at 479px there are two columns and a smaller lockup. Below the columns a grey band holds the four award badges (G2 and Training Magazine Network), eight contact and social icons, the System status link and the DMCA badge, then the copyright line; at 767px the band stacks and centres. The brand mark is `<aha-product-lockup>`, icons are `<aha-icon>` by name, and every value is an `--aha-*` token. Where the DS still differs from Webflow is listed in `docs/landing-webflow-scan.md`. (#254)
- Icons `system-linkedin-logo`, `system-facebook-logo`, `system-instagram-logo` and `system-reddit-logo`: single-colour outline brand glyphs (Phosphor) next to `system-whatsapp-logo`, for contact and social links. (#254)

## 0.189.0 — 2026-10-14
### Changed
- `<aha-chart>` brand palette: Vivid Pink 30 (series 3) is flattened to an opaque 30% pink over white (`#F8B7D2`) where the chart resolves its series colours, so every mark, legend swatch, tooltip and word looks the same on a white, grey, Vivid Pink or dark background. The `viz.series.3` token stays `#E70E684D`. `palette="deck"` charts are unchanged. (#252)

## 0.188.0 — 2026-10-14
### Added
- Correct and incorrect badges for the Report app: `<aha-badge kind="correct">` and `kind="incorrect"`, size sm by default and `size="default"` for the 28px box. The fill is the answer colour at 5% (`--aha-answer-correct-tint-5`, `--aha-answer-wrong-tint-5`), the label stays the default ink (rule 11.2), and a tick or cross circle icon (`system-check-circle`, `system-x-circle`) in `--aha-answer-correct` and `--aha-answer-wrong` (rule 11.3). For a correct or wrong answer only (rule 11.1). Contract row, docs examples, html, React and Vue snippets and render probes on the Badge page. (#250)

## 0.185.1 — 2026-10-14
### Fixed
- `<aha-chart>` treemap chip and bell-curve average badge: the translucent series tint now sits on an opaque white base, so the label keeps its contrast on a Vivid Pink tile (it fell to about 3.86:1 in 0.185.0). (#251)

## 0.185.0 — 2026-10-14
### Changed
- Vivid Pink 5 and Vivid Pink 30 are now the transparent values, `color.primitives.vividPink.5` `#E70E680D` and `.30` `#E70E684D`, not the flat `#FEF3F7` and `#F8B7D2`. `bgAccent`, `button.secondaryBgHover`, `button.tertiaryBgHover` and `button.tertiaryBgActive` alias the primitive, so there is one source. The tints now take the colour of the surface under them (a New badge on a hovered pink row stacks instead of vanishing); on white they look as before. Every `var(--aha-bg-accent,#FEF3F7)` fallback in `lib/`, the antd theme seeds and the contracts carry the transparent value, and contract `expect` colours read `rgba(231, 14, 104, 0.05)`. Illustration tints stay flat (illustrations are a separate palette), and deck-palette chart samples keep their flat customer colours. Twelve contracts now declare `environment`. (#248)
- Colour page and `design.md`: Vivid Pink 5 and 30 are described as transparencies, not as flat codes on white. (#248)

### Fixed
- Translucent tints that float over other content now sit on an opaque white backing, so nothing shows through: `<aha-avatar>` ground (stacked groups overlap by 10px), the wrapped `<aha-badge>` count and dot (soft 5% count, 30% warning dot), the `<aha-badge ribbon>` fill, and the `<aha-image-action-button>` hover fill over an image. (#248)
- Canvas Library dark-deck demo: its pale pink accent is a flat `#F8B7D2` (a customer deck colour, not the translucent token). `parseColour` (`lib/audience-deck.js`) accepts `#RRGGBBAA` and `#RGBA`, composited over white, so the transparent Vivid Pink tokens no longer fall back to white. Chart swatches (legend, tooltip, read-out rows) sit on an opaque container backing. On a grey playground surface the antd default button hover and active label is the default ink, not Darker Pink (4.35:1 there). (#248)
- Colour page, Text group: `textInverse` (`--aha-text-inverse`, white) was missing from the swatches. It is listed after `textDisabled`, and every swatch chip has a bottom divider so a white chip is visible on the white page. (#248)

## 0.183.0 — 2026-10-14
### Added
- Correct and wrong answer colours: `--aha-answer-correct` (`#008A05`) and `--aha-answer-wrong` (`#C7401E`), each with a 5% and a 30% tint (`-tint-5`, `-tint-30`), at `color.answer.*` in the tokens. For marking an answer correct or wrong only; no component uses them yet. (#245)
- Brand colour rules section 11, Correct and wrong answers: four short rules (11.1 to 11.4) in a collapsed Rules panel, and the colour table. `<aha-collapse>` on the Colour page, a native disclosure on the Brand colour rules page; the agent feeds keep the full text. The Colour page shows the tokens and the same Rules panel. (#245)
### Changed
- Rules 1.1, 7.1 and 8.5, the glance line on status, the `colour` C1 and C5 and `background` C5 judge criteria, the Background pattern and the canvas and audience guides now say the answer pair is the one exception and is for answers only. A quiz result chart colours the correct column green (rule 11.3). Still to decide moves to section 12. No existing rule id changed. (#245)

## 0.182.0 — 2026-10-14
### Added
- `<aha-badge size="default" | "sm">` on plan and session badges. `default` is 28px with 8px side padding, a 14px label, radius sm and a 16px icon; `sm` is 20px with 4px side padding, a 12px regular (400) label, radius xs and a 12px icon. Plan defaults to `default`; session defaults to `sm`. (#244)
- `<aha-badge kind="new" | "beta">`: a New tag (Vivid Pink 5% fill `--aha-bg-accent`, label in Darker Pink `--aha-text-link-hover` #DB005B, 4.65:1) and a Beta tag (grey fill, default text), size sm by default. (#244)
- `<aha-status-badge size="sm">`: the same 20px box as a small Badge, with a 4px dot (6px at the default size). The default stays 28px, so nothing changes for existing use. (#244)
- Badge docs page: a Default / sm switch at the top changes every badge on the page and is the only toggle left at the top; the Count colour and Ribbon placement toggles sit in their own sections next to the badge they control. The Default badge section comes first, before Count; the Status badges section is one section with its four looks and an Examples group inside it. (#244)

- Badge docs page: a Paid feature example (the crown mark alone, no text), the Paywall upgrade mark (16px Vivid Pink circle with the white crown, `<aha-paywall>` with no slotted child), reused rather than a new `<aha-badge>` preset. (#244)

### Changed
- Badge count `status="primary"` (Vivid Pink): the number is now `--aha-text-link-hover` #DB005B on a `--aha-bg-accent` #FEF3F7 fill (4.65:1, WebAIM Normal Text AA), was a white number on solid Vivid Pink. The default black count and the ribbon are unchanged. (#244)
- **Breaking:** Badge dot: limited to three colours, `status="default"` (default, `--aha-icon-strong` #1A1A1A), `"disabled"` (`--aha-icon-disabled` #B5B5B5) and `"active"` (`--aha-icon-active` #E70E68); other dot `status` values no longer apply. The dot is 6×6px (was 8px), or 4×4px with `size="sm"`. The hollow ring, pink edge and pulse shapes are gone. The Dot section of the docs page shows the three. A dot on a notification icon (the bell) is always the active pink dot; default and disabled dots are for neutral marks next to text. Count bubble and ribbon colours are unchanged. (#244)
- Plan badge (`<aha-badge plan>`): 28px tall, 14px / 600 label, radius `--aha-radius-sm` (6px, was a 22px pill), 8px side padding. Free, Edu, Essential and Pro are grey (`--aha-gray-30`, default text); Enterprise is on the Vivid Pink 5% fill (`--aha-bg-accent`). The crown on Pro and Enterprise is gone; no plan badge carries an icon. (#244)
- Session badge: grey (`--aha-gray-30`, default text), was a Vivid Pink tint. (#244)
- Count colour rule written into the Badge contract (spec, when-to-use, props, self-check; reaches `badge.agent.json`, `badge.md` and the page): every count is black by default (tabs, filters, inbox, totals); only `default` and `primary` are documented for counts (the page toggle is Default / Primary). The old count values `success`, `error`, `warning` and `default` stay accepted as deprecated aliases of black, and `processing` of primary; ribbon colours are unchanged. Vivid Pink (`status="primary"`) only for a new count that needs attention now (unread notifications on the bell, new responses since you last looked), at most one Vivid Pink count per screen. The default count colour is already black.
- Status badge docs folded into the Badge page as its own section (all options, rules, examples, code). `status-badge/index.html` now redirects to `badge/index.html#status-badge`; `<aha-status-badge>`, its contract, feeds and API are unchanged.

### Fixed
- Badge preset chips: the visible side padding is exactly 8px (default) and 4px (sm); a 1px transparent border had made it 9px and 5px. (#244)
- Status badge alert style: the inset border is the same grey as emphasis (`--aha-border-strong`, was black `--aha-border-warning`); the warning icon stays the only Vivid Pink. (#244)

### Removed
- **Breaking:** Badge `tone` attribute (danger, success, positive, essential, pro, branding, primary-alt label badges) and badge `href` (clickable link badges), with their docs sections, snippets and contract rows. Use a plan badge or the Status badge component. (#244)
- **Breaking:** Badge `rank` preset (`<aha-badge rank="1" | "2" | "3" | "4">`, the leaderboard medal badge), with its docs section, snippets and contract rows. The ordinal badges of `<aha-rank-list>` are unchanged. (#244)
- **Breaking:** Badge standalone status label (`<aha-badge status="…" text="…">` with no count or dot), its docs "Status" section, snippets and contract rows. Use the Status badge component for a state label. (#244)

## 0.181.1 — 2026-10-14
### Fixed
- `aha-product-lockup` writes every asset URL as an inline `new URL('<literal>', import.meta.url)`, so rspack and webpack bundle the Splash and font files instead of throwing "Cannot find module" and stopping `@ahaslides-product/design/all` from registering. A new unit test fails on any non-literal `import.meta.url` in `lib/`. (#246)

## 0.181.0 — 2026-10-14
### Added
- `<aha-status-badge look>` takes four styles: `quiet` (Gray 25, no border), `emphasis` (white, 1px `--aha-border-strong` inset border), `alert` (white, 1px `--aha-border-warning` inset border, a `system-warning-circle` icon in `--aha-icon-active`, the only pink on any badge) and `plain` (no box, Gray 80 regular text, optional icon). `look="default"` is accepted as a deprecated alias of `quiet`. (#240)
- `<aha-status-badge>` takes `marker` (`dot`, `icon`, `none`) and `icon` (a registry name, drawn at 16px before the label). (#240)
- New built-in statuses `scheduled` (quiet + calendar) and `live` (as published), and the progress statuses `not-started` (quiet + dashed circle), `in-progress` (quiet + half-dashed circle) and `completed` (quiet + check circle). Due states are a look and an icon, not new statuses: overdue `look="alert"`, due today `look="emphasis" icon="system-clock"`, due in N days `look="plain"`, on time `look="plain" icon="system-check"`, N days late `look="plain" icon="system-clock-late"`. (#240)
- Four icons: `system-clock`, `system-clock-late`, `system-archive-box` and `system-circle-half-dashed`. (#240)
- `--aha-status-badge-bg` and `--aha-status-badge-fg` let an app keep a colour set it already owns inside the shared box. The design system still ships no hue for status. (#240)
### Changed
- **Visible change for every `<aha-status-badge>`:** the box is now 28px tall with 8px side padding (was 10px), a 6px radius (was a full pill), a 14px semibold label (was 12px) and a 16px icon or a 6px dot. Published and active are the emphasis style with a dark dot (were white with black); closed is quiet with a light dot; draft is quiet with a pencil icon and archived quiet with an archive-box icon (both had a dot); inactive follows closed. Attribute names and the six existing `status` values are unchanged. Importing the element now also registers `<aha-icon>`. (#240)
- Status badges guideline and judge: the dot is only for the published / live and closed lifecycle states, so one column may mix icons and dots (criterion C6); due states are badges in this family, and counters and types use the quiet or plain style (C7); C1, C2 and C5 describe `<aha-status-badge>` instead of the hand-built `aha-status-pill` markup, which still passes on existing screens. (#240)

## 0.180.0 — 2026-10-14
### Added
- Canvas Library › Components: a new page (`canvas/index.html`), built like the Audience Library, for the in-canvas presenter controls: the light, dark and image deck demos (`<aha-button size="lg">`, `applyCanvasDeck`, the shortcut chip, `<aha-tooltip size="lg" shortcut>`), the Canvas rule from the Button spec, a copy-paste snippet and the one-tag `lib/canvas.js` box. (#243)

### Changed
- Docs header: one top-nav item, "Canvas Library", opens a two-link dropdown (Chart, then Components: the charts page and the canvas presenter-controls page, each page titled with its dropdown label) on hover, keyboard focus and click or tap (a disclosure button: Escape closes and returns focus, an outside click or focus leaving closes it). The item is active when either page is current; the page URLs are unchanged. (#243)
- The Button page no longer carries the canvas deck demo; one line links to Canvas Library › Components. The Button contract's `Canvas` spec row moved to the new page and its `canvas presenter controls` usage row now points there. The canvas guideline's presenter-controls rule and `llms.txt` point to the new page. Docs search finds it as Components.

## 0.173.0 — 2026-10-13
### Added
- `screen-lint`: a third surface, `--surface=audience` (`lintHtml(source, { surface: 'audience' })`), for a slide type's phone screen. It keeps the shared rules and the deck colour and font rules, and drops the canvas-only 16px and viewport-unit font rules, since 14px is legitimate on audience metadata. Lint `presenter.*` as `canvas`, `audience.*` as `audience` and `settings.*` as `product`. (#242)
- `screen-lint`, on `canvas` and `audience`: four new HARD rules for hand-made controls. `raw-button`: a raw `<button>`, `createElement('button')`, a DOM helper call such as `el('button', …)`, or `role="button"`. `button-size-xl`: `<aha-button size="xl">`. `button-hand-sizing`: height, padding, font-size or radius set through `::part(button)` or an inline style on `<aha-button>`. `hand-made-key-chip`: a `<kbd>` inside `<aha-button>` instead of its `shortcut` attribute. **These can fail a slide type that passed before.** A control the design system does not ship (a draggable tile, a seek-bar grip) keeps its tag with `ds-lint-allow: raw-button (why)` on that line; `button` and `shortcut` are the short group names. The product surface is unchanged. (#242)
- `screen-lint` warnings (never fail): `standalone-key-chip` for a `<kbd>` outside a button, and on `audience` `audience-button-size` (an `<aha-button>` size other than `touch`) and `audience-button-variant` (a product variant such as `secondary` where the phone uses `secondary-deck` / `tertiary-deck`). (#242)
- Agent plugin: the hooks now recognise a build-less slide type's files, with no `package.json` or `src/` folder: `presenter` / `audience` / `settings` `.html` and `.js` in a folder where one of those pages loads `ahaslides-design@` from the CDN or the `aha-slide-plugin` SDK. The write guard blocks a raw `<button>`, `role="button"` or `<aha-button size="xl">` added to `presenter.*` / `audience.*` (`.html` included); the end-of-turn judge trigger asks for the `canvas`, `audience` or `settings` judge on those files; the anti-slop floor covers the `.html` pages. Same-named files elsewhere (`models/audience.js`) are left alone. (#242)
### Changed
- Audience criteria C9 and C30 now say what holds on the build-less Developer Platform: the submit is `<aha-audience-submit>`, which takes the deck accent from `applyDeck`, never a raw `<button>`. The wording for built plugins is unchanged. (#242)
- The `audience` environment's lint route names both surfaces; the `aha-design` skill, `README.md` and `AGENTS.md` describe the new surface and rules. (#242)

## 0.172.0 — 2026-10-13
### Added
- `<aha-button shortcut="…">`: a display-only keyboard chip after the label, 8px from it — 24 × 24 square, radius 4, key 14px / 400; a longer key keeps the height and grows with 6px side padding. Keys: `M`, `Esc`, `Enter`, `Shift+Enter`, `Mod+Enter` (`Mod` is ⌘ on a Mac, Ctrl elsewhere; Mac glyphs or Windows words follow the presenter's machine; Enter is the DS icon `system-key-return`). The chip is `aria-hidden`, fades with the label when disabled, is not drawn on icon-only buttons, and updates in place when the attribute changes. White-label primary chip: black 20% (`--aha-button-primary-shortcut-bg`); every other variant: the label colour at 16%. At `size="lg"` the end padding drops to 8px for the chip. Buttons without `shortcut` render exactly as before. (#239)
- `<aha-tooltip size="lg">`, the canvas tooltip: 16px / 400 name on a 24px line, one line (no wrap at 280px), 6px / 12px padding (36px tall), no drop shadow, a 1px edge of white at 20% that runs round the arrow too, as one continuous outline (no seam across the tip base) for every placement. `<aha-tooltip size="lg" shortcut="…">` draws the same chip after the name on a 16% white wash (`shortcut` is for `size="lg"` only). The default size is unchanged. (#239)
- `applyCanvasDeck(target, { accent, ink, background })`, exported from `lib/canvas.js` (and `@ahaslides-product/design/canvas-deck`): themes every `<aha-button>` under `target` for the canvas — the deck accent as the primary, a black or white label by contrast, hover 12% and pressed 22% darker, no hover shadow (hover is a fill change only), the chip wash under a black label at ink 10%, and the focus ring in the deck ink. Nothing outside `target` changes. (#239)
- `@ahaslides-product/design/shortcut-key`: the shared chip helpers (`shortcutPieces`, `fillShortcutChip`, `isApplePlatform`). (#239)
### Changed
- Canvas rules: in-canvas presenter controls are `<aha-button size="lg">` (40px), not `size="xl"` (52px) — guide, `guidelines/canvas.json`, criterion C17 (an in-canvas `xl` now FAILs, and so does `tertiary-deck` on a photographic deck, where the action becomes a `secondary-deck`) and its evals. C10: an icon-only control's tooltip is the name followed by the shortcut chip, and its `aria-label` keeps "Mute music (M)". C13: the 14px / 400 shortcut key is the one exception to the 16px floor. The chip is stated as 24 × 24, radius 4. The `kbd-chip` and `tooltip` backlog entries are closed. AGENTS.md, PRINCIPLES.md and the `aha-design` plugin skill say the same. (#239)
- Button docs: an "On the canvas" section with the three variants and their chips on a light, a dark and an image deck, and the lg tooltip with its chip. (#239)
### Fixed
- `<aha-tooltip>`: the hint now reaches screen readers from a slotted trigger. It was wired with `aria-describedby` pointing at an id inside the tooltip's shadow root, which cannot resolve from the light DOM, so no description was announced. The tooltip now keeps a visually hidden copy of its text in its own light DOM (the trigger's tree, a 1px clipped node that adds nothing to layout) and appends that node's id to the trigger's `aria-describedby`, which every engine maps to the accessible description (unlike `aria-description`, which Safari does not read). An author's own `aria-describedby` ids are kept, and only the tooltip's id is removed when the text, the trigger or the tooltip goes away. `<aha-button>` now forwards its `aria-describedby` to its inner button by element reflection (`ariaDescribedByElements`), so both the tooltip's id and an author's own ids reach it; other custom-element triggers do not forward it. The description is skipped when the trigger's `aria-label` or text already contains the tooltip text, so "Mute music (M)" is not followed by "Mute music". The built-in `help` button keeps `aria-describedby` to the bubble (same shadow root). (#239)
- `<aha-tooltip>` meets WCAG 1.4.13: Esc dismisses a hover or focus tooltip without moving focus (it returns once the pointer and focus have both left), and the bubble is hoverable, so moving the pointer from the trigger onto it, across the 8px gap, keeps it open. Before, the bubble ignored the pointer, so it closed as the pointer reached it, and only a `click` tooltip closed on Esc. (#239)

## 0.171.0 — 2026-10-13
### Added
- **Page title and favicon** guideline (`guidelines/page-title-favicon.json`, [docs page](https://design.ahaslides.io/guidelines/page-title-favicon/index.html)): one rule for the browser tab title and the favicon on everything AhaSlides builds (product apps, audience and join pages, shared links, the marketing site, docs and help sites, internal tools). Titles are `<specific part> | AhaSlides`, brand last, one ` | ` separator, unique per page and updated on every client-side route change; only the marketing home page is brand-first. The favicon is The Splash set in `logo/favicon/`, with `/favicon.ico` answering at the site root. It says which of branding, search and usability wins where they disagree. Listed in `llms.txt` (header line, Patterns, and the `product`, `audience` and `marketing-web` routes) and in the agent plugin's build steps. Guidance only: no component, token or export changes. (#238)
### Fixed
- Docs site: every page now has its own tab title in that format (`Button | AhaSlides Design System`; the home page is `AhaSlides Design System`) instead of `AhaSlides Design System — for agents` on every page, and every page links the favicon set. `/favicon.ico` now exists at the site root (it was a 404). The build fails if two pages claim the same title. (#238)
### Changed
- Logo library → Favicon: the paragraph lists the four files and links to the new guideline for the tag set, instead of holding a second copy of the rule. (#238)

## 0.170.0 — 2026-10-13
### Added
- `<aha-csat layout="stacked">` (`row` default): the prompt on the top line and the buttons (thumbs, optional Feedback) on the line below, both left-aligned, for narrow side panels. Without the attribute the single row is unchanged. (#241)
- `<aha-csat feedback-placement="start">` (`end` default): the feedback popover opens start-aligned (left edge on the thumbs, extending right) instead of end-aligned, and still flips above at the bottom of the viewport. Without the attribute it stays `bottom-end`. Any other value falls back to the default. (#241)

## 0.166.0 — 2026-10-13
### Changed
- `<aha-number-with-unit>` is on the `aha-input` size scale: default 40px (was 32), large 48 (was 40), with no small size (the `size="small"` and `size="sm"` rule is removed), and the large field text is 16px like `aha-input`. Look is otherwise unchanged in every state. Any `size="large"` use grows 8px and the default grows 8px. (#237)

## 0.165.1 — 2026-10-13
### Fixed
- `<aha-tooltip>` edge-aligned placements (`top-end`, `bottom-end`, `left-end`, `right-start`, `right-end` and the rest): the arrow is the same 10px triangle as the centred placements. Before, `top-end` and `bottom-end` kept `left:50%` beside `right:16px` (a 26px stretched box), `left-end` kept `top:100%` beside `bottom:12px`, and `right-start` and `right-end` kept `left:50%` beside `right:100%`. Every inset is now reset before the placement sets its own. (#231)
- `<aha-tooltip>` edge-aligned placements: the arrow now points at the centre of the trigger instead of sitting a fixed 16px (12px on the vertical sides) from the aligned edge, so on a small icon button it no longer lands beside the button. The arrow keeps at least radius + 5px (11px) from the bubble corner; a trigger smaller than 22px shifts the bubble outward past its edge so the arrow still lands on it, and a trigger larger than the bubble clamps the arrow at the far inset, still over the trigger. `-end` stays the exact mirror of `-start`. The trigger size is measured once per resize into `--aha-tip-trigger-w` / `--aha-tip-trigger-h` on the persistent bubble node; the shadow DOM is not rebuilt. Cardinal placements are unchanged. (#231)
### Changed
- `<aha-tooltip help>`: the built-in `?` icon is `--aha-icon-muted` at rest and `--aha-icon-default` on hover and keyboard focus (was `--aha-text-tertiary`, brand on hover/focus). The 2px brand focus ring is unchanged. (#231)

## 0.165.0 — 2026-10-13
### Changed
- Audience library: the `SubmitButton`, `SecondaryButton` and `TertiaryButton` sections are now one `Button` section with three variants, Primary (`<aha-audience-submit>`), Secondary (`secondary-deck`) and Tertiary (`tertiary-deck`), each rule, state, demo and snippet carried across unchanged, shown as labelled variant blocks (a new optional `variants` list in `audience/library.json`, rendered by the audience page generator only). Docs-page change only: no tag, attribute, event, export or `lib/` file changes, so no slide type needs to change; the old `#SubmitButton`, `#SecondaryButton` and `#TertiaryButton` page anchors are gone. (#236)

## 0.164.6 — 2026-10-13
### Fixed
- The 0.164.5 entry links its real pull request (#234), and the placeholder example in the header is restored. (#235)

## 0.164.5 — 2026-10-13
### Fixed
- The app-shell eval fixture `pass-dashboard-shell` no longer sets the content region to `--aha-bg-layout`: the page body is white, as rule 3.6 and background criterion C2 require, and the join card is told apart by a `--aha-border-default` border. Rules, tokens and the other grey uses (sidebar, table header, editor workspace) are unchanged. (#234)

## 0.164.3 — 2026-10-13
### Changed
- Colour rules name the medium, never "marketing": rule 3.2, rule 5.6, the applied-usage heading and its lead line, the Button paragraph in section 6 and rule 9.5 now say a web page built from full-width sections, a social post, an ad, a slide, print or video. Section 3 opens with how to tell such a page from a screen of the product app. The environment ids are unchanged. (#233)
- The retired colours table and rule 1.3 (near-match colours) are tagged for every environment, as rule 1.1 already required; `rulesByEnvironment.product` and `.audience` in `colour-rules.agent.json` gain `1.3`. (#233)
- Rules 3.2 to 3.5 (coloured sections) and the applied-usage table now also carry the `product` tag: a web page built from full-width sections outside the public website, such as a help article or a sign-up or upgrade page, follows them. Rule 9.5 (a real product screenshot is never recoloured) carries `product` and `audience` too. The background judge criterion C3 now accepts pale pink sections on such a page and keeps the one-panel limit for screens of the product app, with a new eval (#11) and a matching line in the Background pattern. (#233)
- The agent feeds carry the explanatory paragraphs too, not only rules and tables: `colour-rules.md` prints them under each section heading and `colour-rules.agent.json` gains `notes`. Section 3's line on telling a sectioned web page from a product app screen now reaches agents. (#233)

## 0.164.2 — 2026-10-13
### Changed
- `<aha-radio variant="button">` states follow the new reference: the label is regular weight (400) in every state, hover turns the text brand and keeps the grey border, and the selected pill is a brand border with brand text on a white fill (was bg-accent tint with default text). A selected disabled pill now has a darker grey fill (`--aha-btn-disabled-bg`) than the unselected disabled pills, with no brand colour; hover on a disabled pill changes nothing. A selected or keyboard-focused pill now shows its brand border or focus ring on all four sides, in any position in the group (the neighbouring pill used to cover the shared edge). Dot and card variants are unchanged. Revert: revert this PR. (#232)

## 0.164.0 — 2026-10-12
### Added
- One source for the colour and background rules: `brand/colour-rules.json` (exported as `@ahaslides-product/design/colour-rules.json`). Every rule carries an id and the environments it applies to (`product`, `audience`, `marketing-web`, `video`, `social-ads`). It also holds what only the marketing skills had: applied usage per surface, no gradients, retired colours, the Splash generator's readings. (#227)
- Agent feeds from that source: `colour-rules.md` and `colour-rules.agent.json` (rules by environment, palette, Splash geometry and files, open points, and the judge criteria that check each rule). Both are in `llms.txt` and in every environment's route. (#227)
- Background library (Foundations): 18 ready-made Splash backgrounds in `backgrounds/` (centre, right and minimal at 16:9, 1:1 and 9:16, on white and on Vivid Pink) with `backgrounds/manifest.json`, and the generator `build-splash.mjs` (`npm run splash`, export `./build-splash`), which builds any size from `logo/thesplash.svg`. (#227)
- Anti-slop surface `colour` (8 advisory judge criteria, with its eval set): palette only, each colour in its role, text colour by background, the primary button, status without hue, chart colours, one-colour logos and file-type icons, borders and shadows. No new hard gate in `screen-lint.mjs` or `standards.mjs`. (#227)
### Changed
- The Brand colour rules page (`foundations/brand-colour-rules.html`, same address and look) is now generated from `brand/colour-rules.json`. No existing rule changed. "Still to decide" says "Nothing open." The minimal Splash is two copies of the largest hook, sized as if the icon were 1.15 times the longer side (each hook 0.73 of it), each pinned to its own corner with offsets measured against the longer side, so it works on any aspect ratio; colours are defined in RGB only (converted when something goes to print); and every button and text link, on any surface, is the design system Button component (there is no separate marketing button table), except the white primary button on Vivid Pink (rule 6.2), whose hover and focus outline the page now states. (#227)
- The Background pattern and the `background` anti-slop surface are rewritten to the colour rules (C1 to C8 replace C1 to C3). A consumer judged on the old criteria should re-read them: a grey page body (`--aha-bg-layout` behind the content) and a red or green status tint no longer pass, a colour "the human asked for" is no longer an exception, and the criteria add one pale pink panel per screen, black only for presenting and viewers, no dark mode, and where a Splash background is allowed. Tokens and components are unchanged. (#227)
### Removed
- `brand/visual-identity-colour-rules.html`, the hand-made page; `brand/colour-rules.json` and `brand/colour-rules.template.html` replace it. (#227)

## 0.162.0 — 2026-10-12
### Changed
- The audience field compositions now use the foundation fields at `size="lg"` (48px) instead of `size="touch"` (56px): `<aha-counted-input>` (line and number), `<aha-counted-textarea>` and `<aha-select>` inside `<aha-audience-field>`, in the element docs, contract, library entry and HTML/React/Vue snippets. The foundation `touch` rules stay for other consumers; buttons keep `size="touch"`. At `large`/`lg` the field text of `<aha-input>`, `<aha-counted-input>`, `<aha-counted-textarea>` and the `<aha-select>` trigger is now 16px (`--aha-size-l`) on a 24px line, so the audience field text stays at the 16px iOS focus-zoom floor; `<aha-counted-textarea>` gains a `large` rule for the text only (no fixed height). At lg the audience fields still show used/max in the counter, a 12px side padding (6px 12px on the textarea) and a white textarea counter fill. (#220)

## 0.157.0 — 2026-10-12
### Added
- Icon search by meaning: every glyph carries at least 3 meaning words (`icons/meaning.json`, copied into `icons/registry.json`), so "help" finds `system-question` and "delete" finds `system-trash`. Search with `npm run icon-search <words>` (in an app: `node node_modules/@ahaslides-product/design/icon-search.mjs <words>`), the Icon library search box (`icons/index.html?q=<words>`), `icons.agent.json` (each icon's `meaning`, plus a `search` key) or `icons.llms.txt` → Find by meaning; `llms.txt` points there. The runtime bundles carry no search words. (#229)
- Near-duplicate icon gate: `icon-similarity.mjs` draws every glyph as `<aha-icon>` does at 16px (pure JS, no browser) and `standards.mjs` fails a new or changed glyph at or above 86% overlap with an existing one; outline / `-filled` variants and aliases are exempt. The 30 pairs that predate the gate are listed in `icon-duplicates.baseline.json`, which may only shrink (`npm run icon-duplicates` prints them; `node icon-similarity.mjs --check <file.svg>` shows a candidate's closest glyphs). `standards.mjs` also fails a glyph with fewer than 3 meaning words. (#229)
- CI fails a pull request that adds a glyph under `icons/svg/` without an `Icon search:` line naming each close existing match, by look or by meaning, and why it does not fit (`.github/scripts/pr-icon-search.mjs`, new line in the pull request template). (#229)
- Agent plugin: the write guard blocks a hand-made icon in an app, an inline `<svg>` or a new `.svg` file, and points to the icon search. Markup files (`.tsx`, `.jsx`, `.vue`, `.svelte`, `.astro`) are always checked; `.ts`, `.js` and `.html` files only in a project whose `package.json` depends on `@ahaslides-product/design`. Test files, lines marked `ds-lint-allow: svg (why)`, `<svg>` tags already in the file, react-native-svg's `<Svg>`, and the design system's own glyph, illustration and logo sources are allowed. The aha-design skill's icon step names the search. (#229)

## 0.156.0 — 2026-10-12
### Removed
- Icon library: the `system-question-circle` glyph is gone. The name still resolves as a deprecated back-compat alias of `system-question`, so consumers that reference it keep working while they migrate; the alias is not listed as its own glyph on the Icon library page (which now lists only real glyphs). The registry still holds 305 names: 300 glyph files plus 5 back-compat aliases. (#228)

### Changed
- `<aha-tooltip help>` now draws `system-question` instead of `system-question-circle`. The tooltip, section-header, setting-row and setting-group contracts name `system-question` for the help glyph. (#228)

## 0.154.1 — 2026-10-12
### Changed
- Background task: the use case is now stated up front. It tracks one long-running process that keeps running while the user carries on working in the editor or dashboard, and applies only when all four hold: the user started it, it takes over 10 seconds, nothing is blocked, and it has a clear end (finished, cancelled or failed) with a result to point at. Not for a Toast, Notification, Modal or Spin, an Uploader or Progress, or anything the system does on its own (autosave). The rules lead the docs page intro and sit in the contract's summary and When to use, so `background-task.agent.json`, `background-task.md`, `design.md` and `llms.txt` carry them. Docs only, API unchanged. (#230)

## 0.154.0 — 2026-10-12
### Added
- Environments and routes: every contract, guideline and marketing or brand asset declares `environment` (one or more of `product`, `audience`, `marketing-web`, `video`, `social-ads`). The one table, `environments.json` (now in the package), holds each environment's route (guidelines, judge, lint, plugin, owner); `llms.txt` prints it under **Routes**, and index lines show an item's environment. Adding an environment or an item folder is a data change only. (#226)
- Every generated feed opens with a three-line route header pointing at `llms.txt` Routes, `anti-slop.md`, `guidelines.llms.txt` and the agent plugin (a `route` key in `icons.agent.json` and `anti-slop.agent.json`); per-component and marketing agent feeds carry `environment`. (#226)
- `standards.mjs` fails a new or changed item with no environment or an unknown one; the 146 older items wait in `environments.baseline.json`, which may only shrink. CI also fails a pull request that touches `contracts/`, `guidelines/`, `marketing/`, `brand/`, `logo/` or `illustrations/` without an `Environment:` line in its body matching the changed items (new pull request template). (#226)
- `npm run route-scan`: report-only scan (always exits 0, `--json` for routines) of items with no environment, an unknown one, or one their folder does not serve. The aha-design skill now picks the environment before the surface. (#226)

## 0.153.2 — 2026-10-12
### Fixed
- `standards.mjs` now fails a pull request whose `package.json` version is not strictly greater than the base branch's (read from `origin/<base>`, failing closed if it cannot be read); the existing check already requires the top CHANGELOG entry to equal `package.json`. Stops stale-base PRs from claiming an already-released version. (#173)

## 0.153.1 — 2026-10-12
### Fixed
- Icon docs: the registry count reads 305 (301 glyph files, 265 from Figma DS V3 and 36 Phosphor, plus 4 back-compat aliases) in the README, the Icon contract and the icon snippets, after `filetype-report` joined it (#225)

## 0.153.0 — 2026-10-12
### Added
- Icons: `filetype-report` joins the File type family beside Course, Knowledge base, Lesson, Presentation and Survey, drawn in the DS icon ink so it follows the text colour like the others (#224)

## 0.151.1 — 2026-10-12
### Changed
- Every text field now follows the `<aha-input>` look: rest border `--aha-border-default`, focus border `--aha-color-primary` with the soft `--aha-focus-ring-soft` ring (replaces the solid `--aha-border-focus` ring). Changed components: `<aha-counted-input>`, `<aha-counted-textarea>`, `<aha-select>`, `<aha-number-with-unit>`, `<aha-autocomplete>`, `<aha-option-row>` (ring only) and the audience `.field` rest border (#223)
- `<aha-counted-textarea>`: radius 8 (was 6) and the "textarea exception" is gone: focus now uses the primary border like the other fields (#223)

## 0.151.0 — 2026-10-09
### Added
- `<aha-product-lockup>`: the AhaSlides product lockup (The Splash, AhaSlides and a product name as one mark) for the top-left of every site, microsite and app header. `product`, `variant` (auto, full, compact, splash), `tone` (colour, inverse) and `size` (20px default, 18px minimum); auto flips to compact below a 480px header; the box keeps a 0.1em bleed so a clipping parent never cuts a glyph edge (#221)
- Logo library: a Product lockup section with the spec table and the don'ts (#221)
- screen-lint `hand-set-lockup` (warning): the AhaSlides logo or The Splash set by hand in a header or nav (#221)
### Changed
- `app-shell` C1 and its guideline rule: the header brand of any site or app is `<aha-product-lockup>` (#221)
- The design.ahaslides.io site header is `<aha-product-lockup product="Design System">` (full, compact below a 480px header) in place of The Splash beside hand-set text (#221)
- Agent plugin: every prompt carries the product lockup rule, including marketing-style pages; writing an AhaSlides logo file nudges toward the lockup (#221)

## 0.150.0 — 2026-10-09
### Fixed
- The React snippet for the date picker parses again when copied: the `size` note inside the `<DatePicker>` props is now a `//` comment, not a `{/* */}` child expression (#217)

## 0.148.0 — 2026-10-09
### Changed
- `<aha-icon>` now draws every stroke at the width paired with its size (12px 1px, 16px 1.5px, 24px 2px, 32px 2.5px), whatever the glyph's viewBox. Before, the pairing was declared but never applied, so the stroke scaled with the glyph's viewBox and size: 16-viewBox glyphs drew 1.25px at 16px, and 24-viewBox slide-type glyphs drew 1.25px at 24px and 1.67px at 32px. An off-grid size takes the nearest on-grid stroke. `lib/icons.js` now exports `LINE` and `strokeWidthFor`, and can be imported outside a browser. (#219)
- Every icon inside a component now sits on the 12 / 16 / 24 / 32 grid, so the size-paired stroke applies to it: the shared dismiss and remove ✕ (alert, info box, background task, CSAT follow-up, uploader, image preview, close button) and the carets (menu, dropdown, collapse), option-row trash, add-option, colour-picker tick and breadcrumb leading icon go 14 → 16; info-box glyph and image-action-button 18 → 16; card-select, list avatar and uploader add tile 20 → 24; uploader drop zone and skeleton image 28 → 24; paywall crown 10 → 12; tag and badge lead icons 14 → 12 (16 on the large badge); progress status glyph 14 → 12; avatar glyph is 12 / 24 / 32 for avatars up to 28 / 48 / larger; result status glyph 48 → 32; chart correct-answer tick 18 → 16, chart pager carets 20 → 16 and mind-map add and collapse 14 → 16; toast and notification status icons are drawn at 16 and 24 with the paired stroke. Layout shift: uploader drop zone and file list 4px shorter, card-select 4px taller, progress status row 2px shorter, result 16px shorter, tag with a lead icon 2px narrower; every other component keeps its size.
- The checkbox and option-row ticks draw at 1px (was 1.6px) because they render at 12px.
- Contract and guideline text names the 16px dismiss ✕, 16px image-action glyph and 32px result glyph; flavour snippets (button, collapse, empty, modal) use on-grid sizes.
### Added
- Icon library: a "Stroke by size" section showing one glyph at all four sizes with its stroke, and `tests/icon-stroke.test.mjs` measuring the rendered stroke for 16- and 24-viewBox glyphs at each size, and failing when any component, flavour snippet or docs template passes an off-grid size to `<aha-icon>`. The icon feeds (`icons.llms.txt`, `icons.agent.json`), contract and anti-slop wording state the rule. (#219)

## 0.147.0 — 2026-10-09
### Added
- `<aha-button variant="secondary-deck">`: a white-filled button whose edge is the dark text ink (`--aha-text-default`, #1A1A1A) at 10% and whose label is that ink solid (17.4:1 on white), on every deck, light or dark, never the deck accent; hover is a 5% ink wash, pressed 10%, focus the browser's own focus ring, disabled an ink-10% edge and ink-45% label. No new token. At `size="touch"` it is the audience phone's secondary action, the counterpart of the Submit button. `<aha-audience-image-upload variant="button">` now uses it, full width (#209)
- `--aha-deck-surface-deep` deck variable (and `audienceSurfaceDeep()`): the deep panel, the same as `--aha-deck-surface` on a light deck and Deep Space at 80% on a dark one
- `<aha-button variant="tertiary-deck">`: the audience phone's tertiary action at `size="touch"`. No edge, transparent fill, label and icon in the deck ink (`--aha-deck-ink`); ink 5% on hover and 10% pressed, the browser's own focus ring, ink 45% disabled. Text only, icon + text and icon only (48 x 48, `aria-label` required); `secondary-deck` takes the same three forms. Both are listed in the audience library with when-to-use lines (primary `aha-audience-submit`, secondary `secondary-deck`, tertiary `tertiary-deck`). Additive: every existing variant renders unchanged; to revert, delete the `tertiary-deck` rules in `lib/aha-button.js` and the two library entries (#209)
- `<aha-button>` hooks `--aha-button-primary-border` (primary edge, default the fill) and `--aha-button-focus-outline` (outline on keyboard focus, default none); with neither set nothing changes
### Changed
- Audience components are re-specified: `<aha-audience-chip>` is 48px high with 8px corners, a 1px edge at ink 20% (also on hover), the deep panel on a dark deck and a 2px ink focus outline; `<aha-scale-slider>` centres the readout above an 8px rail with 2px corners, inset 16px from the end captions, step label weight 600, captions on a 16px line; `<aha-audience-image-upload>` area is a 2px dashed ink-20% edge with 8px corners on the deep panel with a backdrop blur, a 14px hint, and its compact button is full width; `<aha-audience-submit>` has a 1px ink-10% edge in every state and a 2px focus outline 1px off the button; `<aha-waiting-for-host>` has 8px gaps and a 14px sub-line; `<aha-submitted-card>` has a 16px gap, 8px between its texts, the deep panel, a 14px subtitle and a pip on an ink-10% wash with the glyph in the 65% ink (#209)
- `<aha-swipe-card>` has 16px padding (was 24) and its `hint` is a 14px line below the statement with no arrows (was a 12px line above it between two arrows), so the card is 90px tall with a hint
- Contracts, conformance expectations, library entries and examples for these components match the new values
- Audience guidance matches the shipped components: rule `slider-rail-flush` and criterion C20 allow an equal intended rail inset (`<aha-scale-slider>` insets 16px) and only fail an uneven leftover Ant margin; rule `slider-fill-hairline`, C18, C32 and `border-weight` limit the one 10% value to tracks and panel hairlines and name the 20% edges (chip, dashed drop area, answer-row radio / checkbox control) (#209)
### Fixed
- The loading spinner in `<aha-button>` renders at its intended 16px. Its size shared a selector list with an invalid `::slotted(...) svg` selector, so the whole rule was dropped and the spinner measured 131px and stretched the host. This fixes every `<aha-button loading>` (and so `<aha-audience-submit>` while busy), not only the audience Submit button (#209)
- `state-check.mjs` counts the white second tone of the browser's own focus ring (`outline-style: auto`), which `getComputedStyle` does not expose, so that ring is no longer read as 1.00:1 on a dark deck; authored outlines are measured as before (#209)

## 0.146.0 — 2026-10-09
### Added
- Logo library: a Favicon section after The Splash, with `favicon-32.png`, `favicon-180.png` (apple-touch, white ground), `favicon-512.png` and `favicon.ico` (16, 32, 48), each with copy and download and a usage line; `node favicons.mjs` rebuilds them from `logo/thesplash.svg` (#218)

## 0.144.1 — 2026-10-09
### Fixed
- The React snippet for `aha-csat` parses again when copied: the tooltip-placement note moved out of the `return` line into a comment above it (#216)

## 0.144.0 — 2026-10-09
### Changed
- The docs site and every agent feed (`llms.txt`, `*.agent.json`, `design.md`, `variables.css`, the icon gallery) move from `ahaslides-product.github.io/ahaslides-design` to `https://design.ahaslides.io`, served at the domain root (staging at `/staging`); the old address stops being canonical at cut-over (#215)
- `design.ahaslides.io` is served by a small Cloudflare Worker (`ahaslides-design-docs`, in `domain/`) that proxies the GitHub Pages site; no DNS edit or Pages custom domain needed (#215)
- Docs pages opened on the old `ahaslides-product.github.io` address redirect to the same page on `design.ahaslides.io` (#215)

## 0.143.0 — 2026-10-09
### Added
- "For developers" page (`get-started/index.html`, top-nav tab) holds the install steps, token layer, CDN snippet and agent feeds that used to open the Overview (#214)
### Changed
- The Overview is now a short start page for non-developers: what the system is, and six cards into Colour, Typography, Button, Components, Patterns and Guidelines. The 100-odd component cards are gone from it; the Components tab still lists them (#214)
### Fixed
- Plus Jakarta Sans loads sooner and survives a failed fetch: every docs page preloads the Regular and SemiBold files, and each `@font-face` falls back to a jsDelivr copy pinned to the release tag (#214)

## 0.142.0 — 2026-10-09
### Changed
- `<aha-menu>` rows are Regular 400; the selected row is SemiBold 600 (#197)
- `<aha-chart type="donut">` (donut and pie): only slice 1 is series 1; later slices cycle series 2 to 4, so the last slice no longer repeats Vivid Pink beside the first. Slices are separated by a 2px gap in `--aha-viz-slice-gap` (default `--aha-bg-container`; on a deck palette the inverse ink) instead of the 10% ink hairline (#197)
- `<aha-button variant="text-link">` is underlined on hover, press and keyboard focus (no underline at rest) (#197)
- Toast and Notification status icons are the DS stroke glyphs (info, check-circle, warning-circle, x-circle) in `--aha-icon-default` `#4A4A4A`, not antd's filled ones; importing `toast-theme` / `notification-theme` adds the rule so default `message.success()` calls get them, and `dsToastIcon` / `dsNotificationIcon` return an `<aha-icon>` for the `icon` option (#197)
- Notification title is SemiBold 600 (was 400); `notification-theme` adds one `.ant-notification-notice-title` rule (#197)
- `modalTheme` and `drawerTheme`: the antd Button is 36px, the DS `md` size (it was 32px) (#197)
- `carouselTheme`: the active dot is Vivid Pink. antd drew a white overlay over it that no token reaches, so importing the module adds one `.ant-carousel .slick-dots` rule (`carouselDotsCss`); rest dots are grey 70 (#8A8A8A, 3.45:1 on white) and a focused dot shows the Vivid Pink focus outline (#197)
- `formTheme` validation messages use the field error row: a 12px x-circle glyph and 12px (`--aha-size-sm`) text, as Input; importing the module adds one `.ant-form-item-explain-error` rule (`formErrorCss`). `<aha-tag checkable size="large" checked>` labels are the link pink `--aha-text-link-hover` `#DB005B`, the step that passes 4.5:1 on the pale pink fill, as the secondary button hover (#197)
- `formTheme`: the antd Button is 36px, the DS `md` size (it was 32px) (#197)
- `<aha-badge>` status: error, warning and success no longer look alike. Success is a solid black dot, error a hollow black ring, warning Vivid Pink 30% (`#F8B7D2`) with a 1px Vivid Pink edge, processing stays Vivid Pink and pulsing, default stays grey; `dot` markers take the same shapes. A Vivid Pink count is `status="primary"`, now shown on the Badge page and in the playground (#197)
- `<aha-avatar-group>` rotates its members through Vivid Pink 5% (`#FEF3F7`), 30% (`#F8B7D2`) and 100% (`#E70E68`, white initials) so neighbours never share a ground; a member with its own `color` keeps it, and the +N chip sits on grey 25 (`#F3F3F3`) (#197)
- Form, Autocomplete, Date picker, Time picker and Textarea themes follow the same field scale: default 40px, large 48px (they were 32 / 40), so an Input, a counted input and these controls sit level in a form (#197)
- Input, Input number and Select: default height 40px, large 48px (small stays 24px); `<aha-input>` was 32 / 40, and `selectTheme` and `inputNumberTheme` set `controlHeight` 40 and `controlHeightLG` 48 (#197)
- `<aha-pagination>` page and prev / next hover and press take the secondary button's treatment: `#FEF3F7` fill, `#E70E68` border, `#DB005B` label (press: `#DB005B` border) (#197)
- Steps titles (`.ant-steps-item-title`) are SemiBold 600 (were 400); `steps-theme` adds the one rule when imported (#197)
- `<aha-alert>` status glyph is 16px in both sizes (it was 18px in regular). `<aha-dropdown>` items: hover is `--aha-bg-hover` `#F7F7F7` (was grey 40 `#E3E3E3`), the leading icon is `--aha-icon-default` `#4A4A4A` (danger and disabled rows keep their text colour), the label is Regular 400 (was 600) (#197)
- `<aha-alert>` info, success, warning and error sit on grey 25 (`--aha-gray-25`, `#F3F3F3`) with no border; branding keeps its pale pink surface, also with no border (#197)
- **Breaking (visual):** the 7 October 2026 colour rules replace the DS V3 palette. Vivid Pink `#E70E68` is the one primary (`--aha-color-primary`, buttons, focus, link hover, icon-active); Darker Pink `#DB005B` is hover and press; Vivid Pink at 5% (`#FEF3F7`) is the hover and selected background (`--aha-bg-accent`, button secondary and tertiary hover). Token names are unchanged, only values move (#197)
- **Breaking (visual):** status carries no colour. `--aha-color-success | warning | error | info`, the `--aha-text-positive | negative | warning` and `--aha-border-success | warning | error | info` tokens are the default ink `#1A1A1A`, each an alias of `--aha-text-default` so the two cannot drift (they were black `#000000`), the status backgrounds (`--aha-bg-positive | negative | warning | warning-subtle | informative`) are white, and the status buttons differ by shape (see the status-button entry below); every status keeps its icon and wording, and audience answer rows still tell correct from incorrect by the ✓ / ✗ glyph (#197)
- **Breaking (visual):** brand charts use four colours in order: Vivid Pink, black `#1A1A1A`, Vivid Pink at 30% (`#F8B7D2`), light grey `#A8A8A8` (`--aha-viz-series-1…4`; 5 and 6 repeat the first two); tints are Vivid Pink at 5% or grey. Deck-palette charts are unchanged (#197)
- Links are Vivid Pink `#E70E68`, underlined at rest (Button `text-link` has no underline at rest and is underlined on hover, press and keyboard focus, and `--aha-text-link-decoration: underline` restores it where the link takes the default ink), and turn Darker Pink `#DB005B` on hover (`--aha-text-link` aliases `--aha-color-primary`, `--aha-text-link-hover` aliases `--aha-color-primary-hover`; Button `link` and `text-link`, antd `colorLink`). Pink text passes contrast on white only (4.51:1), so on grey or Vivid Pink at 5% the screen sets `--aha-text-link` and `--aha-text-link-hover` to the default ink on that container (Button `link` does not detect its surface) and the link stays underlined, and on a dark surface it sets them to white; the docs site's note and back-link panels reach the same result by colouring their plain anchors the default ink directly. Text on Vivid Pink at 5% is the default ink: selected menu, select, radio button, card select, list avatar, dropdown, tabs, tag, badge, avatar, CSAT, uploader, table filter and number-step states no longer put pink text on the pale pink tint (#197)
- The primary button gains a soft pink shadow on hover (`--aha-button-elevate-primary-hover`) and drops it on press. Overlay, ink alphas (`--aha-bg-overlay` is now black at 40%, `--aha-ink-a*`) and popover, tooltip and colour-picker shadows are black instead of indigo (#197)
- Badge tones, plans and ranks drop coral, yellow, green and purple for Vivid Pink, pale pink, black and grey; rate stars are Vivid Pink (#197)
- The colour picker's first preset and the audience snippets' sample deck accent are Vivid Pink (#197)
- **Breaking (visual):** black is `#1A1A1A`, the same value as grey 100 and the default ink, since pure black is too harsh: `--aha-black` is an alias of `--aha-gray-100` (it was `#000000`), so the second chart series, the Pro plan badge and the docs composite badge soften with it. A pure black is never painted solid; shadows, the overlay scrim and the `--aha-ink-a*` alphas stay transparencies of it, where the difference cannot be seen (#197)
- **Breaking (visual):** the dark surfaces are neutral. `--aha-bg-dark` is black `#1A1A1A`, an alias of `--aha-black` (tooltip, chart tooltip, docs code blocks; was indigo `#1A1A2E`) and `--aha-bg-dark-raised` is grey 95 `#303030`, an alias of `--aha-gray-95`, one step above it (paywall popover; was `#242442`). On the paywall popover white text is 13.2:1, the See all plans border 3.8:1 and both focus rings 13.2:1; the Upgrade button's fill is 2.9:1 against the surface, its white label 4.51:1 on the fill. `--aha-border-input` is grey-50 `#D4D4D4` (was `#D3D7E1`) and `--aha-text-primary-ink` is grey-90 `#4A4A4A` (was `#3E3E5A`) (#197)
- The Colour page, `design.md` and the feeds list only the allowed palette: white, black, Vivid Pink, the grey ramp and the logo purple. The docs site's own badges, pills, notes, code panels and search highlight use those colours too (#197)
- **Breaking (visual):** status carries no hue, so `<aha-button variant="positive">` (Upgrade, encourage) is Vivid Pink like primary (it was black). `--aha-btn-positive-bg | -bg-hover | -bg-press` are `#E70E68 | #DB005B | #DB005B` and `--aha-btn-danger-bg` is an alias of `--aha-text-default` and `--aha-btn-danger-bg-hover | -bg-press` alias `--aha-gray-90 | --aha-gray-80` (#197)
- **Breaking (visual):** keyboard focus on `<aha-button>` is a 2px solid ring outside a 2px gap: Vivid Pink (4.51:1 on white). `--aha-btn-focus-ring` is `#E70E68` and `--aha-btn-focus-ring-success` and `--aha-btn-danger-ring` alias `--aha-text-default` (they were 30% and 20% alphas, 1.66:1 and 1.61:1). Set `--aha-button-focus-ring` and the new `--aha-button-focus-gap` on a dark surface (#197)
- **Breaking (visual):** every illustration, third-party brand logo and file-type icon is drawn in the allowed colours. The 25 illustrations are one hue, the illustration tints: Vivid Pink at 5, 10, 20, 30, 45, 60, 80 and 100% on white (`#FEF3F7`, `#FDE7F0`, `#FACFE1`, `#F8B7D2`, `#F493BB`, `#F16EA4`, `#EC3E86`, `#E70E68`) plus Darker Pink `#DB005B`, with white and the default ink for outlines and faces; each original colour maps to the tint nearest to it in lightness, so shading keeps its order. The 10, 20, 45, 60 and 80% tints are for illustrations only: they are not tokens and never colour UI; the 5% and 30% tints and Darker Pink keep their interface roles from the colour rules. The 18 coloured brand logos (PowerPoint, Excel, Word, Teams, OneDrive, Google, Drive, Slides, Zoom, YouTube and the rest) are greyscale, none darker than black `#1A1A1A`; the 5 file-type icons are one colour and now follow the text colour like every other icon (`recolorable: true`) (#197)
- **Breaking (visual):** the pink hooks of the AhaSlides logo and The Splash are Vivid Pink `#E70E68` (they were Radical Pink `#FF4081`) in `logo/ahaslides-logo.svg` and `logo/thesplash.svg`, and so in the docs header. The purple hooks and the wordmark are unchanged, and so are the black and white variants (#197)
- **Breaking:** the token `color.semantic.border` (`#E3E3E3`) is renamed `borderDefault`, so `--aha-border` is now `--aha-border-default` (JS key `borderDefault`), matching `--aha-text-default` and `--aha-icon-default`. `--aha-border` stays one release as a deprecated alias of `--aha-border-default` (as the renamed icon names and `<aha-progress-toast>` did), and is removed in the next release: migrate now. `--aha-border-input | -secondary | -strong | -disabled | -hover | -active | -error | -success | -warning | -info` are unchanged (#197)
- **Breaking (visual):** `<aha-alert>` info, success, warning and error draw their icon in `--aha-icon-default` (`#4A4A4A`), and no alert type or banner draws a border any more (#197)
- **Breaking (visual):** `<aha-button variant="danger">` renders exactly as `secondary` in every state (white fill, `#E3E3E3` border, pale pink hover with a Vivid Pink border, Darker Pink active border, disabled grey); the variant name is kept so callers do not break. the `--aha-button-danger-*` tokens stay defined: the dropdown danger item reads `--aha-button-danger-bg`, and nothing else in `lib/` reads the family (#197)
- **Breaking:** `<aha-button variant="success">` is removed (it was not used anywhere in the DS); use `secondary`, or `positive` for a Vivid Pink call to action. `--aha-btn-focus-ring-success` stays because `<aha-option-row>` reads it; its `--aha-button-focus-ring-success` alias stays too, though nothing in `lib/` reads the alias any more (#197)
- Fixed: the `loading` spinner on `<aha-button>` was invisible (0px wide) in every variant, because its size sat in one rule with an invalid `::slotted(...) svg` selector and the browser dropped the whole rule; it is now 16px in the label colour of each variant (#197)
- **Breaking (docs):** Popconfirm follows the rule that the safe choice is the primary button. Spread the new `destructiveConfirm` (from `popconfirm-theme`) on a Delete or Remove confirm: Cancel is the Vivid Pink primary and the confirm is the dark danger button. It replaces the `okType="danger"` recipe. The action buttons are the DS small button size (28px tall, 4px corners, 14px semibold), the header icon is `<aha-icon name="system-warning-circle">` in the default ink, and the examples trigger from an `<aha-button>` (#197)
- The Modal danger confirmation and the overlays guideline use the same roles: `cancelButtonProps={{ type: 'primary' }}` beside `okButtonProps={{ danger: true, type: 'primary' }}` (#197)
- Toast and notification status icons (success, info, warning, error) are the default ink; they were antd's green, blue and amber. An antd `Button` under any DS theme hovers like the DS secondary button (pale pink fill, Vivid Pink border, Darker Pink label) instead of antd's lighter pink, and its focus outline is Vivid Pink (#197)
- Error and warning focus on `<aha-input>`, `<aha-counted-input>`, `<aha-counted-textarea>`, `<aha-autocomplete>`, `<aha-select>` and `<aha-number-with-unit>` draws a solid 2px ring in the default ink (it was black at 20%, 1.61:1) (#197)
- `<aha-button variant="text">` press is a grey-50 fill; it was a pink label on grey (3.51:1). The question-list add buttons and the uploader drop zone turn their label the default ink on the pale pink hover (pink on pale pink is 4.16:1) (#197)
- The checked `<aha-tag checkable size="large">` filter chip from 0.117.0 is pale pink with a Vivid Pink border and a default-ink label (it shipped on the removed purple ramp) (#197)
- Demo placeholders use allowed colours: card and image covers are grey, sample deck accents and deck-palette chart examples are Vivid Pink, white, Vivid Pink at 30% and light grey, the colour-picker examples pick Vivid Pink, Darker Pink and black. The colour picker's 12 default presets are unchanged: they are colours a presenter picks for their own content (#197)
- Button `text-link` has no underline at rest (hover and active are #DB005B); new `--aha-text-link-decoration` (default `none`) lets a grey or Vivid Pink 5% surface restore it, and the docs note and back-link panels do. Button `link` and plain anchors stay underlined (#197)
- Button `secondary` and `tertiary`: on hover and active the label and icon are `--aha-text-link-hover` (#DB005B) on the existing pale pink fill (#FEF3F7), 4.66:1; on active the `secondary` border is `--aha-border-active` (#DB005B), `tertiary` has no border. New `--aha-button-default-text-hover` (aliases `--aha-text-link-hover`); `--aha-button-default-border-press` is `--aha-border-active`. The antd base theme matches (`defaultHoverColor`, `defaultActiveColor`, `defaultActiveBorderColor`). Dark and deck surfaces (Paywall, audience image upload) override the label token to keep their ink. Hover and active rules of every variant skip a disabled button, so a disabled label keeps the disabled ink. (#197)
- Docs site: every Show code toggle is the DS `<aha-button variant="secondary" size="sm">`; notes, hub hints and badges sit on grey instead of pale pink, and links inside them are the default ink, underlined (#197)
### Added
- Error message row: `error-message` on `<aha-input>`, `<aha-select>` and `<aha-counted-textarea>` shows a 12px error glyph and the message at `--aha-size-sm` below the field, linked by `aria-describedby` (with `aria-invalid` from `status="error"`). `<aha-field-error>` gains `icon` (the same row); antd Input number, Select and Textarea pair `status="error"` with a sibling `<aha-field-error icon>` (#197)
- `--aha-vivid-pink-5 | 30 | 100 | dark` primitives and `--aha-gray-65` (`#A8A8A8`, the chart light grey) (#197)
- `--aha-logo-purple` (`#6A1EBB`), the one purple left, for the logo only (#197)
- `standards.mjs` fails a colour token that is off the allowed list (Vivid Pink, Darker Pink, the two flat tints, white, black, neutral greys, and purple at `color.primitives.logoPurple` only) and fails the build when the Colour page shows any other colour (#197)
- `state-check.mjs`, an interactive-state gate that `qa.mjs` runs on every built page: it forces `:hover`, `:focus-visible` and `:active` on each control and fails text contrast under 4.5:1 (3:1 for large text and icons), a colour off the allowed list, or a focus indicator under 3:1. `node state-check.mjs <slug>` checks one page. Findings that predate the gate (87 element-and-state entries across 17 pages, mostly `--aha-text-tertiary` `#8A8A8A` labels at 3.45:1) are listed in `state-check.baseline.json` and can only shrink (#197)
- `@ahaslides-product/design/antd-base-theme`: `dsAntdTheme(theme)` and `antdBaseTheme`. antd derives hover, press, focus and status colours from its seeds; the base pins each one to an allowed colour. All 17 `*-theme` exports are built with it (#197)
- `recolour-art.mjs`: maps illustrations, third-party logos and file-type icons onto the allowed colours by rule (an illustration colour to the illustration tint nearest in lightness, a logo colour to a grey of the same lightness). Run it on the original export after a new Figma or brand import; `--check` lists what would change. Per-illustration exceptions sit in one table, `ILLUSTRATION_OVERRIDES` (#197)
- `standards.mjs` fails a colour token or a source that paints pure black solid, an AhaSlides logo file with a colour other than the logo purple and Vivid Pink, and a demo whose service or file mark is not a file in the Logo library (a raster or base64 image hides its colours from the gate). The illustration tints pass in illustration files only (#197)
- `standards.mjs` fails art that `recolour-art.mjs` would still change, an off-list colour in the icon or illustration registry, in a demo, contract, guideline or element source, or on the Colour page's inline SVG (only the header logo is skipped), and an antd theme that is not built on the shared base (#197)
### Removed
- **Breaking:** the DS V3 hue ramps are gone from `tokens.css`, `tokens.js`, `design.md` and every feed: `--aha-purple-*`, `--aha-pink-*`, `--aha-teal-*`, `--aha-coral-*`, `--aha-red-*`, `--aha-yellow-*`, `--aha-indigo-*`, `--aha-soft-indigo-*` and `--aha-lavender-*` (98 values). Use a semantic token; for the logo purple use `--aha-logo-purple` (was `--aha-purple-60`) (#197)
- **Breaking:** the 13 brand slots `--aha-brand-1` to `--aha-brand-13` are gone. A deck-palette chart or a sample deck passes its own colours as values, since a deck theme is presenter content (#197)
### Fixed
- `<aha-dropdown>` keyboard: Tab from the open trigger now lands on the first enabled item (Tab / Shift+Tab and the arrows step through items, Tab past the last closes). Keydown checks read the retargeted shadow event target, so trigger and item were never recognised, and the panel's delayed `visibility` also blocked focus on open (#197)
- A code snippet that names a Logo library file (`background-task` HTML, React and Vue) points at the build that printed it, so a staging page no longer shows a snippet that loads the released, still coloured PowerPoint mark (#197)
- `DataTable` used on its own (outside a `tableTheme` provider) gives Export and the filter Reset / Apply buttons the DS secondary hover, a Vivid Pink border on Vivid Pink 5%, where antd's derived Darker Pink label showed (#197)
- `state-check.baseline.json` lists one entry per element and state, and an entry the page no longer shows fails the gate until `node state-check.mjs --update-baseline` drops it, so known debt cannot quietly come back (#197)
- The shared antd base theme reaches composite previews as escaped data, so no theme value can close the inline script it is written into (#197)
- Paywall: the See all plans label stays white on hover and press. It turned `#1A1A1A` on the `#2C2C2C` hover fill (1.25:1) because the secondary button's hover rule set its label from `--aha-text-default` instead of the button's own `--aha-button-default-text`; it is now 13.96:1 in every state, with a white focus ring (#197)
- `<aha-button variant="primary">` and `variant="secondary"` show their focus ring. A later elevation `box-shadow` rule overrode it, so keyboard focus drew nothing (#197)
- `DataTable`: toolbar actions render inside the table's theme. They sat outside its `ConfigProvider`, so an antd `Button` there (Export) hovered in antd blue `#4096FF` (#197)
- `<aha-button>` fades its label with the fill, border and shadow: `color` and `text-decoration-color` join the one transition (`--aha-motion-mid`, `--aha-ease-in-out`), so the label no longer snaps on hover or press. `<aha-image-action-button>` also fades its fill with its border and label. A unit test fails if a button state rule changes a property that is not in the transition list, or if the properties use different timings (#197)
- The colour rules page (`brand/visual-identity-colour-rules.html`, v9) adds the illustration tints, lets illustrations use Darker Pink, says our own illustrations, customer and integration logos and file-type icons are not exempt, and writes black as `#1A1A1A` (#197)
- `<aha-answer-option>` keeps its keyboard focus ring (2px, offset 2px, the row ink) after the audience-lab merge dropped it; the default browser outline was 1.09:1 on the neutral dark deck (#197)

## 0.141.0 — 2026-10-09
### Added
- CSAT: opt-in `tooltip-placement="top|bottom"` attribute for the Good / Not good / Feedback tooltips. Default `top` is unchanged; `bottom` opens them below the buttons so they do not cover a title above the CSAT in a card. Any other value falls back to `top`; the feedback popover placement is unchanged (#213)

## 0.140.0 — 2026-10-09
### Changed
- Background task: a file task's 24px leading icon is now its file-type glyph (`<aha-icon slot="icon" name="system-file-ppt|xls|pdf|csv|doc|image|…" size="24" decorative>`, default icon colour, `system-file` as fallback) instead of a Logo-library brand logo. Contract, snippets and previews updated; API unchanged (#210)
- Background task: the inline `link` slot (Retry, Réessayer, …) follows the Button `link` variant: `--aha-text-link` at weight 400 with no underline at rest; on hover `--aha-text-link-hover` and an underline. It was weight 600 and always underlined. Focus ring and inline wrapping unchanged (#210)

## 0.139.1 — 2026-10-09
### Fixed
- The dismiss ✕ (tertiary icon-only size xs Button) is back to the previous close-button colours: muted #8A8A8A glyph at rest, hover turns it #1A1A1A on a #F7F7F7 fill over 100ms, no purple hover or press. Other tertiary buttons keep the purple hover; the focus ring is unchanged (#212)

## 0.139.0 — 2026-10-09
### Added
- Button: size `xs` for icon-only (20 × 20 hit area, radius 6) and a `corner` attribute that pins it to the first line of its flex row, 2px into the container's end padding. The dismiss ✕ is now documented here as a variant of the tertiary icon-only button (a "Close" section on the Button page) (#211)

### Changed
- The dismiss ✕ follows the tertiary Button: glyph #1A1A1A at rest (was muted #8A8A8A); hover fills #F9F5FF with the primary #6A1EBB glyph and press #F0E4FF (was #F7F7F7 fill, #1A1A1A glyph); focus is the soft Button ring. Size, radius, first-line pinning and the corner position are unchanged (#211)
- Alert, Info box, Background task, CSAT follow-up, Uploader, and Toast, Notification, Modal and Drawer (through `closeButtonRow`) render `<aha-button variant="tertiary" icon-only size="xs" corner>` directly. `::part(close)`, `::part(dismiss)` and `::part(remove)` now target the `<aha-button>` host (#211)
- Guidelines, contracts and the feedback anti-slop criterion C6 describe the ✕ as the tertiary icon-only button (#211)

### Removed
- The standalone "Close button" docs page and nav entry. `<aha-close-button>` stays as a deprecated alias that renders the xs tertiary icon-only button; `AhaCloseButton` and `defineAhaCloseButton` still resolve (#211)

## 0.133.0 — 2026-10-08
### Added
- Icon: 36 file glyphs from Phosphor Icons Regular (MIT) — `system-file-pdf`, `system-file-c-sharp`, `system-file-zip` and the rest of the `file-*` set — on the DS 16px grid with the 1.5 stroke, matching `system-file-xls`. Registry is now 304 glyphs. Licence and name list in `icons/svg/system/PHOSPHOR-CREDITS.md` (#208)

## 0.130.0 — 2026-10-08
### Changed
- Settings spacing: sibling settings sit 24px apart (was 16) in `aha-setting-group`, `aha-sub-setting-group` and `aha-settings-list`; a sub-setting group sits 16px below its parent (was 8) with the same 24px indent. Rule SETTINGS-13, criterion C5 and the sub-setting conformance probe follow (#192)
- Settings labels: a setting label is regular 400 in primary text; a label inside a sub-setting group is regular 400 in secondary text, set through `--aha-setting-label-color` on `aha-settings-item`, `aha-setting-row` and `aha-mode-field`. Stale "semibold row label" text removed from contracts (#192)
- Group header: no toggle, switch, input, select or button in the `aha-setting-group` / `aha-section-header` action slot, plain text such as a count only; the section-header demos and snippets no longer show a master switch. A group title is only for a real group of two or more settings (#192)
- Icons: criterion C2, the icon contract and the agent skill say a glyph may be drawn only when the library has no suitable icon, with strokes 12px 1, 16px 1.5, 24px 2, 32px 2.5 (#192)
- Settings list: the standing consequence line is documented and demoed as an opt-in variant, not the default (#192)
### Added
- Anti-slop criteria C16 (group title and header controls) and C17 (setting label weight and colour, sibling gap) on the settings surface (#192)

## 0.129.0 — 2026-10-08
### Changed
- Colour rules guideline (`brand/visual-identity-colour-rules.html`) is now v9: illustrations use Vivid Pink tints plus Darker Pink, white, ink and grey; our own illustrations, customer and integration logos and file-type icons follow the rules; black is `#1A1A1A` (#207)

## 0.121.0 — 2026-10-08
### Changed
- `<aha-csat>`: rating no longer collapses — both thumbs stay visible, the chosen one shows the active state (`aria-pressed` synced); clicking the other thumb switches the rating and fires `rate`, clicking the chosen thumb again un-rates (#206)
- `<aha-csat>`: feedback textarea allows 2000 characters (was 200). Opened from the Feedback button it defaults to "Share your thoughts"; thumbs-down keeps "How can we improve? Let us know!" (#206)
- `<aha-csat>`: the thumb and Feedback buttons sit 2px apart (was 4px) (#206)

## 0.119.1 — 2026-10-08
### Changed
- `<aha-answer-list>` / `<aha-answer-option>` follow the audience lab where the review chose it: rows are 48px tall (was 44), the list has a 16px margin above and below, radio and checkbox borders are 1px (ink at 20% unchecked, the deck accent checked) instead of 2px grey, the checked radio dot is 12px (was 10), the label is weight 400 and 600 only on my pick (was 600 everywhere), and keyboard focus shows the browser default ring instead of the 2px ink outline (#205)
- A wrong pick on a revealed row now carries a 2px error-colour ring (lab parity); the revealed-row muting, edge colours and dark-deck surface are unchanged
- `<aha-rank-list>` follows the audience lab with the closest DS token: rows 56px tall with 4/16 padding, 16px margin above and below the list, ordinal badge 28px with a 14px numeral, label weight 400, option thumbnail 44px with an 8px radius, 4px gap in the controls cluster, 16px move carets in the deck ink, a 24 × 32 drag grip
- `<aha-audience-field>` label is weight 400 with 8px between label and field (was 600 and 16px); `<aha-counted-input>` and `<aha-counted-textarea>` at `size="touch"` show the characters left instead of used/max, the counter line is 12px, the touch textarea counter has no white chip and its bottom gutter is 16px, and the textarea measures its lines from the real line height (3 rows are 114px, was 111). Other sizes are unchanged
- Contract spec, conformance expectations and token lists for these components match the new values

## 0.119.0 — 2026-10-08
### Added
- Per-surface CDN entries next to `lib/all.js`: `lib/audience.js` (26 elements, also exports `applyDeck`), `lib/settings.js` (63) and `lib/canvas.js` (7). One `<script type="module">` registers just the elements that surface uses, including shared controls such as `<aha-button>`; also exported as `@ahaslides-product/design/audience`, `/settings`, `/canvas`. `lib/all.js` is unchanged
- The entries are generated from `guidelines/<surface>.json` (`composedOf` plus a new `entryExtras` list), and `generate.mjs` fails when an element module belongs to no surface, so a new element is classified once
- `tests/surface-entry.test.mjs`: every element is in a surface entry, and each entry loads without error in a no-build page (headless Chrome)
### Changed
- The Audience, Settings and guideline pages, `llms.txt`, the README and the audience library snippets show the per-surface CDN link pinned to the release tag (#204)

## 0.118.0 — 2026-10-08
### Added
- Foundations → Brand colour rules (`foundations/brand-colour-rules.html`): the AhaSlides visual identity colour rules (palette, backgrounds, splash layouts, buttons and text, status, charts) served from the docs site at a permanent address, linked from the Foundations sidebar, cross-linked with the Colour token reference, and listed in `llms.txt`. Page content is published as written; tokens and components are unchanged and do not follow these rules yet (#203)

## 0.117.0 — 2026-10-08
### Added
- `<aha-tag controlled>`: for a checkable tag whose host owns the state. A click only emits `change` ({ checked } is the requested state) and the host sets or removes `checked`, so a framework binding (Vue `:checked`) no longer double-toggles. Without `controlled` the tag still flips its own `checked` (#201)
### Changed
- `<aha-tag checkable size="large">` (the filter chip): rest is `--aha-gray-15` fill, `--aha-border-input` border and `--aha-text-default` label; checked is `--aha-purple-15` fill with `--aha-purple-70` border and label. Height stays 36px (#201)
- `<aha-tag>` default height 24px to 20px (gap 4px and padding 0 6px unchanged) (#201)
- `<aha-rate>`: the filled star is `--aha-pink-60` (was `--aha-yellow-50`) and uses the old kit's rounded star glyph; empty stars, half fill and `precision="exact"` are unchanged (#201)

## 0.116.0 — 2026-10-08
### Removed
- Marketing pattern Section container (`marketing/section-container.json`) and its generated page, so Patterns → Marketing sections lists Hero only; layout rules (inner width, section spacing, breakpoints) belong to each consuming app (#202)

## 0.114.1 — 2026-10-08
### Fixed
- The Pages workflow caps the staging build at 15 minutes and the staging trigger at 5, so a hung staging branch cannot hold the production deploy queue (#200)

## 0.114.0 — 2026-10-08
### Added
- A staging copy of the docs site at `/staging/`: every Pages deploy also builds the `staging` branch into `dist/staging/`, so a pending change can be reviewed on a real web link before it merges. Staging pages are `noindex`, their live demos run from the staging build's own `lib/`, and their HTML-tab snippets pin `@staging` on jsDelivr instead of a release tag. Production at `/` is unchanged (#199)

## 0.113.0 — 2026-10-08
### Added
- `<aha-tag size="large">`: the 36px checkable filter chip (14px regular text, 12px padding, 8px radius) (#198)
- `<aha-tag color="branding">`: the pink "New" label, pale pink fill with black text and a Vivid Pink border (#198)
- `<aha-rate size="sm">` draws 16px stars with a 2px gap, and `<aha-rate readonly precision="exact">` fills the last star by the exact fraction, so 4.8 shows 80% of the fifth star (#198)
- `<aha-empty image="none">`: a text-only empty state with no illustration (#198)
- Icon `system-funnel-2`: a real funnel (16px, stroke `currentColor`); `system-funnel` is unchanged (#198)
### Changed
- `<aha-tag>` default label is now 24px high with 6px side padding and a 4px gap (was 22px, 8px, 6px) (#198)
- `<aha-input clearable>`: the clear control is a tertiary icon-only `<aha-button>` with a 16px `system-x-circle` (it was a bare 14px `system-x`); it is now a keyboard tab stop (#198)
- `<aha-collapse ghost>`: the header has no side padding, so its label lines up with the body (`icon-position="end"` already moves the caret after the label) (#198)
- `<aha-empty>` caption uses the default body type (`--aha-size-default`, `--aha-line-height-body`) in every image mode; `image="simple"` was 13/20 (#198)
### Fixed
- `<aha-rate>`: a value of exactly x.5 (for example 4.5) now fills half a star; it showed the star empty (#198)

## 0.111.0 — 2026-10-07
### Changed
- Every docs page's HTML tab (and `llms.txt`, the agent feeds and the "No build step?" block) now imports from the release tag that built it, `cdn.jsdelivr.net/gh/ahaslides-product/ahaslides-design@v<version>/lib/…`, instead of `@master`. A snippet pasted into a no-build page (a Developer Platform slide type, a vibe-coded deck) therefore never changes under that page; take a newer release by changing the tag. `AHA_CDN_REF=master` still previews unreleased element code locally (#191)
- The Audience Library's code tabs take the same pinned ref (they hard-coded `@master`), and the Pages deploy now waits, for up to 15 minutes, until `publish.yml` has created the `v<version>` tag its snippets point at, so a freshly deployed page never links a tag that does not exist yet (#191)

## 0.110.0 — 2026-10-07
### Added
- Audience library as framework-free elements for build-less slide types (Developer Platform iframes), each loaded by URL from `lib/all.js` with `tokens.css`: `<aha-answer-list>`, `<aha-answer-option>`, `<aha-rank-list>`, `<aha-audience-field>`, `<aha-countdown>`, `<aha-scale-slider>`, `<aha-audience-chip>`, `<aha-audience-image-upload>`, `<aha-audience-submit>`, `<aha-instruction-line>`, `<aha-waiting-for-host>`, `<aha-submitted-card>`, `<aha-identity-strip>` and `<aha-swipe-card>` (#194)
- `audience-deck` module: `applyDeck(root, xprops.slide)` gives every audience element the deck ink, accent and primary-button fill; `submissionLock(key)` backs the `lock-key` attribute, so a submitted answer stays locked across an iframe remount (#194)
- `<aha-button size="touch">`: the 48px audience-phone primary action (#194)
- `<aha-counted-input type="number">`, and `aria-label` forwarding on `<aha-input>`, `<aha-counted-input>`, `<aha-counted-textarea>` and `<aha-select>` (#194)
- `size="touch"` on `<aha-counted-input>`, `<aha-counted-textarea>` and `<aha-select>`: the 56px audience phone field with 16px text (#194)
- `--aha-deck-ink-muted` (the deck ink at 65%) for secondary audience copy, and a `hint` line on `<aha-swipe-card>` (#194)
### Changed
- One audience border rule on both decks: every audience border is 1px at the deck ink 10% (`--aha-deck-edge`, no 20% slider edge, no 1.5px chip, no 2px drop zone; the drop zone stays dashed), and the scale-slider rail and countdown track share one ink-10% fill (`--_track`, the countdown was 15%); the audience guideline and its criteria state the same rule and drop the slider-fill-hairline 20% split (#194)
- Audience Library page: every section names the element to use, its demos are the real elements on a light and a dark deck with the same content as before, and its HTML tab runs as pasted (#194)
- The audience elements match the Audience page's demos: 44px answer and rank rows, a 1px ink ring on my pick, the correct row ringed on reveal, solid accent chips, a check-circle submitted card, a centred swipe card, the slider value above the thumb, an m:ss clock (#194)

## 0.109.0 — 2026-10-07
### Changed
- Section container: the section sequence rule replaces "soft and dark variants alternate". Coloured bands (soft or primary) never sit next to each other, a full white section always sits between them, at most two primary-colour bands per page, and the first band (hero) is white; the demo now shows a white section between the soft and dark bands (#196)

## 0.106.2 — 2026-10-07
### Fixed
- CSAT: the thumbs and Feedback buttons sit 4px apart, so a selected or hovered background no longer touches its neighbour (#195)

## 0.106.1 — 2026-10-07
### Fixed
- CSAT: the thumbs and Feedback buttons are 28×28, the DS small icon button size (were 28×24), so the row is 28px high (#193)

## 0.103.1 — 2026-10-07
### Fixed
- Status icon: the usage note no longer says every state has its own glyph; not-started and completed share `system-check-circle` and differ by colour, so the accessible name carries the state (#190)

## 0.103.0 — 2026-10-07
### Added
- Icon: `system-circle-dashed`, the Phosphor CircleDashed (regular) glyph on the 16px stroke grid like the other system glyphs, for an in-progress state (#189)
- Status icon: new `<aha-status-icon status="not-started | in-progress | completed" size="12 | 16 | 24 | 32">`, a progress glyph for a lesson, task or step built on `<aha-icon>` with token colours (grey, primary, success) and an accessible name (`label`) that defaults to the state (#189)
## 0.102.2 — 2026-10-07
### Changed
- Every release now opens or refreshes one bump PR per consumer app (aha-report, aha-management-app, aha-elearning, stpancras-presenter-app) on a fixed `ds/auto-bump` branch against `staging`: exact version pin, lockfile regenerated with the app's own package manager, and the CHANGELOG entries since the app's current version in the PR body. Never auto-merged; each app's team merges. The list lives in `.github/ds-consumers.json`. Needs the `DS_BUMP_TOKEN` org/repo secret; without it the job warns and the release still succeeds (#188)

## 0.102.1 — 2026-10-07
### Fixed
- Popover: a closed panel is now `display:none` (the exit fade still plays, via a discrete `display` transition), so it no longer leaves an invisible box that scrolling ancestors count as overflow. It removes the empty space under CSAT's feedback button inside a scroll container (about 180px in the presenter editor's Content panel); open, `flip`, top layer and the fade are unchanged (#186)
## 0.102.0 — 2026-10-07
### Removed
- **Breaking (pre-1.0):** CSAT: the `thanks` attribute (the in-place thank-you line, its `thanks` part and `data-done` flag) is gone; the product has no such case. Migrate by showing the shared toast "Thank you for your feedback!" from the `feedback` event. The no-op `inline` attribute is no longer mentioned in the docs (#187)

## 0.100.4 — 2026-10-07
### Fixed
- Tooltip: the hint no longer sticks after a mouse click or a touch tap. It shows on mouse hover or keyboard focus only, so clicking a trigger hides it, CSAT's thumb no longer brings the hint back when the feedback popover closes, and a tap on touch no longer leaves it open. `trigger="focus"` still shows on any focus and `trigger="click"` is unchanged. (#183)

## 0.100.1 — 2026-10-07
### Fixed
- Background task: the `link` slot ("Retry") now flows inline with the description and wraps with it like a word, instead of sitting as a separate column beside a wrapped line (seen in French). It stays underlined in the DS link colour at rest. The examples cover French, German, Vietnamese and Russian. (#180)

## 0.100.0 — 2026-10-07
### Changed
- Close button: `<aha-close-button>` is back to the old Info box ✕ — a native 20 × 20 button (radius 6) with the 14px `system-x` in #8A8A8A, #1A1A1A on `--aha-bg-hover` over 100ms, top-pinned with its centre 2.5px above the first line's centre and 2px into the end padding (Info box: 15px from the right, 11px from the top). It no longer wraps a tertiary `<aha-button>`: `::part(button)` is now the native button and shrinks from 28 × 28 to 20 × 20. Alert, Info box, Background task, Toast, Notification, Modal and Drawer follow (#178)
- Every other ✕ takes the same spec: CSAT follow-up and Uploader remove now render `<aha-close-button>`; Input clear is the 14px `system-x` (was `system-x-circle`) in a 20 × 20 hit area; Image preview close is now the white 20 × 20 radius-6 square in the image's top-right corner (no more 32px disc), Tag remove takes the muted colour and hover; the Uploader row ✕ is centred on its row. The rule now says a ✕ is never circular. `closeButtonRow` no longer needs `containerPadding` (#178)
- Guidance: close-button contract, `one-dismiss-button` rule, anti-slop feedback C6 and its eval cases describe the new spec; the Button docs' icon-only example is a gear, not a ✕ (#178)

## 0.99.1 — 2026-10-07
### Fixed
- CSAT: a long rating question (e.g. a French translation) wraps onto a second line with the thumbs kept beside it, instead of running past the edge of its container. The background-task examples show the French case. (#179)

## 0.99.0 — 2026-10-07
### Changed
- CSAT: the thumbs' default tooltips are now Good / Not good (were Useful / Not useful), and each thumb's accessible name follows its tooltip, including a custom `like-label` / `dislike-label`. (#177)

## 0.98.5 — 2026-10-07
### Changed
- Logo library: the PDF icon is now the Design System V3 Figma export (red document with white Acrobat glyph) instead of the thesvg.org one (#176)

## 0.98.4 — 2026-10-07
### Changed
- `<aha-background-task>` file name (heading) is now 14px with a 1.5 line-height, the DS body size, instead of 12.5px; the leading icon and ✕ stay aligned (#175)

## 0.98.3 — 2026-10-07
### Fixed
- `<aha-background-task>` offline (frozen) bar is now neutral grey (track #F1F1F1, fill #B5B5B5) instead of lavender (#174)
- Cancelled-card previews now carry the PowerPoint logo like every other card, and no longer claim an invented failure reason (#174)

## 0.98.1 — 2026-10-02
### Changed
- Settings guidance, judge criterion C13 and evals now forbid restyling or replacing the NumberedItem number chip (#144)

## 0.98.0 — 2026-10-06
### Added
- `<aha-close-button>` (`@ahaslides-product/design/aha-close-button`): the one dismiss ✕ for Alert, Info box, Background task, Toast, Notification, Modal and Drawer. It is the tertiary button at small size (28 × 28) with the 16px `system-x` icon, sits 8px from the container's edge, and lines up with the first line of text and the leading icon, so it stays put when the text wraps. Modal and Drawer take it through dismissibleModalTitle / dismissibleDrawerTitle with `closable={false}`. Feedback guideline rule `one-dismiss-button`, judged by the new feedback anti-slop criterion C6. (#168)
- `dismissibleToast` (toast-theme) and `dismissibleTitle` (notification-theme) put the shared ✕ into antd's message and notification; `dismissibleModalTitle` (modal-theme) and `dismissibleDrawerTitle` (drawer-theme) put it into Modal and Drawer, which move from antd's own ✕ to the same 28 × 28 tertiary button, 8px from the edge. Pass `closable: false` (`closable={false}` on Modal and Drawer) so antd's own close is not drawn. (#168)
### Changed
- Alert `closable`, Info box `dismissible` and Background task now render `<aha-close-button>`: the Alert and Info box ✕ grows from a bare 16px or 20px glyph to the 28px tertiary button and turns brand on hover. Alert builds its shadow DOM once and updates it in place. `::part(close)` (Alert) and `::part(dismiss)` (Info box, Background task) now target the `<aha-close-button>` host, not a native button, so restyle overrides written against the old glyph button need checking. (#168)
- Docs: navigation and reading labels (sidebar groups, playground rows, API table headers, "On this page", settings and token group headings) are sentence case at 14px semibold instead of 11px grey capitals; only chips and badges stay in capitals. Component groups read "Data entry" and "Data display". (#168)
- Docs: the 148 example titles that listed variants with dots ("Sizes · small 24 · default 32…") are now short group titles ("Sizes"). (#168)

## 0.97.0 — 2026-10-06
### Changed
- Every logo use now points to the Foundations Logo library: one rule in AGENTS.md, PRINCIPLES.md, llms.txt, the `aha-design` skill and the app-shell anti-slop criterion C1 (#167)
- The docs header Splash is read from `logo/thesplash.svg` at build time, so it cannot drift from the library (#167)

## 0.96.0 — 2026-10-06
### Added
- Logo library → Brands: **Microsoft Word** and **PDF** (Adobe file-type mark) in the "Import, export and cloud" section, ordered Excel, Word, PDF, Google Drive, OneDrive. Both are the current default SVG from thesvg.org (`microsoft-word`, `pdf`); the Brands tab and its highlight now count 21 brands. `llms.txt` lists them. (#166)

## 0.95.0 — 2026-10-06
### Fixed
- Popover with `flip` (and so the `<aha-csat>` feedback popover) now opens in the browser top layer through the native Popover API (`popover="manual"`), so an `overflow`, `transform`, `filter` or `contain: paint` ancestor can no longer crop it and a sidebar or toast with a higher `z-index` can no longer cover it. Placement, flip, the 8px viewport clamp, the arrow, Esc and outside-click close, focus return and `aria-expanded` are unchanged; the panel still fades in and out. Browsers without the Popover API keep the previous fixed positioning. Popovers without `flip` are untouched. (#172)

## 0.94.1 — 2026-10-06
### Fixed
- Background task: the failed state keeps the task's leading `slot="icon"` (the file's Logo-library logo, or the default file glyph) instead of swapping it for the red x-circle; the dead status glyph markup and CSS are removed. The heading stays neutral, so failure is carried by the heading text and the Try again button. The failed description is short and names the object ("Couldn’t import your file."), with no "Please try again.". (#171)

## 0.94.0 — 2026-10-06
### Changed
- Background task: a file task's leading `slot="icon"` is now the file's brand logo from the Logo library (`logo/microsoft-powerpoint.svg`, `microsoft-excel.svg`, `pdf.svg`) as a 24px `<img>`, not an `<aha-icon>` glyph; the examples, snippets and contract say so. Cancelled and connection-lost cards keep the logo of the file they were importing; only the error state swaps to the x-circle glyph. The success check-circle drops from 16 to 12. Needs #166 (PDF logo) merged first. (#170)

## 0.93.0 — 2026-10-06
### Added
- Background task takes the refined export design, generalised to any process: the heading is the file name with its extension ("Quarterly review.pdf"), a `link` slot that ends the description for an inline action ("Download didn't start? Retry"), and `no-percentage` for a process with no real percentage (the bar eases towards 90%, `value` ignored). New `<aha-background-task-stack>` is the fixed bottom-right column (320 wide, 8px gap) for several processes, newest on top, one card each. (#169)
### Changed
- Background task: the leading icon is centred on heading and description together; the finished card's rating sits 12px under the description, spanning the card under a divider. The error recovery button is secondary ("Try again") in the examples. Once the bar is gone (success, cancelled, error) a `caption` moves up to the description line, so "40/40 slides imported" sits where "Download didn't start?" does. Existing attributes and events are unchanged.

## 0.90.0 — 2026-10-06
### Added
- Foundations → Logo library page (`foundations/logo.html`) with two tabs: **AhaSlides** (the logo, The Splash, and their white and black variants) and **Brands** (19 third-party logos scanned from what the presenter app renders: Google Slides, PowerPoint, Teams, Zoom, Excel, Google Drive, OneDrive, Google, Microsoft, PayPal, Stripe, ChatGPT, YouTube, Facebook, Instagram, LinkedIn, X, Reddit, Medium). Each brand is the current full-colour SVG fetched from thesvg.org; `logo/manifest.json` records source URL, fetch date and where the presenter app shows it. Search, copy-name and download; tiles work with Enter and Space, and a repeat click while "copied!" is showing no longer replaces the tile name. Logos sit on uniform square tiles and are chunked into labelled sections (Sign-in, Integrations, Import, export and cloud, Payments, Community and social; Logo and The Splash) from each manifest entry's `section`; search hides empty sections. SVGs ship in `logo/` and are served at `/logo/`. Listed in `llms.txt`. (#164)

## 0.89.0 — 2026-10-06
### Added
- Contracts, guidelines and marketing sections gain a `highlights` field (1–4 short bullets), rendered under the docs page title; `standards.mjs` requires it on contracts and guidelines (marketing sections are not gated). `summary` is unchanged, so the agent feeds (llms.txt, `*.md`, `*.agent.json`) read exactly as before. (#165)

### Changed
- Docs pages drop the small breadcrumb label above the H1 and show the passage under the title as a short bullet list (`highlights`) instead of one long paragraph. Applies to every component, pattern, guideline, marketing, foundations, feed, icon, settings and index page. (#165)

## 0.87.3 — 2026-10-06
### Fixed
- `<aha-background-task>`: the ✕ now sits on the leading icon's row (top-aligned, 2px optical offset for its 28px box) instead of drifting to the vertical centre of wrapped descriptions. (#163)

## 0.87.2 — 2026-10-06
### Fixed
- `<aha-background-task>` HTML example no longer auto-removes a finished card after 2s, and the JSDoc usage shows Cancel as a tertiary `<aha-button>` instead of a span. (#162)

## 0.87.1 — 2026-10-06
### Fixed
- `<aha-background-task>` contract, JSDoc and HTML example no longer describe the removed Cancel link, red error styling or 2s auto-dismiss. (#161)

## 0.87.0 — 2026-10-06
### Added
- `<aha-background-task>`: `rating-prompt` / `rating-source` attributes; the success state now always shows the DS `<aha-csat>` by default (a `footer` slot still overrides it). (#160)
### Changed
- Cancel is the DS tertiary `<aha-button size="sm">`, not a text link; the cancel-confirmation and connection-lost buttons are small and sit inside the card. (#160)
- Error state follows the DS feedback rules: `--aha-color-error` x-circle glyph, neutral title, no red border; docs add a Try again action. (#160)
### Fixed
- Cancelled / terminal cards no longer carry a dead gap under the heading; footer spacing on DS space tokens. (#160)

## 0.86.1 — 2026-10-06
### Fixed
- **Docs examples sit flush with the page, without a frame.** The bordered, rounded box and the side padding around each component's examples are gone, so group titles and previews align with the "Examples" heading. Card shadows are no longer clipped, the playground control bar is a rounded grey band of its own, and the "Show code" toolbar keeps its dashed divider. (#157)

## 0.86.0 — 2026-10-06
### Fixed
- **`<aha-popover flip>` no longer opens off-screen.** Builds on the 0.85.0 vertical flip. With `flip` it now measures on open and flips to the roomier side (top/bottom, left/right) when the requested side does not fit, clamps 8px inside the viewport edges, and re-measures on resize, scroll and panel resize while open. It is positioned with `position: fixed`, so an `overflow: hidden/auto` ancestor (side panel, scroll container) no longer clips it; the arrow follows the flip and the trigger. A `transform`/`filter`/`contain: paint` ancestor still clips (and is compensated for offset). The host reports a flipped side as `flipped` plus `data-flipped` (the side).
- **`<aha-csat>`'s feedback popover is always fully visible** — thumbs-down and the Feedback button both open above the thumbs when the CSAT sits at the bottom of the screen, via the popover fix above. The X close button is verified a rounded square (6px radius) at rest, hover, focus and press. (#159)

## 0.85.0 — 2026-10-06
### Changed
- **`<aha-csat>` now mimics the presenter's inline CSAT (`InlineCSATV2`).** Once rated, only the chosen thumb remains; clicking it again un-rates (both thumbs return, `value` is removed, `rate` fires with `rating: null`). The selected thumb uses the antd tertiary active look (fill #F0E4FF, icon #6A1EBB) and hover icons are purple-50. The feedback popover focuses its textarea on open, defaults to "How can we improve? Let us know!", and after Send does not re-open on thumbs-down until the rating changes again. Default tooltips are now "Useful" / "Not useful". (#155)
- **The feedback popover's X hover is a rounded square** (6px radius, like the info-box dismiss), no longer a circle.
- **The CSAT docs preview shows only the Feedback-button example.** The unrated / rated / thank-you row and the separate thumbs-down popover demo are gone; the State bar drives the one remaining example.
### Added
- **`<aha-popover>` gains an opt-in `flip` attribute, and `<aha-csat>` uses it.** When the preferred side has no room (viewport or nearest scrolling ancestor), the panel opens on the opposite side, arrow included, so the CSAT feedback text box (from the thumbs-down or the Feedback button) is never cut off at the bottom of the screen. Evaluated on every open; default behaviour is unchanged for other popovers.
- **The opt-in `feedback-button` now sits right beside the thumbs and stays visible after rating**, opening the popover without rating. `feedback-button-placeholder` falls back to `feedback-placeholder`.

## 0.84.0 — 2026-10-06
### Added
- **Donut, pie and tree map say "No responses yet" when there is no data.** One short text, centred in the plot, in the chart's own ink (legible on a dark deck). The donut centre count is hidden meanwhile, so only one text shows. It is not announced twice (the summary already says it) and goes away on the first response. Vietnamese copy included. Every other chart type is unchanged. The Chart docs gain a 0-response case for tree map. (#158)

## 0.82.1 — 2026-10-06
### Fixed
- **Docs preview group titles are readable and separated.** The `.lbl` headings above each group of examples were 11px grey uppercase and ran into one another. They are now sentence-case body-size semibold in secondary text colour, and every group after the first gets a top divider and spacing. `<aha-background-task>` preview titles are short ("In progress", "Cancel confirmation", "Finished", "Connection lost and error") instead of positional dot lists. (#156)

## 0.82.0 — 2026-10-05
### Changed
- **`<aha-progress-toast>` renamed `<aha-background-task>` and moved from Components to Patterns.** It is the pattern for any long-running process (import, export, upload, duplicate), with the presenter's Import as the reference implementation, not a general component, and it differs from Toast (a one-line confirmation). Element, entry (`@ahaslides-product/design/aha-background-task`), contract and docs page are now `background-task`; the page lives under Patterns · AhaSlides surfaces. The class is `AhaBackgroundTask` / `defineAhaBackgroundTask`; the API is unchanged. The `--aha-toast-*` CSS custom properties are unchanged. (#153)
### Deprecated
- `<aha-progress-toast>` (0.81.0) stays registered as an alias of the same element and its entry still resolves; migrate to `<aha-background-task>`. The old `progress-toast/` docs page is removed.

## 0.81.0 — 2026-10-05
### Added
- **`<aha-progress-toast>` (Feedback).** The presenter's Import notification as a shared primitive, matched 1:1 to `ImportProgressNotification.vue`: fixed bottom-right card (right 24, bottom 88), file icon, name, 5px bar with moving stripes, caption + Cancel link, and `progress` / `success` / `canceled` / `offline` / `error` states with a ✕ on success, canceled and error. `icon`, `action` and `footer` slots take the file-type icon, the Cancel link and the cancel confirmation, connection-lost buttons or the `<aha-csat>` completion rating. Values with no DS token are kept as built. Pure view: the consumer owns the task, copy and auto-dismiss. (#152)

## 0.80.1 — 2026-10-05
### Fixed
- **The agent plugin no longer ships Python bytecode.** `agent/hooks/__pycache__/*.pyc` committed in 0.80.0 is removed, and `__pycache__/` and `*.pyc` are now ignored; `npm test` fails if bytecode is tracked under `agent/` again. (#151)

## 0.80.0 — 2026-10-05
### Added
- **The DS ships its own Claude Code plugin.** This repo is now a plugin marketplace: `/plugin marketplace add AhaSlides-Product/ahaslides-design`, then enable `ahaslides-design@ahaslides-design`. The plugin (`agent/`) carries the `aha-design` skill and its hooks (prompt mandate, design guard incl. the Vue 2 new-file rule and storybook-kit block, end-of-turn judge, anti-slop floor), versioned with each release. Hooks read criteria from the installed package, else the plugin's own copy of `anti-slop/criteria.json` from the same release; no network. It replaces `aha-design` in `aha-claude-plugins` after a short overlap; enable one of the two. Setup is in the README, "Agent plugin". (#150)
- `standards.mjs` fails when `agent/.claude-plugin/plugin.json`'s version differs from `package.json` or the plugin's criteria copy differs from the store; `npm test` runs the hook suites. (#150)
### Fixed
- **`tokens.css` and element registrations survive tree-shaking.** `sideEffects` now covers every CSS file (`*.css`), `lib/all.js` and `lib/aha-loader.js`, so a webpack / vue-cli build no longer drops `import '@ahaslides-product/design/tokens.css'`. `standards.mjs` fails when an exported CSS file or a custom-element registration is missing from `sideEffects`. (#150)

## 0.79.1 — 2026-10-05
### Fixed
- **`@ahaslides-product/design/screen-lint` now resolves to `lintHtml`.** A duplicate `./screen-lint` key in `exports` (pointing at the CLI file) shadowed the new entry in 0.79.0; the CLI file stays importable as `./screen-lint.mjs`. A test now imports the documented path through the package name. (#149)
- **`ds-lint-allow` names exact rules.** Naming `raw-hex` no longer also silences `canvas-hardcoded-colour`; only the short group names (`hex`, `responsive`) cover more than one rule. (#149)

## 0.79.0 — 2026-10-05
### Added
- **`lintHtml(source, { surface, path? })`** — `screen-lint` as a pure importable function (`@ahaslides-product/design/screen-lint`): no fs, no process, no console, runs in Node and Cloudflare workerd, icon names bundled (`lib/icon-names.js`). Returns `{ findings: [{ rule, line, message, severity }] }`. The CLI is built on it and keeps its output and exit codes. (#148)
- **Unit tests** for `lintHtml` (`tests/screen-lint.test.mjs`, `npm run test`), run in CI and `npm run check`. (#148)
### Changed
- **`ds-lint-allow` is now per rule with a reason**: `ds-lint-allow: <rule-id>[,<rule-id>] (<reason>)` silences only the named rules on that line. A bare `ds-lint-allow` no longer suppresses anything and is reported as a `ds-lint-allow-bare` warning (never a hard fail), so existing screens can migrate. (#148)

## 0.78.0 — 2026-10-05
### Added
- **`<aha-stepper>`** — framework-free stepper (`stepper` page): numbered markers, a check on finished stages, the current stage marked with ink (outline + semibold, `aria-current="step"`), never the primary accent. `size="lg"` for a slide canvas, `navigable` for clickable stages, colours follow `currentColor` so it tracks the deck ink. (#147)
- **`<aha-autocomplete>`** — framework-free autocomplete (`autocomplete-field` page) on the `<aha-select>` chrome: ARIA 1.2 combobox with a list popup, filter-as-you-type with the match in bold, Arrow / Alt+Arrow / Enter / Escape keyboard model, free text allowed, `input` and `change` events. (#147)
- **Icons `system-sad-face` and `system-angry-face`** — on the 16px grid in the `system-smiley` style, for mood labels such as Sad and Mad. (#147)
- **Guide: "Using the design system in Vue 2"** (`guidelines/vue2`) — new UI in the presenter, audience and admin apps uses `<aha-*>`, never the `stpancras-storybook-app` kit; existing screens stay unless a task asks to migrate. Covers loading `all.js` + `tokens.css` once pinned to a tag, `Vue.config.ignoredElements`, `.prop` bindings and `CustomEvent` detail, with a worked example. (#147)
- **Judge criteria + eval cases**: canvas C23 and audience C35 (stage indicators and type-to-pick fields are `<aha-stepper>` / `<aha-autocomplete>`, current stage in ink), icons C7 (a glyph matches its word); the canvas and audience guidelines and guides now name both elements. (#147)

## 0.77.0 — 2026-10-05
### Added
- **`<aha-button size="xl">`** — 52px tall, 28px padding, 12px radius, 16px label (the web-component twin of React `<XLButtonScope>`), for presenter controls drawn inside a slide canvas and read from across the room. Size only through the attribute; never `::part(button)` height, padding or font-size. (#146)
- **Slide-canvas and audience rules that used to live only in the retired `aha-design-*` skills**, now in `guidelines/canvas.json`, `guidelines/audience.json`, the two guides and `llms.txt`: one accent per deck (`presentationColorPalette[0]` on `--aha-color-primary` at `:root`, same on canvas, audience and buttons; only label ink by contrast; semantic colours never as data colours); no slide-wide scrim on a framed photo deck; 1px neutral card hairline and 1.5px chip border; one dark ink `#1A1A1A`; motion tokens on persistent nodes. (#146)
- **Judge criteria + eval cases** for those rules: canvas C17–C22 and audience C31–C34 in `anti-slop/criteria.json`, with bad and good cases in both eval sets. (#146)
### Changed
- **Presenter controls on the Developer Platform render in-canvas.** Canvas C3/C4 and the guide now scope the host control bar to built plugins that declare manifest actions; build-less slide types render an in-canvas `<aha-button size="xl">` row. (#146)
- **Radius cap reconciled with the DS card.** Cards and panels are 12px (`--aha-radius-lg`), tiles, inputs and buttons 8px, nothing rectangular above 12px; the old "everything ≤ 8px" cap is gone from both guides. (#146)
- **Audience type scale no longer contradicts itself.** Primary copy, option and chip labels are 16px (`--aha-size-l`); 14px (`--aha-size-default`) is secondary metadata only; the guide and C19 now state that `--aha-size-sm` is 12px. (#146)

## 0.75.0 — 2026-10-05
### Added
- **Detail sections for expandable panels.** `DataTable.DetailSection` (and `DetailSection` from `createExpandableRows`) is one titled block of a detail panel; return one or several from `renderDetail` (e.g. a Questions sub-table above a Pages sub-table) and the panel stacks them 16 apart. The panel now owns sub-table styling too: every antd Table inside it is a white bordered card at one compact density (8 / 16 cells) whatever `size` it is given, so sub-tables need no margin, padding or `size` of their own. A new "report detail" case on the Data table page reproduces the eLearning Course report screen. (#141)
### Fixed
- **Expandable rows no longer misalign their own cells.** The 24px chevron / spacer sat on the text baseline, lifting the first-column text 2–3px above every other cell (header and body) and making decorated rows taller than plain ones (46px against 39px in a small table); the chevron now fits the 22px line, so every cell shares one baseline and one row height in detail, tree, DataTable and plain-Table modes. (#141)
- **No empty chevron column.** A table where no row can expand (e.g. a nested Questions table before anyone answers) no longer reserves a spacer column in its header and rows. (#141)
- **Expandable styles no longer leak into nested tables.** Row, tree-child and panel rules now target only the rows the hook owns, so a plain antd Table inside a panel keeps its own rows. (#141)
- **A wide sub-table can no longer stretch the parent table**, and an `ellipsis` first column still truncates after the chevron. DataTable stops forcing `scroll.x: 'max-content'` when a column uses `ellipsis` (and nothing is freezable or resizable), so ellipsis columns truncate instead of scrolling — callers no longer need `scroll={{ x: undefined }}`. (#141)
- **Sticky headers work in DataTable.** The rounded container clips with `overflow: clip` instead of `overflow: hidden`, which had made it a scroll container and broken `sticky`. (#141)

## 0.74.1 — 2026-10-05
### Changed
- `AGENTS.md` now points agents at the full `<aha-chart>` configuration docs (`docs/chart/README.md`, `contracts/chart.json`, Charts tab) (#145).

## 0.74.0 — 2026-10-01
### Changed
- **Charts is now its own top-level tab** next to Settings and Audience Library, built the same way (one page, shell sidebar replaced by the shared "On this page" anchor). It holds the chart examples, playground, "Choosing a chart" guide, API, install and spec, and moves out of the Components list and overview. The old `chart/index.html` URL redirects to `charts/index.html`; `chart.agent.json`, `chart.md`, `chart.llms.txt` and the llms.txt entry are unchanged. Docs search finds the page under Charts. (#142)
- **`<aha-chart>` now says which chart type to use.** `contracts/chart.json` `opinion.whenToUse` gains one row per type (bar, column, stacked, donut / pie, radial, treemap, quadrant, bell, radar, wordcloud, mindmap): the data shape it fits, the slide type it serves, its real limits (six-category fold into "Other (n)", column to bar fallback, 120 words, six bell statements) and what to use instead. The chart docs page gains a matching "Choosing a chart" table, and the generated feeds carry both. (#142)
- **Bell curve and Quadrant wording.** The bell use case now covers any distribution of answers on an ordered scale, not only Rating scale; the 2×2 matrix is called Quadrant across the docs page, the README and the contract, and the chart's accessible names read "Answer distribution" / "Phân bố câu trả lời" and "Biểu đồ góc phần tư". (#142)
- **Charts page: no Type row in the playground.** The Numbers and Highlight controls stay; each chart type is reached from its own section and the "On this page" nav. (#142)
- **Every chart type has a default snippet and its own Show code.** `contracts/chart.json` gains `typeDefaults` (11 minimal `<aha-chart>` snippets, one per type, in `parts/chart.default.<type>.html.txt`) that flow into `chart.agent.json` (`typeDefaults`), `chart.md` and the llms feeds; the contract note tells agents to start from the type's default and only add attributes. Each chart-type section on the Charts page now has a Show code widget with HTML, React and Vue 3 tabs (same tabbed widget as the Audience Library and Settings) plus the selected case, following the switcher; the React and Vue forms set data as a property and wire `wordcloud-hide` / `mindmap-change`, and `chart.agent.json` `typeDefaults` is now `{ type: { html, react, vue } }`; the page-level widget moved to Install and use. Opt-in-only behaviours are listed in `docs/chart/README.md`. The Charts page no longer repeats the "Install" heading. (#142)

## 0.73.0 — 2026-10-01
### Changed
- **CSAT matches the import-completion design (PRO38-77).** `<aha-csat>`: the prompt is 12px in #616161; the thumbs are 28×24 borderless buttons with 16px #4A4A4A icons (ghost fill and primary icon on hover) instead of bare 16px #8A8A8A icons, with Good / Not good tooltips; the feedback popover gains a small round X (closes only, keeps the rating), its Send button is secondary, reads "Send" and stays disabled until text is typed, the field clears after sending, and the "What could be better?" heading is gone unless `feedback-prompt` is set (**breaking** for anyone relying on the default heading). (#143)
### Added
- `<aha-csat feedback-button>` shows a Feedback chat icon beside the thumbs (tooltip Feedback) that opens the same popover with the `feedback-button-placeholder` (default "Share your thoughts") without rating. New `like-label`, `dislike-label` and `feedback-label` attributes localise the tooltips. (#143)
- The `feedback` event now carries the current rating (`'up'`, `'down'` or `null` when unrated) instead of always `'down'`, since the Feedback button can send without a thumbs-down. Esc and the X return focus to the control that opened the popover. (#143)

## 0.72.0 — 2026-10-01
### Added
- **Expandable rows for Table and DataTable (React).** New `@ahaslides-product/design/table-expandable` (`createExpandableRows({ React })` → `useExpandableRows`) gives a plain `tableTheme` Table and the shared DataTable one collapse / expand behaviour, replacing every hand-rolled antd `expandIcon` caret. Two shapes: a **detail panel** (`renderDetail(record)` — free content or a nested sub-table under the row) and **tree rows** (rows with `children` share the parent's columns). A leading 24px chevron button (`system-caret-right`, rotating 0 to 90 degrees on the motion tokens) with `aria-expanded` + `aria-controls`, Enter / Space and a visible focus ring; an aligned spacer on rows that cannot expand; whole-row click toggles too without double-toggling and without firing from links, buttons or inputs. Several rows can be open at once, an optional header toggle (`expandAllToggle`) expands / collapses all, and the expanded state is keyed by row key so it survives sort, filter and pagination (controlled or uncontrolled). The chevron sits inline in the first column in every mode, so detail panel and tree rows, DataTable and plain Table share one layout, indentation and motion. The open state is unmistakable without a fill on the parent: the open parent row keeps the plain surface with bold text and a primary chevron, while its panel or child rows take a gray-20 surface (the nested sub-table sitting in a white bordered card). Plus a loading slot (`loadingKeys` + `onExpand` for lazy fetches). DataTable takes it as the `expandableRows` prop; the Data table docs page shows detail panel, loading, tree and plain-Table cases. (#139)

## 0.71.0 — 2026-10-01
### Added
- **Public README for the chart library** (`docs/chart/README.md`, linked from the root README). A standalone guide for outside developers: copy-paste quick start from a pinned jsDelivr tag (no registry, no build step), ES module import, all 11 chart types with their data shapes, attributes, `options` and `chartOptionDefaults`, palettes, locale and `strings`, events, accessibility, empty state and browser support. (#140)

## 0.70.0 — 2026-10-01
### Added
- **`--aha-tooltip-max-width` (280px) — new layout token** (`layout.tooltipMaxWidth`). The tooltip bubble now wraps at 280px instead of 200px, closer to the Presenter app's 336px; the tooltip conformance check asserts the rendered cap. (#138)
- **Standards gate: new tokens need owner sign-off.** Any leaf token added to `tokens.canonical.json` fails the gate until its path is listed in `tokens.acknowledged.json`, so agent-proposed tokens get a visible one-line review. (#138)
- **Standards gate: raw spacing px.** A component whose source gains a `padding`/`margin`/`gap` literal above 1px fails the gate; existing cases are grandfathered per file in `standards.baseline.json` (ratchet down with `node standards.mjs --update-baseline`; justify one line with `ds-lint-allow: spacing`). (#138)
- **`version-drift.mjs` (`npm run drift`).** Lists the repos consuming `@ahaslides-product/design`, the version each pins and the latest published, with a `--line` mode for one report line. (#138)
### Changed
- Guideline pages no longer point at the retired `aha-design-*` plugin skills (the plugin now ships one `aha-design` skill); they reference the DS guide and anti-slop feed, and the gate rejects the old references. (#138)

## 0.69.1 — 2026-09-30
### Added
- **Anti-slop `charts` surface.** The judge now fails a result/data chart that is not `<aha-chart>` (C1: hand-rolled SVG/canvas or a third-party chart library; `@ant-design/plots` stays allowed for a chart type `<aha-chart>` does not ship) and a chart on the wrong palette (C2: `brand` on app screens, `deck` on the canvas), with a DS-authored eval set. `screen-lint.mjs` also hard-fails an import of Chart.js, Recharts, ECharts, D3, Highcharts, ApexCharts, Victory or Nivo (opt out per line with `ds-lint-allow: chart`). (#137)

## 0.69.0 — 2026-09-30
### Added
- **`<aha-chart>` — the AhaSlides chart library.** One framework-free element draws all 11 result types from the "AhaSlides Chart Slides" mockup: Bar (Poll, Ranking, images incl. image-only options, paging), Column (Poll, Pick Answer, images; turns into bars when labels can't fit), Stacked, Donut / Pie (leader lines or legend), Radial, Tree map, 2×2 matrix (quadrant), Bell curve, Radar (5 / 10 / 100 scales, compare subjects, 8 entrance effects), Word cloud (shapes, image masks, rotation, duplicate merging, click-to-hide with undo) and Mind map (collapse, +N paging, optional add / rename). `palette="brand"` (default) for Report and other app screens; `palette="deck"` + `colors` + `ink` on the presenting/audience canvas. Attributes: `number-format`, `sort`, `highlight-top`, `log-scale`, `legend`, `tooltip`, `max-items` ("Other (n)" past the cap), `page-size`, `correct` + `correct-style` (Pick Answer), `responses`; type-specific settings through the `options` property (defaults exported as `chartOptionDefaults`); `replay()`; `wordcloud-hide` and `mindmap-change` events. Empty results keep each track with a short series-coloured stub at its start (12px on a bar, a 16px full-width stub on a column, joined under its image card when there is one; bars, columns, stubs and image cards share --aha-radius-default) — no waiting text. Legends are compact rows centred against the plot; the tree map fits its box and drops to % only, then no chip, on small tiles. The Bell curve adds an optional grid, % axis and mean line; its % axis picks its step (10 / 20 / 25 / 50%) from the panel height so tick labels never crowd. The Chart docs page gives each chart type its own divided section with a case switcher (one variant shown at a time), plus a playground tab for all 11 types. Ships a text summary, a hidden data table and a polite live-region announcement on updates; built-in copy follows `locale` (en, vi) and takes the Presenter app's translations through `strings`. (#135)
- **`--aha-blur-md` (20px) — new effect token** for the frosted backdrop blur behind translucent chart surfaces (tracks, chips, legend hover, mind-map controls). (#135)
- **`--aha-viz-*` data-visualisation tokens** (series, tints, ink and neutral as aliases of semantic DS colour tokens: brand slots 1, 2, 4, 6, 5, 10 for the series, bg-accent / brand-12 / bg-positive / bg-warning-subtle / brand-11 / bg-informative for the tints, text-default, text-inverse, icon-muted; bar/column geometry incl. the empty-state stub length, the shortest non-zero bar and the column minimum height, ink mixes incl. axis and pressed) and **`--aha-motion-viz-*` / `--aha-ease-viz`**; inside the element every text size, weight, line-height, padding, margin, gap and radius uses the type, spacing and radius tokens, and secondary text, axes, grids, tracks and tooltips use the semantic text / border / bg tokens chart motion tokens, geometry values from the mockup, so a token owner can refine them without touching the element. `tokens.canonical.json` values may now be `{color.…}` aliases: `tokens.css` emits `var(--aha-…)`, and `tokens.js` resolves the hex and exports `tokenAliases`. (#135)
### Changed
- AGENTS.md / PRINCIPLES.md / canvas guide: result charts use `<aha-chart>`; `@ant-design/plots` stays for chart types it doesn't ship yet. The canvas guide flags the open Pick Answer decision (mockup green fill vs `correct-style="indicator"`). (#135)

## 0.68.5 — 2026-09-30
### Fixed
- **Tooltip bubble no longer collapses to one word per line.** A `help` (`?`) tooltip's bubble was sized against its 16px trigger, so a full-sentence hint (the eLearning SCORM "Tracking" tooltip) rendered about 70px wide. The bubble is now `max-content` wide up to the unchanged 200px cap, so short hints stay on one line and long ones fill the cap; all 12 placements and slotted triggers position as before. The Tooltip conformance gate now asserts a full-sentence help bubble is at least 150px wide. (#136)

## 0.68.4 — 2026-09-30
### Added
- **UX writing rule UXW-9 for tooltips.** One idea, one plain-text sentence of about 80 to 120 English characters (translations run 30 to 40% longer), no restating the label, no rich content, and never the only home for essential information. The Tooltip contract and the Settings `?` tooltip guidance point to it. (#136)

## 0.68.3 — 2026-09-29
### Fixed
- **Agents now discover the Settings pattern.** `llms.txt` gains a generated **Patterns** section above Components (one line per `guidelines/*.json`, with a when-to-read trigger) and lists `guidelines.llms.txt` in Feeds; the Settings entry says it applies to any options UI in any container and points at its `#ctrl-<slug>` control table. Settings-family component entries and `<slug>.agent.json` (`feeds.pattern`) link back to the Settings hub. The Settings guideline no longer refers to the removed `aha-design-settings` skills. (#134)

## 0.68.2 — 2026-09-29
### Fixed
- **Table row hover is one colour: gray-30 `#F1F1F1`.** `lib/table-theme.js` still set `rowHoverBg` to the brand-tint `#F9F5FF` while `contracts/table.json` and `<aha-data-table>` already used `#F1F1F1`; the theme now matches. The header filter-trigger hover is unchanged. (#133)

## 0.68.1 — 2026-09-28
### Fixed
- **Docs site shell is responsive at 360 / 768 / 1440.** The 268px sidebar forced horizontal page scroll on every component/guideline page below ~630px; it's now an off-canvas panel below 900px, opened via a new header toggle (closes on a nav click, the backdrop, or Escape). Two remaining generator-output overflow sources are fixed too: the playground's variant segmented control now wraps instead of forcing width, and the API prop table now scrolls in its own container (the documented "wide table scrolls" exception) instead of pushing the page wide. The header's top-nav tabs no longer need an internal scroll at 1440px (the site's own hidden-metadata breakpoint moved from 1279 to 1489). (#132)
### Changed
- **The house responsive contract's top check width moves from 1200px to 1440px.** `screen-lint.mjs --measure` now renders 360/768/1440 (was 360/768/1200); the AGENTS.md non-negotiable text updated to match. (#132)

## 0.68.0 — 2026-09-28
### Removed
- **Landing tab removed from the docs site.** It duplicated the rest of the system: its Button and Link blocks repeated Components (`<aha-button>`, including the `link` / `text-link` variants), and its Fonts, Spacing and Grid blocks repeated Foundations and the product Grid. Breaking for anyone reading the old feeds: `landing.llms.txt`, `landing.agent.json` and the per-block `landing/<slug>/<slug>.md` / `.agent.json` are gone. The old `landing/…` page URLs now forward to where each block lives. (#131)
### Changed
- **Hero and Section container move to Patterns → Marketing sections.** Same preview, paste-and-run HTML and token-load snippet; source is now `marketing/<slug>.json`, pages are `marketing/<slug>/index.html`, and the feeds are `marketing.llms.txt` / `marketing.agent.json`. (#131)
- **The Webflow-to-update audit is kept in the repo** at `docs/landing-webflow-scan.md` (was `landing/SCAN.md`; not a site page). It now records the three landing-only values not yet in the product system: the pink promotional button, the underlined prose link, and the Nunito Display/H1-only headline rule. (#131)

## 0.67.0 — 2026-09-28
### Added
- **UX writing rule UXW-8: no em dash or en dash in product copy.** Added to `guidelines/ux-writing.json` (rule + ref), the `ux-writing` composition guide (`parts/ux-writing.guide.md`), and the DS-owned anti-slop store as criterion `C8`, authored here in the DS (the plugin's ux-writing skill is retired in aha-design 2.0.0, so the DS is the only home for the rule). Fixed the one existing example in `guidelines/ux-writing.json` and `parts/ux-writing.guide.md` that used an em dash as punctuation, so the page's own copy follows its new rule (#128)
- **Eval set:** the ux-writing eval set gains a bad and a good case for C8, so the accuracy gate measures the new rule. (#128)

## 0.66.0 — 2026-09-28
### Added
- **An accuracy gate for the anti-slop store: all fifteen surfaces now ship a labelled eval set at `anti-slop/evals/<surface>/evals.json`.** The aha-design judge datasets (plugin v1.80.0) are ported for `audience`, `background`, `canvas`, `component-standard`, `feedback`, `icons`, `overlays`, `paywall`, `settings`, `shared-components`, `status-badges`, `table`, `typography` and `ux-writing` (canvas with its code fixtures), each case pinned to an explicit `expected` verdict keyed to the DS criterion ids. Cases that contradicted the live DS were remapped rather than copied, with the reason in each case's `source.remap`: typography no longer accepts Inter for a label role (the DS has no Inter), component-standard cases cite the live contracts and doc-site render instead of the plugin's frozen `contract.json` / `review.html`, the Button matrix is the live 10 variants × sm/md/lg, feedback banners are the DS `<aha-alert>` rather than the plugin's AhaAlert wrapper, shared-components cases name the 0.64.0 primitives (`<aha-field-error>`, `<aha-live-region>`, `<aha-progressbar>`, `<aha-viewport-switch>`, `<aha-error-page>`, `<aha-empty>`), and settings cases pinned to the judge's `CR` (reuse over rebuild), which the store does not carry, are re-keyed to C10 / C13 or listed under `notPorted`. `app-shell` has no plugin judge, so its set is DS-authored with code fixtures; `icons` C6, settings C5–C8 and the new shared-components primitives gain authored cases. Every store criterion now has at least one FAIL case. (#129)
- **`standards.mjs` gates the eval sets (no model call).** For every store surface: an eval set exists, every case is well-formed, every expected criterion id exists in `criteria.json`, both PASS and FAIL cases are present, every fixture resolves and no case cites a frozen plugin snapshot; plus a verdict-parser self-test. A new surface without an eval set now fails `npm run check`. (#129)
- **`npm run evals:anti-slop` — the live, model-in-the-loop scorer.** Hands the judge the store's own criteria for a surface, majority-votes over `--samples`, and prints per-case results, a per-criterion confusion table and overall accuracy (`--min-accuracy` to gate, `--dry-run` to print prompts). Documented in `anti-slop/README.md`. (#129)

## 0.65.0 — 2026-09-28
### Removed
- **Breaking: the `antd` anti-slop surface is gone.** The DS components already wrap AntD v6 with the house theme, so a separate "is this AntD styled right" judge duplicated them. The store now has 15 surfaces. `background` stays: it has its own guideline, and its criteria never depended on the antd judge. (#130)

## 0.64.0 — 2026-09-28
### Added
- **The a11y runtime primitives now ship in the DS — the `aha-design-shared-components` plugin registry resolves to real exports.** Five new components, each with a contract, doc page, HTML/React/Vue snippets and a render-gated conformance block:
  - **`<aha-field-error>`** (`./aha-field-error`) — the accessible field / validation error: a stable id for the input's `aria-describedby`, danger text, nothing rendered while empty (the a11y FieldError); `variant="respondent"` is the FieldErrorDisplay contract (`role="alert"`, assertive). (#127)
  - **`<aha-live-region>`** (`./aha-live-region`) — screen-reader announcements: assertive + atomic, stays mounted when empty, no `role="alert"`; `announce(text)` re-announces identical text; `politeness="polite"` and `visible` options. (#127)
  - **`<aha-progressbar>`** (`./aha-progressbar`) — the accessible bar over `<aha-progress>`: the host is `role="progressbar"` with your real `value`/`min`/`max`, a `label` and optional `value-text`; the visual bar is hidden from AT so it is announced once. (#127)
  - **`useIsMobile()`** (`./use-is-mobile`, React as an optional peer) + the framework-agnostic **`./viewport`** store (`MOBILE_MEDIA_QUERY` = `(max-width: 767.98px)`, `isMobileViewport`, `subscribeMobileViewport`) + **`<aha-viewport-switch>`** (`./aha-viewport-switch`) for HTML shape switches (`slot="mobile"` / `slot="desktop"`, `viewport-change` event). (#127)
  - **`<aha-error-page>`** (`./aha-error-page`) — the full-page error: `code` (404 · 403 · 500 · offline · generic) → DS Result with British-English copy and a "Try again" action for retryable codes, `role="alert"`, `error-page-view` telemetry and `action` events; `heading`/`body`/`action-label` take translations. (#127)
- **`<aha-input>` forwards its `aria-describedby` to the inner field** (as element references, re-resolved on focus), so a DS input can actually be described by an `<aha-field-error>` — an id reference cannot cross the shadow root on its own. (#127)
- **Shared-components pattern + anti-slop surface.** `guidelines/shared-components.json` is the registry (need → DS primitive → contract kept), and `anti-slop/criteria.json` gains `surfaces.shared-components` (C1–C4, seeded from the aha-design v1.80.0 judge), so the anti-slop feeds now carry this loop. The ux-writing pattern's `error-page` dependency is now available. (#127)

## 0.63.0 — 2026-09-28
### Added
- **Seven more anti-slop surfaces in the DS-owned store: `paywall`, `status-badges`, `settings`, `feedback`, `overlays`, `canvas` and `audience`.** Each was seeded from its aha-design judge (plugin v1.80.0) with `sync-skills.mjs import` — 85 binary criteria in all — so `anti-slop.md` / `anti-slop.agent.json` now carry sixteen surfaces and every guideline is wired (the "Not yet wired" list is gone). Feedback C4 now points at the DS `<aha-alert>` contract instead of the plugin's `references/alert.md`. (#123)
- **Each new surface declares its live DS `targets`.** The six pattern surfaces target their `guidelines/<name>.json` plus the contracts or tokens their criteria judge (e.g. `feedback` → toast, alert, CSAT; `overlays` → modal, drawer, popover); `paywall`, which has no guideline, targets `contracts/paywall.json`. Each wired pattern page, `.md` and `.agent.json` now links back to its anti-slop judge. (#123)
### Changed
- **The anti-slop gate also checks** that criterion ids are unique within a surface, a target is listed once, and a seeded surface records its own `seededFrom` + judge `skillRef`. Build-assertion refs (`SETTINGS-01`, `§2`, …) now warn once per guideline rather than once per rule. (#123)
### Fixed
- **`sync-skills.mjs import` seeds cleaner criterion text.** It reads only the paragraph under each criterion header (following a lead-in that ends in ":"), and cuts long text at a word boundary with "…" rather than mid-word. `ux-writing` C4 loses the stray example text an earlier import had cut mid-word. (#123)

## 0.62.0 — 2026-09-28
### Added
- **`DataTable` — a real, importable data-grid component (`@ahaslides-product/design/aha-data-table`).** Until now the DS shipped only `tableTheme`, so every app rebuilt the DataTable itself. `createDataTable({ React, antd })` binds the shared component to your own React + antd (zero runtime deps, works from a bundler or a CDN page) and brings the whole DS V3 table: white header that stays white when sorted, dividers only, radius 8, 16px cells, gray-30 hover, single-arrow sort (↓ → ↑ → none), checklist and min/max filter popovers with Reset / Apply, drag reorder (Alt+←/→ from the keyboard), right-click freeze (one column, pinned left), column resize, rows-per-page and an Edit columns checklist — icons from the DS library by name. Also exports `dataTableTheme` (the Vue path until the Vue twin lands) and `dataTableLabels` (i18n). New **Data table** docs page under Components · Data Display, linked from Table's *When to use*. `table-theme` and the Table page are unchanged. (#126)
### Fixed
- Composite doc pages' install block now shows the named imports (`import { … } from …`) instead of claiming the module registers a custom element. (#126)

## 0.61.1 — 2026-09-28
### Added
- **The package now ships the agent rules: `guidelines/`, `anti-slop/criteria.json` and `tokens.canonical.json`.** They were missing from `files`, so an agent that only installed `@ahaslides-product/design` never received the surface guidelines or the anti-slop judge criteria and could reach them only through the docs-site feeds. All three are now in the tarball and exported as `./guidelines/*`, `./anti-slop/criteria.json` and `./tokens.canonical.json` (import with `with { type: 'json' }`). (#120)

## 0.61.0 — 2026-09-28
### Added
- **Docs site: one global search in the header, on every page.** Searches the whole design system — components and patterns (by name, element tag, props and variant options), every icon, every `--aha-*` token (with its value and a colour swatch), guidelines, landing blocks, Audience Library sections, agent feeds and every docs section heading. Results are grouped by type and deep-link to the page or heading; icons open the gallery pre-filtered (`icons/index.html?q=…`), with a "See all N icons" row past the first 8. `/` or Ctrl/⌘ K focuses it; arrow keys + Enter to open, Esc to close (ARIA combobox + listbox). Collapses to an icon button that opens a full-width panel below 768px. The index (`search-index.json`) is crawled from the built site at generate time and loads on first open — no backend, no new dependency. (#125)
### Changed
- **Docs header reflows instead of widening the page:** the area tabs scroll horizontally when space runs out, the "React · Vue · Lit" label hides below 1280px, and the wordmark hides below 768px. Docs `h2`/`h3` headings now carry stable `id`s so any section can be linked to. (#125)

## 0.60.0 — 2026-09-28
### Added
- **Seven more anti-slop surfaces in the DS-owned store: `antd`, `component-standard`, `icons`, `typography`, `table`, `shared-components` and `background`.** Each was seeded from its aha-design judge (plugin v1.80.0) with `sync-skills.mjs import`, then reviewed so every binary criterion judges against the DS's **live** contracts and tokens instead of the plugin's frozen `contract.json` / `typography.json` snapshots. Where the live DS overrules the old snapshot, the criterion follows the DS — e.g. typography is Plus Jakarta Sans at weights 400/600 only, with no Inter label set. `anti-slop.md` / `anti-slop.agent.json` now carry all nine surfaces. (#121)
- **Surfaces declare `targets` — the live DS sources they are judged against.** Each target names a contract, `tokens.canonical.json`, the icon registry or a guideline, and the feeds publish it as its fetchable URL (`<slug>.agent.json`, `design.md`, `icons.agent.json`, …), so a consumer's judge never reads a stale copy. (#121)
- **`guidelines/background.json` — the Background pattern.** White by default; the sanctioned non-white exceptions (feedback tint, app-shell layout grey, interactive state fill, explicitly requested colour), each bound to an `--aha-bg-*` token; no gradients except the AI affordance's border; token-only colours. (#121)
### Changed
- **The anti-slop consistency gate covers the new surfaces.** A wired surface now needs a guideline **or** live targets; every target must be an existing DS source; no criterion may cite a frozen plugin snapshot; and judge ids may use the judge's own letter (typography's `J1..J7`). `seededFrom` provenance moved from the store root to each seeded surface, since surfaces are now seeded from different plugin versions. (#121)

## 0.59.7 — 2026-09-28
### Changed
- **Composite components no longer have a separate "Theme (shared)" code tab — the theme is wired inside the React and Vue code you copy.** Each snippet imports the real `<slug>Theme` from `@ahaslides-product/design/<slug>-theme` and passes it to `ConfigProvider` / `a-config-provider`, so one paste gives the themed component. The Table React/Vue snippets drop the fictional `@aha/ui-react` / `@aha/ui-vue` `DataTable` for the real antd v6 / ant-design-vue v4 `Table` + `tableTheme`, and `standards` now rejects those placeholder packages. (#124)

## 0.59.6 — 2026-09-28
### Changed
- **Table moves back to Components (Data Display).** It is a themed antd primitive, not an AhaSlides composition, so it no longer sits under Patterns · Data; the empty Data pattern group is gone and the contract's `group` is now `Data Display`. No component behaviour or API change. (#122)

## 0.59.5 — 2026-09-22
### Changed
- **Audience Library: the one-page nav is now the shared antd `Anchor` "On this page" component — the same one the Settings hub uses.** The audience gallery carried two hand-rolled navs (the shell left-sidebar of in-page `#` links **and** a header pill `chipnav`); both are replaced by the sticky antd `Anchor` island (via `noSidebar`), so every single-scroll DS area navigates through one component instead of a per-area re-implementation. Extracted the Settings hub's inline Anchor into shared `hubAnchor*` helpers (aside markup + React island + layout CSS) and pointed both pages at them. (#119)
### Fixed
- **The one-page `Anchor` actually mounts now — an esm.sh dep break had it silently falling back everywhere, including the live Settings page.** `esm.sh/antd@6` resolved its transitive `@ant-design/fast-color` as a separate module whose current build fails to export `FastColor`, which threw at eval time so the `Anchor` never hydrated and both hubs showed only the plain no-JS fallback. Switched the import to `?bundle-deps` (inlines the transitive deps); verified the real antd `Anchor` mounts and scroll-tracks on both pages. Also narrowed the group-header CSS to only true parent links (`:has(.ant-anchor-link)`), so a flat leaf list (Audience) renders as normal-case nav items rather than uppercased headers, and Settings' top-level overview links stop being uppercased. (#119)

## 0.59.4 — 2026-09-22
### Fixed
- **Audience Library: every demo glyph is a DS `<aha-icon>`, no more emoji or Unicode stand-ins.** The audience gallery mocks faked their iconography with raw characters and emoji — the InputNumber/DraggableOptions steppers were 9px `▲`/`▼` triangles (indistinguishable from a native `<input type=number>` spinner, the very thing the component says it replaces), the Select caret a `▾`, the drag grip `⋮⋮`, the AnswerOption verdicts `✓`/`✕`, and ImageUploader/SubmitButton/WaitingForHost/SubmittedCard used 🖼️/📷/🔒/⏳/✅. Each is now the design-system glyph called by name (`system-caret-up/down`, `system-drag`, `system-check`, `system-x`, `system-image-square`, `system-upload-simple`, `system-lock`, `system-hourglass-high`, `system-check-circle`) — the same `never-inline-an-SVG` rule the icon gallery enforces. The page now loads the shared `icons/registry.js` + `icons/aha-icon.js` runtime (PJAX-safe); verified all 54 icons render real SVGs (zero unknown-icon fallbacks) on both light and dark decks. AudienceIdentityStrip keeps its 🦊 — that glyph is the participant's real `audienceEmoji` avatar data, not chrome. (#118)

## 0.59.3 — 2026-09-22
### Fixed
- **The product face (Plus Jakarta Sans) now actually loads on the docs site.** The shell `@font-face` referenced `<base>fonts/PlusJakartaSans-{Regular,SemiBold}.woff2`, but those files were never added to the repo or copied into `dist/`, so every page 404'd the woff2 and silently fell back to `-apple-system` — including the shadow-DOM component previews, which is where it read as "wrong font". The two self-hosted weights (400/600) are now committed under `fonts/` and copied into `dist/fonts/` by the build (and shipped in the npm package), so `<base>fonts/…woff2` resolves and the whole site — previews included — renders in Plus Jakarta Sans. Verified the woff2 loads (200, `document.fonts` status `loaded`) and the previews compute the brand face. (#117)

## 0.59.2 — 2026-09-22
### Fixed
- **Settings page: every control shows its live preview again.** When the settings surface was consolidated onto one page, only `<aha-settings-list>` kept a live demo — the other 16 controls (setting group/row, sub-setting group, option row, question list, number-with-unit, image dropzone, card select, section header, mode field, counted input/textarea, add-item button, image-action button, info box, numbered item) were reduced to text-only blocks, so their previews disappeared from `settings/index.html`. Every control now renders its full inline treatment — live example + playground + framework code + API — identical to its per-component detail page, so an agent reading only the one page sees every component rendered. Each preview loads the real shipped `../lib/aha-*.js` element (module dedup keeps the shared imports single); verified all 17 previews upgrade non-blank in a headless render. (#116)
- **Settings page: the "On this page" nav reflects the whole page IA, not just the components.** The in-page antd `Anchor` (and its no-JS fallback) listed only the settings components, so the page-level sections above them were unreachable and the nav didn't mirror the page. The overview sections — *Choose the surface*, *Rules*, *Composed of* — now render inside the content column (so the sticky nav sits beside the whole page) and lead the Anchor as top-level items, followed by the *Composition* and *Controls* component groups. The nav is now a faithful top-to-bottom map of the page. (#116)

## 0.59.1 — 2026-09-22
### Fixed
- **Settings page: one nav, not two.** Dropped the shell left sidebar on `settings/index.html` — it duplicated the in-page "On this page" antd `Anchor` (same Composition/Controls items) and didn't match the reference IA. The Anchor is now the single navigation; the content reclaims the full width. (#115)

## 0.59.0 — 2026-09-22
### Added
- **Audience Library is now its own top-level area, on one scroll page.** A new **Audience Library** nav tab (alongside Landing) whose page — `audience/index.html` — is the audience component gallery, rendered inside the DS shell so it wears the standard top-nav + a scoped left sidebar (one anchor per component). Every component card shows its purpose, a USE WHEN / NOT FOR callout, side-by-side light/dark deck demos, and the DS collapsible HTML/React/Vue code panels. All colours/sizes/radii are DS `--aha-*` tokens; the reference UI is the marketplace audience-lab. Generated from `audience/library.json` (+ scoped `audience/audience.css`); absent-safe (no data file → no tab). Honest imports: audience components are marketplace Vue components at `@/iframe/audience`, not DS web components — no fabricated DS entries. (#114)

## 0.58.0 — 2026-09-21
### Changed
- **Settings is now genuinely one page under one URL — component nav is an in-page antd `Anchor`.** On `settings/index.html` every settings component is inline, grouped Composition then Controls exactly as the reference IA, and switching between them is an in-page scroll — it no longer loads another page or changes the URL. The per-section "full page →" away-links are gone, and the Settings sidebar now points at in-page anchors (`#ctrl-<slug>`) instead of per-component URLs. In-page navigation is built with the real Ant Design v6 `Anchor`, mounted as a small CDN-React island over the shared token theme (the DS composite pattern, as with Table), which tracks scroll and smooth-scrolls within the page; a no-JS/CDN-down fallback keeps the same in-page anchor list working. The underlying per-component contracts/pages are untouched — "one page" means the Settings page never routes away, not that any component was removed. (#113)

## 0.57.0 — 2026-09-21
### Added
- **Settings is now its own area, on one self-contained page.** A new top-level **Settings** nav area (alongside Components/Patterns) whose landing page — `settings/index.html` — gathers the entire settings surface INLINE on a single page: the composition pattern (surface choice, the full rule text, composed-of), the schema-driven `<aha-settings-list>` component with a live example, framework code and full API, and every settings control's summary, spec and API. Point an agent or a repo at that one URL and it has everything without following a link. Generated from `guidelines/settings.json` + the settings contracts (no hand-authored duplication). The settings controls move out of the Patterns group into this Settings area. (#111)

## 0.56.0 — 2026-09-18
### Added
- **Content max-width token.** The design system now defines a default max-width for centred app content: **`--aha-content-max-width: 1440px`** (source `tokens.layout.contentMaxWidth`). Cap the page/screen container to it and centre with auto side margins — `max-width: var(--aha-content-max-width); margin-inline: auto` — instead of hardcoding a content width. Surfaced on the Sizing foundations page and the `design.md` feed. (#108)
## 0.55.2 — 2026-09-18
### Changed
- **Gate hardening — three checks distilled from a settings-alignment retro.** (1) `standards.mjs` now fails a version that is **behind the latest release tag** — the "branched off a stale base" trap that let a PR cut ~18 versions behind master reuse an already-published version and would have reverted merged work. (2) `qa.mjs` conformance now compares colours **normalised to a canonical rgba tuple**, so `color-mix()` (which Chrome serialises as `color(srgb …)`) matches an `rgba()`/hex `expect` — removing a brittle string-compare that passed the local static gate but red-failed only in CI. (3) `qa.mjs` gains an **`expectMax`** upper-bound operator, and `option-row` now asserts a single-line row stays **≤56px** — the render-height guard that would have caught the OptionRow "2-lines-tall" regression the border-only conformance missed. (#107)

## 0.55.1 — 2026-09-18
### Fixed
- **OptionRow / CountedTextarea — single-line answer rows no longer render two lines tall.** The borderless counted `<textarea>` (the OptionRow answer field) auto-sized every row to ~82px: the native `<textarea>` defaults to `rows="2"`, so measuring `scrollHeight` at `height:auto` reported two lines even for one word, and the reserved 22px counter gutter compounded it. The textarea now carries `rows="1"` so auto-grow measures from a single line, and in the compact borderless (OptionRow) context the focus-only counter overlays the corner instead of reserving the full 22px gutter — a single-line answer row is now ~44px. Standalone CountedTextarea (descriptions, minRows 2) is unchanged. (#105)

## 0.55.0 — 2026-09-18
### Changed
- **Icon-name validation now gates every path an icon reaches the runtime — and reaches consumer CI.** Broken icon names kept shipping because the gate only checked `<aha-icon name="…">` tags: a name fed as DATA (a Menu row `{"icon":"system-chart-bar"}`, a playground option, a preview) was never validated. `standards.mjs` now also validates every `"icon":"…"` reference (in a component's source, snippets, preview and contract JSON), and `screen-lint.mjs` — the checker consumers run in their OWN CI — now hard-fails an unknown `<aha-icon name>` or menu `icon` on a consumer screen, so a bad name is caught at the consumer, not just inside the DS. (#106)
- **Icon names are enforced kebab-case at the source.** `build-icons.mjs` fails the build on any non-kebab SVG filename, so a future Figma import can't reintroduce an un-guessable name (a consumer types the kebab form, misses, ships a broken icon). Renamed `system-Medal` → `system-medal`, `system-PaperPlaneTilt` → `system-paper-plane-tilt`, `system-arrowCircleUp` → `system-arrow-circle-up`, `system-q&a` → `system-qa`. **Back-compat:** each old spelling still resolves as a deprecated alias, so a consumer that referenced the old name does not break — migrate to the kebab name. (#106)
- **The Menu showcase now replicates the real AhaSlides main navigation.** The headline Menu example is the actual app left-nav — Home · My Presentations · Template Library · Shared Presentations · My Plan · Integration Center · Team Management — each with a real DS glyph, so it is a faithful reference for implementers. The group/submenu/divider/danger/disabled feature demo is kept as a second example. No change to the `<aha-menu>` primitive. (#106)
### Fixed
- **`aha-menu` doc example referenced a non-existent icon** (`system-bar-chart` → `system-chart-bar`) — the DS was teaching a broken name; now gated so it can't recur. (#106)

## 0.54.0 — 2026-09-18
### Changed
- **Settings controls aligned to the settings-lab reference (the whole set).** Reconciled the settings component family against the product's canonical settings surface — the DS keeps its architecture (Shadow-DOM custom elements, `--aha-*` tokens, gates) and adopts settings-lab's function/visual, verified control-by-control with the settings Agent Fleet against the real rendered elements. **Input family** (`aha-counted-input`/`aha-counted-textarea`/`aha-select`/`aha-number-with-unit`): rest border `--aha-border-input` #D3D7E1, placeholder `--aha-text-placeholder` #999999, h40 (small 32 / large 48), single-line hover → full-primary #6A1EBB, solid 2px #D3B4FF focus ring; textarea keeps the lighter #D3B4FF hover at radius 6 / maxRows 5. `aha-number-with-unit`: the ▲/▼ stepper now sits **left of the unit** (a child-order render-gate assertion guards it), compact 4ch chip, unit stays the short `sec`. `aha-option-row`: success-green correct-answer row state (`--aha-border-success` + an 8% teal tint). `aha-checkbox` 16×16 / `--aha-border` #E3E3E3. `aha-segmented` label weight 400 / thumb radius 4 (the thumb no longer animates a layout property). `aha-card-select` card tokens + a `color-mix` selected fill (keeps the DS roving-arrow a11y). `aha-mode-field` outline-only active + hidden-mode controls disabled while hidden (a hidden mode can't leak into saved config). `aha-image-dropzone` 2px-dashed / 135px filled frame, `aha-image-action-button` thumbnail radius 4. `aha-dropdown` 40px items / neutral-grey hover. `aha-tooltip` `help` defaults to `bottom-start` + no arrow. `aha-info-box` success border → teal-50, warmer `--aha-bg-warning-subtle` warning fill, padding 12/16. New tokens: `--aha-border-input`, `--aha-text-placeholder`, `--aha-bg-warning-subtle` (in the token layer + JS export + CSS vars). (#104)

## 0.53.2 — 2026-09-17
### Fixed
- **Releases now publish automatically on merge — the registry can't drift behind master again.** `publish.yml` previously fired only on a hand-pushed `v*` tag, which nobody did, so GitHub Packages stalled at `v0.41.0` while `master` climbed to `0.53.x` (12 unpublished minor versions; `npm i` resolved a months-old build). It now runs on every push to `master`: it builds + runs the standards gate, and if `package.json` → `version` has no matching tag yet, publishes it, creates the `v<version>` tag, and verifies the version resolves in the registry (a silent publish failure turns the run red). Idempotent — a merge that didn't bump the version is a no-op; manual re-publish/backfill via `workflow_dispatch`. No more manual `git tag`; a correct version bump (already gated per PR) is the whole release. (#101)

## 0.53.1 — 2026-09-17

## 0.1077.0 — 2026-11-05
### Added
- **Search result** (`<aha-search-result>`, `@ahaslides-product/design/aha-search-result`): one row of a search results list, the title with the searched words marked on Vivid Pink at 5% in ink, a category tag and date, and a two-line plain-text blurb with URLs stripped (`stripUrls()` is exported). Ships with the class layer `lib/search-result.css` (`@ahaslides-product/design/search-result.css`), which maps Discourse full-page search (`.fps-result`, `.search-highlight`, `.blurb`) onto the same rules and shows its result count as the default black Badge count, plus a Discourse theme tab (#702)
- **Stat strip** (`lib/stat-strip.css`, `@ahaslides-product/design/stat-strip.css`): a row of up to 5 stat tiles that wraps as it narrows and never scrolls sideways, with classes for host markup. It maps the Discourse About page stats (`.about__stats`, registry glyphs) onto the plain stat tile and lets the older `.about-stats-table` scroll in its own box; the Stat tile page gains a Discourse theme tab (#702)

## 0.1076.0 — 2026-11-06
### Fixed
- Audience C5, C7 and C23 and canvas C7 and C12 no longer send a Developer Platform judge to `manifest.json`, which those pages do not have. They read the flag from `entry_setting` in the judge brief. (#710)

## 0.1074.0 — 2026-11-05

### Added
- Achievement badge: `<aha-achievement-badge>`, one badge a community member earned or can earn, as a card: a 32px registry glyph in ink, the title with its tier (Gold, Silver, Bronze) as a neutral `<aha-tag>`, a plain-text description and a meta row ("Granted 3 Oct 2026", "12 granted"). A tier is a label, never a gold, silver or bronze hue (#706)
- `lib/achievement-badge.css`, the same card as a class layer, whose Discourse half restyles Discourse's own `.badge-card`, `.badge-icon`, `.badge-type-*`, `.user-badge` and `.grant-count` markup and paints registry glyphs over its Font Awesome badge icons; the page's Discourse tab also paints the sidebar unread marker as the Badge dot (#706)

### Changed
- Badge: an unread or new marker beside a navigation label is `<aha-badge dot>` at the default status, never an icon-font circle (#706)

## 0.1061.0 — 2026-11-05

## 0.1073.0 — 2026-11-05

### Added
- Profile header: `<aha-profile-header>`, the top of a person's profile page (144px avatar, 96px under 600px wide; the name at the h3 size, SemiBold 600; the username in text-secondary; a sentence-case details list) with `actions`, `stats` and `nav` slots for `<aha-button>`, a row of `<aha-statistic>` and `<aha-tabs>`. `variant="card"` is the same header as a user card. It reuses `<aha-avatar>` (#703)
- `lib/discourse-profile.css` restyles Discourse's own profile page and user card on the same values (names and stat figures SemiBold, never Bold; section titles without uppercase); the Profile header page has a Discourse tab with the class map and the Admin text overrides that make the profile labels sentence case (#703)

## 0.1059.1 — 2026-11-05

## 0.1072.0 — 2026-11-05

### Added
- Composer: new `<aha-composer>`, the reply box of a forum or comment thread. Collapsed it is a real 40px `<aha-input>` (radius 8), never a div painted as a field; a click, Enter, Space or typing (not focus alone) opens an editor box (Input border, hover and focus ring) with a toolbar of tertiary icon-only `<aha-button>`s on registry glyphs, an uncapped `<aha-counted-textarea>`, an optional preview pane in post-body type (16/24 Regular ink, the host renders the Markdown) and primary Reply / tertiary Cancel. Composed, cancelable `submit` and `cancel` events, plus `open`, `input` and `upload`; Mod+B, Mod+I and Mod+Enter (#705)
- `lib/discourse-composer.css` (export `./discourse-composer.css`): restyles Discourse's own composer (`#reply-control`) on the same values and paints the registry glyphs over its toolbar icons; the Composer page's Discourse theme tab swaps a theme's collapsed pill for `<aha-input>` (#705)

### Fixed
- The countdown points-drain test measures against the time actually left when it reads the value, so a slow CI runner no longer fails it (#705)

## 0.1071.0 — 2026-11-05
### Changed
- Audience judge C3, C5, C9, C13, C14, C19 and C28 now scope a mode C self-paced view (`setting.audienceQuizSelfPaced: true`). Below 480px wide the phone values hold; from 480px type may scale to set caps (question 48px, option labels 40px, scene titles 56px, body 32px, controls and metadata 20px) (a self-painted question is 22px on a phone), the layout may leave one column, and from 960px a stretched phone column fails. The page draws its own single Time's up notice and verdict, because the host draws neither there. `audience.*` and modes A and B do not change. Eight new audience eval cases. (#709)

## 0.1064.0 — 2026-11-05
### Added
- `<aha-poll>` (`@ahaslides-product/design/aha-poll`): a poll or vote block built from `<aha-radio>` or `<aha-checkbox>` rows, a primary `<aha-button>` Vote and `<aha-progressbar>` results with a percent and a vote count, a 14px tertiary voter line, `results="always|on-vote|on-close"` and a closed state. Fires `vote`; the host sets `voted`, `counts` and `voters` (#707)
- `lib/discourse-poll.css` (`@ahaslides-product/design/discourse-poll.css`): a class layer that restyles the Discourse poll plugin's own markup to the Poll values, with a Discourse theme tab mapping each plugin class (#707)