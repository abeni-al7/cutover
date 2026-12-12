---
name: Cutover
description: A DNS cutover drawn as a transmitter engineer's changeover log, an old and a new rail per name on a tuning-dial time scale, cached old answers hatched as simulcast, and dead air in red wherever the old server is gone while answers still point at it.
colors:
  shell: "#1d2a2c"
  shell-2: "#2f3f42"
  shell-tint: "#e3e9e7"
  on-shell: "#eef2f0"
  on-shell-2: "#b5c2c0"
  red: "#b8291e"
  red-ink: "#9c2218"
  old: "#94560f"
  new: "#1f6680"
  ground: "#e6ebe8"
  sheet: "#fafbfa"
  sheet-2: "#eff3f1"
  paper: "#ffffff"
  chart: "#eef2f0"
  rule: "#c2cbc7"
  rule-2: "#dfe5e2"
  ink: "#1d2a2c"
  ink-2: "#435254"
  ink-3: "#5a6a6c"
typography:
  sign:
    fontFamily: "'Schibsted Grotesk', system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 4vw, 3.5rem)"
    fontWeight: 700
    lineHeight: 1
  display:
    fontFamily: "'Schibsted Grotesk', system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 1.1rem + 1vw, 2.125rem)"
    fontWeight: 700
    lineHeight: 1.15
  wordmark:
    fontFamily: "'Schibsted Grotesk', system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1.5
  headline:
    fontFamily: "'Schibsted Grotesk', system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 700
    lineHeight: 1.3
  body:
    fontFamily: "'Schibsted Grotesk', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: "'Schibsted Grotesk', system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
  button:
    fontFamily: "'Schibsted Grotesk', system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 700
    lineHeight: 1
  label:
    fontFamily: "'Schibsted Grotesk', system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  tag:
    fontFamily: "'Schibsted Grotesk', system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 700
    lineHeight: 1.5
  marker:
    fontFamily: "'Schibsted Grotesk', system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 700
  data:
    fontFamily: "'Martian Mono', ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.6
    fontFeature: "tnum"
  data-time:
    fontFamily: "'Martian Mono', ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.5
    fontFeature: "tnum"
  data-fact:
    fontFamily: "'Martian Mono', ui-monospace, monospace"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.5
    fontFeature: "tnum"
  data-small:
    fontFamily: "'Martian Mono', ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.5
  rail-name:
    fontFamily: "'Martian Mono', ui-monospace, monospace"
    fontSize: "13px"
    fontWeight: 600
  dial:
    fontFamily: "'Martian Mono', ui-monospace, monospace"
    fontSize: "11px"
    fontWeight: 400
rounded:
  none: "0"
spacing:
  s-1: "4px"
  s-2: "8px"
  s-3: "12px"
  s-4: "16px"
  s-5: "24px"
  s-6: "32px"
components:
  header-band:
    backgroundColor: "{colors.shell}"
    textColor: "{colors.on-shell}"
    padding: "8px 24px"
    height: "56px"
  button-bar:
    backgroundColor: "{colors.shell}"
    textColor: "{colors.on-shell}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "44px"
  button-bar-hover:
    backgroundColor: "{colors.shell-2}"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.sheet}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "44px"
  button-ink-hover:
    backgroundColor: "{colors.shell-2}"
  line-button:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.data-small}"
    rounded: "{rounded.none}"
    padding: "0 8px"
    height: "26px"
  menu:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "4px 0"
    width: "380px"
  menu-item-hover:
    backgroundColor: "{colors.shell-tint}"
    textColor: "{colors.ink}"
    padding: "12px 16px"
  input-code:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.data}"
    rounded: "{rounded.none}"
    padding: "12px"
    height: "520px"
  input-text:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "0 12px"
    height: "44px"
  panel:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "16px 24px 24px"
  panel-title:
    backgroundColor: "{colors.sheet-2}"
    textColor: "{colors.ink}"
    typography: "{typography.headline}"
    padding: "12px 24px"
  tab:
    backgroundColor: "{colors.sheet-2}"
    textColor: "{colors.ink-2}"
    height: "44px"
  tab-selected:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
  verdict-band:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "24px"
  changeover-chart:
    backgroundColor: "{colors.chart}"
    rounded: "{rounded.none}"
    padding: "16px"
  rail-old:
    backgroundColor: "{colors.old}"
    rounded: "{rounded.none}"
    height: "10px"
  rail-new:
    backgroundColor: "{colors.new}"
    rounded: "{rounded.none}"
    height: "10px"
  rail-dead-air:
    backgroundColor: "{colors.red}"
    rounded: "{rounded.none}"
    height: "10px"
  legend-key:
    rounded: "{rounded.none}"
    width: "24px"
    height: "10px"
  step-row:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    padding: "12px"
  step-row-wrong:
    backgroundColor: "{colors.sheet-2}"
    textColor: "{colors.ink}"
  grade-dead:
    backgroundColor: "{colors.red-ink}"
    textColor: "{colors.paper}"
    typography: "{typography.tag}"
    rounded: "{rounded.none}"
    padding: "0 8px"
  grade-stale:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.tag}"
    rounded: "{rounded.none}"
    padding: "0 8px"
  grade-risk:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.tag}"
    rounded: "{rounded.none}"
    padding: "0 8px"
  grade-note:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink-2}"
    typography: "{typography.tag}"
    rounded: "{rounded.none}"
    padding: "0 8px"
---

# Design System: Cutover

## Overview

**Creative North Star: "The Changeover Log"**

Cutover treats a DNS change as a transmitter changing frequency. Listeners tuned to the old frequency keep hearing it until they retune, so the broadcaster runs both transmitters in simulcast until the audience has moved, and only then switches the old one off. The page is the engineer's changeover log for one move. A dark ink header band runs across the top; below it lies a cool grey-green ground with near-white log sheets in 1px rules. The working instrument is the changeover chart: a tuning-dial time scale centred on the switch, minutes near it given room and days far from it squeezed, and under it one old rail and one new rail per changed name. The old rail is solid amber-brown until the switch, hatched while cached answers still reach the old server, dashed while the margin keeps it running, and red where the old server is already gone.

The world is log-sheet paper, ink, two transmitter colours and one alarm. Sentences are Schibsted Grotesk; every time, name, record, line number and dial label is Martian Mono. The page is dense and operational and recomputes as the engineer types. It refuses the category default for this problem: a Gantt chart of tasks. The chart is drawn as a log of signal, not a schedule of work.

Colour has owners. Amber-brown is the old transmitter and petrol blue the new one, only on their rails and legend keys. Dead-air red belongs to the time the old server is gone while cached answers still point at it, and to the step, grade and sign that report it. Everything else is ink on sheet and chart paper, and every state also says its word.

**Key Characteristics:**
- Ink header band; grey-green ground; near-white sheet panels with 1px rules; square corners everywhere.
- The changeover chart: a log-compressed dial scale centred on the switch, ticks labelled as signed offsets from it, two 10px rails per name.
- State carried by pattern and dash as well as hue: solid old, hatched simulcast, dashed margin, ink-hatched cached "no such name", solid red dead air.
- Every moment in UTC and in the reader's local time, side by side.
- Two faces with fixed roles: Schibsted Grotesk for words, Martian Mono for times, names and records.
- No shadows, no gradients except the 45-degree hatch, no rounded corners, no green.

## Colors

Ink on log-sheet paper, two transmitter colours that never leave their rails, and dead-air red owning one meaning.

### Primary
- **Log Ink** (shell): the header band, the browser theme colour and favicon ground, and the global 2px focus outline. Same value as Ink: the band and the page's ink are one material.
- **Ink, Lit** (shell-2): hover fill of bar buttons and ink buttons.
- **Band Lettering** (on-shell): the wordmark and its glyph, bar-button text, and the focus outline on the band.
- **Band Lettering, Dim** (on-shell-2): the tagline and the 1px outline of bar buttons.
- **Ink Tint** (shell-tint): text selection and the Examples menu item hover and focus.

### Secondary (the two transmitters)
- **Old Transmitter Amber** (old): the old rail before the switch, the 3px lines of the simulcast hatch and its outline, the dashed outline of the margin segment, and their legend keys.
- **New Transmitter Petrol** (new): the new rail from the switch onward and its legend key.

### Tertiary (dead air)
- **Dead-Air Red** (red): marks only. The dead-air segment on the old rail, its legend key, and the 2px "Old server off" line when the old server stops too soon.
- **Dead-Air Red Ink** (red-ink): red as text and rule. The "Dead air" sign word, the "Old server off" marker label when late, the dead-air sentence in the chart intro, the Dead air legend entry, the filled "Dead air" grade tag, the 2px top rule and "Too early" flag of the step that stops the old server too soon.

### Neutral
- **Ground** (ground): page background and scrollbar track.
- **Log Sheet** (sheet): every panel, input, the Examples menu, line buttons, the selected tab, and text on ink buttons.
- **Log Sheet, Shaded** (sheet-2): panel title strips, unselected tabs, the problems and error boxes, a step that is out of time, and a finding lit from an Explain citation.
- **Paper** (paper): the ground of both hatches and of the margin segment; text on filled grade tags.
- **Chart Paper** (chart): the ground of the changeover chart, inside a 1px rule.
- **Rule** (rule): panel borders, title-strip rules, the chart frame, the verdict's inner divider, tab dividers, the Explain answer's top rule.
- **Faint Rule** (rule-2): separators between verdict facts, steps and findings.
- **Ink** (ink): body text, ink buttons, the 2px verdict frame, the menu, problems and error frames, input focus borders and rings, the selected tab's top rule, the dial scale and the switch line, the 2px top rule of a late step, filled "Too late" and outlined "Lingers" tags, the checkbox accent.
- **Ink, Second** (ink-2): intros, hints, the footer, verdict fact labels and local times, step notes and local times, dial tick labels, finding explanations, unselected tab text.
- **Ink, Third** (ink-3): panel counts, finding numbers (F1), the dotted marker lines, minor ticks, rail type and old/new keys, the "no such name" hatch, and the 1px border of inputs, line buttons and the "Check" tag.

### Named Rules
**The Dead Air Rule.** Red means the old server is gone while cached answers still point at it: the red rail segment, the late "Old server off" line, the "Dead air" sign, grade and step flag. A TTL lowered too late, a setup problem or an error is never red; those are ink, told by their words ("Too late").

**The Two Transmitters Rule.** Amber-brown is the old server and petrol blue the new one. They appear on the rails, their legend keys and the favicon's two lines, and nowhere else: never on a button, link, state, warning or selection.

**The Word Beside It Rule.** No colour tells a state alone. Each rail has "old" and "new" (or "none") beside it, each segment kind shown has a legend entry in words, every finding carries its grade in words, and every out-of-time step says "Too late" or "Too early" with the deadline.

## Typography

**Body Font:** Schibsted Grotesk (with system-ui, sans-serif), weights 400 and 700 loaded.
**Label/Mono Font:** Martian Mono (with ui-monospace, monospace), weights 400 and 600 loaded.

**Character:** A firm, newsy grotesk for every sentence Cutover writes and a wide engineering mono for every time, name and record, the way a station log pairs printed headings with typed entries. Mono sits a step below the text around it. Numerals are tabular.

### Hierarchy
- **Sign** (700, clamp(2.5rem, 4vw, 3.5rem), 1): the verdict's one word, "Dead air", "Too late", "Lingers" or "Clear", above the verdict sentence. Red ink only for dead air. Hidden from screen readers; the heading carries the meaning.
- **Display** (700, clamp(1.5rem, 1.1rem + 1vw, 2.125rem), 1.15, balanced): the verdict sentence only.
- **Wordmark** (700, 1.375rem): "Cutover" beside its glyph; the empty-state heading uses the same size.
- **Headline** (700, 1.1875rem, 1.3): panel titles, with a count after them in third ink at 400.
- **Body** (400, 1rem, 1.5): running text; intros capped at 75ch, the verdict line at 48ch, footer at 90ch.
- **Body Small** (400, 0.9375rem): hints, the example story, the problems list, step rows, citation summaries, footer.
- **Button** (700, 0.9375rem, 1): every button; tabs use 1rem.
- **Label** (400, 0.875rem): the chart legend, Examples menu descriptions.
- **Tag** (700, 0.8125rem): grade tags.
- **Marker** (700, 12px): marker labels on the chart ("Switch", "Lower TTLs by", "Last old answer", "Old server off"), set as SVG text in the sans because they are words.
- **Data** (mono 400, 0.8125rem, 1.6): the plan textarea, inline code in findings and hints, the shared link, the switch note under the chart.
- **Data Time** (mono 600, 0.8125rem): the UTC time that leads each step row; its local time follows in mono 400 second ink.
- **Data Fact** (mono, 0.9375rem): the verdict's UTC deadlines and findings count; local times beneath in mono 400 at 0.8125rem, second ink.
- **Data Small** (mono 400, 0.75rem): line buttons and finding numbers.
- **Rail Name** (mono 600, 13px): the changed name at the head of its rails, cut at 16 characters on wide screens.
- **Dial** (mono 400, 11px): tick labels ("−12 h", "+5 min"), the rail's type and old TTL, the old/new keys.

### Named Rules
**The Off The Log Rule.** Every time, name, record and line number Cutover reads or computes is Martian Mono; every sentence it writes is Schibsted Grotesk. Chart marker labels are words and stay in the sans.

**The Loaded Weights Rule.** Schibsted Grotesk is loaded at 400 and 700, Martian Mono at 400 and 600. Mono is never asked for 700; rank inside mono is 400 against 600.

**The Two Clocks Rule.** A planned moment is shown in UTC and in the reader's local time, in the same shape ("Tue 15 Dec 09:00 UTC", "Tue 15 Dec 12:00 GMT+3"): the verdict facts, each step, and the switch note under the chart.

## Layout

A sticky ink header band (min 56px, 8px by 24px padding, 24px gaps) holds the wordmark, the tagline and three outlined actions on the right: Examples (with a menu), Share and Explain, each with a 16px stroke icon. Below it the work area is a 4 to 8 grid capped at 1600px with 24px gutters and padding. Left: the Plan panel with a 520px mono textarea, its hint and problems by line, then the example story, then the Share and Explain tabs. Right: the verdict band, the changeover chart, the steps, then the findings. Panels in a column stack 24px apart. (The direction contract asked for 5 to 7; the build settled on 4 to 8.)

The verdict band splits 5 to 6: the sign word, sentence and line on the left; on the right the deadlines ("Lower TTLs by", "Old server can go from") and the findings count, in rows split by faint rules. Steps are a fixed three-column rack (12.5rem UTC, 14rem local, the rest for what happens), one type size throughout, rank carried by weight and rule.

The chart sits inside its panel with 0 24px margins and 16px padding, at least 560px wide, scrolling sideways when it must and opening scrolled to the switch. Its geometry: a 164px label column (40px under 600px, where the name moves above its rails), 94px of head room for up to three 18px rows of marker labels over the scale, then one 64px row per name (80px narrow) holding the old rail and, 8px below, the new rail, each 10px tall. Marker labels pick the first of three rows where they do not overlap; tick labels are thinned by measured width, always keeping the switch.

At 900px and below the work area becomes one column with the reading first (verdict, chart, steps, findings), then the plan, the example story and the tabs. At 760px and below the header wraps with the three actions sharing one row, page padding drops to 12px and panel sides to 16px, the verdict stacks its facts under the sentence, step rows stack their three cells, the chart margin drops to 16px with 8px padding, and the textarea is 220px.

Spacing steps are 4, 8, 12, 16, 24 and 32px (s-1 to s-6). Panel bodies use 16px top and 24px sides and bottom; title strips 12px by 24px; findings and steps 12px rows; the empty state 32px.

### Named Rules
**The Dial Rule.** The time scale is centred on the switch and compressed logarithmically: a moment sits at sign(Δt) × log10(1 + |Δt| / 60 s). Ticks are labelled as signed offsets from the switch ("−1 h", "+5 min", "+2 d"), the switch tick is a 2px ink stroke, and the true clock time of the switch is printed under the chart in both clocks.

**The Rail Pair Rule.** Every changed name gets exactly two rails, old above new, the same length and the same 10px height. The old rail ends where the last cached answer expires or the old server stops, whichever is later; the new rail starts at the switch and runs to the edge.

## Elevation & Depth

Flat. Depth is told by material and rule: grey-green ground, near-white sheet, chart paper inside the chart's 1px rule, and the 2px ink frame of the verdict band. The single box-shadow in the system is an inset 3px ink rule on top of the selected tab, a rule rather than elevation. The Examples menu is a sheet with a 1px ink border and no shadow. The only repeating fill is the 45-degree hatch on the rails and legend keys.

### Named Rules
**The Seams Not Shadows Rule.** Sections are separated by 1px rules and tone (sheet against sheet-2 against chart), never by shadow or lift.

## Shapes

Square everywhere: panels, inputs, buttons, tabs, grade tags, the menu, rails and legend keys. Borders are 1px rules on panels, inputs and the chart; 1px ink on the menu and the problems and error boxes; 2px ink around the verdict band; a 2px ink (or red-ink) top rule on a step that is out of time.

The rail is the system's one silhouette: a 10px bar whose state is given by fill and pattern. Old server answering: solid amber-brown. Simulcast (cached old answers still arriving): paper hatched with 3px amber-brown lines at 45 degrees on a 6px pitch, outlined in amber-brown. Margin kept running: paper with a dashed amber-brown outline (3 on, 2 off). Dead air: solid red. A name that did not exist ("no such name" still cached): paper hatched in third ink. New server: solid petrol blue. Marker lines cross the rails as hairlines: dotted third ink (2 on, 3 off) for lowering, drain and stop, finer dotted ink (1 on, 2 off) for the lowering deadline, solid 2px ink for the switch, solid 2px red for an early stop. Legend keys repeat each state at 24 by 10px. The wordmark glyph and favicon draw the changeover itself: a short old line on the left, a longer new line on the right, a vertical switch between them.

### Named Rules
**The Rail State Rule.** A rail segment's state is told by its pattern and outline as well as its colour: solid, hatched, dashed, solid. A screen with the colours removed still reads, and the legend names each state in words.

## Components

### Buttons
Square, bold, plain.
- **Shape:** square (0), 44px min height, 0 16px padding, 1px border, 8px gap to a 16px stroke icon.
- **Bar:** on the ink band, transparent with a dim-lettering outline; hover fills with lit ink; focus outline switches to band lettering. On phones the three share one row equally.
- **Ink:** the primary action in a panel (Make a link, Copy link, Explain this plan, Open the API move example). Ink fill, sheet text, lit-ink hover.
- **Line:** "line 16" in a finding or a problem: a 26px sheet button in small mono with a third-ink border that turns ink on hover, its hit area extended 9px above and below; it selects that line in the plan.
- **Link:** "choose one" in a hint is an underlined inline text button (3px offset). Citations (F1) in an Explain answer are underlined mono buttons; a citation to a finding that does not exist is struck through in second ink.
- **Disabled:** 55% opacity, not-allowed cursor.
- **Motion:** background and border colour change over 160ms on the shared ease; nothing moves.

### Tabs
Share and Explain sit as two full-width 44px tabs split by a 1px rule. Unselected tabs are shaded sheet in second ink; the selected tab is sheet with ink text and a 3px inset ink rule on its top edge.

### Cards / Containers (panels)
- **Corner Style:** square.
- **Background:** sheet on the ground.
- **Border:** 1px rule; 2px ink on the verdict band.
- **Title strip:** headline type on sheet-2 with a 1px rule beneath; a count follows in third ink at regular weight.
- **Internal Padding:** 16px top, 24px sides and bottom (16px sides on phones).

### Inputs / Fields
- **Plan textarea:** sheet, 1px third-ink border, 12px padding, data type, vertical resize, no wrap, 520px tall (220px at 900px and below); a file can be dropped on the whole panel.
- **Text and mono inputs:** 44px tall, 1px third-ink border, 0 12px padding; the shared link is a read-only mono input that selects on focus, beside the Copy link button.
- **Checkbox:** 18px, ink accent.
- **Focus:** border turns ink with a 2px ink ring at 0 offset.
- **Problems / errors:** a list or line in a 1px ink box on sheet-2, each problem led by its line button. Errors are ink and bold, never red.

### Navigation
The header band is the only navigation: the wordmark home link with its changeover glyph, the tagline (hidden on phones), and the three bar buttons. Examples opens a menu up to 380px wide, a sheet with a 1px ink border; each item is a bold title over a second-ink one-line story, ink-tinted on hover and focus.

### Verdict Band
A 2px ink frame around one big word ("Dead air" in red ink, otherwise "Too late", "Lingers" or "Clear" in ink), the verdict sentence in display type, and a one-line consequence in second ink. On the right the deadlines that matter, each a label in second ink, its UTC time in mono, and the local time beneath in smaller second-ink mono, then the findings count.

### Changeover Chart (signature)
A panel titled "The changeover" with an intro that states how to read the rails and the result: either "The old server outlives every cached answer." or, in bold red ink, "Where the old server is already off, they get nothing: dead air." Below it the chart on chart paper: the dial scale in 1.5px ink with its ticks and offset labels, the marker lines and their labels above the scale, then the rail pairs with each name, its type and old TTL in the label column and the keys "old"/"new" right-aligned against the rails. The chart is one SVG image with a text alternative giving how long each name's old answers last after the switch. Under it the legend (only the states present, 8px by 24px gaps, the Dead air entry in bold red ink), the switch time in both clocks, and, when the chart is wider than its box, a note to scroll sideways.

### Steps
A rack of fixed-width rows split by faint rules: UTC time in mono 600, local time in mono second ink, then the step in bold with a one-line note in second ink. A step done too late gets a 2px ink top rule, shaded sheet, its time at full weight and "Too late: needed by ..." in bold ink. A stop that comes too early gets the same treatment with a red-ink rule and a red-ink "Too early: not safe before ..." flag.

### Findings
A panel titled "Findings" with its count. Each finding is a row split by faint rules: a mono number (F1), a grade tag, a line button, then the title in bold, the reason in second ink, and "Fix." with the change. Grade tags are 0 8px, tag type, square, 1px border: "Dead air" filled red ink with paper text; "Too late" filled ink with paper text; "Lingers" outlined in ink; "Check" outlined in third ink with second-ink text. A finding cited from the Explain answer is lit with sheet-2. With no findings the panel says nothing in the plan lets people reach a server that is gone.

## Do's and Don'ts

### Do:
- **Do** draw the plan as two rails per name, old above new, on a dial scale centred on the switch, with every tick labelled as an offset from it.
- **Do** hatch the old rail from the switch until its last cached answer expires, and draw dead air in red only where the old server is off before then.
- **Do** keep amber-brown for the old server and petrol blue for the new one, on their rails and legend keys only.
- **Do** keep red for dead air and the step, grade and sign that report it, with the words "Dead air" or "Too early" beside every use.
- **Do** show every planned moment in UTC and the reader's local time, both in Martian Mono.
- **Do** set times, names, records and line numbers in Martian Mono at 400 or 600, a step below the surrounding text.
- **Do** keep every corner square, every rule 1px (2px for the verdict frame, the switch and a late step) and controls at a 44px minimum height (or a 44px hit area).

### Don't:
- **Don't** draw the plan as a Gantt chart of tasks; the dial scale is the point.
- **Don't** use red for a TTL lowered too late, a setup problem or an error; those are ink, told by their words.
- **Don't** use the transmitter colours for buttons, links, selection, warnings or any state other than which server answers.
- **Don't** use green, or any colour, for a plan that is clear: "Clear" is ink.
- **Don't** add shadows, gradients or rounded corners; the hatch is the only pattern and the inset 3px rule on the selected tab is a rule.
- **Don't** ask Martian Mono for 700 or Schibsted Grotesk for anything but 400 and 700.
