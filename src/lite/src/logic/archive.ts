import { AppState } from '@/types'

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'

function utf8Encode(str: string): Uint8Array {
  const out: number[] = []
  const enc = encodeURIComponent(str)
  for (let i = 0; i < enc.length; i++) {
    const c = enc.charCodeAt(i)
    if (c === 37) {
      out.push(parseInt(enc.substr(i + 1, 2), 16))
      i += 2
    } else {
      out.push(c)
    }
  }
  return new Uint8Array(out)
}

function utf8Decode(bytes: Uint8Array): string {
  let percent = ''
  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i]
    if (b >= 32 && b <= 126 && b !== 37) percent += String.fromCharCode(b)
    else percent += '%' + (b < 16 ? '0' : '') + b.toString(16)
  }
  return decodeURIComponent(percent)
}

function bytesToB64(bytes: Uint8Array): string {
  let out = ''
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i]
    const b1 = i + 1 < bytes.length ? bytes[i + 1] : 0
    const b2 = i + 2 < bytes.length ? bytes[i + 2] : 0
    out += B64[b0 >> 2]
    out += B64[((b0 & 3) << 4) | (b1 >> 4)]
    out += i + 1 < bytes.length ? B64[((b1 & 15) << 2) | (b2 >> 6)] : '='
    out += i + 2 < bytes.length ? B64[b2 & 63] : '='
  }
  return out
}

function b64ToBytes(b64: string): Uint8Array {
  const clean = b64.replace(/[^A-Za-z0-9+/]/g, '')
  const len = clean.length
  const out: number[] = []
  for (let i = 0; i < len; i += 4) {
    const n0 = B64.indexOf(clean[i])
    const n1 = B64.indexOf(clean[i + 1] || 'A')
    const n2 = B64.indexOf(clean[i + 2] || 'A')
    const n3 = B64.indexOf(clean[i + 3] || 'A')
    out.push((n0 << 2) | (n1 >> 4))
    if (clean[i + 2]) out.push(((n1 & 15) << 4) | (n2 >> 2))
    if (clean[i + 3]) out.push(((n2 & 3) << 6) | n3)
  }
  return new Uint8Array(out)
}

export async function packState(st: AppState): Promise<string> {
  const bytes = utf8Encode(JSON.stringify(st))
  const g: any = globalThis as any
  try {
    if (g.CompressionStream && g.Blob && g.Response) {
      const cs = new g.CompressionStream('deflate')
      const ab = await new g.Response(new g.Blob([bytes]).stream().pipeThrough(cs)).arrayBuffer()
      return 'Z' + bytesToB64(new Uint8Array(ab))
    }
  } catch (e) {
    /* fallback */
  }
  return 'P' + bytesToB64(bytes)
}

export async function unpackState(code: string): Promise<any> {
  code = String(code || '').trim().replace(/\s+/g, '')
  if (!code) throw new Error('empty')
  const mode = code[0]
  let bytes = b64ToBytes(code.slice(1))
  if (mode === 'Z') {
    const g: any = globalThis as any
    if (!g.DecompressionStream || !g.Blob || !g.Response) throw new Error('unsupported')
    const ds = new g.DecompressionStream('deflate')
    const ab = await new g.Response(new g.Blob([bytes]).stream().pipeThrough(ds)).arrayBuffer()
    bytes = new Uint8Array(ab)
  } else if (mode !== 'P') {
    throw new Error('bad code')
  }
  return JSON.parse(utf8Decode(bytes))
}
