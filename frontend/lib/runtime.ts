const LOCAL_API_URL = 'http://localhost:8000/api'

export type RuntimeSnapshot = {
  appName: string
  nodeEnv: string
  isVercel: boolean
  vercelRegion: string | null
  vercelUrl: string | null
  supabaseUrlPresent: boolean
  supabaseAnonKeyPresent: boolean
  apiUrl: string | null
  apiUrlSource: 'env' | 'local-fallback' | 'missing'
}

export type RuntimeIssue = {
  key: string
  message: string
}

export function buildRuntimeSnapshot(): RuntimeSnapshot {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL?.trim() || null
  const isProduction = process.env.NODE_ENV === 'production' || process.env.VERCEL === '1'

  return {
    appName: 'AgriDirect',
    nodeEnv: process.env.NODE_ENV || 'unknown',
    isVercel: process.env.VERCEL === '1',
    vercelRegion: process.env.VERCEL_REGION || null,
    vercelUrl: process.env.VERCEL_URL || null,
    supabaseUrlPresent: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
    supabaseAnonKeyPresent: Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
    apiUrl: apiUrl || (isProduction ? null : LOCAL_API_URL),
    apiUrlSource: apiUrl ? 'env' : isProduction ? 'missing' : 'local-fallback',
  }
}

export function summarizeRuntimeIssues(snapshot: RuntimeSnapshot): RuntimeIssue[] {
  const issues: RuntimeIssue[] = []

  if (!snapshot.supabaseUrlPresent) {
    issues.push({
      key: 'NEXT_PUBLIC_SUPABASE_URL',
      message: 'Supabase URL belum diset.',
    })
  }

  if (!snapshot.supabaseAnonKeyPresent) {
    issues.push({
      key: 'NEXT_PUBLIC_SUPABASE_ANON_KEY',
      message: 'Supabase anon key belum diset.',
    })
  }

  if (!snapshot.apiUrl) {
    issues.push({
      key: 'NEXT_PUBLIC_API_URL',
      message: 'URL backend Laravel belum diset untuk production.',
    })
  }

  return issues
}

export function requirePublicEnv(name: 'NEXT_PUBLIC_SUPABASE_URL' | 'NEXT_PUBLIC_SUPABASE_ANON_KEY' | 'NEXT_PUBLIC_API_URL') {
  let value: string | undefined

  // Harus ditulis statis agar Next.js bisa me-replace nilainya saat proses build di Vercel
  if (name === 'NEXT_PUBLIC_SUPABASE_URL') {
    value = process.env.NEXT_PUBLIC_SUPABASE_URL
  } else if (name === 'NEXT_PUBLIC_SUPABASE_ANON_KEY') {
    value = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  } else if (name === 'NEXT_PUBLIC_API_URL') {
    value = process.env.NEXT_PUBLIC_API_URL
  }

  value = value?.trim()

  if (!value) {
    throw new Error(
      `[AgriDirect] Missing ${name}. Set it in .env.local for localhost and in Vercel Environment Variables for deployment.`
    )
  }

  return value
}

export function getApiBaseUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_API_URL?.trim()

  if (configuredUrl) {
    return configuredUrl
  }

  if (process.env.NODE_ENV !== 'production' && process.env.VERCEL !== '1') {
    return LOCAL_API_URL
  }

  throw new Error(
    '[AgriDirect] Missing NEXT_PUBLIC_API_URL. Set the Laravel API URL in Vercel so frontend requests do not fall back to localhost.'
  )
}