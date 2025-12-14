import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    void request

    return NextResponse.json(
      { error: 'Self-registration is disabled. Please contact an administrator.' },
      { status: 403 }
    )
  } catch (error) {
    console.error('Registration error:', error)
    return NextResponse.json(
      { error: 'Failed to create user' },
      { status: 500 }
    )
  }
}
