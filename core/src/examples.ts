// Made-up zones and plans. Addresses come from the documentation ranges (RFC 5737).

export interface Example {
  id: string
  title: string
  story: string
  text: string
}

const ZONE = `  $ORIGIN example.com.
  $TTL 3600
  @        IN SOA ns1.example.com. ops.example.com. ( 2026121201 7200 900 1209600 3600 )
  @        IN NS    ns1.example.com.
  @        IN A     192.0.2.10
  api      86400 IN A     192.0.2.20
  www      IN CNAME api
  status   IN CNAME api
  @        IN MX    10 mail.example.com.
  mail     IN A     192.0.2.30
  *.preview 600 IN A  192.0.2.40
`

export const EXAMPLES: Example[] = [
  {
    id: 'api',
    title: 'An API move, TTL lowered too late',
    story: 'The API record has a one-day TTL, lowered only twelve hours before the switch, and the old load balancer is set to go an hour after.',
    text: `# Moving api.example.com to a new load balancer.
zone: |
${ZONE}
switch_at: 2026-12-15T09:00:00Z
lower_at: 2026-12-14T21:00:00Z
low_ttl: 300
margin: 1h
old_off_at: 2026-12-15T10:00:00Z

changes:
  - name: api
    type: A
    to: 203.0.113.20
`,
  },
  {
    id: 'planned',
    title: 'The same move, planned',
    story: 'TTL lowered a day and an hour ahead, and the old load balancer stays until the drain and margin are over.',
    text: `# The API move with the TTL lowered in time.
zone: |
${ZONE}
switch_at: 2026-12-15T09:00:00Z
lower_at: 2026-12-14T08:00:00Z
low_ttl: 300
margin: 1h
old_off_at: 2026-12-15T10:30:00Z

changes:
  - name: api
    type: A
    to: 203.0.113.20
`,
  },
  {
    id: 'launch',
    title: 'A new name and a wildcard',
    story: 'A launch adds docs.example.com, which nobody has asked for yet, and a dedicated record for one preview host covered by a wildcard.',
    text: `# Launch day: a new docs site and a preview host taken out of the wildcard.
zone: |
${ZONE}
switch_at: 2026-12-16T14:00:00Z
low_ttl: 300
margin: 30m

changes:
  - name: docs
    type: CNAME
    to: docs-host.example.net.
  - name: pr-81.preview
    type: A
    to: 203.0.113.81
`,
  },
]
