# Cutover: spec

## Problem

Moving a service to a new address is a DNS change, and DNS changes are cached. A record with a one-day TTL keeps sending some users to the old server for up to a day after the switch. Teams either lower the TTL too late (the old long TTL is still cached when they switch), shut the old server down too early, or forget the records that point at the record they changed (a CNAME chain, an MX, a wildcard). A name that did not exist before the switch is cached as "does not exist" for the SOA's negative TTL, so a brand-new hostname can stay broken for an hour after it is created.

## What it does

Cutover takes the zone's records (pasted as a zone file or `dig` output), the change to make, and when to make it. It produces a timeline:

1. **Prepare:** lower the TTL on every record in the path by a deadline, which is the switch time minus the current TTL. A TTL lowered later than that is still cached at its old value when the switch happens.
2. **Switch:** change the records.
3. **Drain:** the last resolver that cached the old answer before the switch keeps it until the switch plus the TTL in force before the switch. Resolvers cache each record with its own TTL, so only the changed records count; a CNAME that points at a changed name keeps working. Keep the old server running until then, plus a margin for resolvers that serve stale answers when they cannot refresh (RFC 8767) and clients that cache longer than told.
4. **New names:** for a name that did not exist before, resolvers that asked recently cached "does not exist" for the SOA negative TTL (the smaller of the SOA minimum and the SOA record's own TTL).
5. **Restore:** raise TTLs again after the drain.

Findings:
- the TTL lowering is scheduled after its deadline;
- changing a CNAME itself, whose old target keeps receiving traffic until the CNAME's own TTL runs out;
- records that point at the changed name (CNAME, MX, SRV, NS) and change with it;
- a wildcard that answers for names the plan does not mention;
- a TTL below what many resolvers honour (some clamp to a minimum of 30 to 300 seconds);
- the old server's shutdown planned before the drain ends.

## Users

Engineers moving a service between hosts, clouds or load balancers; anyone planning a domain or mail move.

## Scope

- Runs entirely in the browser; a link carries the plan in the URL fragment; a CLI checks a plan file in CI.
- It does not query DNS; it plans from the records given.
- Gemini explain with the user's key, sending the timeline and findings only.

## Success

On the example "api move" a reviewer sees within a minute that the TTL on `api.example.com` (86400) has to drop by Monday 09:00 for a Tuesday 09:00 switch, that `www` is a CNAME to `api` and follows it without a change of its own, and that the old load balancer must stay up until Tuesday 09:05 plus the margin.
