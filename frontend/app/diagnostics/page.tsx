import Link from 'next/link'
import { buildRuntimeSnapshot, summarizeRuntimeIssues } from '@/lib/runtime'

export const dynamic = 'force-dynamic'

async function getBackendHealth(apiUrl: string | null) {
  if (!apiUrl) {
    return {
      ok: false,
      label: 'Backend URL missing',
      detail: 'NEXT_PUBLIC_API_URL belum tersedia, jadi health check backend tidak dijalankan.',
    }
  }

  const healthUrl = `${apiUrl.replace(/\/$/, '')}/health`

  try {
    const response = await fetch(healthUrl, { cache: 'no-store' })
    const body = await response.text()

    return {
      ok: response.ok,
      label: response.ok ? 'Backend reachable' : 'Backend returned an error',
      detail: `HTTP ${response.status} dari ${healthUrl}`,
      body: body.slice(0, 180),
    }
  } catch (error) {
    return {
      ok: false,
      label: 'Backend unreachable',
      detail: error instanceof Error ? error.message : String(error),
      body: healthUrl,
    }
  }
}

export default async function DiagnosticsPage() {
  const runtime = buildRuntimeSnapshot()
  const issues = summarizeRuntimeIssues(runtime)
  const backendHealth = await getBackendHealth(runtime.apiUrl)

  return (
    <main
      className="min-h-screen px-4 py-10 text-slate-100"
      style={{
        backgroundImage:
          'radial-gradient(circle at top, rgba(16,185,129,0.16), transparent 36%), linear-gradient(180deg, #0f172a 0%, #0b1220 100%)',
      }}
    >
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/20 backdrop-blur-xl md:p-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-emerald-300">Deployment diagnostics</p>
              <h1 className="mt-2 text-3xl font-black text-white md:text-4xl">AgriDirect runtime snapshot</h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
                Halaman ini menunjukkan konfigurasi yang aktif di localhost maupun Vercel, plus status koneksi ke backend.
                Kalau branch baru jatuh, biasanya sumber masalahnya muncul di sini: env hilang, backend tidak bisa dihubungi, atau auth rusak.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-[0.2em]">
              <span className="rounded-full border border-emerald-400/30 bg-emerald-400/15 px-3 py-1 text-emerald-200">{runtime.nodeEnv}</span>
              <span className="rounded-full border border-sky-400/30 bg-sky-400/15 px-3 py-1 text-sky-200">{runtime.isVercel ? 'Vercel' : 'Local'}</span>
              <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-slate-200">API: {runtime.apiUrlSource}</span>
            </div>
          </div>
        </div>

        <section className="grid gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-6 shadow-xl shadow-black/20">
            <h2 className="text-lg font-bold text-white">Runtime</h2>
            <dl className="mt-4 space-y-3 text-sm text-slate-300">
              <div className="flex items-center justify-between gap-4 border-b border-white/8 pb-3">
                <dt>NODE_ENV</dt>
                <dd className="font-medium text-white">{runtime.nodeEnv}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-white/8 pb-3">
                <dt>VERCEL</dt>
                <dd className="font-medium text-white">{runtime.isVercel ? 'true' : 'false'}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-white/8 pb-3">
                <dt>VERCEL_URL</dt>
                <dd className="font-medium text-white">{runtime.vercelUrl || '-'}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-white/8 pb-3">
                <dt>VERCEL_REGION</dt>
                <dd className="font-medium text-white">{runtime.vercelRegion || '-'}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-white/8 pb-3">
                <dt>API URL</dt>
                <dd className="font-medium text-white">{runtime.apiUrl || '-'}</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-6 shadow-xl shadow-black/20">
            <h2 className="text-lg font-bold text-white">Backend health</h2>
            <div className={`mt-4 rounded-2xl border px-4 py-4 ${backendHealth.ok ? 'border-emerald-400/20 bg-emerald-400/10' : 'border-rose-400/20 bg-rose-400/10'}`}>
              <p className="font-semibold text-white">{backendHealth.label}</p>
              <p className="mt-1 text-sm text-slate-300">{backendHealth.detail}</p>
              {'body' in backendHealth && backendHealth.body ? (
                <pre className="mt-3 overflow-x-auto rounded-xl bg-black/30 p-3 text-xs text-slate-200">{backendHealth.body}</pre>
              ) : null}
            </div>

            <div className="mt-5 grid gap-3 text-sm text-slate-300">
              <div className="rounded-2xl border border-white/8 bg-white/5 px-4 py-3">
                <span className="block text-xs uppercase tracking-[0.2em] text-slate-400">Supabase URL</span>
                <span className="mt-1 block font-medium text-white">{runtime.supabaseUrlPresent ? 'Configured' : 'Missing'}</span>
              </div>
              <div className="rounded-2xl border border-white/8 bg-white/5 px-4 py-3">
                <span className="block text-xs uppercase tracking-[0.2em] text-slate-400">Supabase anon key</span>
                <span className="mt-1 block font-medium text-white">{runtime.supabaseAnonKeyPresent ? 'Configured' : 'Missing'}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-white/10 bg-slate-950/70 p-6 shadow-xl shadow-black/20">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-white">Issues detected</h2>
            <span className="text-sm text-slate-400">{issues.length} item(s)</span>
          </div>

          {issues.length > 0 ? (
            <ul className="mt-4 space-y-3">
              {issues.map((issue) => (
                <li key={issue.key} className="rounded-2xl border border-amber-400/20 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">
                  <span className="block font-semibold">{issue.key}</span>
                  <span className="block text-amber-50/90">{issue.message}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-100">
              Tidak ada masalah env yang terdeteksi dari snapshot ini.
            </p>
          )}
        </section>

        <div className="flex flex-wrap gap-3">
          <Link href="/" className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-200">
            Kembali ke beranda
          </Link>
          <Link href="/auth" className="rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10">
            Buka auth
          </Link>
        </div>
      </div>
    </main>
  )
}