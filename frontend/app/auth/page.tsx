'use client'

import { Suspense } from 'react'
import { Loader2, Mail, Lock, User, Phone, Eye, EyeOff, Store } from 'lucide-react'
import Link from 'next/link'
import { useAuth } from './useAuth'

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  // Layout
  page: 'min-h-screen grid lg:grid-cols-2 bg-gray-50',
  // Right form panel
  formPanel: 'flex items-center justify-center p-6 sm:p-12',
  formCard: 'w-full max-w-[480px] bg-white/95 backdrop-blur-md shadow-2xl shadow-emerald-950/5 rounded-2xl p-8 md:p-10 border border-gray-100',
  // Role selector buttons
  roleBtnActive_customer: 'flex flex-col items-center justify-center gap-2 p-4 border-2 rounded-2xl transition-all border-emerald-500 bg-emerald-50 text-emerald-700 shadow-md scale-105',
  roleBtnInactive: 'flex flex-col items-center justify-center gap-2 p-4 border-2 rounded-2xl transition-all border-gray-100 text-gray-400 hover:border-emerald-200 hover:bg-emerald-50/50 hover:text-emerald-600',
  roleBtnActive_supplier: 'flex flex-col items-center justify-center gap-2 p-4 border-2 rounded-2xl transition-all border-amber-500 bg-amber-50 text-amber-700 shadow-md scale-105',
  // Divider
  dividerLine: 'absolute inset-0 flex items-center',
  dividerInner: 'w-full border-t border-gray-200',
  dividerText: 'relative flex justify-center text-xs uppercase tracking-[0.25em] text-gray-400',
  dividerSpan: 'bg-white px-3',
  // Google button
  googleBtn: 'btn btn-full flex items-center justify-center gap-3 border border-gray-200 bg-white text-gray-700 shadow-sm transition-all rounded-xl hover:bg-gray-50 hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-70',
  // Error banner
  errorBanner: 'bg-red-50 text-red-600 p-3 rounded-xl text-sm mb-6 flex items-start gap-2',
  // Input styling
  inputBase: 'w-full pl-11 pr-4 py-3.5 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-slate-900 placeholder:text-gray-400',
  inputIcon: 'absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5',
  togglePasswordBtn: 'absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600',
  actionBtn: 'btn btn-primary w-full rounded-xl shadow-lg shadow-emerald-600/20 transition-all duration-300 hover:shadow-xl hover:scale-[1.02]',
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
    mounted, isLogin, role, globalError, errorMessage, isLoading,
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
      {/* ── Premium Modern Left Branding Panel ───────────────────────────────── */}
      <div className="relative hidden lg:flex flex-col justify-between p-12 bg-[#042b15] overflow-hidden h-full">
        {/* Modern Mesh Gradient Backgrounds */}
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-emerald-600/20 rounded-full mix-blend-screen filter blur-[80px]"></div>
        <div className="absolute bottom-[-10%] right-[-20%] w-[600px] h-[600px] bg-amber-500/10 rounded-full mix-blend-screen filter blur-[100px]"></div>
        
        {/* Subtle dot pattern */}
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
        
        {/* Top Branding */}
        <div className="relative z-10 flex items-center justify-between gap-2">
          <Link href="/" className="text-3xl font-bold tracking-tighter text-white">
            Agri<span className="text-amber-400">Direct</span>
          </Link>
        </div>

        {/* Hero Typography & Value Prop */}
        <div className="relative z-10 max-w-lg space-y-6 my-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-xs font-medium text-emerald-50 tracking-wide uppercase">Platform Rantai Pasok Modern</span>
          </div>
          
          <h2 className="text-5xl font-bold tracking-tight leading-[1.15] !text-white">
            <span className="!text-white drop-shadow-md">Masa Depan</span> <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-amber-400 drop-shadow-sm">
              Sektor Primer
            </span>
          </h2>
          
          <p className="text-emerald-50/80 text-lg leading-relaxed max-w-md font-light">
            Hubungkan diri Anda langsung ke jaringan rantai pasok pendek berbasis geolokasi. Lebih cepat, aman, dan tanpa perantara.
          </p>
        </div>

        {/* Premium Glassmorphism Stats Card */}
        <div className="relative z-10 bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl flex items-center justify-between gap-4 mt-auto">
          <div className="flex flex-col">
            <span className="text-3xl font-bold text-white">100%</span>
            <span className="text-xs font-medium text-emerald-100/70 uppercase tracking-wider mt-1">Transparan</span>
          </div>
          <div className="w-px h-12 bg-white/10"></div>
          <div className="flex flex-col">
            <span className="text-3xl font-bold text-white">0%</span>
            <span className="text-xs font-medium text-emerald-100/70 uppercase tracking-wider mt-1">Tengkulak</span>
          </div>
          <div className="w-px h-12 bg-white/10"></div>
          <div className="flex flex-col">
            <span className="text-3xl font-bold text-amber-400">24/7</span>
            <span className="text-xs font-medium text-emerald-100/70 uppercase tracking-wider mt-1">Akses Pasar</span>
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
                  <input
                    id="email"
                    type="email"
                    className={styles.inputBase}
                    placeholder="nama@email.com"
                    {...regLogin('email')}
                    disabled={isLoading}
                  />
                </div>
                {loginErrors.email && <p className="input-error">{loginErrors.email.message}</p>}
              </div>

              <div>
                <label className="input-label">Password</label>
                <div className="relative">
                  <Lock className={styles.inputIcon} />
                  <input
                    id="password"
                    type={showLoginPassword ? 'text' : 'password'}
                    className={styles.inputBase}
                    placeholder="••••••••"
                    {...regLogin('password')}
                    disabled={isLoading}
                  />
                  <button type="button" onClick={toggleLoginPassword} className={styles.togglePasswordBtn} tabIndex={-1}>
                    {showLoginPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                <div className="mt-2 flex items-center justify-between gap-3">
                  {loginErrors.password ? <p className="input-error">{loginErrors.password.message}</p> : <span />}
                  <Link href="/auth/forgot-password" className="text-xs font-medium text-emerald-700 transition hover:text-emerald-800">Lupa password?</Link>
                </div>
              </div>

              {errorMessage && (
                <p className="text-red-500 text-sm font-medium">{errorMessage}</p>
              )}

              <button type="submit" className={styles.actionBtn} disabled={isLoading}>
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                {isLoading ? 'Memproses...' : 'Masuk'}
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
                  <input
                    id="name"
                    type="text"
                    className={styles.inputBase}
                    placeholder="Nama lengkap"
                    {...regRegister('full_name')}
                    disabled={isLoading}
                  />
                </div>
                {registerErrors.full_name && <p className="input-error">{registerErrors.full_name.message}</p>}
              </div>

              <div>
                <label className="input-label">Email</label>
                <div className="relative">
                  <Mail className={styles.inputIcon} />
                  <input
                    id="reg-email"
                    type="email"
                    className={styles.inputBase}
                    placeholder="nama@email.com"
                    {...regRegister('email')}
                    disabled={isLoading}
                  />
                </div>
                {registerErrors.email && <p className="input-error">{registerErrors.email.message}</p>}
              </div>

              <div>
                <label className="input-label">No. Handphone (Opsional)</label>
                <div className="relative">
                  <Phone className={styles.inputIcon} />
                  <input
                    id="phone"
                    type="tel"
                    className={styles.inputBase}
                    placeholder="08123456789"
                    {...regRegister('phone')}
                    disabled={isLoading}
                  />
                </div>
                {registerErrors.phone && <p className="input-error">{registerErrors.phone.message}</p>}
              </div>

              <div>
                <label className="input-label">Password</label>
                <div className="relative">
                  <Lock className={styles.inputIcon} />
                  <input
                    id="reg-password"
                    type={showRegisterPassword ? 'text' : 'password'}
                    className={styles.inputBase}
                    placeholder="••••••••"
                    {...regRegister('password')}
                    disabled={isLoading}
                  />
                  <button type="button" onClick={toggleRegisterPassword} className={styles.togglePasswordBtn} tabIndex={-1}>
                    {showRegisterPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {registerErrors.password && <p className="input-error">{registerErrors.password.message}</p>}
              </div>

              <div>
                <label className="input-label">Konfirmasi Password</label>
                <div className="relative">
                  <Lock className={styles.inputIcon} />
                  <input
                    id="confirm_password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    className={styles.inputBase}
                    placeholder="••••••••"
                    {...regRegister('confirm_password')}
                    disabled={isLoading}
                  />
                  <button type="button" onClick={toggleConfirmPassword} className={styles.togglePasswordBtn} tabIndex={-1}>
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {registerErrors.confirm_password && <p className="input-error">{registerErrors.confirm_password.message}</p>}
              </div>

              <button type="submit" className={styles.actionBtn} disabled={isLoading}>
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                {isLoading ? 'Mendaftarkan...' : 'Daftar Sekarang'}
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
