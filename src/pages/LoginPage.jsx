import React, { useState } from 'react';
import { ArrowRight, Globe, Lock, Mail } from 'lucide-react';
import StatusNotice from '../components/StatusNotice';
import { useAuth } from '../services/authContext';
import { useLanguage } from '../services/languageContext';
import { PREGACARE_BRAND } from '../styles/theme';

export default function LoginPage({ onSwitchToRegister }) {
  const { login } = useAuth();
  const { lang, toggleLanguage, t } = useLanguage();
  const [roleMode, setRoleMode] = useState('patient');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login({
        email: email.trim(),
        password,
        expected_role: roleMode,
      });
    } catch (err) {
      setError(err.message || 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBFC] flex flex-col">
      <header className="h-16 px-6 sm:px-10 bg-white border-b border-[#EADFF0] flex items-center justify-between gap-8">
        <span className="font-display text-xl font-bold text-[#24192C] whitespace-nowrap shrink-0">
          {PREGACARE_BRAND.shortName}
        </span>
        <nav className="hidden sm:flex items-center gap-6 text-sm text-[#5C4C68]">
          <span className="whitespace-nowrap shrink-0">Pregnancy Tracking</span>
          <span className="whitespace-nowrap shrink-0">Maternal Vitals</span>
          <span className="whitespace-nowrap shrink-0">Care Scheduling</span>
        </nav>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={lang === 'en' ? 'Switch language to Bangla' : 'Switch language to English'}
            className="pc-btn-secondary !py-1.5 !px-3 !text-xs"
          >
            <Globe className="h-3.5 w-3.5 text-[#7C5BA6]" aria-hidden="true" />
            <span>{t('langSwitchLabel')}</span>
          </button>
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="pc-btn-secondary !py-1.5 !px-3.5 !text-xs"
          >
            {t('createPatientAccount')}
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left PregaCare maternal illustration panel */}
        <section className="lg:col-span-6 pc-card overflow-hidden flex flex-col justify-between bg-[#FFFDF6]">
          <div className="w-full bg-[#FFFDF2] border-b border-[#EADFF0] flex items-center justify-center p-4 sm:p-6">
            <img
              src="/assets/aistudio/image_e8d82fde.png"
              alt="Expecting mother cradling her baby bump surrounded by pastel pink and lavender blossoms"
              referrerPolicy="no-referrer"
              className="w-full max-h-80 object-contain rounded-xl"
            />
          </div>

          <div className="p-6 sm:p-8 space-y-5 bg-white flex-1 flex flex-col justify-between">
            <div className="space-y-2.5">
              <p className="text-xs font-medium text-[#9D4E7B]">
                {t('portalTag')}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold leading-tight text-[#24192C]">
                {t('brandFull')}
              </h1>
              <p className="text-sm text-[#5C4C68] leading-relaxed">
                {t('portalDesc')}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#EADFF0] text-xs">
              <div>
                <p className="font-semibold text-[#24192C]">Week &amp; Trimester</p>
                <p className="mt-1 text-[#7D6D89]">LMP to estimated delivery tracking</p>
              </div>
              <div>
                <p className="font-semibold text-[#24192C]">Health Logs</p>
                <p className="mt-1 text-[#7D6D89]">Weight, BP, glucose &amp; symptoms</p>
              </div>
              <div>
                <p className="font-semibold text-[#24192C]">Care &amp; Reminders</p>
                <p className="mt-1 text-[#7D6D89]">Doctors, visits &amp; medications</p>
              </div>
            </div>
          </div>
        </section>

        {/* Right sign-in panel */}
        <section className="lg:col-span-6 pc-card p-8 sm:p-12 flex flex-col justify-center">
          <div className="max-w-md w-full mx-auto space-y-6">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#24192C]">
                {t('signInHeading')}
              </h2>
              <p className="mt-1.5 text-sm text-[#5C4C68]">
                {t('signInSubtitle')}
              </p>
            </div>

            {/* Role segmented control */}
            <div
              className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F7F3FA] border border-[#EADFF0]"
              role="tablist"
              aria-label="Account role"
            >
              <button
                type="button"
                role="tab"
                aria-selected={roleMode === 'patient'}
                onClick={() => {
                  setRoleMode('patient');
                  setError('');
                }}
                className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  roleMode === 'patient'
                    ? 'bg-white text-[#9D4E7B] border border-[#EADFF0]'
                    : 'text-[#5C4C68] hover:text-[#24192C]'
                }`}
              >
                {t('patientLoginTab')}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={roleMode === 'admin'}
                onClick={() => {
                  setRoleMode('admin');
                  setError('');
                }}
                className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  roleMode === 'admin'
                    ? 'bg-white text-[#7C5BA6] border border-[#EADFF0]'
                    : 'text-[#5C4C68] hover:text-[#24192C]'
                }`}
              >
                {t('adminLoginTab')}
              </button>
            </div>

            <StatusNotice type="error" message={error} onDismiss={() => setError('')} />

            <form onSubmit={handleSubmit} autoComplete="off" className="space-y-5">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-sm font-medium text-[#24192C] mb-1.5"
                >
                  {t('emailLabel')}
                </label>
                <div className="relative">
                  <Mail
                    className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7D6D89]"
                    aria-hidden="true"
                  />
                  <input
                    id="login-email"
                    name="pregacare_email"
                    type="email"
                    autoComplete="off"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t('emailPlaceholder')}
                    className="pc-input !pl-9"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-sm font-medium text-[#24192C] mb-1.5"
                >
                  {t('passwordLabel')}
                </label>
                <div className="relative">
                  <Lock
                    className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7D6D89]"
                    aria-hidden="true"
                  />
                  <input
                    id="login-password"
                    name="pregacare_password"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t('passwordPlaceholder')}
                    className="pc-input !pl-9"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="pc-btn-primary w-full py-2.5"
              >
                <span>
                  {loading
                    ? t('signingInBtn')
                    : roleMode === 'admin'
                    ? t('signInAdminBtn')
                    : t('signInPatientBtn')}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>

            <div className="pt-4 border-t border-[#EADFF0] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#5C4C68]">
              <span>PregaCare Patient &amp; Care Portal</span>
              {roleMode === 'patient' ? (
                <button
                  type="button"
                  onClick={onSwitchToRegister}
                  className="font-semibold text-[#9D4E7B] hover:underline cursor-pointer text-left sm:text-right"
                >
                  {t('newPatientPrompt')}
                </button>
              ) : (
                <span className="text-[#7D6D89]">{t('adminPortalLabel')}</span>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
