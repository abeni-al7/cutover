# Product

<!-- impeccable:product-schema 1 -->

> Inferred from the owner's brief ("use the default choices"; the owner is away and asked for the work to continue without them); no interview was run. Facts marked (inferred) are open to correction.

## Platform

web

## Stack

delegated: a TypeScript core package (zone-file and dig reader with line numbers, plan file, drain time per change, negative caching, wildcards, records that follow a changed name, findings, timeline) that runs in the browser, in a Node CLI and in tests. React + Vite frontend, static, no backend: a shared link carries the plan compressed in the URL fragment. Gemini is called from the browser with the user's own key.

## Users

Engineers moving a service between hosts, clouds or load balancers, and anyone planning a domain or mail move; reviewers of the change ticket. They know TTLs exist; they do not work out when the TTL has to come down, how long old answers survive the switch, or which other names follow the one they change. (inferred)

## Product Purpose

Cutover turns a zone and a planned record change into a timeline: when TTLs must be lowered, when the switch happens, when the last cached old answer expires, and when the old server can safely go. It flags TTLs lowered too late, new names that may be cached as "does not exist", wildcards, CNAMEs that change type, and records that follow the changed name. Success: the engineer knows the deadline for lowering the TTL and the earliest safe moment to turn the old server off.

## Positioning

A DNS change is cached for as long as the TTL that was in force before it. Cutover shows that window on a clock, with the deadline you have to meet before the switch and the one you must wait for after it.

## Operating Context

A browser tab beside the DNS provider's console and the change ticket. The plan is a short YAML file with the zone pasted in; a shared link goes into the ticket. In CI the same check runs as `cutover check plan.yaml`.

## Capabilities and Constraints

- Plans from the records given; it does not query DNS.
- Models resolvers that honour TTLs, with a margin for those that serve stale answers (RFC 8767) or clamp short TTLs.
- The plan never leaves the tab unless shared (URL fragment) or explained (timeline and findings only).
- Examples use documentation addresses (RFC 5737) and example.com.
- AI is optional and uses the user's own Gemini key.

## Evidence on Hand

No users or testimonials. Behaviour is fixed by tests: an answer cached just before a late TTL lowering lasts until the lowering plus the old TTL; a TTL lowered in time drains in the low TTL; a new name drains in the SOA negative TTL; a wildcard-covered name drains in the wildcard's TTL; CNAMEs pointing at the changed name are listed and do not extend the drain.

## Product Principles

1. The TTL in force before the switch decides how long the old answer lives.
2. Every finding names the moment it goes wrong and the deadline that fixes it.
3. Times are shown in UTC and the reader's local time, never only one.
4. Nothing leaves the tab unless the user asks.

## Accessibility & Inclusion

WCAG 2.2 AA. Over, broken, waiting and fits are told by words, never colour alone. Reduced motion respected. Keyboard reachable throughout.
