import { NextResponse } from 'next/server'

export async function POST() {
  const headers = new Headers()
  headers.append('Set-Cookie', `session=; HttpOnly; Path=/; SameSite=Lax; Secure; Max-Age=0`)
  return new NextResponse(JSON.stringify({ ok: true }), { status: 200, headers })
}
