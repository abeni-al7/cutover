// A plan packed into the part of a link after the #: deflated, then base64url. Browsers never send that part to a server.

export const LINK_LIMIT = 8000
const UNPACKED_LIMIT = 400_000

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream, limit = Infinity): Promise<Uint8Array> {
  const reader = new Blob([bytes as BlobPart]).stream().pipeThrough(stream).getReader()
  const parts: Uint8Array[] = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.length
    if (size > limit) throw new Error('The link unpacks to more than a plan should be.')
    parts.push(value)
  }
  const out = new Uint8Array(size)
  let i = 0
  for (const p of parts) out.set(p, (i += p.length) - p.length)
  return out
}

const toB64 = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const fromB64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))

export async function pack(text: string): Promise<string> {
  const packed = toB64(await pipe(new TextEncoder().encode(JSON.stringify({ text })), new CompressionStream('deflate-raw')))
  if (packed.length > LINK_LIMIT) throw new Error(`The plan is too large for a link (${packed.length} characters, limit ${LINK_LIMIT}).`)
  return packed
}

export async function unpack(packed: string): Promise<string> {
  if (packed.length > LINK_LIMIT || !/^[A-Za-z0-9_-]+$/.test(packed)) throw new Error('This link is not a Cutover plan.')
  const raw = await pipe(fromB64(packed), new DecompressionStream('deflate-raw'), UNPACKED_LIMIT)
  const data = JSON.parse(new TextDecoder().decode(raw)) as unknown
  if (!data || typeof data !== 'object' || typeof (data as { text?: unknown }).text !== 'string') throw new Error('This link is not a Cutover plan.')
  return (data as { text: string }).text
}
