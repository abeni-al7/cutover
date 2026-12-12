# Architecture

Cutover is a TypeScript library with two front ends: a static web app and a command-line tool. There is no server.

```
core/src
  zone.ts      read a zone file or dig output: $ORIGIN, $TTL, @, relative names, blank owners, SOA in parentheses
  plan.ts      read the plan YAML with line numbers; resolve each change against the zone
  findings.ts  what the timeline means, with the line and a fix
  report.ts    timeline steps, findings and a verdict
  share.ts     pack the plan into a URL fragment and unpack it, with limits
  examples.ts  three made-up plans on example.com with documentation addresses
  cli.ts       cutover check
web/src
  App.tsx                 state: the plan text, the share/explain tab
  components/Chart.tsx    the changeover chart
  components/Steps.tsx, Verdict.tsx, Findings.tsx, Setup.tsx, Panels.tsx
  lib/view.ts             the dial scale, rails and markers from a report; UTC and local time
  lib/explain.ts          the Gemini prompt and its citation check
```

## The drain

For each change, Cutover finds what a resolver could have cached at the switch:

- **An existing record.** The old answer was cached with the record's TTL. If the TTL was lowered at `lower_at`, an answer cached just before the lowering still carries the old TTL, so the last old answer expires at the later of `lower_at + old TTL` and `switch + low TTL`.
- **A name covered by a wildcard.** The wildcard's answer, with the wildcard's TTL. Lowering the TTL on other records does not change it.
- **A new name.** "No such name", cached for the zone's negative TTL: the smaller of the SOA minimum field and the SOA record's own TTL (RFC 2308).

Records that point at the changed name (a CNAME, MX, SRV or NS) are listed, but do not lengthen the drain: resolvers cache each record separately, so they follow the changed name as soon as its own cached answer expires.

The old server can go at the end of the longest drain plus the margin. The margin covers resolvers that serve stale answers when they cannot refresh (RFC 8767) and clients that cache longer than the TTL.

## Limits

- The plan is capped at 300 KB and 50 changes.
- Shared links over 8,000 characters are refused with a message. When a link is opened, the unpacked data is capped and must have the expected shape.
- Explain sends the timeline and findings only, never the zone.

## Security

The site serves a strict Content Security Policy (`vercel.json`): scripts, styles and fonts from the site only, and network requests only to the site and Google's Gemini endpoint. The zone reader is a small hand-written parser with no evaluation of input.
