'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { buildRuntimeSnapshot, summarizeRuntimeIssues } from '@/lib/runtime'

type ErrorPageProps = {
  error: Error & { digest?: string }
  reset: () => void
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  const runtime = buildRuntimeSnapshot()
  const issues = summarizeRuntimeIssues(runtime)

  useEffect(() => {
    console.error('[AgriDirect][global-error]', {
      message: error.message,
      digest: error.digest,
      url: window.location.href,
      runtime,
      issues,
    })
  }, [error, issues, runtime])

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-10 text-slate-100">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/30 backdrop-blur-xl md:p-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-rose-300">Runtime error</p>
          <h1 className="mt-2 text-3xl font-black text-white">Ada yang gagal di branch ini</h1>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            Halaman ini sengaja ditampilkan dengan detail yang cukup untuk melacak penyebabnya di Vercel maupun localhost.
            Cek bagian env dan tombol diagnostics di bawah.
          </p>
        </div>

        <div className="rounded-2xl border border-rose-400/20 bg-rose-400/10 p-4 text-sm text-rose-100">
          <div className="font-semibold text-white">{error.message}</div>
          {error.digest ? <div className="mt-2 text-rose-50/80">Digest: {error.digest}</div> : null}
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-4">
            <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-slate-400">Runtime</h2>
            <dl className="mt-3 space-y-2 text-sm text-slate-300">
              <div className="flex justify-between gap-4">
                <dt>NODE_ENV</dt>
                <dd className="font-medium text-white">{runtime.nodeEnv}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>VERCEL</dt>
                <dd className="font-medium text-white">{runtime.isVercel ? 'true' : 'false'}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>API URL</dt>
                <dd className="font-medium text-white">{runtime.apiUrl || '-'}</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-4">
            <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-slate-400">Missing config</h2>
            {issues.length > 0 ? (
              <ul className="mt-3 space-y-2 text-sm text-slate-300">
                {issues.map((issue) => (
                  <li key={issue.key} className="rounded-xl border border-white/8 bg-white/5 px-3 py-2">
                    <span className="block font-semibold text-white">{issue.key}</span>
                    <span className="block text-slate-300">{issue.message}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-slate-300">Tidak ada env yang hilang dari snapshot ini.</p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={reset}
            className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-200"
          >
            Coba lagi
          </button>
          <Link
            href="/diagnostics"
            className="rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
          >
            Buka diagnostics
          </Link>
        </div>
      </div>
    </div>
  )
}