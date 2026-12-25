import React, { useState } from 'react';
import {
  Activity,
  BookOpen,
  Calendar,
  Globe,
  HeartHandshake,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  Menu,
  Pill,
  ShieldCheck,
  Stethoscope,
  UserCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../services/authContext';
import { useLanguage } from '../services/languageContext';
import { PREGACARE_BRAND } from '../styles/theme';

const PATIENT_NAV = [
  { id: 'dashboard', labelKey: 'nav_dashboard', Icon: LayoutDashboard },
  { id: 'profile', labelKey: 'nav_profile', Icon: UserCheck },
  { id: 'tracker', labelKey: 'nav_tracker', Icon: Calendar },
  { id: 'health', labelKey: 'nav_health', Icon: HeartPulse },
  { id: 'symptoms', labelKey: 'nav_symptoms', Icon: Activity },
  { id: 'mental-health', labelKey: 'nav_mentalHealth', Icon: HeartHandshake },
  { id: 'doctors', labelKey: 'nav_doctors', Icon: Stethoscope },
  { id: 'appointments', labelKey: 'nav_appointments', Icon: Calendar },
  { id: 'medications', labelKey: 'nav_medications', Icon: Pill },
  { id: 'wellness', labelKey: 'nav_wellness', Icon: BookOpen },
];

const ADMIN_NAV = [
  { id: 'admin', labelKey: 'nav_admin', Icon: ShieldCheck },
  { id: 'doctors', labelKey: 'nav_doctors', Icon: Stethoscope },
  { id: 'mental-health', labelKey: 'nav_mentalHealth', Icon: HeartHandshake },
  { id: 'wellness', labelKey: 'nav_wellness', Icon: BookOpen },
];

export default function Layout({ currentPage, onNavigate, children }) {
  const { user, isAdmin, logout } = useAuth();
  const { lang, toggleLanguage, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = isAdmin ? ADMIN_NAV : PATIENT_NAV;
  const activeItem = navItems.find((item) => item.id === currentPage) || navItems[0];

  const handleNav = (pageId) => {
    onNavigate(pageId);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#FDFBFC] text-[#24192C] flex">
      {/* Mobile drawer backdrop */}
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-30 bg-[#24192C]/30 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-[#EADFF0] flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-6 flex items-center justify-between border-b border-[#EADFF0]">
          <button
            type="button"
            onClick={() => handleNav(isAdmin ? 'admin' : 'dashboard')}
            className="text-left cursor-pointer"
          >
            <span className="font-display text-xl font-bold tracking-tight text-[#24192C] whitespace-nowrap">
              {PREGACARE_BRAND.shortName}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-2 rounded-lg text-[#5C4C68] hover:bg-[#F7F3FA]"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Main navigation">
          {navItems.map(({ id, labelKey, Icon }) => {
            const active = currentPage === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleNav(id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#FDF2F7] text-[#9D4E7B] border border-[#F2D5E4]'
                    : 'text-[#5C4C68] hover:bg-[#F7F3FA] hover:text-[#24192C] border border-transparent'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? 'text-[#9D4E7B]' : 'text-[#7D6D89]'
                  }`}
                  aria-hidden="true"
                />
                <span className="truncate">{t(labelKey)}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#EADFF0] bg-[#FAF7FC]">
          <p className="text-xs font-semibold text-[#24192C] truncate">{user?.full_name}</p>
          <p className="mt-0.5 text-xs text-[#7D6D89] truncate">
            {isAdmin ? t('roleAdmin') : t('rolePatient')} · {user?.email}
          </p>
        </div>
      </aside>

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="h-16 bg-white border-b border-[#EADFF0] px-4 sm:px-8 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[#EADFF0] text-[#5C4C68] hover:bg-[#F7F3FA]"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm text-[#7D6D89] truncate">
              <span className="font-medium text-[#24192C] whitespace-nowrap">
                {PREGACARE_BRAND.shortName}
              </span>
              <span aria-hidden="true">/</span>
              <span className="text-[#5C4C68] truncate">{t(activeItem.labelKey)}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label={lang === 'en' ? 'Switch language to Bangla' : 'Switch language to English'}
              className="pc-btn-secondary !py-1.5 !px-3 !text-xs"
            >
              <Globe className="h-3.5 w-3.5 text-[#7C5BA6]" aria-hidden="true" />
              <span>{t('langSwitchLabel')}</span>
            </button>
            <span className="hidden md:inline text-xs text-[#5C4C68] whitespace-nowrap">
              {user?.full_name}
            </span>
            <button
              type="button"
              onClick={logout}
              className="pc-btn-secondary !py-1.5 !px-3 !text-xs"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{t('logOut')}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-6 max-w-6xl w-full mx-auto">
          {children}
        </main>

        <footer className="border-t border-[#EADFF0] bg-white px-4 sm:px-8 py-4 text-xs text-[#7D6D89]">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="font-medium text-[#5C4C68]">{t('brandFull')}</span>
            <span className="max-w-2xl leading-relaxed">{t('footerDisclaimer')}</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
