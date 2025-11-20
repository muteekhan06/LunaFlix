import { NextResponse } from 'next/server'

export async function GET(req: Request) {
  // Demo: return available subtitle languages
  return NextResponse.json({ languages: ['en'] })
}
