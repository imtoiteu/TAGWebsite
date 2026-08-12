import { NextResponse, type NextRequest } from 'next/server'
import { checkRateLimit } from '@/lib/leads/rate-limit'
import { leadSchema, toKnownErrorCode } from '@/lib/leads/schema'
import { saveLead } from '@/lib/leads/store'

/**
 * Consultation enquiry endpoint.
 *
 * Defence in depth, cheapest check first:
 *   1. Content-Type must be JSON       — blocks simple cross-origin form posts.
 *   2. Body size cap                   — refuses oversized payloads early.
 *   3. Rate limit by client IP         — bounds automated submission.
 *   4. Honeypot field must be empty    — catches naive bots.
 *   5. Zod validation                  — the authoritative shape check.
 *
 * Errors return field-level codes (`nameRequired`), never prose. The client
 * maps codes to localised strings, so the API stays language-agnostic and error
 * text cannot drift between locales.
 */

export const runtime = 'nodejs'
/** Never cached: every request must run the rate limiter. */
export const dynamic = 'force-dynamic'

const MAX_BODY_BYTES = 16 * 1024

function clientIp(request: NextRequest): string {
  // `x-forwarded-for` is set by the proxy in front of the app. The first entry
  // is the original client. This is spoofable if the app is exposed directly,
  // so the deployment must terminate TLS behind a proxy that overwrites it.
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim()
    if (first) return first
  }
  return request.headers.get('x-real-ip')?.trim() ?? 'unknown'
}

export async function POST(request: NextRequest) {
  if (!request.headers.get('content-type')?.includes('application/json')) {
    return NextResponse.json({ ok: false, error: 'invalidContentType' }, { status: 415 })
  }

  const declaredLength = Number(request.headers.get('content-length') ?? '0')
  if (declaredLength > MAX_BODY_BYTES) {
    return NextResponse.json({ ok: false, error: 'payloadTooLarge' }, { status: 413 })
  }

  const ip = clientIp(request)
  const limit = checkRateLimit(ip)
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: 'rateLimited' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } },
    )
  }

  let raw: unknown
  try {
    const text = await request.text()
    // Re-check actual size: `content-length` can be absent or understated.
    if (text.length > MAX_BODY_BYTES) {
      return NextResponse.json({ ok: false, error: 'payloadTooLarge' }, { status: 413 })
    }
    raw = JSON.parse(text)
  } catch {
    return NextResponse.json({ ok: false, error: 'invalidJson' }, { status: 400 })
  }

  const parsed = leadSchema.safeParse(raw)
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {}
    for (const issue of parsed.error.issues) {
      const field = issue.path[0]
      if (typeof field === 'string' && !fieldErrors[field]) {
        // Normalise to a known code so raw Zod prose never reaches the client.
        fieldErrors[field] = toKnownErrorCode(issue.message)
      }
    }
    return NextResponse.json({ ok: false, error: 'validation', fieldErrors }, { status: 400 })
  }

  // Honeypot: a real user cannot see or fill this field. Respond 200 so a bot
  // gets no signal that it was detected, but store nothing.
  if (parsed.data.company) {
    return NextResponse.json({ ok: true }, { status: 200 })
  }

  try {
    await saveLead(parsed.data, ip)
  } catch (error) {
    // The failure detail goes to server logs only — never to the client.
    console.error('[leads] failed to save enquiry', error)
    return NextResponse.json({ ok: false, error: 'storageFailed' }, { status: 500 })
  }

  return NextResponse.json({ ok: true }, { status: 201 })
}

/** Any other method is not allowed. */
export async function GET() {
  return NextResponse.json({ ok: false, error: 'methodNotAllowed' }, { status: 405 })
}
