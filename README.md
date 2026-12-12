# Cutover

Plan a DNS change around what resolvers cache.

Moving a service to a new address is a DNS change, and DNS answers are cached for as long as the TTL that was in force when they were looked up. A record with a one-day TTL keeps sending some people to the old server for up to a day after the switch. Lowering the TTL only helps if it happens at least one old TTL before the switch, and the old server has to keep running until the last cached answer has expired.

Cutover reads the zone (as exported, or `dig` output) and the change you plan, and works out the timeline: the deadline for lowering TTLs, the switch, when the last cached old answer expires, and the earliest safe moment to turn the old server off. It draws this as a changeover chart: an old rail and a new rail for each name on a time scale compressed like a tuning dial, with cached old answers hatched and dead air in red wherever the old server is gone while answers still point at it.

Findings, each with the line it comes from and a fix:
- a TTL lowered after its deadline, or not lowered at all;
- the old server stopped before the drain and margin are over;
- a new name that may be cached as "does not exist" for the SOA negative TTL;
- a name answered by a wildcard today, whose TTL the lowering does not touch;
- a CNAME that becomes another record type;
- records that point at the changed name (CNAME, MX, SRV, NS) and move with it;
- a TTL shorter than many resolvers honour.

**Live:** https://cutover-dns.vercel.app (open an example, or paste your own; nothing leaves the tab)

![Cutover on an API move with the TTL lowered too late](docs/media/cutover-demo.gif)

## Examples

| Plan | What Cutover finds |
| --- | --- |
| An API move, TTL lowered too late | The API record has a one-day TTL, lowered only twelve hours before the switch. Answers cached just before the lowering last until 21:00 on switch day, so the old load balancer, set to go at 10:00, leaves eleven hours of dead air. |
| The same move, planned | TTL lowered more than a day ahead, so the drain is five minutes and the old load balancer can go at 10:05. The two CNAMEs that point at the API follow it. |
| A new name and a wildcard | docs.example.com is new, so anyone who asked for it early has "no such name" cached for an hour. A preview host covered by a wildcard keeps the wildcard's ten-minute answer. |

## Use it

In the browser, paste the plan or open an example. Findings link to the line in the plan. Times are shown in UTC and in your own time zone. Share makes a link with the plan compressed into the part after `#`, which browsers never send to a server. Explain asks Gemini with your own key and sends the timeline and findings, never the zone.

In CI:

```sh
npx cutover check plan.yaml                   # fails when people would reach a server that is gone
npx cutover check plan.yaml --fail-on risky   # also fails on answers that linger
```

The plan format is described at the top of [core/src/plan.ts](core/src/plan.ts).

## What it does not do

- It does not query DNS. It plans from the records you give it.
- It assumes resolvers honour TTLs. Some serve stale answers when they cannot refresh (RFC 8767) and some clients cache longer than told; the margin covers them, and you choose how long it is.
- It models one switch time. Staged rollouts with weighted records are out of scope.

## Run it locally

```sh
npm install
npm run dev -w web        # http://localhost:5270
npm test -w core && npm test -w web
```

## Docs

- [Spec](docs/SPEC.md)
- [Architecture](docs/ARCHITECTURE.md)
- Decisions: [1. The TTL in force decides the drain](docs/adr/0001-ttl-in-force.md), [2. A dial scale for time](docs/adr/0002-dial-scale.md), [3. Plan from records, not live DNS](docs/adr/0003-no-live-dns.md)
