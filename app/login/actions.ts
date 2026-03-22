'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { timingSafeEqual } from 'crypto'

export async function login(_: unknown, formData: FormData): Promise<{ error: string }> {
  const password = (formData.get('password') as string) ?? ''
  const secret = process.env.APP_SECRET ?? ''

  let valid = false
  try {
    const a = Buffer.from(password)
    const b = Buffer.from(secret)
    if (a.length === b.length) {
      valid = timingSafeEqual(a, b)
    }
  } catch {
    valid = false
  }

  if (!valid) {
    return { error: 'Incorrect password.' }
  }

  const cookieStore = await cookies()
  cookieStore.set('auth', secret, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: '/',
  })

  redirect('/')
}
