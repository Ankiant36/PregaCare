import React, { useState } from 'react';
import { ArrowLeft, Globe, UserPlus } from 'lucide-react';
import StatusNotice from '../components/StatusNotice';
import { useAuth } from '../services/authContext';
import { useLanguage } from '../services/languageContext';
import { PREGACARE_BRAND } from '../styles/theme';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function RegisterPage({ onSwitchToLogin }) {
  const { registerPatient } = useAuth();
  const { lang, toggleLanguage, t } = useLanguage();
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    date_of_birth: '',
    blood_group: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await registerPatient({
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone.trim() || null,
        date_of_birth: form.date_of_birth || null,
        blood_group: form.blood_group || null,
      });
    } catch (err) {
      setError(err.message || 'Registration failed.');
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
            onClick={onSwitchToLogin}
            className="pc-btn-secondary !py-1.5 !px-3.5 !text-xs"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('backToLogin')}</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-8 py-10">
        <div className="pc-card overflow-hidden">
          <div className="bg-[#FFFDF2] border-b border-[#EADFF0] px-6 py-4 flex items-center gap-5">
            <img
              src="/assets/aistudio/image_e8d82fde.png"
              alt="PregaCare maternal wellness illustration"
              referrerPolicy="no-referrer"
              className="h-20 w-32 object-contain rounded-lg shrink-0"
            />
            <div>
              <p className="text-xs font-medium text-[#9D4E7B]">
                {t('brandFull')}
              </p>
              <h1 className="mt-0.5 font-display text-2xl font-semibold text-[#24192C]">
                {t('registerHeading')}
              </h1>
            </div>
          </div>

          <div className="p-6 sm:p-10 space-y-6">
            <StatusNotice type="error" message={error} onDismiss={() => setError('')} />

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="reg-name"
                    className="block text-sm font-medium text-[#24192C] mb-1.5"
                  >
                    {t('fullNameLabel')}
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    minLength={2}
                    value={form.full_name}
                    onChange={handleChange('full_name')}
                    placeholder="e.g., Ananya Roy"
                    className="pc-input"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="reg-email"
                    className="block text-sm font-medium text-[#24192C] mb-1.5"
                  >
                    {t('emailLabel')} *
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={handleChange('email')}
                    placeholder="ananya.roy@example.com"
                    className="pc-input"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-password"
                    className="block text-sm font-medium text-[#24192C] mb-1.5"
                  >
                    {t('passwordLabel')} * (min 8)
                  </label>
                  <input
                    id="reg-password"
                    type="password"
                    required
                    minLength={8}
                    value={form.password}
                    onChange={handleChange('password')}
                    placeholder={t('passwordPlaceholder')}
                    className="pc-input"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-confirm"
                    className="block text-sm font-medium text-[#24192C] mb-1.5"
                  >
                    {t('confirmPasswordLabel')}
                  </label>
                  <input
                    id="reg-confirm"
                    type="password"
                    required
                    minLength={8}
                    value={form.confirmPassword}
                    onChange={handleChange('confirmPassword')}
                    placeholder={t('passwordPlaceholder')}
                    className="pc-input"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-phone"
                    className="block text-sm font-medium text-[#24192C] mb-1.5"
                  >
                    {t('phoneLabel')}
                  </label>
                  <input
                    id="reg-phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleChange('phone')}
                    placeholder="+1-555-019-2000"
                    className="pc-input"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-dob"
                    className="block text-sm font-medium text-[#24192C] mb-1.5"
                  >
                    {t('dobLabel')}
                  </label>
                  <input
                    id="reg-dob"
                    type="date"
                    value={form.date_of_birth}
                    onChange={handleChange('date_of_birth')}
                    className="pc-input font-mono-nums"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="reg-blood"
                    className="block text-sm font-medium text-[#24192C] mb-1.5"
                  >
                    {t('bloodGroupLabel')}
                  </label>
                  <select
                    id="reg-blood"
                    value={form.blood_group}
                    onChange={handleChange('blood_group')}
                    className="pc-input"
                  >
                    <option value="">Select blood group (optional)</option>
                    {BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <button type="submit" disabled={loading} className="pc-btn-primary">
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {loading ? t('creatingAccountBtn') : t('registerBtn')}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onSwitchToLogin}
                  className="text-sm font-medium text-[#9D4E7B] hover:underline cursor-pointer"
                >
                  {t('alreadyRegistered')}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
