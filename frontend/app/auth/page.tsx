'use client'

import { Suspense } from 'react'
import { Loader2, Mail, Lock, User, Phone, Eye, EyeOff, Store } from 'lucide-react'
import Link from 'next/link'
import { useAuth } from './useAuth'

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  // Layout
  page: 'min-h-screen flex flex-col md:flex-row bg-gray-50',
  // Left branding panel
  brandPanel: 'w-full md:w-5/12 bg-gradient-to-br from-[var(--green-deep)] to-[var(--green-nature)] text-white p-8 md:p-12 flex flex-col justify-between hidden md:flex relative overflow-hidden',
  brandPattern: 'absolute inset-0 opacity-10',
  brandHeading: 'text-4xl md:text-5xl font-bold mb-6 text-white',
  brandSub: 'text-lg opacity-90 leading-relaxed mb-8 max-w-md',
  statBadge: 'bg-white/10 backdrop-blur px-4 py-3 rounded-lg border border-white/20',
  // Right form panel
  formPanel: 'w-full md:w-7/12 flex items-center justify-center p-6 sm:p-12',
  formCard: 'w-full max-w-[440px] bg-white rounded-2xl shadow-[var(--shadow-lg)] p-8 border border-gray-100',
  // Role selector buttons
  roleBtnActive_customer: 'flex flex-col items-center justify-center gap-2 p-4 border rounded-xl transition-all border-[var(--green-nature)] bg-[var(--green-mist)] text-[var(--green-deep)]',
  roleBtnInactive: 'flex flex-col items-center justify-center gap-2 p-4 border rounded-xl transition-all border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50',
  roleBtnActive_supplier: 'flex flex-col items-center justify-center gap-2 p-4 border rounded-xl transition-all border-[var(--amber-sun)] bg-[var(--amber-light)] text-[#92400e]',
  // Divider
  dividerLine: 'absolute inset-0 flex items-center',
  dividerInner: 'w-full border-t border-gray-200',
  dividerText: 'relative flex justify-center text-xs uppercase tracking-[0.25em] text-gray-400',
  dividerSpan: 'bg-white px-3',
  // Google button
  googleBtn: 'btn btn-full flex items-center justify-center gap-3 border border-gray-200 bg-white text-gray-700 shadow-sm transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-70',
  // Error banner
  errorBanner: 'bg-red-50 text-red-600 p-3 rounded-md text-sm mb-6 flex items-start gap-2',
  // Input icon wrapper
  inputIcon: 'absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5',
  togglePasswordBtn: 'absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600',
}

// ── Google Icon ───────────────────────────────────────────────────────────────

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path fill="#4285F4" d="M21.35 11.1h-9.18v2.92h5.27c-.23 1.41-1.2 2.61-2.57 3.37v2.8h4.15c2.43-2.24 3.83-5.54 2.33-9.09Z" />
      <path fill="#34A853" d="M12.17 22c2.76 0 5.08-.91 6.77-2.46l-4.15-2.8c-1.15.77-2.62 1.22-4.3 1.22-3.3 0-6.1-2.22-7.1-5.21H.98v2.88A10 10 0 0 0 12.17 22Z" />
      <path fill="#FBBC05" d="M5.07 12.75a6 6 0 0 1 0-3.5V6.37H.98a10 10 0 0 0 0 8.9l4.09-2.52Z" />
      <path fill="#EA4335" d="M12.17 4.02c1.5 0 2.86.52 3.93 1.55l2.94-2.94A10 10 0 0 0 .98 6.37l4.09 2.88c1-2.99 3.8-5.23 7.1-5.23Z" />
    </svg>
  )
}

// ── Auth Content (inner component wrapped by Suspense) ────────────────────────

function AuthContent() {
  const {
    mounted, isLogin, role, globalError, isLoading,
    showLoginPassword, showRegisterPassword, showConfirmPassword,
    regLogin, handleLoginSubmit, loginErrors,
    regRegister, handleRegisterSubmit, registerErrors,
    switchToLogin, switchToRegister, setRole,
    toggleLoginPassword, toggleRegisterPassword, toggleConfirmPassword,
    onLogin, onGoogleLogin, onRegister,
  } = useAuth()

  if (!mounted) return null

  return (
    <div className={styles.page}>
      {/* ── Left Branding Panel ────────────────────────────────────────────── */}
      <div className={styles.brandPanel}>
        <div className={styles.brandPattern} style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
        <div className="relative z-10">
          <Link href="/" className="logo text-white text-2xl mb-12 inline-block">
            Agri<span className="text-[var(--amber-sun)]">Direct</span>
          </Link>
          <h1 className={styles.brandHeading}>
            Pasar Pangan <br />
            <span className="text-[var(--amber-sun)]">Hibrida</span> Masa Depan
          </h1>
          <p className={styles.brandSub}>
            Hubungkan diri Anda langsung ke sumber pangan terbaik. Beli langsung atau ikut lelang pengadaan tanpa perantara.
          </p>
        </div>
        <div className="relative z-10">
          <div className="flex gap-4">
            <div className={styles.statBadge}><p className="font-bold text-xl">100%</p><p className="text-sm opacity-80">Transparan</p></div>
            <div className={styles.statBadge}><p className="font-bold text-xl">0</p><p className="text-sm opacity-80">Tengkulak</p></div>
          </div>
        </div>
      </div>

      {/* ── Right Form Panel ───────────────────────────────────────────────── */}
      <div className={styles.formPanel}>
        <div className={styles.formCard}>
          {/* Mobile Logo */}
          <div className="md:hidden mb-8 text-center">
            <Link href="/" className="logo justify-center text-2xl">
              Agri<span>Direct</span>
            </Link>
          </div>

          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {isLogin ? 'Selamat Datang Kembali' : 'Mulai Bersama Kami'}
            </h2>
            <p className="text-gray-500 text-sm">
              {isLogin ? 'Masukkan kredensial Anda untuk mengakses akun.' : 'Buat akun untuk bertransaksi di AgriDirect.'}
            </p>
          </div>

          {/* Tabs */}
          <div className="tabs mb-8">
            <button className={`tab ${isLogin ? 'active' : ''}`} onClick={switchToLogin}>Masuk</button>
            <button className={`tab ${!isLogin ? 'active' : ''}`} onClick={switchToRegister}>Daftar</button>
          </div>

          {globalError && (
            <div className={styles.errorBanner}>
              <span className="shrink-0 mt-0.5">⚠️</span>
              <span>{globalError}</span>
            </div>
          )}

          {isLogin ? (
            /* ── Login Form ──────────────────────────────────────────────── */
            <form onSubmit={handleLoginSubmit(onLogin)} className="space-y-5">
              <div>
                <label className="input-label">Email</label>
                <div className="relative">
                  <Mail className={styles.inputIcon} />
                  <input type="email" className={`input pl-10 ${loginErrors.email ? 'error' : ''}`} placeholder="nama@email.com" {...regLogin('email')} />
                </div>
                {loginErrors.email && <p className="input-error">{loginErrors.email.message}</p>}
              </div>

              <div>
                <label className="input-label">Password</label>
                <div className="relative">
                  <Lock className={styles.inputIcon} />
                  <input type={showLoginPassword ? 'text' : 'password'} className={`input pl-10 ${loginErrors.password ? 'error' : ''}`} placeholder="••••••••" {...regLogin('password')} />
                  <button type="button" onClick={toggleLoginPassword} className={styles.togglePasswordBtn} aria-label={showLoginPassword ? 'Sembunyikan password' : 'Tampilkan password'}>
                    {showLoginPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                <div className="mt-2 flex items-center justify-between gap-3">
                  {loginErrors.password ? <p className="input-error">{loginErrors.password.message}</p> : <span />}
                  <Link href="/auth/forgot-password" className="text-xs font-medium text-emerald-700 transition hover:text-emerald-800">Lupa password?</Link>
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-full mt-2" disabled={isLoading}>
                {isLoading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Masuk Sekarang'}
              </button>

              <div className="relative py-2">
                <div className={styles.dividerLine}><div className={styles.dividerInner} /></div>
                <div className={styles.dividerText}><span className={styles.dividerSpan}>Atau</span></div>
              </div>

              <button type="button" onClick={onGoogleLogin} className={styles.googleBtn} disabled={isLoading}>
                {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <GoogleIcon className="h-5 w-5" />}
                <span>Login with Google</span>
              </button>
            </form>
          ) : (
            /* ── Register Form ───────────────────────────────────────────── */
            <form onSubmit={handleRegisterSubmit(onRegister)} className="space-y-5">
              <div className="mb-6">
                <label className="input-label mb-2">Saya ingin mendaftar sebagai:</label>
                <div className="grid grid-cols-2 gap-3">
                  <button type="button" onClick={() => setRole('customer')}
                    className={role === 'customer' ? styles.roleBtnActive_customer : styles.roleBtnInactive}>
                    <User className={`w-6 h-6 ${role === 'customer' ? 'text-[var(--green-nature)]' : ''}`} />
                    <span className="font-semibold text-sm">Konsumen</span>
                  </button>
                  <button type="button" onClick={() => setRole('supplier')}
                    className={role === 'supplier' ? styles.roleBtnActive_supplier : styles.roleBtnInactive}>
                    <Store className={`w-6 h-6 ${role === 'supplier' ? 'text-[var(--amber-sun)]' : ''}`} />
                    <span className="font-semibold text-sm">Pemasok</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="input-label">Nama Lengkap</label>
                <div className="relative">
                  <User className={styles.inputIcon} />
                  <input type="text" className={`input pl-10 ${registerErrors.full_name ? 'error' : ''}`} placeholder="Budi Santoso" {...regRegister('full_name')} />
                </div>
                {registerErrors.full_name && <p className="input-error">{registerErrors.full_name.message}</p>}
              </div>

              <div>
                <label className="input-label">Email</label>
                <div className="relative">
                  <Mail className={styles.inputIcon} />
                  <input type="email" className={`input pl-10 ${registerErrors.email ? 'error' : ''}`} placeholder="nama@email.com" {...regRegister('email')} />
                </div>
                {registerErrors.email && <p className="input-error">{registerErrors.email.message}</p>}
              </div>

              <div>
                <label className="input-label">No. Handphone (Opsional)</label>
                <div className="relative">
                  <Phone className={styles.inputIcon} />
                  <input type="tel" className={`input pl-10 ${registerErrors.phone ? 'error' : ''}`} placeholder="081234567890" {...regRegister('phone')} />
                </div>
                {registerErrors.phone && <p className="input-error">{registerErrors.phone.message}</p>}
              </div>

              <div>
                <label className="input-label">Password</label>
                <div className="relative">
                  <Lock className={styles.inputIcon} />
                  <input type={showRegisterPassword ? 'text' : 'password'} className={`input pl-10 ${registerErrors.password ? 'error' : ''}`} placeholder="••••••••" {...regRegister('password')} />
                  <button type="button" onClick={toggleRegisterPassword} className={styles.togglePasswordBtn} aria-label={showRegisterPassword ? 'Sembunyikan password' : 'Tampilkan password'}>
                    {showRegisterPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {registerErrors.password && <p className="input-error">{registerErrors.password.message}</p>}
              </div>

              <div>
                <label className="input-label">Konfirmasi Password</label>
                <div className="relative">
                  <Lock className={styles.inputIcon} />
                  <input type={showConfirmPassword ? 'text' : 'password'} className={`input pl-10 ${registerErrors.confirm_password ? 'error' : ''}`} placeholder="••••••••" {...regRegister('confirm_password')} />
                  <button type="button" onClick={toggleConfirmPassword} className={styles.togglePasswordBtn} aria-label={showConfirmPassword ? 'Sembunyikan konfirmasi password' : 'Tampilkan konfirmasi password'}>
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {registerErrors.confirm_password && <p className="input-error">{registerErrors.confirm_password.message}</p>}
              </div>

              <button type="submit" className="btn btn-primary btn-full mt-4" disabled={isLoading}>
                {isLoading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Daftar Sekarang'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Page Export ───────────────────────────────────────────────────────────────

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gray-50"><Loader2 className="w-8 h-8 animate-spin text-[var(--green-deep)]" /></div>}>
      <AuthContent />
    </Suspense>
  )
}
