/**
 * @ahaslides-product/design/aha-answer-option — one tappable answer row on the audience phone.
 *
 *   import '@ahaslides-product/design/aha-answer-option';   // registers <aha-answer-option>
 *   <aha-answer-option selected>Coffee</aha-answer-option>
 *   <aha-answer-option revealed correct count="12" total="30" count-mode="percent">Tea</aha-answer-option>
 *
 * Reach for <aha-answer-list> first: it repeats this row and owns the selection, the 8px gap and the
 * counts. Use the row directly only when the rows are not a plain list (split across columns, laid
 * out on a board).
 *
 * The row takes the RAW quiz inputs (quiz-status, answered, revealed, awaiting-reveal, selected,
 * correct) and resolves them with `answerOptionState()`, so a slide never interprets the host's quiz
 * lifecycle itself. Three looks: OPEN (tappable), LOCKED (answered or waiting for the reveal: your
 * pick stays at full strength, the others mute), REVEALED (an <aha-answer-mark> on every row: a white tick
 * on the answer-green disc or a white cross on the answer-red disc; the correct row takes the
 * --aha-answer-correct edge, your wrong pick takes the same 1px --aha-answer-wrong edge, the rest mute). Deck-tracking: the label is the deck ink, the row sits on the frosted surface, the
 * "you picked this" colour is the deck's first accent. Emits composed `pick` when tapped while open.
 *
 * `expandable` is the long-text variant: the label clamps to 4 lines, a "More" link sits inside the card when the
 * text is cut, the picture sits after the text, as on a default row, and shows a dark expand overlay on hover. More and the picture emit
 * composed `expand` ({ detail: { source: 'more' | 'image' } }) and never pick; open the slide's modal page in response.
 *
 * On a row that is not `expandable`, the picture's expand button emits a cancelable, composed `picture-expand`
 * ({ detail: { image, title } }). In a slide type call preventDefault() and open a modal page with openPluginModal, holding
 * <aha-audience-modal image fit-image> with the option text. Uncancelled, the
 * picture opens in a sheet inside the page: deprecated in a slide iframe, where the iframe edge cuts it off.
 *
 * Opt-in additions, each off by default so an existing row renders unchanged:
 * - `letter="A"` shows the option letter in a 24px chip in place of the radio or checkbox control; the
 *   chip carries the pick (filled in the deck accent mark) and is hidden from assistive technology.
 * - `no-control` hides the radio or checkbox control (and the `letter` chip inside it) for rows that are already big filled
 *   buttons, such as True or False. The control stays in the DOM, visually hidden, so it keeps carrying the role, tabindex and
 *   focus on the `other` row and on an empty `expandable` row; the pick still shows on the row's stroke and bold label.
 * - `roving` makes the sibling rows one Tab stop (the last focused row, else the first pick, else the
 *   first open row); Arrow keys move (Left and Right mirror in right-to-left), Home and End jump to the first and last open row, Space or Enter picks.
 * - `other` is the "Other (please specify)" row: the slotted text is its name and, once it is my pick, an
 *   inline text field replaces the label. Typing emits composed `other-input` ({ detail: { value } }).
 *   `other-value`, `other-placeholder`, `other-input-label` and `other-maxlength` set the field.
 * - `colour-index="N"` (1-based) draws a 6px strip on the row's leading edge in deck palette colour N, held at 3:1 against the
 *   row surface (`--aha-deck-palette-N-graphic`). The strip fades out at the reveal, so only the answer green and red show the result; `strip-at-reveal="keep"` keeps it on correct, wrong and unpicked rows.
 * - `result-position="end"` puts the reveal tick or cross after the text, on the trailing edge. Its slot is kept from the start and
 *   the control keeps its slot at the reveal, so the row height and the text position never move.
 * - `control-at-reveal="keep"` keeps the radio or checkbox control at the reveal, disabled and non-interactive, with a picked row still marked.
 *   With the mark at the start the order is control, mark, text; with `result-position="end"` the control keeps its slot and shows.
 * - `tile` is the picture tile <aha-answer-list columns="tiles"> sets: the picture spans the top at 4:3 (whole picture, on a light grey
 *   panel; an option with no picture, or one that fails to load, shows a faint placeholder landscape there, the same with or without a count), the control and the whole label sit under it, and the expand button is a
 *   32px corner chip, hidden until the row is hovered (hover devices), keyboard focused, or picked (touch devices); it stays in
 *   the tab order and the accessibility tree, and while hidden a tap on its corner picks the option. The host stretches to its grid row.
 *   At the reveal the picture darkens and the tick or cross sits in its middle with the count under it; the control stays, disabled, so the label never moves.
 *   Before the reveal a count sits in the middle of the picture in a dark pill. `result-position` and `control-at-reveal` have no effect, and a tile draws no `colour-index` strip. Ignored on `other` and `expandable` rows.
 * - `--aha-answer-option-surface(-hover|-disabled)` replace the row's frosted surface (default: the
 *   --aha-deck-surface ladder), for a host whose rows sit on a panel of that same surface.
 */
import './icons.js';
import './aha-answer-mark.js';
import { noPictureHtml } from './no-picture.js';
import { AudienceElement, DECK_STYLE } from './audience-deck.js';
import { PICTURE_EXPAND_STYLE, pictureExpandHtml, expandPicture } from './picture-expand.js';
import { EXPANDABLE_STYLE, SHADE_HTML, MORE_HTML, measureClamp, syncExpandPicture } from './expandable-option.js';

const QUIZ_STATUS_QUESTION = 4;

/**
 * One answer row's state, from the host quiz phase plus this participant's answer.
 * `quizStatus` undefined means a host with no quiz lifecycle: the question counts as open.
 * Returns { visible, interactive, dimmed, tone: idle|picked|correct|incorrect, verdict: none|correct|incorrect, mine }.
 */
export function answerOptionState({ quizStatus, answered = false, revealed = false, awaitingReveal = false, selected = false, correct = false } = {}) {
  const visible = quizStatus == null || quizStatus >= QUIZ_STATUS_QUESTION;
  if (!visible) return { visible: false, interactive: false, dimmed: false, tone: 'idle', verdict: 'none', mine: false };
  if (revealed) {
    return {
      visible: true, interactive: false, dimmed: !selected && !correct,
      tone: correct ? 'correct' : (selected ? 'incorrect' : 'idle'),
      verdict: correct ? 'correct' : 'incorrect',
      mine: selected,
    };
  }
  if (answered || awaitingReveal) {
    return { visible: true, interactive: false, dimmed: !selected, tone: selected ? 'picked' : 'idle', verdict: 'none', mine: selected };
  }
  const roundClosed = quizStatus != null && quizStatus > QUIZ_STATUS_QUESTION;
  return { visible: true, interactive: !roundClosed, dimmed: false, tone: selected ? 'picked' : 'idle', verdict: 'none', mine: selected };
}

/** The count chip's text. A share is clamped at 100%: count and total arrive in separate ticks. */
export function answerCountLabel(count, total, mode) {
  if (mode !== 'percent') return String(count);
  if (!(total > 0)) return '0%';
  return `${Math.min(100, Math.round((count / total) * 100))}%`;
}

const TILE_STYLE = `
  :host([tile]){ display:flex }
  :host([tile][hidden]){ display:none }
  .row[data-tile]{ flex:1 1 auto; align-items:flex-start; padding:1px 1px var(--aha-space-8, 8px); --_bleed:calc(var(--aha-space-8, 8px) - 1px) }
  .row[data-tile] .content{ padding-inline:var(--_bleed); flex-wrap:wrap; align-items:flex-start; gap:var(--aha-space-8, 8px) }
  .row[data-tile] .picture{ order:-1; display:flex; position:relative; flex:0 0 calc(100% + 2 * var(--_bleed)); width:calc(100% + 2 * var(--_bleed)); margin-inline:calc(-1 * var(--_bleed)); height:auto; min-height:0; max-height:none;
    aspect-ratio:4 / 3; border-radius:calc(var(--aha-radius-default, 8px) - 1px) calc(var(--aha-radius-default, 8px) - 1px) 0 0; background:var(--aha-gray-25, #F3F3F3) }
  .row[data-tile] .picture img{ width:100%; height:100%; max-height:none; object-fit:contain }
  .row[data-tile]:not([data-image]) .picture img{ display:none }
  .row[data-tile]:not([data-image]) .no-picture{ display:block; position:absolute; inset:0; width:100%; height:100%; fill:var(--aha-gray-40, #E3E3E3) }
  .row[data-tile] .control{ margin-block-start:var(--aha-space-2, 2px) }
  .row[data-tile][data-letter] .control{ margin-block-start:0 }
  .row[data-tile]:not([data-image-only]) .label{ display:block; flex:1 1 0; -webkit-line-clamp:none; overflow:visible }
  .row[data-tile] .picture::after{ content:''; position:absolute; inset:0; background:rgba(0, 0, 0, .6); opacity:0; pointer-events:none;
    transition:opacity var(--aha-motion-mid, .2s) var(--aha-ease-in-out, cubic-bezier(0.645,0.045,0.355,1)) }
  .row[data-tile]:not([data-verdict="none"]) .picture::after{ opacity:1 }
  .row[data-tile][data-dimmed]:not([data-verdict="none"]) .content > .picture{ opacity:1 }
  /* A percentage margin resolves against the width, so 37.5% is the middle of the 4:3 picture. */
  .row[data-tile] .verdict, .row[data-tile] .count{ position:absolute; inset-block-start:0; inset-inline:0; width:fit-content; margin-inline:auto; pointer-events:none }
  .row[data-tile] .verdict{ margin-block-start:calc(37.5% - var(--aha-space-12, 12px)) }
  .row[data-tile][data-count-slot] .verdict{ margin-block-start:calc(37.5% - var(--aha-space-24, 24px)) }
  .row[data-tile] .count{ min-width:0; box-sizing:border-box; height:var(--aha-space-24, 24px); margin-block-start:calc(37.5% - var(--aha-space-12, 12px)); padding:0 var(--aha-space-8, 8px);
    border-radius:var(--aha-radius-xs, 4px); background:rgba(0, 0, 0, .6); color:var(--aha-white, #FFFFFF); line-height:20px }
  .row[data-tile]:not([data-verdict="none"]) .count{ height:20px; margin-block-start:calc(37.5% + var(--aha-space-4, 4px)); padding:0; background:none }
  .row[data-tile]:not([data-verdict="none"]):not([data-no-control]) .control{ display:inline-flex; pointer-events:none }
  .row[data-tile][data-mine]:not([data-verdict="none"]) .control{ border-color:var(--aha-deck-control-ring, var(--_mark)) }
  .row[data-tile][data-image] .picture .expand, .row[data-tile][data-image] .picture:hover .expand{ inset:auto; inset-block-start:var(--aha-space-4, 4px); inset-inline-end:var(--aha-space-4, 4px); z-index:1;
    width:var(--aha-space-32, 32px); height:var(--aha-space-32, 32px); border-radius:var(--aha-radius-sm, 6px); opacity:0; pointer-events:none;
    transition:opacity var(--aha-motion-mid, .2s) var(--aha-ease-in-out, cubic-bezier(0.645,0.045,0.355,1)) }
  .row[data-tile][data-image]:focus-visible .picture .expand, .row[data-tile][data-image]:has(:focus-visible) .picture .expand{ opacity:1; pointer-events:auto }
  @media (hover: hover){
    .row[data-tile][data-image]:hover .picture .expand{ opacity:1; pointer-events:auto }
  }
  @media not all and (hover: hover){
    .row[data-tile][data-image][data-mine] .picture .expand, .row[data-tile][data-image][aria-disabled="true"] .picture .expand,
    .row[data-tile][data-image]:not([data-verdict="none"]) .picture .expand{ opacity:1; pointer-events:auto }
  }
`;

const STYLE = DECK_STYLE + `
  :host{ display:block; min-width:0; --_answer-correct:var(--aha-answer-correct); --_answer-wrong:var(--aha-answer-wrong) }
  .row{ position:relative; box-sizing:border-box; display:flex; align-items:center; gap:var(--aha-space-12, 12px);
    width:100%; min-height:var(--aha-space-48, 48px); padding:var(--aha-space-8, 8px) var(--aha-space-16, 16px);
    border-radius:var(--aha-radius-default, 8px); color:var(--_ink); text-align:start; cursor:default }
  .row[aria-disabled="false"]{ cursor:pointer }
  .row:focus-visible, .row:has(.label:focus-visible){ outline:2px solid var(--_ink); outline-offset:2px }
  .label:focus-visible, .control:focus-visible{ outline:none }
  .row:has(.control:focus-visible){ outline:2px solid var(--_ink); outline-offset:2px }
  .row[data-tone="idle"], .row[data-tone="picked"]{ --_tone:var(--_ink) }
  .row[data-tone="correct"]{ --_tone:var(--aha-answer-correct) }
  .row[data-tone="incorrect"]{ --_tone:var(--aha-answer-wrong) }

  .surface{ position:absolute; inset:0; pointer-events:none; border:1px solid var(--_stroke); border-radius:inherit;
    -webkit-backdrop-filter:var(--_frost); backdrop-filter:var(--_frost);
    transition:background var(--aha-motion-mid, .2s) var(--aha-ease-in-out, cubic-bezier(0.645,0.045,0.355,1)), border-color var(--aha-motion-mid, .2s) var(--aha-ease-in-out, cubic-bezier(0.645,0.045,0.355,1)), box-shadow var(--aha-motion-mid, .2s) var(--aha-ease-in-out, cubic-bezier(0.645,0.045,0.355,1)) }
  .row:not([data-tone="idle"]) .surface{ border-color:var(--_tone) }
  .surface{ background:var(--aha-answer-option-surface, var(--_surface)) }
  .row[aria-disabled="true"] .surface{ background:var(--aha-answer-option-surface-disabled, var(--_surface-disabled)) }
  .tint{ position:absolute; inset:0; pointer-events:none; border-radius:inherit; background:var(--_tone); opacity:0;
    transition:opacity var(--aha-motion-mid, .2s) var(--aha-ease-in-out, cubic-bezier(0.645,0.045,0.355,1)) }
  .row[data-mine]:not([data-tone="picked"]) .tint{ opacity:.1 }
  .strip{ display:none; position:absolute; inset-block:0; inset-inline-start:0; width:var(--aha-space-6, 6px); background:var(--_strip);
    transition:opacity var(--aha-motion-mid, .2s) var(--aha-ease-in-out, cubic-bezier(0.645,0.045,0.355,1)) }
  .row[data-strip]{ padding-inline-start:calc(var(--aha-space-6, 6px) + var(--aha-space-16, 16px)) }
  .row[data-strip] .surface{ overflow:hidden }
  .row[data-strip] .strip{ display:block }
  .row[data-strip]:not([data-verdict="none"]):not([data-strip-keep]) .strip{ opacity:0 }

  .content{ position:relative; display:flex; align-items:center; gap:inherit; flex:1 1 auto; min-width:0;
    transition:opacity var(--aha-motion-mid, .2s) var(--aha-ease-in-out, cubic-bezier(0.645,0.045,0.355,1)) }
  .row[data-dimmed] .surface{ opacity:.55 }
  .row[data-dimmed] .content > :is(.picture, .control){ opacity:.55 }

  .control{ flex:0 0 auto; box-sizing:border-box; display:inline-flex; align-items:center; justify-content:center;
    width:20px; height:20px; border:1px solid var(--_stroke-hover); border-radius:var(--aha-radius-pill, 999px); color:var(--aha-white, #FFFFFF);
    transition:background var(--aha-motion-mid, .2s) var(--aha-ease-in-out, cubic-bezier(0.645,0.045,0.355,1)), border-color var(--aha-motion-mid, .2s) var(--aha-ease-in-out, cubic-bezier(0.645,0.045,0.355,1)) }
  .row[data-mode="multiple"] .control{ border-radius:var(--aha-radius-sm, 6px) }
  .row[data-letter] .control{ border-color:var(--_stroke-chip) }
  .row[data-mine] .control{ border-color:var(--_mark) }
  .row[data-mine][data-mode="multiple"] .control{ background:var(--_mark) }
  .dot{ width:var(--aha-space-12, 12px); height:var(--aha-space-12, 12px); border-radius:var(--aha-radius-pill, 999px); background:var(--_mark); transform:scale(0);
    transition:transform var(--aha-motion-mid, .2s) var(--aha-ease-out, cubic-bezier(0.215,0.61,0.355,1)) }
  .row[data-mine] .dot{ transform:scale(1) }
  .tick{ display:none }
  .row[data-mode="multiple"] .dot{ display:none }
  .row[data-mode="multiple"] .tick{ display:inline-flex; opacity:0; transition:opacity var(--aha-motion-fast, .1s) var(--aha-ease-out, cubic-bezier(0.215,0.61,0.355,1)) }
  .row[data-mode="multiple"][data-mine] .tick{ opacity:1 }
  .letter{ display:none }
  .row[data-letter] .control{ width:var(--aha-space-24, 24px); height:var(--aha-space-24, 24px); border-radius:var(--aha-radius-sm, 6px);
    color:var(--_ink); font-size:14px; line-height:20px; font-weight:var(--aha-weight-semibold, 600); font-variant-numeric:tabular-nums }
  .row[data-letter] .dot, .row[data-letter] .tick{ display:none }
  .row[data-letter] .letter{ display:inline }
  .row[data-letter][data-mine] .control{ background:var(--_mark); color:var(--aha-white, #FFFFFF) }
  @media (hover: hover){
    .row[aria-disabled="false"]:hover .surface{ background:var(--aha-answer-option-surface-hover, var(--_surface-hover)) }
    .row[aria-disabled="false"]:hover .control{ border-color:var(--_ink-secondary) }
    .row[data-letter][aria-disabled="false"]:hover .control{ border-color:var(--_stroke-hover) }
    .row[data-mine][aria-disabled="false"]:hover .control{ border-color:var(--_mark-hover) }
    .row[data-mine][data-mode="multiple"][aria-disabled="false"]:hover .control{ background:var(--_mark-hover) }
    .row[data-letter][data-mine][aria-disabled="false"]:hover .control{ background:var(--_mark-hover) }
    .row[data-tone="idle"][aria-disabled="false"]:not([data-mine]):hover .surface{ border-color:color-mix(in srgb, var(--_ink) 40%, transparent) }
    .row[data-tone="idle"][aria-disabled="false"]:not([data-mine]):hover .control{ border-color:var(--_ink) }
  }
  .row:not([data-verdict="none"]) .control{ display:none }
  .row[data-expandable][data-image-only]:not([data-verdict="none"]) .control{ display:inline-flex; position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); border:0 }
  .row[data-no-control] .control{ position:absolute; width:1px; height:1px; padding:0; overflow:hidden; clip-path:inset(50%); border:0 }

  .verdict{ display:none; --aha-answer-correct:var(--aha-deck-answer-correct, var(--_answer-correct)); --aha-answer-wrong:var(--aha-deck-answer-wrong, var(--_answer-wrong)) }
  .row:not([data-verdict="none"]) .verdict{ display:inline-flex }
  .row[data-result-end] .verdict{ order:9; display:inline-flex; visibility:hidden }
  .row[data-result-end]:not([data-verdict="none"]) .verdict{ visibility:visible }
  .row[data-result-end]:not([data-verdict="none"]):not([data-no-control]) .control{ display:inline-flex; visibility:hidden }
  .row[data-control-keep]:not([data-verdict="none"]):not([data-no-control]):not([data-image-only]) .control{ display:inline-flex; visibility:visible; pointer-events:none; opacity:.7 }
  .row[data-control-keep]:not([data-result-end]):not([data-no-control]):not([data-image-only]) .verdict{ display:inline-flex; visibility:hidden }
  .row[data-control-keep]:not([data-result-end]):not([data-verdict="none"]):not([data-no-control]):not([data-image-only]) .verdict{ visibility:visible }
  .row[data-control-keep][data-dimmed]:not([data-verdict="none"]) .content > .control{ opacity:.55 }
  .row[data-control-keep][data-mine]:not([data-verdict="none"]):not([data-no-control]):not([data-image-only]) .control{ opacity:1; border-color:var(--aha-deck-control-ring, var(--_mark)) }

  .picture{ flex:0 0 auto; display:none; align-items:center; justify-content:center; overflow:hidden; width:44px; height:44px;
    border-radius:var(--aha-radius-default, 8px) }
  .row[data-image] .picture{ display:inline-flex }
  .row[data-image]{ padding-inline-end:var(--aha-space-8, 8px) }
  .row[data-image-only] .picture{ flex:1 1 auto; width:100%; height:auto; min-height:var(--aha-space-48, 48px); max-height:200px; background:var(--aha-gray-25, #F3F3F3) }
  .picture img{ width:100%; height:100%; object-fit:cover }
  .no-picture{ display:none }
  .row[data-image-only] .picture img{ height:auto; max-height:200px; object-fit:contain }
  .label{ flex:1 1 auto; min-width:0; font-size:16px; line-height:24px; font-weight:var(--aha-weight-regular, 400); overflow-wrap:anywhere }
  .row[data-mine] .label{ font-weight:var(--aha-weight-semibold, 600) }
  .row[data-image]:not([data-expandable]) .label{ display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden }
  .row[data-image-only] .label{ display:none }
  .count{ flex:0 0 auto; display:inline-flex; align-items:center; gap:var(--aha-space-4, 4px); font-size:14px; font-weight:600; color:var(--_ink-secondary); font-variant-numeric:tabular-nums }
  .row[data-count-mode="off"] .count{ display:none }
  .row[data-result-end] .count, .row[data-count-slot] .count{ min-width:6ch; justify-content:flex-end }
  .row[data-result-end][data-verdict="none"] .count{ visibility:hidden }
  .row[data-count-slot][data-count-empty][data-verdict="none"] .count{ visibility:hidden }
  .person{ display:none }
  .row[data-count-mode="people"] .person{ display:inline-flex }
  .body{ display:contents }
  .row[data-expandable] .count{ order:2 }
  .row[data-expandable][data-image-only] .body{ display:none }
  .other-input{ display:none; flex:1 1 auto; min-width:0; box-sizing:border-box; height:var(--aha-space-24, 24px); margin:0; padding:0; border:0;
    background:transparent; color:inherit; font:inherit; font-size:16px; line-height:24px; font-weight:var(--aha-weight-semibold, 600); outline:none }
  .other-input::placeholder{ color:var(--_ink-secondary); opacity:1 }
  .row[data-other][data-mine] .other-input{ display:block }
  .row[data-other][data-mine] .label{ display:none }
  .row:has(.other-input:focus-visible){ outline:2px solid var(--_ink); outline-offset:2px }
  ${EXPANDABLE_STYLE}
  ${PICTURE_EXPAND_STYLE}
  ${TILE_STYLE}
  @media (prefers-reduced-motion: reduce){ *{ transition:none !important } }
`;

const TEMPLATE = `<style>${STYLE}</style>
  <div class="row" part="row" data-tone="idle" data-verdict="none" data-count-mode="off">
    <span class="surface"><span class="strip" part="strip"></span></span><span class="tint"></span>
    <span class="content">
      <span class="control" aria-hidden="true"><span class="letter" part="letter"></span><span class="dot"></span><aha-icon class="tick" name="system-check" size="16" decorative></aha-icon></span>
      <aha-answer-mark class="verdict" part="verdict" size="20"></aha-answer-mark>
      <span class="body"><span class="label" dir="auto"><slot></slot></span><input class="other-input" part="other-input" type="text" dir="auto" autocomplete="off">${MORE_HTML}</span>
      <span class="picture"><img alt="">${noPictureHtml}${SHADE_HTML}${pictureExpandHtml()}</span>
      <span class="count" part="count"><span class="count-text">0</span><aha-icon class="person" name="system-user" size="12" decorative></aha-icon></span>
    </span>
  </div>`;

const OBSERVED = ['selected', 'correct', 'answered', 'revealed', 'awaiting-reveal', 'quiz-status', 'selection-mode', 'image',
  'count', 'total', 'count-mode', 'correct-label', 'incorrect-label', 'position', 'position-label', 'expandable', 'more-label', 'expand-label', 'expand-picture-label',
  'letter', 'no-control', 'roving', 'other', 'other-value', 'other-placeholder', 'other-input-label', 'other-maxlength',
  'colour-index', 'result-position', 'strip-at-reveal', 'control-at-reveal', 'tile', 'aria-label'];

const KEY_STEP = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };

function syncRovingTabStops(parent) {
  if (!parent) return;
  const rows = [...parent.children].filter((el) => el instanceof AhaAnswerOption && el.hasAttribute('roving'));
  const open = rows.filter((row) => row.state.interactive);
  const stop = open.find((row) => row._rovingCurrent) || open.find((row) => row.state.mine) || open[0];
  for (const row of rows) row._choice().tabIndex = row === stop ? 0 : -1;
}

export class AhaAnswerOption extends AudienceElement {
  static get observedAttributes() { return [...AudienceElement.deckAttributes, ...OBSERVED]; }
  constructor() {
    super();
    this.shadowRoot.append(document.createRange().createContextualFragment(TEMPLATE));
    this._row = this.shadowRoot.querySelector('.row');
    this._row.addEventListener('click', () => this._pick());
    this._row.addEventListener('keydown', (event) => this._onKey(event));
    this._label = this.shadowRoot.querySelector('.label');
    this._control = this.shadowRoot.querySelector('.control');
    this.shadowRoot.querySelector('slot').addEventListener('slotchange', () => this._sync());
    this._more = this.shadowRoot.querySelector('.more');
    this._picture = this.shadowRoot.querySelector('.picture');
    const img = this._picture.querySelector('img');
    img.addEventListener('error', () => { this._failedImage = img.getAttribute('src'); this._sync(); });
    img.addEventListener('load', () => { this._failedImage = null; this._sync(); });
    this._expandButton = this.shadowRoot.querySelector('.expand');
    this._expandButton.addEventListener('click', (event) => {
      event.stopPropagation();
      expandPicture(this, { image: this.getAttribute('image'), title: this.textContent.trim() });
    });
    this._more.addEventListener('click', (event) => this._expand(event, 'more'));
    this._picture.addEventListener('click', (event) => { if (this.hasAttribute('expandable')) this._expand(event, 'image'); });
    this._picture.addEventListener('keydown', (event) => {
      if (event.target.closest('.expand')) return;
      if (event.key === 'Enter' || event.key === ' ') this._expand(event, 'image');
    });
    this._resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => this._measureClamp());
    this._otherInput = this.shadowRoot.querySelector('.other-input');
    this._otherInput.addEventListener('click', (event) => event.stopPropagation());
    this._otherInput.addEventListener('input', () => {
      this.dispatchEvent(new CustomEvent('other-input', { bubbles: true, composed: true, detail: { value: this._otherInput.value } }));
    });
    this._otherInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') { event.preventDefault(); this._choice().focus(); }
    });
    this._focusOtherWhenMine = false;
    this._rovingCurrent = false;
    this.shadowRoot.addEventListener('focusin', () => this._onFocusIn());
    this.addEventListener('focusout', (event) => { if (!this.contains(event.relatedTarget) && event.relatedTarget !== this) this._focusOtherWhenMine = false; });
  }
  connectedCallback() {
    super.connectedCallback();
    this._sync();
    if (this._resizeObserver) this._resizeObserver.observe(this._row);
  }
  disconnectedCallback() { if (this._resizeObserver) this._resizeObserver.disconnect(); }
  attributeChangedCallback(name, previous, next) {
    super.attributeChangedCallback(name, previous, next);
    if (name === 'other-value') this._otherInput.value = next ?? '';
    // Text changed inside a child element fires no slotchange, so the next attribute set has to pick it up.
    if (previous === next && this.textContent === this._syncedText) { this._measureClamp(); return; }
    this._sync();
  }

  /** The resolved state, the same object `answerOptionState()` returns for this row's attributes. */
  get state() {
    const status = this.getAttribute('quiz-status');
    return answerOptionState({
      quizStatus: status == null || status === '' ? undefined : Number(status),
      answered: this.hasAttribute('answered'),
      revealed: this.hasAttribute('revealed'),
      awaitingReveal: this.hasAttribute('awaiting-reveal'),
      selected: this.hasAttribute('selected'),
      correct: this.hasAttribute('correct'),
    });
  }
  focus(options) { this._choice().focus(options); }

  /** The key that picks this row, announced with it; <aha-answer-list option-labels> sets it and handles the press. */
  get keyShortcut() { return this._keyShortcut || ''; }
  set keyShortcut(key) { if (this.keyShortcut === (key || '')) return; this._keyShortcut = key || ''; this._sync(); }

  /** Text typed in the `other` row's field. */
  get otherValue() { return this._otherInput.value; }
  set otherValue(text) { this._otherInput.value = text ?? ''; }

  /** Radio and checkbox children are presentational, so the expandable and other rows put the role on the label or the control and keep More, the picture and the text field outside it. */
  _choice() {
    if (this.hasAttribute('other')) return this._control;
    if (!this.hasAttribute('expandable')) return this._row;
    return this.textContent.trim().length > 0 ? this._label : this._control;
  }

  _pick({ focusOther = true } = {}) {
    if (!this.state.interactive) return;
    if (focusOther && this.hasAttribute('other') && !this.state.mine) this._focusOtherWhenMine = true;
    this.dispatchEvent(new CustomEvent('pick', { bubbles: true, composed: true }));
  }
  _expand(event, source) {
    event.stopPropagation();
    event.preventDefault();
    this.dispatchEvent(new CustomEvent('expand', { bubbles: true, composed: true, detail: { source } }));
  }
  _measureClamp() {
    measureClamp(this._row, this._label, this.hasAttribute('expandable'));
  }
  _onFocusIn() {
    if (!this.hasAttribute('roving') || !this.parentNode) return;
    for (const sibling of this.parentNode.children) if (sibling instanceof AhaAnswerOption) sibling._rovingCurrent = sibling === this;
    syncRovingTabStops(this.parentNode);
  }
  _onKey(event) {
    if (event.target !== this._choice()) return;
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); this._pick(); return; }
    const rows = [...(this.parentNode?.children || [])].filter((el) => el.localName === this.localName && el.state.interactive);
    const jump = this.hasAttribute('roving') ? { Home: rows[0], End: rows[rows.length - 1] }[event.key] : undefined;
    const mirrored = this.hasAttribute('roving') && getComputedStyle(this).direction === 'rtl' && (event.key === 'ArrowLeft' || event.key === 'ArrowRight');
    const step = mirrored ? -KEY_STEP[event.key] : KEY_STEP[event.key];
    if (!step && !jump) return;
    const next = jump || rows[(rows.indexOf(this) + step + rows.length) % rows.length];
    if (!next || next === this) return;
    event.preventDefault();
    next.focus();
    if ((this.getAttribute('selection-mode') || 'single') === 'single') next._pick({ focusOther: false });
  }
  _syncLetterAndOther(state, other) {
    const row = this._row;
    const letter = (this.getAttribute('letter') || '').trim();
    row.toggleAttribute('data-letter', !!letter);
    row.toggleAttribute('data-no-control', this.hasAttribute('no-control'));
    this.shadowRoot.querySelector('.letter').textContent = letter;
    row.toggleAttribute('data-other', other);
    const input = this._otherInput;
    if (!other) return;
    input.placeholder = this.getAttribute('other-placeholder') || this.textContent.trim() || 'Other';
    input.setAttribute('aria-label', this.getAttribute('other-input-label') || this.textContent.trim() || 'Other');
    const maxLength = Number(this.getAttribute('other-maxlength'));
    if (maxLength > 0) input.maxLength = maxLength; else input.removeAttribute('maxlength');
    input.disabled = !state.interactive;
    if (state.mine && this._focusOtherWhenMine) {
      this._focusOtherWhenMine = false;
      input.focus();
    }
  }
  /** The name of a result-mode row: "Venus, correct, position 2". */
  _resultName(state) {
    const text = this.textContent.trim() || (this.getAttribute('aria-label') || 'Image option');
    const verdict = state.verdict === 'correct' ? (this.getAttribute('correct-label') || 'Correct') : (this.getAttribute('incorrect-label') || 'Incorrect');
    const position = this.getAttribute('position');
    const place = position ? (this.getAttribute('position-label') || 'position {n}').replaceAll('{n}', position) : '';
    return [text, verdict, place].filter(Boolean).join(', ');
  }
  _sync() {
    this._syncedText = this.textContent;
    const state = this.state;
    const row = this._row;
    const mode = this.getAttribute('selection-mode') === 'multiple' ? 'multiple' : 'single';
    const image = this.getAttribute('image');
    const hasLabel = this.textContent.trim().length > 0;
    this.toggleAttribute('hidden', !state.visible);
    const choice = this._choice();
    for (const element of [row, this._label, this._control]) {
      if (element === choice) continue;
      for (const name of ['role', 'aria-checked', 'tabindex', 'aria-label', 'aria-keyshortcuts']) element.removeAttribute(name);
      if (element !== row) element.removeAttribute('aria-disabled');
    }
    const result = state.verdict !== 'none';
    this._control.setAttribute('aria-hidden', String(result || choice !== this._control));
    if (!result && state.interactive && this.keyShortcut) choice.setAttribute('aria-keyshortcuts', this.keyShortcut); else choice.removeAttribute('aria-keyshortcuts');
    if (result) {
      for (const name of ['role', 'aria-checked', 'aria-disabled', 'tabindex', 'aria-label']) choice.removeAttribute(name);
      row.setAttribute('role', 'listitem');
      row.setAttribute('aria-label', this._resultName(state));
    } else {
      row.removeAttribute('role');
      choice.setAttribute('role', mode === 'multiple' ? 'checkbox' : 'radio');
      choice.setAttribute('aria-checked', String(state.mine));
      choice.setAttribute('aria-disabled', String(!state.interactive));
      row.setAttribute('aria-disabled', String(!state.interactive));
      if (!this.hasAttribute('roving')) choice.tabIndex = state.interactive ? 0 : -1;
    }
    row.dataset.mode = mode;
    row.dataset.tone = state.tone;
    row.dataset.verdict = state.verdict;
    row.toggleAttribute('data-mine', state.mine);
    row.toggleAttribute('data-dimmed', state.dimmed);
    const expandable = this.hasAttribute('expandable');
    const tile = this.hasAttribute('tile') && !expandable && !this.hasAttribute('other');
    const colourIndex = Number(this.getAttribute('colour-index'));
    const strip = !tile && Number.isInteger(colourIndex) && colourIndex >= 1;
    row.toggleAttribute('data-strip', strip);
    if (strip) row.style.setProperty('--_strip', `var(--aha-deck-palette-${colourIndex}-graphic, var(--aha-deck-palette-${colourIndex}, var(--_mark)))`);
    else row.style.removeProperty('--_strip');
    row.toggleAttribute('data-strip-keep', this.getAttribute('strip-at-reveal') === 'keep');
    row.toggleAttribute('data-image', !!image && !(tile && image === this._failedImage));
    row.toggleAttribute('data-image-only', !!image && !hasLabel);
    row.toggleAttribute('data-tall', !!image && (!hasLabel || this.textContent.trim().length > 60));
    row.toggleAttribute('data-expandable', expandable);
    row.toggleAttribute('data-tile', tile);
    row.toggleAttribute('data-result-end', !tile && this.getAttribute('result-position') === 'end');
    row.toggleAttribute('data-control-keep', !tile && this.getAttribute('control-at-reveal') === 'keep');
    this._expandButton.querySelector('aha-icon').setAttribute('size', tile ? '16' : '24');
    this.shadowRoot.querySelector('.verdict').setAttribute('size', tile ? '24' : '20');
    this.shadowRoot.querySelector('.person').setAttribute('size', tile ? '16' : '12');
    this._more.textContent = this.getAttribute('more-label') || 'More';
    syncExpandPicture(this._picture, expandable && !!image, this.getAttribute('expand-label'));
    this._expandButton.setAttribute('aria-label', this.getAttribute('expand-picture-label') || 'View larger picture');
    this._measureClamp();
    const img = this.shadowRoot.querySelector('.picture img');
    if (image && img.getAttribute('src') !== image) img.setAttribute('src', image);
    const other = this.hasAttribute('other');
    if (result) { /* the row's own name carries the verdict */ }
    else if (other) choice.setAttribute('aria-label', this.textContent.trim() || 'Other');
    else if (!hasLabel && image) choice.setAttribute('aria-label', this.getAttribute('aria-label') || 'Image option');
    else choice.removeAttribute('aria-label');
    this._syncLetterAndOther(state, other);
    if (this.hasAttribute('roving')) syncRovingTabStops(this.parentNode);
    const verdictMark = this.shadowRoot.querySelector('.verdict');
    const correctVerdict = state.verdict === 'correct';
    verdictMark.setAttribute('result', correctVerdict ? 'correct' : 'incorrect');
    verdictMark.toggleAttribute('decorative', result);
    verdictMark.setAttribute('label', correctVerdict ? (this.getAttribute('correct-label') || 'Correct') : (this.getAttribute('incorrect-label') || 'Incorrect'));
    const countMode = ['percent', 'people'].includes(this.getAttribute('count-mode')) ? this.getAttribute('count-mode') : 'off';
    row.dataset.countMode = countMode;
    row.toggleAttribute('data-count-slot', countMode !== 'off');
    row.toggleAttribute('data-count-empty', !Number(this.getAttribute('count')));
    const total = this.getAttribute('total');
    this.shadowRoot.querySelector('.count-text').textContent =
      answerCountLabel(Number(this.getAttribute('count') || 0), total == null ? undefined : Number(total), countMode);
  }
}

export function defineAhaAnswerOption(tag = 'aha-answer-option') {
  if (typeof customElements !== 'undefined' && !customElements.get(tag)) customElements.define(tag, AhaAnswerOption);
}
if (typeof window !== 'undefined') defineAhaAnswerOption();
export default { AhaAnswerOption, defineAhaAnswerOption, answerOptionState, answerCountLabel };
