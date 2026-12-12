---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: []
---

# Cutover web app

Scope: the single page at web/src/App.tsx. Mode: Operate. Audience: engineers moving a service between hosts, and reviewers of the change ticket. Job: see when TTLs must come down, how long old answers live after the switch, and when the old server can safely go. Content: the plan (YAML with the zone pasted in), the verdict, the simulcast chart (signature) with one rail per change, the timeline steps with UTC and local times, findings with line and fix, share and explain. Constraints: the plan never leaves the tab unless shared or explained (timeline and findings only).

Owner away ("continue without stopping"); direction taken from the roll unattended, no decision page served.

## Direction contract

THESIS: A DNS cutover is a transmitter changing frequency. Listeners tuned to the old frequency keep hearing it until they retune, so the broadcaster runs both transmitters in simulcast until the audience has moved, and only then switches the old one off. Switch it off early and some listeners get dead air. Cutover draws the plan as the engineer's changeover log: a tuning-dial time scale, the old transmitter's rail, the new one's, the simulcast window where cached answers still reach the old server, and dead air in red wherever the old server is gone while answers still point at it. Refuses the category default: a Gantt chart of tasks.

OWN-WORLD: The transmitter engineering log. Log-sheet ground in cool grey-green (#e6ebe8), sheets #fafbfa, ink #1d2a2c. OLD transmitter amber-brown (#94560f) and NEW transmitter petrol blue (#1f6680), used only for those two rails and their keys. Simulcast is hatching on the old rail. Dead air red (#b8291e, text #9c2218) belongs only to the time the old server is gone while cached answers still point at it, and to findings that cause it. Schibsted Grotesk for words; Martian Mono for times, names and records. Square corners, 1px rules, no shadows, no gradients.

STORY: The engineer pastes the zone and the change (or opens an example), reads the verdict, reads the simulcast chart left to right (lower TTLs, switch, drain, old off), sees dead air if the old server goes too soon, reads the steps with exact UTC and local times, then the findings with line and fix, then shares a link for the change ticket or asks for an explanation.

FIRST VIEWPORT: Ink header band: wordmark, Examples, Share, Explain. Left 5 of 12: plan editor and problems. Right 7: verdict, then the simulcast chart (signature), then the steps, then findings.

FORM: Broadcast transmitter frequency-change simulcast log, candidate 5 of 7, seed:639d311c44ffdd3a. Signature move: the simulcast chart. A tuning-dial time scale centred on the switch, compressed like a dial (the minutes around the switch get room; days far from it are squeezed), with every tick labelled in real time from the switch. One OLD rail and one NEW rail per change; the old rail is hatched from the switch to when its last cached answer expires; markers on the scale for lowering TTLs (with its deadline flag), the switch, the drain, the margin, and the old server's stop; red dead air on the rail wherever the old server is gone but answers still point at it. Raises: a column of fixed-width step rows at one size where rank is carried by weight and rule (from the timetable slide rack, taken only for the steps list); seams instead of shadow (from the developer console); a printed coupon strip for the share link (from the ticket wallet, taken only as the link's strip). Datamatics, character catalog and guide-map lobes declined.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
