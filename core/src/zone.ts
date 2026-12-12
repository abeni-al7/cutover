// A small zone file reader: the master-file format from RFC 1035 as zone exports and `dig` print it.
// Handles $ORIGIN, $TTL, @, relative names, a blank owner (same as the line before), comments and
// parenthesised SOA records. Classes other than IN are skipped.

export interface Rec {
  name: string
  ttl: number
  type: string
  data: string
  line: number
}

export interface Soa {
  ttl: number
  minimum: number
}

export interface Zone {
  records: Rec[]
  soa: Soa | null
  origin: string
  problems: { line: number; message: string }[]
}

const TYPES = new Set(['A', 'AAAA', 'CNAME', 'MX', 'NS', 'TXT', 'SRV', 'CAA', 'SOA', 'PTR', 'ALIAS', 'HTTPS', 'SVCB'])

/** Lowercase, fully qualified, with the trailing dot. */
export function fqdn(name: string, origin: string): string {
  const n = name.trim().toLowerCase()
  if (n === '@' || n === '') return origin
  if (n.endsWith('.')) return n
  return origin === '.' ? `${n}.` : `${n}.${origin}`
}

/** "1h30m", "2d", "300" -> seconds. */
export function seconds(v: string): number {
  if (/^\d+$/.test(v)) return Number(v)
  const m = v.toLowerCase().match(/(\d+)([smhdw])/g)
  if (!m || m.join('') !== v.toLowerCase()) return NaN
  const unit: Record<string, number> = { s: 1, m: 60, h: 3600, d: 86400, w: 604800 }
  return m.reduce((n, part) => n + Number(part.slice(0, -1)) * unit[part.at(-1)!]!, 0)
}

export function readZone(text: string, defaultOrigin = '.'): Zone {
  const problems: Zone['problems'] = []
  const records: Rec[] = []
  let origin = defaultOrigin.endsWith('.') ? defaultOrigin.toLowerCase() : `${defaultOrigin.toLowerCase()}.`
  let defaultTtl: number | null = null
  let last = ''
  let soa: Soa | null = null
  const lines = text.replace(/\r/g, '').split('\n')
  for (let i = 0; i < lines.length; i++) {
    const at = i + 1
    let raw = strip(lines[i]!)
    // Join a parenthesised record (SOA) onto one line.
    if (raw.includes('(') && !raw.includes(')')) {
      while (++i < lines.length) {
        raw += ' ' + strip(lines[i]!)
        if (raw.includes(')')) break
      }
      raw = raw.replace(/[()]/g, ' ')
    }
    if (!raw.trim()) continue
    const blankOwner = /^\s/.test(raw)
    const parts = raw.trim().split(/\s+/)
    if (parts[0] === '$ORIGIN') {
      origin = fqdn(parts[1] ?? '.', '.')
      continue
    }
    if (parts[0] === '$TTL') {
      defaultTtl = seconds(parts[1] ?? '')
      continue
    }
    if (parts[0]!.startsWith('$')) continue
    let name = blankOwner ? last : fqdn(parts.shift()!, origin)
    if (!name) {
      problems.push({ line: at, message: 'A record without an owner name.' })
      continue
    }
    last = name
    let ttl: number | null = null
    let cls = 'IN'
    // TTL and class may come in either order before the type.
    for (let k = 0; k < 2 && parts.length; k++) {
      if (/^\d+[smhdw\d]*$/i.test(parts[0]!) && ttl === null && !TYPES.has(parts[0]!.toUpperCase())) ttl = seconds(parts.shift()!)
      else if (/^(IN|CH|HS|CS)$/i.test(parts[0]!)) cls = parts.shift()!.toUpperCase()
    }
    const type = (parts.shift() ?? '').toUpperCase()
    if (cls !== 'IN') continue
    if (!TYPES.has(type)) {
      problems.push({ line: at, message: type ? `Unknown record type ${type}.` : 'A record without a type.' })
      continue
    }
    const data = parts.join(' ')
    const t = ttl ?? defaultTtl
    if (t === null || !Number.isFinite(t)) {
      problems.push({ line: at, message: `${name} ${type} has no TTL and there is no $TTL line above it.` })
      continue
    }
    if (type === 'SOA') {
      const minimum = seconds(parts[6] ?? '')
      if (Number.isFinite(minimum)) soa = { ttl: t, minimum }
    }
    const target = ['CNAME', 'NS', 'PTR', 'ALIAS'].includes(type) ? fqdn(data, origin) : type === 'MX' ? `${parts[0]} ${fqdn(parts[1] ?? '', origin)}` : type === 'SRV' ? `${parts.slice(0, 3).join(' ')} ${fqdn(parts[3] ?? '', origin)}` : data
    records.push({ name, ttl: t, type, data: target, line: at })
    name = ''
  }
  return { records, soa, origin, problems }
}

function strip(line: string): string {
  // Drop comments, but not semicolons inside quoted TXT data.
  let out = ''
  let quoted = false
  for (const ch of line) {
    if (ch === '"') quoted = !quoted
    if (ch === ';' && !quoted) break
    out += ch
  }
  return out.replace(/\s+$/, '')
}

/** The names a record's data points at, for CNAME, MX, SRV, NS and ALIAS. */
export function pointsAt(r: Rec): string | null {
  if (['CNAME', 'NS', 'PTR', 'ALIAS'].includes(r.type)) return r.data
  if (r.type === 'MX' || r.type === 'SRV') return r.data.split(' ').at(-1) ?? null
  return null
}

/** Whether a wildcard owner like *.example.com. covers a name. */
export function wildcardCovers(owner: string, name: string): boolean {
  if (!owner.startsWith('*.')) return false
  const base = owner.slice(2)
  return name.endsWith('.' + base) && name !== base
}
